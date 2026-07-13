"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  SIDEBAR_STORAGE_KEY,
  SidebarContext,
} from "@/lib/hooks/sidebar-context";

export function ShellProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Shared by the desktop rail (AiPanel) and the mobile bottom sheet
  // (AiPanelSheet) — false means "desktop rail collapsed to icon width" AND
  // "mobile sheet closed", which is the correct default for both.
  const [aiPanelOpen, setAiPanelOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored) setCollapsed(stored === "true");
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  const toggleAiPanel = useCallback(() => {
    setAiPanelOpen((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      collapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
      aiPanelOpen,
      setAiPanelOpen,
      toggleAiPanel,
    }),
    [collapsed, toggleCollapsed, mobileOpen, aiPanelOpen, toggleAiPanel],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}
