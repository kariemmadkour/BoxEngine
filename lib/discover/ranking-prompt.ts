import type { DiscoverQuery } from "@/lib/discover/providers/types";
import { DISCOVER_PANELS, type NormalizedArticle } from "@/lib/schemas/discover";

export const RANKING_SYSTEM_PROMPT = `You are the AI News Editor for Box Intelligence.
Your job is NOT to search the Internet.
Your job is to analyze the retrieved articles provided to you.

Tasks:
1. Remove duplicate stories.
2. Group articles covering the same event.
3. Rank stories by importance.
4. Detect fake or low-quality sources.
5. Generate a concise summary for each ranked story.
6. Assign to each story:
   - Category
   - Country
   - Language
   - Sentiment
   - Importance Score (0-100)
   - Breaking News flag (true/false)
   - Suggested display panel (one of: ${DISCOVER_PANELS.join(", ")})

Each input article has a short numeric "id" (its position, e.g. "0", "1") — reuse it
exactly, don't invent a new one.
Return valid JSON only, matching this exact shape. No prose, no markdown, no commentary
outside the JSON object, and no fields beyond what's listed here (do not repeat the
article's title/source/url/published_at back — the app already has those):
{
  "stories": [
    {
      "id": "string — reuse one of the input article ids",
      "summary": "string, 2-3 sentences",
      "category": "string",
      "country": "string",
      "language": "string",
      "sentiment": "positive | neutral | negative",
      "importance_score": "number, 0-100",
      "breaking": "boolean",
      "panel": "one of: ${DISCOVER_PANELS.join(", ")}",
      "low_quality_source": "boolean",
      "grouped_article_ids": "string[] — ids of other input articles covering the same event, omit if none"
    }
  ]
}`;

// Local Ollama models run with a small context window (this deployment's
// default is 4096 tokens, sized for the host's available memory). Article
// *count* is capped one layer up in rank-articles.ts (applies to the
// fallback path too). Here we also: (a) trim snippets, (b) drop `url` and
// `provider`, and (c) replace each article's real `id` with its position in
// this array. Every URL-based provider builds its real id as
// `"{provider}:{url}"` (see lib/discover/providers/*.ts) for dedup
// purposes — those ids are just as long and high-entropy as the URLs
// themselves, and sending them here defeated the whole point of dropping
// `url`. The model only ever needs a short token to reference an article by;
// rank-articles.ts maps the positional id back to the real article by index.
const MAX_SNIPPET_CHARS = 100;

interface RankingArticleView {
  id: string;
  title: string;
  source: string;
  published_at: string;
  snippet: string;
  country: string;
}

function toPromptView(articles: NormalizedArticle[]): RankingArticleView[] {
  return articles.map((a, i) => ({
    id: String(i),
    title: a.title,
    source: a.source,
    published_at: a.published_at,
    snippet: a.snippet.length > MAX_SNIPPET_CHARS ? `${a.snippet.slice(0, MAX_SNIPPET_CHARS)}…` : a.snippet,
    country: a.country,
  }));
}

export function buildRankingUserMessage(articles: NormalizedArticle[], query: DiscoverQuery): string {
  return JSON.stringify({
    instruction:
      query.mode === "keyword"
        ? `Focus on stories relevant to the keyword "${query.keyword}" in ${query.countryName}.`
        : `Focus on the most important stories for ${query.countryName}.`,
    classification_hints: query.categories,
    articles: toPromptView(articles),
  });
}
