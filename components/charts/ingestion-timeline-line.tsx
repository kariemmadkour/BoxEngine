"use client";

import { useLocale } from "next-intl";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chart-theme";
import type { TrendPoint } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface IngestionTimelineLineProps {
  data: TrendPoint[];
}

/** "Realtime line" — article volume per hourly bucket, real ingestedAt/publishedAt data. */
function IngestionTimelineLine({ data }: IngestionTimelineLineProps) {
  const locale = useLocale();
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
          <Line
            type="monotone"
            dataKey="count"
            name="Articles ingested"
            stroke="var(--category-world)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export { IngestionTimelineLine };
