"use client";

import { useState } from "react";
import type { DoctorCardSummary, Locale } from "@hex-alsalam/domain/types";
import { pickText } from "@hex-alsalam/domain/text";
import { Icon } from "@/components/AppIcon";
import { Link } from "@/i18n/navigation";

interface LeadershipShowcaseProps {
  doctors: DoctorCardSummary[];
  locale: Locale;
}

const COPY: Record<Locale, { eyebrow: string; title: string; subtitle: string; cta: string }> = {
  en: {
    eyebrow: "Senior Faculty & Board",
    title: "Consultants behind every department",
    subtitle: "Hover or tap any consultant to highlight their portrait and open their verified profile, credentials, and weekly clinic hours.",
    cta: "View Profile",
  },
  ar: {
    eyebrow: "نخبة الاستشاريين والقيادة الطبية",
    title: "خبرات طبية تقود كل تخصص",
    subtitle: "مرّر أو اضغط على أي طبيب لإبراز صورته والانتقال مباشرة إلى ملفه العلمي ومواعيد العيادة الأسبوعية.",
    cta: "عرض الملف",
  },
  fr: {
    eyebrow: "Direction & Consultants Seniors",
    title: "L'expertise derrière chaque service",
    subtitle: "Survolez ou touchez un praticien pour mettre en avant son portrait et ouvrir son profil complet et ses horaires.",
    cta: "Voir le profil",
  },
};

/**
 * Adapted from 21st.dev #10098 (Team Showcase) directly onto Tailwind v4 + AppIcon
 * (zero shadcn/ui, zero react-icons, zero new npm dependencies).
 * Full EN/AR RTL/FR + Light/Dark parity.
 */
export function LeadershipShowcase({ doctors, locale }: LeadershipShowcaseProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const c = COPY[locale];

  const col1 = doctors.filter((_, i) => i % 3 === 0);
  const col2 = doctors.filter((_, i) => i % 3 === 1);
  const col3 = doctors.filter((_, i) => i % 3 === 2);

  if (doctors.length < 3) return null;

  const renderCard = (doc: DoctorCardSummary, sizeClass: string) => {
    const active = hoveredId === doc.docCd;
    const dimmed = hoveredId !== null && !active;
    return (
      <Link
        key={doc.docCd}
        href={`/doctors/${doc.docCd}`}
        onMouseEnter={() => setHoveredId(doc.docCd)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(doc.docCd)}
        onBlur={() => setHoveredId(null)}
        className={`relative block shrink-0 overflow-hidden rounded-2xl border transition-all duration-300 ${sizeClass} ${
          active
            ? "border-teal-500 shadow-lg dark:border-teal-400"
            : "border-slate-200 dark:border-slate-700"
        } ${dimmed ? "opacity-55" : "opacity-100"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={doc.imageUrl}
          alt={pickText(doc.name, locale)}
          decoding="async"
          className={`h-full w-full object-cover object-top transition duration-500 ${
            active ? "grayscale-0 brightness-100 scale-[1.03]" : "grayscale brightness-90 dark:brightness-80"
          }`}
        />
      </Link>
    );
  };

  return (
    <div className="mb-12 rounded-3xl border border-slate-200 bg-slate-50/80 p-6 md:p-10 dark:border-slate-800 dark:bg-[#0f1d2e]">
      <div className="mb-8 max-w-2xl">
        <span className="tag-rect tag-teal">{c.eyebrow}</span>
        <h3 className="font-heading mt-3 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
          {c.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{c.subtitle}</p>
      </div>

      <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:gap-12">
        {/* Staggered 3-column portrait mosaic */}
        <div className="flex max-w-full shrink-0 gap-2.5 overflow-x-auto pb-2 lg:gap-3 lg:pb-0">
          <div className="flex flex-col gap-2.5 lg:gap-3">
            {col1.map((d) => renderCard(d, "h-[124px] w-[104px] sm:h-[146px] sm:w-[126px] md:h-[162px] md:w-[144px]"))}
          </div>
          <div className="mt-10 flex flex-col gap-2.5 sm:mt-12 lg:mt-14 lg:gap-3">
            {col2.map((d) => renderCard(d, "h-[136px] w-[114px] sm:h-[158px] sm:w-[138px] md:h-[176px] md:w-[158px]"))}
          </div>
          <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 lg:mt-7 lg:gap-3">
            {col3.map((d) => renderCard(d, "h-[130px] w-[108px] sm:h-[152px] sm:w-[130px] md:h-[168px] md:w-[148px]"))}
          </div>
        </div>

        {/* Synchronized interactive consultant list */}
        <div className="grid w-full flex-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
          {doctors.map((doc) => {
            const active = hoveredId === doc.docCd;
            const dimmed = hoveredId !== null && !active;
            return (
              <Link
                key={doc.docCd}
                href={`/doctors/${doc.docCd}`}
                onMouseEnter={() => setHoveredId(doc.docCd)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(doc.docCd)}
                onBlur={() => setHoveredId(null)}
                className={`group flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition-all duration-200 ${
                  active ? "bg-white shadow-xs dark:bg-slate-800/80" : "hover:bg-white/70 dark:hover:bg-slate-800/40"
                } ${dimmed ? "opacity-55" : "opacity-100"}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 shrink-0 rounded-sm transition-all duration-300 ${
                        active ? "w-5 bg-teal-600 dark:bg-teal-400" : "w-3 bg-slate-300 dark:bg-slate-600"
                      }`}
                    />
                    <span className="truncate text-base font-semibold text-slate-950 dark:text-white">
                      {pickText(doc.name, locale)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 ps-[22px] text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {pickText(doc.title, locale)}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-teal-700 opacity-80 transition group-hover:opacity-100 dark:text-teal-300">
                  <span className="hidden sm:inline">{c.cta}</span>
                  <Icon
                    icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
                    width={14}
                    height={14}
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
