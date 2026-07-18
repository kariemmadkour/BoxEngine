import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const ENV_VAR = "GUARDIAN_API_KEY";

interface GuardianResponse {
  response: {
    results: {
      webTitle: string;
      webUrl: string;
      webPublicationDate: string;
      sectionName?: string;
      fields?: { trailText?: string; bodyText?: string };
    }[];
  };
}

function buildQuery(discoverQuery: DiscoverQuery): string {
  return discoverQuery.mode === "keyword" && discoverQuery.keyword
    ? discoverQuery.keyword
    : discoverQuery.countryName;
}

export const guardianProvider: DiscoverProvider = {
  id: "guardian",
  label: "The Guardian",

  isConfigured() {
    return getEnvKey(ENV_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const apiKey = requireEnvKey(ENV_VAR, "The Guardian");
    const since = new Date(Date.now() - discoverQuery.sinceHours * 60 * 60 * 1000);

    const url = new URL("https://content.guardianapis.com/search");
    url.searchParams.set("q", buildQuery(discoverQuery));
    url.searchParams.set("from-date", since.toISOString().slice(0, 10));
    url.searchParams.set("order-by", "newest");
    url.searchParams.set("show-fields", "trailText,bodyText");
    url.searchParams.set("page-size", "20");
    url.searchParams.set("api-key", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(`Guardian API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as GuardianResponse;

    return data.response.results
      .filter((item) => item.webTitle && item.webUrl)
      .map((item) => ({
        id: `guardian:${item.webUrl}`,
        title: item.webTitle,
        source: "The Guardian",
        url: item.webUrl,
        published_at: item.webPublicationDate,
        snippet: (item.fields?.trailText ?? item.fields?.bodyText ?? "").slice(0, 500),
        country: discoverQuery.countryName,
        provider: "guardian",
      }));
  },
};
