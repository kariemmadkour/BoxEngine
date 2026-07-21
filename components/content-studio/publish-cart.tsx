"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PublishCenter } from "@/components/content-studio/publish-center";
import { useCartDrafts, useImageUrl } from "@/lib/hooks/use-content-studio";
import type { GeneratedContentDraft } from "@/lib/schemas/content-studio";

function CartRow({ draft, onPublish }: { draft: GeneratedContentDraft; onPublish: () => void }) {
  const selectedVersion = draft.selected_image_index !== null ? draft.image_versions[draft.selected_image_index] : null;
  const thumbUrl = useImageUrl(selectedVersion?.storage_path ?? null);

  return (
    <div className="rounded-panel border-border flex items-center gap-3 border p-3">
      <div className="bg-surface-hover size-14 shrink-0 overflow-hidden rounded-control">
        {thumbUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- Firebase Storage download URL
          <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-primary text-sm font-medium">{draft.headline ?? draft.post_text ?? "Untitled draft"}</p>
        <p className="text-text-secondary text-xs">
          {draft.content_type === "facebook" ? "Facebook" : "HTML (Panel fit)"} · {draft.target_language}
        </p>
      </div>
      <Button size="sm" onClick={onPublish}>
        Publish
      </Button>
    </div>
  );
}

/** Publishing Cart — every draft with status "cart", from any number of
 * Content Studio sessions. Selecting "Publish" opens the Publish Center
 * for that one draft. */
function PublishCart() {
  const { drafts, isLoading } = useCartDrafts();
  const [publishingDraftId, setPublishingDraftId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3">
      {isLoading && (
        <>
          <Skeleton className="h-16 w-full rounded-panel" />
          <Skeleton className="h-16 w-full rounded-panel" />
        </>
      )}
      {!isLoading && drafts.length === 0 && (
        <p className="text-text-secondary text-sm">Nothing in the cart yet — add a draft from Content Studio.</p>
      )}
      {drafts.map((draft) => (
        <CartRow key={draft.id} draft={draft} onPublish={() => setPublishingDraftId(draft.id)} />
      ))}

      <PublishCenter draftId={publishingDraftId} onOpenChange={(open) => !open && setPublishingDraftId(null)} />
    </div>
  );
}

export { PublishCart };
