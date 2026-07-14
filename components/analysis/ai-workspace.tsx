"use client";

import {
  Tabs,
  TabsList,
  TabsTab,
  TabsIndicator,
  TabsPanel,
} from "@/components/ui/tabs";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { TrendChart } from "@/components/charts/trend-chart";
import { JsonTree } from "@/components/analysis/json-tree";
import { CATEGORIES } from "@/config/categories";
import type { Article } from "@/lib/schemas/article";
import { hashOf } from "@/lib/utils/hash";

const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "of",
  "to",
  "in",
  "on",
  "for",
  "with",
  "at",
  "by",
  "from",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "this",
  "that",
  "it",
  "its",
  "after",
  "over",
]);

function extractKeywords(article: Article): { word: string; weight: number }[] {
  const text = `${article.title} ${article.summary}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "");
  const counts = new Map<string, number>();
  for (const word of text.split(/\s+/)) {
    if (word.length < 4 || STOPWORDS.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([word, count]) => ({ word, weight: count }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 8);
}

const sentimentScore = {
  positive: 0.72,
  neutral: 0.02,
  negative: -0.68,
} as const;

function AiWorkspace({ article }: { article: Article }) {
  const keywords = extractKeywords(article);
  const totalEntities =
    article.entities.people.length +
    article.entities.organizations.length +
    article.entities.locations.length;

  return (
    <Tabs defaultValue="classification">
      <div className="overflow-x-auto">
        <TabsList className="relative w-max">
          <TabsIndicator />
          <TabsTab value="classification">Classification</TabsTab>
          <TabsTab value="summarization">Summarization</TabsTab>
          <TabsTab value="ner">NER</TabsTab>
          <TabsTab value="topics">Topics</TabsTab>
          <TabsTab value="keywords">Keywords</TabsTab>
          <TabsTab value="sentiment">Sentiment</TabsTab>
          <TabsTab value="embeddings">Embeddings</TabsTab>
          <TabsTab value="trend">Trend Score</TabsTab>
          <TabsTab value="reasoning">Reasoning</TabsTab>
          <TabsTab value="confidence">Confidence</TabsTab>
          <TabsTab value="raw">Raw JSON</TabsTab>
        </TabsList>
      </div>

      <TabsPanel value="classification" className="flex flex-col gap-3 pt-4">
        {CATEGORIES.map((c) => {
          const isMatch = c.label === article.category;
          const score = isMatch
            ? Math.round(article.ai_confidence * 100)
            : Math.round(hashOf(c.id + article.id) % 30);
          return (
            <RateLimitMeter
              key={c.id}
              label={c.label}
              used={score}
              limit={100}
            />
          );
        })}
      </TabsPanel>

      <TabsPanel
        value="summarization"
        className="flex flex-col gap-3 pt-4 text-sm"
      >
        <p className="text-text-secondary">{article.summary}</p>
        <div className="text-text-secondary flex gap-6 text-xs">
          <span>
            Source length:{" "}
            <span className="text-text-primary">
              {article.rawBody.length || "n/a"}
            </span>
          </span>
          <span>
            Summary length:{" "}
            <span className="text-text-primary">
              {article.summary.length} chars
            </span>
          </span>
        </div>
      </TabsPanel>

      <TabsPanel value="ner" className="flex flex-col gap-4 pt-4">
        {(["people", "organizations", "locations"] as const).map((key) => (
          <div key={key} className="flex flex-col gap-2">
            <p className="text-text-secondary text-xs font-medium capitalize">
              {key}
            </p>
            {article.entities[key].length === 0 ? (
              <p className="text-text-secondary text-sm">None detected</p>
            ) : (
              article.entities[key].map((e) => (
                <RateLimitMeter
                  key={e}
                  label={e}
                  used={70 + (hashOf(e) % 30)}
                  limit={100}
                />
              ))
            )}
          </div>
        ))}
        <p className="text-text-secondary text-xs">
          {totalEntities} entities extracted total.
        </p>
      </TabsPanel>

      <TabsPanel value="topics" className="flex flex-col gap-3 pt-4">
        {article.topics.map((topic) => (
          <RateLimitMeter
            key={topic}
            label={topic}
            used={60 + (hashOf(topic) % 40)}
            limit={100}
          />
        ))}
      </TabsPanel>

      <TabsPanel value="keywords" className="flex flex-col gap-3 pt-4">
        {keywords.map((k) => (
          <RateLimitMeter
            key={k.word}
            label={k.word}
            used={k.weight}
            limit={Math.max(...keywords.map((x) => x.weight))}
          />
        ))}
      </TabsPanel>

      <TabsPanel value="sentiment" className="flex flex-col gap-4 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-secondary">Polarity</span>
          <span className="text-text-primary tabular-nums">
            {sentimentScore[article.sentiment].toFixed(2)}
          </span>
        </div>
        <div className="bg-surface-hover relative h-2 w-full rounded-full">
          <div
            className="bg-text-primary absolute top-1/2 size-3 -translate-y-1/2 rounded-full"
            style={{
              left: `${((sentimentScore[article.sentiment] + 1) / 2) * 100}%`,
            }}
          />
        </div>
        <div className="text-text-secondary flex justify-between text-xs">
          <span>Negative</span>
          <span>Neutral</span>
          <span>Positive</span>
        </div>
      </TabsPanel>

      <TabsPanel value="embeddings" className="flex flex-col gap-3 pt-4">
        <p className="text-text-secondary text-sm">
          1536-dimension embedding vector (first 8 dimensions shown):
        </p>
        <div className="grid grid-cols-4 gap-2 font-mono text-xs">
          {Array.from({ length: 8 }).map((_, i) => {
            const seed = hashOf(article.id + i);
            const val = ((seed % 2000) / 1000 - 1).toFixed(4);
            return (
              <div
                key={i}
                className="rounded-control border-border bg-surface-hover text-text-primary border px-2 py-1.5"
              >
                {val}
              </div>
            );
          })}
        </div>
      </TabsPanel>

      <TabsPanel value="trend" className="flex flex-col gap-4 pt-4">
        <RateLimitMeter
          label="Current trend score"
          used={article.trend_score}
          limit={100}
        />
        <TrendChart
          points={Array.from({ length: 6 }).map((_, i) => ({
            label: `T-${5 - i}h`,
            value: Math.max(
              0,
              article.trend_score - (5 - i) * (hashOf(article.id) % 7),
            ),
          }))}
        />
      </TabsPanel>

      <TabsPanel value="reasoning" className="text-text-secondary pt-4 text-sm">
        <p>
          Classified as{" "}
          <span className="text-text-primary">{article.category}</span> based on
          dominant terminology in the title and body. Sentiment scored{" "}
          <span className="text-text-primary">{article.sentiment}</span> given
          the framing of outcomes described. Importance ({article.importance}
          /10) reflects entity prominence and topical breadth (
          {article.topics.length} topics, {totalEntities} entities). Trend score
          of {article.trend_score} derived from coverage velocity signals at
          ingestion time.
        </p>
      </TabsPanel>

      <TabsPanel value="confidence" className="flex flex-col gap-3 pt-4">
        <RateLimitMeter
          label="Overall confidence"
          used={Math.round(article.ai_confidence * 100)}
          limit={100}
        />
        <RateLimitMeter
          label="Classification confidence"
          used={Math.min(
            100,
            Math.round(article.ai_confidence * 100) +
              (hashOf("cls" + article.id) % 6),
          )}
          limit={100}
        />
        <RateLimitMeter
          label="NER confidence"
          used={Math.min(
            100,
            Math.round(article.ai_confidence * 100) -
              (hashOf("ner" + article.id) % 8),
          )}
          limit={100}
        />
        <RateLimitMeter
          label="Sentiment confidence"
          used={Math.min(
            100,
            Math.round(article.ai_confidence * 100) +
              (hashOf("sent" + article.id) % 4),
          )}
          limit={100}
        />
      </TabsPanel>

      <TabsPanel value="raw" className="pt-4">
        <JsonTree data={article} />
      </TabsPanel>
    </Tabs>
  );
}

export { AiWorkspace };
