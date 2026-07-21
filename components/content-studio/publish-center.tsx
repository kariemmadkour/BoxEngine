"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { PanelPreview } from "@/components/content-studio/panel-preview";
import {
  useContentPanels,
  useDraft,
  usePublishDraft,
  useRollbackDraft,
} from "@/lib/hooks/use-content-studio";
import type { PanelTarget, PublishAction } from "@/lib/schemas/content-studio";

interface PublishCenterProps {
  draftId: string | null;
  onOpenChange: (open: boolean) => void;
}

function targetKey(t: PanelTarget) {
  return `${t.site_id}::${t.page_id}::${t.panel_id}`;
}

/** From the cart: pick one or more target website/page/panels, preview the
 * draft rendered against each destination's own template, then confirm.
 * A single confirm can publish to every selected target at once — one
 * publish_targets array, one Cloud Function call (see
 * pipeline/content/drafts.py::publish). */
function PublishCenter({ draftId, onOpenChange }: PublishCenterProps) {
  const toast = useToast();
  const { draft } = useDraft(draftId);
  const { data: panels } = useContentPanels();
  const publishDraft = usePublishDraft();
  const rollbackDraft = useRollbackDraft();

  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [action, setAction] = useState<PublishAction>("publish_immediately");
  const [scheduledAt, setScheduledAt] = useState("");

  const selectedTargets: PanelTarget[] = useMemo(() => {
    if (!panels) return [];
    return panels.filter((p) => selectedKeys.has(targetKey(p))).map(({ site_id, page_id, panel_id }) => ({ site_id, page_id, panel_id }));
  }, [panels, selectedKeys]);

  function toggleTarget(key: string) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleConfirm() {
    if (!draftId) return;
    if (selectedTargets.length === 0) {
      toast.add({ title: "Select at least one destination", type: "warning" });
      return;
    }
    if (action === "schedule" && !scheduledAt) {
      toast.add({ title: "Pick a date/time to schedule", type: "warning" });
      return;
    }

    publishDraft.mutate(
      {
        draft_id: draftId,
        publish_targets: selectedTargets,
        action,
        scheduled_at: action === "schedule" ? new Date(scheduledAt).toISOString() : undefined,
      },
      {
        onSuccess: (result) => {
          toast.add({
            title: result.status === "scheduled" ? "Scheduled" : "Published",
            description: `${selectedTargets.length} destination(s).`,
            type: "success",
          });
          onOpenChange(false);
        },
        onError: (err) => toast.add({ title: "Publish failed", description: String(err), type: "error" }),
      },
    );
  }

  function handleRollback(historyIndex: number) {
    if (!draftId) return;
    rollbackDraft.mutate(
      { draft_id: draftId, history_index: historyIndex },
      {
        onSuccess: () => toast.add({ title: "Rolled back", type: "success" }),
        onError: (err) => toast.add({ title: "Rollback failed", description: String(err), type: "error" }),
      },
    );
  }

  if (!draft) return null;

  return (
    <Dialog open={!!draftId} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Publish Center</DialogTitle>
          <DialogDescription>{draft.headline ?? draft.post_text ?? "Untitled draft"}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-text-secondary text-xs">Destinations</p>
            <div className="flex flex-wrap gap-2">
              {(panels ?? []).map((p) => {
                const key = targetKey(p);
                const selected = selectedKeys.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTarget(key)}
                    className={`rounded-control border-border border px-3 py-1.5 text-xs transition-colors ${
                      selected ? "bg-surface-hover border-text-primary" : "hover:bg-surface-hover"
                    }`}
                  >
                    {p.site_name} / {p.page_name} / {p.panel_name}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedTargets.length > 0 && (
            <Tabs defaultValue={targetKey(selectedTargets[0])}>
              <TabsList>
                {selectedTargets.map((t) => (
                  <TabsTab key={targetKey(t)} value={targetKey(t)}>
                    {t.panel_id}
                  </TabsTab>
                ))}
              </TabsList>
              {selectedTargets.map((t) => (
                <TabsPanel key={targetKey(t)} value={targetKey(t)}>
                  <PanelPreview draft={draft} target={t} />
                </TabsPanel>
              ))}
            </Tabs>
          )}

          <div className="flex flex-col gap-1.5">
            <p className="text-text-secondary text-xs">Action</p>
            <div className="flex flex-wrap gap-2">
              {(["publish_immediately", "schedule", "update_existing"] as PublishAction[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAction(a)}
                  disabled={a === "update_existing" && draft.status !== "published"}
                  className={`rounded-control border-border border px-3 py-1.5 text-xs transition-colors disabled:opacity-40 ${
                    action === a ? "bg-surface-hover border-text-primary" : "hover:bg-surface-hover"
                  }`}
                >
                  {a === "publish_immediately" ? "Publish Immediately" : a === "schedule" ? "Schedule" : "Update Existing"}
                </button>
              ))}
            </div>
            {action === "schedule" && (
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="rounded-control border-border bg-surface-solid w-fit border p-2 text-sm"
              />
            )}
          </div>

          {draft.publish_history && draft.publish_history.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="text-text-secondary text-xs">Rollback to a prior published version</p>
              <div className="flex flex-wrap gap-2">
                {draft.publish_history.map((h, i) => (
                  <Button key={i} size="sm" variant="secondary" onClick={() => handleRollback(i)} loading={rollbackDraft.isPending}>
                    {(h.snapshot.headline as string | undefined) ?? `Version ${i + 1}`}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <Button onClick={handleConfirm} loading={publishDraft.isPending} className="w-fit self-end">
            Confirm
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { PublishCenter };
