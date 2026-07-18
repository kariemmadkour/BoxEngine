import { createHash } from "node:crypto";

import { adminDb } from "@/lib/firebase/admin";
import type { NormalizedArticle } from "@/lib/schemas/discover";
import type { ProviderRunResult } from "@/lib/discover/providers/types";

const COLLECTION = "discoverCache";
const TTL_MINUTES = 12;

export interface CacheKeyInput {
  mode: string;
  countryCode: string;
  keyword?: string;
  profileId: string;
}

/** {mode, country, keyword, profile} -> a stable Firestore doc ID. */
export function buildCacheKey(input: CacheKeyInput): string {
  const raw = JSON.stringify({
    mode: input.mode,
    country: input.countryCode.toLowerCase(),
    keyword: input.keyword?.trim().toLowerCase() ?? "",
    profile: input.profileId,
  });
  return createHash("sha256").update(raw).digest("hex");
}

export interface CachedFeed {
  articles: NormalizedArticle[];
  providerResults: ProviderRunResult[];
}

interface CacheEntry extends CachedFeed {
  cachedAt: string;
  expiresAt: number;
}

/** Firestore-backed provider-response cache (no Redis in this stack) — a
 * 10-15 min TTL keeps repeated page loads for the same query from re-hitting
 * rate-limited provider APIs. Stores providerResults alongside the articles
 * so a cache hit can still report accurate "N/M providers responded" instead
 * of showing zero (the fan-out never ran on this request). */
export async function getCachedFeed(key: string): Promise<CachedFeed | null> {
  const doc = await adminDb.collection(COLLECTION).doc(key).get();
  if (!doc.exists) return null;
  const data = doc.data() as Partial<CacheEntry> | undefined;
  if (!data || typeof data.expiresAt !== "number" || Date.now() > data.expiresAt) return null;
  // Defensive: an entry written under an older cache schema (or otherwise
  // malformed) is treated as a miss rather than handed to the caller with
  // fields missing -- self-heals instead of crashing downstream consumers.
  if (!Array.isArray(data.articles) || !Array.isArray(data.providerResults)) return null;
  return { articles: data.articles, providerResults: data.providerResults };
}

export async function setCachedFeed(key: string, feed: CachedFeed): Promise<void> {
  const entry: CacheEntry = {
    ...feed,
    cachedAt: new Date().toISOString(),
    expiresAt: Date.now() + TTL_MINUTES * 60 * 1000,
  };
  await adminDb.collection(COLLECTION).doc(key).set(entry);
}
