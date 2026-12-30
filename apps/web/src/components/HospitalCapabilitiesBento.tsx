"use client";

import type { Locale } from "@hex-alsalam/domain/types";
import { motion, useReducedMotion } from "framer-motion";
import { Icon } from "@/components/AppIcon";

interface HospitalCapabilitiesBentoProps {
  locale: Locale;
  clinicsCount: number;
  servicesCount: number;
  contractorsCount: number;
  hotline: string;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    heading: string;
    typeTitle: string;
    typeBody: string;
    gridTitle: string;
    gridBody: string;
    erTitle: string;
    erBody: string;
    speedTitle: string;
    speedBody: string;
    shieldTitle: string;
    shieldBody: string;
    mobileTitle: string;
    mobileBody: string;
  }
> = {
  en: {
    eyebrow: "Patient Experience",
    heading: "Designed for fast, calm care in Cairo",
    typeTitle: "Trilingual Care",
    typeBody: "Full Arabic RTL, English, and French guidance across clinics, doctors, and prep sheets.",
    gridTitle: "Every Unit Connected",
    gridBody: "{clinics} clinics and {services} diagnostic suites linked directly to specialists.",
    erTitle: "24/7 Emergency",
    erBody: "Round-the-clock triage and direct hotline {hotline} in Mohandessin.",
    speedTitle: "Instant Lookup",
    speedBody: "Typo-tolerant search across doctors, specialties, and coverage in milliseconds.",
    shieldTitle: "Insurance Ready",
    shieldBody: "{contractors} accepted insurance partners and corporate medical networks.",
    mobileTitle: "WhatsApp & SMS First",
    mobileBody: "Booking confirmations, reference codes, and clinic directions built for phones.",
  },
  ar: {
    eyebrow: "تجربة المريض",
    heading: "مصمم لخدمة سريعة وهادئة في القاهرة",
    typeTitle: "ثلاث لغات كاملة",
    typeBody: "تصفح متكامل بالعربية والإنجليزية والفرنسية للعيادات والأطباء وإرشادات الفحوصات.",
    gridTitle: "كل الأقسام متصلة",
    gridBody: "{clinics} عيادة خارجية و{services} أقسام تشخيصية مرتبطة مباشرة بأطبائها.",
    erTitle: "طوارئ 24 ساعة",
    erBody: "استقبال وطوارئ على مدار اليوم بالمهندسين عبر الخط الساخن {hotline}.",
    speedTitle: "بحث فوري ذكي",
    speedBody: "وصول سريع للأطباء والتخصصات وشركات التأمين حتى مع الأخطاء الإملائية.",
    shieldTitle: "تغطية تأمينية واسعة",
    shieldBody: "{contractors} شركة تأمين وتعاقد طبي معتمد لتسهيل الإجراءات.",
    mobileTitle: "واتساب ورسائل نصية",
    mobileBody: "تأكيدات الحجز وأكواد المرجع والخرائط مصممة خصيصًا للهاتف المحمول.",
  },
  fr: {
    eyebrow: "Expérience Patient",
    heading: "Pensé pour un accès fluide et serein au Caire",
    typeTitle: "Parcours Trilingue",
    typeBody: "Arabe RTL, anglais et français sur chaque clinique, médecin et fiche de préparation.",
    gridTitle: "Services Connectés",
    gridBody: "{clinics} cliniques et {services} plateaux diagnostiques reliés à leurs médecins.",
    erTitle: "Urgences 24h/24",
    erBody: "Accueil d'urgence continu à Mohandessin via la ligne directe {hotline}.",
    speedTitle: "Recherche Instantanée",
    speedBody: "Recherche tolérante aux fautes sur médecins, spécialités et assurances.",
    shieldTitle: "Assurances Acceptées",
    shieldBody: "{contractors} assureurs et réseaux conventionnés pour vos démarches.",
    mobileTitle: "WhatsApp & SMS",
    mobileBody: "Confirmations, références et itinéraires optimisés pour mobile.",
  },
};

/**
 * Adapted from 21st.dev #9594 (bento grid 01) directly onto Tailwind v4 + Framer Motion
 * + AppIcon (zero shadcn/ui, zero new dependencies, zero internal tech leaks).
 */
