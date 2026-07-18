"use client";

import { motion } from "framer-motion";
import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { useTranslations } from "next-intl";

import { AiPanelContent } from "@/components/layout/ai-panel-content";
import { useSidebar } from "@/lib/hooks/use-sidebar";

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

/** Desktop-only collapsible right column. Mobile uses AiPanelSheet instead. */
function AiPanel() {
  const t = useTranslations("aiPanel");
  const { aiPanelOpen, toggleAiPanel } = useSidebar();

  return (
    <motion.aside
      animate={{ width: aiPanelOpen ? 320 : 56 }}
      transition={{ duration: 0.3, ease: APPLE_EASE }}
      className="glass-panel sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col rounded-none border-y-0 border-r-0 lg:flex"
    >
      <button
        type="button"
        onClick={toggleAiPanel}
        aria-label={
          aiPanelOpen ? t("collapseAria") : t("expandAria")
        }
        className="border-border text-text-secondary hover:bg-surface-hover hover:text-text-primary flex h-12 items-center justify-center gap-2 border-b transition-colors"
      >
        {aiPanelOpen ? (
          <PanelRightClose className="size-4" aria-hidden="true" />
        ) : (
          <PanelRightOpen className="size-4" aria-hidden="true" />
        )}
      </button>

      {aiPanelOpen && (
        <div className="flex-1 overflow-y-auto p-4">
          <AiPanelContent />
        </div>
      )}
    </motion.aside>
  );
}

export { AiPanel };
