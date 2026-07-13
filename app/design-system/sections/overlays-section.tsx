"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

function OverlayRow() {
  const toast = useToast();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Dialog>
        <DialogTrigger render={<Button variant="secondary">Dialog</Button>} />
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retract cluster?</DialogTitle>
            <DialogDescription>
              This marks the cluster as retracted across all connected feeds.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost">Cancel</Button>
            <Button variant="destructive">Retract</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet>
        <SheetTrigger render={<Button variant="secondary">Sheet</Button>} />
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Cluster details</SheetTitle>
            <SheetDescription>
              Full source list and timeline for this cluster.
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>

      <Popover>
        <PopoverTrigger render={<Button variant="secondary">Popover</Button>} />
        <PopoverContent>
          <p className="text-sm font-medium text-text-primary">
            Source confidence
          </p>
          <p className="text-sm text-text-secondary">
            92% of connected sources corroborate this claim.
          </p>
        </PopoverContent>
      </Popover>

      <Button
        variant="secondary"
        onClick={() =>
          toast.add({ title: "Verified", description: "Cluster confirmed by 3 sources.", type: "success" })
        }
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.add({ title: "Rate limit near", description: "80% of hourly quota used.", type: "warning" })
        }
      >
        Warning toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.add({ title: "Sync failed", description: "Could not reach connector.", type: "error" })
        }
      >
        Danger toast
      </Button>
    </div>
  );
}

function OverlaysSection() {
  return (
    <Section
      title="Dialog / Sheet / Popover / Toast"
      description="All four share the same glass-panel surface. Click to open — the backdrop, transitions and focus trap are live."
    >
      <ModePreview mode="light">
        <OverlayRow />
      </ModePreview>
      <ModePreview mode="dark">
        <OverlayRow />
      </ModePreview>
    </Section>
  );
}

export { OverlaysSection };
