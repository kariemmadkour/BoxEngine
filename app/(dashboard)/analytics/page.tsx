"use client";

import { BarChart3 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ContentDashboard } from "@/components/analytics/content-dashboard";
import { GeographyDashboard } from "@/components/analytics/geography-dashboard";
import { PerformanceDashboard } from "@/components/analytics/performance-dashboard";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { useAnalytics } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

export default function AnalyticsPage() {
  const { data, isLoading, isError } = useAnalytics();
  const t = useTranslations("analytics");
  const locale = useLocale();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="size-5 text-text-primary" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-text-primary">{t("title")}</h1>
        {data && (
          <span className="text-sm text-text-secondary">
            {t("sampleSize", { count: formatNumber(data.sampleSize, locale) })}
          </span>
        )}
      </div>

      {isError && (
        <ErrorState
          title={t("errorTitle")}
          description={t("errorDescription")}
        />
      )}

      {isLoading && (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-panel" />
          ))}
        </div>
      )}

      {data && data.sampleSize === 0 && (
        <GlassCard>
          <EmptyState
            title={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        </GlassCard>
      )}

      {data && data.sampleSize > 0 && (
        <Tabs defaultValue="content">
          <TabsList className="relative w-max">
            <TabsIndicator />
            <TabsTab value="content">{t("tabs.content")}</TabsTab>
            <TabsTab value="geography">{t("tabs.geography")}</TabsTab>
            <TabsTab value="performance">{t("tabs.performance")}</TabsTab>
          </TabsList>

          <TabsPanel value="content">
            <ContentDashboard data={data} />
          </TabsPanel>
          <TabsPanel value="geography">
            <GeographyDashboard data={data} />
          </TabsPanel>
          <TabsPanel value="performance">
            <PerformanceDashboard data={data} />
          </TabsPanel>
        </Tabs>
      )}
    </div>
  );
}
