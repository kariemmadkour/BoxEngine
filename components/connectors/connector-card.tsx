"use client";

import { AlertCircle, Clock, Rss, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { GlassCard } from "@/components/shared/glass-card";
import { RateLimitMeter } from "@/components/shared/rate-limit-meter";
import { StatusChip } from "@/components/shared/status-chip";
import type { ConnectorHealth } from "@/lib/mock/connectors";
import { formatNumber } from "@/lib/utils/format-number";
import { relativeTime } from "@/lib/utils/relative-time";

function ConnectorCard({ connector }: { connector: ConnectorHealth }) {
  const t = useTranslations("connectors");
  const locale = useLocale();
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
          label={t(`status.${connector.status}`)}
        />
      </div>

      <div className="text-text-secondary flex flex-wrap items-center gap-3 text-xs">
        <span className="inline-flex items-center gap-1">
          <Rss className="size-3" aria-hidden="true" />
          {connector.connectorType.toUpperCase()}
        </span>
        <span className="inline-flex items-center gap-1">
          <Zap className="size-3" aria-hidden="true" />
          {formatNumber(connector.latencyMs, locale)}ms
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" aria-hidden="true" />
          {relativeTime(connector.lastSyncAt, locale)}
        </span>
        <span>v{connector.version}</span>
      </div>

      <RateLimitMeter
        label={t("rateLimit")}
        used={connector.rateLimitUsed}
        limit={connector.rateLimitTotal}
      />

      <div className="text-text-secondary flex items-center justify-between text-xs">
        <span>{t("requestsToday", { count: formatNumber(connector.requestsToday, locale) })}</span>
        {connector.errorsToday > 0 && (
          <span className="text-danger inline-flex items-center gap-1">
            <AlertCircle className="size-3" aria-hidden="true" />
            {t("errorsToday", { count: formatNumber(connector.errorsToday, locale) })}
          </span>
        )}
      </div>
    </GlassCard>
  );
}

export { ConnectorCard };
