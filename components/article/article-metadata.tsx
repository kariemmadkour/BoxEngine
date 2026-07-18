"use client";

import { useLocale, useTranslations } from "next-intl";

import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { StatusChip } from "@/components/shared/status-chip";
import type { Article } from "@/lib/schemas/article";
import { formatNumber } from "@/lib/utils/format-number";

const sentimentStatus = {
  positive: "success",
  neutral: "warning",
  negative: "danger",
} as const;

function ArticleMetadata({ article }: { article: Article }) {
  const t = useTranslations("article");
  const tSentiment = useTranslations("sentiment");
  const locale = useLocale();

  return (
    <GlassCard className="flex flex-col gap-4">
      <p className="text-text-primary text-sm font-semibold">{t("signal")}</p>

      <div className="flex items-center justify-between text-sm">
        <span className="text-text-secondary">{t("sentiment")}</span>
        <StatusChip
          status={sentimentStatus[article.sentiment]}
          label={tSentiment(article.sentiment)}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-text-secondary">{t("importance")}</span>
        <span className="text-text-primary tabular-nums">
          {formatNumber(article.importance, locale)}/{formatNumber(10, locale)}
        </span>
      </div>

      <RateLimitMeter
        label={t("trendScore")}
        used={article.trend_score}
        limit={100}
      />
      <RateLimitMeter
        label={t("aiConfidence")}
        used={Math.round(article.ai_confidence * 100)}
        limit={100}
      />
    </GlassCard>
  );
}

export { ArticleMetadata };
