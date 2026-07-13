import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { GlassCard } from "@/components/shared/glass-card";

interface InsightCardProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

function InsightCard({ icon: Icon, title, children }: InsightCardProps) {
  return (
    <GlassCard interactive className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Icon className="text-category-technology size-4" aria-hidden="true" />
        <p className="text-text-primary text-sm font-semibold">{title}</p>
      </div>
      <div className="text-text-secondary text-sm">{children}</div>
    </GlassCard>
  );
}

export { InsightCard };
