"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronsUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  disabled,
  className,
}: SelectProps) {
  const t = useTranslations("common");
  return (
    <SelectPrimitive.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => onValueChange?.(v as string)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface-solid px-3 text-sm text-text-primary outline-none",
          "focus-visible:ring-3 focus-visible:ring-ring",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder ?? t("selectPlaceholder")} />
        <SelectPrimitive.Icon>
          <ChevronsUpDown
            className="size-4 text-text-secondary"
            aria-hidden="true"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={6}>
          <SelectPrimitive.Popup
            className={cn(
              "glass-panel rounded-panel max-h-64 min-w-[var(--anchor-width)] overflow-y-auto p-1.5",
              "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            )}
          >
            <SelectPrimitive.List>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "flex cursor-default items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-sm text-text-primary select-none",
                    "data-[highlighted]:bg-surface-hover",
                  )}
                >
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="size-4 text-text-primary" aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export { Select };
