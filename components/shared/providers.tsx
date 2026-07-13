"use client";

import { Toast } from "@base-ui/react/toast";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { Toaster } from "@/components/ui/toast";
import { getQueryClient } from "@/lib/hooks/use-query-client";

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Toast.Provider limit={3}>
        {children}
        <Toaster />
      </Toast.Provider>
    </QueryClientProvider>
  );
}
