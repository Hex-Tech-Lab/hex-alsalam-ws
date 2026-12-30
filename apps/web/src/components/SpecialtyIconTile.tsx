"use client";

import { Icon } from "@/components/AppIcon";

interface SpecialtyMeta {
  icon: string;
  accent: string;
  category: string;
}

const DEFAULT_META: SpecialtyMeta = {
  icon: "lucide:hospital",
  accent: "from-teal-500/18 via-cyan-500/10 to-slate-100 text-teal-800 dark:from-teal-500/22 dark:via-cyan-500/10 dark:to-slate-900/90 dark:text-teal-200",
  category: "CLINIC",
};

function resolveSpecialtyMeta(titleEn: string, type: "clinic" | "service"): SpecialtyMeta {
  const s = titleEn.toLowerCase();
  if (/\b(dent|oral|maxillo)/.test(s)) {
    return {
      icon: "lucide:smile",
      accent:
        "from-emerald-500/16 via-teal-500/8 to-slate-100 text-emerald-900 dark:from-emerald-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-emerald-200",
      category: "DENTAL CARE",
    };
  }
  if (/cardio|heart|vascular/.test(s)) {
    return {
      icon: "lucide:heart-pulse",
      accent:
        "from-rose-500/16 via-teal-500/8 to-slate-100 text-rose-800 dark:from-rose-500/22 dark:via-rose-900/10 dark:to-slate-900/90 dark:text-rose-200",
      category: type === "service" ? "DIAGNOSTIC" : "HEART & VASCULAR",
    };
  }
  if (/neuro|brain|psych|spine|spinal/.test(s)) {
    return {
      icon: "lucide:brain",
      accent:
        "from-indigo-500/16 via-cyan-500/8 to-slate-100 text-indigo-800 dark:from-indigo-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-indigo-200",
      category: "NEURO & SPINE",
    };
  }
  if (/ortho|bone|joint|rheumat|hand|microsurg|physical|rehab|pain/.test(s)) {
    return {
      icon: "lucide:bone",
      accent:
        "from-sky-500/16 via-teal-500/8 to-slate-100 text-sky-900 dark:from-sky-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-sky-200",
      category: "MUSCULOSKELETAL",
    };
  }
  if (/pediatr|child|neonat/.test(s)) {
    return {
      icon: "lucide:baby",
      accent:
        "from-amber-500/18 via-teal-500/8 to-slate-100 text-amber-900 dark:from-amber-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-amber-200",
      category: "PEDIATRICS",
    };
  }
  if (/gyn|obstet|matern|women|fertil|ivf/.test(s)) {
    return {
      icon: "lucide:heart",
      accent:
        "from-pink-500/14 via-teal-500/8 to-slate-100 text-pink-900 dark:from-pink-500/20 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-pink-200",
      category: "WOMEN'S CARE",
    };
  }
  if (/ophthal|eye/.test(s)) {
    return {
      icon: "lucide:eye",
      accent:
        "from-cyan-500/18 via-teal-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      category: "OPHTHALMOLOGY",
    };
  }
  if (/\bent\b|\b(ear|nose|throat|phoni|audiol|speech|otolaryng)/.test(s)) {
    return {
      icon: "lucide:ear",
      accent:
        "from-teal-500/18 via-emerald-500/8 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      category: "ENT & SPEECH",
    };
  }
  if (/oncol|tumor|cancer/.test(s)) {
    return {
      icon: "lucide:ribbon",
      accent:
        "from-violet-500/16 via-teal-500/8 to-slate-100 text-violet-900 dark:from-violet-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-violet-200",
      category: "ONCOLOGY",
    };
  }
  if (/urol|kidney|nephr|dialys/.test(s)) {
    return {
      icon: "lucide:droplets",
      accent:
        "from-blue-500/16 via-cyan-500/8 to-slate-100 text-blue-900 dark:from-blue-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-blue-200",
      category: "RENAL & UROLOGY",
    };
  }
  if (/gastro|hepato|liver|endoscop|digest/.test(s)) {
    return {
      icon: "lucide:activity",
      accent:
        "from-teal-500/16 via-sky-500/8 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      category: "DIGESTIVE & LIVER",
    };
  }
  if (/chest|pulmo|respir|thorac|asthma/.test(s)) {
    return {
      icon: "lucide:wind",
      accent:
        "from-cyan-500/16 via-blue-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      category: "RESPIRATORY",
    };
  }
  if (/dermat|skin|plastic|cosmet|aesthetic/.test(s)) {
    return {
      icon: "lucide:sparkles",
      accent:
        "from-teal-500/16 via-amber-500/8 to-slate-100 text-teal-900 dark:from-teal-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      category: "SKIN & AESTHETICS",
    };
  }
  if (/haemat|hemat|blood|lab|pathol/.test(s)) {
    return {
      icon: "lucide:test-tubes",
      accent:
        "from-rose-500/14 via-slate-100 to-slate-100 text-rose-900 dark:from-rose-500/20 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-rose-200",
      category: "LABORATORY",
    };
  }
  if (/radio|imaging|x-?ray|mri|ct|ultra|scan/.test(s)) {
    return {
      icon: "lucide:scan-line",
      accent:
        "from-cyan-500/20 via-indigo-500/8 to-slate-100 text-cyan-950 dark:from-cyan-500/26 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      category: "IMAGING",
    };
  }
  if (/emerg|icu|critical|intens|ambulance/.test(s)) {
    return {
      icon: "lucide:ambulance",
      accent:
        "from-rose-500/18 via-orange-500/10 to-slate-100 text-rose-900 dark:from-rose-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-rose-200",
      category: "CRITICAL CARE",
    };
  }
  if (/surg|anest/.test(s)) {
    return {
      icon: "lucide:scissors",
      accent:
        "from-teal-500/18 via-slate-200/50 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      category: "SURGERY",
    };
  }
  if (/endocr|diabet|thyroid|nutrition|internal|family|general|fever|immun/.test(s)) {
    return {
      icon: "lucide:stethoscope",
      accent:
        "from-teal-500/16 via-cyan-500/8 to-slate-100 text-teal-900 dark:from-teal-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      category: "INTERNAL MEDICINE",
    };
  }
  if (type === "service") {
    return {
      icon: "lucide:microscope",
      accent:
        "from-cyan-500/18 via-teal-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      category: "DIAGNOSTIC",
    };
  }
  return DEFAULT_META;
}

