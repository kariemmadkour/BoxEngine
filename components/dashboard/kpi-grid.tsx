"use client";

import { useTranslations } from "next-intl";

import { GlassCard } from "@/components/shared/glass-card";
import { MetricCard } from "@/components/shared/metric-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { useOverviewStats } from "@/lib/hooks/use-overview-stats";
import { OVERVIEW_KPI_IDS, type OverviewKpiId } from "@/lib/mock/kpis";

function KpiGrid() {
  const { data: stats, provider } = useOverviewStats();
  const t = useTranslations("kpis");
  const tProvider = useTranslations("admin.aiProvider");

  const values: Record<OverviewKpiId, number> = {
    "articles-ingested": stats?.totalArticles ?? 0,
    "stories-today": stats?.storiesToday ?? 0,
    "trending-topics": stats?.trendingTopics ?? 0,
    countries: stats?.countries ?? 0,
    languages: stats?.languages ?? 0,
    "ai-summaries": stats?.aiSummaries ?? 0,
    "entities-extracted": stats?.entitiesExtracted ?? 0,
    publishers: stats?.publishers ?? 0,
    "active-connectors": stats?.activeConnectors ?? 0,
  };

  const providerSummary = !provider
    ? undefined
    : !provider.aiEnabled
      ? tProvider("summaryOff")
      : provider.provider === "claude"
        ? tProvider("summaryClaude")
        : tProvider("summaryOllama", { model: provider.ollamaModel });

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-text-primary text-sm font-semibold">
        {t("platformMetrics")}
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {OVERVIEW_KPI_IDS.map((id) => (
          <MetricCard key={id} label={t(id)} value={values[id]} />
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <GlassCard className="flex flex-col gap-2">
          <p className="text-text-primary text-sm font-medium">
            {t("aiProviderUsage")}
          </p>
          {providerSummary && (
            <p className="text-text-secondary text-sm">{providerSummary}</p>
          )}
        </GlassCard>

        <GlassCard className="flex flex-col gap-4">
          <p className="text-text-primary text-sm font-medium">
            {t("infrastructure")}
          </p>
          <RateLimitMeter
            label={t("connectorHealth")}
            used={stats?.activeConnectors ?? 0}
            limit={stats?.publishers ?? 0}
          />
          <RateLimitMeter
            label={t("aiCoverage")}
            used={stats?.aiSummaries ?? 0}
            limit={stats?.totalArticles ?? 0}
          />
        </GlassCard>
      </div>
    </section>
  );
}

export { KpiGrid };
