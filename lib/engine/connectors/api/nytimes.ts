import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface NYTimesResponse {
  results: {
    title: string;
    url: string;
    published_date: string;
    abstract?: string;
  }[];
}

export const nytimesConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://api.nytimes.com/svc/topstories/v2/home.json");
    url.searchParams.set("api-key", apiKey);

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(
        `NYTimes API returned ${res.status}: ${await res.text()}`,
      );
    }
    const data = (await res.json()) as NYTimesResponse;

    return data.results.map((item) => ({
      title: item.title,
      link: item.url,
      publishedAt: item.published_date,
      rawSummary: item.abstract ?? "",
      sourceId: source.id,
    }));
  },
};
