"use client";

import "@xyflow/react/dist/style.css";

import { useMemo } from "react";
import {
  Background,
  Controls,
  Handle,
  type Node,
  type Edge,
  type NodeProps,
  Position,
  ReactFlow,
} from "@xyflow/react";
import type { Locale, OrgNode } from "@hex-alsalam/domain/types";
import { pickText } from "@hex-alsalam/domain/text";
import { Icon } from "@/components/AppIcon";
import { Link } from "@/i18n/navigation";

interface OrgStructureTreeProps {
  nodes: OrgNode[];
  locale: Locale;
  labels: {
    medicalDirector: string;
    viewProfile: string;
  };
}

interface OrgCardData extends Record<string, unknown> {
  node: OrgNode;
  locale: Locale;
  medicalDirectorLabel: string;
  viewProfileLabel: string;
}

function OrgFlowCard({ data }: NodeProps<Node<OrgCardData>>) {
  const { node, locale, medicalDirectorLabel, viewProfileLabel } = data;
  return (
    <div
      className={`w-[260px] rounded-2xl border p-4 shadow-xs ${
        node.isMedicalDirector
          ? "border-teal-500 bg-gradient-to-br from-teal-50 to-white dark:border-teal-400 dark:from-[#0c2b33] dark:to-[#0f1d2e]"
          : "border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0f1d2e]"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-teal-600" />
      <div className="flex items-start gap-2.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            node.isMedicalDirector
              ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <Icon
            icon={node.isMedicalDirector ? "lucide:shield-check" : "lucide:building-2"}
            width={18}
            height={18}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {pickText(node.unit, locale)}
          </p>
          <h3 className="text-sm font-semibold leading-snug text-slate-950 dark:text-white">
            {pickText(node.title, locale)}
          </h3>
        </div>
      </div>

      {node.isMedicalDirector && (
        <span className="tag-rect tag-emerald mt-2.5">{medicalDirectorLabel}</span>
      )}

      {node.holder && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs dark:border-slate-700">
          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
            {pickText(node.holder.name, locale)}
          </span>
          <Link
            href={`/doctors/${node.holder.docCd}`}
            className="nodrag inline-flex shrink-0 items-center gap-0.5 font-semibold text-teal-700 hover:underline dark:text-teal-300"
          >
            {viewProfileLabel}
            <Icon
              icon={locale === "ar" ? "lucide:arrow-up-left" : "lucide:arrow-up-right"}
              width={12}
              height={12}
            />
          </Link>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-teal-600" />
    </div>
  );
}

const NODE_TYPES = { orgCard: OrgFlowCard };

function buildFlowGraph(
  roots: OrgNode[],
  locale: Locale,
  labels: OrgStructureTreeProps["labels"]
): { flowNodes: Node<OrgCardData>[]; flowEdges: Edge[] } {
  const flowNodes: Node<OrgCardData>[] = [];
  const flowEdges: Edge[] = [];
  const levels = new Map<number, OrgNode[]>();

  const walk = (node: OrgNode, depth: number) => {
    const arr = levels.get(depth) ?? [];
    arr.push(node);
    levels.set(depth, arr);
    for (const child of node.children) {
      flowEdges.push({
        id: `${node.id}->${child.id}`,
        source: node.id,
        target: child.id,
        type: "smoothstep",
        style: { stroke: "#0f766e", strokeWidth: 2 },
      });
      walk(child, depth + 1);
    }
  };
  for (const r of roots) walk(r, 0);

  const COL_W = 290;
  const ROW_H = 185;
  for (const [depth, list] of levels.entries()) {
    const totalW = list.length * COL_W;
    list.forEach((node, idx) => {
      const x = idx * COL_W - totalW / 2 + 15;
      const y = depth * ROW_H;
      flowNodes.push({
        id: node.id,
        type: "orgCard",
        position: { x, y },
        draggable: false,
        data: {
          node,
          locale,
          medicalDirectorLabel: labels.medicalDirector,
          viewProfileLabel: labels.viewProfile,
        },
      });
    });
  }
  return { flowNodes, flowEdges };
}

function SemanticBranch({
  node,
  locale,
  labels,
  depth = 0,
}: {
  node: OrgNode;
  locale: Locale;
  labels: OrgStructureTreeProps["labels"];
  depth?: number;
}) {
  return (
    <div className={depth > 0 ? "ms-5 border-s-2 border-teal-200 ps-4 dark:border-teal-800" : ""}>
      <div
        className={`rounded-2xl border p-4 ${
          node.isMedicalDirector
            ? "border-teal-400 bg-teal-50/70 dark:border-teal-700 dark:bg-[#0c2b33]"
            : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1d2e]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {pickText(node.unit, locale)}
            </p>
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
              {pickText(node.title, locale)}
            </h3>
            {node.holder && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-medium">{pickText(node.holder.name, locale)}</span>
                <Link
                  href={`/doctors/${node.holder.docCd}`}
                  className="font-semibold text-teal-700 hover:underline dark:text-teal-300"
                >
                  {labels.viewProfile}
                </Link>
              </div>
            )}
          </div>
          {node.isMedicalDirector && (
            <span className="tag-rect tag-emerald">{labels.medicalDirector}</span>
          )}
        </div>
      </div>
      {node.children.length > 0 && (
        <div className="mt-3 space-y-3">
          {node.children.map((child) => (
            <SemanticBranch
              key={child.id}
              node={child}
              locale={locale}
              labels={labels}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgStructureTree({ nodes, locale, labels }: OrgStructureTreeProps) {
  const { flowNodes, flowEdges } = useMemo(
    () => buildFlowGraph(nodes, locale, labels),
    [nodes, locale, labels]
  );

  return (
    <div>
      {/* Interactive zoom/pan diagram (desktop & tablet; print hides canvas) */}
      <div className="hidden h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 md:block print:hidden dark:border-slate-800 dark:bg-[#07111c]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          preventScrolling={false}
          zoomOnScroll={false}
          nodesDraggable={false}
          nodesConnectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={22} size={1} color="#94a3b8" className="opacity-25" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {/* Semantic accessible fallback for mobile & print */}
      <div className="space-y-4 md:hidden print:block">
        {nodes.map((root) => (
          <SemanticBranch key={root.id} node={root} locale={locale} labels={labels} />
        ))}
      </div>
    </div>
  );
}
