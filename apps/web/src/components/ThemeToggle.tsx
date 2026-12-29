"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@hex-alsalam/domain";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

const STORAGE_KEY = "alsalam-theme";
const listeners = new Set<() => void>();

const LABELS: Record<Locale, { toLight: string; toDark: string }> = {
  en: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
  ar: { toLight: "التبديل للوضع الفاتح", toDark: "التبديل للوضع الداكن" },
  fr: { toLight: "Passer au thème clair", toDark: "Passer au thème sombre" },
};

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const dark = e.newValue === "dark";
      document.documentElement.classList.toggle("dark", dark);
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot(): boolean {
  return false;
}

export function ThemeToggle({ locale = "en" }: { locale?: Locale }) {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const t = LABELS[locale];

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    for (const cb of listeners) cb();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? t.toLight : t.toDark}
      aria-pressed={isDark}
      title={isDark ? t.toLight : t.toDark}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-500 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-teal-400 dark:hover:text-amber-200"
    >
      <motion.span
        key={isDark ? "sun" : "moon"}
        initial={{ rotate: -45, opacity: 0.6, scale: 0.85 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-center"
      >
        <Icon icon={isDark ? "lucide:sun" : "lucide:moon"} width={17} height={17} />
      </motion.span>
    </button>
  );
}