export function HospitalCapabilitiesBento({
  locale,
  clinicsCount,
  servicesCount,
  contractorsCount,
  hotline,
}: HospitalCapabilitiesBentoProps) {
  const reduce = useReducedMotion();
  const c = COPY[locale];
  const fmt = (s: string) =>
    s
      .replace("{clinics}", String(clinicsCount))
      .replace("{services}", String(servicesCount))
      .replace("{contractors}", String(contractorsCount))
      .replace("{hotline}", hotline);

  const cardBase =
    "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-teal-400 hover:shadow-md dark:border-slate-800 dark:bg-[#0f1d2e] dark:hover:border-teal-500/60";

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-14 md:py-18 dark:border-slate-800 dark:bg-[#07111c]">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8">
          <span className="tag-rect tag-teal">{c.eyebrow}</span>
          <h2 className="font-heading mt-3 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
            {c.heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:auto-rows-[176px]">
          {/* 1. Trilingual Typography - Tall (2x2) */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className={`${cardBase} min-h-[240px] md:col-span-2 md:row-span-2`}
          >
            <div className="flex flex-1 items-center justify-center">
              <div className="flex items-baseline gap-4 text-teal-800 dark:text-teal-300">
                <span className="font-display text-5xl font-semibold transition duration-500 group-hover:scale-110 md:text-6xl">
                  ع
                </span>
                <span className="font-display text-4xl font-semibold text-slate-300 dark:text-slate-600">
                  Aa
                </span>
                <span className="font-display text-3xl font-semibold text-teal-600/70 dark:text-teal-400/70">
                  Fr
                </span>
              </div>
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                {c.typeTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {c.typeBody}
              </p>
            </div>
          </motion.div>

          {/* 2. Connected Units - Standard (2x1) */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.05 }}
            className={`${cardBase} md:col-span-2`}
          >
            <div className="flex items-center gap-2">
              <span className="tag-rect tag-teal tabular-nums">{clinicsCount}</span>
              <span className="tag-rect tag-slate tabular-nums">{servicesCount}</span>
            </div>
            <div className="mt-3">
              <h3 className="font-heading text-base font-semibold text-slate-950 dark:text-white">
                {c.gridTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {fmt(c.gridBody)}
              </p>
            </div>
          </motion.div>

          {/* 3. 24/7 Emergency Radial Pulse - Tall (2x2) */}
          <motion.a
            href={`tel:${hotline}`}
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.1 }}
            className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl border border-teal-500/25 bg-[#071a22] p-6 text-white shadow-lg md:col-span-2 md:row-span-2"
          >
            <div className="relative flex flex-1 items-center justify-center">
              {!reduce &&
                [0, 1].map((i) => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    initial={{ scale: 0.65, opacity: 0.5 }}
                    animate={{ scale: 2.1, opacity: 0 }}
                    transition={{ duration: 2.8, repeat: Infinity, delay: i * 1.4, ease: "easeOut" }}
                    className="absolute h-20 w-20 rounded-full border border-teal-300/40"
                  />
                ))}
              <span className="relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/40 bg-teal-500/20 text-teal-200">
                <Icon icon="lucide:phone-call" width={28} height={28} />
              </span>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold tabular-nums text-teal-300">{hotline}</p>
              <h3 className="font-heading mt-1 text-lg font-semibold text-white">{c.erTitle}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{fmt(c.erBody)}</p>
            </div>
          </motion.a>

          {/* 4. Instant Lookup - Standard (2x1) */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.14 }}
            className={`${cardBase} md:col-span-2`}
          >
            <Icon icon="lucide:search" width={22} height={22} className="text-teal-700 dark:text-teal-300" />
            <div className="mt-3">
              <h3 className="font-heading text-base font-semibold text-slate-950 dark:text-white">
                {c.speedTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {c.speedBody}
              </p>
            </div>
          </motion.div>

          {/* 5. Insurance Ready - Wide (3x1) */}
          <motion.a
            href="#insurance"
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.18 }}
            className={`${cardBase} md:col-span-3`}
          >
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
              <Icon icon="lucide:shield-check" width={22} height={22} />
              <span className="font-mono text-sm font-semibold tabular-nums">{contractorsCount}</span>
            </div>
            <div className="mt-3">
              <h3 className="font-heading text-base font-semibold text-slate-950 dark:text-white">
                {c.shieldTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {fmt(c.shieldBody)}
              </p>
            </div>
          </motion.a>

          {/* 6. Mobile & WhatsApp/SMS First - Wide (3x1) */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.22 }}
            className={`${cardBase} md:col-span-3`}
          >
            <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300">
              <Icon icon="lucide:message-circle" width={21} height={21} />
              <Icon icon="lucide:message-square" width={20} height={20} className="text-teal-700 dark:text-teal-300" />
            </div>
            <div className="mt-3">
              <h3 className="font-heading text-base font-semibold text-slate-950 dark:text-white">
                {c.mobileTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {c.mobileBody}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
