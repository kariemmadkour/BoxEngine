import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface MediastackResponse {
  data: {
    title: string;
    url: string;
    published_at: string;
    description?: string;
  }[];
}

export const mediastackConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://api.mediastack.com/v1/news");
    url.searchParams.set("access_key", apiKey);
    url.searchParams.set("languages", "en");
    url.searchParams.set("limit", "10");

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(
        `Mediastack API returned ${res.status}: ${await res.text()}`,
      );
    }
    const data = (await res.json()) as MediastackResponse;

    return data.data.map((item) => ({
      title: item.title,
      link: item.url,
      publishedAt: item.published_at,
      rawSummary: item.description ?? "",
      sourceId: source.id,
    }));
  },
};
