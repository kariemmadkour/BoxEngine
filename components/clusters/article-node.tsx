"use client";

import { Handle, Position } from "reactflow";
import { useLocale } from "next-intl";

import { getCategory, getCategoryIdByLabel } from "@/config/categories";
import type { ClusterNode as ClusterArticle } from "@/lib/mock/clusters";
import { formatNumber } from "@/lib/utils/format-number";

export interface ArticleNodeData {
  article: ClusterArticle;
}

function ArticleNode({ data }: { data: ArticleNodeData }) {
  const { article } = data;
  const locale = useLocale();
  const categoryDef = getCategory(getCategoryIdByLabel(article.category));

  return (
    <div
      className="rounded-control bg-surface-solid w-40 border p-2 text-xs shadow-[var(--shadow-ambient)]"
      style={{
        borderColor: `color-mix(in srgb, var(--${categoryDef.token}) 35%, var(--border))`,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <p className="text-text-primary line-clamp-3 font-medium">
        {article.title}
      </p>
      <div className="text-text-secondary mt-1.5 flex items-center justify-between text-[0.65rem]">
        <span>{article.sourceName}</span>
        <span className="tabular-nums">{formatNumber(article.trendScore, locale)}</span>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}

export { ArticleNode };
