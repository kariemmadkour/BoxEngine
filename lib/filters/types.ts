import type { CategoryId } from "@/config/categories";

export type DateRangePreset = "today" | "7d" | "30d" | "all";
export type SentimentFilter = "all" | "positive" | "neutral" | "negative";
export type SortBy = "recent" | "important" | "trending" | "discussed";

export interface FilterState {
  category: CategoryId | "all";
  country: string;
  region: string;
  language: string;
  source: string;
  dateRange: DateRangePreset;
  sentiment: SentimentFilter;
  importance: [number, number];
  trendScore: [number, number];
  aiConfidence: number;
  breakingOnly: boolean;
  cluster: string;
  entity: string;
  topic: string;
  keyword: string;
  sortBy: SortBy;
  savedOnly: boolean;
}

export const DEFAULT_FILTER_STATE: FilterState = {
  category: "all",
  country: "all",
  region: "all",
  language: "all",
  source: "all",
  dateRange: "all",
  sentiment: "all",
  importance: [1, 10],
  trendScore: [0, 100],
  aiConfidence: 0,
  breakingOnly: false,
  cluster: "all",
  entity: "",
  topic: "all",
  keyword: "",
  sortBy: "recent",
  savedOnly: false,
};

/** Count of filters set away from their default — drives the "More filters" badge. */
export function countActiveFilters(state: FilterState): number {
  let count = 0;
  if (state.category !== "all") count++;
  if (state.country !== "all") count++;
  if (state.region !== "all") count++;
  if (state.language !== "all") count++;
  if (state.source !== "all") count++;
  if (state.dateRange !== "all") count++;
  if (state.sentiment !== "all") count++;
  if (state.importance[0] !== 1 || state.importance[1] !== 10) count++;
  if (state.trendScore[0] !== 0 || state.trendScore[1] !== 100) count++;
  if (state.aiConfidence !== 0) count++;
  if (state.breakingOnly) count++;
  if (state.cluster !== "all") count++;
  if (state.entity.trim() !== "") count++;
  if (state.topic !== "all") count++;
  if (state.savedOnly) count++;
  return count;
}
