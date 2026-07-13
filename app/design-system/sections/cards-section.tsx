import { GlassCard } from "@/components/shared/glass-card";
import { MetricCard } from "@/components/shared/metric-card";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

function CardsRow() {
  return (
    <div className="flex flex-col gap-4">
      <GlassCard interactive className="flex flex-col gap-1.5">
        <p className="text-sm font-medium text-text-primary">
          Glass panel (hover me)
        </p>
        <p className="text-sm text-text-secondary">
          blur(20px) saturate(180%), hairline border, ambient shadow, and a
          soft reflection sweep on hover.
        </p>
      </GlassCard>
      <div className="grid grid-cols-2 gap-3">
        <MetricCard label="Active clusters" value={1284} delta={4.2} />
        <MetricCard label="Alerts today" value={37} delta={-12.5} />
      </div>
    </div>
  );
}

function CardsSection() {
  return (
    <Section
      title="GlassCard & Metric/KPI Card"
      description="The one reusable glass implementation, plus an animated-counter KPI card built on top of it."
    >
      <ModePreview mode="light">
        <CardsRow />
      </ModePreview>
      <ModePreview mode="dark">
        <CardsRow />
      </ModePreview>
    </Section>
  );
}

export { CardsSection };
