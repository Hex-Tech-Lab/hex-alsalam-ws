"use client";

import { useRef } from "react";
import type { HistoryMilestone, Locale } from "@hex-alsalam/domain";
import { pickText } from "@hex-alsalam/domain";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

interface HeritageScrollTimelineProps {
  title: string;
  subtitle: string;
  milestones: HistoryMilestone[];
  locale: Locale;
}

/**
 * Editorial sticky scroll-scrubbed Heritage timeline (1982 -> 2026).
 * Uses a continuous GPU-only scaleY progress spine linked to scroll position
 * plus staggered slide/scale milestone reveals.
 */
export function HeritageScrollTimeline({
  title,
  subtitle,
  milestones,
  locale,
}: HeritageScrollTimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 65%"],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const headingY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  return (
    <section
      id="history"
      ref={sectionRef}
      className="relative border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-[#0b1624]"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[0.9fr_1.3fr]">
        {/* Sticky Editorial Header */}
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

        {/* Scroll-Scrubbed Vertical Timeline Spine + Milestones */}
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
                className="relative rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-400 dark:border-slate-800 dark:bg-[#0f1d2e]"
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
    </section>
  );
}
