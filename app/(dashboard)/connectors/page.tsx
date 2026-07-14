import { Plug } from "lucide-react";

import { ConnectorCard } from "@/components/connectors/connector-card";
import { CONNECTOR_HEALTH } from "@/lib/mock/connectors";

export default function ConnectorsPage() {
  const healthy = CONNECTOR_HEALTH.filter((c) => c.status === "success").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <Plug className="text-text-primary size-5" aria-hidden="true" />
        <h1 className="text-text-primary text-xl font-semibold">Connectors</h1>
        <span className="text-text-secondary text-sm">
          {healthy}/{CONNECTOR_HEALTH.length} healthy
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CONNECTOR_HEALTH.map((connector) => (
          <ConnectorCard key={connector.sourceId} connector={connector} />
        ))}
      </div>
    </div>
  );
}
