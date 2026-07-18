"use client";

import { useLocale, useTranslations } from "next-intl";

import { StatusChip } from "@/components/shared/status-chip";
import { formatNumber } from "@/lib/utils/format-number";

function StatusBar() {
  const t = useTranslations("statusBar");
  const locale = useLocale();
  const envLabel = process.env.NODE_ENV === "production" ? t("production") : t("development");

  return (
    <footer className="border-border bg-surface-solid text-text-secondary sticky bottom-0 z-20 flex h-9 shrink-0 items-center gap-4 border-t px-4 text-xs">
      <StatusChip status="success" label={t("connected")} />
      <span className="hidden sm:inline">
        {t("queueDepth")} <span className="text-text-primary tabular-nums">{formatNumber(42, locale)}</span>
      </span>
      <span className="hidden md:inline">
        {t("lastSync")} <span className="text-text-primary">{t("minutesAgo", { count: formatNumber(2, locale) })}</span>
      </span>
      <span className="border-border ml-auto rounded-full border px-2 py-0.5 font-mono text-[0.7rem] uppercase">
        {envLabel}
      </span>
    </footer>
  );
}

export { StatusBar };
