"use client";

import { useTranslations } from "next-intl";

import { ChartCard } from "@/components/analytics/chart-card";
import { CategoryCountryHeatmap } from "@/components/charts/category-country-heatmap";
import { RankingsBar } from "@/components/charts/publisher-rankings-bar";
import type { AnalyticsData } from "@/lib/hooks/use-analytics";

function GeographyDashboard({ data }: { data: AnalyticsData }) {
  const t = useTranslations("analytics.charts");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title={t("countryComparison.title")} description={t("countryComparison.description")}>
        <RankingsBar data={data.countryDistribution} color="var(--category-world)" />
      </ChartCard>

      <ChartCard
        title={t("categoryCountryActivity.title")}
        description={t("categoryCountryActivity.description")}
      >
        <CategoryCountryHeatmap cells={data.categoryCountryMatrix} countries={data.topCountries} />
      </ChartCard>
    </div>
  );
}

export { GeographyDashboard };
