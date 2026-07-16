import { ChartCard } from "@/components/analytics/chart-card";
import { CategoryCountryHeatmap } from "@/components/charts/category-country-heatmap";
import { RankingsBar } from "@/components/charts/publisher-rankings-bar";
import type { AnalyticsData } from "@/lib/hooks/use-analytics";

function GeographyDashboard({ data }: { data: AnalyticsData }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Country comparison" description="Top 10 countries by article count">
        <RankingsBar data={data.countryDistribution} color="var(--category-world)" />
      </ChartCard>

      <ChartCard
        title="Category × country activity"
        description="Darker = more real articles in that category from that country"
      >
        <CategoryCountryHeatmap cells={data.categoryCountryMatrix} countries={data.topCountries} />
      </ChartCard>
    </div>
  );
}

export { GeographyDashboard };
