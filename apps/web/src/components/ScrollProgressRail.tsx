"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { springs } from "@/lib/motion-tokens";

/**
 * Ultra-thin GPU-composited scroll progress indicator (scaleX only — zero layout shift).
 * Automatically hides transforms under prefers-reduced-motion.
 */
export function ScrollProgressRail() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, springs.scrollRail);

  if (reduce) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: smoothScale }}
      className="h-[2px] w-full origin-left bg-gradient-to-r from-teal-600 via-teal-400 to-cyan-400 rtl:origin-right"
    />
  );
}
