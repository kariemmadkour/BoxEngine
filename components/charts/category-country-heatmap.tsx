"use client";

import { useState } from "react";

import { CATEGORIES } from "@/config/categories";
import type { HeatmapCell } from "@/lib/hooks/use-analytics";

interface CategoryCountryHeatmapProps {
  cells: HeatmapCell[];
  countries: string[];
}

const CELL_SIZE = 28;
const LABEL_COL_WIDTH = 96;
const ROW_LABEL_HEIGHT = 20;

function CategoryCountryHeatmap({ cells, countries }: CategoryCountryHeatmapProps) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);
  const max = Math.max(1, ...cells.map((c) => c.count));
  const categories = CATEGORIES.filter((c) =>
    cells.some((cell) => cell.category === c.label && cell.count > 0),
  );

  if (countries.length === 0 || categories.length === 0) return null;

  const width = LABEL_COL_WIDTH + countries.length * CELL_SIZE;
  const height = ROW_LABEL_HEIGHT + categories.length * CELL_SIZE;

  return (
    <div className="w-full overflow-x-auto">
      <svg width={width} height={height} role="img" aria-label="Category by country activity heatmap">
        {countries.map((country, i) => (
          <text
            key={country}
            x={LABEL_COL_WIDTH + i * CELL_SIZE + CELL_SIZE / 2}
            y={14}
            textAnchor="middle"
            fontSize={10}
            fill="var(--text-secondary)"
          >
            {country.slice(0, 3).toUpperCase()}
          </text>
        ))}
        {categories.map((cat, row) => (
          <g key={cat.id}>
            <text
              x={0}
              y={ROW_LABEL_HEIGHT + row * CELL_SIZE + CELL_SIZE / 2 + 4}
              fontSize={11}
              fill="var(--text-secondary)"
            >
              {cat.label}
            </text>
            {countries.map((country, col) => {
              const cell = cells.find((c) => c.category === cat.label && c.country === country);
              const count = cell?.count ?? 0;
              const opacity = count === 0 ? 0.06 : 0.15 + (count / max) * 0.85;
              return (
                <rect
                  key={country}
                  x={LABEL_COL_WIDTH + col * CELL_SIZE}
                  y={ROW_LABEL_HEIGHT + row * CELL_SIZE}
                  width={CELL_SIZE - 2}
                  height={CELL_SIZE - 2}
                  rx={4}
                  fill={`var(--${cat.token})`}
                  fillOpacity={opacity}
                  onMouseEnter={() => setHovered(cell ?? { category: cat.label, country, count: 0 })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <title>
                    {cat.label} · {country}: {count}
                  </title>
                </rect>
              );
            })}
          </g>
        ))}
      </svg>
      <p className="mt-2 h-4 text-xs text-text-secondary" aria-live="polite">
        {hovered ? `${hovered.category} · ${hovered.country}: ${hovered.count} articles` : ""}
      </p>
    </div>
  );
}

export { CategoryCountryHeatmap };
