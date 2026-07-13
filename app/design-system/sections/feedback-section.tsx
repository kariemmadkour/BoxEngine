import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

function FeedbackColumn() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Progress label="Ingest pipeline" value={64} />
        <RateLimitMeter label="News API" used={420} limit={500} />
        <RateLimitMeter label="Vertex AI" used={310} limit={500} />
        <RateLimitMeter label="Mapbox" used={120} limit={500} />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <EmptyState
        icon={<Search className="size-5" aria-hidden="true" />}
        title="No clusters match your filters"
        description="Try widening the date range or removing a category filter."
        action={<Button variant="secondary">Clear filters</Button>}
      />
      <ErrorState
        description="Could not reach the ingest connector. Retrying automatically."
        action={<Button variant="secondary">Retry now</Button>}
      />
    </div>
  );
}

function FeedbackSection() {
  return (
    <Section
      title="Progress, rate-limit meter, empty / error / loading states"
      description="Rate-limit bands are status-colored only (success/warning/danger) — never a category color."
    >
      <ModePreview mode="light">
        <FeedbackColumn />
      </ModePreview>
      <ModePreview mode="dark">
        <FeedbackColumn />
      </ModePreview>
    </Section>
  );
}

export { FeedbackSection };
