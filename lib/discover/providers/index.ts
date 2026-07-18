import type { NormalizedArticle } from "@/lib/schemas/discover";
import { googleNewsRssProvider } from "@/lib/discover/providers/google-news-rss";
import { gnewsProvider } from "@/lib/discover/providers/gnews";
import { guardianProvider } from "@/lib/discover/providers/guardian";
import { newsapiProvider } from "@/lib/discover/providers/newsapi";
import { nytimesProvider } from "@/lib/discover/providers/nytimes";
import { redditProvider } from "@/lib/discover/providers/reddit";
import type { DiscoverProvider, DiscoverQuery, ProviderRunResult } from "@/lib/discover/providers/types";
import { xProvider } from "@/lib/discover/providers/x";

export const DISCOVER_PROVIDERS: DiscoverProvider[] = [
  googleNewsRssProvider,
  newsapiProvider,
  gnewsProvider,
  guardianProvider,
  nytimesProvider,
  xProvider,
  redditProvider,
];

const PROVIDER_TIMEOUT_MS = 20_000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms),
    ),
  ]);
}

export interface FanOutResult {
  articles: NormalizedArticle[];
  providerResults: ProviderRunResult[];
}

/** Queries every configured provider in parallel. One provider failing (bad
 * key, timeout, rate limit) never blocks the others — it just shows up as a
 * failed entry in `providerResults` for the caller to log/surface. */
export async function fanOutProviders(query: DiscoverQuery): Promise<FanOutResult> {
  const settled = await Promise.allSettled(
    DISCOVER_PROVIDERS.map(async (provider) => {
      const start = Date.now();
      if (!provider.isConfigured()) {
        return {
          providerId: provider.id,
          providerLabel: provider.label,
          ok: false,
          configured: false,
          articleCount: 0,
          error: "not configured",
          tookMs: 0,
          articles: [] as NormalizedArticle[],
        };
      }
      try {
        const articles = await withTimeout(
          provider.fetch(query),
          PROVIDER_TIMEOUT_MS,
          provider.label,
        );
        return {
          providerId: provider.id,
          providerLabel: provider.label,
          ok: true,
          configured: true,
          articleCount: articles.length,
          tookMs: Date.now() - start,
          articles,
        };
      } catch (err) {
        return {
          providerId: provider.id,
          providerLabel: provider.label,
          ok: false,
          configured: true,
          articleCount: 0,
          error: err instanceof Error ? err.message : String(err),
          tookMs: Date.now() - start,
          articles: [] as NormalizedArticle[],
        };
      }
    }),
  );

  const providerResults: ProviderRunResult[] = [];
  const articles: NormalizedArticle[] = [];

  for (const result of settled) {
    // Every branch above resolves rather than rejects, but Promise.allSettled's
    // type doesn't know that -- guard defensively anyway.
    if (result.status !== "fulfilled") continue;
    const { articles: providerArticles, ...runResult } = result.value;
    providerResults.push(runResult);
    articles.push(...providerArticles);
  }

  return { articles, providerResults };
}
