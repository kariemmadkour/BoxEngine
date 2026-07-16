import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import type { ReportSummary } from "@/lib/hooks/use-report-data";
import type { Article } from "@/lib/schemas/article";

export function exportPdf(title: string, summary: ReportSummary, articles: Article[]) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date(summary.generatedAt).toLocaleString()}`, 14, 25);

  doc.setTextColor(0);
  doc.setFontSize(11);
  doc.text(
    `${summary.totalArticles} articles - ${summary.breakingCount} breaking - avg importance ${summary.avgImportance}/10 - avg AI confidence ${summary.avgConfidence}%`,
    14,
    33,
  );

  autoTable(doc, {
    startY: 40,
    head: [["Category", "Articles"]],
    body: summary.categoryBreakdown.map((c) => [c.category, String(c.count)]),
    theme: "striped",
    headStyles: { fillColor: [20, 105, 244] },
  });

  const afterCategoryY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  autoTable(doc, {
    startY: afterCategoryY,
    head: [["Title", "Source", "Category", "Country", "Published"]],
    body: articles
      .slice(0, 100)
      .map((a) => [
        a.title.length > 60 ? `${a.title.slice(0, 57)}...` : a.title,
        a.sourceName,
        a.category,
        a.country,
        new Date(a.publishedAt).toLocaleDateString(),
      ]),
    theme: "striped",
    headStyles: { fillColor: [20, 105, 244] },
    styles: { fontSize: 8 },
    columnStyles: { 0: { cellWidth: 70 } },
  });

  doc.save(`${title}.pdf`);
}
