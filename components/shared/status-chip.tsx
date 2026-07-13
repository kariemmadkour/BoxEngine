import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const statusChipVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
  {
    variants: {
      status: {
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
        danger: "bg-danger/10 text-danger",
      },
    },
    defaultVariants: {
      status: "success",
    },
  },
);

const icons = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
} as const;

interface StatusChipProps extends VariantProps<typeof statusChipVariants> {
  status: "success" | "warning" | "danger";
  label: string;
  className?: string;
}

/** Semantic status only — success/warning/danger. Never a category color. */
function StatusChip({ status, label, className }: StatusChipProps) {
  const Icon = icons[status];
  return (
    <span className={cn(statusChipVariants({ status }), className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export { StatusChip };
