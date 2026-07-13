"use client";

import {
  Clock,
  Lightbulb,
  Link2,
  ListTree,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

import { InsightCard } from "@/components/insights/insight-card";
import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import {
  Tabs,
  TabsList,
  TabsTab,
  TabsIndicator,
  TabsPanel,
} from "@/components/ui/tabs";
import { getMockArticleById } from "@/lib/mock/articles";
import { MOCK_INSIGHTS } from "@/lib/mock/insights";

const FEATURED_IDS = Object.keys(MOCK_INSIGHTS);

export default function AiAnalysisPage() {
  const [selected, setSelected] = useState(FEATURED_IDS[0]);
  const insight = MOCK_INSIGHTS[selected];
  const article = getMockArticleById(selected);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Sparkles
          className="text-category-technology size-5"
          aria-hidden="true"
        />
        <h1 className="text-text-primary text-xl font-semibold">AI Analysis</h1>
      </div>

      <Tabs value={selected} onValueChange={(v) => setSelected(v as string)}>
        <TabsList className="relative">
          <TabsIndicator />
          {FEATURED_IDS.map((id) => (
            <TabsTab key={id} value={id}>
              {getMockArticleById(id)?.title.slice(0, 28)}…
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value={selected}>
          {article && (
            <p className="text-text-secondary mt-2 text-sm">{article.title}</p>
          )}
        </TabsPanel>
      </Tabs>

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightCard icon={Lightbulb} title="Why this matters">
          {insight.whyThisMatters}
        </InsightCard>

        <InsightCard icon={TrendingUp} title="Emerging trend">
          {insight.emergingTrend}
        </InsightCard>

        <InsightCard icon={Target} title="Potential impact">
          {insight.potentialImpact}
        </InsightCard>

        <InsightCard icon={ListTree} title="Related events">
          <ul className="flex flex-col gap-2">
            {insight.relatedEvents.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-text-primary">{e.title}</span>
                <span className="text-text-secondary shrink-0 text-xs">
                  {e.date}
                </span>
              </li>
            ))}
          </ul>
        </InsightCard>

        <InsightCard icon={Clock} title="Historical comparison">
          {insight.historicalComparison}
        </InsightCard>

        <GlassCard interactive className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Target
              className="text-category-technology size-4"
              aria-hidden="true"
            />
            <p className="text-text-primary text-sm font-semibold">
              Prediction
            </p>
          </div>
          <p className="text-text-secondary text-sm">
            {insight.prediction.statement}
          </p>
          <RateLimitMeter
            label="Confidence"
            used={Math.round(insight.prediction.confidence * 100)}
            limit={100}
          />
        </GlassCard>

        <InsightCard icon={Link2} title="Sources used">
          <ul className="flex flex-col gap-1.5">
            {insight.sourcesUsed.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  className="text-text-primary underline-offset-4 hover:underline"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </InsightCard>
      </div>
    </div>
  );
}
