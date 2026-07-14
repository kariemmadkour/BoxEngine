"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";

import { cn } from "@/lib/utils";

interface SliderProps {
  label?: string;
  /** Single-thumb sliders pass a 1-length array; range sliders pass 2. */
  value: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

/** Single-thumb (threshold) or range slider, sharing styling with Progress/Meter. */
function Slider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (v) => String(v),
  className,
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      value={value}
      onValueChange={(next) => onValueChange?.(next as number[])}
      min={min}
      max={max}
      step={step}
      className={cn("flex flex-col gap-2", className)}
    >
      {label && (
        <div className="text-text-secondary flex items-center justify-between text-xs">
          <SliderPrimitive.Label>{label}</SliderPrimitive.Label>
          <span className="text-text-primary tabular-nums">
            {value.length > 1
              ? `${formatValue(value[0])} – ${formatValue(value[1])}`
              : formatValue(value[0])}
          </span>
        </div>
      )}
      <SliderPrimitive.Control className="relative flex h-4 w-full items-center">
        <SliderPrimitive.Track className="bg-surface-hover h-1.5 w-full rounded-full">
          <SliderPrimitive.Indicator className="bg-text-primary h-full rounded-full" />
          {value.map((_, i) => (
            <SliderPrimitive.Thumb
              key={i}
              className="border-bg bg-text-primary focus-visible:ring-ring block size-4 rounded-full border-2 shadow-[var(--shadow-ambient)] outline-none focus-visible:ring-3"
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
