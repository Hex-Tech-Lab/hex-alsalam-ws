"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface LazySectionProps {
  id?: string;
  className?: string;
  rootMargin?: string;
  minHeight?: number;
  forceMount?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Staggers below-the-fold client subtree mounting until close to the viewport.
 * Mounts immediately when targeted by URL hash or forceMount (e.g., scroll restore).
 */
export function LazySection({
  id,
  className,
  rootMargin = "400px 0px",
  minHeight = 220,
  forceMount = false,
  fallback,
  children,
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(forceMount);

  useEffect(() => {
    if (ready) return;
    if (id && typeof window !== "undefined" && window.location.hash === `#${id}`) {
      const t = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(t);
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready, id, rootMargin]);

  return (
    <div id={id} ref={ref} className={className} style={ready ? undefined : { minHeight }}>
      {ready ? children : (fallback ?? <div className="h-full w-full animate-pulse rounded-2xl bg-slate-200/40 dark:bg-slate-800/40" aria-hidden="true" />)}
    </div>
  );
}
