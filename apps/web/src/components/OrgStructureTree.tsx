"use client";

import type { Locale, OrgNode } from "@hex-alsalam/domain";
import { pickText } from "@hex-alsalam/domain";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";

interface OrgStructureTreeProps {
  nodes: OrgNode[];
  locale: Locale;
  labels: {
    medicalDirector: string;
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.28, delay: depth * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={depth > 0 ? "ms-5 border-s-2 border-teal-200 ps-5" : ""}
    >
      <div
        className={`rounded-2xl border p-5 transition-colors ${
          node.isMedicalDirector
            ? "border-teal-400 bg-gradient-to-br from-teal-50/90 to-white shadow-xs"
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
              <p className="text-xs font-medium text-slate-500">
                {pickText(node.unit, locale)}
              </p>
              <h3 className="text-base font-semibold text-slate-950">
                {pickText(node.title, locale)}
              </h3>
              {node.holder && (
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-700">
                  <span className="font-medium">{pickText(node.holder.name, locale)}</span>
                  <Link
                    href={`/doctors/${node.holder.docCd}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                  >
                    {labels.viewProfile}
                    <Icon
                      icon={locale === "ar" ? "lucide:arrow-up-left" : "lucide:arrow-up-right"}
                      width={13}
                      height={13}
                    />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {node.isMedicalDirector && (
            <span className="tag-rect tag-emerald">{labels.medicalDirector}</span>
          )}
        </div>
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
