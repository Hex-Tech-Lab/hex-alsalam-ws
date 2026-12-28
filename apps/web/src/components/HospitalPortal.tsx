"use client";

import { useMemo, useRef, useState } from "react";
import type {
  Contractor,
  Department,
  Doctor,
  HistoryMilestone,
  LabPrepGuide,
  Locale,
  LocalizedFaq,
  OrgNode,
  SiteContent,
} from "@hex-alsalam/domain";
import { pickList, pickText } from "@hex-alsalam/domain";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { motionTokens, springs } from "@/lib/motion-tokens";
import { BackToTop } from "./BackToTop";
import { OrgStructureTree } from "./OrgStructureTree";
import { ScrollProgressRail } from "./ScrollProgressRail";
import { ThemeToggle } from "./ThemeToggle";

interface HospitalPortalProps {
  locale: Locale;
  site: SiteContent;
  clinics: Department[];
  services: Department[];
  doctors: Doctor[];
  orgTree: OrgNode[];
  contractors: Contractor[];
  medicalDirectorDocCds: number[];
  labels: {
    brandName: string;
    brandBranch: string;
    hotlineLabel: string;
    nav: {
      departments: string;
      doctors: string;
      labPrep: string;
      org: string;
      insurance: string;
      history: string;
      faqs: string;
      contact: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      ctaDoctors: string;
      ctaEmergency: string;
      statClinics: string;
      statServices: string;
      statDoctors: string;
      statInsurance: string;
    };
    quickActions: {
      emergency: string;
      findDoctor: string;
      clinics: string;
      labPrep: string;
      insurance: string;
      directions: string;
    };
    departments: {
      title: string;
      subtitle: string;
      tabClinics: string;
      tabServices: string;
      filterPlaceholder: string;
      viewDetails: string;
      physiciansCount: string;
      empty: string;
    };
    doctors: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      filterAll: string;
      filterSchedules: string;
      filterPhotos: string;
      rankAll: string;
      rankProfessor: string;
      rankConsultant: string;
      rankSpecialist: string;
      badgeSchedule: string;
      badgeMedicalDirector: string;
      clearFilters: string;
      viewProfile: string;
      noResults: string;
      showMore: string;
    };
    labPrep: {
      title: string;
      subtitle: string;
      resultsTitle: string;
      resultsBody: string;
      resetChecks: string;
      printChecklist: string;
      copied: string;
      copyHotline: string;
    };
    org: {
      title: string;
      subtitle: string;
      medicalDirector: string;
    };
    insurance: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      empty: string;
      dialogTitle: string;
      checklist1: string;
      checklist2: string;
      checklist3: string;
      callBilling: string;
    };
    history: {
      title: string;
      subtitle: string;
    };
    about: {
      title: string;
      faqsTitle: string;
      contactTitle: string;
      contactSubtitle: string;
      hotlineCard: string;
      addressCard: string;
      emailCard: string;
      directions: string;
      formName: string;
      formPhone: string;
      formTopic: string;
      topicAppointment: string;
      topicInsurance: string;
      topicLab: string;
      topicFeedback: string;
      topicGeneral: string;
      formMessage: string;
      formSubmit: string;
      formSuccessTitle: string;
      formSuccessBody: string;
      footerRights: string;
    };
  };
}

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Al+Salam+Hospital+3+Syria+St+Mohandessin+Giza+Egypt";

const BACK_TO_TOP_LABEL: Record<Locale, string> = {
  en: "Back to top",
  ar: "العودة للأعلى",
  fr: "Haut de page",
};

