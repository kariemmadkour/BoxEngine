"use client";

import { LogOut, ShieldCheck } from "lucide-react";

import { AdminGate } from "@/components/admin/admin-gate";
import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { EngineRunLog } from "@/lib/engine/types";
import { logout, useAuth } from "@/lib/hooks/use-auth";
import { useAdminFirestoreStats } from "@/lib/hooks/use-admin-firestore-stats";
import { useAdminLogs } from "@/lib/hooks/use-admin-logs";
import { useBuildInfo, useSecretsStatus } from "@/lib/hooks/use-admin-meta";
import { useConnectorHealth } from "@/lib/hooks/use-sources";
import { relativeTime } from "@/lib/utils/relative-time";

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <GlassCard className="flex flex-col gap-4">
      <div>
        <p className="text-sm font-semibold text-text-primary">{title}</p>
        <p className="text-xs text-text-secondary">{description}</p>
      </div>
      {children}
    </GlassCard>
  );
}

function NotUsedNote({ text }: { text: string }) {
  return <p className="text-sm text-text-secondary italic">{text}</p>;
}

function HealthSection() {
  const { data: connectors } = useConnectorHealth();
  const { data: firestoreStats, isLoading: fsLoading } = useAdminFirestoreStats();

  const healthy = connectors?.filter((c) => c.status === "success").length ?? 0;
  const total = connectors?.length ?? 0;
  const danger = connectors?.filter((c) => c.status === "danger").length ?? 0;

  return (
    <SectionCard title="Health" description="Aggregate real status across the ingestion pipeline">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <p className="text-xs text-text-secondary">Connectors healthy</p>
          <p className="text-lg font-semibold text-text-primary">
            {healthy}/{total}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Connectors in danger</p>
          <p className="text-lg font-semibold text-text-primary">{danger}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Real articles</p>
          <p className="text-lg font-semibold text-text-primary">
            {fsLoading ? "…" : (firestoreStats?.articles ?? 0).toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Runs logged</p>
          <p className="text-lg font-semibold text-text-primary">
            {fsLoading ? "…" : (firestoreStats?.runs ?? 0).toLocaleString()}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

function FirestoreSection() {
  const { data, isLoading } = useAdminFirestoreStats();
  const rows = [
    { name: "articles", count: data?.articles },
    { name: "sources", count: data?.sources },
    { name: "clusters", count: data?.clusters },
    { name: "runs", count: data?.runs },
  ];
  return (
    <SectionCard title="Firestore" description="Real document counts, native mode, project boxnewsbooster">
      {isLoading ? (
        <Skeleton className="h-24 rounded-panel" />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {rows.map((r) => (
            <div key={r.name} className="rounded-control border border-border p-3">
              <p className="text-xs text-text-secondary">{r.name}</p>
              <p className="text-lg font-semibold text-text-primary">{(r.count ?? 0).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function PipelineSection() {
  return (
    <SectionCard title="Scheduler, Queues & Functions" description="Real architecture — no fabricated services">
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">Scheduler:</span>
          <span className="text-text-secondary">
            Vercel Cron hits <code className="text-text-primary">/api/engine/run</code> on{" "}
            <code className="text-text-primary">*/5 * * * *</code> (every 5 minutes); each source&apos;s own
            rate limiter decides whether it&apos;s actually due.
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">Queues:</span>
          <NotUsedNote text="No message queue — each cron tick runs ingestion synchronously across sources with bounded concurrency (5 concurrent Claude calls)." />
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">Functions:</span>
          <NotUsedNote text="No Cloud Functions deployed — ingestion runs as a Next.js API route, not a separate serverless function." />
        </div>
      </div>
    </SectionCard>
  );
}

function DataPlatformSection() {
  return (
    <SectionCard title="BigQuery & Vertex AI" description="Not part of this architecture">
      <div className="flex flex-col gap-2 text-sm">
        <NotUsedNote text="BigQuery — not used. Analytics are computed client-side from the same Firestore article sample the rest of the app reads." />
        <NotUsedNote text="Vertex AI — not used. AI refinement calls the Anthropic API (claude-sonnet-5) directly, not Vertex's model garden." />
      </div>
    </SectionCard>
  );
}

function SecretsSection() {
  const { data, isLoading, isError } = useSecretsStatus();
  return (
    <SectionCard title="Secrets" description="Presence only — values are never sent to the client">
      {isLoading && <Skeleton className="h-32 rounded-panel" />}
      {isError && <p className="text-sm text-danger">Couldn&apos;t load secrets status.</p>}
      {data && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(data.status).map(([key, set]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-control border border-border px-3 py-2 text-sm"
            >
              <span className="font-mono text-xs text-text-secondary">{key}</span>
              <span className={set ? "text-success" : "text-text-secondary"}>
                {set ? "Set" : "Missing"}
              </span>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function runLogColumns(): DataTableColumn<EngineRunLog & { id: string }>[] {
  return [
    {
      id: "startedAt",
      header: "Started",
      cell: (r) => relativeTime(r.startedAt),
      sortValue: (r) => r.startedAt,
    },
    { id: "duration", header: "Duration", cell: (r) => `${(r.durationMs / 1000).toFixed(1)}s`, sortValue: (r) => r.durationMs },
    { id: "fetched", header: "Fetched", cell: (r) => String(r.totals.fetched), sortValue: (r) => r.totals.fetched },
    { id: "written", header: "Written", cell: (r) => String(r.totals.articlesWritten), sortValue: (r) => r.totals.articlesWritten },
    { id: "rejected", header: "Rejected", cell: (r) => String(r.totals.articlesRejected), sortValue: (r) => r.totals.articlesRejected },
    {
      id: "claude",
      header: "Claude calls",
      cell: (r) => `${r.totals.claudeCallsSucceeded}/${r.totals.claudeCallsMade} ok`,
      sortValue: (r) => r.totals.claudeCallsMade,
    },
  ];
}

function LogsSection() {
  const { data, isLoading, isError } = useAdminLogs();
  const rows = (data ?? []).map((r, i) => ({ ...r, id: `${r.startedAt}-${i}` }));

  return (
    <SectionCard title="Logs" description="Real engine run history, most recent 20 runs">
      {isLoading && <Skeleton className="h-64 rounded-panel" />}
      {isError && <p className="text-sm text-danger">Couldn&apos;t load run logs.</p>}
      {data && data.length === 0 && (
        <p className="text-sm text-text-secondary">
          No runs logged yet — trigger <code className="text-text-primary">/api/engine/run</code> to populate this.
        </p>
      )}
      {rows.length > 0 && (
        <DataTable
          columns={runLogColumns()}
          rows={rows}
          getRowId={(r) => r.id}
          rowHeight={40}
          maxHeight={320}
        />
      )}
    </SectionCard>
  );
}

function MonitoringSection() {
  const { data: connectors, isLoading } = useConnectorHealth();
  return (
    <SectionCard title="Monitoring & Usage" description="Real per-source quota usage (see Connectors for full detail)">
      {isLoading && <Skeleton className="h-40 rounded-panel" />}
      {connectors && connectors.length === 0 && (
        <p className="text-sm text-text-secondary">No sources configured yet.</p>
      )}
      {connectors && connectors.length > 0 && (
        <div className="flex flex-col gap-3">
          {connectors.slice(0, 6).map((c) => (
            <RateLimitMeter
              key={c.sourceId}
              label={c.name}
              used={c.rateLimitUsed}
              limit={c.rateLimitTotal || 1}
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function BillingSection() {
  return (
    <SectionCard title="Billing" description="No billing API integrated — real usage proxies + links to the real consoles">
      <div className="flex flex-col gap-2 text-sm text-text-secondary">
        <p>
          Firestore reads/writes are billed by Google Cloud;{" "}
          <a
            className="text-text-primary underline-offset-4 hover:underline"
            href="https://console.firebase.google.com/project/boxnewsbooster/usage"
            target="_blank"
            rel="noreferrer"
          >
            view real usage in Firebase Console
          </a>
          .
        </p>
        <p>
          Claude API usage is billed by Anthropic;{" "}
          <a
            className="text-text-primary underline-offset-4 hover:underline"
            href="https://console.anthropic.com/settings/billing"
            target="_blank"
            rel="noreferrer"
          >
            view real usage in the Anthropic Console
          </a>
          .
        </p>
      </div>
    </SectionCard>
  );
}

function DeploymentsSection() {
  const { data, isLoading } = useBuildInfo();
  return (
    <SectionCard title="Deployments" description="What's actually running right now">
      {isLoading && <Skeleton className="h-16 rounded-panel" />}
      {data && (
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-text-secondary">Commit</p>
            <p className="font-mono text-text-primary">{data.commit}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">Branch</p>
            <p className="text-text-primary">{data.branch}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">Next.js</p>
            <p className="text-text-primary">{data.nextVersion}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">Environment</p>
            <p className="text-text-primary">{data.env}</p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function AdminContent() {
  const { user } = useAuth();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-text-primary" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-text-primary">Administration</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          {user?.email}
          <Button variant="secondary" size="sm" onClick={() => logout()}>
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </div>

      <HealthSection />
      <div className="grid gap-4 lg:grid-cols-2">
        <FirestoreSection />
        <PipelineSection />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <DataPlatformSection />
        <SecretsSection />
      </div>
      <LogsSection />
      <div className="grid gap-4 lg:grid-cols-2">
        <MonitoringSection />
        <BillingSection />
      </div>
      <DeploymentsSection />
    </div>
  );
}

export default function AdministrationPage() {
  return (
    <AdminGate>
      <AdminContent />
    </AdminGate>
  );
}
