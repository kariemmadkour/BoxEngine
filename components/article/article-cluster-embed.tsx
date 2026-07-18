"use client";

import { useTranslations } from "next-intl";

import { ClusterGraph } from "@/components/clusters/cluster-graph";
import { ARTICLE_CLUSTER_MAP } from "@/lib/mock/article-cluster-map";
import { CLUSTER_GROUPS } from "@/lib/mock/clusters";

function ArticleClusterEmbed({ articleId }: { articleId: string }) {
  const t = useTranslations("article");
  const clusterId = ARTICLE_CLUSTER_MAP[articleId];
  const group = CLUSTER_GROUPS.find((g) => g.id === clusterId);
  if (!group) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-text-primary text-sm font-semibold">{t("storyCluster")}</p>
      <div className="h-72">
        <ClusterGraph
          timeCutoff="9999-12-31T23:59:59.000Z"
          groups={[group]}
          initialExpanded={[group.id]}
          showChrome={false}
        />
      </div>
    </div>
  );
}

export { ArticleClusterEmbed };
