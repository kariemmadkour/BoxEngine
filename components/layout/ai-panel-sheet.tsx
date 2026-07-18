"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { AiPanelContent } from "@/components/layout/ai-panel-content";
import { useSidebar } from "@/lib/hooks/use-sidebar";

/**
 * Mobile/tablet counterpart to AiPanel — same DialogPrimitive machinery and
 * glass-panel treatment as components/ui/sheet.tsx, anchored to the bottom
 * edge instead of the right.
 */
function AiPanelSheet() {
  const t = useTranslations("aiPanel");
  const { aiPanelOpen, setAiPanelOpen } = useSidebar();

  return (
    <DialogPrimitive.Root open={aiPanelOpen} onOpenChange={setAiPanelOpen}>
      <DialogPrimitive.Trigger
        aria-label={t("openAria")}
        className="bg-primary text-primary-foreground fixed right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full shadow-[var(--shadow-ambient)] transition-transform hover:-translate-y-0.5 lg:hidden"
      >
        <Sparkles className="size-5" aria-hidden="true" />
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 lg:hidden" />
        <DialogPrimitive.Popup className="glass-panel rounded-t-panel fixed inset-x-0 bottom-0 z-50 max-h-[80vh] rounded-b-none p-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full lg:hidden">
          <DialogPrimitive.Close
            aria-label={t("closeAria")}
            className="text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring absolute top-4 right-4 rounded-[8px] p-1 transition-colors focus-visible:ring-3 focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogPrimitive.Close>
          <div className="max-h-[calc(80vh-3rem)] overflow-y-auto">
            <AiPanelContent />
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { AiPanelSheet };
