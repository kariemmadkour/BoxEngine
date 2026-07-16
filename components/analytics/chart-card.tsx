import type { ReactNode } from "react";

import { GlassCard } from "@/components/shared/glass-card";

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

function ChartCard({ title, description, children, className }: ChartCardProps) {
  return (
    <GlassCard className={className}>
      <div className="mb-4 flex flex-col gap-1">
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        {description && <p className="text-xs text-text-secondary">{description}</p>}
      </div>
      {children}
    </GlassCard>
  );
}

export { ChartCard };
