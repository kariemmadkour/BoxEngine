import { ALL_SOURCES } from "@/config/sources";
import { hashOf } from "@/lib/utils/hash";

export interface ConnectorHealth {
  sourceId: string;
  name: string;
  provider: string;
  connectorType: "rss" | "api";
  status: "success" | "warning" | "danger";
  latencyMs: number;
  requestsToday: number;
  rateLimitUsed: number;
  rateLimitTotal: number;
  errorsToday: number;
  lastSyncAt: string;
  version: string;
}

export const CONNECTOR_HEALTH: ConnectorHealth[] = ALL_SOURCES.map((source) => {
  const h = hashOf(source.id);
  const errorsToday = h % 11 === 0 ? (h % 4) + 1 : 0;
  const status: ConnectorHealth["status"] =
    errorsToday > 2 ? "danger" : errorsToday > 0 ? "warning" : "success";
  const rateLimitTotal =
    source.rateLimitPerDay ?? (source.connectorType === "rss" ? 144 : 500);
  const rateLimitUsed = Math.min(
    rateLimitTotal,
    Math.round(((h % 100) / 100) * rateLimitTotal),
  );
  const minutesAgo = (h % 45) + 1;

  return {
    sourceId: source.id,
    name: source.name,
    provider: source.provider,
    connectorType: source.connectorType,
    status,
    latencyMs: 180 + (h % 900),
    requestsToday: 20 + (h % 480),
    rateLimitUsed,
    rateLimitTotal,
    errorsToday,
    lastSyncAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
    version: `v1.${h % 9}.${h % 4}`,
  };
});
