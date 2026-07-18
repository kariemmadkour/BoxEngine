"use client";

import { Link2, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/lib/hooks/use-auth";
import { usePublishStory, useRewriteStory } from "@/lib/hooks/use-discover";
import { DISCOVER_PANELS, type DiscoverPanel, type RankedStory, type RewriteResponse } from "@/lib/schemas/discover";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

interface StoryDetailSheetProps {
  story: RankedStory | null;
  onOpenChange: (open: boolean) => void;
}

function StoryDetailSheet({ story, onOpenChange }: StoryDetailSheetProps) {
  const t = useTranslations("discover");
  const tPanels = useTranslations("discover.panels");
  const locale = useLocale();
  const toast = useToast();
  const { user, isAdmin } = useAuth();

  const [rewrite, setRewrite] = useState<RewriteResponse | null>(null);
  const [panel, setPanel] = useState<DiscoverPanel>("Box News");

  const rewriteMutation = useRewriteStory();
  const publishMutation = usePublishStory();

  useEffect(() => {
    setRewrite(null);
    if (story) setPanel(story.panel);
  }, [story]);

  if (!story) return null;

  const panelOptions = DISCOVER_PANELS.map((p) => ({ value: p, label: tPanels(p) }));

  async function handleRewrite() {
    if (!story) return;
    try {
      const result = await rewriteMutation.mutateAsync(story);
      setRewrite(result);
    } catch (err) {
      toast.add({
        title: t("rewriteFailedTitle"),
        description: err instanceof Error ? err.message : String(err),
        type: "error",
      });
    }
  }

  async function handlePublish() {
    if (!story || !rewrite) return;
    try {
      await publishMutation.mutateAsync({ story, rewrite, panel });
      toast.add({
        title: t("publishSuccessTitle"),
        description: t("publishSuccessDescription", { panel: tPanels(panel) }),
        type: "success",
      });
      onOpenChange(false);
    } catch (err) {
      toast.add({
        title: t("publishFailedTitle"),
        description: err instanceof Error ? err.message : String(err),
        type: "error",
      });
    }
  }

  return (
    <Sheet open={!!story} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-4 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{rewrite?.title ?? story.title}</SheetTitle>
          <SheetDescription>
            {story.source} · {relativeTime(story.published_at, locale)} ·{" "}
            {t("importance")} {formatNumber(story.importance_score, locale)}
          </SheetDescription>
        </SheetHeader>

        <p className="text-text-secondary text-sm">{rewrite?.body ?? story.summary}</p>

        <a
          href={story.url}
          target="_blank"
          rel="noreferrer"
          className="text-text-primary inline-flex w-fit items-center gap-1.5 text-sm underline-offset-4 hover:underline"
        >
          <Link2 className="size-3.5" aria-hidden="true" />
          {t("viewOriginal")}
        </a>

        <div className="border-border flex flex-col gap-3 border-t pt-4">
          {!rewrite ? (
            <Button onClick={handleRewrite} loading={rewriteMutation.isPending} className="gap-1.5">
              <Sparkles className="size-4" aria-hidden="true" />
              {t("rewriteButton")}
            </Button>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="discover-panel" className="text-text-secondary text-xs">
                  {t("panelLabel")}
                </label>
                <Select
                  options={panelOptions}
                  value={panel}
                  onValueChange={(v) => setPanel(v as DiscoverPanel)}
                />
              </div>

              {isAdmin ? (
                <Button onClick={handlePublish} loading={publishMutation.isPending}>
                  {t("publishButton")}
                </Button>
              ) : (
                <div className="rounded-control border-border bg-surface-hover flex flex-col gap-2 border p-3 text-sm">
                  <p className="text-text-secondary">{t("signInToPublish")}</p>
                  <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/login?next=/search" />}
                    className="w-fit"
                  >
                    {t("signIn")}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export { StoryDetailSheet };
