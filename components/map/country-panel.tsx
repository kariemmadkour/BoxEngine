"use client";

import { useLocale, useTranslations } from "next-intl";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { CategoryBadge } from "@/components/shared/category-badge";
import { GlassCard } from "@/components/shared/glass-card";
import { EmptyState } from "@/components/shared/empty-state";
import { getCategoryIdByLabel } from "@/config/categories";
import { MOCK_ARTICLES } from "@/lib/mock/articles";
import type { CountryInfo } from "@/lib/mock/countries";
import { countryFlagEmoji } from "@/lib/utils/country-flag";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

interface CountryPanelProps {
  country: CountryInfo | null;
  onOpenChange: (open: boolean) => void;
}

function CountryPanel({ country, onOpenChange }: CountryPanelProps) {
  const t = useTranslations("map");
  const locale = useLocale();
  const articles = country
    ? MOCK_ARTICLES.filter((a) => a.country === country.code)
    : [];

  return (
    <Sheet open={!!country} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col overflow-y-auto">
        {country && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 text-lg">
                <span aria-hidden="true">{countryFlagEmoji(country.code)}</span>
                {country.name}
              </SheetTitle>
              <SheetDescription>{country.region}</SheetDescription>
            </SheetHeader>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <GlassCard padding="sm" className="flex flex-col gap-1">
                <span className="text-text-secondary text-xs">
                  {t("coverageDensity")}
                </span>
                <span className="text-text-primary text-2xl font-semibold tabular-nums">
                  {formatNumber(country.density, locale)}
                </span>
              </GlassCard>
              <GlassCard padding="sm" className="flex flex-col gap-1">
                <span className="text-text-secondary text-xs">
                  {t("trackedArticles")}
                </span>
                <span className="text-text-primary text-2xl font-semibold tabular-nums">
                  {formatNumber(articles.length, locale)}
                </span>
              </GlassCard>
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
              <p className="text-text-primary text-sm font-medium">
                {t("recentCoverage")}
              </p>
              {articles.length === 0 ? (
                <EmptyState
                  title={t("noArticlesTitle")}
                  description={t("noArticlesDescription")}
                />
              ) : (
                articles.map((a) => (
                  <div
                    key={a.id}
                    className="border-border flex flex-col gap-1.5 border-b pb-3 last:border-b-0"
                  >
                    <div className="flex items-center gap-2">
                      <CategoryBadge
                        category={getCategoryIdByLabel(a.category)}
                      />
                      <span className="text-text-secondary text-xs">
                        {relativeTime(a.publishedAt, locale)}
                      </span>
                    </div>
                    <p className="text-text-primary text-sm font-medium">
                      {a.title}
                    </p>
                    <p className="text-text-secondary line-clamp-2 text-sm">
                      {a.summary}
                    </p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export { CountryPanel };
