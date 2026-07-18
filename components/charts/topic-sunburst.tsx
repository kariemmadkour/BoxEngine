"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { CHART_PALETTE } from "@/components/charts/chart-theme";
import type { CountEntry } from "@/lib/hooks/use-analytics";
import { formatNumber } from "@/lib/utils/format-number";

interface TopicSunburstProps {
  data: CountEntry[];
}

const SIZE = 240;
const CENTER = SIZE / 2;
const INNER_R = 50;
const OUTER_R = 110;

function arcPath(startAngle: number, endAngle: number, innerR: number, outerR: number): string {
  const toXY = (angle: number, r: number) => [
    CENTER + r * Math.cos(angle),
    CENTER + r * Math.sin(angle),
  ];
  const [x1, y1] = toXY(startAngle, outerR);
  const [x2, y2] = toXY(endAngle, outerR);
  const [x3, y3] = toXY(endAngle, innerR);
  const [x4, y4] = toXY(startAngle, innerR);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4} Z`;
}

/** Single-ring "sunburst" of the sample's leading topic per article -- the
 * real topic taxonomy Claude extracts is flat (no parent/child hierarchy
 * to nest), so this is one ring sized by frequency rather than a fake
 * multi-level tree. */
function TopicSunburst({ data }: TopicSunburstProps) {
  const t = useTranslations("analytics.charts");
  const locale = useLocale();
  const [hovered, setHovered] = useState<CountEntry | null>(null);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) return null;

  let angle = -Math.PI / 2;
  const arcs = data.map((d, i) => {
    const sweep = (d.count / total) * Math.PI * 2;
    const start = angle;
    const end = angle + sweep;
    angle = end;
    return { ...d, start, end, color: CHART_PALETTE[i % CHART_PALETTE.length] };
  });

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={SIZE} height={SIZE} role="img" aria-label={t("topicMix.title")}>
        {arcs.map((a) => (
          <path
            key={a.key}
            d={arcPath(a.start, a.end, INNER_R, OUTER_R)}
            fill={a.color}
            fillOpacity={hovered?.key === a.key ? 1 : 0.75}
            stroke="var(--bg)"
            strokeWidth={2}
            onMouseEnter={() => setHovered(a)}
            onMouseLeave={() => setHovered(null)}
          >
            <title>
              {a.label}: {formatNumber(a.count, locale)}
            </title>
          </path>
        ))}
        <text
          x={CENTER}
          y={CENTER - 4}
          textAnchor="middle"
          fontSize={13}
          fontWeight={600}
          fill="var(--text-primary)"
        >
          {formatNumber(hovered ? hovered.count : total, locale)}
        </text>
        <text x={CENTER} y={CENTER + 14} textAnchor="middle" fontSize={10} fill="var(--text-secondary)">
          {hovered ? hovered.label.slice(0, 14) : t("topicMix.centerLabel")}
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-text-secondary">
        {arcs.slice(0, 6).map((a) => (
          <span key={a.key} className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: a.color }} aria-hidden="true" />
            {a.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export { TopicSunburst };
