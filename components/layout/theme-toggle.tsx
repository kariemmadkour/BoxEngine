"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

import { useTheme } from "@/lib/hooks/use-theme";
import { cn } from "@/lib/utils";

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

interface ThemeToggleProps {
  className?: string;
}

function ThemeToggle({ className }: ThemeToggleProps) {
  const t = useTranslations("themeToggle");
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? t("switchToLight") : t("switchToDark")}
      onClick={toggleTheme}
      className={cn(
        "rounded-control border-border bg-surface-solid text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring relative inline-flex size-9 shrink-0 items-center justify-center border transition-colors focus-visible:ring-3 focus-visible:outline-none",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "moon" : "sun"}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.3, ease: APPLE_EASE }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {isDark ? (
            <Moon className="size-4" aria-hidden="true" />
          ) : (
            <Sun className="size-4" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export { ThemeToggle };
