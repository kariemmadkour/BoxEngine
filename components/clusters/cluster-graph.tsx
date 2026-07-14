"use client";

import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  type Edge,
  type Node,
} from "reactflow";
import { useMemo, useState } from "react";

import {
  ArticleNode,
  type ArticleNodeData,
} from "@/components/clusters/article-node";
import {
  ClusterNode,
  type ClusterNodeData,
} from "@/components/clusters/cluster-node";
import { getCategory, getCategoryIdByLabel } from "@/config/categories";
import {
  CLUSTER_GROUPS,
  nodesForCluster,
  type ClusterGroup,
} from "@/lib/mock/clusters";

import "reactflow/dist/style.css";

const nodeTypes = { clusterNode: ClusterNode, articleNode: ArticleNode };

const COLS = 5;
const COL_SPACING = 320;
const ROW_SPACING = 260;
const CHILD_RADIUS = 190;

interface ClusterGraphProps {
  /** Only articles published at or before this cut-off are shown when a cluster is expanded. */
  timeCutoff: string;
  onSelectCluster?: (clusterId: string) => void;
  /** Defaults to every cluster; pass a single-group array for a scoped embed. */
  groups?: ClusterGroup[];
  /** Clusters expanded on mount — used by the scoped embed to start pre-opened. */
  initialExpanded?: string[];
  /** Hides Controls/MiniMap for compact embedded use. */
  showChrome?: boolean;
}

/** Cluster (parent) nodes are always rendered; article children only mount once
 * their cluster is expanded — this is the "collapsed rendering" that keeps 200+
 * mock nodes worth of data smooth by default. */
function ClusterGraph({
  timeCutoff,
  onSelectCluster,
  groups = CLUSTER_GROUPS,
  initialExpanded = [],
  showChrome = true,
}: ClusterGraphProps) {
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(initialExpanded),
  );

  function toggle(clusterId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(clusterId)) next.delete(clusterId);
      else next.add(clusterId);
      return next;
    });
    onSelectCluster?.(clusterId);
  }

  const { nodes, edges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    groups.forEach((group, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const cx = col * COL_SPACING;
      const cy = row * ROW_SPACING;
      const isExpanded = expanded.has(group.id);

      const data: ClusterNodeData = {
        group,
        expanded: isExpanded,
        onToggle: toggle,
      };
      nodes.push({
        id: group.id,
        type: "clusterNode",
        position: { x: cx, y: cy },
        data,
      });

      if (!isExpanded) return;

      const articles = nodesForCluster(group.id).filter(
        (a) => a.publishedAt <= timeCutoff,
      );
      const count = articles.length || 1;
      articles.forEach((article, ai) => {
        const angle = (ai / count) * Math.PI * 2;
        const ax = cx + Math.cos(angle) * CHILD_RADIUS;
        const ay = cy + 140 + Math.sin(angle) * CHILD_RADIUS;
        const articleData: ArticleNodeData = { article };
        nodes.push({
          id: article.id,
          type: "articleNode",
          position: { x: ax, y: ay },
          data: articleData,
        });
        const categoryDef = getCategory(getCategoryIdByLabel(article.category));
        edges.push({
          id: `${group.id}-${article.id}`,
          source: group.id,
          target: article.id,
          style: { stroke: `var(--${categoryDef.token})`, opacity: 0.35 },
        });
      });
    });

    return { nodes, edges };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, timeCutoff, groups]);

  return (
    <div className="rounded-panel border-border h-full w-full overflow-hidden border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border)"
        />
        {showChrome && <Controls showInteractive={false} />}
        {showChrome && (
          <MiniMap
            pannable
            zoomable
            maskColor="color-mix(in srgb, var(--bg) 70%, transparent)"
            nodeColor={(n) => {
              const d = n.data as ClusterNodeData | ArticleNodeData;
              const category =
                "group" in d ? d.group.category : d.article.category;
              const categoryDef = getCategory(getCategoryIdByLabel(category));
              return `var(--${categoryDef.token})`;
            }}
          />
        )}
      </ReactFlow>
    </div>
  );
}

export { ClusterGraph };
