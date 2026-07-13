import { adminDb } from "@/lib/firebase/admin";
import { computeArticleId } from "@/lib/engine/articleId";
import {
  ArticleSchema,
  type Article,
  type ClaudeExtraction,
} from "@/lib/schemas/article";
import type { SourceConfig } from "@/lib/schemas/source";
import type { RawArticle } from "@/lib/engine/types";

export async function storeArticle(
  raw: RawArticle,
  extraction: ClaudeExtraction,
  source: SourceConfig,
): Promise<string> {
  const id = computeArticleId(raw);
  const article: Article = ArticleSchema.parse({
    id,
    title: raw.title,
    url: raw.link,
    sourceId: source.id,
    sourceName: source.name,
    publishedAt: raw.publishedAt,
    ingestedAt: new Date().toISOString(),
    rawBody: raw.rawSummary,
    ...extraction,
  });
  await adminDb.collection("articles").doc(id).set(article);
  return id;
}

export async function updateSourceRunState(
  sourceId: string,
  state: { lastSyncAt: string; lastError: string | null },
): Promise<void> {
  await adminDb.collection("sources").doc(sourceId).set(state, { merge: true });
}
