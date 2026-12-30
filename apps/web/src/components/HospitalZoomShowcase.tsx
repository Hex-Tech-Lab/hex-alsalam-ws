"use client";

import { useRef } from "react";
import type { Locale } from "@hex-alsalam/domain/types";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Icon } from "@/components/AppIcon";

interface HospitalZoomShowcaseProps {
  locale: Locale;
  hotline: string;
  clinicsCount: number;
  servicesCount: number;
  doctorsCount: number;
  contractorsCount: number;
}

const COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    body: string;
    pillars: { icon: string; metric: string; label: string }[];
    cta: string;
    er: string;
  }
> = {
  en: {
    eyebrow: "Mohandessin · 24/7 Campus",
    title: "Built for clarity when seconds matter.",
    body: "From emergency triage to specialist consultations and diagnostic imaging, every clinic, doctor schedule, and insurer is connected in one calm interface.",
    pillars: [
      { icon: "lucide:stethoscope", metric: "{clinics}", label: "Outpatient clinics across every major specialty" },
      { icon: "lucide:microscope", metric: "{services}", label: "Diagnostic labs & imaging suites" },
      { icon: "lucide:users", metric: "{doctors}", label: "Vetted consultants & faculty physicians" },
      { icon: "lucide:shield-check", metric: "{contractors}", label: "Insurance partners & corporate networks" },
    ],
    cta: "Browse Medical Directory",
    er: "Emergency 24/7",
  },
  ar: {
    eyebrow: "المهندسين · رعاية متواصلة 24/7",
    title: "وضوح كامل حين تهمّك كل ثانية.",
    body: "من الطوارئ إلى العيادات الخارجية والأشعة والتحاليل، كل قسم وجدول طبيب وشركة تأمين متاحة في تجربة هادئة وسريعة.",
    pillars: [
      { icon: "lucide:stethoscope", metric: "{clinics}", label: "عيادة خارجية تغطي كافة التخصصات" },
      { icon: "lucide:microscope", metric: "{services}", label: "معامل وأقسام أشعة وتشخيص" },
      { icon: "lucide:users", metric: "{doctors}", label: "استشاري وأستاذ جامعي متخصص" },
      { icon: "lucide:shield-check", metric: "{contractors}", label: "شركة تأمين وتعاقد طبي معتمد" },
    ],
    cta: "تصفح دليل الأطباء",
    er: "طوارئ 24/7",
  },
  fr: {
    eyebrow: "Mohandessin · Campus 24h/24",
    title: "Pensé pour la clarté quand chaque seconde compte.",
    body: "Des urgences aux consultations spécialisées et à l'imagerie diagnostique, chaque service, horaire et assurance réunis dans une interface fluide.",
    pillars: [
      { icon: "lucide:stethoscope", metric: "{clinics}", label: "Cliniques externes pluridisciplinaires" },
      { icon: "lucide:microscope", metric: "{services}", label: "Laboratoires et imagerie diagnostique" },
      { icon: "lucide:users", metric: "{doctors}", label: "Consultants et professeurs qualifiés" },
      { icon: "lucide:shield-check", metric: "{contractors}", label: "Assurances et réseaux partenaires" },
    ],
    cta: "Voir l'annuaire médical",
    er: "Urgences 24h/24",
  },
};

/**
 * True scroll-scrubbed Zoom-Scroll showcase (desktop md+).
 * Scales the architectural campus panel from 0.88 -> 1.0 -> 1.04 while
 * tightening corners and lifting the capability grid on GPU-only transforms.
 * Collapses cleanly to a compact static card on mobile to prevent long scrolling.
 */
export function HospitalZoomShowcase({
  locale,
  hotline,
  clinicsCount,
  servicesCount,
  doctorsCount,
  contractorsCount,
}: HospitalZoomShowcaseProps) {
  const trackRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const frameScale = useTransform(scrollYProgress, [0.05, 0.42, 0.85], [0.88, 1, 1.03]);
  const frameRadius = useTransform(scrollYProgress, [0.05, 0.42], [32, 16]);
  const innerY = useTransform(scrollYProgress, [0.15, 0.65], [28, -14]);
  const glowOpacity = useTransform(scrollYProgress, [0.1, 0.45, 0.85], [0.25, 0.85, 0.35]);

  const c = COPY[locale];
  const metricValues = [
    String(clinicsCount),
    String(servicesCount),
    String(doctorsCount),
    String(contractorsCount),
  ];

  const cardBody = (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden border border-teal-500/20 bg-[#061820] p-6 text-white shadow-2xl md:p-12">
      <motion.div
        aria-hidden="true"
        style={reduce ? { opacity: 0.55 } : { opacity: glowOpacity }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-24 start-1/4 h-96 w-96 rounded-full bg-teal-500/25 blur-3xl" />
        <div className="absolute -bottom-24 end-1/4 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #5eead4 1px, transparent 1px), linear-gradient(to bottom, #5eead4 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </motion.div>

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-md border border-teal-400/30 bg-teal-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {c.eyebrow}
        </span>
        <a
          href={`tel:${hotline}`}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20"
        >
          <Icon icon="lucide:phone-call" width={14} height={14} className="text-teal-300" />
          {c.er} · {hotline}
        </a>
      </div>

      <motion.div
        style={reduce ? undefined : { y: innerY }}
        className="relative z-10 my-8 grid items-end gap-8 md:my-0 lg:grid-cols-[1.1fr_1fr]"
      >
        <div>
          <h2 className="font-display font-hero-ar text-3xl font-semibold leading-[1.14] tracking-tight text-white md:text-5xl">
            {c.title}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
            {c.body}
          </p>
          <a
            href="#doctors"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-teal-950 transition hover:bg-teal-300"
          >
            {c.cta}
            <Icon
              icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
              width={15}
              height={15}
            />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {c.pillars.map((p, idx) => (
            <div
              key={p.label}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md transition hover:border-teal-400/40 md:p-5"
            >
              <Icon icon={p.icon} width={20} height={20} className="text-teal-300" />
              <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white md:text-4xl">
                {metricValues[idx]}
              </div>
              <p className="mt-1 text-xs leading-snug text-slate-300">{p.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="relative z-10 hidden items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-slate-400 md:flex">
        <span>3 Syria St. · Mohandessin · Giza</span>
        <span>EST. 1982 — 2026</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: true sticky scroll-scrubbed zoom stage */}
      <section ref={trackRef} className="relative hidden h-[155vh] bg-slate-50 md:block dark:bg-[#07111c]">
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center justify-center px-6 py-8">
          <motion.div
            style={
              reduce
                ? { borderRadius: 24 }
                : { scale: frameScale, borderRadius: frameRadius }
            }
            className="h-full max-h-[680px] w-full max-w-7xl overflow-hidden will-change-transform"
          >
            {cardBody}
          </motion.div>
        </div>
      </section>

      {/* Mobile: compact single-viewport card (zero excessive scroll) */}
      <section className="bg-slate-50 px-4 py-8 md:hidden dark:bg-[#07111c]">
        <div className="overflow-hidden rounded-2xl">{cardBody}</div>
      </section>
    </>
  );
}
