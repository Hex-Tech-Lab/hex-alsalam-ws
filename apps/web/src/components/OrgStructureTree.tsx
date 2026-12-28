"use client";

import type { Locale, OrgNode } from "@hex-alsalam/domain";
import { pickText } from "@hex-alsalam/domain";
import { Badge } from "@astryxdesign/core/Badge";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";

interface OrgStructureTreeProps {
  nodes: OrgNode[];
  locale: Locale;
  labels: {
    provenanceFounder: string;
    provenancePending: string;
    vacantSlot: string;
    badgeMedicalDirector: string;
    viewProfile: string;
  };
}

function OrgBranch({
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
  const isFounderVerified = node.provenance === "founder_provided";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3, delay: depth * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={depth > 0 ? "ms-5 border-s-2 border-teal-200 ps-5" : ""}
    >
      <div
        className={`rounded-2xl border p-5 transition-colors ${
          node.isMedicalDirector
            ? "border-teal-400 bg-gradient-to-br from-teal-50/90 to-white shadow-sm"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                node.isMedicalDirector
                  ? "bg-teal-700 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <Icon
                icon={node.isMedicalDirector ? "lucide:shield-check" : "lucide:building-2"}
                width={20}
                height={20}
              />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {pickText(node.unit, locale)}
              </p>
              <h3 className="text-base font-semibold text-slate-950">
                {pickText(node.title, locale)}
              </h3>
              {node.holder ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-700">
                  <span>{pickText(node.holder.name, locale)}</span>
                  <span className="text-xs text-slate-400">#{node.holder.docCd}</span>
                  <Link
                    href={`/doctors/${node.holder.docCd}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900"
                  >
                    {labels.viewProfile}
                    <Icon icon="lucide:arrow-up-right" width={13} height={13} />
                  </Link>
                </div>
              ) : (
                <p className="mt-1 text-sm italic text-slate-400">{labels.vacantSlot}</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {node.isMedicalDirector && (
              <Badge label={labels.badgeMedicalDirector} variant="success" />
            )}
            <Badge
              label={isFounderVerified ? labels.provenanceFounder : labels.provenancePending}
              variant={isFounderVerified ? "info" : "neutral"}
            />
          </div>
        </div>
        {node.note && (
          <p className="mt-3 text-xs leading-relaxed text-slate-500">{node.note}</p>
        )}
      </div>

      {node.children.length > 0 && (
        <div className="mt-4 space-y-4">
          {node.children.map((child) => (
            <OrgBranch
              key={child.id}
              node={child}
              locale={locale}
              labels={labels}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}

export function OrgStructureTree({ nodes, locale, labels }: OrgStructureTreeProps) {
  return (
    <div className="space-y-4">
      {nodes.map((root) => (
        <OrgBranch key={root.id} node={root} locale={locale} labels={labels} />
      ))}
    </div>
  );
}
