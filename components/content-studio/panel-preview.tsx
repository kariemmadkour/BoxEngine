"use client";

import { Zap } from "lucide-react";

import { useImageUrl } from "@/lib/hooks/use-content-studio";
import type { GeneratedContentDraft, PanelTarget } from "@/lib/schemas/content-studio";
import { formatDigitsForLocale } from "@/lib/utils/arabic-digits";

interface PanelPreviewProps {
  draft: GeneratedContentDraft;
  target: PanelTarget;
}

/** Renders the draft against a specific destination's own template — this
 * is the point of the Publish Center's per-target preview: the same
 * article looks different depending on where it's going, and the editor
 * should see that before confirming, not assume one layout everywhere. */
function PanelPreview({ draft, target }: PanelPreviewProps) {
  const selectedVersion =
    draft.selected_image_index !== null ? draft.image_versions[draft.selected_image_index] : null;
  const imageUrl = useImageUrl(selectedVersion?.storage_path ?? null);
  const isArabic = draft.target_language.toLowerCase().startsWith("ar");
  const display = (text: string | undefined) => (text ? formatDigitsForLocale(text, draft.target_language.toLowerCase()) : "");

  if (target.panel_id === "breaking-feed") {
    // Compact alert-style card — headline + summary only, no image.
    return (
      <div dir={isArabic ? "rtl" : "ltr"} className="rounded-control border-danger/30 bg-danger/5 flex items-start gap-2 border p-3">
        <Zap className="text-danger mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-text-primary text-sm font-semibold">{display(draft.headline)}</p>
          <p className="text-text-secondary text-xs">{display(draft.summary)}</p>
        </div>
      </div>
    );
  }

  if (draft.content_type === "facebook") {
    // Social-post style: square-ish image, short caption below.
    return (
      <div dir={isArabic ? "rtl" : "ltr"} className="rounded-panel border-border max-w-sm border p-3">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- Firebase Storage download URL
          <img src={imageUrl} alt="" className="aspect-square w-full rounded-control object-cover" />
        )}
        <p className="text-text-primary mt-2 text-sm">{display(draft.post_text)}</p>
      </div>
    );
  }

  // Default full-article panel style (mirrors components/article/article-hero.tsx).
  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className="rounded-panel border-border flex flex-col gap-3 overflow-hidden border p-6"
    >
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- Firebase Storage download URL
        <img src={imageUrl} alt="" className="aspect-video w-full rounded-control object-cover" />
      )}
      <h2 className="text-text-primary text-2xl font-semibold tracking-tight">{display(draft.headline)}</h2>
      {draft.subtitle && <p className="text-text-secondary">{display(draft.subtitle)}</p>}
      {draft.full_article && (
        <p className="text-text-primary line-clamp-4 text-sm leading-relaxed">{display(draft.full_article)}</p>
      )}
    </div>
  );
}

export { PanelPreview };
