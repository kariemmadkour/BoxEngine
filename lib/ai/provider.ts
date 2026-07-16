import { callClaude } from "@/lib/ai/claude";
import { aiEnvDefaults } from "@/lib/ai/env-defaults";
import { callOllama } from "@/lib/ai/ollama";
import { getAiSettings } from "@/lib/ai/settings-store";
import type { AiMessage } from "@/lib/ai/types";

/**
 * The single call site every AI-consuming feature goes through -- nothing
 * else in the app talks to Claude or Ollama directly. Returns `null` when
 * the global master switch is off, so callers can fall back to non-AI
 * behavior instead of treating "disabled" as an error.
 */
export async function generateText(messages: AiMessage[]): Promise<string | null> {
  const settings = await getAiSettings();

  if (!settings.aiEnabled) {
    return null;
  }

  if (settings.provider === "claude") {
    if (!aiEnvDefaults.claudeEnabled || !process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        "AI provider is set to Claude, but CLAUDE_ENABLED is not \"true\" in this " +
          "deployment's environment (or ANTHROPIC_API_KEY is missing) -- this is an " +
          "intentional safety flag an admin can't override from the console, so an " +
          "operator has to explicitly opt this deployment into paid Claude usage.",
      );
    }
    return callClaude(messages);
  }

  return callOllama(messages, settings.ollamaModel, aiEnvDefaults.ollamaHost);
}
