import { downloadText } from "@/lib/reports/download";
import type { ReportSummary } from "@/lib/hooks/use-report-data";
import type { Article } from "@/lib/schemas/article";

export function exportMarkdown(title: string, summary: ReportSummary, articles: Article[]) {
  const lines: string[] = [];
  lines.push(`# ${title}`, "");
  lines.push(`Generated ${new Date(summary.generatedAt).toLocaleString()}`, "");
  lines.push(`**${summary.totalArticles}** articles · **${summary.breakingCount}** breaking · avg importance **${summary.avgImportance}/10** · avg AI confidence **${summary.avgConfidence}%**`, "");

  lines.push("## Category breakdown", "");
  lines.push("| Category | Articles |", "|---|---|");
  for (const c of summary.categoryBreakdown) lines.push(`| ${c.category} | ${c.count} |`);
  lines.push("");

  lines.push("## Country breakdown", "");
  lines.push("| Country | Articles |", "|---|---|");
  for (const c of summary.countryBreakdown) lines.push(`| ${c.country} | ${c.count} |`);
  lines.push("");

  lines.push("## Articles", "");
  for (const a of articles) {
    lines.push(`### ${a.title}`);
    lines.push(`${a.sourceName} · ${a.category} · ${a.country} · ${new Date(a.publishedAt).toLocaleString()}`, "");
    lines.push(a.summary, "");
    lines.push(`[Source](${a.url})`, "");
  }

  downloadText(`${title}.md`, lines.join("\n"), "text/markdown");
}
