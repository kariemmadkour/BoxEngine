import type { SourceConfig } from "@/lib/schemas/source";
import type { Connector } from "@/lib/engine/types";
import { rssConnector } from "@/lib/engine/connectors/rss";
import { guardianConnector } from "@/lib/engine/connectors/api/guardian";
import { nytimesConnector } from "@/lib/engine/connectors/api/nytimes";
import { newsapiConnector } from "@/lib/engine/connectors/api/newsapi";
import { gnewsConnector } from "@/lib/engine/connectors/api/gnews";
import { currentsConnector } from "@/lib/engine/connectors/api/currents";
import { mediastackConnector } from "@/lib/engine/connectors/api/mediastack";

const API_CONNECTORS_BY_SOURCE_ID: Record<string, Connector> = {
  guardian: guardianConnector,
  nytimes: nytimesConnector,
  newsapi: newsapiConnector,
  gnews: gnewsConnector,
  currents: currentsConnector,
  mediastack: mediastackConnector,
};

export function resolveConnector(source: SourceConfig): Connector {
  if (source.connectorType === "rss") {
    return rssConnector;
  }
  const connector = API_CONNECTORS_BY_SOURCE_ID[source.id];
  if (!connector) {
    throw new Error(`No API connector registered for source ${source.id}`);
  }
  return connector;
}
