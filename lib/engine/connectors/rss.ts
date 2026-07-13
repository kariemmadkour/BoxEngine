import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";

import Parser from "rss-parser";

import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector, RawArticle } from "@/lib/engine/types";

// A handful of outlets front their RSS with a WAF that resets connections from
// Node's fetch/undici TLS client hello (curl and Node's classic https module are
// both fine) — fetching with `https`/`http` directly sidesteps that uniformly.
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function fetchText(url: string, redirectsLeft = 5): Promise<string> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https:") ? https : http;
    const req = client.get(
      url,
      {
        headers: {
          "User-Agent": BROWSER_USER_AGENT,
          "Accept-Encoding": "gzip, deflate, br",
        },
        timeout: 15_000,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (
          status >= 300 &&
          status < 400 &&
          res.headers.location &&
          redirectsLeft > 0
        ) {
          res.resume();
          const nextUrl = new URL(res.headers.location, url).toString();
          fetchText(nextUrl, redirectsLeft - 1).then(resolve, reject);
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`RSS fetch of ${url} returned HTTP ${status}`));
          return;
        }

        const encoding = (res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          encoding === "gzip"
            ? res.pipe(zlib.createGunzip())
            : encoding === "br"
              ? res.pipe(zlib.createBrotliDecompress())
              : encoding === "deflate"
                ? res.pipe(zlib.createInflate())
                : res;

        const chunks: Buffer[] = [];
        stream.on("data", (c) => chunks.push(c));
        stream.on("end", () =>
          resolve(Buffer.concat(chunks).toString("utf-8")),
        );
        stream.on("error", reject);
      },
    );
    req.on("timeout", () =>
      req.destroy(new Error(`RSS fetch of ${url} timed out`)),
    );
    req.on("error", reject);
  });
}

const parser = new Parser({ timeout: 15_000 });

export const rssConnector: Connector = {
  async fetch(source: SourceConfig): Promise<RawArticle[]> {
    if (!source.feedUrl) {
      throw new Error(`RSS source ${source.id} has no feedUrl configured`);
    }

    let xml: string;
    try {
      xml = await fetchText(source.feedUrl);
    } catch {
      // one retry for transient resets (some WAFs intermittently reset connections)
      xml = await fetchText(source.feedUrl);
    }
    const feed = await parser.parseString(xml);

    return (feed.items ?? [])
      .filter((item) => item.link && item.title)
      .map((item) => ({
        title: item.title!.trim(),
        link: item.link!.trim(),
        publishedAt: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
        rawSummary: (
          item.contentSnippet ??
          item.content ??
          item.summary ??
          ""
        ).trim(),
        sourceId: source.id,
      }));
  },
};
