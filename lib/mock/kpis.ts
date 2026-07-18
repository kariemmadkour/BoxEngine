/**
 * Every KPI id shown on the Overview grid — all are backed by real Firestore
 * data (see lib/hooks/use-overview-stats.ts). No fabricated values or fake
 * day-over-day deltas: this app has no historical snapshot to diff against,
 * so a "delta" would just be a made-up number.
 */
export const OVERVIEW_KPI_IDS = [
  "articles-ingested",
  "stories-today",
  "trending-topics",
  "countries",
  "languages",
  "ai-summaries",
  "entities-extracted",
  "publishers",
  "active-connectors",
] as const;

export type OverviewKpiId = (typeof OVERVIEW_KPI_IDS)[number];
