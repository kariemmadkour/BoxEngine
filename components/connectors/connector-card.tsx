import { AlertCircle, Clock, Rss, Zap } from "lucide-react";

import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { StatusChip } from "@/components/shared/status-chip";
import type { ConnectorHealth } from "@/lib/mock/connectors";
import { relativeTime } from "@/lib/utils/relative-time";

const statusLabel = {
  success: "Healthy",
  warning: "Degraded",
  danger: "Down",
} as const;

function ConnectorCard({ connector }: { connector: ConnectorHealth }) {
  return (
    <GlassCard interactive className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <p className="text-text-primary text-sm font-semibold">
            {connector.name}
          </p>
          <p className="text-text-secondary text-xs">{connector.provider}</p>
        </div>
        <StatusChip
          status={connector.status}
          label={statusLabel[connector.status]}
        />
      </div>

      <div className="text-text-secondary flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1">
          <Rss className="size-3" aria-hidden="true" />
          {connector.connectorType.toUpperCase()}
        </span>
        <span className="inline-flex items-center gap-1">
          <Zap className="size-3" aria-hidden="true" />
          {connector.latencyMs}ms
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden="true" />
          {relativeTime(connector.lastSyncAt)}
        </span>
        <span>v{connector.version}</span>
      </div>

      <RateLimitMeter
        label="Rate limit"
        used={connector.rateLimitUsed}
        limit={connector.rateLimitTotal}
      />

      <div className="text-text-secondary flex items-center justify-between text-xs">
        <span>{connector.requestsToday.toLocaleString()} requests today</span>
        {connector.errorsToday > 0 && (
          <span className="text-danger inline-flex items-center gap-1">
            <AlertCircle className="size-3" aria-hidden="true" />
            {connector.errorsToday} errors
          </span>
        )}
      </div>
    </GlassCard>
  );
}

export { ConnectorCard };
