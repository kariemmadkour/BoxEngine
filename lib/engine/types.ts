import type { SourceConfig } from "@/lib/schemas/source";

/** Common shape every connector (RSS or API) normalizes into. */
export interface RawArticle {
  title: string;
  link: string;
  publishedAt: string;
  rawSummary: string;
  sourceId: string;
}

export interface Connector {
  fetch(source: SourceConfig): Promise<RawArticle[]>;
}

export type RejectReason =
  "claude_call_failed_twice" | "invalid_after_fallback" | "empty_content";

export interface SourceRunLog {
  sourceId: string;
  sourceName: string;
  connectorType: SourceConfig["connectorType"];
  fetched: number;
  duplicatesSkipped: number;
  claudeCallsMade: number;
  claudeCallsSucceeded: number;
  claudeCallsFailed: number;
  articlesWritten: number;
  articlesRejected: { title: string; reason: RejectReason; detail: string }[];
  error: string | null;
  skippedRateLimit: boolean;
}

export interface EngineRunLog {
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  sources: SourceRunLog[];
  totals: {
    fetched: number;
    duplicatesSkipped: number;
    claudeCallsMade: number;
    claudeCallsSucceeded: number;
    claudeCallsFailed: number;
    articlesWritten: number;
    articlesRejected: number;
  };
}
