"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

export function RollingCounter({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduce) return;
    const ctrl = animate(Math.max(0, Math.floor(value * 0.35)), value, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [inView, reduce, value]);

  return (
    <p ref={ref} className={className}>
      {display}
    </p>
  );
}
