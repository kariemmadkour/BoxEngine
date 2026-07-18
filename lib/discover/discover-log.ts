import { adminDb } from "@/lib/firebase/admin";

export type DiscoverLogEvent =
  | { type: "cache_hit" | "cache_miss"; cacheKey: string; mode: string; countryCode: string }
  | { type: "provider_result"; providerId: string; ok: boolean; articleCount: number; error?: string; tookMs: number }
  | { type: "ranking_success"; storyCount: number; aiGenerated: boolean }
  | { type: "ranking_failure"; error: string }
  | { type: "rewrite_success" }
  | { type: "rewrite_failure"; error: string };

/** Lightweight observability for the Discover pipeline — provider failures,
 * cache hit rate, and Ollama JSON validation failures, surfaced in the
 * Admin console. Logging must never break the request it's describing, so
 * failures here are swallowed rather than thrown. */
export async function logDiscoverEvent(event: DiscoverLogEvent): Promise<void> {
  try {
    await adminDb.collection("discoverLogs").add({
      ...event,
      at: new Date().toISOString(),
    });
  } catch {
    // best-effort only
  }
}
