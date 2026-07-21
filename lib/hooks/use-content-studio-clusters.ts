"use client";

import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";

import { db } from "@/lib/firebase/client";

export interface ClusterSummary {
  id: string;
  canonical_title: string;
  article_count: number;
  final_score?: number;
  summary?: string;
  countries?: string[];
  is_trending?: boolean;
}

/** Top clusters by final_score — the Content Studio's cluster picker.
 * Reads clusters directly (same public-read rule the rest of the app
 * already uses for this collection), not through news-pipeline's /search
 * HTTP endpoint, since a direct Firestore listener gives the picker live
 * updates for free and avoids a second auth/CORS path for a plain read. */
export function useTopClusters(count: number = 20): { clusters: ClusterSummary[]; isLoading: boolean } {
  const [clusters, setClusters] = useState<ClusterSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "clusters"), orderBy("final_score", "desc"), limit(count));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setClusters(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ClusterSummary));
        setIsLoading(false);
      },
      () => setIsLoading(false),
    );
    return unsubscribe;
  }, [count]);

  return { clusters, isLoading };
}
