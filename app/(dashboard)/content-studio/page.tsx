"use client";

import { Sparkles, ShoppingCart } from "lucide-react";
import { useState } from "react";

import { AdminGate } from "@/components/admin/admin-gate";
import { ContentStudioPanel } from "@/components/content-studio/content-studio-panel";
import { ContentTypePicker, type ContentTypeSelection } from "@/components/content-studio/content-type-picker";
import { PublishCart } from "@/components/content-studio/publish-cart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useCreateDraft } from "@/lib/hooks/use-content-studio";
import { useTopClusters, type ClusterSummary } from "@/lib/hooks/use-content-studio-clusters";

function ClusterRow({ cluster, selected, onToggle }: { cluster: ClusterSummary; selected: boolean; onToggle: () => void }) {
  return (
    <label className="rounded-panel border-border hover:bg-surface-hover flex cursor-pointer items-start gap-3 border p-3">
      <input type="checkbox" checked={selected} onChange={onToggle} className="accent-text-primary mt-1 size-4" />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-text-primary text-sm font-medium">{cluster.canonical_title}</p>
        {cluster.summary && <p className="text-text-secondary line-clamp-2 text-xs">{cluster.summary}</p>}
        <p className="text-text-secondary text-xs">
          {cluster.article_count} articles
          {cluster.is_trending ? " · Trending" : ""}
        </p>
      </div>
    </label>
  );
}

function ContentStudioContent() {
  const toast = useToast();
  const { clusters, isLoading } = useTopClusters();
  const createDraft = useCreateDraft();

  const [selectedClusterIds, setSelectedClusterIds] = useState<Set<string>>(new Set());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [, setPendingDraftIds] = useState<string[]>([]);

  function toggleCluster(id: string) {
    setSelectedClusterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleConfirmSelection(selection: ContentTypeSelection) {
    setPickerOpen(false);
    const clusterIds = Array.from(selectedClusterIds);
    const createdIds: string[] = [];

    for (const clusterId of clusterIds) {
      for (const language of selection.targetLanguages) {
        try {
          const { draft_id } = await createDraft.mutateAsync({
            cluster_id: clusterId,
            target_language: language === "ar" ? "Arabic" : "English",
            content_type: selection.contentType,
            style: selection.style,
            panel_target: selection.panelTarget ?? undefined,
          });
          createdIds.push(draft_id);
        } catch (err) {
          toast.add({ title: "Couldn't create draft", description: String(err), type: "error" });
        }
      }
    }

    setSelectedClusterIds(new Set());
    setPendingDraftIds(createdIds);
    if (createdIds.length > 0) setActiveDraftId(createdIds[0]);
  }

  function handlePanelClose(open: boolean) {
    if (open) return;
    setActiveDraftId(null);
    // Step through any remaining drafts from a multi-cluster/multi-language
    // batch one at a time, rather than opening several Sheets at once.
    setPendingDraftIds((prev) => {
      const [, ...rest] = prev;
      if (rest.length > 0) setActiveDraftId(rest[0]);
      return rest;
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Sparkles className="text-text-primary size-5" aria-hidden="true" />
        <h1 className="text-text-primary text-xl font-semibold">Content Studio</h1>
      </div>

      <Tabs defaultValue="clusters">
        <TabsList>
          <TabsTab value="clusters">Clusters</TabsTab>
          <TabsTab value="cart">
            <ShoppingCart className="mr-1.5 inline size-3.5" aria-hidden="true" />
            Publishing Cart
          </TabsTab>
        </TabsList>

        <TabsPanel value="clusters">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-text-secondary text-sm">Top clusters by relevance score</p>
              <Button disabled={selectedClusterIds.size === 0} onClick={() => setPickerOpen(true)} className="gap-1.5">
                <Sparkles className="size-4" aria-hidden="true" />
                Create Content ({selectedClusterIds.size})
              </Button>
            </div>

            {isLoading && (
              <>
                <Skeleton className="h-16 w-full rounded-panel" />
                <Skeleton className="h-16 w-full rounded-panel" />
                <Skeleton className="h-16 w-full rounded-panel" />
              </>
            )}
            {!isLoading && clusters.length === 0 && (
              <p className="text-text-secondary text-sm">No scored clusters yet — the ranking pass runs every 15 minutes.</p>
            )}
            {clusters.map((cluster) => (
              <ClusterRow
                key={cluster.id}
                cluster={cluster}
                selected={selectedClusterIds.has(cluster.id)}
                onToggle={() => toggleCluster(cluster.id)}
              />
            ))}
          </div>
        </TabsPanel>

        <TabsPanel value="cart">
          <PublishCart />
        </TabsPanel>
      </Tabs>

      <ContentTypePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onConfirm={handleConfirmSelection}
        clusterCount={selectedClusterIds.size}
      />
      <ContentStudioPanel draftId={activeDraftId} onOpenChange={handlePanelClose} />
    </div>
  );
}

export default function ContentStudioPage() {
  return (
    <AdminGate>
      <ContentStudioContent />
    </AdminGate>
  );
}
