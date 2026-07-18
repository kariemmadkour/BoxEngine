import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const ENV_VAR = "TWITTER_BEARER_TOKEN";

interface XSearchResponse {
  data?: {
    id: string;
    text: string;
    created_at: string;
    author_id: string;
  }[];
  includes?: {
    users?: { id: string; username: string; name: string }[];
  };
}

function buildQuery(discoverQuery: DiscoverQuery): string {
  const base =
    discoverQuery.mode === "keyword" && discoverQuery.keyword
      ? discoverQuery.keyword
      : discoverQuery.countryName;
  // Recent-search-only, no retweets — noisy retweet chains add nothing
  // Ollama's dedup/ranking pass would want to see twice.
  return `${base} -is:retweet lang:en`;
}

/** Scaffolded but requires TWITTER_BEARER_TOKEN (paid X API access) to do
 * anything — isConfigured() gates it out of the fan-out until you add one. */
export const xProvider: DiscoverProvider = {
  id: "x",
  label: "X (Twitter)",

  isConfigured() {
    return getEnvKey(ENV_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const token = requireEnvKey(ENV_VAR, "X (Twitter)");

    const url = new URL("https://api.twitter.com/2/tweets/search/recent");
    url.searchParams.set("query", buildQuery(discoverQuery));
    url.searchParams.set("max_results", "20");
    url.searchParams.set("tweet.fields", "created_at,author_id");
    url.searchParams.set("expansions", "author_id");
    url.searchParams.set("user.fields", "username,name");

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`X API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as XSearchResponse;
    const usersById = new Map(
      (data.includes?.users ?? []).map((u) => [u.id, u]),
    );

    return (data.data ?? []).map((tweet) => {
      const author = usersById.get(tweet.author_id);
      const handle = author?.username ?? tweet.author_id;
      return {
        id: `x:${tweet.id}`,
        title: tweet.text.slice(0, 120),
        source: author?.name ? `${author.name} (@${handle})` : `@${handle}`,
        url: `https://x.com/${handle}/status/${tweet.id}`,
        published_at: tweet.created_at,
        snippet: tweet.text.slice(0, 500),
        country: discoverQuery.countryName,
        provider: "x",
      };
    });
  },
};
