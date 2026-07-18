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
import { useTranslations } from "next-intl";
import { useState } from "react";

import { AiWorkspace } from "@/components/analysis/ai-workspace";
import { InsightCard } from "@/components/insights/insight-card";
import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { Select } from "@/components/ui/select";
import { getMockArticleById, MOCK_ARTICLES } from "@/lib/mock/articles";
import { DEFAULT_INSIGHT, MOCK_INSIGHTS } from "@/lib/mock/insights";

const ARTICLE_OPTIONS = MOCK_ARTICLES.map((a) => ({
  value: a.id,
  label: a.title,
}));

export default function AiAnalysisPage() {
  const t = useTranslations("aiAnalysis");
  const [selected, setSelected] = useState(MOCK_ARTICLES[8].id);
  const insight = MOCK_INSIGHTS[selected] ?? DEFAULT_INSIGHT;
  const article = getMockArticleById(selected);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Sparkles
          className="text-category-technology size-5"
          aria-hidden="true"
        />
        <h1 className="text-text-primary text-xl font-semibold">{t("title")}</h1>
      </div>

      <Select
        options={ARTICLE_OPTIONS}
        value={selected}
        onValueChange={setSelected}
        className="max-w-xl"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <InsightCard icon={Lightbulb} title={t("whyThisMatters")}>
          {insight.whyThisMatters}
        </InsightCard>

        <InsightCard icon={TrendingUp} title={t("emergingTrend")}>
          {insight.emergingTrend}
        </InsightCard>

        <InsightCard icon={Target} title={t("potentialImpact")}>
          {insight.potentialImpact}
        </InsightCard>

        <InsightCard icon={ListTree} title={t("relatedEvents")}>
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

        <InsightCard icon={Clock} title={t("historicalComparison")}>
          {insight.historicalComparison}
        </InsightCard>

        <GlassCard interactive className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Target
              className="text-category-technology size-4"
              aria-hidden="true"
            />
            <p className="text-text-primary text-sm font-semibold">
              {t("prediction")}
            </p>
          </div>
          <p className="text-text-secondary text-sm">
            {insight.prediction.statement}
          </p>
          <RateLimitMeter
            label={t("confidence")}
            used={Math.round(insight.prediction.confidence * 100)}
            limit={100}
          />
        </GlassCard>

        <InsightCard icon={Link2} title={t("sourcesUsed")}>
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

      {article && (
        <GlassCard>
          <p className="text-text-primary mb-4 text-sm font-semibold">
            {t("modelOutputWorkspace")}
          </p>
          <AiWorkspace article={article} />
        </GlassCard>
      )}
    </div>
  );
}
