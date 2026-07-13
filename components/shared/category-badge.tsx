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
 */
function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const def = getCategory(category);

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
      {def.label}
    </span>
  );
}

export { CategoryBadge };
