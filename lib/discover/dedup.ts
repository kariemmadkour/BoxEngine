import type { NormalizedArticle } from "@/lib/schemas/discover";

function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname}`.replace(/\/$/, "").toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

function tokenize(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2),
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

const TITLE_SIMILARITY_THRESHOLD = 0.75;

/** Two-pass dedup across the merged provider output: exact URL match first
 * (cheap, catches the common case of two providers surfacing the same
 * article), then title-token similarity (catches the same story republished
 * under a different URL by a different outlet/provider). Keeps whichever
 * copy has the longer snippet, since that's usually the more complete one
 * to hand to Ollama. */
export function dedupeArticles(articles: NormalizedArticle[]): NormalizedArticle[] {
  const sorted = [...articles].sort((a, b) => b.snippet.length - a.snippet.length);
  const kept: NormalizedArticle[] = [];
  const seenUrls = new Set<string>();

  for (const article of sorted) {
    const normalizedUrl = normalizeUrl(article.url);
    if (seenUrls.has(normalizedUrl)) continue;

    const titleTokens = tokenize(article.title);
    const isDuplicateTitle = kept.some(
      (existing) => jaccardSimilarity(titleTokens, tokenize(existing.title)) >= TITLE_SIMILARITY_THRESHOLD,
    );
    if (isDuplicateTitle) continue;

    seenUrls.add(normalizedUrl);
    kept.push(article);
  }

  return kept;
}
