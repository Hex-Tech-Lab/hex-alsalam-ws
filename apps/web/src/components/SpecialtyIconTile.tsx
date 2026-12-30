"use client";

import type { Locale } from "@hex-alsalam/domain/types";
import { Icon } from "@/components/AppIcon";

type CategoryKey =
  | "dental"
  | "heart"
  | "neurology"
  | "neurosurgery"
  | "spine"
  | "mental"
  | "msk"
  | "pediatrics"
  | "women"
  | "eye"
  | "ent"
  | "oncology"
  | "renal"
  | "digestive"
  | "respiratory"
  | "skin"
  | "lab"
  | "imaging"
  | "critical"
  | "surgery"
  | "internal"
  | "diagnostic"
  | "clinic";

const CATEGORY_LABELS: Record<CategoryKey, Record<Locale, string>> = {
  dental: { en: "Dental Care", ar: "طب الأسنان", fr: "Dentaire" },
  heart: { en: "Heart & Vascular", ar: "القلب والأوعية", fr: "Cœur & Vasculaire" },
  neurology: { en: "Neurology", ar: "المخ والأعصاب", fr: "Neurologie" },
  neurosurgery: { en: "Neurosurgery", ar: "جراحة الأعصاب", fr: "Neurochirurgie" },
  spine: { en: "Spine Care", ar: "العمود الفقري", fr: "Rachis" },
  mental: { en: "Mental Health", ar: "الصحة النفسية", fr: "Santé mentale" },
  msk: { en: "Musculoskeletal", ar: "العظام والمفاصل", fr: "Orthopédie" },
  pediatrics: { en: "Pediatrics", ar: "طب الأطفال", fr: "Pédiatrie" },
  women: { en: "Women's Care", ar: "صحة المرأة", fr: "Femme & Maternité" },
  eye: { en: "Ophthalmology", ar: "طب العيون", fr: "Ophtalmologie" },
  ent: { en: "ENT & Speech", ar: "أنف وأذن وتخاطب", fr: "ORL & Phoniatrie" },
  oncology: { en: "Oncology", ar: "الأورام", fr: "Oncologie" },
  renal: { en: "Renal & Urology", ar: "الكلى والمسالك", fr: "Néphro & Urologie" },
  digestive: { en: "Digestive & Liver", ar: "الجهاز الهضمي", fr: "Gastro & Foie" },
  respiratory: { en: "Respiratory", ar: "الصدر والتنفس", fr: "Pneumologie" },
  skin: { en: "Skin & Aesthetics", ar: "الجلدية والتجميل", fr: "Dermato & Esthétique" },
  lab: { en: "Laboratory", ar: "المعامل والتحاليل", fr: "Laboratoire" },
  imaging: { en: "Imaging", ar: "الأشعة والتصوير", fr: "Imagerie" },
  critical: { en: "Critical Care", ar: "الطوارئ والعناية", fr: "Soins critiques" },
  surgery: { en: "Surgery", ar: "الجراحة", fr: "Chirurgie" },
  internal: { en: "Internal Medicine", ar: "الباطنة والغدد", fr: "Médecine interne" },
  diagnostic: { en: "Diagnostic", ar: "تشخيصي", fr: "Diagnostic" },
  clinic: { en: "Clinic", ar: "عيادة خارجية", fr: "Clinique" },
};

interface SpecialtyMeta {
  icon: string;
  accent: string;
  categoryKey: CategoryKey;
}

const DEFAULT_META: SpecialtyMeta = {
  icon: "lucide:hospital",
  accent:
    "from-teal-500/18 via-cyan-500/10 to-slate-100 text-teal-800 dark:from-teal-500/22 dark:via-cyan-500/10 dark:to-slate-900/90 dark:text-teal-200",
  categoryKey: "clinic",
};

/**
 * Resolves icon & localized category pill.
 * Checks specific clinical sub-specialties BEFORE broad age groups ("pediatr")
 * so Pediatric GI, Pediatric Surgery, Pediatric Cardiology, and Pediatric Dentist
 * each receive a distinct visual identity instead of repeating "PEDIATRICS".
 */
