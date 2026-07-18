import { NextResponse } from "next/server";
import { z } from "zod";

import { buildCacheKey, getCachedFeed, setCachedFeed } from "@/lib/discover/cache";
import { dedupeArticles } from "@/lib/discover/dedup";
import { logDiscoverEvent } from "@/lib/discover/discover-log";
import { fanOutProviders } from "@/lib/discover/providers";
import type { NormalizedArticle } from "@/lib/schemas/discover";
import { buildDiscoverQuery } from "@/lib/discover/query-builder";
import { rankArticles } from "@/lib/discover/rank-articles";
import type { ProviderRunResult } from "@/lib/discover/providers/types";

const FeedRequestSchema = z.object({
  mode: z.enum(["country", "keyword"]),
  countryCode: z.string().length(2),
  countryName: z.string().min(1),
  region: z.enum(["Africa", "Asia", "Europe", "Americas", "Oceania"]).optional(),
  keyword: z.string().optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = FeedRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  if (parsed.data.mode === "keyword" && !parsed.data.keyword?.trim()) {
    return NextResponse.json({ error: "keyword is required for mode=keyword" }, { status: 400 });
  }

  const query = await buildDiscoverQuery(parsed.data);
  const cacheKey = buildCacheKey({
    mode: query.mode,
    countryCode: query.countryCode,
    keyword: query.keyword,
    profileId: query.profileId,
  });

  const cached = await getCachedFeed(cacheKey);
  const cacheHit = cached !== null;
  let articles: NormalizedArticle[];
  let providerResults: ProviderRunResult[];

  await logDiscoverEvent({
    type: cacheHit ? "cache_hit" : "cache_miss",
    cacheKey,
    mode: query.mode,
    countryCode: query.countryCode,
  });

  if (cached) {
    articles = cached.articles;
    providerResults = cached.providerResults;
  } else {
    const fanOut = await fanOutProviders(query);
    providerResults = fanOut.providerResults;
    articles = dedupeArticles(fanOut.articles);

    for (const result of providerResults) {
      await logDiscoverEvent({
        type: "provider_result",
        providerId: result.providerId,
        ok: result.ok,
        articleCount: result.articleCount,
        error: result.error,
        tookMs: result.tookMs,
      });
    }

    await setCachedFeed(cacheKey, { articles, providerResults });
  }

  try {
    const { stories, aiGenerated } = await rankArticles(articles, query);
    await logDiscoverEvent({ type: "ranking_success", storyCount: stories.length, aiGenerated });

    return NextResponse.json({
      stories,
      aiGenerated,
      cacheHit,
      providerResults,
      profileId: query.profileId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await logDiscoverEvent({ type: "ranking_failure", error: message });
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
