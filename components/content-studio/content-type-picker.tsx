"use client";

import { FileText, Megaphone } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useContentPanels } from "@/lib/hooks/use-content-studio";
import type { ContentType, PanelTarget } from "@/lib/schemas/content-studio";
import { cn } from "@/lib/utils";

export interface ContentTypeSelection {
  contentType: ContentType;
  targetLanguages: string[]; // ["en"], ["ar"], or both
  panelTarget: PanelTarget | null; // required for html_panel_fit, null for facebook
  style: string;
}

interface ContentTypePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (selection: ContentTypeSelection) => void;
  clusterCount: number;
}

const STYLE_OPTIONS = [
  { value: "Professional News", label: "Professional News" },
  { value: "Business", label: "Business" },
  { value: "Technology", label: "Technology" },
];

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "both", label: "Both (Arabic + English)" },
];

/** Entry point for "Create Content": the editor picks a content type
 * BEFORE anything generates, rather than always producing one fixed
 * article shape. Facebook -> short social copy + photo. HTML (Panel fit)
 * -> full article shaped to a specific site/page/panel's actual field
 * requirements (see panel_registry.py) — the editor picks which panel
 * here, not a hardcoded layout. */
function ContentTypePicker({ open, onOpenChange, onConfirm, clusterCount }: ContentTypePickerProps) {
  const [contentType, setContentType] = useState<ContentType>("html_panel_fit");
  const [language, setLanguage] = useState("en");
  const [style, setStyle] = useState("Professional News");
  const [panelKey, setPanelKey] = useState<string | null>(null);

  const { data: panels, isPending: panelsPending } = useContentPanels();

  const panelOptions = (panels ?? []).map((p) => ({
    value: `${p.site_id}::${p.page_id}::${p.panel_id}`,
    label: `${p.site_name} / ${p.page_name} / ${p.panel_name}`,
  }));

  function handleConfirm() {
    const [site_id, page_id, panel_id] = (panelKey ?? "").split("::");
    const panelTarget: PanelTarget | null =
      contentType === "html_panel_fit" && site_id ? { site_id, page_id, panel_id } : null;

    onConfirm({
      contentType,
      targetLanguages: language === "both" ? ["en", "ar"] : [language],
      panelTarget,
      style,
    });
  }

  const canConfirm = contentType === "facebook" || !!panelKey;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Content</DialogTitle>
          <DialogDescription>
            {clusterCount} {clusterCount === 1 ? "cluster" : "clusters"} selected. Choose what to generate.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setContentType("facebook")}
              className={cn(
                "rounded-control border-border flex flex-col items-center gap-2 border p-4 text-sm transition-colors",
                contentType === "facebook" ? "bg-surface-hover border-text-primary" : "hover:bg-surface-hover",
              )}
            >
              <Megaphone className="size-5" aria-hidden="true" />
              <span className="font-medium">Facebook</span>
              <span className="text-text-secondary text-xs">Photo + short social copy</span>
            </button>
            <button
              type="button"
              onClick={() => setContentType("html_panel_fit")}
              className={cn(
                "rounded-control border-border flex flex-col items-center gap-2 border p-4 text-sm transition-colors",
                contentType === "html_panel_fit" ? "bg-surface-hover border-text-primary" : "hover:bg-surface-hover",
              )}
            >
              <FileText className="size-5" aria-hidden="true" />
              <span className="font-medium">HTML (Panel fit)</span>
              <span className="text-text-secondary text-xs">Full article shaped to a site panel</span>
            </button>
          </div>

          {contentType === "html_panel_fit" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-text-secondary text-xs">Target panel</label>
              {panelsPending ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Select
                  options={panelOptions}
                  value={panelKey ?? undefined}
                  onValueChange={setPanelKey}
                  placeholder="Choose a site / page / panel"
                />
              )}
              {panelKey && (
                <p className="text-text-secondary text-xs">
                  Fields generated: {panels?.find((p) => `${p.site_id}::${p.page_id}::${p.panel_id}` === panelKey)?.fields.join(", ")}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-text-secondary text-xs">Target language</label>
            <Select options={LANGUAGE_OPTIONS} value={language} onValueChange={setLanguage} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-text-secondary text-xs">Style</label>
            <Select options={STYLE_OPTIONS} value={style} onValueChange={setStyle} />
          </div>

          <Button onClick={handleConfirm} disabled={!canConfirm} className="w-fit self-end">
            Create Content
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { ContentTypePicker };
