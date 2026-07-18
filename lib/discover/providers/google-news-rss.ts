import Parser from "rss-parser";

import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { DiscoverProvider, DiscoverQuery } from "@/lib/discover/providers/types";

// Google News publishes a per-item <source> tag rss-parser doesn't pick up
// by default -- register it so we get real publisher names instead of
// falling back to title-suffix parsing every time.
const parser = new Parser<{ item: { source?: { _: string } | string } }>({
  timeout: 15_000,
  customFields: { item: [["source", "source"]] },
});

// Most countries here don't have a dominant non-English wire-news habit in
// this app's existing ingestion (see config/sources.ts) -- default to the
// English edition everywhere except the handful where it materially
// changes result quality.
const EDITION_LANGUAGE: Record<string, string> = {
  eg: "ar",
  sa: "ar",
  ae: "ar",
  fr: "fr",
  de: "de",
  jp: "ja",
  cn: "zh-CN",
  br: "pt-BR",
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSource(
  item: { title?: string; source?: { _: string } | string },
): { title: string; source: string } {
  const rawSource = item.source;
  const sourceName =
    typeof rawSource === "string" ? rawSource : rawSource?._;
  if (sourceName) {
    return { title: (item.title ?? "").trim(), source: sourceName };
  }
  // Fallback: Google News titles are usually "Headline - Publisher".
  const title = item.title ?? "";
  const dashIndex = title.lastIndexOf(" - ");
  if (dashIndex > -1) {
    return {
      title: title.slice(0, dashIndex).trim(),
      source: title.slice(dashIndex + 3).trim(),
    };
  }
  return { title: title.trim(), source: "Google News" };
}

function buildUrl(query: DiscoverQuery): string {
  const cc = query.countryCode.toUpperCase();
  const lang = EDITION_LANGUAGE[query.countryCode.toLowerCase()] ?? "en";
  const ceid = `${cc}:${lang}`;

  if (query.mode === "keyword" && query.keyword) {
    const url = new URL("https://news.google.com/rss/search");
    url.searchParams.set("q", query.keyword);
    url.searchParams.set("hl", lang);
    url.searchParams.set("gl", cc);
    url.searchParams.set("ceid", ceid);
    return url.toString();
  }

  const url = new URL("https://news.google.com/rss");
  url.searchParams.set("hl", lang);
  url.searchParams.set("gl", cc);
  url.searchParams.set("ceid", ceid);
  return url.toString();
}

export const googleNewsRssProvider: DiscoverProvider = {
  id: "google-news-rss",
  label: "Google News RSS",

  isConfigured() {
    return true;
  },

  async fetch(query: DiscoverQuery): Promise<NormalizedArticle[]> {
    const url = buildUrl(query);
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) {
      throw new Error(`Google News RSS returned ${res.status}`);
    }
    const xml = await res.text();
    const feed = await parser.parseString(xml);

    return (feed.items ?? [])
      .filter((item) => item.link && item.title)
      .map((item, i) => {
        const { title, source } = extractSource(item);
        return {
          id: `google-news-rss:${item.link ?? i}`,
          title,
          source,
          url: item.link!.trim(),
          published_at: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
          snippet: stripHtml(item.contentSnippet ?? item.content ?? "").slice(0, 500),
          country: query.countryName,
          provider: "google-news-rss",
        };
      });
  },
};
