"use client";

import { useTranslations } from "next-intl";

import { FeedItem } from "@/components/dashboard/feed-item";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useArticles } from "@/lib/hooks/use-articles";

function LiveFeed() {
  const { data: articles, isLoading } = useArticles();
  const preview = articles?.slice(0, 20);
  const t = useTranslations("live");

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-text-primary text-sm font-semibold">
          {t("feedTitle")}
        </h2>
        <span className="relative flex size-1.5">
          <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-75" />
          <span className="bg-success relative inline-flex size-1.5 rounded-full" />
        </span>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-panel" />
          ))}
        </div>
      )}

      {preview && (
        <GlassCard padding="none" className="max-h-[640px] overflow-y-auto">
          {preview.map((article) => (
            <FeedItem key={article.id} article={article} />
          ))}
        </GlassCard>
      )}
    </section>
  );
}

export { LiveFeed };
