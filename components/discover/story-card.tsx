"use client";

import { AlertTriangle, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { GlassCard } from "@/components/shared/glass-card";
import { StatusChip } from "@/components/shared/status-chip";
import type { RankedStory } from "@/lib/schemas/discover";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

const sentimentStatus = {
  positive: "success",
  neutral: "warning",
  negative: "danger",
} as const;

interface StoryCardProps {
  story: RankedStory;
  onSelect: (story: RankedStory) => void;
}

function StoryCard({ story, onSelect }: StoryCardProps) {
  const t = useTranslations("discover");
  const tSentiment = useTranslations("sentiment");
  const locale = useLocale();

  return (
    <button type="button" onClick={() => onSelect(story)} className="w-full text-left">
      <GlassCard interactive className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="border-border text-text-secondary rounded-full border px-2.5 py-1 text-xs">
            {story.category}
          </span>
          <span className="border-border text-text-secondary rounded-full border px-2.5 py-1 text-xs">
            {story.panel}
          </span>
          {story.breaking && (
            <span className="bg-danger/10 text-danger inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium">
              <Zap className="size-3" aria-hidden="true" />
              {t("breaking")}
            </span>
          )}
          {story.low_quality_source && (
            <span className="bg-warning/10 text-warning inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {t("lowQualitySource")}
            </span>
          )}
          <StatusChip
            status={sentimentStatus[story.sentiment]}
            label={tSentiment(story.sentiment)}
            className="ml-auto"
          />
        </div>

        <p className="text-text-primary text-sm font-semibold">{story.title}</p>
        <p className="text-text-secondary line-clamp-2 text-sm">{story.summary}</p>

        <div className="text-text-secondary flex flex-wrap items-center gap-3 text-xs">
          <span>{story.source}</span>
          <span>{relativeTime(story.published_at, locale)}</span>
          <span>
            {t("importance")}{" "}
            <span className="text-text-primary tabular-nums">
              {formatNumber(story.importance_score, locale)}
            </span>
          </span>
        </div>
      </GlassCard>
    </button>
  );
}

export { StoryCard };
