"use client";

import { Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { CategoryBadge } from "@/components/shared/category-badge";
import { getCategory, getCategoryIdByLabel } from "@/config/categories";
import type { Article } from "@/lib/schemas/article";
import { countryFlagEmoji } from "@/lib/utils/country-flag";
import { relativeTime } from "@/lib/utils/relative-time";

/** Category-colored gradient wash standing in for a hero photo — no fabricated stock imagery. */
function ArticleHero({ article }: { article: Article }) {
  const t = useTranslations("article");
  const locale = useLocale();
  const categoryId = getCategoryIdByLabel(article.category);
  const categoryDef = getCategory(categoryId);

  return (
    <div
      className="rounded-panel border-border relative flex flex-col gap-4 overflow-hidden border p-8"
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, var(--${categoryDef.token}) 16%, var(--bg)) 0%, var(--bg) 70%)`,
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={categoryId} />
        {article.breaking && (
          <span className="bg-danger/10 text-danger inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium">
            <Zap className="size-3" aria-hidden="true" />
            {t("breaking")}
          </span>
        )}
      </div>

      <h1 className="text-text-primary max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
        {article.title}
      </h1>

      <div className="text-text-secondary flex flex-wrap items-center gap-3 text-sm">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true">{countryFlagEmoji(article.country)}</span>
          {article.sourceName}
        </span>
        <span>·</span>
        <span>{relativeTime(article.publishedAt, locale)}</span>
        <span>·</span>
        <span className="uppercase">{article.language}</span>
      </div>
    </div>
  );
}

export { ArticleHero };
