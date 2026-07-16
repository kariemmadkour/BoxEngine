"use client";

import { collection, getCountFromServer } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";

import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/hooks/use-auth";

const COLLECTIONS = ["articles", "sources", "clusters", "runs"] as const;

export function useAdminFirestoreStats() {
  const { isAdmin } = useAuth();
  return useQuery({
    queryKey: ["admin-firestore-stats"],
    queryFn: async () => {
      const entries = await Promise.all(
        COLLECTIONS.map(async (name) => {
          const snap = await getCountFromServer(collection(db, name));
          return [name, snap.data().count] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<(typeof COLLECTIONS)[number], number>;
    },
    enabled: isAdmin,
    staleTime: 60_000,
  });
}
