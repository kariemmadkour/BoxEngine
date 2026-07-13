import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface NewsApiResponse {
  status: string;
  message?: string;
  articles: {
    title: string;
    url: string;
    publishedAt: string;
    description?: string;
    content?: string;
  }[];
}

export const newsapiConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://newsapi.org/v2/top-headlines");
    url.searchParams.set("language", "en");
    url.searchParams.set("pageSize", "10");
    url.searchParams.set("category", "general");
    url.searchParams.set("apiKey", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    const data = (await res.json()) as NewsApiResponse;
    if (!res.ok || data.status !== "ok") {
      throw new Error(
        `NewsAPI.org returned ${res.status}: ${data.message ?? "unknown error"}`,
      );
    }

    return data.articles.map((item) => ({
      title: item.title,
      link: item.url,
      publishedAt: item.publishedAt,
      rawSummary: item.content ?? item.description ?? "",
      sourceId: source.id,
    }));
  },
};
