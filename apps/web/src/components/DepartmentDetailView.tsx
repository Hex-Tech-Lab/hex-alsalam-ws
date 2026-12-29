"use client";

import type { Department, Doctor, Locale } from "@hex-alsalam/domain";
import { pickList, pickText } from "@hex-alsalam/domain";
import { Icon } from "@iconify/react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { motionTokens } from "@/lib/motion-tokens";
import { BackToTop } from "./BackToTop";
import { ScrollProgressRail } from "./ScrollProgressRail";
import { ThemeToggle } from "./ThemeToggle";

const BACK_TO_TOP_LABEL: Record<Locale, string> = {
  en: "Back to top",
  ar: "العودة للأعلى",
  fr: "Haut de page",
};

interface DepartmentDetailViewProps {
  department: Department;
  doctors: Doctor[];
  hotline: string;
  brandName: string;
  locale: Locale;
  labels: {
    backToAll: string;
    tabClinics: string;
    tabServices: string;
    departmentTeam: string;
    noLinkedDoctors: string;
    callDepartment: string;
    viewProfile: string;
  };
}

export function DepartmentDetailView({
  department,
  doctors,
  hotline,
  brandName,
  locale,
  labels,
}: DepartmentDetailViewProps) {
  const paras = department.description
    ? pickList(department.description, locale)
    : [];
  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07111c]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1624]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="flex shrink-0 items-center" aria-label={brandName}>
            <span className="brand-logo-wrap inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/alsalam-logo.png" alt={brandName} className="h-9 w-auto object-contain" />
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
              {(["en", "ar", "fr"] as const).map((loc) => (
                <Link
                  key={loc}
                  href={`/departments/${department.depCd}`}
                  locale={loc}
                  className={`min-h-8 rounded-md px-2.5 py-1.5 ${
                    locale === loc
                      ? "bg-white text-teal-800 shadow-xs dark:bg-slate-950 dark:text-teal-300"
                      : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {loc === "ar" ? "ع" : loc.toUpperCase()}
                </Link>
              ))}
            </div>
            <ThemeToggle locale={locale} />
            <a
              href={`tel:${hotline}`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
            >
              <Icon icon="lucide:phone-call" width={14} height={14} />
              {hotline}
            </a>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        <Link
          href="/#departments"
          className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-teal-800 hover:text-teal-950 dark:text-teal-300 dark:hover:text-teal-200"
        >
          <Icon icon={locale === "ar" ? "lucide:arrow-right" : "lucide:arrow-left"} width={16} height={16} />
          {labels.backToAll}
        </Link>

        <motion.section
          initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.sm }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0f1d2e]"
        >
          <div className="grid md:grid-cols-[320px_1fr]">
            <div className="relative h-56 bg-slate-100 md:h-auto dark:bg-slate-900">
              {department.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={department.imageUrl}
                  alt={pickText(department.title, locale)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-teal-700 dark:text-teal-300">
                  <Icon icon="lucide:hospital" width={48} height={48} />
                </div>
              )}
            </div>
            <div className="p-6 md:p-8">
              <span className="tag-rect tag-teal">
                {department.type === "clinic" ? labels.tabClinics : labels.tabServices}
              </span>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
                {pickText(department.title, locale)}
              </h1>
              <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {paras.length > 0 ? (
                  paras.slice(0, 4).map((p, idx) => <p key={idx}>{p}</p>)
                ) : (
                  <p>{pickText(department.summary, locale)}</p>
                )}
              </div>
              <a
                href={`tel:${hotline}`}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
              >
                <Icon icon="lucide:phone-call" width={16} height={16} />
                {labels.callDepartment}
              </a>
            </div>
          </div>
        </motion.section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
            {labels.departmentTeam} {doctors.length > 0 ? `(${doctors.length})` : ""}
          </h2>
          {doctors.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doc) => (
                <Link
                  key={doc.docCd}
                  href={`/doctors/${doc.docCd}`}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md dark:border-slate-800 dark:bg-[#0f1d2e] dark:hover:border-teal-500"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                      {doc.hasRealPhoto && doc.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={doc.imageUrl}
                          alt={pickText(doc.name, locale)}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-teal-700 dark:text-teal-300">
                          <Icon icon="lucide:user-round" width={24} height={24} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      {doc.credentials && (
                        <span className="tag-rect tag-slate mb-1.5">
                          {pickText(doc.credentials.rankLabel, locale)}
                        </span>
                      )}
                      <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                        {pickText(doc.name, locale)}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {pickText(doc.title, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
                    {labels.viewProfile}
                    <Icon
                      icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
                      width={13}
                      height={13}
                    />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-300">
              {labels.noLinkedDoctors}
            </div>
          )}
        </section>
      </main>
      <BackToTop label={BACK_TO_TOP_LABEL[locale]} />
    </div>
  );
}
