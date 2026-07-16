import { adminDb } from "@/lib/firebase/admin";
import { computeArticleId } from "@/lib/engine/articleId";
import { getDailyQuotaCap } from "@/lib/engine/rateLimiter";
import {
  ArticleSchema,
  type Article,
  type ClaudeExtraction,
} from "@/lib/schemas/article";
import type { SourceConfig } from "@/lib/schemas/source";
import type { EngineRunLog, RawArticle } from "@/lib/engine/types";

const MAX_RETAINED_RUNS = 50;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function storeArticle(
  raw: RawArticle,
  extraction: ClaudeExtraction,
  source: SourceConfig,
  aiGenerated: boolean = true,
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
    ai_generated: aiGenerated,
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

/**
 * Real run history for the Administration console's Logs page -- each run
 * is capped (rejected-article detail trimmed) to keep docs small, and the
 * collection is pruned to the most recent MAX_RETAINED_RUNS so it doesn't
 * grow unbounded under the 5-minute cron cadence.
 */
export async function persistRunLog(log: EngineRunLog): Promise<void> {
  const trimmed: EngineRunLog = {
    ...log,
    sources: log.sources.map((s) => ({
      ...s,
      articlesRejected: s.articlesRejected.slice(0, 5),
    })),
  };

  await adminDb.collection("runs").add(trimmed);

  const overflow = await adminDb
    .collection("runs")
    .orderBy("startedAt", "desc")
    .offset(MAX_RETAINED_RUNS)
    .limit(20)
    .get();
  if (!overflow.empty) {
    const batch = adminDb.batch();
    overflow.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }
}
