"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function valueClassName(value: JsonValue): string {
  if (typeof value === "string") return "text-category-technology";
  if (typeof value === "number") return "text-category-markets";
  if (typeof value === "boolean") return "text-category-world";
  return "text-text-secondary";
}

function formatPrimitive(value: JsonValue): string {
  if (typeof value === "string") return `"${value}"`;
  return String(value);
}

function JsonNode({
  label,
  value,
  depth,
}: {
  label: string | null;
  value: JsonValue;
  depth: number;
}) {
  const isObject = value !== null && typeof value === "object";
  const [open, setOpen] = useState(depth < 1);

  if (!isObject) {
    return (
      <div
        style={{ paddingLeft: depth * 16 }}
        className="flex gap-1.5 py-0.5 font-mono text-xs"
      >
        {label !== null && (
          <span className="text-text-secondary">{label}:</span>
        )}
        <span className={valueClassName(value)}>{formatPrimitive(value)}</span>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value);
  const bracket = Array.isArray(value) ? ["[", "]"] : ["{", "}"];

  return (
    <div style={{ paddingLeft: depth * 16 }} className="font-mono text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-text-primary hover:text-category-technology flex items-center gap-1 py-0.5 text-left"
      >
        {open ? (
          <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="size-3 shrink-0" aria-hidden="true" />
        )}
        {label !== null && (
          <span className="text-text-secondary">{label}:</span>
        )}
        <span>
          {bracket[0]}
          {!open && `…${bracket[1]}`}
        </span>
      </button>
      {open && (
        <>
          {entries.map(([k, v]) => (
            <JsonNode
              key={k}
              label={Array.isArray(value) ? null : k}
              value={v}
              depth={depth + 1}
            />
          ))}
          <div style={{ paddingLeft: depth * 16 }}>{bracket[1]}</div>
        </>
      )}
    </div>
  );
}

/** Collapsible, syntax-highlighted JSON viewer — no external dependency, uses existing category tokens. */
function JsonTree({ data }: { data: unknown }) {
  return (
    <div className="rounded-control border-border bg-surface-hover overflow-x-auto border p-3">
      <JsonNode label={null} value={data as JsonValue} depth={0} />
    </div>
  );
}

export { JsonTree };
