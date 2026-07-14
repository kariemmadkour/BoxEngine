"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { getCategory } from "@/config/categories";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface NavLinkProps {
  item: NavItem;
  collapsed?: boolean;
  onNavigate?: () => void;
}

function NavLink({ item, collapsed = false, onNavigate }: NavLinkProps) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const label = t(item.id);
  const isActive =
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  const categoryDef = item.category ? getCategory(item.category) : null;
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group rounded-control relative flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors",
        collapsed && "justify-center px-0",
        isActive
          ? "bg-surface-hover text-text-primary"
          : "text-text-secondary hover:bg-surface-hover hover:text-text-primary",
      )}
      style={
        isActive && categoryDef
          ? { color: `var(--${categoryDef.token})` }
          : undefined
      }
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full"
          style={{
            backgroundColor: categoryDef
              ? `var(--${categoryDef.token})`
              : "var(--text-primary)",
          }}
        />
      )}
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

export { NavLink };
