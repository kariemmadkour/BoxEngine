"use client";

import { Meter } from "@base-ui/react/meter";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/format-number";

interface RateLimitMeterProps {
  label: string;
  used: number;
  limit: number;
  className?: string;
}

/** Status-colored only (success/warning/danger bands) — never a category color. */
function RateLimitMeter({ label, used, limit, className }: RateLimitMeterProps) {
  const t = useTranslations("common");
  const locale = useLocale();
  const ratio = limit === 0 ? 0 : used / limit;
  const status: "success" | "warning" | "danger" =
    ratio >= 0.9 ? "danger" : ratio >= 0.7 ? "warning" : "success";

  const barColor = {
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
  }[status];

  return (
    <Meter.Root
      value={used}
      max={limit}
      className={cn("flex flex-col gap-1.5", className)}
      getAriaValueText={(formatted) => t("meterValueText", { formatted, limit: formatNumber(limit, locale) })}
    >
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <Meter.Label>{label}</Meter.Label>
        <span className="tabular-nums">
          {formatNumber(used, locale)} / {formatNumber(limit, locale)}
        </span>
      </div>
      <Meter.Track className="relative h-2 overflow-hidden rounded-full bg-surface-hover">
        <Meter.Indicator
          className={cn(
            "block rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            barColor,
          )}
        />
      </Meter.Track>
    </Meter.Root>
  );
}

export { RateLimitMeter };
