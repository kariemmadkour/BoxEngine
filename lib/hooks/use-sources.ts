"use client";

import { collection, getDocs } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";

import { db } from "@/lib/firebase/client";
import { SourceDocSchema, type SourceDoc } from "@/lib/schemas/source";
import type { ConnectorHealth } from "@/lib/mock/connectors";

async function fetchSources(): Promise<SourceDoc[]> {
  const snap = await getDocs(collection(db, "sources"));
  const sources: SourceDoc[] = [];
  for (const doc of snap.docs) {
    const parsed = SourceDocSchema.safeParse(doc.data());
    if (parsed.success) sources.push(parsed.data);
  }
  return sources;
}

export function useSources() {
  return useQuery({
    queryKey: ["sources"],
    queryFn: fetchSources,
    staleTime: 30_000,
  });
}

/** Maps a real Firestore source doc onto the exact ConnectorHealth shape
 * ConnectorCard already renders — no component changes needed for real data. */
export function sourceDocToConnectorHealth(source: SourceDoc): ConnectorHealth {
  const errorsToday = source.errorsToday ?? 0;
  const status: ConnectorHealth["status"] =
    errorsToday > 2 ? "danger" : errorsToday > 0 || source.lastError ? "warning" : "success";

  return {
    sourceId: source.id,
    name: source.name,
    provider: source.provider,
    connectorType: source.connectorType,
    status,
    latencyMs: source.lastLatencyMs ?? 0,
    requestsToday: source.quotaUsedToday ?? 0,
    rateLimitUsed: source.quotaUsedToday ?? 0,
    rateLimitTotal: source.dailyQuotaCap ?? source.rateLimitPerDay ?? 0,
    errorsToday,
    lastSyncAt: source.lastSyncAt ?? new Date(0).toISOString(),
    // No per-connector versioning exists yet — one deployed implementation per source.
    version: "v1.0",
  };
}

export function useConnectorHealth() {
  const sourcesQuery = useSources();
  return {
    ...sourcesQuery,
    data: sourcesQuery.data?.map(sourceDocToConnectorHealth),
  };
}
