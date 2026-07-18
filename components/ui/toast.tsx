"use client";

import { Toast } from "@base-ui/react/toast";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const typeIcon = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
} as const;

const typeColor = {
  success: "text-success",
  warning: "text-warning",
  error: "text-danger",
  info: "text-text-secondary",
} as const;

function Toaster() {
  const t = useTranslations("common");
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Portal>
      <Toast.Viewport className="fixed top-4 right-4 z-50 flex w-80 flex-col gap-3">
        {toasts.map((toast) => {
          const type = (toast.type ?? "info") as keyof typeof typeIcon;
          const Icon = typeIcon[type] ?? Info;
          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              className={cn(
                "glass-panel rounded-panel flex items-start gap-3 p-4",
                "data-[starting-style]:translate-x-4 data-[starting-style]:opacity-0",
                "data-[ending-style]:translate-x-4 data-[ending-style]:opacity-0",
                "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              )}
            >
              <Icon
                className={cn("mt-0.5 size-4 shrink-0", typeColor[type])}
                aria-hidden="true"
              />
              <div className="flex flex-1 flex-col gap-0.5">
                {toast.title && (
                  <Toast.Title className="text-sm font-medium text-text-primary">
                    {toast.title}
                  </Toast.Title>
                )}
                {toast.description && (
                  <Toast.Description className="text-sm text-text-secondary">
                    {toast.description}
                  </Toast.Description>
                )}
              </div>
              <Toast.Close
                aria-label={t("dismissNotification")}
                className="text-text-secondary transition-colors hover:text-text-primary"
              >
                <X className="size-4" aria-hidden="true" />
              </Toast.Close>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

export { Toaster };
export const useToast = Toast.useToastManager;
