import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface GNewsResponse {
  articles: {
    title: string;
    url: string;
    publishedAt: string;
    description?: string;
    content?: string;
  }[];
}

export const gnewsConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://gnews.io/api/v4/top-headlines");
    url.searchParams.set("lang", "en");
    url.searchParams.set("max", "10");
    url.searchParams.set("apikey", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(`GNews API returned ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as GNewsResponse;

    return data.articles.map((item) => ({
      title: item.title,
      link: item.url,
      publishedAt: item.publishedAt,
      rawSummary: item.content ?? item.description ?? "",
      sourceId: source.id,
    }));
  },
};
