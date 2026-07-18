"use client";

import { Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

import { StoryCard } from "@/components/discover/story-card";
import { StoryDetailSheet } from "@/components/discover/story-detail-sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsIndicator, TabsList, TabsTab } from "@/components/ui/tabs";
import { useDiscoverFeed } from "@/lib/hooks/use-discover";
import { COUNTRIES } from "@/lib/mock/countries";
import type { RankedStory } from "@/lib/schemas/discover";
import { formatNumber } from "@/lib/utils/format-number";

type DiscoverMode = "country" | "keyword";

// Entry points elsewhere in the app (TopNav's "Ask AI" box, the AI Assistant
// panel's quick suggestions) still link here as /search?q=... — honor that
// as a keyword-mode deep link instead of breaking those flows.
const DEFAULT_COUNTRY_CODE = "US";

function SearchPageContent() {
  const t = useTranslations("discover");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [mode, setMode] = useState<DiscoverMode>(initialQuery ? "keyword" : "country");
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [keyword, setKeyword] = useState(initialQuery);
  const [selectedStory, setSelectedStory] = useState<RankedStory | null>(null);

  const feed = useDiscoverFeed();
  const autoSubmitted = useRef(false);

  const country = useMemo(
    () => COUNTRIES.find((c) => c.code === countryCode) ?? COUNTRIES[0],
    [countryCode],
  );

  const countryOptions = useMemo(
    () => COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
    [],
  );

  function submit(activeMode: DiscoverMode, activeKeyword: string) {
    feed.mutate({
      mode: activeMode,
      countryCode: country.code,
      countryName: country.name,
      region: country.region,
      keyword: activeMode === "keyword" ? activeKeyword.trim() : undefined,
    });
  }

  useEffect(() => {
    if (initialQuery && !autoSubmitted.current) {
      autoSubmitted.current = true;
      submit("keyword", initialQuery);
    }
    // Only run once on mount for the deep-link case — subsequent searches
    // go through the Search button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSubmit = mode === "country" || keyword.trim().length > 0;
  const sortedStories = feed.data
    ? [...feed.data.stories].sort((a, b) => b.importance_score - a.importance_score)
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-text-primary text-xl font-semibold">{t("title")}</h1>
        <p className="text-text-secondary text-sm">{t("subtitle")}</p>
      </div>

      <GlassCard className="flex flex-col gap-4">
        <Tabs value={mode} onValueChange={(v) => setMode(v as DiscoverMode)}>
          <TabsList className="relative w-max">
            <TabsIndicator />
            <TabsTab value="country">{t("modeCountry")}</TabsTab>
            <TabsTab value="keyword">{t("modeKeyword")}</TabsTab>
          </TabsList>
        </Tabs>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="discover-country" className="text-text-secondary text-xs">
              {t("countryLabel")}
            </label>
            <Select
              options={countryOptions}
              value={countryCode}
              onValueChange={setCountryCode}
              className="w-48"
            />
          </div>

          {mode === "keyword" && (
            <div className="w-full max-w-xs flex-1">
              <SearchInput
                label={t("keywordLabel")}
                placeholder={t("keywordPlaceholder")}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
          )}

          <Button
            onClick={() => submit(mode, keyword)}
            disabled={!canSubmit}
            loading={feed.isPending}
            className="gap-1.5"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            {t("searchButton")}
          </Button>
        </div>
      </GlassCard>

      {feed.isError && (
        <ErrorState
          title={t("errorTitle")}
          description={feed.error instanceof Error ? feed.error.message : String(feed.error)}
        />
      )}

      {feed.isPending && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-panel" />
          ))}
        </div>
      )}

      {feed.data && sortedStories.length === 0 && (
        <GlassCard>
          <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
        </GlassCard>
      )}

      {feed.data && sortedStories.length > 0 && (
        <>
          <p className="text-text-secondary text-xs">
            {t("providerSummary", {
              ok: formatNumber((feed.data.providerResults ?? []).filter((p) => p.ok).length, locale),
              total: formatNumber((feed.data.providerResults ?? []).length || 1, locale),
            })}
            {!feed.data.aiGenerated && ` · ${t("aiDisabledNotice")}`}
          </p>
          <div className="flex flex-col gap-3">
            {sortedStories.map((story) => (
              <StoryCard key={story.id} story={story} onSelect={setSelectedStory} />
            ))}
          </div>
        </>
      )}

      <StoryDetailSheet story={selectedStory} onOpenChange={(open) => !open && setSelectedStory(null)} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  );
}
