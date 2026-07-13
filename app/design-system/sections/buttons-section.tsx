import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

function ButtonRow() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
        <Button variant="primary" size="icon" aria-label="Delete">
          <Trash2 />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" disabled>
          Disabled
        </Button>
        <Button variant="primary" loading>
          Loading
        </Button>
        <Button variant="secondary" size="sm">
          Small
        </Button>
        <Button variant="secondary" size="lg">
          Large
        </Button>
      </div>
    </div>
  );
}

function ButtonsSection() {
  return (
    <Section
      title="Button"
      description="primary / secondary / ghost / destructive / link / icon-only — with disabled and loading states. Hover, focus-visible and pressed states are live — try them."
    >
      <ModePreview mode="light">
        <ButtonRow />
      </ModePreview>
      <ModePreview mode="dark">
        <ButtonRow />
      </ModePreview>
    </Section>
  );
}

export { ButtonsSection };
