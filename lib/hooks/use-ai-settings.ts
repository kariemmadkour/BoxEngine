"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/lib/hooks/use-auth";
import type { AiSettingsInput } from "@/lib/schemas/ai-settings";

export interface AiSettingsResponse extends AiSettingsInput {
  updatedAt: string;
  updatedBy?: string | null;
  claudeEnabledEnv: boolean;
  anthropicKeyConfigured: boolean;
}

export function useAiSettings() {
  const { isAdmin } = useAuth();
  return useQuery({
    queryKey: ["admin-ai-settings"],
    queryFn: async (): Promise<AiSettingsResponse> => {
      const res = await fetch("/api/admin/ai-settings");
      if (!res.ok) throw new Error("Failed to load AI settings");
      return res.json();
    },
    enabled: isAdmin,
    staleTime: 15_000,
  });
}

export function useUpdateAiSettings() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (next: AiSettingsInput) => {
      if (!user) throw new Error("Not signed in");
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/ai-settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(next),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to update AI settings");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-ai-settings"] });
    },
  });
}
