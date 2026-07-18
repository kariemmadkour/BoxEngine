import { generateText } from "@/lib/ai/provider";
import { extractJson } from "@/lib/discover/json-extract";
import { buildRewriteUserMessage, REWRITE_SYSTEM_PROMPT } from "@/lib/discover/rewrite-prompt";
import { RewriteResponseSchema, type RankedStory, type RewriteResponse } from "@/lib/schemas/discover";

const MAX_ATTEMPTS = 2;

export async function rewriteStory(story: RankedStory): Promise<RewriteResponse> {
  let lastError: string | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const userMessage =
      buildRewriteUserMessage(story) +
      (lastError
        ? `\n\nYour previous response was invalid: ${lastError}. Return corrected valid JSON only.`
        : "");

    const raw = await generateText([
      { role: "system", content: REWRITE_SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ]);

    if (raw === null) {
      throw new Error("AI is disabled — enable it in the Admin console to use rewrite.");
    }

    try {
      const parsed: unknown = JSON.parse(extractJson(raw));
      return RewriteResponseSchema.parse(parsed);
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(
    `AI rewrite response failed schema validation after ${MAX_ATTEMPTS} attempts: ${lastError}`,
  );
}
