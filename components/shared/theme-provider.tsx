"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  THEME_STORAGE_KEY,
  ThemeContext,
  type Theme,
} from "@/lib/hooks/theme-context";

function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // The blocking inline script (see theme-script.ts) already set the
  // `.dark` class before this component mounts, so we just read it back
  // instead of guessing at a default.
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);
  const pathname = usePathname();

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    setThemeState(next);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      localStorage.setItem(THEME_STORAGE_KEY, next);
      applyTheme(next);
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    // Follow system changes live, but only while the user hasn't made an
    // explicit choice — an explicit toggle always wins.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      applyTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [applyTheme]);

  // The root <html> className is server-rendered from cookie-derived locale
  // data (see app/layout.tsx), which forces this route tree into dynamic
  // rendering. Next.js re-renders <html> on every client-side navigation as
  // a result, which wipes the client-only `dark` class React doesn't know
  // about — so re-apply it after every route change.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [pathname, theme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
