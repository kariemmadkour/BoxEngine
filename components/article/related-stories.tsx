import Link from "next/link";

import { CategoryBadge } from "@/components/shared/category-badge";
import { GlassCard } from "@/components/shared/glass-card";
import { getCategoryIdByLabel } from "@/config/categories";
import type { Article } from "@/lib/schemas/article";
import { relativeTime } from "@/lib/utils/relative-time";

function RelatedStories({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-text-primary text-sm font-semibold">Related stories</p>
      <div className="flex flex-col gap-3">
        {articles.map((a) => (
          <Link key={a.id} href={`/article/${a.id}`}>
            <GlassCard
              interactive
              padding="sm"
              className="flex flex-col gap-1.5"
            >
              <CategoryBadge category={getCategoryIdByLabel(a.category)} />
              <p className="text-text-primary line-clamp-2 text-sm font-medium">
                {a.title}
              </p>
              <p className="text-text-secondary text-xs">
                {a.sourceName} · {relativeTime(a.publishedAt)}
              </p>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}

export { RelatedStories };
