"use client";

import { FileCode, FileJson, FileSpreadsheet, FileText, Presentation } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { FilterBar } from "@/components/filters/filter-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryIdByLabel } from "@/config/categories";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/filters/types";
import { useReportData } from "@/lib/hooks/use-report-data";
import { exportCsv } from "@/lib/reports/export-csv";
import { exportJson } from "@/lib/reports/export-json";
import { exportMarkdown } from "@/lib/reports/export-markdown";
import { formatNumber } from "@/lib/utils/format-number";

// jsPDF, pptxgenjs and exceljs are each 100s of KB and only ever needed once
// a user clicks that specific export button -- loading them eagerly added
// ~400KB to every /reports page view. Deferred to click time instead.
async function loadExportPdf() {
  return (await import("@/lib/reports/export-pdf")).exportPdf;
}
async function loadExportPptx() {
  return (await import("@/lib/reports/export-pptx")).exportPptx;
}
async function loadExportXlsx() {
  return (await import("@/lib/reports/export-xlsx")).exportXlsx;
}

function slugTitle(title: string): string {
  return title.trim().replace(/\s+/g, "-").toLowerCase() || "box-intelligence-report";
}

export default function ReportsPage() {
  const t = useTranslations("reports");
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [title, setTitle] = useState(() => t("defaultTitle"));
  const [includeArticleList, setIncludeArticleList] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  const { articles, summary, isLoading, isError } = useReportData(filters);
  const exportArticles = includeArticleList ? articles : [];
  const fileTitle = slugTitle(title);

  async function run(format: string, fn: () => void | Promise<void>) {
    setExporting(format);
    try {
      await fn();
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <FileText className="size-5 text-text-primary" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-text-primary">{t("title")}</h1>
        {summary && (
          <span className="text-sm text-text-secondary">
            {t("articlesInScope", { count: formatNumber(summary.totalArticles, locale) })}
          </span>
        )}
      </div>

      <GlassCard className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="report-title" className="text-sm font-medium text-text-primary">
            {t("reportTitleLabel")}
          </label>
          <input
            id="report-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-9 w-full max-w-sm rounded-control border border-border bg-surface-solid px-3 text-sm text-text-primary outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-medium text-text-primary">{t("scopeLabel")}</p>
          <FilterBar value={filters} onChange={setFilters} />
        </div>

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-text-primary">
          <input
            type="checkbox"
            checked={includeArticleList}
            onChange={(e) => setIncludeArticleList(e.target.checked)}
            className="size-4 accent-text-primary"
          />
          {t("includeArticleList")}
        </label>
      </GlassCard>

      {isError && (
        <ErrorState
          title={t("errorTitle")}
          description={t("errorDescription")}
        />
      )}

      {isLoading && <Skeleton className="h-48 rounded-panel" />}

      {summary && summary.totalArticles === 0 && (
        <GlassCard>
          <EmptyState
            title={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        </GlassCard>
      )}

      {summary && summary.totalArticles > 0 && (
        <>
          <GlassCard className="flex flex-col gap-4">
            <p className="text-sm font-semibold text-text-primary">{t("preview")}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <p className="text-xs text-text-secondary">{t("articles")}</p>
                <p className="text-lg font-semibold text-text-primary">{formatNumber(summary.totalArticles, locale)}</p>
              </div>
              <div>
                <p className="text-xs text-text-secondary">{t("breaking")}</p>
                <p className="text-lg font-semibold text-text-primary">{formatNumber(summary.breakingCount, locale)}</p>
              </div>
              <div>
                <p className="text-xs text-text-secondary">{t("avgImportance")}</p>
                <p className="text-lg font-semibold text-text-primary">
                  {formatNumber(summary.avgImportance, locale)}/{formatNumber(10, locale)}
                </p>
              </div>
              <div>
                <p className="text-xs text-text-secondary">{t("avgConfidence")}</p>
                <p className="text-lg font-semibold text-text-primary">{formatNumber(summary.avgConfidence, locale)}%</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
              {summary.categoryBreakdown.slice(0, 6).map((c) => (
                <span key={c.category}>
                  {tCategories(getCategoryIdByLabel(c.category))}:{" "}
                  <span className="text-text-primary">{formatNumber(c.count, locale)}</span>
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              loading={exporting === "csv"}
              onClick={() => run("csv", () => exportCsv(fileTitle, articles))}
            >
              <FileSpreadsheet className="size-4" aria-hidden="true" />
              {t("formats.csv")}
            </Button>
            <Button
              variant="secondary"
              loading={exporting === "md"}
              onClick={() => run("md", () => exportMarkdown(fileTitle, summary, exportArticles))}
            >
              <FileCode className="size-4" aria-hidden="true" />
              {t("formats.md")}
            </Button>
            <Button
              variant="secondary"
              loading={exporting === "json"}
              onClick={() => run("json", () => exportJson(fileTitle, summary, exportArticles))}
            >
              <FileJson className="size-4" aria-hidden="true" />
              {t("formats.json")}
            </Button>
            <Button
              variant="secondary"
              loading={exporting === "pdf"}
              onClick={() => run("pdf", async () => (await loadExportPdf())(fileTitle, summary, exportArticles))}
            >
              <FileText className="size-4" aria-hidden="true" />
              {t("formats.pdf")}
            </Button>
            <Button
              variant="secondary"
              loading={exporting === "pptx"}
              onClick={() => run("pptx", async () => (await loadExportPptx())(fileTitle, summary, exportArticles))}
            >
              <Presentation className="size-4" aria-hidden="true" />
              {t("formats.pptx")}
            </Button>
            <Button
              variant="secondary"
              loading={exporting === "xlsx"}
              onClick={() => run("xlsx", async () => (await loadExportXlsx())(fileTitle, summary, exportArticles))}
            >
              <FileSpreadsheet className="size-4" aria-hidden="true" />
              {t("formats.xlsx")}
            </Button>
          </GlassCard>
        </>
      )}
    </div>
  );
}
