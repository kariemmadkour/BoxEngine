import { adminDb } from "@/lib/firebase/admin";
import { computeArticleId } from "@/lib/engine/articleId";
import { getDailyQuotaCap } from "@/lib/engine/rateLimiter";
import {
  ArticleSchema,
  type Article,
  type ClaudeExtraction,
} from "@/lib/schemas/article";
import type { SourceConfig } from "@/lib/schemas/source";
import type { RawArticle } from "@/lib/engine/types";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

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

/**
 * Records a real fetch attempt against the source's daily quota (reset at
 * UTC midnight) alongside lastSyncAt/lastError/latency, so the Connectors
 * page reflects genuine usage rather than placeholder numbers. errorsToday
 * is the same daily-reset pattern applied to failure count.
 */
export async function updateSourceRunState(
  source: SourceConfig,
  state: { lastSyncAt: string; lastError: string | null; latencyMs: number },
): Promise<void> {
  const ref = adminDb.collection("sources").doc(source.id);
  const snap = await ref.get();
  const today = todayKey();
  const isNewDay = snap.get("quotaResetDate") !== today;

  const storedUsed = (snap.get("quotaUsedToday") as number | undefined) ?? 0;
  const quotaUsedToday = isNewDay ? 1 : storedUsed + 1;

  const storedErrors = (snap.get("errorsToday") as number | undefined) ?? 0;
  const errorsToday = (isNewDay ? 0 : storedErrors) + (state.lastError ? 1 : 0);

  const dailyQuotaCap = getDailyQuotaCap(source);
  const quotaRemaining = Math.max(0, dailyQuotaCap - quotaUsedToday);

  await ref.set(
    {
      lastSyncAt: state.lastSyncAt,
      lastError: state.lastError,
      lastLatencyMs: state.latencyMs,
      quotaUsedToday,
      quotaResetDate: today,
      quotaRemaining,
      dailyQuotaCap,
      errorsToday,
    },
    { merge: true },
  );
}
