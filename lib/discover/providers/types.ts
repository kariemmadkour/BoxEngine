import type { NormalizedArticle } from "@/lib/schemas/discover";

export interface DiscoverQuery {
  mode: "country" | "keyword";
  /** ISO 3166-1 alpha-2, lowercase (e.g. "eg", "us"). */
  countryCode: string;
  countryName: string;
  keyword?: string;
  profileId: string;
  /** Profile's focus categories — used as classification hints for Ollama,
   * not appended to provider queries (most news-search APIs return nothing
   * useful if you cram nine category phrases into `q`). */
  categories: string[];
  sinceHours: number;
}

export interface DiscoverProvider {
  id: string;
  label: string;
  /** False when the required API key/credential env var isn't set — the
   * orchestrator skips these instead of letting them fail noisily on every
   * request. */
  isConfigured(): boolean;
  fetch(query: DiscoverQuery): Promise<NormalizedArticle[]>;
}

export interface ProviderRunResult {
  providerId: string;
  providerLabel: string;
  ok: boolean;
  configured: boolean;
  articleCount: number;
  error?: string;
  tookMs: number;
}
