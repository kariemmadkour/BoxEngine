"use client";

import { Network, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";

import { FilterBar } from "@/components/filters/filter-bar";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/filters/types";
import { CLUSTER_GROUPS, CLUSTER_NODES } from "@/lib/mock/clusters";
import { toNumeralLocale } from "@/lib/utils/format-number";

// ReactFlow is a large client-only graph-rendering lib -- defer its JS
// until this route mounts instead of bundling it eagerly.
const ClusterGraph = dynamic(
  () => import("@/components/clusters/cluster-graph").then((mod) => mod.ClusterGraph),
  { ssr: false, loading: () => <Skeleton className="h-[600px] rounded-panel" /> },
);

export default function StoryClustersPage() {
  const t = useTranslations("clusters");
  const locale = useLocale();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(
    null,
  );

  const { minTime, maxTime } = useMemo(() => {
    const times = CLUSTER_NODES.map((n) => new Date(n.publishedAt).getTime());
    return { minTime: Math.min(...times), maxTime: Math.max(...times) };
  }, []);
  const [cutoff, setCutoff] = useState(maxTime);

  const selectedGroup =
    CLUSTER_GROUPS.find((g) => g.id === selectedClusterId) ?? null;

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col gap-4">
      <div className="flex items-center gap-2">
        <Network className="text-text-primary size-5" aria-hidden="true" />
        <h1 className="text-text-primary text-xl font-semibold">
          {t("title")}
        </h1>
      </div>

      <FilterBar value={filters} onChange={setFilters} />

      <GlassCard padding="sm" className="flex flex-col gap-1">
        <Slider
          label={t("timeline")}
          value={[cutoff]}
          onValueChange={(v) => setCutoff(v[0])}
          min={minTime}
          max={maxTime}
          step={60_000}
          formatValue={(v) =>
            new Date(v).toLocaleString(toNumeralLocale(locale), {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          }
        />
      </GlassCard>

      {selectedGroup && (
        <GlassCard className="flex items-start gap-2">
          <Sparkles
            className="text-category-technology mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p className="text-text-secondary text-sm">{selectedGroup.summary}</p>
        </GlassCard>
      )}

      <div className="h-[600px]">
        <ClusterGraph
          timeCutoff={new Date(cutoff).toISOString()}
          onSelectCluster={setSelectedClusterId}
        />
      </div>
    </div>
  );
}
