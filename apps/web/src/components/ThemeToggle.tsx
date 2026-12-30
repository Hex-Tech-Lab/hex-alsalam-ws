"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Locale } from "@hex-alsalam/domain/types";
import { Icon } from "@/components/AppIcon";
import { motion } from "framer-motion";

const STORAGE_KEY = "alsalam-theme";
const listeners = new Set<() => void>();

const LABELS: Record<Locale, { toLight: string; toDark: string }> = {
  en: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
  ar: { toLight: "التبديل للوضع الفاتح", toDark: "التبديل للوضع الداكن" },
  fr: { toLight: "Passer au thème clair", toDark: "Passer au thème sombre" },
};

function readPreferredDark(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

function applyPreferredTheme() {
  if (typeof document === "undefined") return;
  const shouldBeDark = readPreferredDark();
  if (document.documentElement.classList.contains("dark") !== shouldBeDark) {
    document.documentElement.classList.toggle("dark", shouldBeDark);
    for (const cb of listeners) cb();
  }
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyPreferredTheme();
      cb();
    }
  };
  const onPageShow = () => applyPreferredTheme();
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onPageShow);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onPageShow);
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

  // Guard against Next.js App Router [locale] navigations overwriting <html className> and stripping `.dark`.
  useEffect(() => {
    applyPreferredTheme();
    const obs = new MutationObserver(() => {
      const wantDark = readPreferredDark();
      if (document.documentElement.classList.contains("dark") !== wantDark) {
        document.documentElement.classList.toggle("dark", wantDark);
        for (const cb of listeners) cb();
      }
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    document.documentElement.classList.toggle("dark", next);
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
