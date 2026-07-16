import { generateText } from "@/lib/ai/provider";
import type { SourceConfig } from "@/lib/schemas/source";
import type { RawArticle, RejectReason } from "@/lib/engine/types";
import {
  ClaudeExtractionSchema,
  ClaudeExtractionPartialSchema,
  type ClaudeExtraction,
} from "@/lib/schemas/article";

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

/** Used when the global AI master switch is off. No model call happens at
 * all -- the article still gets stored, just without AI-generated
 * summary/sentiment/entities, so ingestion never silently stalls just
 * because AI is disabled. */
function buildNonAiExtraction(raw: RawArticle, source: SourceConfig): ClaudeExtraction {
  return {
    category: source.defaultCategory,
    country: source.defaultCountry,
    language: source.defaultLanguage,
    sentiment: "neutral",
    importance: 5,
    trend_score: 0,
    ai_confidence: 0,
    summary: raw.rawSummary.slice(0, 280) || raw.title,
    key_takeaways: [],
    entities: { people: [], organizations: [], locations: [] },
    topics: [],
    breaking: false,
  };
}

export type RefineResult =
  | { ok: true; extraction: ClaudeExtraction; callsMade: number; aiGenerated: boolean }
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
      const text = await generateText([
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ]);

      if (text === null) {
        // AI globally disabled -- no call was made, no retry to do.
        return {
          ok: true,
          extraction: buildNonAiExtraction(raw, source),
          callsMade: 0,
          aiGenerated: false,
        };
      }

      lastParsed = extractJson(text);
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

  return { ok: true, extraction: strict.data, callsMade, aiGenerated: true };
}
