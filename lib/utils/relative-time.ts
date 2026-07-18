import { toNumeralLocale } from "@/lib/utils/format-number";

const NEVER_LABELS: Record<string, string> = {
  en: "Never",
  ar: "أبدًا",
};

export function relativeTime(iso: string, locale: string = "en", now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const diffMin = Math.round(diffMs / 60_000);
  const diffDay = Math.round(diffMin / 60 / 24);
  // Sources that have never synced fall back to the Unix epoch — call that
  // out plainly instead of printing a nonsensical multi-decade figure.
  if (diffDay > 3650) return NEVER_LABELS[locale] ?? NEVER_LABELS.en;

  const rtf = new Intl.RelativeTimeFormat(toNumeralLocale(locale), { numeric: "auto" });
  if (diffMin < 1) return rtf.format(0, "second");
  if (diffMin < 60) return rtf.format(-diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return rtf.format(-diffHr, "hour");
  return rtf.format(-diffDay, "day");
}
