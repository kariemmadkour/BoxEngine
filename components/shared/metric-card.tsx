"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { GlassCard } from "@/components/shared/glass-card";
import { useAnimatedCounter } from "@/lib/hooks/use-animated-counter";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: number;
  format?: (value: number) => string;
  delta?: number;
  className?: string;
}

function defaultFormat(value: number) {
  return Math.round(value).toLocaleString();
}

function MetricCard({
  label,
  value,
  format = defaultFormat,
  delta,
  className,
}: MetricCardProps) {
  const animated = useAnimatedCounter(value);
  const isPositive = (delta ?? 0) >= 0;

  return (
    <GlassCard interactive className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="font-sans text-3xl font-semibold tracking-tight text-text-primary tabular-nums">
        {format(animated)}
      </span>
      {delta !== undefined && (
        <span
          className={cn(
            "inline-flex w-fit items-center gap-1 text-xs font-medium",
            isPositive ? "text-success" : "text-danger",
          )}
        >
          {isPositive ? (
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          ) : (
            <ArrowDownRight className="size-3.5" aria-hidden="true" />
          )}
          {Math.abs(delta).toFixed(1)}%
        </span>
      )}
    </GlassCard>
  );
}

export { MetricCard };
