"use client";

import { useLocale } from "next-intl";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChartPoint } from "@/lib/mock/search";
import { formatNumber } from "@/lib/utils/format-number";

interface TrendChartProps {
  points: ChartPoint[];
}

/** Styled entirely from the existing --text-secondary/--border/--category-technology tokens — no new colors. */
function TrendChart({ points }: TrendChartProps) {
  const locale = useLocale();
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--category-technology)"
                stopOpacity={0.35}
              />
              <stop
                offset="100%"
                stopColor="var(--category-technology)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={40}
            domain={["dataMin - 2", "dataMax + 2"]}
            allowDecimals={false}
            tickFormatter={(v: number) => formatNumber(v, locale)}
          />
          <Tooltip
            contentStyle={{
              background: "var(--surface-solid)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-control)",
              color: "var(--text-primary)",
              fontSize: 12,
            }}
            formatter={(value) => formatNumber(Number(value), locale)}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--category-technology)"
            strokeWidth={2}
            fill="url(#trendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export { TrendChart };
