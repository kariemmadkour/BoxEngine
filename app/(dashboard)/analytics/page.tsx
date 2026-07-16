"use client";

import { BarChart3 } from "lucide-react";

import { ContentDashboard } from "@/components/analytics/content-dashboard";
import { GeographyDashboard } from "@/components/analytics/geography-dashboard";
import { PerformanceDashboard } from "@/components/analytics/performance-dashboard";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { useAnalytics } from "@/lib/hooks/use-analytics";

export default function AnalyticsPage() {
  const { data, isLoading, isError } = useAnalytics();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="size-5 text-text-primary" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-text-primary">Analytics</h1>
        {data && (
          <span className="text-sm text-text-secondary">
            {data.sampleSize.toLocaleString()} recent articles
          </span>
        )}
      </div>

      {isError && (
        <ErrorState
          title="Couldn't load analytics"
          description="Failed to read real article data from Firestore."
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
            title="No articles yet"
            description="Once ingestion writes real articles, charts will populate automatically."
          />
        </GlassCard>
      )}

      {data && data.sampleSize > 0 && (
        <Tabs defaultValue="content">
          <TabsList className="relative w-max">
            <TabsIndicator />
            <TabsTab value="content">Content</TabsTab>
            <TabsTab value="geography">Geography</TabsTab>
            <TabsTab value="performance">Performance</TabsTab>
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
