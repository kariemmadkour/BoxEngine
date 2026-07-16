"use client";

import { collection, getDocs, limit as fsLimit, orderBy, query } from "firebase/firestore";
import { useQuery } from "@tanstack/react-query";

import { db } from "@/lib/firebase/client";
import type { EngineRunLog } from "@/lib/engine/types";
import { useAuth } from "@/lib/hooks/use-auth";

async function fetchRunLogs(): Promise<EngineRunLog[]> {
  const q = query(collection(db, "runs"), orderBy("startedAt", "desc"), fsLimit(20));
  const snap = await getDocs(q);
  return snap.docs.map((doc) => doc.data() as EngineRunLog);
}

/** Firestore rules gate /runs reads on the admin custom claim, so this only
 * resolves once the signed-in user's ID token actually carries admin:true. */
export function useAdminLogs() {
  const { isAdmin } = useAuth();
  return useQuery({
    queryKey: ["admin-logs"],
    queryFn: fetchRunLogs,
    enabled: isAdmin,
    staleTime: 30_000,
  });
}
