"use client";

import { AlertTriangle, LogOut, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { AdminGate } from "@/components/admin/admin-gate";
import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { OLLAMA_MODELS, type AiProviderId, type OllamaModelId } from "@/lib/ai/env-defaults";
import type { EngineRunLog } from "@/lib/engine/types";
import { logout, useAuth } from "@/lib/hooks/use-auth";
import { useAdminFirestoreStats } from "@/lib/hooks/use-admin-firestore-stats";
import { useAiSettings, useUpdateAiSettings } from "@/lib/hooks/use-ai-settings";
import { useAdminLogs } from "@/lib/hooks/use-admin-logs";
import { useBuildInfo, useSecretsStatus } from "@/lib/hooks/use-admin-meta";
import { useConnectorHealth } from "@/lib/hooks/use-sources";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

const OLLAMA_MODEL_LABELS: Record<OllamaModelId, string> = {
  "llama3.1:8b": "Llama 3.1 (8B)",
  "llama3.3:70b": "Llama 3.3 (70B)",
  "qwen2.5:14b": "Qwen2.5 (14B)",
  "jais:13b": "Jais (13B)",
};

const selectClass =
  "h-9 rounded-control border border-border bg-surface-solid px-3 text-sm text-text-primary outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring";

const codeTag = (chunks: React.ReactNode) => <code className="text-text-primary">{chunks}</code>;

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
  const t = useTranslations("admin.health");
  const locale = useLocale();
  const { data: connectors } = useConnectorHealth();
  const { data: firestoreStats, isLoading: fsLoading } = useAdminFirestoreStats();

  const healthy = connectors?.filter((c) => c.status === "success").length ?? 0;
  const total = connectors?.length ?? 0;
  const danger = connectors?.filter((c) => c.status === "danger").length ?? 0;

  return (
    <SectionCard title={t("title")} description={t("description")}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <p className="text-xs text-text-secondary">{t("connectorsHealthy")}</p>
          <p className="text-lg font-semibold text-text-primary">
            {formatNumber(healthy, locale)}/{formatNumber(total, locale)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">{t("connectorsDanger")}</p>
          <p className="text-lg font-semibold text-text-primary">{formatNumber(danger, locale)}</p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">{t("realArticles")}</p>
          <p className="text-lg font-semibold text-text-primary">
            {fsLoading ? "…" : formatNumber(firestoreStats?.articles ?? 0, locale)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">{t("runsLogged")}</p>
          <p className="text-lg font-semibold text-text-primary">
            {fsLoading ? "…" : formatNumber(firestoreStats?.runs ?? 0, locale)}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

function FirestoreSection() {
  const t = useTranslations("admin.firestore");
  const locale = useLocale();
  const { data, isLoading } = useAdminFirestoreStats();
  const rows = [
    { name: "articles", count: data?.articles },
    { name: "sources", count: data?.sources },
    { name: "clusters", count: data?.clusters },
    { name: "runs", count: data?.runs },
  ];
  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading ? (
        <Skeleton className="h-24 rounded-panel" />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {rows.map((r) => (
            <div key={r.name} className="rounded-control border border-border p-3">
              <p className="text-xs text-text-secondary">{r.name}</p>
              <p className="text-lg font-semibold text-text-primary">{formatNumber(r.count ?? 0, locale)}</p>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function PipelineSection() {
  const t = useTranslations("admin.pipeline");
  return (
    <SectionCard title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">{t("schedulerLabel")}</span>
          <span className="text-text-secondary">{t.rich("schedulerText", { code: codeTag })}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">{t("queuesLabel")}</span>
          <NotUsedNote text={t("queuesText")} />
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 font-medium text-text-primary">{t("functionsLabel")}</span>
          <NotUsedNote text={t("functionsText")} />
        </div>
      </div>
    </SectionCard>
  );
}

function DataPlatformSection() {
  const t = useTranslations("admin.dataPlatform");
  return (
    <SectionCard title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-2 text-sm">
        <NotUsedNote text={t("bigQueryText")} />
        <NotUsedNote text={t("vertexText")} />
      </div>
    </SectionCard>
  );
}

function SecretsSection() {
  const t = useTranslations("admin.secrets");
  const { data, isLoading, isError } = useSecretsStatus();
  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading && <Skeleton className="h-32 rounded-panel" />}
      {isError && <p className="text-sm text-danger">{t("error")}</p>}
      {data && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(data.status).map(([key, set]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-control border border-border px-3 py-2 text-sm"
            >
              <span className="font-mono text-xs text-text-secondary">{key}</span>
              <span className={set ? "text-success" : "text-text-secondary"}>
                {set ? t("set") : t("missing")}
              </span>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

function runLogColumns(t: ReturnType<typeof useTranslations<"admin.logs.columns">>, locale: string): DataTableColumn<EngineRunLog & { id: string }>[] {
  return [
    {
      id: "startedAt",
      header: t("started"),
      cell: (r) => relativeTime(r.startedAt, locale),
      sortValue: (r) => r.startedAt,
    },
    {
      id: "duration",
      header: t("duration"),
      cell: (r) => `${formatNumber(r.durationMs / 1000, locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}s`,
      sortValue: (r) => r.durationMs,
    },
    { id: "fetched", header: t("fetched"), cell: (r) => formatNumber(r.totals.fetched, locale), sortValue: (r) => r.totals.fetched },
    { id: "written", header: t("written"), cell: (r) => formatNumber(r.totals.articlesWritten, locale), sortValue: (r) => r.totals.articlesWritten },
    { id: "rejected", header: t("rejected"), cell: (r) => formatNumber(r.totals.articlesRejected, locale), sortValue: (r) => r.totals.articlesRejected },
    {
      id: "claude",
      header: t("claude"),
      cell: (r) =>
        `${formatNumber(r.totals.claudeCallsSucceeded, locale)}/${formatNumber(r.totals.claudeCallsMade, locale)} ${t("ok")}`,
      sortValue: (r) => r.totals.claudeCallsMade,
    },
  ];
}

function LogsSection() {
  const t = useTranslations("admin.logs");
  const tColumns = useTranslations("admin.logs.columns");
  const locale = useLocale();
  const { data, isLoading, isError } = useAdminLogs();
  const rows = (data ?? []).map((r, i) => ({ ...r, id: `${r.startedAt}-${i}` }));

  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading && <Skeleton className="h-64 rounded-panel" />}
      {isError && <p className="text-sm text-danger">{t("error")}</p>}
      {data && data.length === 0 && (
        <p className="text-sm text-text-secondary">{t.rich("empty", { code: codeTag })}</p>
      )}
      {rows.length > 0 && (
        <DataTable
          columns={runLogColumns(tColumns, locale)}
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
  const t = useTranslations("admin.monitoring");
  const { data: connectors, isLoading } = useConnectorHealth();
  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading && <Skeleton className="h-40 rounded-panel" />}
      {connectors && connectors.length === 0 && (
        <p className="text-sm text-text-secondary">{t("empty")}</p>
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
  const t = useTranslations("admin.billing");
  return (
    <SectionCard title={t("title")} description={t("description")}>
      <div className="flex flex-col gap-2 text-sm text-text-secondary">
        <p>
          {t("firestoreBilled")}{" "}
          <a
            className="text-text-primary underline-offset-4 hover:underline"
            href="https://console.firebase.google.com/project/boxnewsbooster/usage"
            target="_blank"
            rel="noreferrer"
          >
            {t("firestoreLink")}
          </a>
          .
        </p>
        <p>
          {t("claudeBilled")}{" "}
          <a
            className="text-text-primary underline-offset-4 hover:underline"
            href="https://console.anthropic.com/settings/billing"
            target="_blank"
            rel="noreferrer"
          >
            {t("claudeLink")}
          </a>
          .
        </p>
      </div>
    </SectionCard>
  );
}

function DeploymentsSection() {
  const t = useTranslations("admin.deployments");
  const { data, isLoading } = useBuildInfo();
  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading && <Skeleton className="h-16 rounded-panel" />}
      {data && (
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-text-secondary">{t("commit")}</p>
            <p className="font-mono text-text-primary">{data.commit}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{t("branch")}</p>
            <p className="text-text-primary">{data.branch}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{t("nextVersion")}</p>
            <p className="text-text-primary">{data.nextVersion}</p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">{t("environment")}</p>
            <p className="text-text-primary">{data.env}</p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function AiProviderSection() {
  const t = useTranslations("admin.aiProvider");
  const { data, isLoading, isError } = useAiSettings();
  const update = useUpdateAiSettings();

  const [aiEnabled, setAiEnabled] = useState(false);
  const [provider, setProvider] = useState<AiProviderId>("ollama");
  const [ollamaModel, setOllamaModel] = useState<OllamaModelId>("qwen2.5:14b");

  // Sync local draft state whenever fresh server data lands (not on every
  // render -- this is a controlled form, not a mirror of the query cache).
  useEffect(() => {
    if (!data) return;
    setAiEnabled(data.aiEnabled);
    setProvider(data.provider);
    setOllamaModel(data.ollamaModel);
  }, [data]);

  const dirty =
    data &&
    (aiEnabled !== data.aiEnabled || provider !== data.provider || ollamaModel !== data.ollamaModel);

  function save() {
    update.mutate({ aiEnabled, provider, ollamaModel });
  }

  const effectiveSummary = !data
    ? null
    : !data.aiEnabled
      ? t("summaryOff")
      : data.provider === "claude"
        ? t("summaryClaude")
        : t("summaryOllama", { model: OLLAMA_MODEL_LABELS[data.ollamaModel] });

  return (
    <SectionCard title={t("title")} description={t("description")}>
      {isLoading && <Skeleton className="h-40 rounded-panel" />}
      {isError && <p className="text-sm text-danger">{t("error")}</p>}

      {data && (
        <div className="flex flex-col gap-4">
          {effectiveSummary && (
            <p className="text-sm text-text-secondary">{effectiveSummary}</p>
          )}

          <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-text-primary">
            <input
              type="checkbox"
              checked={aiEnabled}
              onChange={(e) => setAiEnabled(e.target.checked)}
              className="size-4 accent-text-primary"
            />
            {t("useAiModels")}
          </label>

          {aiEnabled && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ai-provider" className="text-xs text-text-secondary">
                  {t("providerLabel")}
                </label>
                <select
                  id="ai-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as AiProviderId)}
                  className={selectClass}
                >
                  <option value="ollama">{t("providerOllama")}</option>
                  <option value="claude">{t("providerClaude")}</option>
                </select>
              </div>

              {provider === "ollama" && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ollama-model" className="text-xs text-text-secondary">
                    {t("localModelLabel")}
                  </label>
                  <select
                    id="ollama-model"
                    value={ollamaModel}
                    onChange={(e) => setOllamaModel(e.target.value as OllamaModelId)}
                    className={selectClass}
                  >
                    {OLLAMA_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {OLLAMA_MODEL_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {aiEnabled && provider === "claude" && (
            <p className="flex items-start gap-1.5 text-sm text-warning">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {t("claudeWarning")}
            </p>
          )}

          {aiEnabled && provider === "claude" && !data.claudeEnabledEnv && (
            <p className="flex items-start gap-1.5 text-sm text-danger">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {t.rich("claudeEnvWarning", { code: codeTag })}
            </p>
          )}

          {aiEnabled && provider === "ollama" && (
            <p className="text-xs text-text-secondary">
              {t.rich("ollamaNote", { code: codeTag, model: ollamaModel })}
            </p>
          )}

          <div className="flex items-center gap-3">
            <Button size="sm" disabled={!dirty} loading={update.isPending} onClick={save}>
              {t("save")}
            </Button>
            {update.isError && (
              <span className="text-sm text-danger">{(update.error as Error).message}</span>
            )}
            {update.isSuccess && !dirty && (
              <span className="text-sm text-success">{t("saved")}</span>
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function AdminContent() {
  const t = useTranslations("admin");
  const { user } = useAuth();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-text-primary" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-text-primary">{t("title")}</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          {user?.email}
          <Button variant="secondary" size="sm" onClick={() => logout()}>
            <LogOut className="size-3.5" aria-hidden="true" />
            {t("signOut")}
          </Button>
        </div>
      </div>

      <HealthSection />
      <AiProviderSection />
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
