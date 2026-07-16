export type AiProviderId = "claude" | "ollama";

const OLLAMA_MODELS = ["llama3.1:8b", "llama3.3:70b", "qwen2.5:14b", "jais:13b"] as const;
export type OllamaModelId = (typeof OLLAMA_MODELS)[number];

function isOllamaModel(value: string): value is OllamaModelId {
  return (OLLAMA_MODELS as readonly string[]).includes(value);
}

/**
 * Env vars are only the *first-run defaults* for the `settings/ai`
 * Firestore doc (lib/ai/settings-store.ts) -- day-to-day on/off and
 * provider selection happens live from the Administration console.
 * CLAUDE_ENABLED is the one exception: a deploy-time safety flag that
 * intentionally cannot be overridden from the UI, so an operator must
 * explicitly opt a deployment into paid Claude usage.
 */
export const aiEnvDefaults = {
  aiEnabled: process.env.AI_ENABLED === "true",
  provider: (process.env.AI_PROVIDER === "claude" ? "claude" : "ollama") as AiProviderId,
  claudeEnabled: process.env.CLAUDE_ENABLED === "true",
  ollamaHost: process.env.OLLAMA_HOST || "http://localhost:11434",
  ollamaModel: (isOllamaModel(process.env.OLLAMA_MODEL ?? "")
    ? process.env.OLLAMA_MODEL
    : "qwen2.5:14b") as OllamaModelId,
};

export { OLLAMA_MODELS };
