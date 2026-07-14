"use client";

import { Download, Rss, Trash2, Upload, XCircle } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { StatusChip } from "@/components/shared/status-chip";
import { useToast } from "@/components/ui/toast";
import { CATEGORIES } from "@/config/categories";
import { getCountryByCode } from "@/lib/mock/countries";
import { SOURCE_ROWS, type SourceRow } from "@/lib/mock/source-rows";
import { countryFlagEmoji } from "@/lib/utils/country-flag";
import { downloadCsv, parseCsv, toCsv } from "@/lib/utils/csv";
import { relativeTime } from "@/lib/utils/relative-time";

const statusToChip = {
  active: "success",
  paused: "warning",
  error: "danger",
} as const;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "error", label: "Error" },
];
const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];
const CATEGORY_OPTIONS = [
  { value: "all", label: "All categories" },
  ...CATEGORIES.map((c) => ({ value: c.label, label: c.label })),
];

export default function SourcesPage() {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filteredRows = useMemo(() => {
    return SOURCE_ROWS.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (priority === "all" || r.priority === priority) &&
        (category === "all" || r.category === category),
    );
  }, [status, priority, category]);

  const columns: DataTableColumn<SourceRow>[] = [
    {
      id: "name",
      header: "Name",
      cell: (r) => r.name,
      sortValue: (r) => r.name,
      filterValue: (r) => r.name,
    },
    {
      id: "country",
      header: "Country",
      cell: (r) => (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true">{countryFlagEmoji(r.country)}</span>
          {getCountryByCode(r.country)?.name ?? r.country}
        </span>
      ),
      sortValue: (r) => r.country,
      filterValue: (r) => getCountryByCode(r.country)?.name ?? r.country,
    },
    {
      id: "language",
      header: "Language",
      cell: (r) => r.language.toUpperCase(),
      sortValue: (r) => r.language,
    },
    {
      id: "priority",
      header: "Priority",
      cell: (r) => <span className="capitalize">{r.priority}</span>,
      sortValue: (r) => r.priority,
    },
    {
      id: "category",
      header: "Category",
      cell: (r) => r.category,
      sortValue: (r) => r.category,
      filterValue: (r) => r.category,
    },
    {
      id: "connector",
      header: "Connector",
      cell: (r) => r.connectorType.toUpperCase(),
      sortValue: (r) => r.connectorType,
    },
    {
      id: "health",
      header: "Health",
      cell: (r) => <span className="tabular-nums">{r.health}%</span>,
      sortValue: (r) => r.health,
    },
    {
      id: "status",
      header: "Status",
      cell: (r) => (
        <StatusChip status={statusToChip[r.status]} label={r.status} />
      ),
      sortValue: (r) => r.status,
    },
    {
      id: "lastSync",
      header: "Last sync",
      cell: (r) =>
        relativeTime(
          new Date(Date.now() - r.lastSyncMinutesAgo * 60_000).toISOString(),
        ),
      sortValue: (r) => -r.lastSyncMinutesAgo,
    },
  ];

  function handleExport(rowsToExport: SourceRow[], label: string) {
    const csv = toCsv(rowsToExport, [
      "id",
      "name",
      "country",
      "language",
      "priority",
      "category",
      "connectorType",
      "health",
      "status",
    ]);
    downloadCsv("box-intelligence-sources.csv", csv);
    toast.add({
      title: "Export complete",
      description: `${label} (${rowsToExport.length} rows).`,
      type: "success",
    });
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { headers, rows } = parseCsv(String(reader.result));
      toast.add({
        title: "Import parsed",
        description: `${rows.length} rows across ${headers.length} columns. Real ingestion into the source registry lands in Phase 4.`,
        type: "info",
      });
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function bulkAction(action: string) {
    toast.add({
      title: `${action} applied`,
      description: `${selected.size} source${selected.size === 1 ? "" : "s"} affected (mock — Phase 4 wires this to the live registry).`,
      type: "success",
    });
    setSelected(new Set());
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Rss className="text-text-primary size-5" aria-hidden="true" />
          <h1 className="text-text-primary text-xl font-semibold">Sources</h1>
          <span className="text-text-secondary text-sm">
            {filteredRows.length.toLocaleString()} rows
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            variant="secondary"
            onClick={handleImportClick}
            className="gap-1.5"
          >
            <Upload className="size-4" aria-hidden="true" />
            Import CSV
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleExport(filteredRows, "Filtered view")}
            className="gap-1.5"
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          options={STATUS_OPTIONS}
          value={status}
          onValueChange={setStatus}
          className="w-40"
        />
        <Select
          options={PRIORITY_OPTIONS}
          value={priority}
          onValueChange={setPriority}
          className="w-40"
        />
        <Select
          options={CATEGORY_OPTIONS}
          value={category}
          onValueChange={setCategory}
          className="w-44"
        />
      </div>

      {selected.size > 0 && (
        <div className="rounded-control border-border bg-surface-hover flex items-center gap-3 border px-4 py-2.5">
          <span className="text-text-primary text-sm font-medium">
            {selected.size} selected
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => bulkAction("Enable")}
          >
            Enable
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => bulkAction("Pause")}
          >
            Pause
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              handleExport(
                SOURCE_ROWS.filter((r) => selected.has(r.id)),
                "Selected rows",
              )
            }
          >
            Export selected
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => bulkAction("Delete")}
            className="gap-1"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            aria-label="Clear selection"
            className="text-text-secondary hover:text-text-primary ml-auto"
          >
            <XCircle className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={filteredRows}
        getRowId={(r) => r.id}
        selectedIds={selected}
        onSelectionChange={setSelected}
        filterPlaceholder="Filter by name or country…"
        rowHeight={44}
        maxHeight={560}
      />
    </div>
  );
}
