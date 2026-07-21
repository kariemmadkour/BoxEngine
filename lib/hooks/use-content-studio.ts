"use client";

import { collection, doc, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { getDownloadURL, ref } from "firebase/storage";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { auth, db, storage } from "@/lib/firebase/client";
import type {
  CreateDraftRequest,
  FactCheckEntry,
  GeneratedContentDraft,
  PanelDefinition,
  PanelTarget,
  PublishAction,
} from "@/lib/schemas/content-studio";

// news-pipeline's Cloud Functions HTTP base. Point this at the Functions
// emulator (http://localhost:5001/boxnewsbooster/us-central1) for local
// dev, or the deployed region/project once known — see news-pipeline's
// README for the exact deployed URL after `firebase deploy --only functions`.
const API_BASE =
  process.env.NEXT_PUBLIC_NEWS_PIPELINE_API_BASE ??
  "https://us-central1-boxnewsbooster.cloudfunctions.net";

async function callFunction<T>(name: string, body?: unknown, method: "GET" | "POST" = "POST"): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  const url = new URL(`${API_BASE}/${name}`);
  if (method === "GET" && body && typeof body === "object") {
    for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
  });
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody.error ?? `${name} failed (${res.status})`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// live draft subscription — this is what makes the text and image branches
// stream into the page independently: each branch's Cloud Function writes
// its own fields when done, and every subscriber re-renders on each write,
// not on some combined "both done" signal.
// ---------------------------------------------------------------------------

export function useDraft(draftId: string | null): { draft: GeneratedContentDraft | null; isLoading: boolean } {
  const [draft, setDraft] = useState<GeneratedContentDraft | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!draftId) {
      setDraft(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const unsubscribe = onSnapshot(
      doc(db, "generated_content", draftId),
      (snapshot) => {
        setDraft(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as GeneratedContentDraft) : null);
        setIsLoading(false);
      },
      () => setIsLoading(false),
    );
    return unsubscribe;
  }, [draftId]);

  return { draft, isLoading };
}

/** Live-updating list of Publishing Cart drafts (status === "cart"). */
export function useCartDrafts(): { drafts: GeneratedContentDraft[]; isLoading: boolean } {
  const [drafts, setDrafts] = useState<GeneratedContentDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "generated_content"), where("status", "==", "cart"), orderBy("updated_at", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setDrafts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as GeneratedContentDraft));
        setIsLoading(false);
      },
      () => setIsLoading(false),
    );
    return unsubscribe;
  }, []);

  return { drafts, isLoading };
}

/** Resolves an image_versions[].storage_path to a fetchable URL. Cheap to
 * call per-thumbnail — Firebase Storage SDK caches internally. */
export function useImageUrl(storagePath: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!storagePath) {
      setUrl(null);
      return;
    }
    let cancelled = false;
    getDownloadURL(ref(storage, storagePath))
      .then((resolved) => {
        if (!cancelled) setUrl(resolved);
      })
      .catch(() => {
        if (!cancelled) setUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [storagePath]);

  return url;
}

// ---------------------------------------------------------------------------
// mutations — each is independently callable; the content-studio page
// fires generateText/generateImage concurrently (Promise.all-style, never
// awaiting one before starting the other), and both write to Firestore
// independently, which is what useDraft() above then reflects.
// ---------------------------------------------------------------------------

export function useContentPanels() {
  return useQuery({
    queryKey: ["content-studio", "panels"],
    queryFn: () => callFunction<PanelDefinition[]>("list_content_panels", undefined, "GET"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateDraft() {
  return useMutation({
    mutationFn: (input: CreateDraftRequest) => callFunction<{ draft_id: string }>("create_draft", input),
  });
}

export function useGenerateText() {
  return useMutation({
    mutationFn: (input: { draft_id: string }) => callFunction<Record<string, unknown>>("generate_text", input),
  });
}

export function useGenerateImage() {
  return useMutation({
    mutationFn: (input: {
      draft_id: string;
      // Optional — omit on first generation to let the backend auto-derive
      // one from the cluster's facts/entities (see
      // pipeline/content/scene_description.py). Pass it explicitly to
      // regenerate with the same or an edited description.
      scene_description?: string;
      style_tone?: string;
      aspect_ratio?: string;
    }) => callFunction<{
      storage_path: string;
      from_cache: boolean;
      is_placeholder: boolean;
      index: number;
      scene_description: string;
    }>("generate_image", input),
  });
}

export function useSelectImage() {
  return useMutation({
    mutationFn: (input: { draft_id: string; index: number }) => callFunction<{ ok: true }>("select_image", input),
  });
}

export function useRewriteText() {
  return useMutation({
    mutationFn: (input: { text: string; style: string }) =>
      callFunction<{ rewritten_text: string }>("rewrite_text", input),
  });
}

export function useFactCheckDraft() {
  return useMutation({
    mutationFn: (input: { draft_id: string }) => callFunction<{ results: FactCheckEntry[] }>("fact_check_draft", input),
  });
}

export function useSaveDraft() {
  return useMutation({
    mutationFn: (input: { draft_id: string; updates: Record<string, unknown> }) =>
      callFunction<{ ok: true }>("save_draft", input),
  });
}

export function useAddToCart() {
  return useMutation({
    mutationFn: (input: { draft_id: string }) => callFunction<{ ok: true }>("add_to_cart", input),
  });
}

export function usePublishDraft() {
  return useMutation({
    mutationFn: (input: {
      draft_id: string;
      publish_targets: PanelTarget[];
      action: PublishAction;
      scheduled_at?: string;
    }) => callFunction<{ status: string }>("publish_draft", input),
  });
}

export function useRollbackDraft() {
  return useMutation({
    mutationFn: (input: { draft_id: string; history_index: number }) =>
      callFunction<{ status: string; restored_from_history_index: number }>("rollback_draft", input),
  });
}
