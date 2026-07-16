import pptxgen from "pptxgenjs";

import type { ReportSummary } from "@/lib/hooks/use-report-data";
import type { Article } from "@/lib/schemas/article";

const BRAND_BLUE = "1469F4";

export async function exportPptx(title: string, summary: ReportSummary, articles: Article[]) {
  const pres = new pptxgen();
  pres.defineLayout({ name: "BOX", width: 10, height: 5.63 });
  pres.layout = "BOX";

  const titleSlide = pres.addSlide();
  titleSlide.background = { color: "0B0E14" };
  titleSlide.addText(title, {
    x: 0.6,
    y: 2.1,
    w: 8.8,
    h: 1,
    fontSize: 32,
    bold: true,
    color: "FFFFFF",
  });
  titleSlide.addText(`Generated ${new Date(summary.generatedAt).toLocaleString()}`, {
    x: 0.6,
    y: 3,
    w: 8.8,
    h: 0.5,
    fontSize: 14,
    color: "9AA5B1",
  });

  const cell = (text: string, bold = false) => ({ text, options: { bold } });

  const kpiSlide = pres.addSlide();
  kpiSlide.addText("Key metrics", { x: 0.5, y: 0.35, fontSize: 24, bold: true });
  kpiSlide.addTable(
    [
      [cell("Metric", true), cell("Value", true)],
      [cell("Total articles"), cell(String(summary.totalArticles))],
      [cell("Breaking"), cell(String(summary.breakingCount))],
      [cell("Avg importance"), cell(`${summary.avgImportance}/10`)],
      [cell("Avg AI confidence"), cell(`${summary.avgConfidence}%`)],
      ...summary.categoryBreakdown
        .slice(0, 8)
        .map((c) => [cell(`Category: ${c.category}`), cell(String(c.count))]),
    ],
    { x: 0.5, y: 1, w: 9, colW: [6, 3], fontSize: 12, border: { type: "solid", color: "DDDDDD" } },
  );

  const articlesSlide = pres.addSlide();
  articlesSlide.addText("Top articles", { x: 0.5, y: 0.35, fontSize: 24, bold: true });
  const rows = articles.slice(0, 12).map((a: Article) => [
    cell(a.title.length > 70 ? `${a.title.slice(0, 67)}...` : a.title),
    cell(a.category),
    cell(a.sourceName),
  ]);
  articlesSlide.addTable(
    [[cell("Title", true), cell("Category", true), cell("Source", true)], ...rows],
    { x: 0.5, y: 1, w: 9, colW: [5.5, 1.75, 1.75], fontSize: 10, border: { type: "solid", color: "DDDDDD" }, color: BRAND_BLUE },
  );

  await pres.writeFile({ fileName: `${title}.pptx` });
}
