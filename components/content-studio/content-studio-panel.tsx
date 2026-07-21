"use client";

import { ShoppingCart, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { ImageBranch } from "@/components/content-studio/image-branch";
import { TextBranch } from "@/components/content-studio/text-branch";
import {
  useAddToCart,
  useDraft,
  useGenerateImage,
  useGenerateText,
  useSaveDraft,
} from "@/lib/hooks/use-content-studio";

interface ContentStudioPanelProps {
  draftId: string | null;
  onOpenChange: (open: boolean) => void;
}

/** Orchestrates one draft: fires the text and image branches CONCURRENTLY
 * on open (neither awaits the other — see the two independent
 * generateText/generateImage mutations below), then lets useDraft()'s
 * Firestore onSnapshot subscription drive each branch's own rendering as
 * its Cloud Function call finishes. This is what makes "Clicking Create
 * Content produces text and image independently, neither blocking the
 * other's display" true in practice, not just in intent. */
function ContentStudioPanel({ draftId, onOpenChange }: ContentStudioPanelProps) {
  const toast = useToast();
  const { draft } = useDraft(draftId);

  const generateText = useGenerateText();
  const generateImage = useGenerateImage();
  const saveDraft = useSaveDraft();
  const addToCart = useAddToCart();

  const [lastSceneDescription, setLastSceneDescription] = useState("");
  const kickedOffRef = useRef<string | null>(null);

  useEffect(() => {
    if (!draft || !draftId || kickedOffRef.current === draftId) return;
    kickedOffRef.current = draftId;

    if (draft.text_status === "pending") {
      generateText.mutate({ draft_id: draftId });
    }
    if (draft.image_status === "pending") {
      generateImage.mutate(
        { draft_id: draftId },
        { onSuccess: (result) => setLastSceneDescription((result as { scene_description?: string }).scene_description ?? "") },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.id, draftId]);

  function handleRegenerateText() {
    if (!draftId) return;
    generateText.mutate({ draft_id: draftId });
  }

  function handleRegenerateImage(sceneDescription?: string) {
    if (!draftId) return;
    generateImage.mutate(
      { draft_id: draftId, scene_description: sceneDescription },
      {
        onSuccess: (result) => {
          const used = (result as { scene_description?: string }).scene_description ?? sceneDescription;
          if (used) setLastSceneDescription(used);
        },
      },
    );
  }

  function handleSave() {
    if (!draftId) return;
    saveDraft.mutate(
      { draft_id: draftId, updates: {} },
      {
        onSuccess: () => toast.add({ title: "Draft saved", type: "success" }),
        onError: (err) => toast.add({ title: "Save failed", description: String(err), type: "error" }),
      },
    );
  }

  function handleAddToCart() {
    if (!draftId) return;
    addToCart.mutate(
      { draft_id: draftId },
      {
        onSuccess: () => {
          toast.add({ title: "Added to Publishing Cart", type: "success" });
          onOpenChange(false);
        },
        onError: (err) => toast.add({ title: "Couldn't add to cart", description: String(err), type: "error" }),
      },
    );
  }

  return (
    <Sheet open={!!draftId} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full max-w-2xl flex-col gap-5 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Content Studio</SheetTitle>
          <SheetDescription>
            {draft ? `${draft.content_type === "facebook" ? "Facebook post" : "Article"} · ${draft.target_language}` : "Loading…"}
          </SheetDescription>
        </SheetHeader>

        {draft && (
          <>
            <section className="rounded-panel border-border border p-5">
              <ImageBranch
                draftId={draftId!}
                draft={draft}
                onRegenerate={handleRegenerateImage}
                isRegenerating={generateImage.isPending}
                lastSceneDescription={lastSceneDescription}
              />
            </section>

            <section className="rounded-panel border-border border p-5">
              <TextBranch
                draftId={draftId!}
                draft={draft}
                onRegenerate={handleRegenerateText}
                isRegenerating={generateText.isPending}
              />
            </section>

            <div className="border-border flex items-center gap-2 border-t pt-4">
              <Button variant="secondary" className="gap-1.5" onClick={handleSave} loading={saveDraft.isPending}>
                <Save className="size-4" aria-hidden="true" />
                Save Draft
              </Button>
              <Button className="gap-1.5" onClick={handleAddToCart} loading={addToCart.isPending}>
                <ShoppingCart className="size-4" aria-hidden="true" />
                Add to Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export { ContentStudioPanel };
