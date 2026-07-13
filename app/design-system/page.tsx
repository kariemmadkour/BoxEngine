import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BadgesSection } from "@/app/design-system/sections/badges-section";
import { ButtonsSection } from "@/app/design-system/sections/buttons-section";
import { CardsSection } from "@/app/design-system/sections/cards-section";
import { FeedbackSection } from "@/app/design-system/sections/feedback-section";
import { InputsSection } from "@/app/design-system/sections/inputs-section";
import { OverlaysSection } from "@/app/design-system/sections/overlays-section";
import { TableSection } from "@/app/design-system/sections/table-section";
import { TimelineSection } from "@/app/design-system/sections/timeline-section";

export default function DesignSystemPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-12">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Box Intelligence — Design System
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary">
            &quot;Glass &amp; Light.&quot; Every component below is rendered
            in both a forced-light and a forced-dark preview, independent of
            this page&apos;s own active theme — toggle the control on the
            right to confirm the page-level theme also updates instantly,
            with no flash of unstyled content.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <ButtonsSection />
      <CardsSection />
      <BadgesSection />
      <InputsSection />
      <TableSection />
      <TimelineSection />
      <OverlaysSection />
      <FeedbackSection />
    </main>
  );
}
