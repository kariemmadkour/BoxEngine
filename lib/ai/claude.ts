import Anthropic from "@anthropic-ai/sdk";

import type { AiMessage } from "@/lib/ai/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = "claude-sonnet-5";

// temperature is deprecated/rejected by this model -- omitted rather than
// set, confirmed via a live 400 from the API during Phase 1.
export async function callClaude(messages: AiMessage[]): Promise<string> {
  const system = messages.find((m) => m.role === "system")?.content;
  const user = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n\n");

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1000,
    system,
    messages: [{ role: "user", content: user }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude response had no text block");
  }
  return textBlock.text;
}
