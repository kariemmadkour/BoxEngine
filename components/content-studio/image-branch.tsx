"use client";

import { RefreshCw, Check, Pencil } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useImageUrl, useSelectImage } from "@/lib/hooks/use-content-studio";
import type { GeneratedContentDraft } from "@/lib/schemas/content-studio";

interface ImageBranchProps {
  draftId: string;
  draft: GeneratedContentDraft;
  onRegenerate: (sceneDescription?: string) => void;
  isRegenerating: boolean;
  lastSceneDescription: string;
}

function ImageThumbnail({ storagePath, selected, onClick }: { storagePath: string; selected: boolean; onClick: () => void }) {
  const url = useImageUrl(storagePath);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-control aspect-video w-20 shrink-0 overflow-hidden border-2 transition-colors ${
        selected ? "border-text-primary" : "border-border hover:border-text-secondary"
      }`}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Firebase Storage download URL, not an optimizable local asset
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        <Skeleton className="h-full w-full rounded-none" />
      )}
    </button>
  );
}

/** The image branch — renders independently of the text branch's status
 * (see ContentStudioPanel: both fire concurrently and each reflects its
 * own text_status/image_status). "Use this photo" / "Regenerate" appear
 * side by side the moment a photo exists, per spec. */
function ImageBranch({ draftId, draft, onRegenerate, isRegenerating, lastSceneDescription }: ImageBranchProps) {
  const toast = useToast();
  const selectImage = useSelectImage();
  const [editingScene, setEditingScene] = useState(false);
  const [sceneDraft, setSceneDraft] = useState(lastSceneDescription);

  const versions = draft.image_versions ?? [];
  const selectedIndex = draft.selected_image_index;
  const selectedVersion = selectedIndex !== null ? versions[selectedIndex] : null;
  const selectedUrl = useImageUrl(selectedVersion?.storage_path ?? null);

  function handleUsePhoto(index: number) {
    selectImage.mutate(
      { draft_id: draftId, index },
      { onError: (err) => toast.add({ title: "Couldn't select photo", description: String(err), type: "error" }) },
    );
  }

  function handleQuickRegenerate() {
    onRegenerate(lastSceneDescription);
  }

  function handleRegenerateWithEdit() {
    onRegenerate(sceneDraft);
    setEditingScene(false);
  }

  if (draft.image_status === "pending" || isRegenerating) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-text-secondary text-sm">Generating image…</p>
        <Skeleton className="aspect-video w-full rounded-panel" />
      </div>
    );
  }

  if (draft.image_status === "error" && versions.length === 0) {
    return (
      <div className="rounded-control border-border bg-surface-hover flex items-center justify-between border p-3 text-sm">
        <span className="text-text-secondary">Image generation failed.</span>
        <Button size="sm" variant="secondary" onClick={handleQuickRegenerate}>
          Retry
        </Button>
      </div>
    );
  }

  if (!selectedVersion) return null;

  return (
    <div className="flex flex-col gap-3">
      <figure className="flex flex-col gap-1.5">
        {selectedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Firebase Storage download URL
          <img src={selectedUrl} alt="" className="aspect-video w-full rounded-panel object-cover" />
        ) : (
          <Skeleton className="aspect-video w-full rounded-panel" />
        )}
        <figcaption className="text-text-secondary text-xs">AI-generated editorial photo</figcaption>
      </figure>

      {versions.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {versions.map((v, i) => (
            <ImageThumbnail key={v.storage_path} storagePath={v.storage_path} selected={i === selectedIndex} onClick={() => handleUsePhoto(i)} />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" className="gap-1.5" disabled>
          <Check className="size-3.5" aria-hidden="true" />
          Using this photo
        </Button>
        <Button size="sm" variant="secondary" className="gap-1.5" onClick={handleQuickRegenerate} loading={isRegenerating}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Regenerate
        </Button>
        <Button size="sm" variant="ghost" className="gap-1.5" onClick={() => setEditingScene((v) => !v)}>
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit scene
        </Button>
      </div>

      {editingScene && (
        <div className="flex flex-col gap-2">
          <textarea
            value={sceneDraft}
            onChange={(e) => setSceneDraft(e.target.value)}
            rows={3}
            className="rounded-control border-border bg-surface-solid w-full resize-none border p-2 text-sm"
            placeholder="Describe the scene the photo should depict…"
          />
          <Button size="sm" onClick={handleRegenerateWithEdit} loading={isRegenerating} className="w-fit">
            Regenerate with this description
          </Button>
        </div>
      )}
    </div>
  );
}

export { ImageBranch };
