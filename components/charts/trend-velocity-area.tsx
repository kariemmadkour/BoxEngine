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

import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chart-theme";
import type { TrendPoint } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface TrendVelocityAreaProps {
  data: TrendPoint[];
}

function TrendVelocityArea({ data }: TrendVelocityAreaProps) {
  const locale = useLocale();
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="velocityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--category-markets)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--category-markets)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis
            dataKey="bucketLabel"
            tick={axisTick}
            axisLine={{ stroke: gridStroke }}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={32}
            allowDecimals={false}
            tickFormatter={(v: number) => formatNumber(v, locale)}
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatNumber(Number(value), locale)} />
          <Area
            type="monotone"
            dataKey="avgTrend"
            name="Avg trend score"
            stroke="var(--category-markets)"
            strokeWidth={2}
            fill="url(#velocityFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export { TrendVelocityArea };
