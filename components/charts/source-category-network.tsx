"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import ReactFlow, { Background, BackgroundVariant, Controls, type Edge, type Node } from "reactflow";

import { getCategoryIdByLabel, getCategory } from "@/config/categories";
import type { FlowLink } from "@/lib/hooks/use-analytics";

import "reactflow/dist/style.css";

interface SourceCategoryNetworkProps {
  links: FlowLink[];
}

const ROW_SPACING = 56;

/** Bipartite graph: publishers on the left, categories on the right, edge
 * width encodes real article-count weight between them. */
function SourceCategoryNetwork({ links }: SourceCategoryNetworkProps) {
  const tCategories = useTranslations("categories");
  const { nodes, edges } = useMemo(() => {
    const sources = Array.from(new Set(links.map((l) => l.source))).slice(0, 12);
    const categories = Array.from(new Set(links.map((l) => l.target)));
    const maxCount = Math.max(1, ...links.map((l) => l.count));

    const sourceNodes: Node[] = sources.map((s, i) => ({
      id: `src-${s}`,
      position: { x: 0, y: i * ROW_SPACING },
      data: { label: s },
      draggable: false,
      style: {
        background: "var(--surface-solid)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        color: "var(--text-primary)",
        fontSize: 12,
        padding: 6,
        width: 160,
      },
    }));

    const categoryNodes: Node[] = categories.map((c, i) => {
      const id = getCategoryIdByLabel(c);
      const token = getCategory(id).token;
      return {
        id: `cat-${c}`,
        position: { x: 420, y: i * ROW_SPACING },
        data: { label: tCategories(id) },
        draggable: false,
        style: {
          background: `var(--${token})`,
          border: "none",
          borderRadius: 8,
          color: "var(--bg)",
          fontSize: 12,
          fontWeight: 600,
          padding: 6,
          width: 140,
        },
      };
    });

    const flowEdges: Edge[] = links
      .filter((l) => sources.includes(l.source))
      .map((l) => ({
        id: `${l.source}->${l.target}`,
        source: `src-${l.source}`,
        target: `cat-${l.target}`,
        style: { stroke: "var(--border)", strokeWidth: 1 + (l.count / maxCount) * 5 },
        animated: false,
      }));

    return { nodes: [...sourceNodes, ...categoryNodes], edges: flowEdges };
  }, [links]);

  return (
    <div className="h-96 w-full overflow-hidden rounded-panel border border-border">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        nodesConnectable={false}
        elementsSelectable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} color="var(--border)" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export { SourceCategoryNetwork };
