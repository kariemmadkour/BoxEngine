"use client";

import { useLocale } from "next-intl";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { CHART_PALETTE, tooltipStyle } from "@/components/charts/chart-theme";
import type { CountEntry } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface LanguageDonutProps {
  data: CountEntry[];
}

function LanguageDonut({ data }: LanguageDonutProps) {
  const locale = useLocale();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            isAnimationActive={false}
          >
            {data.map((entry, i) => (
              <Cell key={entry.key} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatNumber(Number(value), locale)} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }}
            iconType="circle"
            iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export { LanguageDonut };