export function HospitalPortal({
  locale,
  site,
  clinics,
  services,
  doctors,
  orgTree,
  contractors,
  medicalDirectorDocCds,
  labels,
}: HospitalPortalProps) {
  const [depTab, setDepTab] = useState<"clinic" | "service">("clinic");
  const [depQuery, setDepQuery] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [docMode, setDocMode] = useState<"all" | "schedules" | "photos">("all");
  const [rankFilter, setRankFilter] = useState<string>("all");
  const [visibleDocs, setVisibleDocs] = useState(12);
  const [insQuery, setInsQuery] = useState("");
  const [heroSearch, setHeroSearch] = useState("");
  const [hotlineCopied, setHotlineCopied] = useState(false);

  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const glowOneY = useTransform(heroProgress, [0, 1], [0, 72]);
  const glowTwoY = useTransform(heroProgress, [0, 1], [0, -56]);
  const heroContentY = useTransform(heroProgress, [0, 1], [0, 34]);
  const heroContentScale = useTransform(heroProgress, [0, 1], [1, 0.965]);
  const heroContentOpacity = useTransform(heroProgress, [0, 1], [1, 0.72]);
  const statsY = useTransform(heroProgress, [0, 1], [0, -18]);

  // Interactive Lab Prep state
  const labGuides: LabPrepGuide[] = site.labPrepGuides ?? [];
  const [activePrepId, setActivePrepId] = useState<string>(labGuides[0]?.id ?? "");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Insurance detail dialog
  const [activeContractor, setActiveContractor] = useState<Contractor | null>(null);
  const insDialogRef = useRef<HTMLDialogElement>(null);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactTopic, setContactTopic] = useState("appointment");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSent, setContactSent] = useState(false);

  const mdSet = useMemo(() => new Set(medicalDirectorDocCds), [medicalDirectorDocCds]);

  const filteredDeps = useMemo(() => {
    const src = depTab === "clinic" ? clinics : services;
    const q = depQuery.trim().toLowerCase();
    if (!q) return src;
    return src.filter(
      (d) =>
        d.title.en.toLowerCase().includes(q) ||
        d.title.ar.toLowerCase().includes(q) ||
        (d.title.fr?.toLowerCase().includes(q) ?? false)
    );
  }, [depTab, depQuery, clinics, services]);

  const schedulesCount = useMemo(
    () => doctors.filter((d) => d.scheduleRows.en.length > 1).length,
    [doctors]
  );

  const filteredDocs = useMemo(() => {
    const q = docQuery.trim().toLowerCase();
    return doctors.filter((d) => {
      if (docMode === "schedules" && d.scheduleRows.en.length <= 1) return false;
      if (docMode === "photos" && !d.hasRealPhoto) return false;
      if (rankFilter === "professor") {
        const rk = d.credentials?.academicRank ?? "";
        if (!["professor", "professor_emeritus", "assistant_professor", "lecturer"].includes(rk)) {
          return false;
        }
      } else if (rankFilter !== "all" && d.credentials?.academicRank !== rankFilter) {
        return false;
      }
      if (!q) return true;
      return (
        d.name.en.toLowerCase().includes(q) ||
        d.name.ar.toLowerCase().includes(q) ||
        (d.name.fr?.toLowerCase().includes(q) ?? false) ||
        d.title.en.toLowerCase().includes(q) ||
        d.title.ar.toLowerCase().includes(q) ||
        (d.title.fr?.toLowerCase().includes(q) ?? false) ||
        (d.credentials?.university.toLowerCase().includes(q) ?? false)
      );
    });
  }, [doctors, docQuery, docMode, rankFilter]);

  const filteredContractors = useMemo(() => {
    const q = insQuery.trim().toLowerCase();
    if (!q) return contractors;
    return contractors.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        c.name.ar.toLowerCase().includes(q) ||
        (c.name.fr?.toLowerCase().includes(q) ?? false)
    );
  }, [contractors, insQuery]);

  const hasDocFilters = docQuery.trim().length > 0 || docMode !== "all" || rankFilter !== "all";
  const resetDocFilters = () => {
    setDocQuery("");
    setDocMode("all");
    setRankFilter("all");
    setVisibleDocs(12);
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (!q) return;
    setDocQuery(q);
    setDocMode("all");
    setRankFilter("all");
    setVisibleDocs(24);
    document.getElementById("doctors")?.scrollIntoView({ behavior: "smooth" });
  };

  const openContractor = (c: Contractor) => {
    setActiveContractor(c);
    insDialogRef.current?.showModal();
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) return;
    setContactSent(true);
  };

  const handleCopyHotline = async () => {
    try {
      await navigator.clipboard.writeText(site.hotline);
      setHotlineCopied(true);
      window.setTimeout(() => setHotlineCopied(false), 1800);
    } catch {
      setHotlineCopied(false);
    }
  };

  const activeGuide = labGuides.find((g) => g.id === activePrepId) ?? labGuides[0];
  const activeDepTotal = depTab === "clinic" ? clinics.length : services.length;
  const history: HistoryMilestone[] = site.history ?? [];
  const faqs: LocalizedFaq[] = site.faqsLocalized ?? [];
  const aboutParas = pickList(site.about, locale);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Sticky Header with Official Logo */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="flex shrink-0 items-center gap-3" aria-label={labels.brandName}>
            <span className="brand-logo-wrap inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/alsalam-logo.png"
                alt={labels.brandName}
                className="h-9 w-auto object-contain sm:h-10"
              />
            </span>
            <span className="hidden border-s border-slate-200 ps-3 text-xs font-medium text-slate-500 sm:inline">
              {labels.brandBranch}
            </span>
          </a>

          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 xl:flex">
            <a href="#departments" className="hover:text-teal-800">{labels.nav.departments}</a>
            <a href="#doctors" className="hover:text-teal-800">{labels.nav.doctors}</a>
            <a href="#lab-prep" className="hover:text-teal-800">{labels.nav.labPrep}</a>
            <a href="#org" className="hover:text-teal-800">{labels.nav.org}</a>
            <a href="#insurance" className="hover:text-teal-800">{labels.nav.insurance}</a>
            <a href="#history" className="hover:text-teal-800">{labels.nav.history}</a>
            <a href="#contact" className="hover:text-teal-800">{labels.nav.contact}</a>
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              {(["en", "ar", "fr"] as const).map((loc) => (
                <Link
                  key={loc}
                  href="/"
                  locale={loc}
                  className={`min-h-8 rounded-md px-2.5 py-1.5 transition ${
                    locale === loc
                      ? "bg-white text-teal-800 shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {loc === "ar" ? "ع" : loc.toUpperCase()}
                </Link>
              ))}
            </div>

            <ThemeToggle />

            <a
              href={`tel:${site.hotline}`}
              className="hidden min-h-10 items-center gap-2 rounded-xl bg-teal-700 px-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 sm:inline-flex"
            >
              <Icon icon="lucide:phone-call" width={15} height={15} />
              {site.hotline}
            </a>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      {/* Hero with subtle scroll-linked depth */}
      <section
        id="top"
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white"
      >
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : { y: glowOneY }}
          className="pointer-events-none absolute -top-24 end-0 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          style={reduce ? undefined : { y: glowTwoY }}
          className="pointer-events-none absolute -bottom-24 start-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl will-change-transform"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-14 md:py-22">
          <motion.div
            initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.md }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: motionTokens.duration.slow, ease: motionTokens.easing.smooth }}
            style={
              reduce
                ? undefined
                : { y: heroContentY, scale: heroContentScale, opacity: heroContentOpacity }
            }
            className="max-w-3xl origin-left will-change-transform rtl:origin-right"
          >
            <span className="inline-flex items-center gap-2 rounded-md border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-200">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
              {labels.hero.eyebrow}
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
              {labels.hero.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
              {labels.hero.subtitle}
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md"
            >
              <Icon icon="lucide:search" width={18} height={18} className="ms-2 shrink-0 text-teal-200" />
              <input
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder={labels.hero.searchPlaceholder}
                className="w-full bg-transparent px-2 py-2 text-sm text-white placeholder:text-slate-300 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-10 shrink-0 rounded-xl bg-teal-400 px-4 text-sm font-semibold text-teal-950 transition hover:bg-teal-300"
              >
                {labels.hero.ctaDoctors}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`tel:${site.hotline}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Icon icon="lucide:phone-call" width={16} height={16} />
                {labels.hero.ctaEmergency}
              </a>
            </div>
          </motion.div>

          {/* Key Hospital Numbers */}
          <motion.div
            style={reduce ? undefined : { y: statsY }}
            className="mt-12 grid grid-cols-2 gap-4 will-change-transform md:grid-cols-4"
          >
            {[
              { value: site.stats.clinics, label: labels.hero.statClinics, icon: "lucide:stethoscope" },
              { value: site.stats.services, label: labels.hero.statServices, icon: "lucide:microscope" },
              { value: site.stats.doctorsIndex, label: labels.hero.statDoctors, icon: "lucide:users" },
              { value: site.stats.contractors, label: labels.hero.statInsurance, icon: "lucide:shield-check" },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.sm }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={reduce ? undefined : { y: -2 }}
                transition={{
                  duration: motionTokens.duration.normal,
                  delay: 0.06 + idx * 0.04,
                  ease: motionTokens.easing.smooth,
                }}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-teal-400/40"
              >
                <Icon icon={stat.icon} width={20} height={20} className="text-teal-300" />
                <p className="mt-2.5 text-3xl font-semibold tabular-nums text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-300">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Persistent Global Quick-Action Strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-5 py-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { href: `tel:${site.hotline}`, icon: "lucide:siren", label: labels.quickActions.emergency, external: false, accent: true },
            { href: "#doctors", icon: "lucide:user-search", label: labels.quickActions.findDoctor, external: false, accent: false },
            { href: "#departments", icon: "lucide:hospital", label: labels.quickActions.clinics, external: false, accent: false },
            { href: "#lab-prep", icon: "lucide:flask-conical", label: labels.quickActions.labPrep, external: false, accent: false },
            { href: "#insurance", icon: "lucide:shield-check", label: labels.quickActions.insurance, external: false, accent: false },
            { href: MAPS_URL, icon: "lucide:map-pin", label: labels.quickActions.directions, external: true, accent: false },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
                item.accent
                  ? "border-teal-700 bg-teal-700 text-white hover:bg-teal-800"
                  : "border-slate-200 bg-slate-50 text-teal-950 hover:border-teal-400 hover:bg-teal-50"
              }`}
            >
              <Icon icon={item.icon} width={16} height={16} />
              <span className="truncate">{item.label}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Clinics & Diagnostic Services (ALL CLICKABLE) */}
      <section id="departments" className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
              {labels.departments.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">{labels.departments.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex rounded-xl border border-slate-200 bg-white p-1">
              {(
                [
                  { key: "clinic", label: `${labels.departments.tabClinics} (${clinics.length})` },
                  { key: "service", label: `${labels.departments.tabServices} (${services.length})` },
                ] as const
              ).map((tab) => {
                const active = depTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDepTab(tab.key)}
                    className={`relative min-h-9 rounded-lg px-4 text-sm font-medium transition ${
                      active ? "text-white" : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="depTabPill"
                        transition={springs.snappy}
                        className="absolute inset-0 rounded-lg bg-teal-700"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={depQuery}
                onChange={(e) => setDepQuery(e.target.value)}
                placeholder={labels.departments.filterPlaceholder}
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-teal-600"
              />
              <span className="tag-rect tag-slate tabular-nums">
                {filteredDeps.length} / {activeDepTotal}
              </span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={depTab}
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : motionTokens.distance.xs }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : -motionTokens.distance.xs }}
            transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredDeps.map((dept) => {
              const count = dept.linkedDocCds?.length ?? 0;
              return (
                <Link
                  key={dept.depCd}
                  href={`/departments/${dept.depCd}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md"
                >
                  <div className="relative h-36 overflow-hidden bg-slate-100">
                    {dept.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={dept.imageUrl}
                        alt={pickText(dept.title, locale)}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-teal-600">
                        <Icon icon="lucide:hospital" width={32} height={32} />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="line-clamp-2 text-sm font-semibold text-slate-950 group-hover:text-teal-800">
                        {pickText(dept.title, locale)}
                      </h3>
                      {count > 0 && (
                        <p className="mt-1.5 text-xs text-slate-500">
                          {labels.departments.physiciansCount.replace("{count}", String(count))}
                        </p>
                      )}
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                      {labels.departments.viewDetails}
                      <Icon
                        icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
                        width={13}
                        height={13}
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
            {filteredDeps.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                {labels.departments.empty}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Doctors Directory (ALL 200 CLICKABLE + RANK/DEGREE TAGS) */}
      <section id="doctors" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.doctors.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                {labels.doctors.subtitle}
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <input
                value={docQuery}
                onChange={(e) => {
                  setDocQuery(e.target.value);
                  setVisibleDocs(12);
                }}
                placeholder={labels.doctors.searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm outline-none focus:border-teal-600 focus:bg-white sm:w-80"
              />
              <span className="tag-rect tag-slate shrink-0 tabular-nums">
                {filteredDocs.length} / {doctors.length}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: labels.doctors.filterAll.replace("{count}", String(doctors.length)) },
                { key: "schedules", label: labels.doctors.filterSchedules.replace("{count}", String(schedulesCount)) },
                { key: "photos", label: labels.doctors.filterPhotos },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => {
                  setDocMode(btn.key);
                  setVisibleDocs(12);
                }}
                className={`min-h-9 rounded-md border px-3.5 text-xs font-semibold transition ${
                  docMode === btn.key
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"
                }`}
              >
                {btn.label}
              </button>
            ))}

            <span className="mx-1 text-slate-300">|</span>

            {(
              [
                { key: "all", label: labels.doctors.rankAll },
                { key: "professor", label: labels.doctors.rankProfessor },
                { key: "consultant", label: labels.doctors.rankConsultant },
                { key: "specialist", label: labels.doctors.rankSpecialist },
              ] as const
            ).map((rf) => (
              <button
                key={rf.key}
                type="button"
                onClick={() => {
                  setRankFilter(rf.key);
                  setVisibleDocs(12);
                }}
                className={`min-h-9 rounded-md border px-3 text-xs font-medium transition ${
                  rankFilter === rf.key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400"
                }`}
              >
                {rf.label}
              </button>
            ))}

            {hasDocFilters && (
              <button
                type="button"
                onClick={resetDocFilters}
                className="min-h-9 rounded-md px-3 text-xs font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950"
              >
                {labels.doctors.clearFilters}
              </button>
            )}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocs.slice(0, visibleDocs).map((doc) => {
              const isMd = mdSet.has(doc.docCd);
              const creds = doc.credentials;
              return (
                <article
                  key={doc.docCd}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition hover:shadow-md ${
                    isMd
                      ? "border-teal-400 bg-teal-50/40"
                      : "border-slate-200 bg-slate-50/60 hover:border-teal-300"
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        {doc.hasRealPhoto && doc.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={doc.imageUrl}
                            alt={pickText(doc.name, locale)}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-teal-50 text-teal-700">
                            <Icon icon="lucide:user-round" width={26} height={26} />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap gap-1.5">
                          {creds && (
                            <span className="tag-rect tag-teal">
                              {pickText(creds.rankLabel, locale)}
                            </span>
                          )}
                          {isMd && (
                            <span className="tag-rect tag-emerald">
                              {labels.doctors.badgeMedicalDirector}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-sm font-semibold text-slate-950">
                          {pickText(doc.name, locale)}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {pickText(doc.title, locale)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
                    {doc.scheduleRows.en.length > 1 && (
                      <span className="tag-rect tag-slate">
                        <Icon icon="lucide:clock" width={12} height={12} />
                        {labels.doctors.badgeSchedule}
                      </span>
                    )}
                    <Link
                      href={`/doctors/${doc.docCd}`}
                      className="ms-auto inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white transition hover:bg-teal-800"
                    >
                      {labels.doctors.viewProfile}
                      <Icon
                        icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
                        width={13}
                        height={13}
                      />
                    </Link>
                  </div>
                </article>
              );
            })}
            {filteredDocs.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                {labels.doctors.noResults}
              </p>
            )}
          </div>

          {filteredDocs.length > visibleDocs && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleDocs((n) => n + 24)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-800 transition hover:border-teal-600 hover:text-teal-900"
              >
                {labels.doctors.showMore.replace(
                  "{remaining}",
                  String(filteredDocs.length - visibleDocs)
                )}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lab & Diagnostic Preparation Checklist */}
      {labGuides.length > 0 && activeGuide && (
        <section id="lab-prep" className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.labPrep.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                {labels.labPrep.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <motion.button
                type="button"
                whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
                onClick={() => window.print()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-teal-500"
              >
                <Icon icon="lucide:printer" width={14} height={14} />
                {labels.labPrep.printChecklist}
              </motion.button>
              <button
                type="button"
                onClick={() => setCheckedSteps({})}
                className="min-h-9 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-teal-500"
              >
                {labels.labPrep.resetChecks}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 print:hidden">
            {labGuides.map((g) => {
              const active = activeGuide.id === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActivePrepId(g.id)}
                  className={`relative min-h-10 rounded-lg border px-4 text-sm font-medium transition ${
                    active
                      ? "border-teal-700 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="labPrepPill"
                      transition={springs.snappy}
                      className="absolute inset-0 rounded-[7px] bg-teal-700"
                    />
                  )}
                  <span className="relative z-10">{pickText(g.category, locale)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeGuide.id}
                initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : motionTokens.distance.xs }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : -motionTokens.distance.xs }}
                transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-950">
                    {pickText(activeGuide.title, locale)}
                  </h3>
                  <span className="tag-rect tag-teal">
                    <Icon icon="lucide:clock" width={12} height={12} />
                    {pickText(activeGuide.duration, locale)}
                  </span>
                </div>
                <ul className="mt-5 space-y-3">
                  {pickList(activeGuide.steps, locale).map((step, idx) => {
                    const key = `${activeGuide.id}:${idx}`;
                    const checked = Boolean(checkedSteps[key]);
                    return (
                      <li key={key}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm transition hover:border-teal-400">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="mt-0.5 h-4 w-4 accent-teal-700"
                          />
                          <span className={checked ? "text-slate-400 line-through" : "text-slate-800"}>
                            {step}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
                  <Icon icon="lucide:clipboard-check" width={22} height={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950">
                  {labels.labPrep.resultsTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {labels.labPrep.resultsBody}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2 print:hidden">
                <a
                  href={`tel:${site.hotline}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  <Icon icon="lucide:phone-call" width={16} height={16} />
                  {site.hotline}
                </a>
                <motion.button
                  type="button"
                  whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
                  onClick={handleCopyHotline}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-teal-950 transition hover:border-teal-500"
                >
                  <Icon
                    icon={hotlineCopied ? "lucide:check" : "lucide:copy"}
                    width={15}
                    height={15}
                  />
                  <span>{hotlineCopied ? labels.labPrep.copied : labels.labPrep.copyHotline}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Medical Leadership & Org Structure */}
      <section id="org" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-5xl px-5">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
              {labels.org.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">{labels.org.subtitle}</p>
          </div>
          <OrgStructureTree
            nodes={orgTree}
            locale={locale}
            labels={{
              medicalDirector: labels.org.medicalDirector,
              viewProfile: labels.doctors.viewProfile,
            }}
          />
        </div>
      </section>

      {/* Insurance Contractors (ALL 78 CLICKABLE -> DETAIL CHECKLIST DIALOG) */}
      <section id="insurance" className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.insurance.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{labels.insurance.subtitle}</p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <input
                value={insQuery}
                onChange={(e) => setInsQuery(e.target.value)}
                placeholder={labels.insurance.searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-teal-600 sm:w-72"
              />
              <span className="tag-rect tag-slate shrink-0 tabular-nums">
                {filteredContractors.length} / {contractors.length}
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredContractors.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => openContractor(c)}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center transition hover:border-teal-500 hover:shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.logoUrl}
                  alt={pickText(c.name, locale)}
                  loading="lazy"
                  className="h-12 w-full object-contain"
                />
                <span className="line-clamp-2 text-[11px] font-medium text-slate-700">
                  {pickText(c.name, locale)}
                </span>
              </button>
            ))}
            {filteredContractors.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                {labels.insurance.empty}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Heritage / History Timeline (1982–Today) */}
      {history.length > 0 && (
        <section id="history" className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mb-10">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.history.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{labels.history.subtitle}</p>
            </div>
            <div className="grid gap-5 md:grid-cols-4">
              {history.map((m, idx) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.sm }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduce ? undefined : { y: -2 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: motionTokens.duration.normal,
                    delay: idx * 0.05,
                    ease: motionTokens.easing.smooth,
                  }}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="tag-rect tag-teal">{m.year}</span>
                  <h3 className="mt-3 text-base font-semibold text-slate-950">
                    {pickText(m.title, locale)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {pickText(m.detail, locale)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About & Verified FAQs */}
      <section id="faqs" className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              {labels.about.title}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              {aboutParas.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              {labels.about.faqsTitle}
            </h2>
            <div className="mt-4 space-y-3">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-slate-900">
                    <span>{pickText(faq.q, locale)}</span>
                    <Icon
                      icon="lucide:chevron-down"
                      width={16}
                      height={16}
                      className="shrink-0 text-slate-400 transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {pickText(faq.a, locale)}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us + Working Form */}
      <section id="contact" className="border-t border-slate-200 bg-slate-950 py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">{labels.about.contactTitle}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
              {labels.about.contactSubtitle}
            </p>
            <div className="mt-6 space-y-3">
              <a
                href={`tel:${site.hotline}`}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-teal-400"
              >
                <Icon icon="lucide:phone-call" width={20} height={20} className="text-teal-300" />
                <div>
                  <p className="text-xs text-slate-400">{labels.about.hotlineCard}</p>
                  <p className="text-xl font-semibold text-white">{site.hotline}</p>
                </div>
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-teal-400"
              >
                <Icon icon="lucide:map-pin" width={20} height={20} className="text-teal-300" />
                <div>
                  <p className="text-xs text-slate-400">{labels.about.addressCard}</p>
                  <p className="text-sm text-white">{pickText(site.address, locale)}</p>
                  <p className="mt-0.5 text-xs text-teal-300">{labels.about.directions}</p>
                </div>
              </a>
              <a
                href={`mailto:${site.email}`}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-teal-400"
              >
                <Icon icon="lucide:mail" width={20} height={20} className="text-teal-300" />
                <div>
                  <p className="text-xs text-slate-400">{labels.about.emailCard}</p>
                  <p className="text-sm text-white">{site.email}</p>
                </div>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            {contactSent ? (
              <div className="flex h-full flex-col justify-center space-y-4 py-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-400 text-teal-950">
                  <Icon icon="lucide:check" width={24} height={24} />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  {labels.about.formSuccessTitle}
                </h3>
                <p className="text-sm leading-relaxed text-slate-300">
                  {labels.about.formSuccessBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSent(false);
                    setContactName("");
                    setContactPhone("");
                    setContactMessage("");
                  }}
                  className="inline-flex min-h-10 w-fit items-center rounded-xl border border-white/25 px-4 text-xs font-semibold text-white hover:bg-white/10"
                >
                  {labels.about.formSubmit}
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="mb-1 block text-xs font-medium text-slate-300">
                      {labels.about.formName}
                    </span>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block text-xs font-medium text-slate-300">
                      {labels.about.formPhone}
                    </span>
                    <input
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                    />
                  </label>
                </div>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs font-medium text-slate-300">
                    {labels.about.formTopic}
                  </span>
                  <select
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                  >
                    <option value="appointment">{labels.about.topicAppointment}</option>
                    <option value="insurance">{labels.about.topicInsurance}</option>
                    <option value="lab">{labels.about.topicLab}</option>
                    <option value="feedback">{labels.about.topicFeedback}</option>
                    <option value="general">{labels.about.topicGeneral}</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs font-medium text-slate-300">
                    {labels.about.formMessage}
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-teal-400"
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-xl bg-teal-400 px-4 text-sm font-semibold text-teal-950 transition hover:bg-teal-300"
                >
                  {labels.about.formSubmit}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 px-5 pt-5 text-xs text-slate-400">
          {labels.about.footerRights}
        </div>
      </section>

      {/* Insurance Provider Detail Dialog */}
      <dialog
        ref={insDialogRef}
        aria-labelledby="ins-dialog-title"
        className="m-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
      >
        {activeContractor && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeContractor.logoUrl}
                  alt={pickText(activeContractor.name, locale)}
                  className="h-12 w-16 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                />
                <div>
                  <p className="text-xs font-medium text-teal-700">{labels.insurance.dialogTitle}</p>
                  <h2 id="ins-dialog-title" className="text-base font-semibold text-slate-950">
                    {pickText(activeContractor.name, locale)}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => insDialogRef.current?.close()}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <Icon icon="lucide:x" width={18} height={18} />
              </button>
            </div>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              {[labels.insurance.checklist1, labels.insurance.checklist2, labels.insurance.checklist3].map(
                (item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Icon
                      icon="lucide:check-circle-2"
                      width={16}
                      height={16}
                      className="mt-0.5 shrink-0 text-teal-700"
                    />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>
            <a
              href={`tel:${site.hotline}`}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Icon icon="lucide:phone-call" width={15} height={15} />
              {labels.insurance.callBilling}
            </a>
          </div>
        )}
      </dialog>

      {/* Persistent Mobile Emergency Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md md:hidden print:hidden">
        <a
          href={`tel:${site.hotline}`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white shadow-sm"
        >
          <Icon icon="lucide:phone-call" width={17} height={17} />
          {labels.hotlineLabel}: {site.hotline}
        </a>
      </div>

      <BackToTop label={BACK_TO_TOP_LABEL[locale]} />
    </div>
  );
}
