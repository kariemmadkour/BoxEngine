import type { RankedStory } from "@/lib/schemas/discover";

// Deliberately a separate, narrower prompt from the ranking pass — rewrite
// instructions shouldn't share a system prompt with classification/ranking
// instructions.
export const REWRITE_SYSTEM_PROMPT = `You are a copy editor for Box Intelligence.
Rewrite the given story in Box Intelligence's editorial voice: clear, neutral, factual, no sensationalism.
Preserve all facts — do not add, remove, or alter any factual claims.
Always cite the original source by name within the rewritten text.
Keep the rewrite under 400 words.

Return valid JSON only, matching this exact shape. No prose, no markdown, no commentary outside the JSON object:
{
  "title": "string — a clear, non-clickbait headline",
  "body": "string — the rewritten article body, under 400 words, citing the original source by name",
  "source_url": "string — the original article URL, unchanged"
}`;

export function buildRewriteUserMessage(story: RankedStory): string {
  return JSON.stringify({
    title: story.title,
    summary: story.summary,
    source: story.source,
    url: story.url,
    category: story.category,
  });
}
