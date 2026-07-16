import { ALL_SOURCES } from "@/config/sources";
import { resolveConnector } from "@/lib/engine/connectors";
import { isDuplicate } from "@/lib/engine/dedup";
import { refineArticle } from "@/lib/engine/refine";
import { persistRunLog, storeArticle, updateSourceRunState } from "@/lib/engine/store";
import { shouldSkipForRateLimit } from "@/lib/engine/rateLimiter";
import { mapWithConcurrency } from "@/lib/engine/concurrency";
import { computeArticleId } from "@/lib/engine/articleId";
import type { EngineRunLog, SourceRunLog } from "@/lib/engine/types";
import type { SourceConfig } from "@/lib/schemas/source";

const REFINE_CONCURRENCY = 5;

export interface RunEngineOptions {
  /** Restrict the run to these source IDs. Omit to run every configured source. */
  sourceIds?: string[];
  /** Bypass the per-source rate-limit cadence check (for on-demand testing). */
  force?: boolean;
}

async function runSource(
  source: SourceConfig,
  force: boolean,
): Promise<SourceRunLog> {
  const log: SourceRunLog = {
    sourceId: source.id,
    sourceName: source.name,
    connectorType: source.connectorType,
    fetched: 0,
    duplicatesSkipped: 0,
    claudeCallsMade: 0,
    claudeCallsSucceeded: 0,
    claudeCallsFailed: 0,
    articlesWritten: 0,
    articlesRejected: [],
    error: null,
    skippedRateLimit: false,
  };

  if (!force && (await shouldSkipForRateLimit(source))) {
    log.skippedRateLimit = true;
    return log;
  }

  const fetchStart = Date.now();
  try {
    const connector = resolveConnector(source);
    const rawArticles = await connector.fetch(source);
    const latencyMs = Date.now() - fetchStart;
    log.fetched = rawArticles.length;

    // Guards against two near-identical items in the same fetch (RSS feeds sometimes
    // repeat an entry) both slipping past the Firestore dedup check concurrently.
    const seenInThisRun = new Set<string>();

    await mapWithConcurrency(rawArticles, REFINE_CONCURRENCY, async (raw) => {
      if (!raw.title.trim() || !raw.link.trim()) return;

      const id = computeArticleId(raw);
      if (seenInThisRun.has(id)) {
        log.duplicatesSkipped++;
        return;
      }
      seenInThisRun.add(id);

      if (await isDuplicate(raw)) {
        log.duplicatesSkipped++;
        return;
      }

      const result = await refineArticle(raw, source);
      log.claudeCallsMade += result.callsMade;

      if (result.ok) {
        log.claudeCallsSucceeded++;
        await storeArticle(raw, result.extraction, source, result.aiGenerated);
        log.articlesWritten++;
      } else {
        log.claudeCallsFailed++;
        log.articlesRejected.push({
          title: raw.title,
          reason: result.reason,
          detail: result.detail,
        });
      }
    });

    await updateSourceRunState(source, {
      lastSyncAt: new Date().toISOString(),
      lastError: null,
      latencyMs,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log.error = message;
    await updateSourceRunState(source, {
      lastSyncAt: new Date().toISOString(),
      lastError: message,
      latencyMs: Date.now() - fetchStart,
    });
  }

  return log;
}

export async function runEngine(
  options: RunEngineOptions = {},
): Promise<EngineRunLog> {
  const startedAt = new Date();
  const sources = options.sourceIds
    ? ALL_SOURCES.filter((s) => options.sourceIds!.includes(s.id))
    : ALL_SOURCES;

  const results = await Promise.all(
    sources.map((s) => runSource(s, options.force ?? false)),
  );

  const finishedAt = new Date();
  const totals = results.reduce(
    (acc, r) => ({
      fetched: acc.fetched + r.fetched,
      duplicatesSkipped: acc.duplicatesSkipped + r.duplicatesSkipped,
      claudeCallsMade: acc.claudeCallsMade + r.claudeCallsMade,
      claudeCallsSucceeded: acc.claudeCallsSucceeded + r.claudeCallsSucceeded,
      claudeCallsFailed: acc.claudeCallsFailed + r.claudeCallsFailed,
      articlesWritten: acc.articlesWritten + r.articlesWritten,
      articlesRejected: acc.articlesRejected + r.articlesRejected.length,
    }),
    {
      fetched: 0,
      duplicatesSkipped: 0,
      claudeCallsMade: 0,
      claudeCallsSucceeded: 0,
      claudeCallsFailed: 0,
      articlesWritten: 0,
      articlesRejected: 0,
    },
  );

  const runLog: EngineRunLog = {
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    sources: results,
    totals,
  };

  await persistRunLog(runLog);

  return runLog;
}
