"use client";

import { Plug } from "lucide-react";

import { ConnectorCard } from "@/components/connectors/connector-card";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useConnectorHealth } from "@/lib/hooks/use-sources";

export default function ConnectorsPage() {
  const { data: connectors, isLoading, isError } = useConnectorHealth();
  const healthy = connectors?.filter((c) => c.status === "success").length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Plug className="size-5 text-text-primary" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-text-primary">Connectors</h1>
        {connectors && (
          <span className="text-sm text-text-secondary">
            {healthy}/{connectors.length} healthy
          </span>
        )}
      </div>

      {isError && (
        <ErrorState
          title="Couldn't load connectors"
          description="Failed to read the sources collection from Firestore."
        />
      )}

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-panel" />
          ))}
        </div>
      )}

      {connectors && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {connectors.map((connector) => (
            <ConnectorCard key={connector.sourceId} connector={connector} />
          ))}
        </div>
      )}
    </div>
  );
}