interface SpecialtyIconTileProps {
  titleEn: string;
  type: "clinic" | "service";
  size?: "card" | "hero";
  className?: string;
}

/**
 * Clean zero-CGI architectural specialty visual tile.
 * Replaces legacy hotlinked stock banners with crisp, instant-load,
 * light/dark calibrated Lucide iconography and subtle editorial gradients.
 */
export function SpecialtyIconTile({
  titleEn,
  type,
  size = "card",
  className = "",
}: SpecialtyIconTileProps) {
  const meta = resolveSpecialtyMeta(titleEn, type);
  const iconSize = size === "hero" ? 44 : 26;

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${meta.accent} ${
        size === "hero" ? "h-full min-h-[220px] p-7" : "h-28 p-4"
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-8 -top-8 h-28 w-28 rounded-full border border-current/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-2 -top-2 h-16 w-16 rounded-full border border-current/10"
      />

      <span className="relative z-10 inline-flex w-fit items-center rounded border border-current/15 bg-white/70 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase backdrop-blur-sm dark:bg-slate-950/40">
        {meta.category}
      </span>

      <div className="relative z-10 flex items-end justify-between">
        <span
          className={`inline-flex items-center justify-center rounded-xl border border-current/15 bg-white/85 shadow-xs backdrop-blur-sm transition duration-300 group-hover:scale-105 dark:bg-slate-950/60 ${
            size === "hero" ? "h-20 w-20" : "h-12 w-12"
          }`}
        >
          <Icon icon={meta.icon} width={iconSize} height={iconSize} />
        </span>
      </div>
    </div>
  );
}
