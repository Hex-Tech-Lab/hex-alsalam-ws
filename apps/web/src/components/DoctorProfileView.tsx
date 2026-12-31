"use client";

import { useRef, useState } from "react";
import type { Department, Doctor, Locale, OrgPosition } from "@hex-alsalam/domain/types";
import { pickList, pickText } from "@hex-alsalam/domain/text";
import { Icon } from "@/components/AppIcon";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { copyTextSafely } from "@/lib/clipboard";
import { submitLiveBooking } from "@/lib/alsalam-api";
import { motionTokens, springs } from "@/lib/motion-tokens";
import { BackToTop } from "./BackToTop";
import { BookingStepper } from "./BookingStepper";
import { Breadcrumbs } from "./Breadcrumbs";
import { DoctorMonogram } from "./DoctorMonogram";
import { LanguageMenu } from "./LanguageMenu";
import { QrCheckInCard } from "./QrCheckInCard";
import { ScrollProgressRail } from "./ScrollProgressRail";
import { ThemeToggle } from "./ThemeToggle";

const BACK_TO_TOP_LABEL: Record<Locale, string> = {
  en: "Back to top",
  ar: "العودة للأعلى",
  fr: "Haut de page",
};

interface DoctorProfileViewProps {
  doctor: Doctor;
  departments: Department[];
  orgPositions: OrgPosition[];
  hotline: string;
  email: string;
  brandName: string;
  locale: Locale;
  labels: {
    backToDirectory: string;
    scheduleTitle: string;
    scheduleSubtitle: string;
    noSchedule: string;
    credentialsTitle: string;
    summaryTitle: string;
    focusTitle: string;
    affiliationsTitle: string;
    privateClinicsTitle: string;
    orgRoleTitle: string;
    languagesLabel: string;
    degreeLabel: string;
    rankLabel: string;
    universityLabel: string;
    bookingTitle: string;
    selectedSlot: string;
    patientName: string;
    patientPhone: string;
    notes: string;
    submit: string;
    confirmTitle: string;
    confirmBody: string;
    sendEmail: string;
    copyDetails: string;
    copiedDetails: string;
    copyFailed: string;
    callNow: string;
    badgeMedicalDirector: string;
  };
}

