"use client";

import { AlertOctagon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

function ErrorState({ title, description, action, className }: ErrorStateProps) {
  const t = useTranslations("common");

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertOctagon className="size-5" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-text-primary">{title ?? t("somethingWentWrong")}</p>
        {description && (
          <p className="max-w-xs text-sm text-text-secondary">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export { ErrorState };
