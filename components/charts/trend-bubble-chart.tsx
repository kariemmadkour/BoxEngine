"use client";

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

interface TrendBubbleChartProps {
  data: BubblePoint[];
}

interface TooltipPayloadItem {
  payload: BubblePoint;
}

function BubbleTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ ...tooltipStyle, padding: "8px 10px", maxWidth: 240 }}>
      <p className="font-medium">{p.title}</p>
      <p className="text-text-secondary">
        Trend {p.trend} · Importance {p.importance}/10 · Confidence {Math.round(p.confidence * 100)}%
      </p>
    </div>
  );
}

function TrendBubbleChart({ data }: TrendBubbleChartProps) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            type="number"
            dataKey="importance"
            name="Importance"
            domain={[0, 10]}
            tick={axisTick}
            axisLine={{ stroke: gridStroke }}
            tickLine={false}
            label={{ value: "Importance", position: "insideBottom", offset: -4, fill: "var(--text-secondary)", fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="trend"
            name="Trend score"
            domain={[0, 100]}
            tick={axisTick}
            axisLine={false}
            tickLine={false}
            width={36}
            label={{ value: "Trend", angle: -90, position: "insideLeft", fill: "var(--text-secondary)", fontSize: 12 }}
          />
          <ZAxis type="number" dataKey="confidence" range={[40, 400]} />
          <Tooltip content={<BubbleTooltip />} cursor={{ strokeDasharray: "3 3", stroke: "var(--border)" }} />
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
