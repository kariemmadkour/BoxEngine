"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Select, type SelectOption } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { SearchInput } from "@/components/shared/search-input";
import { CATEGORIES } from "@/config/categories";
import { COUNTRIES, REGIONS } from "@/lib/mock/countries";
import {
  CLUSTER_OPTIONS,
  LANGUAGE_OPTIONS,
  SOURCE_OPTIONS,
  TOPIC_OPTIONS,
} from "@/lib/mock/filter-options";
import {
  countActiveFilters,
  DEFAULT_FILTER_STATE,
  type FilterState,
} from "@/lib/filters/types";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/format-number";

interface FilterBarProps {
  value: FilterState;
  onChange: (next: FilterState) => void;
  className?: string;
}

function withAll(label: string, options: SelectOption[]): SelectOption[] {
  return [{ value: "all", label }, ...options];
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="text-text-primary flex cursor-pointer items-center justify-between gap-3 text-sm">
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-text-primary size-4"
      />
    </label>
  );
}

function MoreFiltersSheet({
  open,
  onOpenChange,
  value,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const t = useTranslations("filterBar");
  const tc = useTranslations("common");
  const tSentiment = useTranslations("sentiment");
  const locale = useLocale();
  const [draft, setDraft] = useState(value);

  function patch(partial: Partial<FilterState>) {
    setDraft((prev) => ({ ...prev, ...partial }));
  }

  function apply() {
    onChange(draft);
    onOpenChange(false);
  }

  function clearAll() {
    const cleared = {
      ...DEFAULT_FILTER_STATE,
      category: draft.category,
      country: draft.country,
      dateRange: draft.dateRange,
    };
    setDraft(cleared);
    onChange(cleared);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value);
        onOpenChange(next);
      }}
    >
      <SheetContent className="flex flex-col overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t("moreFilters")}</SheetTitle>
          <SheetDescription>
            {t("sheetDescription")}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto pb-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("region")}
            </span>
            <Select
              options={withAll(
                t("allRegions"),
                REGIONS.map((r) => ({ value: r, label: r })),
              )}
              value={draft.region}
              onValueChange={(v) => patch({ region: v })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("language")}
            </span>
            <Select
              options={withAll(t("allLanguages"), LANGUAGE_OPTIONS)}
              value={draft.language}
              onValueChange={(v) => patch({ language: v })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("source")}
            </span>
            <Select
              options={withAll(t("allSources"), SOURCE_OPTIONS)}
              value={draft.source}
              onValueChange={(v) => patch({ source: v })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("sentiment")}
            </span>
            <Select
              options={withAll(t("allSentiment"), [
                { value: "positive", label: tSentiment("positive") },
                { value: "neutral", label: tSentiment("neutral") },
                { value: "negative", label: tSentiment("negative") },
              ])}
              value={draft.sentiment}
              onValueChange={(v) =>
                patch({ sentiment: v as FilterState["sentiment"] })
              }
            />
          </div>

          <Slider
            label={t("importance")}
            value={draft.importance}
            onValueChange={(v) => patch({ importance: [v[0], v[1]] })}
            min={1}
            max={10}
          />

          <Slider
            label={t("trendScore")}
            value={draft.trendScore}
            onValueChange={(v) => patch({ trendScore: [v[0], v[1]] })}
            min={0}
            max={100}
          />

          <Slider
            label={t("aiConfidence")}
            value={[draft.aiConfidence]}
            onValueChange={(v) => patch({ aiConfidence: v[0] })}
            min={0}
            max={1}
            step={0.05}
            formatValue={(v) => `${formatNumber(Math.round(v * 100), locale)}%`}
          />

          <Toggle
            label={t("breakingOnly")}
            checked={draft.breakingOnly}
            onChange={(v) => patch({ breakingOnly: v })}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("cluster")}
            </span>
            <Select
              options={withAll(
                t("allClusters"),
                CLUSTER_OPTIONS.map((c) => ({ value: c, label: c })),
              )}
              value={draft.cluster}
              onValueChange={(v) => patch({ cluster: v })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("entity")}
            </span>
            <SearchInput
              label={t("entity")}
              placeholder={t("entityPlaceholder")}
              value={draft.entity}
              onChange={(e) => patch({ entity: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("topic")}
            </span>
            <Select
              options={withAll(
                t("allTopics"),
                TOPIC_OPTIONS.map((tp) => ({ value: tp, label: tp })),
              )}
              value={draft.topic}
              onValueChange={(v) => patch({ topic: v })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("keyword")}
            </span>
            <SearchInput
              label={t("keyword")}
              placeholder={t("keywordPlaceholder")}
              value={draft.keyword}
              onChange={(e) => patch({ keyword: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-text-secondary text-xs font-medium">
              {t("sortBy")}
            </span>
            <Select
              options={[
                { value: "recent", label: t("sortRecent") },
                { value: "important", label: t("sortImportant") },
                { value: "trending", label: t("sortTrending") },
                { value: "discussed", label: t("sortDiscussed") },
              ]}
              value={draft.sortBy}
              onValueChange={(v) =>
                patch({ sortBy: v as FilterState["sortBy"] })
              }
            />
          </div>

          <Toggle
            label={t("savedOnly")}
            checked={draft.savedOnly}
            onChange={(v) => patch({ savedOnly: v })}
          />
        </div>

        <div className="border-border flex gap-2 border-t pt-4">
          <Button variant="secondary" onClick={clearAll} className="flex-1">
            {tc("clear")}
          </Button>
          <Button onClick={apply} className="flex-1">
            {tc("apply")}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Shared across Map, Clusters, Live Feed, Search, and Analytics — never
 * reimplemented per page. Compact bar shows category/country/date range;
 * everything else lives in the "More filters" sheet.
 */
function FilterBar({ value, onChange, className }: FilterBarProps) {
  const t = useTranslations("filterBar");
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const [sheetOpen, setSheetOpen] = useState(false);
  const activeCount = countActiveFilters(value);

  const DATE_RANGE_OPTIONS: SelectOption[] = [
    { value: "today", label: t("dateToday") },
    { value: "7d", label: t("dateLast7Days") },
    { value: "30d", label: t("dateLast30Days") },
    { value: "all", label: t("dateAllTime") },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Select
        options={withAll(
          t("allCategories"),
          CATEGORIES.map((c) => ({ value: c.id, label: tCategories(c.id) })),
        )}
        value={value.category}
        onValueChange={(v) =>
          onChange({ ...value, category: v as FilterState["category"] })
        }
        className="w-40"
      />
      <Select
        options={withAll(
          t("allCountries"),
          COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
        )}
        value={value.country}
        onValueChange={(v) => onChange({ ...value, country: v })}
        className="w-44"
      />
      <Select
        options={DATE_RANGE_OPTIONS}
        value={value.dateRange}
        onValueChange={(v) =>
          onChange({ ...value, dateRange: v as FilterState["dateRange"] })
        }
        className="w-36"
      />

      <Button
        variant="secondary"
        onClick={() => setSheetOpen(true)}
        className="gap-1.5"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {t("moreFilters")}
        {activeCount > 0 && (
          <span className="bg-text-primary text-bg ml-1 flex size-4 items-center justify-center rounded-full text-[0.65rem] font-semibold">
            {formatNumber(activeCount, locale)}
          </span>
        )}
      </Button>

      {activeCount > 0 && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onChange(DEFAULT_FILTER_STATE)}
          aria-label={t("clearAllFiltersAria")}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      )}

      <MoreFiltersSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export { FilterBar };
