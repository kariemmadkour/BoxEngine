"use client";

import { collection, getCountFromServer, query, where } from "firebase/firestore";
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

/** Real count of articles ingested in the last 24h — 0 is a true, useful
 * signal (it means the pipeline hasn't run recently), not something to
 * paper over with a fabricated number. */
function useStoriesTodayCount() {
  return useQuery({
    queryKey: ["stories-today-count"],
    queryFn: async () => {
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const snap = await getCountFromServer(
        query(collection(db, "articles"), where("ingestedAt", ">=", cutoff)),
      );
      return snap.data().count;
    },
    staleTime: 60_000,
  });
}

/** Real count of articles whose summary/classification actually came from an
 * AI call, as opposed to the fallback path used when the AI master switch is
 * off. Queries ai_confidence > 0 rather than the newer ai_generated flag —
 * ai_generated is optional and was never backfilled onto articles ingested
 * before that field existed, so it reads as absent (not false) on most of
 * the current dataset. ai_confidence is a required field on every article
 * and refine.ts's fallback path hardcodes it to exactly 0, so ">0" reliably
 * distinguishes real AI output on both old and new documents. */
function useAiSummariesCount() {
  return useQuery({
    queryKey: ["ai-summaries-count"],
    queryFn: async () => {
      const snap = await getCountFromServer(
        query(collection(db, "articles"), where("ai_confidence", ">", 0)),
      );
      return snap.data().count;
    },
    staleTime: 60_000,
  });
}

interface AiProviderInfo {
  provider: "claude" | "ollama";
  ollamaModel: string;
  aiEnabled: boolean;
}

/** Reads the same admin-configurable settings the Administration console
 * writes to — GET is unauthenticated by design (lib/auth/require-admin.ts
 * only gates the write side), so the public Overview page can show the
 * real active provider instead of a fabricated multi-provider usage table. */
function useAiProviderInfo() {
  return useQuery<AiProviderInfo>({
    queryKey: ["ai-provider-info"],
    queryFn: async () => {
      const res = await fetch("/api/admin/ai-settings");
      if (!res.ok) throw new Error("Failed to load AI provider settings");
      return res.json();
    },
    staleTime: 60_000,
  });
}

/**
 * Real numbers only. Every Overview KPI is now backed by an actual Firestore
 * read: exact server-side counts for total/stories-today/ai-summaries, and
 * sample-derived stats (from the same 300-article page the Live
 * Intelligence feed reads) for countries/languages/topics/entities. No
 * metric here describes infrastructure that doesn't exist (there is no
 * queue, and no per-article processing-speed instrumentation) — those were
 * removed rather than left fabricated.
 */
export function useOverviewStats() {
  const countQuery = useArticleCount();
  const storiesTodayQuery = useStoriesTodayCount();
  const aiSummariesQuery = useAiSummariesCount();
  const articlesQuery = useArticles();
  const sourcesQuery = useSources();
  const providerQuery = useAiProviderInfo();

  const sample = articlesQuery.data ?? [];
  const sources = sourcesQuery.data ?? [];

  const countries = new Set(sample.map((a) => a.country)).size;
  const languages = new Set(sample.map((a) => a.language)).size;
  // "Trending" means recurring across multiple stories, not just present —
  // a raw distinct-topic count over free-form AI-extracted topic strings
  // tends to be close to 1 topic per article and reads as noise.
  const topicCounts = new Map<string, number>();
  for (const topic of sample.flatMap((a) => a.topics ?? [])) {
    topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
  }
  const topics = [...topicCounts.values()].filter((count) => count > 1).length;
  const entities = sample.reduce(
    (sum, a) =>
      sum +
      (a.entities?.people?.length ?? 0) +
      (a.entities?.organizations?.length ?? 0) +
      (a.entities?.locations?.length ?? 0),
    0,
  );
  const activeConnectors = sources.filter(
    (s) => (s.errorsToday ?? 0) === 0 && !s.lastError,
  ).length;

  const totalArticles = countQuery.data ?? 0;
  const aiSummaries = aiSummariesQuery.data ?? 0;

  return {
    isLoading:
      countQuery.isLoading ||
      storiesTodayQuery.isLoading ||
      aiSummariesQuery.isLoading ||
      articlesQuery.isLoading ||
      sourcesQuery.isLoading,
    isError:
      countQuery.isError ||
      storiesTodayQuery.isError ||
      aiSummariesQuery.isError ||
      articlesQuery.isError ||
      sourcesQuery.isError,
    data: {
      totalArticles,
      storiesToday: storiesTodayQuery.data ?? 0,
      trendingTopics: topics,
      countries,
      languages,
      aiSummaries,
      entitiesExtracted: entities,
      publishers: sources.length,
      activeConnectors,
      connectorHealthRatio: sources.length === 0 ? 0 : activeConnectors / sources.length,
      aiCoverageRatio: totalArticles === 0 ? 0 : aiSummaries / totalArticles,
    },
    provider: providerQuery.data,
  };
}
