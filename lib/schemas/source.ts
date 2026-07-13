import { z } from "zod";

import { CategoryLabelSchema } from "@/lib/schemas/article";

export const ConnectorTypeSchema = z.enum(["rss", "api"]);
export type ConnectorType = z.infer<typeof ConnectorTypeSchema>;

export const SourceConfigSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  provider: z.string().min(1),
  connectorType: ConnectorTypeSchema,
  feedUrl: z.string().url().optional(),
  apiKeyEnvVar: z.string().optional(),
  defaultCountry: z.string().min(1),
  defaultLanguage: z.string().min(1),
  defaultCategory: CategoryLabelSchema,
  rateLimitPerDay: z.number().int().positive().optional(),
  rateLimitPerMinute: z.number().int().positive().optional(),
});
export type SourceConfig = z.infer<typeof SourceConfigSchema>;

/** Mutable run-state fields, stored alongside SourceConfig in the `sources` doc. */
export const SourceRunStateSchema = z.object({
  lastSyncAt: z.string().nullable(),
  lastError: z.string().nullable(),
  quotaRemaining: z.number().nullable(),
});
export type SourceRunState = z.infer<typeof SourceRunStateSchema>;

export const SourceDocSchema = SourceConfigSchema.extend(
  SourceRunStateSchema.shape,
);
export type SourceDoc = z.infer<typeof SourceDocSchema>;
