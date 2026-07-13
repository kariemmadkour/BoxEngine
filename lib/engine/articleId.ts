import { createHash } from "node:crypto";

import type { RawArticle } from "@/lib/engine/types";

/** Strips tracking params and trailing slashes so equivalent URLs hash identically. */
function canonicalizeUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    const dropParams = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "CMP",
      "ito",
      "ns_campaign",
      "ns_mchannel",
    ];
    dropParams.forEach((p) => url.searchParams.delete(p));
    url.hash = "";
    const pathname = url.pathname.replace(/\/+$/, "");
    return `${url.hostname.toLowerCase()}${pathname}${url.search}`;
  } catch {
    return null;
  }
}

/** Deterministic Firestore doc ID, stable across ingestion runs for the same article. */
export function computeArticleId(raw: RawArticle): string {
  const canonical = canonicalizeUrl(raw.link);
  const basis =
    canonical ?? `${raw.sourceId}|${raw.title.trim().toLowerCase()}`;
  return createHash("sha256").update(basis).digest("hex");
}
