"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  filterValue?: (row: T) => string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  filterPlaceholder?: string;
  rowHeight?: number;
  maxHeight?: number;
  className?: string;
}

type SortDirection = "asc" | "desc" | null;

const OVERSCAN = 6;

function DataTable<T>({
  columns,
  rows,
  getRowId,
  filterPlaceholder = "Filter rows…",
  rowHeight = 44,
  maxHeight = 360,
  className,
}: DataTableProps<T>) {
  const [filter, setFilter] = useState("");
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [scrollTop, setScrollTop] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (!filter.trim()) return rows;
    const needle = filter.trim().toLowerCase();
    return rows.filter((row) =>
      columns.some((col) =>
        (col.filterValue?.(row) ?? String(col.cell(row) ?? ""))
          .toLowerCase()
          .includes(needle),
      ),
    );
  }, [rows, filter, columns]);

  const sorted = useMemo(() => {
    if (!sortColumn || !sortDirection) return filtered;
    const col = columns.find((c) => c.id === sortColumn);
    if (!col?.sortValue) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortColumn, sortDirection, columns]);

  const totalHeight = sorted.length * rowHeight;
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN);
  const visibleCount = Math.ceil(maxHeight / rowHeight) + OVERSCAN * 2;
  const endIndex = Math.min(sorted.length, startIndex + visibleCount);
  const visibleRows = sorted.slice(startIndex, endIndex);

  const allVisibleSelected =
    sorted.length > 0 && sorted.every((r) => selected.has(getRowId(r)));

  function toggleSort(colId: string) {
    if (sortColumn !== colId) {
      setSortColumn(colId);
      setSortDirection("asc");
    } else if (sortDirection === "asc") {
      setSortDirection("desc");
    } else {
      setSortColumn(null);
      setSortDirection(null);
    }
  }

  function toggleRow(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allVisibleSelected ? new Set() : new Set(sorted.map(getRowId)));
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={filterPlaceholder}
          aria-label="Filter table rows"
          className="h-9 w-64 rounded-control border border-border bg-surface-solid px-3 text-sm text-text-primary placeholder:text-text-secondary outline-none focus-visible:ring-3 focus-visible:ring-ring"
        />
        {selected.size > 0 && (
          <span className="text-xs text-text-secondary">
            {selected.size} selected
          </span>
        )}
      </div>

      <div
        className="overflow-hidden rounded-panel border border-border"
        style={{ "--cols": columns.length } as React.CSSProperties}
      >
        <div className="grid grid-cols-[2.5rem_repeat(var(--cols),1fr)] items-center border-b border-border bg-surface-hover px-2 text-xs font-medium text-text-secondary">
          <span className="flex items-center justify-center py-2.5">
            <input
              type="checkbox"
              aria-label="Select all rows"
              checked={allVisibleSelected}
              onChange={toggleAll}
              className="size-3.5 accent-text-primary"
            />
          </span>
          {columns.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => col.sortValue && toggleSort(col.id)}
              className={cn(
                "flex items-center gap-1 px-2 py-2.5 text-left",
                col.sortValue && "cursor-pointer hover:text-text-primary",
              )}
            >
              {col.header}
              {col.sortValue &&
                (sortColumn === col.id ? (
                  sortDirection === "asc" ? (
                    <ArrowUp className="size-3" aria-hidden="true" />
                  ) : (
                    <ArrowDown className="size-3" aria-hidden="true" />
                  )
                ) : (
                  <ArrowUpDown className="size-3 opacity-40" aria-hidden="true" />
                ))}
            </button>
          ))}
        </div>

        <div
          ref={viewportRef}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          style={{ maxHeight }}
          className="overflow-y-auto bg-surface-solid"
        >
          <div style={{ height: totalHeight, position: "relative" }}>
            {visibleRows.map((row, i) => {
              const id = getRowId(row);
              const top = (startIndex + i) * rowHeight;
              return (
                <div
                  key={id}
                  style={{
                    position: "absolute",
                    top,
                    height: rowHeight,
                    width: "100%",
                  }}
                  className={cn(
                    "grid grid-cols-[2.5rem_repeat(var(--cols),1fr)] items-center border-b border-border px-2 text-sm text-text-primary",
                    selected.has(id) && "bg-surface-hover",
                  )}
                >
                  <span className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${id}`}
                      checked={selected.has(id)}
                      onChange={() => toggleRow(id)}
                      className="size-3.5 accent-text-primary"
                    />
                  </span>
                  {columns.map((col) => (
                    <span key={col.id} className="truncate px-2">
                      {col.cell(row)}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export { DataTable };
