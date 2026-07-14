"use client";

import { collection, getCountFromServer } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";

import { db } from "@/lib/firebase/client";
import { useArticles } from "@/lib/hooks/use-articles";
import { useSources } from "@/lib/hooks/use-sources";

function useArticleCount() {
  return useQuery({
    queryKey: ["articles-count"],
    queryFn: async () => {
      const snap = await getCountFromServer(collection(db, "articles"));
      return snap.data().count;
    },
    staleTime: 60_000,
  });
}

/**
 * Real numbers only for what this app actually tracks: total ingested
 * articles (server-side count), distinct countries/languages seen in the
 * most recent 300 (same page the Live Intelligence feed reads), and
 * publisher/connector counts from the sources collection. Trend/clustering
 * KPIs (Stories Today, Trending Topics, Queue Depth, Processing Speed,
 * Entities Extracted) and the AI-provider/infrastructure panels stay mock —
 * nothing in the engine measures those yet.
 */
export function useOverviewStats() {
  const countQuery = useArticleCount();
  const articlesQuery = useArticles();
  const sourcesQuery = useSources();

  const sample = articlesQuery.data ?? [];
  const sources = sourcesQuery.data ?? [];

  const countries = new Set(sample.map((a) => a.country)).size;
  const languages = new Set(sample.map((a) => a.language)).size;
  const activeConnectors = sources.filter(
    (s) => (s.errorsToday ?? 0) === 0 && !s.lastError,
  ).length;

  return {
    isLoading: countQuery.isLoading || articlesQuery.isLoading || sourcesQuery.isLoading,
    isError: countQuery.isError || articlesQuery.isError || sourcesQuery.isError,
    data: {
      totalArticles: countQuery.data ?? 0,
      countries,
      languages,
      publishers: sources.length,
      activeConnectors,
    },
  };
}
