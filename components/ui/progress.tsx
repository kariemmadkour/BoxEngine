import { Progress as ProgressPrimitive } from "@base-ui/react/progress";

import { cn } from "@/lib/utils";

interface ProgressProps {
  label?: string;
  value: number | null;
  className?: string;
}

function Progress({ label, value, className }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      className={cn("flex flex-col gap-1.5", className)}
    >
      {label && (
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <ProgressPrimitive.Label>{label}</ProgressPrimitive.Label>
          <ProgressPrimitive.Value />
        </div>
      )}
      <ProgressPrimitive.Track className="relative h-2 overflow-hidden rounded-full bg-surface-hover">
        <ProgressPrimitive.Indicator className="block rounded-full bg-text-primary transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
