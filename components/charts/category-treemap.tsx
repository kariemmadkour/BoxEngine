"use client";

import { ResponsiveContainer, Tooltip, Treemap } from "recharts";

import { getCategoryIdByLabel, getCategory } from "@/config/categories";
import type { CountEntry } from "@/lib/hooks/use-analytics";
import { tooltipStyle } from "@/components/charts/chart-theme";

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
            {name}
          </text>
          <text x={x + 8} y={y + 36} fill="var(--bg)" fontSize={11} opacity={0.85}>
            {value}
          </text>
        </>
      )}
    </g>
  );
}

function CategoryTreemap({ data }: CategoryTreemapProps) {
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
          <Tooltip contentStyle={tooltipStyle} />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}

export { CategoryTreemap };
