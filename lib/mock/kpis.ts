export interface KpiMetric {
  id: string;
  label: string;
  value: number;
  delta?: number;
  format?: "number" | "percent" | "ms" | "perSecond";
}

export const OVERVIEW_KPIS: KpiMetric[] = [
  {
    id: "articles-ingested",
    label: "Articles Ingested",
    value: 48213,
    delta: 12.4,
  },
  { id: "stories-today", label: "Stories Today", value: 1284, delta: 6.1 },
  { id: "trending-topics", label: "Trending Topics", value: 37, delta: 3.2 },
  { id: "countries", label: "Countries", value: 92, delta: 0.5 },
  { id: "languages", label: "Languages", value: 24, delta: 0 },
  { id: "ai-summaries", label: "AI Summaries", value: 46890, delta: 11.8 },
  {
    id: "entities-extracted",
    label: "Entities Extracted",
    value: 156402,
    delta: 9.3,
  },
  { id: "publishers", label: "Publishers", value: 19, delta: 5.6 },
  {
    id: "active-connectors",
    label: "Active Connectors",
    value: 13,
    delta: -7.7,
  },
  { id: "queue-depth", label: "Queue Depth", value: 42, delta: -18.2 },
  {
    id: "processing-speed",
    label: "Processing Speed",
    value: 2.4,
    delta: 4.9,
    format: "perSecond",
  },
];

export interface ProviderUsage {
  provider: string;
  callsToday: number;
  successRate: number;
}

export const AI_PROVIDER_USAGE: ProviderUsage[] = [
  { provider: "Claude Sonnet 5", callsToday: 3120, successRate: 0.986 },
  { provider: "Claude Haiku 4.5", callsToday: 890, successRate: 0.994 },
];

export interface SystemMetric {
  id: string;
  label: string;
  used: number;
  limit: number;
}

export const SYSTEM_METRICS: SystemMetric[] = [
  {
    id: "firestore-reads",
    label: "Firestore Reads (today)",
    used: 184300,
    limit: 500000,
  },
  {
    id: "firestore-writes",
    label: "Firestore Writes (today)",
    used: 46890,
    limit: 200000,
  },
  {
    id: "bigquery-slots",
    label: "BigQuery Slot-ms",
    used: 61200,
    limit: 100000,
  },
  { id: "cache-hit-rate", label: "Cache Hit Rate", used: 87, limit: 100 },
];
