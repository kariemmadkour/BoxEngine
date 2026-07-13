import Anthropic from "@anthropic-ai/sdk";

import type { SourceConfig } from "@/lib/schemas/source";
import type { RawArticle, RejectReason } from "@/lib/engine/types";
import {
  ClaudeExtractionSchema,
  ClaudeExtractionPartialSchema,
  type ClaudeExtraction,
} from "@/lib/schemas/article";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = "claude-sonnet-5";
const MAX_BODY_CHARS = 4000;

const SYSTEM_PROMPT = `You are a news intelligence analyst for the Box Intelligence platform.
You will be given a raw news article. Extract structured intelligence
data from it. Respond with ONLY valid JSON matching this exact schema —
no commentary, no markdown fences:

{
  "category": string,        // World, Politics, Business, Technology, Sports, Markets, Science, Health, Entertainment, Other
  "country": string,
  "language": string,
  "sentiment": "positive" | "neutral" | "negative",
  "importance": number,       // 1-10
  "trend_score": number,      // 0-100
  "ai_confidence": number,    // 0-1
  "summary": string,
  "key_takeaways": string[],
  "entities": { "people": string[], "organizations": string[], "locations": string[] },
  "topics": string[],
  "breaking": boolean
}

"category" MUST be exactly one of the 10 listed values. Never return
null/empty for category or country — make your best estimate if
uncertain.`;

function buildUserPrompt(raw: RawArticle, source: SourceConfig): string {
  const body = raw.rawSummary.slice(0, MAX_BODY_CHARS);
  return `Source: ${source.name}
Default country (fallback only): ${source.defaultCountry}
Default category (fallback only): ${source.defaultCategory}
Published: ${raw.publishedAt}
Original URL: ${raw.link}
Title: ${raw.title}

Body:
${body}`;
}

const STRICT_REMINDER =
  "\n\nYour previous response was not valid JSON matching the schema. " +
  "Respond with ONLY the JSON object — no commentary, no markdown fences — matching the schema exactly.";

function extractJson(text: string): unknown {
  const stripped = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "");
  return JSON.parse(stripped);
}

export type RefineResult =
  | { ok: true; extraction: ClaudeExtraction; callsMade: number }
  | { ok: false; reason: RejectReason; callsMade: number; detail: string };

export async function refineArticle(
  raw: RawArticle,
  source: SourceConfig,
): Promise<RefineResult> {
  let callsMade = 0;
  let lastParsed: unknown = null;
  let lastError = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    callsMade++;
    try {
      const userPrompt =
        buildUserPrompt(raw, source) + (attempt === 1 ? STRICT_REMINDER : "");
      // temperature is deprecated/rejected by this model — omitted rather than the
      // spec's ~0.2, confirmed via a live 400 from the API.
      const response = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
      });

      const textBlock = response.content.find((block) => block.type === "text");
      if (!textBlock || textBlock.type !== "text") {
        lastError = "Claude response had no text block";
        continue;
      }

      lastParsed = extractJson(textBlock.text);
      break;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  if (lastParsed === null) {
    return {
      ok: false,
      reason: "claude_call_failed_twice",
      callsMade,
      detail: lastError,
    };
  }

  const partial = ClaudeExtractionPartialSchema.safeParse(lastParsed);
  if (!partial.success) {
    return {
      ok: false,
      reason: "invalid_after_fallback",
      callsMade,
      detail: partial.error.message,
    };
  }

  const merged = {
    ...partial.data,
    category: partial.data.category ?? source.defaultCategory,
    country: partial.data.country ?? source.defaultCountry,
    language: partial.data.language ?? source.defaultLanguage,
  };

  const strict = ClaudeExtractionSchema.safeParse(merged);
  if (!strict.success) {
    return {
      ok: false,
      reason: "invalid_after_fallback",
      callsMade,
      detail: strict.error.message,
    };
  }

  return { ok: true, extraction: strict.data, callsMade };
}
