import { ChartCard } from "@/components/analytics/chart-card";
import { CategoryTreemap } from "@/components/charts/category-treemap";
import { LanguageDonut } from "@/components/charts/language-donut";
import { RankingsBar } from "@/components/charts/publisher-rankings-bar";
import { TrendVelocityArea } from "@/components/charts/trend-velocity-area";
import type { AnalyticsData } from "@/lib/hooks/use-analytics";

function ContentDashboard({ data }: { data: AnalyticsData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Category distribution"
        description={`${data.sampleSize} recent articles, sized by real volume`}
      >
        <CategoryTreemap data={data.categoryDistribution} />
      </ChartCard>

      <ChartCard title="Language distribution">
        <LanguageDonut data={data.languageDistribution} />
      </ChartCard>

      <ChartCard title="Publisher rankings" description="Top 10 by article count">
        <RankingsBar data={data.publisherRankings} color="var(--category-business)" />
      </ChartCard>

      <ChartCard title="Trend velocity" description="Average trend score per hour published">
        <TrendVelocityArea data={data.trendVelocity} />
      </ChartCard>
    </div>
  );
}

export { ContentDashboard };
