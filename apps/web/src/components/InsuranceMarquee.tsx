"use client";

import type { Contractor, Locale } from "@hex-alsalam/domain/types";
import { pickText } from "@hex-alsalam/domain/text";

interface InsuranceMarqueeProps {
  contractors: Contractor[];
  locale: Locale;
  onSelect: (contractor: Contractor) => void;
}

/**
 * Adapted from 21st.dev #18221 (Logo Marquee) onto pure Tailwind v4 + CSS keyframes
 * (zero motion/react, zero react-use-measure, zero shadcn/ui, zero new dependencies).
 * Pauses smoothly on hover/focus and honors prefers-reduced-motion.
 */
export function InsuranceMarquee({ contractors, locale, onSelect }: InsuranceMarqueeProps) {
  const sample = contractors.slice(0, 18);
  if (sample.length === 0) return null;

  const track = [...sample, ...sample];

  return (
    <div
      dir="ltr"
      aria-label="Accepted insurance partners"
      className="group relative mt-6 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
    >
      <div className="alsalam-marquee flex w-max items-center gap-4 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {track.map((c, idx) => (
          <button
            key={`${c.slug}-${idx}`}
            type="button"
            onClick={() => onSelect(c)}
            title={pickText(c.name, locale)}
            className="flex h-14 w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs transition hover:border-teal-500 dark:border-slate-700"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.logoUrl}
              alt={pickText(c.name, locale)}
              loading="lazy"
              decoding="async"
              className="max-h-9 w-full object-contain"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
