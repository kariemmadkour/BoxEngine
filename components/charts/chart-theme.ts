export const axisTick = { fill: "var(--text-secondary)", fontSize: 12 };
export const axisLine = { stroke: "var(--border)" };
export const gridStroke = "var(--border)";

export const tooltipStyle = {
  background: "var(--surface-solid)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-control)",
  color: "var(--text-primary)",
  fontSize: 12,
};

export function categoryColorVar(token: string): string {
  return `var(--${token})`;
}

/** chart-1..5 tokens defined in globals.css, reused where a chart needs a
 * small non-category-keyed palette (e.g. sentiment mix). */
export const CHART_PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];
