"use client";

import { Download, Rss, Trash2, Upload, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { StatusChip } from "@/components/shared/status-chip";
import { useToast } from "@/components/ui/toast";
import { CATEGORIES, getCategoryIdByLabel } from "@/config/categories";
import { getCountryByCode } from "@/lib/mock/countries";
import { SOURCE_ROWS, type SourceRow } from "@/lib/mock/source-rows";
import { countryFlagEmoji } from "@/lib/utils/country-flag";
import { downloadCsv, parseCsv, toCsv } from "@/lib/utils/csv";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

const statusToChip = {
  active: "success",
  paused: "warning",
  error: "danger",
} as const;

export default function SourcesPage() {
  const t = useTranslations("sources");
  const tCategories = useTranslations("categories");
  const locale = useLocale();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const STATUS_OPTIONS = [
    { value: "all", label: t("statusOptions.all") },
    { value: "active", label: t("statusOptions.active") },
    { value: "paused", label: t("statusOptions.paused") },
    { value: "error", label: t("statusOptions.error") },
  ];
  const PRIORITY_OPTIONS = [
    { value: "all", label: t("priorityOptions.all") },
    { value: "high", label: t("priorityOptions.high") },
    { value: "medium", label: t("priorityOptions.medium") },
    { value: "low", label: t("priorityOptions.low") },
  ];
  const CATEGORY_OPTIONS = [
    { value: "all", label: t("allCategories") },
    ...CATEGORIES.map((c) => ({ value: c.label, label: tCategories(c.id) })),
  ];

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
      header: t("columns.name"),
      cell: (r) => r.name,
      sortValue: (r) => r.name,
      filterValue: (r) => r.name,
    },
    {
      id: "country",
      header: t("columns.country"),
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
      header: t("columns.language"),
      cell: (r) => r.language.toUpperCase(),
      sortValue: (r) => r.language,
    },
    {
      id: "priority",
      header: t("columns.priority"),
      cell: (r) => <span>{t(`priorityOptions.${r.priority}`)}</span>,
      sortValue: (r) => r.priority,
    },
    {
      id: "category",
      header: t("columns.category"),
      cell: (r) => tCategories(getCategoryIdByLabel(r.category)),
      sortValue: (r) => r.category,
      filterValue: (r) => r.category,
    },
    {
      id: "connector",
      header: t("columns.connector"),
      cell: (r) => r.connectorType.toUpperCase(),
      sortValue: (r) => r.connectorType,
    },
    {
      id: "health",
      header: t("columns.health"),
      cell: (r) => <span className="tabular-nums">{formatNumber(r.health, locale)}%</span>,
      sortValue: (r) => r.health,
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: (r) => (
        <StatusChip status={statusToChip[r.status]} label={t(`statusOptions.${r.status}`)} />
      ),
      sortValue: (r) => r.status,
    },
    {
      id: "lastSync",
      header: t("columns.lastSync"),
      cell: (r) =>
        relativeTime(
          new Date(Date.now() - r.lastSyncMinutesAgo * 60_000).toISOString(),
          locale,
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
      title: t("exportCompleteTitle"),
      description: t("exportCompleteDescription", { label, count: formatNumber(rowsToExport.length, locale) }),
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
        title: t("importParsedTitle"),
        description: t("importParsedDescription", {
          rows: formatNumber(rows.length, locale),
          columns: formatNumber(headers.length, locale),
        }),
        type: "info",
      });
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function bulkAction(action: string) {
    toast.add({
      title: t("actionAppliedTitle", { action }),
      description: t("bulkActionDescription", { count: formatNumber(selected.size, locale) }),
      type: "success",
    });
    setSelected(new Set());
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Rss className="text-text-primary size-5" aria-hidden="true" />
          <h1 className="text-text-primary text-xl font-semibold">{t("title")}</h1>
          <span className="text-text-secondary text-sm">
            {t("rowsCount", { count: formatNumber(filteredRows.length, locale) })}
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
            {t("importCsv")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleExport(filteredRows, t("filteredView"))}
            className="gap-1.5"
          >
            <Download className="size-4" aria-hidden="true" />
            {t("exportCsv")}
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
            {t("selectedCount", { count: formatNumber(selected.size, locale) })}
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => bulkAction(t("enable"))}
          >
            {t("enable")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => bulkAction(t("pause"))}
          >
            {t("pause")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              handleExport(
                SOURCE_ROWS.filter((r) => selected.has(r.id)),
                t("selectedRows"),
              )
            }
          >
            {t("exportSelected")}
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => bulkAction(t("delete"))}
            className="gap-1"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {t("delete")}
          </Button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            aria-label={t("clearSelection")}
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
        filterPlaceholder={t("filterPlaceholder")}
        rowHeight={44}
        maxHeight={560}
      />
    </div>
  );
}
