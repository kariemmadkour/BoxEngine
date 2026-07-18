"use client";

import { useTranslations } from "next-intl";

import { getCategory, type CategoryId } from "@/config/categories";
import { cn } from "@/lib/utils";

interface CategoryBadgeProps {
  category: CategoryId;
  className?: string;
}

/**
 * One of the 10 category tokens, contrast-tuned per mode (see
 * globals.css). The colored dot + text both use the same token so the
 * badge stays legible against --bg and --surface-glass in both modes.
 * The displayed label is locale-aware (messages.categories.*); the
 * underlying CategoryId/token stays the English-keyed id used for
 * Firestore queries and CSS variables everywhere else.
 */
function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const def = getCategory(category);
  const t = useTranslations("categories");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-hover px-2.5 py-1 text-xs font-medium",
        className,
      )}
      style={{ color: `var(--${def.token})` }}
    >
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: `var(--${def.token})` }}
      />
      {t(category)}
    </span>
  );
}

export { CategoryBadge };
