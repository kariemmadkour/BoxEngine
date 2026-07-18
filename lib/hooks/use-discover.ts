"use client";

import { useMutation } from "@tanstack/react-query";

import { useAuth } from "@/lib/hooks/use-auth";
import type { DiscoverPanel, RankedStory, RewriteResponse } from "@/lib/schemas/discover";

export interface DiscoverFeedInput {
  mode: "country" | "keyword";
  countryCode: string;
  countryName: string;
  region?: string;
  keyword?: string;
}

export interface DiscoverProviderResult {
  providerId: string;
  providerLabel: string;
  ok: boolean;
  configured: boolean;
  articleCount: number;
  error?: string;
  tookMs: number;
}

export interface DiscoverFeedResponse {
  stories: RankedStory[];
  aiGenerated: boolean;
  cacheHit: boolean;
  providerResults: DiscoverProviderResult[];
  profileId: string;
}

async function postJson<T>(url: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error ?? `Request to ${url} failed`);
  }
  return res.json();
}

export function useDiscoverFeed() {
  return useMutation({
    mutationFn: (input: DiscoverFeedInput) =>
      postJson<DiscoverFeedResponse>("/api/discover/feed", input),
  });
}

export function useRewriteStory() {
  return useMutation({
    mutationFn: (story: RankedStory) =>
      postJson<RewriteResponse>("/api/discover/rewrite", { story }),
  });
}

export function usePublishStory() {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      story,
      rewrite,
      panel,
    }: {
      story: RankedStory;
      rewrite: RewriteResponse;
      panel?: DiscoverPanel;
    }) => {
      if (!user) throw new Error("Not signed in");
      const token = await user.getIdToken();
      return postJson("/api/discover/publish", { story, rewrite, panel }, token);
    },
  });
}
