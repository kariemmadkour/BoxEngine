"use client";

import { useLocale } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chart-theme";
import type { CountEntry } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface RankingsBarProps {
  data: CountEntry[];
  color?: string;
}

function RankingsBar({ data, color = "var(--category-world)" }: RankingsBarProps) {
  const locale = useLocale();
  const rows = data.slice(0, 10);
  return (
    <div style={{ height: Math.max(rows.length * 32, 160) }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
          <XAxis
            type="number"
            tick={axisTick}
            axisLine={{ stroke: gridStroke }}
            tickLine={false}
            allowDecimals={false}
            tickFormatter={(v: number) => formatNumber(v, locale)}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={120}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: "var(--surface-hover)" }}
            formatter={(value) => formatNumber(Number(value), locale)}
          />
          <Bar dataKey="count" fill={color} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export { RankingsBar };
