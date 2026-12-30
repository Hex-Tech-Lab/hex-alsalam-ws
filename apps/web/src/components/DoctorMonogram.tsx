import type { Locale } from "@hex-alsalam/domain/types";

const PALETTES = [
  "bg-gradient-to-br from-teal-600 to-teal-800 text-white",
  "bg-gradient-to-br from-cyan-700 to-slate-800 text-white",
  "bg-gradient-to-br from-indigo-600 to-slate-800 text-white",
  "bg-gradient-to-br from-emerald-600 to-teal-800 text-white",
  "bg-gradient-to-br from-slate-600 to-slate-800 text-white",
  "bg-gradient-to-br from-sky-700 to-indigo-900 text-white",
];

function extractInitials(name: string, locale: Locale): string {
  const cleaned = name
    .replace(/^(Prof\.?\s*Dr\.?|Asst\.?\s*Prof\.?\s*Dr\.?|Dr\.?|Pr\.?\s*Dr\.?|Pr\.?|أ\.د\.|أ\.م\.د\.|د\.)\s*/i, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return locale === "ar" ? "ط" : "MD";
  if (locale === "ar") {
    const first = Array.from(parts[0])[0] ?? "ط";
    const last = parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? "") : "";
    return last ? `${first} ${last}` : first;
  }
  const first = (parts[0][0] ?? "").toUpperCase();
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "").toUpperCase() : "";
  return `${first}${last}` || "MD";
}

interface DoctorMonogramProps {
  docCd: number;
  name: string;
  locale: Locale;
  size?: "sm" | "md" | "lg";
}

export function DoctorMonogram({ docCd, name, locale, size = "md" }: DoctorMonogramProps) {
  const palette = PALETTES[Math.abs(docCd) % PALETTES.length];
  const initials = extractInitials(name, locale);
  const sizeClass =
    size === "lg"
      ? "text-4xl tracking-wider"
      : size === "sm"
        ? "text-base tracking-wide"
        : "text-lg tracking-wide";

  return (
    <div
      aria-hidden="true"
      className={`flex h-full w-full select-none items-center justify-center font-semibold ${palette} ${sizeClass}`}
    >
      <span>{initials}</span>
    </div>
  );
}
