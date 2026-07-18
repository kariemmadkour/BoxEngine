"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";

import { GlassCard } from "@/components/shared/glass-card";
import { SearchInput } from "@/components/shared/search-input";
import { EXAMPLE_QUERIES } from "@/lib/mock/search";

/** Shared body for both the desktop rail and the mobile bottom sheet. */
function AiPanelContent() {
  const t = useTranslations("aiPanel");
  const tTopbar = useTranslations("topbar");
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    router.push(`/search?q=${encodeURIComponent(prompt.trim())}`);
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <Sparkles
          className="text-category-technology size-4"
          aria-hidden="true"
        />
        <p className="text-text-primary text-sm font-semibold">{t("title")}</p>
      </div>

      <GlassCard padding="sm" className="text-text-secondary text-sm">
        {t("intro")}
      </GlassCard>

      <div className="flex flex-col gap-2">
        <p className="text-text-secondary text-xs font-medium">{t("tryAsking")}</p>
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => router.push(`/search?q=${encodeURIComponent(q)}`)}
            className="rounded-control border-border bg-surface-solid text-text-primary hover:bg-surface-hover border px-3 py-2 text-left text-sm transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-auto">
        <SearchInput
          variant="ai"
          label={tTopbar("askAiLabel")}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </form>
    </div>
  );
}

export { AiPanelContent };
