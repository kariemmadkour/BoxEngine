import { z } from "zod";

/** What every provider adapter must normalize its raw response into before
 * it's allowed anywhere near Ollama's context — no raw HTML, no provider-
 * specific shapes. */
export const NormalizedArticleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  source: z.string().min(1),
  url: z.string().url(),
  published_at: z.string().min(1),
  snippet: z.string(),
  country: z.string(),
  provider: z.string().min(1),
});
export type NormalizedArticle = z.infer<typeof NormalizedArticleSchema>;

export const DISCOVER_PANELS = [
  "Box News",
  "Box Sports",
  "Box Business",
  "Box Tech",
  "Box World",
] as const;
export const DiscoverPanelSchema = z.enum(DISCOVER_PANELS);
export type DiscoverPanel = z.infer<typeof DiscoverPanelSchema>;

export const DiscoverSentimentSchema = z.enum(["positive", "neutral", "negative"]);

/** One story as Ollama's News Editor pass returns it — already deduped,
 * grouped, ranked, classified, and summarized. */
export const RankedStorySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  source: z.string().min(1),
  url: z.string().url(),
  published_at: z.string().min(1),
  summary: z.string().min(1),
  category: z.string().min(1),
  country: z.string(),
  language: z.string(),
  sentiment: DiscoverSentimentSchema,
  importance_score: z.number().min(0).max(100),
  breaking: z.boolean(),
  panel: DiscoverPanelSchema,
  low_quality_source: z.boolean().optional(),
  grouped_article_ids: z.array(z.string()).optional(),
});
export type RankedStory = z.infer<typeof RankedStorySchema>;

export const RankingResponseSchema = z.object({
  stories: z.array(RankedStorySchema),
});
export type RankingResponse = z.infer<typeof RankingResponseSchema>;

/** What Ollama/Claude actually has to produce for the ranking pass — no
 * title/source/url/published_at. Those are already known (they came from
 * the normalized input) and are re-attached by id after validation in
 * rank-articles.ts, instead of trusting the model to faithfully retype a
 * long article URL. This also keeps output — and therefore a local model's
 * generation time — much shorter. */
export const AiRankedStorySchema = z.object({
  id: z.string().min(1),
  summary: z.string().min(1),
  category: z.string().min(1),
  country: z.string(),
  language: z.string(),
  sentiment: DiscoverSentimentSchema,
  importance_score: z.number().min(0).max(100),
  breaking: z.boolean(),
  panel: DiscoverPanelSchema,
  low_quality_source: z.boolean().optional(),
  grouped_article_ids: z.array(z.string()).optional(),
});
export type AiRankedStory = z.infer<typeof AiRankedStorySchema>;

export const AiRankingResponseSchema = z.object({
  stories: z.array(AiRankedStorySchema),
});
export type AiRankingResponse = z.infer<typeof AiRankingResponseSchema>;

export const RewriteResponseSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  source_url: z.string().url(),
});
export type RewriteResponse = z.infer<typeof RewriteResponseSchema>;

/** Preset Search Profile — stored in Firestore, not hardcoded, so new
 * profiles can be added without a redeploy. `countryCode` is present when a
 * profile maps to a single country (e.g. "eg"); region-level profiles
 * (Europe/Asia/Africa) and "global" omit it and match by region instead. */
export const SearchProfileSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  searchFocus: z.string().min(1),
  categories: z.array(z.string()).min(1),
  countryCode: z.string().length(2).optional(),
  region: z.enum(["Africa", "Asia", "Europe", "Americas", "Oceania"]).optional(),
});
export type SearchProfile = z.infer<typeof SearchProfileSchema>;

export const PublishedStorySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  sourceUrl: z.string().url(),
  sourceName: z.string().min(1),
  panel: DiscoverPanelSchema,
  category: z.string(),
  country: z.string(),
  importanceScore: z.number().min(0).max(100),
  breaking: z.boolean(),
  originalPublishedAt: z.string(),
  publishedAt: z.string(),
  publishedBy: z.string(),
});
export type PublishedStory = z.infer<typeof PublishedStorySchema>;
