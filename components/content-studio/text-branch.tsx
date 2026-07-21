"use client";

import { CheckCircle2, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useFactCheckDraft, useRewriteText, useSaveDraft } from "@/lib/hooks/use-content-studio";
import type { GeneratedContentDraft } from "@/lib/schemas/content-studio";
import { formatDigitsForLocale } from "@/lib/utils/arabic-digits";

interface TextBranchProps {
  draftId: string;
  draft: GeneratedContentDraft;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

const REWRITE_STYLES = [
  { value: "Professional News", label: "Professional News" },
  { value: "Casual/Conversational", label: "Casual" },
  { value: "Business", label: "Business" },
  { value: "Technology", label: "Technology" },
];

/** Renders the article/post fields that exist for this draft's
 * content_type, applying Indic-Arabic digit conversion at render time only
 * (never stored, never asked of the model — see arabic-digits.ts) when
 * target_language is Arabic. Independent of the image branch's status. */
function TextBranch({ draftId, draft, onRegenerate, isRegenerating }: TextBranchProps) {
  const toast = useToast();
  const saveDraft = useSaveDraft();
  const rewriteText = useRewriteText();
  const factCheck = useFactCheckDraft();
  const [rewriteStyle, setRewriteStyle] = useState("Casual/Conversational");

  const isArabic = draft.target_language.toLowerCase().startsWith("ar");
  const display = (text: string | undefined) => (text ? formatDigitsForLocale(text, draft.target_language.toLowerCase()) : "");

  function handleRewrite(field: "full_article" | "post_text") {
    const original = draft[field];
    if (!original) return;
    rewriteText.mutate(
      { text: original, style: rewriteStyle },
      {
        onSuccess: (result) => {
          saveDraft.mutate(
            { draft_id: draftId, updates: { [field]: result.rewritten_text } },
            {
              onSuccess: () => toast.add({ title: "Rewritten", description: `Tone changed to ${rewriteStyle}.`, type: "success" }),
            },
          );
        },
        onError: (err) => toast.add({ title: "Rewrite failed", description: String(err), type: "error" }),
      },
    );
  }

  function handleFactCheck() {
    factCheck.mutate(
      { draft_id: draftId },
      { onError: (err) => toast.add({ title: "Fact-check failed", description: String(err), type: "error" }) },
    );
  }

  if (draft.text_status === "pending" || isRegenerating) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-text-secondary text-sm">Writing…</p>
        <Skeleton className="h-8 w-3/4 rounded" />
        <Skeleton className="h-4 w-1/2 rounded" />
        <Skeleton className="h-32 rounded" />
      </div>
    );
  }

  if (draft.text_status === "error") {
    return (
      <div className="rounded-control border-border bg-surface-hover flex items-center justify-between border p-3 text-sm">
        <span className="text-text-secondary">Text generation failed.</span>
        <Button size="sm" variant="secondary" onClick={onRegenerate}>
          Retry
        </Button>
      </div>
    );
  }

  const bodyField = draft.content_type === "facebook" ? "post_text" : "full_article";
  const bodyText = draft[bodyField];

  return (
    <div dir={isArabic ? "rtl" : "ltr"} className="flex flex-col gap-4">
      {draft.headline && (
        <h1 className="text-text-primary text-3xl font-semibold tracking-tight sm:text-4xl">{display(draft.headline)}</h1>
      )}
      {draft.subtitle && <p className="text-text-secondary text-lg">{display(draft.subtitle)}</p>}
      {draft.summary && <p className="text-text-primary text-sm font-medium">{display(draft.summary)}</p>}
      {bodyText && <p className="text-text-primary whitespace-pre-line text-base leading-relaxed">{display(bodyText)}</p>}
      {draft.tags && draft.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {draft.tags.map((tag) => (
            <span key={tag} className="bg-surface-hover text-text-secondary rounded-full px-2.5 py-1 text-xs">
              {display(tag)}
            </span>
          ))}
        </div>
      )}

      <div className="border-border flex flex-wrap items-center gap-2 border-t pt-3">
        <Button size="sm" variant="secondary" className="gap-1.5" onClick={onRegenerate} loading={isRegenerating}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Regenerate text
        </Button>
        <div className="flex items-center gap-1.5">
          <Select options={REWRITE_STYLES} value={rewriteStyle} onValueChange={setRewriteStyle} className="w-44" />
          <Button size="sm" variant="ghost" onClick={() => handleRewrite(bodyField)} loading={rewriteText.isPending}>
            Rewrite tone
          </Button>
        </div>
        <Button size="sm" variant="ghost" className="gap-1.5" onClick={handleFactCheck} loading={factCheck.isPending}>
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Fact-check
        </Button>
      </div>

      {draft.fact_check && (
        <div className="rounded-control border-border flex flex-col gap-1.5 border p-3 text-sm">
          <p className="text-text-secondary text-xs font-medium">Fact-check results</p>
          {draft.fact_check.results.map((r, i) => (
            <div key={i} className="flex items-start gap-1.5">
              {r.supported ? (
                <CheckCircle2 className="text-success mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="text-danger mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {r.claim}
                {r.note ? <span className="text-text-secondary"> — {r.note}</span> : null}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { TextBranch };
