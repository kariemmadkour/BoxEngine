"use client";

import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/shared/empty-state";
import { GlassCard } from "@/components/shared/glass-card";

interface PlaceholderPageProps {
  title: string;
  icon: LucideIcon;
  description: string;
}

/** Fully routable stub for sidebar items whose real build lands in a later phase. */
function PlaceholderPage({
  title,
  icon: Icon,
  description,
}: PlaceholderPageProps) {
  const t = useTranslations("common");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Icon className="text-text-primary size-5" aria-hidden="true" />
        <h1 className="text-text-primary text-xl font-semibold">{title}</h1>
      </div>
      <GlassCard>
        <EmptyState
          icon={<Icon className="size-5" aria-hidden="true" />}
          title={t("comingLaterTitle", { title })}
          description={description}
        />
      </GlassCard>
    </div>
  );
}

export { PlaceholderPage };
