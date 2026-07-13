import { CategoryBadge } from "@/components/shared/category-badge";
import type { CategoryId } from "@/config/categories";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  category?: CategoryId;
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("relative flex flex-col gap-6 pl-6", className)}>
      <div
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-[7px] w-px bg-border"
      />
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-6 size-3 rounded-full border-2 border-bg bg-text-secondary"
          />
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <time className="text-xs font-medium text-text-secondary">
                {item.time}
              </time>
              {item.category && <CategoryBadge category={item.category} />}
            </div>
            <p className="text-sm font-medium text-text-primary">
              {item.title}
            </p>
            {item.description && (
              <p className="text-sm text-text-secondary">
                {item.description}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export { Timeline };
