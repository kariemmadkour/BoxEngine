import { adminDb } from "@/lib/firebase/admin";
import type { SourceConfig } from "@/lib/schemas/source";

const RSS_MIN_INTERVAL_MINUTES = 12;

/** Spreads keyed-API fetches evenly across the source's published daily quota. */
function minIntervalMinutes(source: SourceConfig): number {
  if (source.connectorType === "rss") return RSS_MIN_INTERVAL_MINUTES;
  const perDay = source.rateLimitPerDay ?? 24;
  return Math.max(1, Math.ceil(1440 / perDay));
}

export async function shouldSkipForRateLimit(
  source: SourceConfig,
): Promise<boolean> {
  const snap = await adminDb.collection("sources").doc(source.id).get();
  const lastSyncAt = snap.get("lastSyncAt") as string | null | undefined;
  if (!lastSyncAt) return false;
  const elapsedMs = Date.now() - new Date(lastSyncAt).getTime();
  return elapsedMs < minIntervalMinutes(source) * 60_000;
}
