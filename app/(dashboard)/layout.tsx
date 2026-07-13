import type { ReactNode } from "react";

import { AiPanel } from "@/components/layout/ai-panel";
import { AiPanelSheet } from "@/components/layout/ai-panel-sheet";
import { PageTransition } from "@/components/layout/page-transition";
import { ShellProvider } from "@/components/layout/shell-provider";
import { Sidebar } from "@/components/layout/sidebar";
import { SidebarDrawer } from "@/components/layout/sidebar-drawer";
import { StatusBar } from "@/components/layout/status-bar";
import { TopNav } from "@/components/layout/top-nav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ShellProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopNav />
          <div className="flex flex-1">
            <PageTransition>
              <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
                {children}
              </main>
            </PageTransition>
            <AiPanel />
          </div>
          <StatusBar />
        </div>
      </div>
      <SidebarDrawer />
      <AiPanelSheet />
    </ShellProvider>
  );
}
