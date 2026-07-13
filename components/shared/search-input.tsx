"use client";

import { Search, Sparkles } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";

interface SearchInputProps
  extends Omit<React.ComponentProps<"input">, "type"> {
  variant?: "default" | "ai";
  label?: string;
}

/**
 * `variant="ai"` adds a sparkle icon and a soft focus glow instead of the
 * plain focus ring, signaling "this box talks to the model."
 */
function SearchInput({
  variant = "default",
  label = "Search",
  className,
  id,
  ...props
}: SearchInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const isAi = variant === "ai";
  const Icon = isAi ? Sparkles : Search;

  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Icon
        className={cn(
          "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2",
          isAi ? "text-category-technology" : "text-text-secondary",
        )}
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="text"
        placeholder={isAi ? "Ask Box Intelligence…" : "Search…"}
        className={cn(
          "h-10 w-full rounded-control border border-border bg-surface-solid pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary transition-shadow duration-300 outline-none",
          isAi
            ? "focus:border-category-technology/40 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--category-technology)_15%,transparent),0_0_24px_color-mix(in_srgb,var(--category-technology)_15%,transparent)]"
            : "focus:border-ring focus:ring-3 focus:ring-ring",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export { SearchInput };
