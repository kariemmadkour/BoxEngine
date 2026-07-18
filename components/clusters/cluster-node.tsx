"use client";

import { Handle, Position } from "reactflow";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { getCategory, getCategoryIdByLabel } from "@/config/categories";
import type { ClusterGroup } from "@/lib/mock/clusters";
import { formatNumber } from "@/lib/utils/format-number";

export interface ClusterNodeData {
  group: ClusterGroup;
  expanded: boolean;
  onToggle: (clusterId: string) => void;
}

function ClusterNode({ data }: { data: ClusterNodeData }) {
  const { group, expanded, onToggle } = data;
  const t = useTranslations("clusters");
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const categoryId = getCategoryIdByLabel(group.category);
  const categoryDef = getCategory(categoryId);

  return (
    <button
      type="button"
      onClick={() => onToggle(group.id)}
      className="glass-panel rounded-panel flex w-56 flex-col gap-1.5 p-3 text-left transition-transform hover:-translate-y-0.5"
      style={{
        borderColor: `color-mix(in srgb, var(--${categoryDef.token}) 40%, var(--border))`,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium"
          style={{ color: `var(--${categoryDef.token})` }}
        >
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: `var(--${categoryDef.token})` }}
          />
          {tCategories(categoryId)}
        </span>
        {expanded ? (
          <ChevronDown
            className="text-text-secondary size-3.5"
            aria-hidden="true"
          />
        ) : (
          <ChevronRight
            className="text-text-secondary size-3.5"
            aria-hidden="true"
          />
        )}
      </div>
      <p className="text-text-primary text-sm font-semibold">{group.title}</p>
      <div className="text-text-secondary flex items-center gap-3 text-xs">
        <span>{t("articleCount", { count: formatNumber(group.articleCount, locale) })}</span>
        <span>{t("trend")} {formatNumber(group.avgTrendScore, locale)}</span>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </button>
  );
}

export { ClusterNode };
