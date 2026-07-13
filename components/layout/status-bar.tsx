import { StatusChip } from "@/components/shared/status-chip";

const ENV_LABEL =
  process.env.NODE_ENV === "production" ? "production" : "development";

function StatusBar() {
  return (
    <footer className="border-border bg-surface-solid text-text-secondary sticky bottom-0 z-20 flex h-9 shrink-0 items-center gap-4 border-t px-4 text-xs">
      <StatusChip status="success" label="Connected" />
      <span className="hidden sm:inline">
        Queue depth: <span className="text-text-primary tabular-nums">42</span>
      </span>
      <span className="hidden md:inline">
        Last sync: <span className="text-text-primary">2 min ago</span>
      </span>
      <span className="border-border ml-auto rounded-full border px-2 py-0.5 font-mono text-[0.7rem] uppercase">
        {ENV_LABEL}
      </span>
    </footer>
  );
}

export { StatusBar };
