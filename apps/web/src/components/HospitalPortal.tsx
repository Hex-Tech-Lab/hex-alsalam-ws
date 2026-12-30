"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type {
  Contractor,
  DepartmentSummary,
  DoctorCardSummary,
  HistoryMilestone,
  LabPrepGuide,
  Locale,
  LocalizedFaq,
  OrgNode,
  SiteContent,
} from "@hex-alsalam/domain/types";
import { pickList, pickText } from "@hex-alsalam/domain/text";
import { Icon } from "@/components/AppIcon";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { copyTextSafely } from "@/lib/clipboard";
import { motionTokens, springs } from "@/lib/motion-tokens";
import { createMultilingualFuse } from "@/lib/multilingual-search";
import { BackToTop } from "./BackToTop";
import { BookingLookupCard } from "./BookingLookupCard";
import { CommandPalette } from "./CommandPalette";
import { DoctorMonogram } from "./DoctorMonogram";
import { FastingTimer } from "./FastingTimer";
import { HospitalCapabilitiesBento } from "./HospitalCapabilitiesBento";
import { HospitalZoomShowcase } from "./HospitalZoomShowcase";
import { LanguageMenu } from "./LanguageMenu";
import { LazySection } from "./LazySection";
import { LeadershipShowcase } from "./LeadershipShowcase";
import { RollingCounter } from "./RollingCounter";
import { ScrollProgressRail } from "./ScrollProgressRail";
import { SpecialtyIconTile } from "./SpecialtyIconTile";
import { ThemeToggle } from "./ThemeToggle";

const OrgStructureTree = dynamic(
  () => import("./OrgStructureTree").then((m) => m.OrgStructureTree),
  {
    loading: () => (
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200/50 dark:bg-slate-800/50" aria-hidden="true" />
    ),
  }
);

const HeritageScrollTimeline = dynamic(
  () => import("./HeritageScrollTimeline").then((m) => m.HeritageScrollTimeline),
  {
    loading: () => (
      <div className="h-80 animate-pulse rounded-2xl bg-slate-200/50 dark:bg-slate-800/50" aria-hidden="true" />
    ),
  }
);

interface PortalPersistedState {
  depTab?: "clinic" | "service";
  depQuery?: string;
  docQuery?: string;
  docMode?: "all" | "schedules" | "photos";
  rankFilter?: string;
  visibleDocs?: number;
  insQuery?: string;
  activePrepId?: string;
  scrollY?: number;
}

interface HospitalPortalProps {
  locale: Locale;
  site: SiteContent;
  clinics: DepartmentSummary[];
  services: DepartmentSummary[];
  doctors: DoctorCardSummary[];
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
      sendEmail: string;
      copyDetails: string;
      copiedDetails: string;
      copyFailed: string;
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
  const [heroSearchOpen, setHeroSearchOpen] = useState(false);
  const [showAllDeps, setShowAllDeps] = useState(false);
  const [showAllIns, setShowAllIns] = useState(false);
  const [hotlineCopyState, setHotlineCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [msgCopyState, setMsgCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const glowOneY = useTransform(heroProgress, [0, 1], [0, 130]);
  const glowTwoY = useTransform(heroProgress, [0, 1], [0, -95]);
  const heroContentY = useTransform(heroProgress, [0, 1], [0, 62]);
  const heroContentScale = useTransform(heroProgress, [0, 1], [1, 0.94]);
  const heroContentOpacity = useTransform(heroProgress, [0, 1], [1, 0.55]);
  const statsY = useTransform(heroProgress, [0, 1], [0, -34]);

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
  const [forceLazyMount, setForceLazyMount] = useState(false);
  const stateKey = `alsalam-portal-state-v1-${locale}`;
  const restoredRef = useRef(false);

  // Restore scroll position & filter state on reload/back navigation
  useEffect(() => {
    if (restoredRef.current || typeof window === "undefined") return;
    restoredRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(stateKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as PortalPersistedState;
      window.setTimeout(() => {
        if (saved.depTab === "clinic" || saved.depTab === "service") setDepTab(saved.depTab);
        if (typeof saved.depQuery === "string") setDepQuery(saved.depQuery);
        if (typeof saved.docQuery === "string") setDocQuery(saved.docQuery);
        if (saved.docMode === "all" || saved.docMode === "schedules" || saved.docMode === "photos") {
          setDocMode(saved.docMode);
        }
        if (typeof saved.rankFilter === "string") setRankFilter(saved.rankFilter);
        if (typeof saved.visibleDocs === "number" && saved.visibleDocs >= 12) {
          setVisibleDocs(Math.min(saved.visibleDocs, 200));
        }
        if (typeof saved.insQuery === "string") setInsQuery(saved.insQuery);
        if (typeof saved.activePrepId === "string" && saved.activePrepId) {
          setActivePrepId(saved.activePrepId);
        }
        if (!window.location.hash && typeof saved.scrollY === "number" && saved.scrollY > 80) {
          setForceLazyMount(true);
          const targetY = saved.scrollY;
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
            window.setTimeout(() => {
              window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
            }, 180);
          });
        }
      }, 0);
    } catch {
      // Ignore corrupt/blocked sessionStorage
    }
  }, [stateKey]);

