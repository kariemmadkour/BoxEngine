import { downloadText } from "@/lib/reports/download";
import type { ReportSummary } from "@/lib/hooks/use-report-data";
import type { Article } from "@/lib/schemas/article";

export function exportJson(title: string, summary: ReportSummary, articles: Article[]) {
  const payload = { title, summary, articles };
  downloadText(`${title}.json`, JSON.stringify(payload, null, 2), "application/json");
}
