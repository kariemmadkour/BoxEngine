import { generateText } from "@/lib/ai/provider";
import { extractJson } from "@/lib/discover/json-extract";
import { buildRankingUserMessage, RANKING_SYSTEM_PROMPT } from "@/lib/discover/ranking-prompt";
import type { DiscoverQuery } from "@/lib/discover/providers/types";
import {
  AiRankingResponseSchema,
  type AiRankedStory,
  type NormalizedArticle,
  type RankedStory,
} from "@/lib/schemas/discover";

const MAX_ATTEMPTS = 2;

// Bounds how many stories get ranked per request — both to keep a local
// Ollama model's small context window (4096 tokens; this host has 16GB RAM
// total with the 14B model alone using ~9.5GB, so raising num_ctx isn't a
// safe option) from silently truncating the prompt, and to keep Claude
// cost/latency predictable. Applied before both the AI and fallback paths
// so story counts stay consistent regardless of whether AI is enabled.
const MAX_ARTICLES_FOR_RANKING = 25;

function capByRecency(articles: NormalizedArticle[]): NormalizedArticle[] {
  return articles
    .slice()
    .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime())
    .slice(0, MAX_ARTICLES_FOR_RANKING);
}

function fallbackRank(articles: NormalizedArticle[]): RankedStory[] {
  return articles
    .map((a) => ({
      id: a.id,
      title: a.title,
      source: a.source,
      url: a.url,
      published_at: a.published_at,
      summary: a.snippet || a.title,
      category: "World",
      country: a.country,
      language: "en",
      sentiment: "neutral" as const,
      importance_score: 50,
      breaking: false,
      panel: "Box News" as const,
      low_quality_source: false,
    }));
}

export interface RankArticlesResult {
  stories: RankedStory[];
  aiGenerated: boolean;
}

/** Re-attaches title/source/url/published_at from the original normalized
 * article onto the model's slim per-story output. The model was given each
 * article's array *position* as its "id" (see ranking-prompt.ts — every
 * URL-based provider's real id is `"{provider}:{url}"`, too long to prompt
 * with), so a story is matched back to its source article by index. A story
 * whose id isn't a valid index is dropped rather than trusted with
 * placeholder values, since those fields aren't optional downstream. */
function mergeWithSourceArticles(
  aiStories: AiRankedStory[],
  articles: NormalizedArticle[],
): RankedStory[] {
  const stories: RankedStory[] = [];
  for (const story of aiStories) {
    const index = Number(story.id);
    const source = Number.isInteger(index) ? articles[index] : undefined;
    if (!source) continue;
    stories.push({
      ...story,
      id: source.id,
      title: source.title,
      source: source.source,
      url: source.url,
      published_at: source.published_at,
    });
  }
  return stories;
}

/** Sends the normalized, deduped article set to whichever AI provider the
 * Admin console has active (Claude or Ollama — see lib/ai/provider.ts) with
 * the News Editor system prompt, validates the JSON response against the
 * strict schema, and retries once with an error-correction hint if the
 * model returns something malformed. If the AI master switch is off,
 * falls back to a deterministic recency-based ranking instead of erroring,
 * matching the ingestion pipeline's ai_generated:false fallback pattern. */
export async function rankArticles(
  articles: NormalizedArticle[],
  query: DiscoverQuery,
): Promise<RankArticlesResult> {
  if (articles.length === 0) {
    return { stories: [], aiGenerated: true };
  }

  const capped = capByRecency(articles);
  let lastError: string | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const userMessage =
      buildRankingUserMessage(capped, query) +
      (lastError
        ? `\n\nYour previous response was invalid: ${lastError}. Return corrected valid JSON only.`
        : "");

    const raw = await generateText([
      { role: "system", content: RANKING_SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ]);

    if (raw === null) {
      return { stories: fallbackRank(capped), aiGenerated: false };
    }

    try {
      const parsed: unknown = JSON.parse(extractJson(raw));
      const validated = AiRankingResponseSchema.parse(parsed);
      return { stories: mergeWithSourceArticles(validated.stories, capped), aiGenerated: true };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(
    `AI ranking response failed schema validation after ${MAX_ATTEMPTS} attempts: ${lastError}`,
  );
}
