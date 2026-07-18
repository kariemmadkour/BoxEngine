"use client";

import { useLocale, useTranslations } from "next-intl";

import { ChartCard } from "@/components/analytics/chart-card";
import { CategoryTreemap } from "@/components/charts/category-treemap";
import { LanguageDonut } from "@/components/charts/language-donut";
import { RankingsBar } from "@/components/charts/publisher-rankings-bar";
import { TrendVelocityArea } from "@/components/charts/trend-velocity-area";
import type { AnalyticsData } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

function ContentDashboard({ data }: { data: AnalyticsData }) {
  const t = useTranslations("analytics.charts");
  const locale = useLocale();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title={t("categoryDistribution.title")}
        description={t("categoryDistribution.description", { count: formatNumber(data.sampleSize, locale) })}
      >
        <CategoryTreemap data={data.categoryDistribution} />
      </ChartCard>

      <ChartCard title={t("languageDistribution.title")}>
        <LanguageDonut data={data.languageDistribution} />
      </ChartCard>

      <ChartCard title={t("publisherRankings.title")} description={t("publisherRankings.description")}>
        <RankingsBar data={data.publisherRankings} color="var(--category-business)" />
      </ChartCard>

      <ChartCard title={t("trendVelocity.title")} description={t("trendVelocity.description")}>
        <TrendVelocityArea data={data.trendVelocity} />
      </ChartCard>
    </div>
  );
}

export { ContentDashboard };
