import { z } from "zod";

import { OLLAMA_MODELS } from "@/lib/ai/env-defaults";

export const AiSettingsSchema = z.object({
  aiEnabled: z.boolean(),
  provider: z.enum(["claude", "ollama"]),
  ollamaModel: z.enum(OLLAMA_MODELS),
  updatedAt: z.string(),
  updatedBy: z.string().nullable().optional(),
});
export type AiSettings = z.infer<typeof AiSettingsSchema>;

/** What the Administration console is allowed to write -- updatedAt/By are
 * stamped server-side, never trusted from the client. */
export const AiSettingsInputSchema = z.object({
  aiEnabled: z.boolean(),
  provider: z.enum(["claude", "ollama"]),
  ollamaModel: z.enum(OLLAMA_MODELS),
});
export type AiSettingsInput = z.infer<typeof AiSettingsInputSchema>;
