"use client";

import { Boxes } from "lucide-react";
import { useTranslations } from "next-intl";

import { NavLink } from "@/components/layout/nav-link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { NAV_ITEMS } from "@/config/navigation";
import { useSidebar } from "@/lib/hooks/use-sidebar";

/** Tablet/mobile nav — the same NAV_ITEMS rendered inside the existing Sheet primitive. */
function SidebarDrawer() {
  const t = useTranslations("sidebar");
  const { mobileOpen, setMobileOpen } = useSidebar();

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent className="rounded-r-panel right-auto left-0 max-w-72 rounded-l-none data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Boxes className="size-5" aria-hidden="true" />
            {t("brandName")}
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.id}
              item={item}
              onNavigate={() => setMobileOpen(false)}
            />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export { SidebarDrawer };
