import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";
import { requireApiKey } from "@/lib/engine/connectors/api/shared";

interface GuardianResponse {
  response: {
    results: {
      webTitle: string;
      webUrl: string;
      webPublicationDate: string;
      fields?: { trailText?: string; bodyText?: string };
    }[];
  };
}

export const guardianConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    const apiKey = requireApiKey(source);
    const url = new URL("https://content.guardianapis.com/search");
    url.searchParams.set("api-key", apiKey);
    url.searchParams.set("show-fields", "trailText,bodyText");
    url.searchParams.set("page-size", "10");
    url.searchParams.set("order-by", "newest");

    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(
        `Guardian API returned ${res.status}: ${await res.text()}`,
      );
    }
    const data = (await res.json()) as GuardianResponse;

    return data.response.results.map((item) => ({
      title: item.webTitle,
      link: item.webUrl,
      publishedAt: item.webPublicationDate,
      rawSummary: item.fields?.bodyText ?? item.fields?.trailText ?? "",
      sourceId: source.id,
    }));
  },
};