export function DoctorProfileView({
  doctor,
  departments,
  orgPositions,
  hotline,
  email,
  brandName,
  locale,
  labels,
}: DoctorProfileViewProps) {
  const scheduleRows =
    locale === "ar" && doctor.scheduleRows.ar.length
      ? doctor.scheduleRows.ar
      : locale === "fr" && doctor.scheduleRows.fr?.length
        ? doctor.scheduleRows.fr
        : doctor.scheduleRows.en;

  const headerRow = scheduleRows.length > 0 ? scheduleRows[0] : [];
  const dataRows = scheduleRows.length > 1 ? scheduleRows.slice(1) : [];
  const bioLines = pickList(doctor.bioLines, locale);
  const isMedicalDirector = orgPositions.some((p) => p.isMedicalDirector);
  const creds = doctor.credentials;
  const reduce = useReducedMotion();

  const [selectedSlot, setSelectedSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liveRefCode, setLiveRefCode] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openBooking = (slotText: string) => {
    setSelectedSlot(slotText);
    setSubmitted(false);
    setLiveRefCode(null);
    setCopyState("idle");
    dialogRef.current?.showModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim() || submitting) return;
    setCopyState("idle");
    setSubmitting(true);
    const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
    const timeMatch = selectedSlot.match(/(\d{1,2}):(\d{2})/);
    const startTime = timeMatch
      ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`
      : "10:00";
    const startHr = Number(startTime.slice(0, 2));
    const endTime = `${String((startHr + 1) % 24).padStart(2, "0")}:${startTime.slice(3)}`;
    const live = await submitLiveBooking({
      docCd: doctor.docCd,
      depCd: departments[0]?.depCd ?? null,
      shiftId: null,
      date: tomorrow,
      startTime,
      endTime,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      notes: notes.trim() ? `${selectedSlot} — ${notes.trim()}` : selectedSlot,
      source: "web",
    });
    setSubmitting(false);
    if (live.ok && live.referenceCode) {
      setLiveRefCode(live.referenceCode);
      toast.success(`Request saved (${live.referenceCode})`);
    } else if (live.status === 409) {
      toast.error(live.error || "Slot already reserved");
      return;
    } else {
      toast.info(labels.confirmTitle);
    }
    setSubmitted(true);
  };

  const doctorName = pickText(doctor.name, locale);
  const requestBody = [
    `Doctor: ${doctorName}`,
    `Preferred slot: ${selectedSlot}`,
    `Patient name: ${patientName.trim()}`,
    `Phone: ${patientPhone.trim()}`,
    notes.trim() ? `Notes: ${notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    `Appointment Request — ${doctorName}`
  )}&body=${encodeURIComponent(requestBody)}`;

  const handleCopyRequest = async () => {
    const ok = await copyTextSafely(requestBody);
    setCopyState(ok ? "copied" : "failed");
    if (ok) {
      toast.success(labels.copiedDetails);
      window.setTimeout(() => setCopyState("idle"), 2000);
    } else {
      toast.error(labels.copyFailed);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07111c]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1624]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3">
          <Link href="/" className="flex min-w-0 shrink items-center" aria-label={brandName}>
            <span className="brand-logo-wrap inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/alsalam-logo.png" alt={brandName} className="h-7 w-auto object-contain sm:h-9" />
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageMenu locale={locale} />
            <ThemeToggle locale={locale} />
            <a
              href={`tel:${hotline}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-teal-700 px-2.5 text-xs font-semibold text-white hover:bg-teal-800 sm:gap-1.5 sm:px-3.5 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
            >
              <Icon icon="lucide:phone-call" width={14} height={14} />
              {hotline}
            </a>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 md:py-12">
        <Breadcrumbs
          locale={locale}
          items={[
            { label: brandName, href: "/" },
            {
              label:
                locale === "ar"
                  ? "الأطباء"
                  : locale === "fr"
                    ? "Médecins"
                    : "Doctors",
              href: "/#doctors",
            },
            ...(departments[0]
              ? [
                  {
                    label: pickText(departments[0].title, locale),
                    href: `/departments/${departments[0].depCd}`,
                  },
                ]
              : []),
            { label: doctorName },
          ]}
        />
        <Link
          href="/#doctors"
          className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-teal-800 hover:text-teal-950 dark:text-teal-300 dark:hover:text-teal-200"
        >
          <Icon icon={locale === "ar" ? "lucide:arrow-right" : "lucide:arrow-left"} width={16} height={16} />
          {labels.backToDirectory}
        </Link>

        <motion.section
          initial={{ opacity: 1, y: reduce ? 0 : motionTokens.distance.sm }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0f1d2e]"
        >
          <div className="grid gap-6 p-6 md:grid-cols-[192px_1fr] md:p-8">
            <div className="flex flex-col items-center md:items-start">
              <div className="h-48 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                {doctor.hasRealPhoto && doctor.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={doctor.imageUrl}
                    alt={doctorName}
                    decoding="async"
                    fetchPriority="high"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <DoctorMonogram docCd={doctor.docCd} name={doctorName} locale={locale} size="lg" />
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <div className="mb-3 flex flex-wrap gap-2">
                  {creds && (
                    <span className="tag-rect tag-teal">{pickText(creds.rankLabel, locale)}</span>
                  )}
                  {creds && creds.academicDegree !== "Unspecified" && (
                    <span className="tag-rect tag-indigo">{pickText(creds.degreeLabel, locale)}</span>
                  )}
                  {isMedicalDirector && (
                    <span className="tag-rect tag-emerald">{labels.badgeMedicalDirector}</span>
                  )}
                </div>

                <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-950 md:text-4xl dark:text-white">
                  {doctorName}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base dark:text-slate-300">
                  {pickText(doctor.title, locale)}
                </p>

                {orgPositions.length > 0 && (
                  <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 dark:border-teal-800 dark:bg-[#0c2b33]">
                    <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">{labels.orgRoleTitle}</p>
                    {orgPositions.map((pos) => (
                      <p key={pos.id} className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                        {pickText(pos.title, locale)} · {pickText(pos.unit, locale)}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${hotline}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
                >
                  <Icon icon="lucide:phone-call" width={16} height={16} />
                  {labels.callNow}
                </a>
                {dataRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openBooking(dataRows[0].join(" · "))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-400 dark:hover:text-teal-200"
                  >
                    <Icon icon="lucide:calendar-check" width={16} height={16} />
                    {labels.bookingTitle}
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{labels.scheduleTitle}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{labels.scheduleSubtitle}</p>

              {dataRows.length > 0 ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {dataRows.map((row, idx) => {
                    const slotText = row.join(" · ");
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileHover={reduce ? undefined : { y: -2 }}
                        whileTap={reduce ? undefined : { scale: motionTokens.scale.press }}
                        transition={springs.snappy}
                        onClick={() => openBooking(slotText)}
                        className="flex min-h-16 flex-col items-start justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-start hover:border-teal-500 hover:bg-teal-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:bg-[#0a1624] dark:hover:border-teal-400 dark:hover:bg-[#0c2b33]"
                      >
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {row[0] ?? slotText}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 dark:text-teal-300">
                          <Icon icon="lucide:clock" width={13} height={13} />
                          {row.slice(1).join(" – ") || headerRow.join(" / ")}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-[#0a1624] dark:text-slate-300">
                  {labels.noSchedule}
                </div>
              )}
            </section>

            {doctor.structuredBio?.summary && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{labels.summaryTitle}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {pickText(doctor.structuredBio.summary, locale)}
                </p>

                {bioLines.length > 0 && (
                  <>
                    <h3 className="mt-5 text-sm font-semibold text-slate-900 dark:text-white">{labels.focusTitle}</h3>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                      {bioLines.map((line, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Icon
                            icon="lucide:check-circle-2"
                            width={15}
                            height={15}
                            className="mt-0.5 shrink-0 text-teal-700 dark:text-teal-300"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}
          </div>

          <div className="space-y-6">
            {creds && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{labels.credentialsTitle}</h2>
                <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">{labels.rankLabel}</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">{pickText(creds.rankLabel, locale)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">{labels.degreeLabel}</dt>
                    <dd className="font-medium text-slate-900 dark:text-white">{pickText(creds.degreeLabel, locale)}</dd>
                  </div>
                  {creds.university && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{labels.universityLabel}</dt>
                      <dd className="text-end font-medium text-slate-900 dark:text-white">{creds.university}</dd>
                    </div>
                  )}
                  {doctor.structuredBio?.languages && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{labels.languagesLabel}</dt>
                      <dd className="font-medium text-slate-900 dark:text-white">
                        {doctor.structuredBio.languages.join(" · ")}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
            )}

            {departments.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{labels.affiliationsTitle}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {departments.map((dept) => (
                    <Link
                      key={dept.depCd}
                      href={`/departments/${dept.depCd}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-teal-950 hover:border-teal-500 hover:bg-teal-50 dark:border-slate-700 dark:bg-[#0a1624] dark:text-teal-200 dark:hover:border-teal-400 dark:hover:bg-[#0c2b33]"
                    >
                      <Icon icon="lucide:hospital" width={14} height={14} className="text-teal-700 dark:text-teal-300" />
                      {pickText(dept.title, locale)}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {doctor.structuredBio?.externalClinics &&
              doctor.structuredBio.externalClinics.length > 0 && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0f1d2e]">
                  <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{labels.privateClinicsTitle}</h2>
                  <div className="mt-4 space-y-3">
                    {doctor.structuredBio.externalClinics.map((cl, i) => (
                      <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-[#0a1624]">
                        <p className="font-semibold text-slate-900 dark:text-white">{pickText(cl.label, locale)}</p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{pickText(cl.address, locale)}</p>
                        {cl.phone && (
                          <a
                            href={`tel:${cl.phone.replace(/[^0-9+]/g, "")}`}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-200"
                          >
                            <Icon icon="lucide:phone" width={12} height={12} />
                            {cl.phone}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
          </div>
        </div>
      </main>

      <dialog
        ref={dialogRef}
        aria-labelledby="booking-dialog-title"
        className="m-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm dark:border-slate-700 dark:bg-[#0f1d2e]"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="booking-dialog-title" className="text-lg font-semibold text-slate-950 dark:text-white">
                {submitted ? labels.confirmTitle : labels.bookingTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{doctorName}</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Icon icon="lucide:x" width={18} height={18} />
            </button>
          </div>

          <BookingStepper activeStep={submitted ? 3 : 2} locale={locale} />

          {submitted ? (
            <div className="mt-5 space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={springs.snappy}
                className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950 dark:border-teal-800 dark:bg-[#0c2b33] dark:text-teal-50"
              >
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white dark:bg-teal-500 dark:text-teal-950">
                  <Icon icon="lucide:mail-plus" width={18} height={18} />
                </div>
                <p className="font-semibold">{selectedSlot}</p>
                {liveRefCode && (
                  <p className="mt-1 font-mono text-xs font-semibold text-teal-800 dark:text-teal-200">
                    Ref: {liveRefCode}
                  </p>
                )}
                <p className="mt-1 text-xs leading-relaxed text-teal-900 dark:text-teal-100">{labels.confirmBody}</p>
              </motion.div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${doctorName} — ${selectedSlot}${liveRefCode ? ` (${liveRefCode})` : ""}\n${patientName} · ${patientPhone}${notes ? `\n${notes}` : ""}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
                >
                  <Icon icon="lucide:message-circle" width={15} height={15} />
                  {locale === "ar" ? "واتساب" : "WhatsApp"}
                </a>
                <a
                  href={`sms:?body=${encodeURIComponent(
                    `${doctorName} — ${selectedSlot}${liveRefCode ? ` (${liveRefCode})` : ""} | ${patientName} ${patientPhone}`
                  )}`}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-900 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Icon icon="lucide:message-square" width={15} height={15} />
                  SMS
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
                >
                  <Icon icon="lucide:mail" width={15} height={15} />
                  {labels.sendEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyRequest}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <Icon icon={copyState === "copied" ? "lucide:check" : "lucide:copy"} width={14} height={14} />
                  {copyState === "copied"
                    ? labels.copiedDetails
                    : copyState === "failed"
                      ? labels.copyFailed
                      : labels.copyDetails}
                </button>
              </div>
              <a
                href={`tel:${hotline}`}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-teal-950 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-teal-200"
              >
                <Icon icon="lucide:phone-call" width={15} height={15} />
                {labels.callNow}
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0a1624] dark:text-slate-200">
                <span className="font-semibold">{labels.selectedSlot}: </span>
                {selectedSlot}
              </div>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">{labels.patientName}</span>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white dark:focus:border-teal-400"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">{labels.patientPhone}</span>
                <input
                  required
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white dark:focus:border-teal-400"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">{labels.notes}</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-[#0a1624] dark:text-white dark:focus:border-teal-400"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
              >
                {submitting ? "…" : labels.submit}
              </button>
            </form>
          )}
        </div>
      </dialog>
      <section className="mx-auto max-w-5xl px-5 pb-12">
        <div className="max-w-xs">
          <QrCheckInCard
            value={`https://alsalam.getvintel.com/${locale}/doctors/${doctor.docCd}/`}
            title={doctorName}
            subtitle={pickText(doctor.title, locale)}
            hotline={hotline}
            locale={locale}
          />
        </div>
      </section>
      <BackToTop label={BACK_TO_TOP_LABEL[locale]} />
    </div>
  );
}
