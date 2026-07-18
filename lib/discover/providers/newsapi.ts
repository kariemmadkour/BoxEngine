import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const ENV_VAR = "NEWSAPI_KEY";

interface NewsApiResponse {
  status: string;
  message?: string;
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

export const newsapiProvider: DiscoverProvider = {
  id: "newsapi",
  label: "NewsAPI.org",

  isConfigured() {
    return getEnvKey(ENV_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const apiKey = requireEnvKey(ENV_VAR, "NewsAPI.org");
    const since = new Date(Date.now() - discoverQuery.sinceHours * 60 * 60 * 1000);

    const url = new URL("https://newsapi.org/v2/everything");
    url.searchParams.set("q", buildQuery(discoverQuery));
    url.searchParams.set("from", since.toISOString());
    url.searchParams.set("sortBy", "publishedAt");
    url.searchParams.set("language", "en");
    url.searchParams.set("pageSize", "20");
    url.searchParams.set("apiKey", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    const data = (await res.json()) as NewsApiResponse;
    if (!res.ok || data.status !== "ok") {
      throw new Error(`NewsAPI.org returned ${res.status}: ${data.message ?? "unknown error"}`);
    }

    return data.articles
      .filter((item) => item.title && item.url)
      .map((item) => ({
        id: `newsapi:${item.url}`,
        title: item.title,
        source: item.source?.name ?? "NewsAPI.org",
        url: item.url,
        published_at: item.publishedAt,
        snippet: (item.description ?? item.content ?? "").slice(0, 500),
        country: discoverQuery.countryName,
        provider: "newsapi",
      }));
  },
};
