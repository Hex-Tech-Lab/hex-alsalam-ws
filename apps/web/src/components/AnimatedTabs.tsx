"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface AnimatedTabItem {
  id: string;
  label: string;
}

interface AnimatedTabsProps {
  items: AnimatedTabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

/**
 * Adapted from 21st.dev #1115 (Motion Primitives Animated Tabs) directly onto
 * Tailwind v4 + existing Framer Motion (zero shadcn/ui, zero new dependencies).
 */
export function AnimatedTabs({ items, value, onChange, className = "" }: AnimatedTabsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const groupId = useId();
  const highlightId = hoveredId ?? value;

  return (
    <div
      role="tablist"
      onMouseLeave={() => setHoveredId(null)}
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#0f1d2e] ${className}`}
    >
      {items.map((item) => {
        const isActive = value === item.id;
        const isHighlighted = highlightId === item.id;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onMouseEnter={() => setHoveredId(item.id)}
            onClick={() => onChange(item.id)}
            className={`relative min-h-9 rounded-lg px-3.5 text-sm font-medium transition-colors ${
              isActive
                ? "text-white dark:text-teal-950"
                : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <AnimatePresence initial={false}>
              {isHighlighted && (
                <motion.span
                  layoutId={`alsalam-tab-bg-${groupId}`}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-lg ${
                    isActive
                      ? "bg-teal-700 dark:bg-teal-400"
                      : "bg-slate-100 dark:bg-slate-800"
                  }`}
                />
              )}
            </AnimatePresence>
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
