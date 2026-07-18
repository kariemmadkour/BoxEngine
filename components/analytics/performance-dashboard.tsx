"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { ChartCard } from "@/components/analytics/chart-card";
import { CategoryRadarChart } from "@/components/charts/category-radar-chart";
import { IngestionTimelineLine } from "@/components/charts/ingestion-timeline-line";
import { TopicSunburst } from "@/components/charts/topic-sunburst";
import { TrendBubbleChart } from "@/components/charts/trend-bubble-chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnalyticsData } from "@/lib/hooks/use-analytics";

// ReactFlow is a large client-only graph-rendering lib -- defer its JS
// until the Performance tab is actually opened.
const SourceCategoryNetwork = dynamic(
  () => import("@/components/charts/source-category-network").then((mod) => mod.SourceCategoryNetwork),
  { ssr: false, loading: () => <Skeleton className="h-96 rounded-panel" /> },
);

function PerformanceDashboard({ data }: { data: AnalyticsData }) {
  const t = useTranslations("analytics.charts");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title={t("ingestionActivity.title")} description={t("ingestionActivity.description")}>
        <IngestionTimelineLine data={data.trendVelocity} />
      </ChartCard>

      <ChartCard
        title={t("aiConfidenceTrend.title")}
        description={t("aiConfidenceTrend.description")}
      >
        <CategoryRadarChart data={data.categoryStats} />
      </ChartCard>

      <ChartCard
        title={t("trendVsImportance.title")}
        description={t("trendVsImportance.description")}
      >
        <TrendBubbleChart data={data.bubble} />
      </ChartCard>

      <ChartCard title={t("topicMix.title")} description={t("topicMix.description")}>
        <TopicSunburst data={data.topicFrequency} />
      </ChartCard>

      <ChartCard
        title={t("publisherCategoryFlow.title")}
        description={t("publisherCategoryFlow.description")}
        className="lg:col-span-2"
      >
        <SourceCategoryNetwork links={data.sourceCategoryFlow} />
      </ChartCard>
    </div>
  );
}

export { PerformanceDashboard };
