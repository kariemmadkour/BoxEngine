import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { StatusChip } from "@/components/shared/status-chip";
import type { Article } from "@/lib/schemas/article";

const sentimentStatus = {
  positive: "success",
  neutral: "warning",
  negative: "danger",
} as const;

function ArticleMetadata({ article }: { article: Article }) {
  return (
    <GlassCard className="flex flex-col gap-4">
      <p className="text-text-primary text-sm font-semibold">Signal</p>

      <div className="flex items-center justify-between text-sm">
        <span className="text-text-secondary">Sentiment</span>
        <StatusChip
          status={sentimentStatus[article.sentiment]}
          label={article.sentiment}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-text-secondary">Importance</span>
        <span className="text-text-primary tabular-nums">
          {article.importance}/10
        </span>
      </div>

      <RateLimitMeter
        label="Trend score"
        used={article.trend_score}
        limit={100}
      />
      <RateLimitMeter
        label="AI confidence"
        used={Math.round(article.ai_confidence * 100)}
        limit={100}
      />
    </GlassCard>
  );
}

export { ArticleMetadata };
