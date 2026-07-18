"use client";

import { motion } from "framer-motion";
import { ChevronsLeft, ChevronsRight, Boxes } from "lucide-react";
import { useTranslations } from "next-intl";

import { NavLink } from "@/components/layout/nav-link";
import { NAV_ITEMS } from "@/config/navigation";
import { useSidebar } from "@/lib/hooks/use-sidebar";
import { cn } from "@/lib/utils";

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

/** Desktop-only icon rail / expanded sidebar. Mobile uses SidebarDrawer instead. */
function Sidebar() {
  const t = useTranslations("sidebar");
  const { collapsed, toggleCollapsed } = useSidebar();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: APPLE_EASE }}
      className="glass-panel sticky top-0 hidden h-screen shrink-0 flex-col border-y-0 border-l-0 lg:flex"
    >
      <div
        className={cn(
          "border-border flex h-16 items-center gap-2 border-b px-4",
          collapsed && "justify-center px-0",
        )}
      >
        <Boxes
          className="text-text-primary size-5 shrink-0"
          aria-hidden="true"
        />
        {!collapsed && (
          <span className="text-text-primary truncate text-sm font-semibold">
            {t("brandName")}
          </span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-3">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.id} item={item} collapsed={collapsed} />
        ))}
      </nav>

      <div className="border-border border-t p-2">
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          className={cn(
            "rounded-control text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring flex h-9 w-full items-center justify-center gap-2 transition-colors focus-visible:ring-3 focus-visible:outline-none",
          )}
        >
          {collapsed ? (
            <ChevronsRight className="size-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronsLeft className="size-4" aria-hidden="true" />
              <span className="text-xs font-medium">{t("collapse")}</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}

export { Sidebar };
