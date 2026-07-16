"use client";

import { Toast } from "@base-ui/react/toast";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

import { Toaster } from "@/components/ui/toast";
import { getQueryClient } from "@/lib/hooks/use-query-client";

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" makes every motion.* component in the app
          respect the OS-level prefers-reduced-motion setting automatically
          -- animated props collapse to their end state instantly instead of
          transitioning, with no per-component opt-in needed. */}
      <MotionConfig reducedMotion="user">
        <Toast.Provider limit={3}>
          {children}
          <Toaster />
        </Toast.Provider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
