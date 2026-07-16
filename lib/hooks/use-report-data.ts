"use client";

import { useMemo } from "react";

import { useArticles } from "@/lib/hooks/use-articles";
import type { FilterState } from "@/lib/filters/types";
import type { Article } from "@/lib/schemas/article";

export interface ReportSummary {
  totalArticles: number;
  categoryBreakdown: { category: string; count: number }[];
  countryBreakdown: { country: string; count: number }[];
  avgImportance: number;
  avgConfidence: number;
  breakingCount: number;
  generatedAt: string;
}

function buildSummary(articles: Article[]): ReportSummary {
  const categoryMap = new Map<string, number>();
  const countryMap = new Map<string, number>();
  let importanceSum = 0;
  let confidenceSum = 0;
  let breakingCount = 0;

  for (const a of articles) {
    categoryMap.set(a.category, (categoryMap.get(a.category) ?? 0) + 1);
    countryMap.set(a.country, (countryMap.get(a.country) ?? 0) + 1);
    importanceSum += a.importance;
    confidenceSum += a.ai_confidence;
    if (a.breaking) breakingCount++;
  }

  const toSorted = (m: Map<string, number>) =>
    Array.from(m.entries())
      .map(([key, count]) => ({ category: key, country: key, count }))
      .sort((a, b) => b.count - a.count);

  return {
    totalArticles: articles.length,
    categoryBreakdown: toSorted(categoryMap).map((c) => ({ category: c.category, count: c.count })),
    countryBreakdown: toSorted(countryMap).map((c) => ({ country: c.country, count: c.count })),
    avgImportance: articles.length ? Math.round((importanceSum / articles.length) * 10) / 10 : 0,
    avgConfidence: articles.length ? Math.round((confidenceSum / articles.length) * 100) : 0,
    breakingCount,
    generatedAt: new Date().toISOString(),
  };
}

export function useReportData(filters: Partial<FilterState>) {
  const { data: articles, isLoading, isError } = useArticles(filters);
  const summary = useMemo(() => buildSummary(articles ?? []), [articles]);
  return { articles: articles ?? [], summary, isLoading, isError };
}
