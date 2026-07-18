"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { CategoryBadge } from "@/components/shared/category-badge";
import { StatusChip } from "@/components/shared/status-chip";
import { getCategoryIdByLabel } from "@/config/categories";
import { MOCK_INSIGHTS } from "@/lib/mock/insights";
import type { Article } from "@/lib/schemas/article";
import { countryFlagEmoji } from "@/lib/utils/country-flag";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";
import { cn } from "@/lib/utils";

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

const sentimentStatus = {
  positive: "success",
  neutral: "warning",
  negative: "danger",
} as const;

interface FeedItemProps {
  article: Article;
  /** Mock cluster size — real clustering lands with the ingestion pipeline UI. */
  clusterSize?: number;
}

function FeedItem({ article, clusterSize }: FeedItemProps) {
  const [expanded, setExpanded] = useState(false);
  const insight = MOCK_INSIGHTS[article.id];
  const t = useTranslations("feed");
  const tSentiment = useTranslations("sentiment");
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const categoryId = getCategoryIdByLabel(article.category);

  return (
    <div
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="border-border flex flex-col gap-2 border-b px-4 py-4 last:border-b-0"
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={categoryId} />
        {article.breaking && (
          <span className="bg-danger/10 text-danger inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium">
            <Zap className="size-3" aria-hidden="true" />
            {t("breaking")}
          </span>
        )}
        {clusterSize && clusterSize > 1 && (
          <span className="border-border text-text-secondary rounded-full border px-2.5 py-1 text-xs">
            {t("clusterOf", { count: formatNumber(clusterSize, locale) })}
          </span>
        )}
        <StatusChip
          status={sentimentStatus[article.sentiment]}
          label={tSentiment(article.sentiment)}
          className="ml-auto"
        />
      </div>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex flex-col gap-1 text-left"
        aria-expanded={expanded}
      >
        <p className="text-text-primary text-sm font-semibold">
          {article.title}
        </p>
        <p className="text-text-secondary line-clamp-2 text-sm">
          {article.summary}
        </p>
      </button>

      <div className="text-text-secondary flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true">{countryFlagEmoji(article.country)}</span>
          {article.sourceName}
        </span>
        <span className="uppercase">{article.language}</span>
        <span>{relativeTime(article.publishedAt, locale)}</span>
        <span>
          {t("trend")}{" "}
          <span className="text-text-primary tabular-nums">
            {formatNumber(article.trend_score, locale)}
          </span>
        </span>
        <span>
          {t("importance")}{" "}
          <span className="text-text-primary tabular-nums">
            {formatNumber(article.importance, locale)}/{formatNumber(10, locale)}
          </span>
        </span>
        <span>
          {t("aiConfidence")}{" "}
          <span className="text-text-primary tabular-nums">
            {formatNumber(Math.round(article.ai_confidence * 100), locale)}%
          </span>
        </span>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: APPLE_EASE }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "rounded-control border-border bg-surface-hover text-text-secondary mt-1 flex items-start gap-2 border p-3 text-xs",
              )}
            >
              <Sparkles
                className="text-category-technology mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              <p>
                {insight?.whyThisMatters ??
                  t("whyThisMatters", {
                    category: tCategories(categoryId),
                    trendScore: formatNumber(article.trend_score, locale),
                    sentiment: tSentiment(article.sentiment),
                    entityCount: formatNumber(
                      article.entities.people.length +
                        article.entities.organizations.length +
                        article.entities.locations.length,
                      locale,
                    ),
                    confidence: formatNumber(Math.round(article.ai_confidence * 100), locale),
                  })}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export { FeedItem };
