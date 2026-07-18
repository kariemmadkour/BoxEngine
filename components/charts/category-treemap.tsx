"use client";

import { useLocale, useTranslations } from "next-intl";
import { ResponsiveContainer, Tooltip, Treemap } from "recharts";

import { getCategoryIdByLabel, getCategory } from "@/config/categories";
import type { CountEntry } from "@/lib/hooks/use-analytics";
import { tooltipStyle } from "@/components/charts/chart-theme";
import { formatNumber } from "@/lib/utils/format-number";

interface CategoryTreemapProps {
  data: CountEntry[];
}

interface TreemapContentProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  name?: string;
  value?: number;
}

function TreemapCell({ x = 0, y = 0, width = 0, height = 0, name = "", value = 0 }: TreemapContentProps) {
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const categoryId = getCategoryIdByLabel(name);
  const fill = `var(--${getCategory(categoryId).token})`;
  const showLabel = width > 60 && height > 32;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{ fill, fillOpacity: 0.75, stroke: "var(--bg)", strokeWidth: 2 }}
      />
      {showLabel && (
        <>
          <text x={x + 8} y={y + 20} fill="var(--bg)" fontSize={12} fontWeight={600}>
            {tCategories(categoryId)}
          </text>
          <text x={x + 8} y={y + 36} fill="var(--bg)" fontSize={11} opacity={0.85}>
            {formatNumber(value, locale)}
          </text>
        </>
      )}
    </g>
  );
}

function CategoryTreemap({ data }: CategoryTreemapProps) {
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const treemapData = data.map((d) => ({ name: d.label, value: d.count }));
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={treemapData}
          dataKey="value"
          nameKey="name"
          stroke="var(--bg)"
          content={<TreemapCell />}
          isAnimationActive={false}
        >
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, _name, item: { payload?: { name?: string } }) => [
              formatNumber(Number(value), locale),
              tCategories(getCategoryIdByLabel(item?.payload?.name ?? "")),
            ]}
          />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}

export { CategoryTreemap };
