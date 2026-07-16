import { z } from "zod";

import { CATEGORIES } from "@/config/categories";

const CATEGORY_LABELS = CATEGORIES.map((c) => c.label) as [string, ...string[]];

export const CategoryLabelSchema = z.enum(CATEGORY_LABELS);
export type CategoryLabel = z.infer<typeof CategoryLabelSchema>;

export const SentimentSchema = z.enum(["positive", "neutral", "negative"]);

export const EntitiesSchema = z.object({
  people: z.array(z.string()),
  organizations: z.array(z.string()),
  locations: z.array(z.string()),
});

/**
 * Fields Claude is asked to extract. Kept separate (and mostly optional) from
 * ArticleSchema because a first-pass Claude response may be partial —
 * refine.ts fills gaps from source defaults before the strict pass.
 */
export const ClaudeExtractionSchema = z.object({
  category: CategoryLabelSchema,
  country: z.string().min(1),
  language: z.string().min(1),
  sentiment: SentimentSchema,
  importance: z.number().min(1).max(10),
  trend_score: z.number().min(0).max(100),
  ai_confidence: z.number().min(0).max(1),
  summary: z.string().min(1),
  key_takeaways: z.array(z.string()),
  entities: EntitiesSchema,
  topics: z.array(z.string()),
  breaking: z.boolean(),
});
export type ClaudeExtraction = z.infer<typeof ClaudeExtractionSchema>;

export const ClaudeExtractionPartialSchema = ClaudeExtractionSchema.partial();
export type ClaudeExtractionPartial = z.infer<
  typeof ClaudeExtractionPartialSchema
>;

export const ArticleSchema = ClaudeExtractionSchema.extend({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url(),
  sourceId: z.string().min(1),
  sourceName: z.string().min(1),
  publishedAt: z.string().min(1),
  ingestedAt: z.string().min(1),
  rawBody: z.string(),
  // Optional (not defaulted) so pre-existing real articles from before the
  // AI provider toggle safely parse with this field simply absent. false
  // means the AI master switch was off at ingestion time -- these fields
  // are source-default/heuristic fallback, not a real Claude/Ollama call.
  ai_generated: z.boolean().optional(),
});
export type Article = z.infer<typeof ArticleSchema>;
