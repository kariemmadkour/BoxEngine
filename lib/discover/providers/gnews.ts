import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const ENV_VAR = "GNEWS_API_KEY";

interface GNewsResponse {
  articles: {
    title: string;
    url: string;
    publishedAt: string;
    description?: string;
    content?: string;
    source?: { name?: string };
  }[];
}

function buildQuery(discoverQuery: DiscoverQuery): string {
  return discoverQuery.mode === "keyword" && discoverQuery.keyword
    ? discoverQuery.keyword
    : discoverQuery.countryName;
}

export const gnewsProvider: DiscoverProvider = {
  id: "gnews",
  label: "GNews",

  isConfigured() {
    return getEnvKey(ENV_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const apiKey = requireEnvKey(ENV_VAR, "GNews");

    const url = new URL("https://gnews.io/api/v4/search");
    url.searchParams.set("q", buildQuery(discoverQuery));
    url.searchParams.set("lang", "en");
    url.searchParams.set("max", "20");
    url.searchParams.set("sortby", "publishedAt");
    url.searchParams.set("apikey", apiKey);
    if (discoverQuery.countryCode) {
      url.searchParams.set("country", discoverQuery.countryCode.toLowerCase());
    }

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(`GNews API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as GNewsResponse;

    return data.articles
      .filter((item) => item.title && item.url)
      .map((item) => ({
        id: `gnews:${item.url}`,
        title: item.title,
        source: item.source?.name ?? "GNews",
        url: item.url,
        published_at: item.publishedAt,
        snippet: (item.description ?? item.content ?? "").slice(0, 500),
        country: discoverQuery.countryName,
        provider: "gnews",
      }));
  },
};
