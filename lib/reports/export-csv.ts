import { downloadCsv, toCsv } from "@/lib/utils/csv";
import type { Article } from "@/lib/schemas/article";

const COLUMNS: (keyof Article)[] = [
  "title",
  "sourceName",
  "category",
  "country",
  "language",
  "sentiment",
  "importance",
  "trend_score",
  "ai_confidence",
  "publishedAt",
  "url",
];

export function exportCsv(title: string, articles: Article[]) {
  downloadCsv(`${title}.csv`, toCsv(articles, COLUMNS));
}
