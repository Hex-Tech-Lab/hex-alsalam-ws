"use client";

import { useRef, useState } from "react";
import type { HistoryMilestone, Locale } from "@hex-alsalam/domain/types";
import { pickText } from "@hex-alsalam/domain/text";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Icon } from "@/components/AppIcon";

interface HeritageScrollTimelineProps {
  title: string;
  subtitle: string;
  milestones: HistoryMilestone[];
  locale: Locale;
}

const SPOTLIGHT_COPY: Record<Locale, { badge: string; prev: string; next: string }> = {
  en: { badge: "Milestone", prev: "Previous era", next: "Next era" },
  ar: { badge: "محطة تاريخية", prev: "الفترة السابقة", next: "الفترة التالية" },
  fr: { badge: "Étape clé", prev: "Période précédente", next: "Période suivante" },
};

/**
 * Editorial sticky scroll-scrubbed Heritage timeline (1982 -> 2026) enhanced with
 * an interactive year-selector spotlight adapted from 21st.dev #28276 directly onto
 * Tailwind v4 + Framer Motion + AppIcon (zero shadcn/ui, zero new npm deps).
 */
export function HeritageScrollTimeline({
  title,
  subtitle,
  milestones,
  locale,
}: HeritageScrollTimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 65%"],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const headingY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const copy = SPOTLIGHT_COPY[locale];
  const active = milestones[activeIndex] ?? milestones[0];
  const isRtl = locale === "ar";

  const step = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + milestones.length) % milestones.length);
  };

  return (
    <section
      ref={sectionRef}
      className="relative border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#0b1624]"
    >
      <div className="mx-auto max-w-6xl px-5">
        {/* Interactive Year-Selector Spotlight (21st.dev #28276 native adaptation) */}
        <div className="mb-14 rounded-3xl border border-slate-200 bg-slate-50/90 p-6 md:p-10 dark:border-slate-800 dark:bg-[#0f1d2e]">
          <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr]">
            {/* Year Rail */}
            <div
              role="tablist"
              aria-label={title}
              className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {milestones.map((m, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={m.year}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveIndex(idx)}
                    className={`min-h-11 shrink-0 rounded-lg border px-4 font-mono text-sm font-semibold tabular-nums transition ${
                      selected
                        ? "border-teal-700 bg-teal-700 text-white shadow-xs dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950"
                        : "border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-900 dark:border-slate-700 dark:bg-[#0b1624] dark:text-slate-300 dark:hover:border-teal-400"
                    }`}
                  >
                    {m.year}
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Stage */}
            <div className="min-h-[210px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.year}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, x: isRtl ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: isRtl ? 18 : -18 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
                >
                  <div className="max-w-2xl">
                    <span className="tag-rect tag-teal">{copy.badge}</span>
                    <div className="font-display mt-3 text-5xl font-semibold tracking-tight text-teal-800 tabular-nums md:text-6xl dark:text-teal-300">
                      {active.year}
                    </div>
                    <h3 className="font-heading mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
                      {pickText(active.title, locale)}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 md:text-base dark:text-slate-300">
                      {pickText(active.detail, locale)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label={copy.prev}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-900 dark:border-slate-700 dark:bg-[#0b1624] dark:text-slate-200 dark:hover:border-teal-400"
                    >
                      <Icon icon={isRtl ? "lucide:arrow-right" : "lucide:arrow-left"} width={18} height={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label={copy.next}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-900 dark:border-slate-700 dark:bg-[#0b1624] dark:text-slate-200 dark:hover:border-teal-400"
                    >
                      <Icon icon={isRtl ? "lucide:arrow-left" : "lucide:arrow-right"} width={18} height={18} />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Sticky Editorial Header + Scroll-Scrubbed Spine */}
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.3fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <motion.div style={reduce ? undefined : { y: headingY }}>
              <span className="tag-rect tag-teal">1982 — 2026</span>
              <h2 className="font-heading mt-4 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl dark:text-white">
                {title}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {subtitle}
              </p>
              <div className="mt-8 hidden h-1 w-40 overflow-hidden rounded-full bg-slate-200 lg:block dark:bg-slate-800">
                <motion.div
                  style={{ scaleX: reduce ? 1 : spineScale }}
                  className="h-full origin-left bg-gradient-to-r from-teal-700 to-cyan-400 rtl:origin-right"
                />
              </div>
            </motion.div>
          </div>

          <div className="relative ps-8">
            <div className="absolute bottom-2 start-2.5 top-2 w-[2px] bg-slate-200 dark:bg-slate-800" />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: reduce ? 1 : spineScale }}
              className="absolute bottom-2 start-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-teal-600 via-teal-400 to-cyan-400"
            />

            <div className="space-y-8">
              {milestones.map((m, idx) => (
                <motion.article
                  key={m.year}
                  onClick={() => setActiveIndex(idx)}
                  initial={{
                    opacity: reduce ? 1 : 0,
                    y: reduce ? 0 : 28,
                    scale: reduce ? 1 : 0.97,
                  }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative cursor-pointer rounded-2xl border p-6 shadow-xs transition hover:-translate-y-0.5 ${
                    idx === activeIndex
                      ? "border-teal-500 bg-teal-50/50 dark:border-teal-400 dark:bg-[#0c2b33]/70"
                      : "border-slate-200 bg-slate-50 hover:border-teal-400 dark:border-slate-800 dark:bg-[#0f1d2e]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -start-[29px] top-7 h-3.5 w-3.5 rounded-full border-2 border-white bg-teal-600 shadow-sm dark:border-[#0b1624] dark:bg-teal-400"
                  />
                  <span className="font-mono text-xs font-semibold tracking-wider text-teal-800 dark:text-teal-300">
                    {m.year}
                  </span>
                  <h3 className="font-heading mt-2 text-lg font-semibold text-slate-950 dark:text-white">
                    {pickText(m.title, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {pickText(m.detail, locale)}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
