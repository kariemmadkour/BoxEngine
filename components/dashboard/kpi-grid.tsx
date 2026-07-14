"use client";

import { GlassCard } from "@/components/shared/glass-card";
import { MetricCard } from "@/components/shared/metric-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { useOverviewStats } from "@/lib/hooks/use-overview-stats";
import {
  AI_PROVIDER_USAGE,
  OVERVIEW_KPIS,
  SYSTEM_METRICS,
} from "@/lib/mock/kpis";

// These KPIs are backed by real Firestore data; the rest (clustering/trend/
// queue metrics) stay mock until that engine work exists.
const REAL_KPI_IDS = new Set([
  "articles-ingested",
  "ai-summaries",
  "countries",
  "languages",
  "publishers",
  "active-connectors",
]);

function formatValue(kpi: (typeof OVERVIEW_KPIS)[number]) {
  if (kpi.format === "perSecond") {
    return (value: number) => `${value.toFixed(1)}/s`;
  }
  return undefined;
}

function KpiGrid() {
  const { data: stats } = useOverviewStats();

  const kpis = OVERVIEW_KPIS.map((kpi) => {
    if (!REAL_KPI_IDS.has(kpi.id) || !stats) return kpi;
    const value = {
      "articles-ingested": stats.totalArticles,
      "ai-summaries": stats.totalArticles,
      countries: stats.countries,
      languages: stats.languages,
      publishers: stats.publishers,
      "active-connectors": stats.activeConnectors,
    }[kpi.id]!;
    return { ...kpi, value, delta: undefined };
  });

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-text-primary text-sm font-semibold">
        Platform metrics
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <MetricCard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            delta={kpi.delta}
            format={formatValue(kpi)}
          />
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <GlassCard className="flex flex-col gap-3">
          <p className="text-text-primary text-sm font-medium">
            AI provider usage
          </p>
          {AI_PROVIDER_USAGE.map((p) => (
            <div
              key={p.provider}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-text-secondary">{p.provider}</span>
              <span className="text-text-primary tabular-nums">
                {p.callsToday.toLocaleString()} calls ·{" "}
                <span className="text-success">
                  {(p.successRate * 100).toFixed(1)}%
                </span>
              </span>
            </div>
          ))}
        </GlassCard>

        <GlassCard className="flex flex-col gap-4">
          <p className="text-text-primary text-sm font-medium">
            Infrastructure
          </p>
          {SYSTEM_METRICS.map((m) => (
            <RateLimitMeter
              key={m.id}
              label={m.label}
              used={m.used}
              limit={m.limit}
            />
          ))}
        </GlassCard>
      </div>
    </section>
  );
}

export { KpiGrid };
