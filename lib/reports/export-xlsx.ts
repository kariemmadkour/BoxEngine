import ExcelJS from "exceljs";

import { downloadBlob } from "@/lib/reports/download";
import type { ReportSummary } from "@/lib/hooks/use-report-data";
import type { Article } from "@/lib/schemas/article";

export async function exportXlsx(title: string, summary: ReportSummary, articles: Article[]) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Box Intelligence";
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Summary");
  summarySheet.columns = [
    { header: "Metric", key: "metric", width: 28 },
    { header: "Value", key: "value", width: 20 },
  ];
  summarySheet.addRows([
    { metric: "Total articles", value: summary.totalArticles },
    { metric: "Breaking", value: summary.breakingCount },
    { metric: "Avg importance", value: summary.avgImportance },
    { metric: "Avg AI confidence (%)", value: summary.avgConfidence },
    { metric: "Generated at", value: new Date(summary.generatedAt).toLocaleString() },
  ]);
  summarySheet.getRow(1).font = { bold: true };

  const categorySheet = workbook.addWorksheet("Category breakdown");
  categorySheet.columns = [
    { header: "Category", key: "category", width: 24 },
    { header: "Articles", key: "count", width: 12 },
  ];
  categorySheet.addRows(summary.categoryBreakdown);
  categorySheet.getRow(1).font = { bold: true };

  const articlesSheet = workbook.addWorksheet("Articles");
  articlesSheet.columns = [
    { header: "Title", key: "title", width: 50 },
    { header: "Source", key: "sourceName", width: 20 },
    { header: "Category", key: "category", width: 16 },
    { header: "Country", key: "country", width: 12 },
    { header: "Language", key: "language", width: 10 },
    { header: "Sentiment", key: "sentiment", width: 12 },
    { header: "Importance", key: "importance", width: 12 },
    { header: "Trend score", key: "trend_score", width: 12 },
    { header: "AI confidence", key: "ai_confidence", width: 14 },
    { header: "Published", key: "publishedAt", width: 22 },
    { header: "URL", key: "url", width: 40 },
  ];
  articlesSheet.addRows(
    articles.map((a: Article) => ({
      title: a.title,
      sourceName: a.sourceName,
      category: a.category,
      country: a.country,
      language: a.language,
      sentiment: a.sentiment,
      importance: a.importance,
      trend_score: a.trend_score,
      ai_confidence: a.ai_confidence,
      publishedAt: a.publishedAt,
      url: a.url,
    })),
  );
  articlesSheet.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    `${title}.xlsx`,
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
  );
}
