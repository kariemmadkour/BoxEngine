"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { axisTick, gridStroke, tooltipStyle } from "@/components/charts/chart-theme";
import { getCategory } from "@/config/categories";
import type { BubblePoint } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface TrendBubbleChartProps {
  data: BubblePoint[];
}

interface TooltipPayloadItem {
  payload: BubblePoint;
}

function BubbleTooltip({
  active,
  payload,
  labels,
  locale,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  labels: { trend: string; importance: string; confidence: string };
  locale: string;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ ...tooltipStyle, padding: "8px 10px", maxWidth: 240 }}>
      <p className="font-medium">{p.title}</p>
      <p className="text-text-secondary">
        {labels.trend} {formatNumber(p.trend, locale)} · {labels.importance}{" "}
        {formatNumber(p.importance, locale)}/{formatNumber(10, locale)} · {labels.confidence}{" "}
        {formatNumber(Math.round(p.confidence * 100), locale)}%
      </p>
    </div>
  );
}

function TrendBubbleChart({ data }: TrendBubbleChartProps) {
  const tFilterBar = useTranslations("filterBar");
  const locale = useLocale();
  const labels = {
    trend: tFilterBar("trendScore"),
    importance: tFilterBar("importance"),
    confidence: tFilterBar("aiConfidence"),
  };

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            type="number"
            dataKey="importance"
            name={labels.importance}
            domain={[0, 10]}
            tick={axisTick}
            axisLine={{ stroke: gridStroke }}
            tickLine={false}
            tickFormatter={(v: number) => formatNumber(v, locale)}
            label={{ value: labels.importance, position: "insideBottom", offset: -4, fill: "var(--text-secondary)", fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="trend"
            name={labels.trend}
            domain={[0, 100]}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={36}
            tickFormatter={(v: number) => formatNumber(v, locale)}
            label={{ value: labels.trend, angle: -90, position: "insideLeft", fill: "var(--text-secondary)", fontSize: 12 }}
          />
          <ZAxis type="number" dataKey="confidence" range={[40, 400]} />
          <Tooltip
            content={<BubbleTooltip labels={labels} locale={locale} />}
            cursor={{ strokeDasharray: "3 3", stroke: "var(--border)" }}
          />
          <Scatter
            data={data}
            fillOpacity={0.6}
            shape={(props: { cx?: number; cy?: number; payload?: BubblePoint }) => {
              const { cx = 0, cy = 0, payload } = props;
              const token = payload ? getCategory(payload.category).token : "category-other";
              const size = 4 + (payload?.confidence ?? 0.5) * 10;
              return <circle cx={cx} cy={cy} r={size} fill={`var(--${token})`} fillOpacity={0.55} />;
            }}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

export { TrendBubbleChart };
