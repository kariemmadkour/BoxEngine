"use client";

import { useQuery } from "@tanstack/react-query";

export interface SecretsStatus {
  status: Record<string, boolean>;
}

export interface BuildInfo {
  commit: string;
  branch: string;
  nextVersion: string;
  nodeVersion: string;
  env: string;
  region: string;
}

export function useSecretsStatus() {
  return useQuery({
    queryKey: ["admin-secrets-status"],
    queryFn: async (): Promise<SecretsStatus> => {
      const res = await fetch("/api/admin/secrets-status");
      if (!res.ok) throw new Error("Failed to load secrets status");
      return res.json();
    },
    staleTime: 60_000,
  });
}

export function useBuildInfo() {
  return useQuery({
    queryKey: ["admin-build-info"],
    queryFn: async (): Promise<BuildInfo> => {
      const res = await fetch("/api/admin/build-info");
      if (!res.ok) throw new Error("Failed to load build info");
      return res.json();
    },
    staleTime: 60_000,
  });
}