function resolveSpecialtyMeta(titleEn: string, type: "clinic" | "service"): SpecialtyMeta {
  const s = titleEn.toLowerCase();
  if (/\b(dent|oral|maxillo)/.test(s)) {
    return {
      icon: "lucide:smile",
      accent:
        "from-emerald-500/16 via-teal-500/8 to-slate-100 text-emerald-900 dark:from-emerald-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-emerald-200",
      categoryKey: "dental",
    };
  }
  if (/cardio|cardiac|heart|vascular/.test(s)) {
    return {
      icon: "lucide:heart-pulse",
      accent:
        "from-rose-500/16 via-teal-500/8 to-slate-100 text-rose-800 dark:from-rose-500/22 dark:via-rose-900/10 dark:to-slate-900/90 dark:text-rose-200",
      categoryKey: type === "service" ? "diagnostic" : "heart",
    };
  }
  if (/psych/.test(s)) {
    return {
      icon: "lucide:brain",
      accent:
        "from-purple-500/14 via-indigo-500/8 to-slate-100 text-purple-900 dark:from-purple-500/20 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-purple-200",
      categoryKey: "mental",
    };
  }
  if (/neurosurg/.test(s)) {
    return {
      icon: "lucide:scissors",
      accent:
        "from-indigo-500/18 via-teal-500/8 to-slate-100 text-indigo-900 dark:from-indigo-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-indigo-200",
      categoryKey: "neurosurgery",
    };
  }
  if (/\bspin(e|al)\b/.test(s)) {
    return {
      icon: "lucide:bone",
      accent:
        "from-sky-500/18 via-indigo-500/8 to-slate-100 text-sky-900 dark:from-sky-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-sky-200",
      categoryKey: "spine",
    };
  }
  if (/neuro|brain/.test(s)) {
    return {
      icon: "lucide:brain",
      accent:
        "from-indigo-500/16 via-cyan-500/8 to-slate-100 text-indigo-800 dark:from-indigo-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-indigo-200",
      categoryKey: "neurology",
    };
  }
  if (/general surgery/.test(s)) {
    return {
      icon: "lucide:scissors",
      accent:
        "from-teal-500/18 via-slate-200/50 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "surgery",
    };
  }
  if (/ortho|bone|joint|rheumat|hand|microsurg|physical|physio|rehab|pain/.test(s)) {
    return {
      icon: "lucide:bone",
      accent:
        "from-sky-500/16 via-teal-500/8 to-slate-100 text-sky-900 dark:from-sky-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-sky-200",
      categoryKey: "msk",
    };
  }
  if (/gastro|hepato|liver|endoscop|digest/.test(s)) {
    return {
      icon: "lucide:activity",
      accent:
        "from-teal-500/16 via-sky-500/8 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "digestive",
    };
  }
  if (/oncol|tumor|cancer/.test(s)) {
    return {
      icon: "lucide:ribbon",
      accent:
        "from-violet-500/16 via-teal-500/8 to-slate-100 text-violet-900 dark:from-violet-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-violet-200",
      categoryKey: "oncology",
    };
  }
  if (/urol|kidney|nephr|dialys/.test(s)) {
    return {
      icon: "lucide:droplets",
      accent:
        "from-blue-500/16 via-cyan-500/8 to-slate-100 text-blue-900 dark:from-blue-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-blue-200",
      categoryKey: "renal",
    };
  }
  if (/ophthal|eye/.test(s)) {
    return {
      icon: "lucide:eye",
      accent:
        "from-cyan-500/18 via-teal-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      categoryKey: "eye",
    };
  }
  if (/\bent\b|\b(ear|nose|throat|phoni|audiol|speech|otolaryng|laryn)/.test(s)) {
    return {
      icon: "lucide:ear",
      accent:
        "from-teal-500/18 via-emerald-500/8 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "ent",
    };
  }
  if (/gyn|obstet|matern|women|fertil|ivf/.test(s)) {
    return {
      icon: "lucide:heart",
      accent:
        "from-pink-500/14 via-teal-500/8 to-slate-100 text-pink-900 dark:from-pink-500/20 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-pink-200",
      categoryKey: "women",
    };
  }
  if (/chest|pulmo|respir|thorac|asthma/.test(s)) {
    return {
      icon: "lucide:wind",
      accent:
        "from-cyan-500/16 via-blue-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      categoryKey: "respiratory",
    };
  }
  if (/dermat|skin|plastic|cosmet|aesthetic/.test(s)) {
    return {
      icon: "lucide:sparkles",
      accent:
        "from-teal-500/16 via-amber-500/8 to-slate-100 text-teal-900 dark:from-teal-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "skin",
    };
  }
  if (/haemat|hemat|blood|lab|pathol/.test(s)) {
    return {
      icon: "lucide:test-tubes",
      accent:
        "from-rose-500/14 via-slate-100 to-slate-100 text-rose-900 dark:from-rose-500/20 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-rose-200",
      categoryKey: "lab",
    };
  }
  if (/\b(radio|imaging|x-?ray|mri|ct|ultra|scan)\b|radiology|ultrasound|ultrason|duplex/.test(s)) {
    return {
      icon: "lucide:scan-line",
      accent:
        "from-cyan-500/20 via-indigo-500/8 to-slate-100 text-cyan-950 dark:from-cyan-500/26 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      categoryKey: "imaging",
    };
  }
  if (/emerg|icu|critical|intens|ambulance/.test(s)) {
    return {
      icon: "lucide:ambulance",
      accent:
        "from-rose-500/18 via-orange-500/10 to-slate-100 text-rose-900 dark:from-rose-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-rose-200",
      categoryKey: "critical",
    };
  }
  if (/surg|anest/.test(s)) {
    return {
      icon: "lucide:scissors",
      accent:
        "from-teal-500/18 via-slate-200/50 to-slate-100 text-teal-900 dark:from-teal-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "surgery",
    };
  }
  if (/pediatr|child|neonat/.test(s)) {
    return {
      icon: "lucide:baby",
      accent:
        "from-amber-500/18 via-teal-500/8 to-slate-100 text-amber-900 dark:from-amber-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-amber-200",
      categoryKey: "pediatrics",
    };
  }
  if (/endocr|diabet|thyroid|nutrition|internal|family|general|fever|immun/.test(s)) {
    return {
      icon: "lucide:stethoscope",
      accent:
        "from-teal-500/16 via-cyan-500/8 to-slate-100 text-teal-900 dark:from-teal-500/22 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-teal-200",
      categoryKey: "internal",
    };
  }
  if (type === "service") {
    return {
      icon: "lucide:microscope",
      accent:
        "from-cyan-500/18 via-teal-500/8 to-slate-100 text-cyan-900 dark:from-cyan-500/24 dark:via-slate-800/30 dark:to-slate-900/90 dark:text-cyan-200",
      categoryKey: "diagnostic",
    };
  }
  return DEFAULT_META;
}

interface SpecialtyIconTileProps {
  titleEn: string;
  type: "clinic" | "service";
  locale?: Locale;
  size?: "card" | "hero";
  className?: string;
}

/**
 * Clean zero-CGI architectural specialty visual tile with localized EN/AR/FR badge.
 */
export function SpecialtyIconTile({
  titleEn,
  type,
  locale = "en",
  size = "card",
  className = "",
}: SpecialtyIconTileProps) {
  const meta = resolveSpecialtyMeta(titleEn, type);
  const iconSize = size === "hero" ? 44 : 26;
  const label = CATEGORY_LABELS[meta.categoryKey][locale];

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

      <span className="relative z-10 inline-flex w-fit items-center rounded border border-current/15 bg-white/70 px-2 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-sm dark:bg-slate-950/40">
        {label}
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
