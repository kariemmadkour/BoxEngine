"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Check, Search } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  defaultValue?: string;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  className?: string;
}

function Combobox({
  options,
  defaultValue,
  onValueChange,
  placeholder = "Search options…",
  className,
}: ComboboxProps) {
  return (
    <ComboboxPrimitive.Root
      items={options}
      itemToStringLabel={(item) =>
        typeof item === "string" ? item : (item?.label ?? "")
      }
      defaultValue={
        defaultValue ? options.find((o) => o.value === defaultValue) : null
      }
      onValueChange={(item) =>
        onValueChange?.((item as ComboboxOption | null)?.value ?? null)
      }
    >
      <ComboboxPrimitive.InputGroup
        className={cn(
          "relative flex h-10 w-full items-center rounded-control border border-border bg-surface-solid px-3",
          "has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring",
          className,
        )}
      >
        <Search
          className="mr-2 size-4 shrink-0 text-text-secondary"
          aria-hidden="true"
        />
        <ComboboxPrimitive.Input
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none"
        />
      </ComboboxPrimitive.InputGroup>
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={6}>
          <ComboboxPrimitive.Popup
            className={cn(
              "glass-panel rounded-panel max-h-64 min-w-[var(--anchor-width)] overflow-y-auto p-1.5",
              "transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            )}
          >
            <ComboboxPrimitive.Empty className="px-2.5 py-2 text-sm text-text-secondary">
              No results found.
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List>
              {(item: ComboboxOption) => (
                <ComboboxPrimitive.Item
                  key={item.value}
                  value={item}
                  className={cn(
                    "flex cursor-default items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-sm text-text-primary select-none",
                    "data-[highlighted]:bg-surface-hover",
                  )}
                >
                  {item.label}
                  <ComboboxPrimitive.ItemIndicator>
                    <Check
                      className="size-4 text-text-primary"
                      aria-hidden="true"
                    />
                  </ComboboxPrimitive.ItemIndicator>
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
}

export { Combobox };
