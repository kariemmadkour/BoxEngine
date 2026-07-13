"use client";

import { CategoryBadge } from "@/components/shared/category-badge";
import { StatusChip } from "@/components/shared/status-chip";
import { DataTable, type DataTableColumn } from "@/components/ui/table";
import { CATEGORIES, type CategoryId } from "@/config/categories";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

interface ArticleRow {
  id: string;
  title: string;
  category: CategoryId;
  source: string;
  status: "success" | "warning" | "danger";
}

const STATUSES: ArticleRow["status"][] = ["success", "warning", "danger"];
const SOURCES = ["Reuters", "Bloomberg", "AP", "AFP", "Al Jazeera", "BBC"];

const ROWS: ArticleRow[] = Array.from({ length: 180 }, (_, i) => {
  const category = CATEGORIES[i % CATEGORIES.length]!;
  return {
    id: `row-${i}`,
    title: `${category.label} cluster #${1000 + i}`,
    category: category.id,
    source: SOURCES[i % SOURCES.length]!,
    status: STATUSES[i % STATUSES.length]!,
  };
});

const columns: DataTableColumn<ArticleRow>[] = [
  {
    id: "title",
    header: "Title",
    cell: (row) => row.title,
    sortValue: (row) => row.title,
    filterValue: (row) => row.title,
  },
  {
    id: "category",
    header: "Category",
    cell: (row) => <CategoryBadge category={row.category} />,
    filterValue: (row) => row.category,
  },
  {
    id: "source",
    header: "Source",
    cell: (row) => row.source,
    sortValue: (row) => row.source,
    filterValue: (row) => row.source,
  },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <StatusChip
        status={row.status}
        label={
          row.status === "success"
            ? "Verified"
            : row.status === "warning"
              ? "Review"
              : "Retracted"
        }
      />
    ),
    filterValue: (row) => row.status,
  },
];

function TableSection() {
  return (
    <Section
      title="Table"
      description={`Sortable, filterable, bulk-selectable, and virtualized — ${ROWS.length} rows, only the visible slice is in the DOM at any time.`}
    >
      <ModePreview mode="light">
        <DataTable columns={columns} rows={ROWS} getRowId={(r) => r.id} />
      </ModePreview>
      <ModePreview mode="dark">
        <DataTable columns={columns} rows={ROWS} getRowId={(r) => r.id} />
      </ModePreview>
    </Section>
  );
}

export { TableSection };
