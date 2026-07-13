import { THEME_STORAGE_KEY } from "@/lib/hooks/theme-context";

/**
 * Runs synchronously as the very first thing in <body>, before anything
 * paints. Reads the persisted explicit choice if present, otherwise
 * prefers-color-scheme — this is what gives true no-FOUC, no-default-bias
 * theming: the "dark" class is applied before first paint, not after
 * React hydrates.
 */
export function themeInitScript(): string {
  return `(function(){try{var k=${JSON.stringify(
    THEME_STORAGE_KEY,
  )};var e=localStorage.getItem(k);var d=e?e==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(t){}})();`;
}
