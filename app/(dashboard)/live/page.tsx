"use client";

import { Radio } from "lucide-react";
import { useState } from "react";

import { FeedItem } from "@/components/dashboard/feed-item";
import { FilterBar } from "@/components/filters/filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/filters/types";
import { useArticles } from "@/lib/hooks/use-articles";

export default function LiveIntelligencePage() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const { data: articles, isLoading, isError } = useArticles(filters);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Radio className="size-5 text-text-primary" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-text-primary">Live Intelligence</h1>
        {articles && (
          <span className="text-sm text-text-secondary">
            {articles.length.toLocaleString()} articles
          </span>
        )}
      </div>

      <FilterBar value={filters} onChange={setFilters} />

      {isError && (
        <ErrorState
          title="Couldn't load articles"
          description="Failed to read the articles collection from Firestore."
        />
      )}

      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-panel" />
          ))}
        </div>
      )}

      {articles && articles.length === 0 && (
        <GlassCard>
          <EmptyState
            title="No articles match these filters"
            description="Try widening your category, country, or date range."
          />
        </GlassCard>
      )}

      {articles && articles.length > 0 && (
        <GlassCard padding="none" className="max-h-[720px] overflow-y-auto">
          {articles.map((article) => (
            <FeedItem key={article.id} article={article} />
          ))}
        </GlassCard>
      )}
    </div>
  );
}
