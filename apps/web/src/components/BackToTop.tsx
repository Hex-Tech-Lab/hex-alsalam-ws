"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/AppIcon";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { motionTokens, springs } from "@/lib/motion-tokens";

export function BackToTop({ label = "Back to top" }: { label?: string }) {
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollUp = () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollUp}
          aria-label={label}
          title={label}
          initial={{ opacity: 0, y: reduce ? 0 : motionTokens.distance.sm, scale: reduce ? 1 : 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: reduce ? 0 : motionTokens.distance.sm, scale: reduce ? 1 : 0.92 }}
          transition={springs.snappy}
          whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
          className="fixed bottom-20 end-5 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-teal-800 shadow-lg backdrop-blur-md hover:border-teal-500 hover:bg-teal-50 md:bottom-6 print:hidden dark:border-slate-700 dark:bg-[#0f1d2e]/95 dark:text-teal-300 dark:hover:border-teal-400 dark:hover:bg-teal-950"
        >
          <Icon icon="lucide:arrow-up" width={18} height={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
