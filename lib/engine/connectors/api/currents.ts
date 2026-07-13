import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface CurrentsResponse {
  status: string;
  news: {
    title: string;
    url: string;
    published: string;
    description?: string;
  }[];
}

export const currentsConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://api.currentsapi.services/v1/latest-news");
    url.searchParams.set("language", "en");
    url.searchParams.set("apiKey", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    const data = (await res.json()) as CurrentsResponse;
    if (!res.ok || data.status !== "ok") {
      throw new Error(`Currents API returned ${res.status}`);
    }

    return data.news.map((item) => ({
      title: item.title,
      link: item.url,
      publishedAt: item.published,
      rawSummary: item.description ?? "",
      sourceId: source.id,
    }));
  },
};
