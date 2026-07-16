"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fsLimit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";

import { getCategory } from "@/config/categories";
import { db } from "@/lib/firebase/client";
import { ArticleSchema, type Article } from "@/lib/schemas/article";
import type { FilterState } from "@/lib/filters/types";

const FETCH_LIMIT = 300;

/**
 * category/country are pushed down to Firestore (indexes deployed for
 * category+country, category+publishedAt, country+publishedAt); every other
 * FilterBar field is applied client-side against the fetched page. This
 * keeps the index surface small while still making every filter correct.
 */
async function fetchArticles(filters: Partial<FilterState>): Promise<Article[]> {
  const categoryId = filters.category !== "all" ? filters.category : undefined;
  const hasCategory = !!categoryId;
  const hasCountry = filters.country && filters.country !== "all";

  // Real Article docs store Claude's Title-Case category label (e.g.
  // "Technology"), but FilterState/CategoryBadge use the lowercase
  // CategoryId — translate at the query boundary.
  const clauses = [];
  if (categoryId) {
    clauses.push(where("category", "==", getCategory(categoryId).label));
  }
  if (hasCountry) clauses.push(where("country", "==", filters.country));

  // Firestore needs a matching composite index for where+orderBy together;
  // when both equality filters are set we sort client-side instead of
  // requiring a 3-field index that doesn't exist.
  const canOrderServerSide = !(hasCategory && hasCountry);

  const q = canOrderServerSide
    ? query(
        collection(db, "articles"),
        ...clauses,
        orderBy("publishedAt", "desc"),
        fsLimit(FETCH_LIMIT),
      )
    : query(collection(db, "articles"), ...clauses, fsLimit(FETCH_LIMIT));

  const snap = await getDocs(q);
  const articles: Article[] = [];
  for (const doc of snap.docs) {
    const parsed = ArticleSchema.safeParse(doc.data());
    if (parsed.success) articles.push(parsed.data);
  }
  if (!canOrderServerSide) {
    articles.sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
  }
  return articles;
}

const DATE_RANGE_MS: Record<string, number> = {
  today: 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

function applyClientFilters(articles: Article[], filters: Partial<FilterState>): Article[] {
  const rangeMs = filters.dateRange ? DATE_RANGE_MS[filters.dateRange] : undefined;
  const cutoff = rangeMs ? Date.now() - rangeMs : undefined;

  return articles.filter((a) => {
    if (cutoff && new Date(a.publishedAt).getTime() < cutoff) return false;
    if (filters.language && filters.language !== "all" && a.language !== filters.language)
      return false;
    if (filters.source && filters.source !== "all" && a.sourceId !== filters.source)
      return false;
    if (filters.sentiment && filters.sentiment !== "all" && a.sentiment !== filters.sentiment)
      return false;
    if (filters.breakingOnly && !a.breaking) return false;
    if (filters.importance) {
      const [min, max] = filters.importance;
      if (a.importance < min || a.importance > max) return false;
    }
    if (filters.trendScore) {
      const [min, max] = filters.trendScore;
      if (a.trend_score < min || a.trend_score > max) return false;
    }
    if (filters.aiConfidence && a.ai_confidence < filters.aiConfidence) return false;
    if (filters.topic && filters.topic !== "all" && !a.topics.includes(filters.topic))
      return false;
    if (filters.entity) {
      const needle = filters.entity.toLowerCase();
      const haystack = [
        ...a.entities.people,
        ...a.entities.organizations,
        ...a.entities.locations,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    if (filters.keyword) {
      const needle = filters.keyword.toLowerCase();
      if (
        !a.title.toLowerCase().includes(needle) &&
        !a.summary.toLowerCase().includes(needle)
      )
        return false;
    }
    return true;
  });
}

export function useArticles(filters: Partial<FilterState> = {}) {
  return useQuery({
    queryKey: ["articles", filters.category, filters.country],
    queryFn: () => fetchArticles(filters),
    select: (articles) => applyClientFilters(articles, filters),
    staleTime: 60_000,
  });
}

async function fetchArticleById(id: string): Promise<Article | null> {
  const snap = await getDoc(doc(db, "articles", id));
  if (!snap.exists()) return null;
  const parsed = ArticleSchema.safeParse(snap.data());
  return parsed.success ? parsed.data : null;
}

export function useArticle(id: string) {
  return useQuery({
    queryKey: ["article", id],
    queryFn: () => fetchArticleById(id),
    enabled: id.length > 0,
    staleTime: 60_000,
  });
}
