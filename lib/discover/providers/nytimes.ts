import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const ENV_VAR = "NYTIMES_API_KEY";

interface NYTimesSearchResponse {
  response: {
    docs: {
      headline?: { main?: string };
      web_url: string;
      pub_date: string;
      abstract?: string;
      snippet?: string;
      source?: string;
    }[];
  };
}

function buildQuery(discoverQuery: DiscoverQuery): string {
  return discoverQuery.mode === "keyword" && discoverQuery.keyword
    ? discoverQuery.keyword
    : discoverQuery.countryName;
}

function toBeginDate(sinceHours: number): string {
  const since = new Date(Date.now() - sinceHours * 60 * 60 * 1000);
  return since.toISOString().slice(0, 10).replace(/-/g, "");
}

export const nytimesProvider: DiscoverProvider = {
  id: "nytimes",
  label: "The New York Times",

  isConfigured() {
    return getEnvKey(ENV_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const apiKey = requireEnvKey(ENV_VAR, "The New York Times");

    const url = new URL("https://api.nytimes.com/svc/search/v2/articlesearch.json");
    url.searchParams.set("q", buildQuery(discoverQuery));
    url.searchParams.set("begin_date", toBeginDate(discoverQuery.sinceHours));
    url.searchParams.set("sort", "newest");
    url.searchParams.set("api-key", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(`NYTimes API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as NYTimesSearchResponse;

    return data.response.docs
      .filter((item) => item.headline?.main && item.web_url)
      .map((item) => ({
        id: `nytimes:${item.web_url}`,
        title: item.headline!.main!,
        source: item.source ?? "The New York Times",
        url: item.web_url,
        published_at: item.pub_date,
        snippet: (item.abstract ?? item.snippet ?? "").slice(0, 500),
        country: discoverQuery.countryName,
        provider: "nytimes",
      }));
  },
};
