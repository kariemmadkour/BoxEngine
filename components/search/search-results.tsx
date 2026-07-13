"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { TrendChart } from "@/components/charts/trend-chart";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Timeline, type TimelineItem } from "@/components/shared/timeline";
import type { ChartPoint, SearchResult } from "@/lib/mock/search";

type Sections = Partial<{
  summary: { summary: string; query: string };
  entities: SearchResult["entities"];
  timeline: TimelineItem[];
  cluster: SearchResult["cluster"];
  sources: SearchResult["sources"];
  chart: { title: string; points: ChartPoint[] };
}>;

function SectionSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full last:w-2/3" />
      ))}
    </div>
  );
}

function SearchResults({ query }: { query: string }) {
  const [sections, setSections] = useState<Sections>({});
  const [streaming, setStreaming] = useState(false);

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    setSections({});
    setStreaming(true);

    (async () => {
      try {
        const res = await fetch("/api/ai/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });
        const reader = res.body?.getReader();
        if (!reader) return;
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const parsed = JSON.parse(line) as {
              type: keyof Sections;
              data: unknown;
            };
            setSections((prev) => ({ ...prev, [parsed.type]: parsed.data }));
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("AI search stream failed", err);
        }
      } finally {
        setStreaming(false);
      }
    })();

    return () => controller.abort();
  }, [query]);

  if (!query) return null;

  return (
    <div className="flex flex-col gap-6">
      <GlassCard className="flex items-start gap-3">
        <Sparkles
          className="text-category-technology mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        {sections.summary ? (
          <p className="text-text-primary text-sm">
            {sections.summary.summary}
          </p>
        ) : (
          <SectionSkeleton lines={2} />
        )}
      </GlassCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-semibold">Timeline</p>
          {sections.timeline ? (
            <Timeline items={sections.timeline} />
          ) : (
            <SectionSkeleton />
          )}
        </GlassCard>

        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-semibold">
            {sections.chart?.title ?? "Coverage volume"}
          </p>
          {sections.chart ? (
            <TrendChart points={sections.chart.points} />
          ) : (
            <Skeleton className="h-48 w-full" />
          )}
        </GlassCard>

        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-semibold">
            Story cluster
          </p>
          {sections.cluster ? (
            <div className="flex flex-col gap-2">
              <p className="text-text-primary text-sm">
                {sections.cluster.title}
              </p>
              <p className="text-text-secondary text-xs">
                {sections.cluster.articleCount} related articles
              </p>
              <ul className="text-text-secondary flex flex-col gap-1.5 text-sm">
                {sections.cluster.articleTitles.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ) : (
            <SectionSkeleton />
          )}
        </GlassCard>

        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-semibold">Sources</p>
          {sections.sources ? (
            <ul className="flex flex-col gap-2">
              {sections.sources.map((s) => (
                <li
                  key={s.name}
                  className="flex items-center justify-between text-sm"
                >
                  <a
                    href={s.url}
                    className="text-text-primary underline-offset-4 hover:underline"
                  >
                    {s.name}
                  </a>
                  <span className="text-text-secondary text-xs">
                    {s.count} articles
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <SectionSkeleton />
          )}
        </GlassCard>

        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-semibold">
            Extracted entities
          </p>
          {sections.entities ? (
            <div className="flex flex-col gap-3 text-sm">
              {(["people", "organizations", "locations"] as const).map((key) =>
                sections.entities![key].length > 0 ? (
                  <div key={key} className="flex flex-col gap-1.5">
                    <span className="text-text-secondary text-xs capitalize">
                      {key}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {sections.entities![key].map((e) => (
                        <span
                          key={e}
                          className="border-border bg-surface-hover text-text-primary rounded-full border px-2.5 py-1 text-xs font-medium"
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          ) : (
            <SectionSkeleton />
          )}
        </GlassCard>
      </div>

      {streaming && (
        <p className="text-text-secondary text-center text-xs">
          Composing result…
        </p>
      )}
    </div>
  );
}

export { SearchResults };
