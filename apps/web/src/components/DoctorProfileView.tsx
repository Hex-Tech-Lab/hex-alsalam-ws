"use client";

import { useRef, useState } from "react";
import type { Doctor, Locale, OrgPosition } from "@hex-alsalam/domain";
import { pickList, pickText } from "@hex-alsalam/domain";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";

interface DoctorProfileViewProps {
  doctor: Doctor;
  orgPositions: OrgPosition[];
  hotline: string;
  locale: Locale;
  labels: {
    backToDirectory: string;
    scheduleTitle: string;
    scheduleSubtitle: string;
    noSchedule: string;
    credentialsTitle: string;
    orgRoleTitle: string;
    sourceLabel: string;
    bookingTitle: string;
    selectedSlot: string;
    patientName: string;
    patientPhone: string;
    notes: string;
    submit: string;
    confirmTitle: string;
    confirmBody: string;
    callNow: string;
    badgeDeep: string;
    badgeIndex: string;
    badgeMedicalDirector: string;
  };
}

export function DoctorProfileView({
  doctor,
  orgPositions,
  hotline,
  locale,
  labels,
}: DoctorProfileViewProps) {
  const scheduleRows = locale === "ar" && doctor.scheduleRows.ar.length
    ? doctor.scheduleRows.ar
    : doctor.scheduleRows.en;
  const headerRow = scheduleRows.length > 0 ? scheduleRows[0] : [];
  const dataRows = scheduleRows.length > 1 ? scheduleRows.slice(1) : [];
  const bioLines = pickList(doctor.bioLines, locale);
  const isMedicalDirector = orgPositions.some((p) => p.isMedicalDirector);

  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openBooking = (slotText: string) => {
    setSelectedSlot(slotText);
    setSubmitted(false);
    dialogRef.current?.showModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 md:py-12">
      <Link
        href="/"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-teal-800 hover:text-teal-950"
      >
        <Icon icon={locale === "ar" ? "lucide:arrow-right" : "lucide:arrow-left"} width={16} height={16} />
        {labels.backToDirectory}
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="grid gap-6 p-6 md:grid-cols-[200px_1fr] md:p-8">
          <div className="flex flex-col items-center">
            <div className="relative h-48 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              {doctor.hasRealPhoto && doctor.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={doctor.imageUrl}
                  alt={pickText(doctor.name, locale)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-50 to-slate-100 text-teal-700">
                  <Icon icon="lucide:stethoscope" width={54} height={54} />
                </div>
              )}
            </div>
            <p className="mt-3 text-xs font-medium text-slate-400">Doc_Cd #{doctor.docCd}</p>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <Badge
                  label={doctor.isDeepScraped ? labels.badgeDeep : labels.badgeIndex}
                  variant={doctor.isDeepScraped ? "info" : "neutral"}
                />
                {isMedicalDirector && (
                  <Badge label={labels.badgeMedicalDirector} variant="success" />
                )}
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
                {pickText(doctor.name, locale)}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">
                {pickText(doctor.title, locale)}
              </p>

              {orgPositions.length > 0 && (
                <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-teal-800">
                    {labels.orgRoleTitle}
                  </p>
                  {orgPositions.map((pos) => (
                    <p key={pos.id} className="mt-1 text-sm font-medium text-slate-900">
                      {pickText(pos.title, locale)} · {pickText(pos.unit, locale)}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                label={labels.callNow}
                variant="primary"
                size="lg"
                href={`tel:${hotline}`}
                icon={<Icon icon="lucide:phone-call" width={16} height={16} />}
              />
              {dataRows.length > 0 && (
                <Button
                  label={labels.bookingTitle}
                  variant="secondary"
                  size="lg"
                  clickAction={() =>
                    openBooking(dataRows[0].join(" · "))
                  }
                  icon={<Icon icon="lucide:calendar-check" width={16} height={16} />}
                />
              )}
            </div>
          </div>
        </div>
      </motion.section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 md:p-7">
          <h2 className="text-lg font-semibold text-slate-950">{labels.scheduleTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">{labels.scheduleSubtitle}</p>

          {dataRows.length > 0 ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {dataRows.map((row, idx) => {
                const slotText = row.join(" · ");
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => openBooking(slotText)}
                    className="flex min-h-16 flex-col items-start justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-start transition hover:border-teal-500 hover:bg-teal-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <span className="text-sm font-semibold text-slate-900">
                      {row[0] ?? slotText}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-teal-800">
                      <Icon icon="lucide:clock" width={13} height={13} />
                      {row.slice(1).join(" – ") || headerRow.join(" / ")}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
              {labels.noSchedule}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 md:p-7">
          <h2 className="text-lg font-semibold text-slate-950">{labels.credentialsTitle}</h2>
          {bioLines.length > 0 ? (
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
              {bioLines.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Icon
                    icon="lucide:check-circle-2"
                    width={16}
                    height={16}
                    className="mt-0.5 shrink-0 text-teal-700"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-600">{pickText(doctor.title, locale)}</p>
          )}
          <a
            href={locale === "ar" ? doctor.sourceUrl.ar : doctor.sourceUrl.en}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-teal-800"
          >
            {labels.sourceLabel}: alsalamhospital.org
            <Icon icon="lucide:external-link" width={12} height={12} />
          </a>
        </section>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="booking-dialog-title"
        className="m-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="booking-dialog-title" className="text-lg font-semibold text-slate-950">
                {submitted ? labels.confirmTitle : labels.bookingTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{pickText(doctor.name, locale)}</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
            >
              <Icon icon="lucide:x" width={18} height={18} />
            </button>
          </div>

          {submitted ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
                <p className="font-medium">{selectedSlot}</p>
                <p className="mt-1 text-xs leading-relaxed">{labels.confirmBody}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  label={labels.callNow}
                  variant="primary"
                  href={`tel:${hotline}`}
                />
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                <span className="font-medium">{labels.selectedSlot}: </span>
                {selectedSlot}
              </div>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">{labels.patientName}</span>
                <input
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">{labels.patientPhone}</span>
                <input
                  required
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">{labels.notes}</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-teal-600"
                />
              </label>
              <button
                type="submit"
                className="min-h-11 w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                {labels.submit}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
