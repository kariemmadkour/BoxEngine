import { CategoryBadge } from "@/components/shared/category-badge";
import { StatusChip } from "@/components/shared/status-chip";
import { CATEGORIES } from "@/config/categories";
import {
  CATEGORY_CONTRAST,
  CONTRAST_THRESHOLD,
} from "@/config/category-contrast";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

function CategoryRow() {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((c) => (
        <CategoryBadge key={c.id} category={c.id} />
      ))}
    </div>
  );
}

function StatusRow() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusChip status="success" label="Verified" />
      <StatusChip status="warning" label="Needs review" />
      <StatusChip status="danger" label="Retracted" />
    </div>
  );
}

function ContrastTable() {
  return (
    <div className="overflow-x-auto rounded-panel border border-border">
      <table className="w-full text-left text-xs">
        <thead className="bg-surface-hover text-text-secondary">
          <tr>
            <th className="px-3 py-2 font-medium">Category</th>
            <th className="px-3 py-2 font-medium">Light vs bg</th>
            <th className="px-3 py-2 font-medium">Light vs glass</th>
            <th className="px-3 py-2 font-medium">Dark vs bg</th>
            <th className="px-3 py-2 font-medium">Dark vs glass</th>
            <th className="px-3 py-2 font-medium">Result</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((c) => {
            const ratios = CATEGORY_CONTRAST[c.id];
            const allPass = [
              ratios.light.bg,
              ratios.light.glass,
              ratios.dark.bg,
              ratios.dark.glass,
            ].every((r) => r >= CONTRAST_THRESHOLD);
            return (
              <tr key={c.id} className="border-t border-border">
                <td className="px-3 py-2 text-text-primary">{c.label}</td>
                <td className="px-3 py-2 tabular-nums text-text-secondary">
                  {ratios.light.bg.toFixed(2)}
                </td>
                <td className="px-3 py-2 tabular-nums text-text-secondary">
                  {ratios.light.glass.toFixed(2)}
                </td>
                <td className="px-3 py-2 tabular-nums text-text-secondary">
                  {ratios.dark.bg.toFixed(2)}
                </td>
                <td className="px-3 py-2 tabular-nums text-text-secondary">
                  {ratios.dark.glass.toFixed(2)}
                </td>
                <td className="px-3 py-2">
                  <StatusChip
                    status={allPass ? "success" : "danger"}
                    label={allPass ? "Pass" : "Fail"}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BadgesSection() {
  return (
    <>
      <Section
        title="CategoryBadge & StatusChip"
        description="10 category tokens (contrast-tuned per mode) + 3 semantic status colors, never mixed."
      >
        <ModePreview mode="light">
          <div className="flex flex-col gap-4">
            <CategoryRow />
            <StatusRow />
          </div>
        </ModePreview>
        <ModePreview mode="dark">
          <div className="flex flex-col gap-4">
            <CategoryRow />
            <StatusRow />
          </div>
        </ModePreview>
      </Section>
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Category contrast check (WCAG, threshold {CONTRAST_THRESHOLD}:1)
          </h3>
          <p className="text-sm text-text-secondary">
            All 20 combinations (10 categories × 2 modes) against both --bg
            and --surface-glass.
          </p>
        </div>
        <ContrastTable />
      </section>
    </>
  );
}

export { BadgesSection };
