"use client";

import { createContext } from "react";

export const SIDEBAR_STORAGE_KEY = "box-intelligence-sidebar-collapsed";

export interface SidebarContextValue {
  /** Desktop icon-rail collapse. */
  collapsed: boolean;
  toggleCollapsed: () => void;
  /** Mobile/tablet drawer visibility. */
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** Right-side AI Assistant panel — desktop rail collapse / mobile sheet visibility. */
  aiPanelOpen: boolean;
  setAiPanelOpen: (open: boolean) => void;
  toggleAiPanel: () => void;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);
