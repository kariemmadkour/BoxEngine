"use client";

import dynamic from "next/dynamic";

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
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Ingestion activity" description="Real articles ingested per hour">
        <IngestionTimelineLine data={data.trendVelocity} />
      </ChartCard>

      <ChartCard
        title="AI confidence & trend by category"
        description="Average Claude confidence and trend score per category"
      >
        <CategoryRadarChart data={data.categoryStats} />
      </ChartCard>

      <ChartCard
        title="Trend vs importance"
        description="Each point is a real article; size = AI confidence"
      >
        <TrendBubbleChart data={data.bubble} />
      </ChartCard>

      <ChartCard title="Topic mix" description="Leading topic per article, real Claude extraction">
        <TopicSunburst data={data.topicFrequency} />
      </ChartCard>

      <ChartCard
        title="Publisher → category flow"
        description="Which publishers feed which categories"
        className="lg:col-span-2"
      >
        <SourceCategoryNetwork links={data.sourceCategoryFlow} />
      </ChartCard>
    </div>
  );
}

export { PerformanceDashboard };