  // Persist filter state + scroll position continuously
  useEffect(() => {
    if (typeof window === "undefined") return;
    let scrollTimer: number | null = null;

    const persist = () => {
      try {
        const payload: PortalPersistedState = {
          depTab,
          depQuery,
          docQuery,
          docMode,
          rankFilter,
          visibleDocs,
          insQuery,
          activePrepId,
          scrollY: Math.round(window.scrollY),
        };
        window.sessionStorage.setItem(stateKey, JSON.stringify(payload));
      } catch {
        // Ignore storage quota/privacy errors
      }
    };

    persist();

    const onScroll = () => {
      if (scrollTimer !== null) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null;
        persist();
      }, 150);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", persist);
    window.addEventListener("beforeunload", persist);
    return () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", persist);
      window.removeEventListener("beforeunload", persist);
    };
  }, [
    stateKey,
    depTab,
    depQuery,
    docQuery,
    docMode,
    rankFilter,
    visibleDocs,
    insQuery,
    activePrepId,
  ]);

  const mdSet = useMemo(() => new Set(medicalDirectorDocCds), [medicalDirectorDocCds]);

  const searchDeps = useMemo(() => {
    const src = depTab === "clinic" ? clinics : services;
    return createMultilingualFuse(src, (d) => [
      { name: "en", value: d.title.en, weight: 2 },
      { name: "ar", value: d.title.ar, weight: 2 },
      { name: "fr", value: d.title.fr ?? "", weight: 2 },
      { name: "sum", value: `${d.summary.en} ${d.summary.ar}`, weight: 1 },
    ]);
  }, [depTab, clinics, services]);

  const filteredDeps = useMemo(() => {
    const src = depTab === "clinic" ? clinics : services;
    if (!depQuery.trim()) return src;
    return searchDeps(depQuery);
  }, [depTab, depQuery, clinics, services, searchDeps]);

  const schedulesCount = useMemo(
    () => doctors.filter((d) => d.hasSchedule).length,
    [doctors]
  );

  const searchDocs = useMemo(
    () =>
      createMultilingualFuse(doctors, (d) => [
        { name: "nameEn", value: d.name.en, weight: 3 },
        { name: "nameAr", value: d.name.ar, weight: 3 },
        { name: "nameFr", value: d.name.fr ?? "", weight: 3 },
        { name: "titleEn", value: d.title.en, weight: 2 },
        { name: "titleAr", value: d.title.ar, weight: 2 },
        { name: "titleFr", value: d.title.fr ?? "", weight: 2 },
        { name: "uni", value: d.credentials?.university ?? "", weight: 1 },
      ]),
    [doctors]
  );

  const filteredDocs = useMemo(() => {
    const base = docQuery.trim() ? searchDocs(docQuery) : doctors;
    return base.filter((d) => {
      if (docMode === "schedules" && !d.hasSchedule) return false;
      if (docMode === "photos" && !d.hasRealPhoto) return false;
      if (rankFilter === "professor") {
        const rk = d.credentials?.academicRank ?? "";
        if (!["professor", "professor_emeritus", "assistant_professor", "lecturer"].includes(rk)) {
          return false;
        }
      } else if (rankFilter !== "all" && d.credentials?.academicRank !== rankFilter) {
        return false;
      }
      return true;
    });
  }, [doctors, docQuery, docMode, rankFilter, searchDocs]);

  const searchContractors = useMemo(
    () =>
      createMultilingualFuse(contractors, (c) => [
        { name: "en", value: c.name.en, weight: 2 },
        { name: "ar", value: c.name.ar, weight: 2 },
        { name: "fr", value: c.name.fr ?? "", weight: 2 },
        { name: "slug", value: c.slug, weight: 1 },
      ]),
    [contractors]
  );

  const filteredContractors = useMemo(() => {
    if (!insQuery.trim()) return contractors;
    return searchContractors(insQuery);
  }, [contractors, insQuery, searchContractors]);

  const searchAllDeps = useMemo(
    () =>
      createMultilingualFuse([...clinics, ...services], (d) => [
        { name: "en", value: d.title.en, weight: 2 },
        { name: "ar", value: d.title.ar, weight: 2 },
        { name: "fr", value: d.title.fr ?? "", weight: 2 },
        { name: "sum", value: `${d.summary.en} ${d.summary.ar}`, weight: 1 },
      ]),
    [clinics, services]
  );

  const heroMatches = useMemo(() => {
    const q = heroSearch.trim();
    if (q.length < 2) return null;
    const ql = q.toLowerCase();
    const matchedDocs = searchDocs(q).slice(0, 3);
    const matchedDeps = searchAllDeps(q).slice(0, 3);
    const matchedIns = searchContractors(q).slice(0, 3);
    const insExact = matchedIns.some((c) => `${c.name.en} ${c.name.ar} ${c.name.fr ?? ""}`.toLowerCase().includes(ql));
    const depExact = matchedDeps.some((d) => `${d.title.en} ${d.title.ar} ${d.title.fr ?? ""}`.toLowerCase().includes(ql));
    return {
      docs: matchedDocs,
      deps: matchedDeps,
      ins: matchedIns,
      prioritize: insExact ? ("ins" as const) : depExact ? ("dep" as const) : ("doc" as const),
      total: matchedDocs.length + matchedDeps.length + matchedIns.length,
    };
  }, [heroSearch, searchDocs, searchAllDeps, searchContractors]);

  const featuredDoctors = useMemo(() => {
    const md = doctors.filter((d) => mdSet.has(d.docCd) && d.hasRealPhoto);
    const others = doctors.filter((d) => !mdSet.has(d.docCd) && d.hasRealPhoto && d.hasSchedule);
    return [...md, ...others].slice(0, 3);
  }, [doctors, mdSet]);

  const showcaseConsultants = useMemo(() => {
    const priority = [233, 203, 328, 513, 530, 506];
    const byId = new Map(doctors.filter((d) => d.hasRealPhoto).map((d) => [d.docCd, d]));
    const picked = priority.map((id) => byId.get(id)).filter((d): d is DoctorCardSummary => Boolean(d));
    if (picked.length >= 6) return picked.slice(0, 6);
    const extras = doctors.filter((d) => d.hasRealPhoto && !priority.includes(d.docCd)).slice(0, 6 - picked.length);
    return [...picked, ...extras];
  }, [doctors]);

  const doctorNamesMap = useMemo(
    () => new Map(doctors.map((d) => [d.docCd, pickText(d.name, locale)])),
    [doctors, locale]
  );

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
    setHeroSearchOpen(false);
    const mDocs = searchDocs(q);
    const mDeps = searchAllDeps(q);
    const mIns = searchContractors(q);
    if (mDocs.length === 0 && mDeps.length > 0) {
      setDepTab(mDeps[0].type);
      setDepQuery(q);
      setShowAllDeps(true);
      document.getElementById("departments")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (mDocs.length === 0 && mDeps.length === 0 && mIns.length > 0) {
      setInsQuery(q);
      setShowAllIns(true);
      document.getElementById("insurance")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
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
    setMsgCopyState("idle");
    setContactSent(true);
  };

  const handleCopyHotline = async () => {
    const ok = await copyTextSafely(site.hotline);
    setHotlineCopyState(ok ? "copied" : "failed");
    if (ok) {
      toast.success(`${labels.labPrep.copied}: ${site.hotline}`);
      window.setTimeout(() => setHotlineCopyState("idle"), 1800);
    } else {
      toast.error(site.hotline);
    }
  };

  const contactTopicLabel =
    contactTopic === "appointment"
      ? labels.about.topicAppointment
      : contactTopic === "insurance"
        ? labels.about.topicInsurance
        : contactTopic === "lab"
          ? labels.about.topicLab
          : contactTopic === "feedback"
            ? labels.about.topicFeedback
            : labels.about.topicGeneral;

  const contactBody = [
    `Name: ${contactName.trim()}`,
    `Contact: ${contactPhone.trim()}`,
    `Topic: ${contactTopicLabel}`,
    "",
    contactMessage.trim(),
  ].join("\n");

  const contactMailtoHref = `mailto:${site.email}?subject=${encodeURIComponent(
    `${contactTopicLabel} — ${labels.brandName}`
  )}&body=${encodeURIComponent(contactBody)}`;

  const handleCopyMessage = async () => {
    const ok = await copyTextSafely(contactBody);
    setMsgCopyState(ok ? "copied" : "failed");
    if (ok) {
      toast.success(labels.about.copiedDetails);
      window.setTimeout(() => setMsgCopyState("idle"), 2000);
    } else {
      toast.error(labels.about.copyFailed);
    }
  };

  const activeGuide = labGuides.find((g) => g.id === activePrepId) ?? labGuides[0];
  const activeDepTotal = depTab === "clinic" ? clinics.length : services.length;
  const history: HistoryMilestone[] = site.history ?? [];
  const faqs: LocalizedFaq[] = site.faqsLocalized ?? [];
  const aboutParas = pickList(site.about, locale);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 dark:bg-[#07111c]">
      {/* Sticky Header with Official Logo */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1624]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3">
          <a href="#top" className="flex min-w-0 shrink items-center gap-3" aria-label={labels.brandName}>
            <span className="brand-logo-wrap inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/alsalam-logo.png"
                alt={labels.brandName}
                className="h-7 w-auto object-contain sm:h-10"
              />
            </span>
            <span className="hidden border-s border-slate-200 ps-3 text-xs font-medium text-slate-500 sm:inline dark:border-slate-700 dark:text-slate-400">
              {labels.brandBranch}
            </span>
          </a>

          <nav className="hidden items-center gap-4 text-[13px] font-medium text-slate-600 xl:flex dark:text-slate-300">
            <a href="#departments" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.departments}</a>
            <a href="#doctors" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.doctors}</a>
            <a href="#lab-prep" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.labPrep}</a>
            <a href="#org" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.org}</a>
            <a href="#insurance" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.insurance}</a>
            <a href="#history" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.history}</a>
            <a href="#contact" className="whitespace-nowrap hover:text-teal-800 dark:hover:text-teal-300">{labels.nav.contact}</a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <CommandPalette
              locale={locale}
              doctors={doctors}
              clinics={clinics}
              services={services}
              contractors={contractors}
              onSelectContractor={openContractor}
            />
            <LanguageMenu locale={locale} />

            <ThemeToggle locale={locale} />

            <a
              href={`tel:${site.hotline}`}
              className="hidden min-h-10 items-center gap-2 rounded-xl bg-teal-700 px-3.5 text-sm font-semibold text-white hover:bg-teal-800 sm:inline-flex dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
            >
              <Icon icon="lucide:phone-call" width={15} height={15} />
              {site.hotline}
            </a>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      {/* Hero with cohesive daylight Light / obsidian Dark theme + subtle scroll depth */}
      <section
        id="top"
        ref={heroRef}
        className="relative z-30 border-b border-slate-200/80 bg-gradient-to-br from-teal-50 via-white to-slate-100 text-slate-950 dark:border-slate-800 dark:from-slate-950 dark:via-[#0b1826] dark:to-teal-950 dark:text-white"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            style={reduce ? undefined : { y: glowOneY }}
            className="absolute -top-24 end-0 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl will-change-transform dark:bg-teal-500/20"
          />
          <motion.div
            style={reduce ? undefined : { y: glowTwoY }}
            className="absolute -bottom-24 start-0 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl will-change-transform dark:bg-cyan-500/15"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-10 md:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
            <motion.div
              initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.md }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionTokens.duration.slow, ease: motionTokens.easing.smooth }}
              style={
                reduce
                  ? undefined
                  : { y: heroContentY, scale: heroContentScale, opacity: heroContentOpacity }
              }
              className="origin-left will-change-transform rtl:origin-right"
            >
              <span className="inline-flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-900 dark:border-teal-400/30 dark:bg-teal-500/10 dark:text-teal-200">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-300" />
                {labels.hero.eyebrow}
              </span>
              <h1 className="font-display font-hero-ar mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 md:text-5xl xl:text-6xl dark:text-white">
                {labels.hero.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg dark:text-slate-300">
                {labels.hero.subtitle}
              </p>

              <div className="relative mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-xl">
                  <form
                    onSubmit={handleHeroSearch}
                    className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/95 p-1.5 shadow-sm backdrop-blur-md focus-within:border-teal-600 dark:border-white/15 dark:bg-white/10 dark:focus-within:border-teal-400"
                  >
                    <Icon icon="lucide:search" width={18} height={18} className="ms-2.5 shrink-0 text-teal-700 dark:text-teal-200" />
                    <input
                      value={heroSearch}
                      onFocus={() => setHeroSearchOpen(true)}
                      onBlur={() => window.setTimeout(() => setHeroSearchOpen(false), 180)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setHeroSearchOpen(false);
                      }}
                      onChange={(e) => {
                        setHeroSearch(e.target.value);
                        setHeroSearchOpen(true);
                      }}
                      placeholder={labels.hero.searchPlaceholder}
                      className="w-full min-w-0 bg-transparent px-1.5 py-2 text-sm text-slate-950 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-300"
                    />
                    <button
                      type="submit"
                      className="min-h-10 shrink-0 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
                    >
                      {labels.hero.ctaDoctors}
                    </button>
                  </form>

                  {/* Unified Live Multi-Facet Dropdown (Doctors + Clinics/Services + Insurance) */}
                  {heroSearchOpen && heroMatches && (
                    <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-[#0f1d2e]">
                      {heroMatches.total === 0 ? (
                        <p className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                          {labels.doctors.noResults}
                        </p>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {heroMatches.ins.length > 0 && (
                            <div className={heroMatches.prioritize === "ins" ? "order-1" : "order-3 border-t border-slate-100 pt-2 dark:border-slate-800"}>
                              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                                {labels.nav.insurance}
                              </p>
                              {heroMatches.ins.map((ins) => (
                                <button
                                  key={ins.slug}
                                  type="button"
                                  onMouseDown={() => {
                                    setHeroSearchOpen(false);
                                    openContractor(ins);
                                  }}
                                  className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs hover:bg-teal-50 dark:hover:bg-slate-800"
                                >
                                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                                    {pickText(ins.name, locale)}
                                  </span>
                                  <Icon icon="lucide:shield-check" width={14} height={14} className="shrink-0 text-teal-700 dark:text-teal-300" />
                                </button>
                              ))}
                            </div>
                          )}
                          {heroMatches.deps.length > 0 && (
                            <div className={heroMatches.prioritize === "dep" ? "order-1" : "order-2 border-t border-slate-100 pt-2 dark:border-slate-800"}>
                              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                                {labels.nav.departments}
                              </p>
                              {heroMatches.deps.map((dep) => (
                                <Link
                                  key={dep.depCd}
                                  href={`/departments/${dep.depCd}`}
                                  className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-teal-50 dark:hover:bg-slate-800"
                                >
                                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                                    {pickText(dep.title, locale)}
                                  </span>
                                  <span className="tag-rect tag-slate shrink-0">
                                    {dep.type === "clinic" ? labels.departments.tabClinics : labels.departments.tabServices}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                          {heroMatches.docs.length > 0 && (
                            <div className={heroMatches.prioritize === "doc" ? "order-1" : "order-3 border-t border-slate-100 pt-2 dark:border-slate-800"}>
                              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                {labels.nav.doctors}
                              </p>
                              {heroMatches.docs.map((d) => (
                                <Link
                                  key={d.docCd}
                                  href={`/doctors/${d.docCd}`}
                                  className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-teal-50 dark:hover:bg-slate-800"
                                >
                                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                                    {pickText(d.name, locale)}
                                  </span>
                                  <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                    {pickText(d.title, locale)}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <a
                  href={`tel:${site.hotline}`}
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-semibold text-teal-950 shadow-xs hover:border-teal-500 hover:bg-teal-50 dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
                >
                  <Icon icon="lucide:phone-call" width={16} height={16} />
                  {labels.hero.ctaEmergency}
                </a>
              </div>

              {/* Compact 4-Metric Bar */}
              <motion.div
                style={reduce ? undefined : { y: statsY }}
                className="mt-8 grid grid-cols-2 gap-3 will-change-transform sm:grid-cols-4"
              >
                {[
                  { value: site.stats.clinics, label: labels.hero.statClinics },
                  { value: site.stats.services, label: labels.hero.statServices },
                  { value: site.stats.doctorsIndex, label: labels.hero.statDoctors },
                  { value: site.stats.contractors, label: labels.hero.statInsurance },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-200/90 bg-white/80 px-3.5 py-3 shadow-xs dark:border-white/10 dark:bg-white/5"
                  >
                    <RollingCounter
                      value={stat.value}
                      className="font-display text-2xl font-semibold tabular-nums text-slate-950 md:text-3xl dark:text-white"
                    />
                    <p className="mt-0.5 text-[11px] leading-tight text-slate-600 dark:text-slate-300">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Asymmetric End Column: Architectural Hospital Command Card + Featured Consultants */}
            <motion.aside
              initial={{ opacity: reduce ? 1 : 0.9, y: reduce ? 0 : motionTokens.distance.sm }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionTokens.duration.slow, delay: 0.08, ease: motionTokens.easing.smooth }}
              className="relative overflow-hidden rounded-3xl border border-teal-500/25 bg-[#071a22] p-5 text-white shadow-xl md:p-6"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {locale === "ar" ? "الطوارئ مفتوحة الآن · 24/7" : locale === "fr" ? "Urgences ouvertes · 24h/24" : "ER Open Now · 24/7"}
                </span>
                <span className="font-mono text-[11px] text-slate-400">EST. 1982</span>
              </div>

              <div className="relative z-10 mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  {locale === "ar" ? "أطباء مختارون بمواعيد متاحة" : locale === "fr" ? "Médecins à la une" : "Featured Consultants"}
                </p>
                <div className="mt-3 space-y-2.5">
                  {featuredDoctors.map((doc) => (
                    <Link
                      key={doc.docCd}
                      href={`/doctors/${doc.docCd}`}
                      className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5 transition hover:border-teal-400/50 hover:bg-white/[0.1]"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-slate-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={doc.imageUrl}
                          alt={pickText(doc.name, locale)}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white group-hover:text-teal-200">
                          {pickText(doc.name, locale)}
                        </p>
                        <p className="truncate text-[11px] text-slate-300">
                          {pickText(doc.title, locale)}
                        </p>
                      </div>
                      <Icon
                        icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"}
                        width={15}
                        height={15}
                        className="shrink-0 text-teal-300 transition group-hover:translate-x-0.5"
                      />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                <a
                  href="#departments"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-teal-400 px-3 text-xs font-semibold text-teal-950 hover:bg-teal-300"
                >
                  <Icon icon="lucide:hospital" width={14} height={14} />
                  {labels.quickActions.clinics}
                </a>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <Icon icon="lucide:map-pin" width={14} height={14} />
                  {labels.quickActions.directions}
                </a>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      {/* Persistent Global Quick-Action Strip */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1624]">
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
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
                item.accent
                  ? "border-teal-700 bg-teal-700 text-white hover:bg-teal-800 dark:border-teal-500 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
                  : "border-slate-200 bg-slate-50 text-teal-950 hover:border-teal-400 hover:bg-teal-50 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-teal-200 dark:hover:border-teal-400 dark:hover:bg-[#0c2b33]"
              }`}
            >
              <Icon icon={item.icon} width={16} height={16} />
              <span className="truncate">{item.label}</span>
            </a>
          ))}
        </div>
      </section>

      {/* True Sticky Animated Zoom-Scroll Campus Showcase (desktop md+) */}
      <HospitalZoomShowcase
        locale={locale}
        hotline={site.hotline}
        clinicsCount={site.stats.clinics}
        servicesCount={site.stats.services}
        doctorsCount={site.stats.doctorsIndex}
        contractorsCount={site.stats.contractors}
      />

      {/* Clinics & Diagnostic Services (ALL CLICKABLE, zero CGI hotlinks) */}
      <section id="departments" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
              {labels.departments.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{labels.departments.subtitle}</p>
          </div>

          <div className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="relative flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#0f1d2e]">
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
                    className={`relative min-h-9 rounded-lg px-4 text-sm font-medium ${
                      active ? "text-white dark:text-teal-950" : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="depTabPill"
                        transition={springs.snappy}
                        className="absolute inset-0 rounded-lg bg-teal-700 dark:bg-teal-400"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
              <input
                value={depQuery}
                onChange={(e) => setDepQuery(e.target.value)}
                placeholder={labels.departments.filterPlaceholder}
                className="min-h-11 w-0 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-600 sm:w-56 sm:flex-none dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-teal-400"
              />
              <span className="tag-rect tag-slate shrink-0 tabular-nums">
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
            {filteredDeps.map((dept, idx) => {
              const count = dept.linkedDocCount;
              const hideOnMobile = !showAllDeps && !depQuery.trim() && idx >= 8;
              return (
                <Link
                  key={dept.depCd}
                  href={`/departments/${dept.depCd}`}
                  className={`group flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-teal-500 hover:shadow-md dark:border-slate-800 dark:bg-[#0f1d2e] dark:hover:border-teal-400 ${
                    hideOnMobile ? "hidden sm:flex" : "flex"
                  }`}
                >
                  <SpecialtyIconTile titleEn={dept.title.en} type={dept.type} locale={locale} size="card" />
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-heading line-clamp-2 text-sm font-semibold text-slate-950 group-hover:text-teal-800 dark:text-white dark:group-hover:text-teal-300">
                        {pickText(dept.title, locale)}
                      </h3>
                      {count > 0 && (
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {labels.departments.physiciansCount.replace("{count}", String(count))}
                        </p>
                      )}
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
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
              <p className="col-span-full py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {labels.departments.empty}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
        {!depQuery.trim() && filteredDeps.length > 8 && (
          <div className="mt-5 flex justify-center sm:hidden">
            <button
              type="button"
              onClick={() => setShowAllDeps((v) => !v)}
              className="min-h-10 rounded-xl border border-slate-300 bg-white px-5 text-xs font-semibold text-teal-900 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-teal-200"
            >
              {showAllDeps
                ? locale === "ar" ? "عرض أقل" : locale === "fr" ? "Afficher moins" : "Show fewer"
                : locale === "ar" ? `عرض الكل (${filteredDeps.length})` : locale === "fr" ? `Tout afficher (${filteredDeps.length})` : `Show all (${filteredDeps.length})`}
            </button>
          </div>
        )}
      </section>

      {/* Doctors Directory (ALL 200 CLICKABLE + RANK/DEGREE TAGS) */}
      <section id="doctors" className="scroll-mt-20 border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#0b1624]">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
                {labels.doctors.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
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
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white sm:w-80 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-teal-400"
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
                className={`min-h-9 rounded-md border px-3.5 text-xs font-semibold ${
                  docMode === btn.key
                    ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-200 dark:hover:border-teal-400"
                }`}
              >
                {btn.label}
              </button>
            ))}

            <span className="mx-1 text-slate-300 dark:text-slate-700">|</span>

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
                className={`min-h-9 rounded-md border px-3 text-xs font-medium ${
                  rankFilter === rf.key
                    ? "border-slate-900 bg-slate-900 text-white dark:border-teal-300 dark:bg-slate-100 dark:text-teal-950"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-[#0a1624] dark:text-slate-300 dark:hover:border-slate-500"
                }`}
              >
                {rf.label}
              </button>
            ))}

            {hasDocFilters && (
              <button
                type="button"
                onClick={resetDocFilters}
                className="min-h-9 rounded-md px-3 text-xs font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-950 dark:text-teal-300 dark:hover:text-teal-200"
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
                      ? "border-teal-400 bg-teal-50/40 dark:border-teal-600 dark:bg-[#0c2b33]"
                      : "border-slate-200 bg-slate-50/60 hover:border-teal-300 dark:border-slate-800 dark:bg-[#0f1d2e] dark:hover:border-teal-500"
                  }`}
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                        {doc.hasRealPhoto && doc.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={doc.imageUrl}
                            alt={pickText(doc.name, locale)}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <DoctorMonogram docCd={doc.docCd} name={pickText(doc.name, locale)} locale={locale} size="md" />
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
                        <h3 className="font-heading mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                          {pickText(doc.name, locale)}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {pickText(doc.title, locale)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                    {doc.hasSchedule && (
                      <span className="tag-rect tag-slate">
                        <Icon icon="lucide:clock" width={12} height={12} />
                        {labels.doctors.badgeSchedule}
                      </span>
                    )}
                    <Link
                      href={`/doctors/${doc.docCd}`}
                      className="ms-auto inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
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
              <p className="col-span-full py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {labels.doctors.noResults}
              </p>
            )}
          </div>

          {filteredDocs.length > visibleDocs && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleDocs((n) => n + 24)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-900 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-100 dark:hover:border-teal-400 dark:hover:text-teal-200"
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
        <section id="lab-prep" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
                {labels.labPrep.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {labels.labPrep.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <motion.button
                type="button"
                whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
                onClick={() => window.print()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-200 dark:hover:border-teal-400"
              >
                <Icon icon="lucide:printer" width={14} height={14} />
                {labels.labPrep.printChecklist}
              </motion.button>
              <button
                type="button"
                onClick={() => setCheckedSteps({})}
                className="min-h-9 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-200 dark:hover:border-teal-400"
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
                  className={`relative min-h-10 rounded-lg border px-4 text-sm font-medium ${
                    active
                      ? "border-teal-700 text-white dark:border-teal-400 dark:text-teal-950"
                      : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-200 dark:hover:border-teal-400"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="labPrepPill"
                      transition={springs.snappy}
                      className="absolute inset-0 rounded-[7px] bg-teal-700 dark:bg-teal-400"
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
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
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
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm hover:border-teal-400 dark:border-slate-700 dark:bg-[#0a1624] dark:hover:border-teal-400">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="mt-0.5 h-4 w-4 accent-teal-700 dark:accent-teal-400"
                          />
                          <span className={checked ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-200"}>
                            {step}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-6 dark:border-teal-800 dark:from-[#0c2b33] dark:to-[#0f1d2e]">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-500 dark:text-teal-950">
                    <Icon icon="lucide:clipboard-check" width={22} height={22} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">
                    {labels.labPrep.resultsTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {labels.labPrep.resultsBody}
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 print:hidden">
                  <a
                    href={`tel:${site.hotline}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
                  >
                    <Icon icon="lucide:phone-call" width={16} height={16} />
                    {site.hotline}
                  </a>
                  <motion.button
                    type="button"
                    whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
                    onClick={handleCopyHotline}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-teal-950 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-teal-200 dark:hover:border-teal-400"
                  >
                    <Icon
                      icon={hotlineCopyState === "copied" ? "lucide:check" : "lucide:copy"}
                      width={15}
                      height={15}
                    />
                    <span>
                      {hotlineCopyState === "copied"
                        ? labels.labPrep.copied
                        : hotlineCopyState === "failed"
                          ? site.hotline
                          : labels.labPrep.copyHotline}
                    </span>
                  </motion.button>
                </div>
              </div>
              <FastingTimer locale={locale} />
            </div>
          </div>
        </section>
      )}

      {/* Medical Leadership & Org Structure */}
      <section id="org" className="scroll-mt-20 border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#0b1624]">
        <div className="mx-auto max-w-5xl px-5">
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
              {labels.org.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{labels.org.subtitle}</p>
          </div>
          <LeadershipShowcase doctors={showcaseConsultants} locale={locale} />
          <LazySection id="org-tree" minHeight={260} forceMount={forceLazyMount}>
            <OrgStructureTree
              nodes={orgTree}
              locale={locale}
              labels={{
                medicalDirector: labels.org.medicalDirector,
                viewProfile: labels.doctors.viewProfile,
              }}
            />
          </LazySection>
        </div>
      </section>

      {/* Capabilities Bento (21st.dev #9594 adapted to Tailwind v4 + Framer Motion) */}
      <HospitalCapabilitiesBento
        locale={locale}
        clinicsCount={site.stats.clinics}
        servicesCount={site.stats.services}
        contractorsCount={site.stats.contractors}
        hotline={site.hotline}
      />

      {/* Insurance Contractors (ALL 78 CLICKABLE + CRISP WHITE LOGO STAGE IN DARK MODE) */}
      <section id="insurance" className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-[#07111c]">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl dark:text-white">
                {labels.insurance.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{labels.insurance.subtitle}</p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <input
                value={insQuery}
                onChange={(e) => setInsQuery(e.target.value)}
                placeholder={labels.insurance.searchPlaceholder}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-teal-600 sm:w-72 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-teal-400"
              />
              <span className="tag-rect tag-slate shrink-0 tabular-nums">
                {filteredContractors.length} / {contractors.length}
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredContractors.map((c, idx) => {
              const hideOnMobile = !showAllIns && !insQuery.trim() && idx >= 12;
              return (
              <button
                key={c.slug}
                type="button"
                onClick={() => openContractor(c)}
                className={`flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-center transition hover:border-teal-500 hover:shadow-sm dark:border-slate-800 dark:bg-[#0f1d2e] dark:hover:border-teal-400 ${
                  hideOnMobile ? "hidden sm:flex" : "flex"
                }`}
              >
                <span className="flex h-14 w-full items-center justify-center rounded-lg bg-white p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.logoUrl}
                    alt={pickText(c.name, locale)}
                    loading="lazy"
                    decoding="async"
                    className="max-h-11 w-full object-contain"
                  />
                </span>
                <span className="line-clamp-2 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                  {pickText(c.name, locale)}
                </span>
              </button>
              );
            })}
            {filteredContractors.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {labels.insurance.empty}
              </p>
            )}
          </div>
          {!insQuery.trim() && filteredContractors.length > 12 && (
            <div className="mt-5 flex justify-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllIns((v) => !v)}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-5 text-xs font-semibold text-teal-900 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-teal-200"
              >
                {showAllIns
                  ? locale === "ar" ? "عرض أقل" : locale === "fr" ? "Afficher moins" : "Show fewer"
                  : locale === "ar" ? `عرض الكل (${filteredContractors.length})` : locale === "fr" ? `Tout afficher (${filteredContractors.length})` : `Show all (${filteredContractors.length})`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Sticky Scroll-Scrubbed Heritage Timeline (1982–2026) */}
      {history.length > 0 && (
        <LazySection id="history" minHeight={360} forceMount={forceLazyMount}>
          <HeritageScrollTimeline
            title={labels.history.title}
            subtitle={labels.history.subtitle}
            milestones={history}
            locale={locale}
          />
        </LazySection>
      )}

      {/* About & Verified FAQs */}
      <section id="faqs" className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {labels.about.title}
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {aboutParas.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {labels.about.faqsTitle}
            </h2>
            <div className="mt-4 space-y-3">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0f1d2e]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-slate-900 dark:text-white">
                    <span>{pickText(faq.q, locale)}</span>
                    <Icon
                      icon="lucide:chevron-down"
                      width={16}
                      height={16}
                      className="shrink-0 text-slate-400 transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {pickText(faq.a, locale)}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Us + Honest Draft Form (switches cleanly in Light & Dark) */}
      <section id="contact" className="scroll-mt-20 border-t border-slate-200 bg-slate-100 py-16 text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-heading text-2xl font-semibold md:text-3xl">{labels.about.contactTitle}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {labels.about.contactSubtitle}
            </p>
            <div className="mt-6 space-y-3">
              <a
                href={`tel:${site.hotline}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-500 dark:border-white/10 dark:bg-white/5 dark:hover:border-teal-400"
              >
                <Icon icon="lucide:phone-call" width={20} height={20} className="text-teal-700 dark:text-teal-300" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{labels.about.hotlineCard}</p>
                  <p className="text-xl font-semibold text-slate-950 dark:text-white">{site.hotline}</p>
                </div>
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-500 dark:border-white/10 dark:bg-white/5 dark:hover:border-teal-400"
              >
                <Icon icon="lucide:map-pin" width={20} height={20} className="text-teal-700 dark:text-teal-300" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{labels.about.addressCard}</p>
                  <p className="text-sm text-slate-900 dark:text-white">{pickText(site.address, locale)}</p>
                  <p className="mt-0.5 text-xs text-teal-700 dark:text-teal-300">{labels.about.directions}</p>
                </div>
              </a>
              <a
                href={`mailto:${site.email}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-500 dark:border-white/10 dark:bg-white/5 dark:hover:border-teal-400"
              >
                <Icon icon="lucide:mail" width={20} height={20} className="text-teal-700 dark:text-teal-300" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{labels.about.emailCard}</p>
                  <p className="text-sm text-slate-900 dark:text-white">{site.email}</p>
                </div>
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-white/5">
            {contactSent ? (
              <div className="flex h-full flex-col justify-center space-y-4 py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950">
                  <Icon icon="lucide:mail-plus" width={24} height={24} />
                </div>
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white">
                  {labels.about.formSuccessTitle}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {labels.about.formSuccessBody}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${contactTopicLabel}\n${contactName} · ${contactPhone}\n${contactMessage}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
                  >
                    <Icon icon="lucide:message-circle" width={15} height={15} />
                    {locale === "ar" ? "واتساب" : "WhatsApp"}
                  </a>
                  <a
                    href={`sms:?body=${encodeURIComponent(
                      `${contactTopicLabel} | ${contactName} ${contactPhone}: ${contactMessage}`
                    )}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 hover:border-teal-500 dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
                  >
                    <Icon icon="lucide:message-square" width={15} height={15} />
                    SMS
                  </a>
                  <a
                    href={contactMailtoHref}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
                  >
                    <Icon icon="lucide:mail" width={15} height={15} />
                    {labels.about.sendEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 hover:border-teal-500 dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
                  >
                    <Icon icon={msgCopyState === "copied" ? "lucide:check" : "lucide:copy"} width={14} height={14} />
                    {msgCopyState === "copied"
                      ? labels.about.copiedDetails
                      : msgCopyState === "failed"
                        ? labels.about.copyFailed
                        : labels.about.copyDetails}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setContactSent(false);
                      setContactName("");
                      setContactPhone("");
                      setContactMessage("");
                      setMsgCopyState("idle");
                    }}
                    className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/25 dark:text-white dark:hover:bg-white/10"
                  >
                    {labels.about.formSubmit}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {labels.about.formName}
                    </span>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-white dark:focus:border-teal-400"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {labels.about.formPhone}
                    </span>
                    <input
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-white dark:focus:border-teal-400"
                    />
                  </label>
                </div>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {labels.about.formTopic}
                  </span>
                  <select
                    value={contactTopic}
                    onChange={(e) => setContactTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:focus:border-teal-400"
                  >
                    <option value="appointment">{labels.about.topicAppointment}</option>
                    <option value="insurance">{labels.about.topicInsurance}</option>
                    <option value="lab">{labels.about.topicLab}</option>
                    <option value="feedback">{labels.about.topicFeedback}</option>
                    <option value="general">{labels.about.topicGeneral}</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {labels.about.formMessage}
                  </span>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-white dark:focus:border-teal-400"
                  />
                </label>
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
                >
                  {labels.about.formSubmit}
                </button>
              </form>
            )}
          </div>
        </div>

        <BookingLookupCard locale={locale} doctorNames={doctorNamesMap} />

        <div className="mx-auto mt-12 max-w-7xl border-t border-slate-300 px-5 pt-5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
          {labels.about.footerRights}
        </div>
      </section>

      {/* Insurance Provider Detail Dialog */}
      <dialog
        ref={insDialogRef}
        aria-labelledby="ins-dialog-title"
        className="m-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:border-slate-700 dark:bg-[#0f1d2e]"
      >
        {activeContractor && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeContractor.logoUrl}
                    alt={pickText(activeContractor.name, locale)}
                    className="max-h-10 w-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{labels.insurance.dialogTitle}</p>
                  <h2 id="ins-dialog-title" className="text-base font-semibold text-slate-950 dark:text-white">
                    {pickText(activeContractor.name, locale)}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => insDialogRef.current?.close()}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Icon icon="lucide:x" width={18} height={18} />
              </button>
            </div>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              {[labels.insurance.checklist1, labels.insurance.checklist2, labels.insurance.checklist3].map(
                (item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Icon
                      icon="lucide:check-circle-2"
                      width={16}
                      height={16}
                      className="mt-0.5 shrink-0 text-teal-700 dark:text-teal-300"
                    />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>
            <a
              href={`tel:${site.hotline}`}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
            >
              <Icon icon="lucide:phone-call" width={15} height={15} />
              {labels.insurance.callBilling}
            </a>
          </div>
        )}
      </dialog>

      {/* Persistent Mobile Quick-Jump Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 py-2 backdrop-blur-md md:hidden print:hidden dark:border-slate-800 dark:bg-[#0b1624]/95"
      >
        <div className="grid grid-cols-4 gap-1.5">
          <a
            href={`tel:${site.hotline}`}
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl bg-teal-700 text-[10px] font-semibold text-white shadow-xs dark:bg-teal-500 dark:text-teal-950"
          >
            <Icon icon="lucide:phone-call" width={15} height={15} />
            <span>{site.hotline}</span>
          </a>
          <a
            href="#departments"
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-100"
          >
            <Icon icon="lucide:hospital" width={15} height={15} />
            <span className="truncate max-w-full px-1">{labels.departments.tabClinics}</span>
          </a>
          <a
            href="#doctors"
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-100"
          >
            <Icon icon="lucide:users" width={15} height={15} />
            <span className="truncate max-w-full px-1">{labels.nav.doctors}</span>
          </a>
          <a
            href="#insurance"
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-100"
          >
            <Icon icon="lucide:shield-check" width={15} height={15} />
            <span className="truncate max-w-full px-1">{labels.nav.insurance}</span>
          </a>
        </div>
      </nav>

      <BackToTop label={BACK_TO_TOP_LABEL[locale]} />
    </div>
  );
}
