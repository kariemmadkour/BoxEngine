"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { tooltipStyle } from "@/components/charts/chart-theme";
import type { CategoryStat } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface CategoryRadarChartProps {
  data: CategoryStat[];
}

function CategoryRadarChart({ data }: CategoryRadarChartProps) {
  const tCategories = useTranslations("categories");
  const tFilterBar = useTranslations("filterBar");
  const locale = useLocale();

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="75%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis
            dataKey="category"
            tickFormatter={(id: CategoryStat["category"]) => tCategories(id)}
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: "var(--text-secondary)", fontSize: 10 }}
            tickFormatter={(v: number) => formatNumber(v, locale)}
            axisLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatNumber(Number(value), locale)} />
          <Radar
            name={tFilterBar("aiConfidence")}
            dataKey="avgConfidence"
            stroke="var(--category-technology)"
            fill="var(--category-technology)"
            fillOpacity={0.25}
          />
          <Radar
            name={tFilterBar("trendScore")}
            dataKey="avgTrend"
            stroke="var(--category-sports)"
            fill="var(--category-sports)"
            fillOpacity={0.15}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export { CategoryRadarChart };
