import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";
import { getEnvKey, requireEnvKey } from "@/lib/discover/providers/env-key";

const CLIENT_ID_VAR = "REDDIT_CLIENT_ID";
const CLIENT_SECRET_VAR = "REDDIT_CLIENT_SECRET";

interface RedditTokenResponse {
  access_token: string;
}

interface RedditSearchResponse {
  data: {
    children: {
      data: {
        id: string;
        title: string;
        subreddit_name_prefixed: string;
        url: string;
        permalink: string;
        created_utc: number;
        selftext?: string;
      };
    }[];
  };
}

async function getAppOnlyToken(clientId: string, clientSecret: string): Promise<string> {
  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "box-intelligence-discover/1.0",
    },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Reddit auth returned ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as RedditTokenResponse;
  return data.access_token;
}

function buildQuery(discoverQuery: DiscoverQuery): string {
  return discoverQuery.mode === "keyword" && discoverQuery.keyword
    ? discoverQuery.keyword
    : discoverQuery.countryName;
}

/** Scaffolded but requires REDDIT_CLIENT_ID + REDDIT_CLIENT_SECRET (a free
 * Reddit "script" app) to run — isConfigured() gates it out until both are
 * set. Uses the app-only OAuth flow (no user login needed). */
export const redditProvider: DiscoverProvider = {
  id: "reddit",
  label: "Reddit",

  isConfigured() {
    return getEnvKey(CLIENT_ID_VAR) !== null && getEnvKey(CLIENT_SECRET_VAR) !== null;
  },

  async fetch(discoverQuery: DiscoverQuery): Promise<NormalizedArticle[]> {
    const clientId = requireEnvKey(CLIENT_ID_VAR, "Reddit");
    const clientSecret = requireEnvKey(CLIENT_SECRET_VAR, "Reddit");
    const token = await getAppOnlyToken(clientId, clientSecret);

    const url = new URL("https://oauth.reddit.com/search");
    url.searchParams.set("q", buildQuery(discoverQuery));
    url.searchParams.set("sort", "new");
    url.searchParams.set("limit", "20");
    url.searchParams.set("t", "day");

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "User-Agent": "box-intelligence-discover/1.0",
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`Reddit API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as RedditSearchResponse;

    return data.data.children
      .filter((c) => c.data.title)
      .map((c) => ({
        id: `reddit:${c.data.id}`,
        title: c.data.title,
        source: c.data.subreddit_name_prefixed,
        url: `https://reddit.com${c.data.permalink}`,
        published_at: new Date(c.data.created_utc * 1000).toISOString(),
        snippet: (c.data.selftext ?? "").slice(0, 500),
        country: discoverQuery.countryName,
        provider: "reddit",
      }));
  },
};
