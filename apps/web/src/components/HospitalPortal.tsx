"use client";

import { useMemo, useState } from "react";
import type {
  Contractor,
  Department,
  Doctor,
  Locale,
  OrgNode,
  SiteContent,
} from "@hex-alsalam/domain";
import { pickList, pickText } from "@hex-alsalam/domain";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { OrgStructureTree } from "./OrgStructureTree";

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
      org: string;
      insurance: string;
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
    departments: {
      title: string;
      subtitle: string;
      tabClinics: string;
      tabServices: string;
      filterPlaceholder: string;
      empty: string;
    };
    doctors: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      filterAll: string;
      filterDeep: string;
      filterPhotos: string;
      badgeDeep: string;
      badgeIndex: string;
      badgeMedicalDirector: string;
      viewProfile: string;
      quickInfo: string;
      noResults: string;
      showMore: string;
    };
    org: {
      title: string;
      subtitle: string;
      notice: string;
      provenanceFounder: string;
      provenancePending: string;
      vacantSlot: string;
    };
    insurance: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      empty: string;
    };
    about: {
      title: string;
      faqsTitle: string;
      contactTitle: string;
      hotlineCard: string;
      addressCard: string;
      emailCard: string;
      directions: string;
      footerRights: string;
    };
  };
}

const EASE_CLINICAL = [0.22, 1, 0.36, 1] as const;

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
  const [docMode, setDocMode] = useState<"deep" | "all" | "photos">("deep");
  const [docGrp, setDocGrp] = useState<number | null>(null);
  const [visibleDocs, setVisibleDocs] = useState(12);
  const [insQuery, setInsQuery] = useState("");
  const [heroSearch, setHeroSearch] = useState("");

  const mdSet = useMemo(() => new Set(medicalDirectorDocCds), [medicalDirectorDocCds]);

  const filteredDeps = useMemo(() => {
    const src = depTab === "clinic" ? clinics : services;
    const q = depQuery.trim().toLowerCase();
    if (!q) return src;
    return src.filter(
      (d) =>
        d.title.en.toLowerCase().includes(q) ||
        d.title.ar.toLowerCase().includes(q)
    );
  }, [depTab, depQuery, clinics, services]);

  const filteredDocs = useMemo(() => {
    const q = docQuery.trim().toLowerCase();
    return doctors.filter((d) => {
      if (docMode === "deep" && !d.isDeepScraped) return false;
      if (docMode === "photos" && !d.hasRealPhoto) return false;
      if (docGrp !== null && !d.depGrp.includes(docGrp)) return false;
      if (!q) return true;
      return (
        d.name.en.toLowerCase().includes(q) ||
        d.name.ar.toLowerCase().includes(q) ||
        d.title.en.toLowerCase().includes(q) ||
        d.title.ar.toLowerCase().includes(q)
      );
    });
  }, [doctors, docQuery, docMode, docGrp]);

  const filteredContractors = useMemo(() => {
    const q = insQuery.trim().toLowerCase();
    if (!q) return contractors;
    return contractors.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        c.name.ar.toLowerCase().includes(q)
    );
  }, [contractors, insQuery]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    if (!q) return;
    setDocQuery(q);
    setDocMode("all");
    setVisibleDocs(24);
    document.getElementById("doctors")?.scrollIntoView({ behavior: "smooth" });
  };

  const deepCount = useMemo(() => doctors.filter((d) => d.isDeepScraped).length, [doctors]);
  const aboutParas = pickList(site.about, locale);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <Icon icon="lucide:heart-pulse" width={22} height={22} />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-slate-950">
                {labels.brandName}
              </p>
              <p className="text-[11px] text-slate-500">{labels.brandBranch}</p>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
            <a href="#departments" className="hover:text-teal-800">{labels.nav.departments}</a>
            <a href="#doctors" className="hover:text-teal-800">{labels.nav.doctors}</a>
            <a href="#org" className="hover:text-teal-800">{labels.nav.org}</a>
            <a href="#insurance" className="hover:text-teal-800">{labels.nav.insurance}</a>
            <a href="#contact" className="hover:text-teal-800">{labels.nav.contact}</a>
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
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

            <a
              href={`tel:${site.hotline}`}
              className="hidden min-h-10 items-center gap-2 rounded-xl bg-teal-700 px-3.5 text-sm font-semibold text-white transition hover:bg-teal-800 sm:inline-flex"
            >
              <Icon icon="lucide:phone-call" width={15} height={15} />
              {site.hotline}
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        id="top"
        className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white"
      >
        <div className="pointer-events-none absolute -top-24 end-0 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 start-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_CLINICAL }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-medium tracking-wide text-teal-200">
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
                className="min-h-10 shrink-0 rounded-xl bg-teal-500 px-4 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                {labels.hero.ctaDoctors}
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${site.hotline}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Icon icon="lucide:phone-call" width={16} height={16} />
                {labels.hero.ctaEmergency}
              </a>
            </div>
          </motion.div>

          {/* Animated Stats Strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { value: site.stats.clinics, label: labels.hero.statClinics, icon: "lucide:stethoscope" },
              { value: site.stats.services, label: labels.hero.statServices, icon: "lucide:microscope" },
              { value: site.stats.doctorsIndex, label: labels.hero.statDoctors, icon: "lucide:users" },
              { value: site.stats.contractors, label: labels.hero.statInsurance, icon: "lucide:shield-check" },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 + idx * 0.06, ease: EASE_CLINICAL }}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
              >
                <Icon icon={stat.icon} width={20} height={20} className="text-teal-300" />
                <p className="mt-3 text-3xl font-semibold tabular-nums text-white">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-300">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Departments: Clinics & Services */}
      <section id="departments" className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
              {labels.departments.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">{labels.departments.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setDepTab("clinic")}
                className={`min-h-9 rounded-lg px-4 text-sm font-medium transition ${
                  depTab === "clinic"
                    ? "bg-teal-700 text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {labels.departments.tabClinics} ({clinics.length})
              </button>
              <button
                type="button"
                onClick={() => setDepTab("service")}
                className={`min-h-9 rounded-lg px-4 text-sm font-medium transition ${
                  depTab === "service"
                    ? "bg-teal-700 text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {labels.departments.tabServices} ({services.length})
              </button>
            </div>
            <input
              value={depQuery}
              onChange={(e) => setDepQuery(e.target.value)}
              placeholder={labels.departments.filterPlaceholder}
              className="min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 text-sm outline-none focus:border-teal-600"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredDeps.map((dept) => (
            <motion.article
              key={dept.depCd}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.25, ease: EASE_CLINICAL }}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-teal-400 hover:shadow-md"
            >
              <div className="relative h-32 overflow-hidden bg-slate-100">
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
              <div className="p-4">
                <p className="text-[11px] font-medium text-teal-700">Dep_Cd #{dept.depCd}</p>
                <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">
                  {pickText(dept.title, locale)}
                </h3>
              </div>
            </motion.article>
          ))}
          {filteredDeps.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-slate-500">
              {labels.departments.empty}
            </p>
          )}
        </div>
      </section>

      {/* Doctors Directory */}
      <section id="doctors" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.doctors.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{labels.doctors.subtitle}</p>
            </div>
            <input
              value={docQuery}
              onChange={(e) => {
                setDocQuery(e.target.value);
                setVisibleDocs(12);
              }}
              placeholder={labels.doctors.searchPlaceholder}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm outline-none focus:border-teal-600 focus:bg-white sm:w-80"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {(
              [
                { key: "deep", label: labels.doctors.filterDeep.replace("{count}", String(deepCount)) },
                { key: "all", label: labels.doctors.filterAll.replace("{count}", String(doctors.length)) },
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
                className={`min-h-9 rounded-full border px-3.5 text-xs font-medium transition ${
                  docMode === btn.key
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"
                }`}
              >
                {btn.label}
              </button>
            ))}

            <span className="mx-1 text-slate-300">|</span>

            {[1, 2, 3].map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setDocGrp(docGrp === grp ? null : grp)}
                className={`min-h-9 rounded-full border px-3 text-xs font-medium transition ${
                  docGrp === grp
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400"
                }`}
              >
                Grp {grp}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocs.slice(0, visibleDocs).map((doc) => {
              const isMd = mdSet.has(doc.docCd);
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
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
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
                          <Badge
                            label={doc.isDeepScraped ? labels.doctors.badgeDeep : labels.doctors.badgeIndex}
                            variant={doc.isDeepScraped ? "info" : "neutral"}
                          />
                          {isMd && (
                            <Badge label={labels.doctors.badgeMedicalDirector} variant="success" />
                          )}
                        </div>
                        <h3 className="mt-2 text-sm font-semibold text-slate-950">
                          {pickText(doc.name, locale)}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-400">#{doc.docCd}</p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {pickText(doc.title, locale)}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70">
                    {doc.isDeepScraped ? (
                      <Link
                        href={`/doctors/${doc.docCd}`}
                        className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
                      >
                        {labels.doctors.viewProfile}
                        <Icon icon={locale === "ar" ? "lucide:arrow-left" : "lucide:arrow-right"} width={14} height={14} />
                      </Link>
                    ) : (
                      <a
                        href={`tel:${site.hotline}`}
                        className="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:border-teal-500"
                      >
                        <Icon icon="lucide:phone" width={13} height={13} />
                        {labels.doctors.quickInfo} · {site.hotline}
                      </a>
                    )}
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
              <Button
                label={labels.doctors.showMore.replace(
                  "{remaining}",
                  String(filteredDocs.length - visibleDocs)
                )}
                variant="secondary"
                size="lg"
                clickAction={() => setVisibleDocs((n) => n + 24)}
              />
            </div>
          )}
        </div>
      </section>

      {/* Org Structure (Twofold Model) */}
      <section id="org" className="mx-auto max-w-5xl px-5 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
            {labels.org.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">{labels.org.subtitle}</p>
          <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
            {labels.org.notice}
          </p>
        </div>
        <OrgStructureTree
          nodes={orgTree}
          locale={locale}
          labels={{
            provenanceFounder: labels.org.provenanceFounder,
            provenancePending: labels.org.provenancePending,
            vacantSlot: labels.org.vacantSlot,
            badgeMedicalDirector: labels.doctors.badgeMedicalDirector,
            viewProfile: labels.doctors.viewProfile,
          }}
        />
      </section>

      {/* Insurance Contractors */}
      <section id="insurance" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {labels.insurance.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{labels.insurance.subtitle}</p>
            </div>
            <input
              value={insQuery}
              onChange={(e) => setInsQuery(e.target.value)}
              placeholder={labels.insurance.searchPlaceholder}
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm outline-none focus:border-teal-600 focus:bg-white sm:w-72"
            />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredContractors.map((c) => (
              <div
                key={c.slug}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-center transition hover:border-teal-300 hover:bg-white"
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
              </div>
            ))}
            {filteredContractors.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                {labels.insurance.empty}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* About & FAQs */}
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
              {site.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-slate-900">
                    <span>{faq.question}</span>
                    <Icon
                      icon="lucide:chevron-down"
                      width={16}
                      height={16}
                      className="shrink-0 text-slate-400 transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t border-slate-200 bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-2xl font-semibold">{labels.about.contactTitle}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <a
              href={`tel:${site.hotline}`}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-teal-400"
            >
              <Icon icon="lucide:phone-call" width={20} height={20} className="text-teal-300" />
              <p className="mt-3 text-xs text-slate-400">{labels.about.hotlineCard}</p>
              <p className="mt-1 text-2xl font-semibold text-white">{site.hotline}</p>
            </a>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <Icon icon="lucide:map-pin" width={20} height={20} className="text-teal-300" />
              <p className="mt-3 text-xs text-slate-400">{labels.about.addressCard}</p>
              <p className="mt-1 text-sm text-white">{pickText(site.address, locale)}</p>
            </div>
            <a
              href={`mailto:${site.email}`}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-teal-400"
            >
              <Icon icon="lucide:mail" width={20} height={20} className="text-teal-300" />
              <p className="mt-3 text-xs text-slate-400">{labels.about.emailCard}</p>
              <p className="mt-1 text-sm text-white">{site.email}</p>
            </a>
          </div>
          <p className="mt-10 border-t border-white/10 pt-5 text-xs text-slate-400">
            {labels.about.footerRights}
          </p>
        </div>
      </section>

      {/* Persistent Mobile Emergency Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md md:hidden">
        <a
          href={`tel:${site.hotline}`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white shadow-sm"
        >
          <Icon icon="lucide:phone-call" width={17} height={17} />
          {labels.hotlineLabel}: {site.hotline}
        </a>
      </div>
    </div>
  );
}
