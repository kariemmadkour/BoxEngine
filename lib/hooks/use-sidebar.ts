"use client";

import { useContext } from "react";

import { SidebarContext } from "@/lib/hooks/sidebar-context";

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within a ShellProvider");
  }
  return ctx;
}
