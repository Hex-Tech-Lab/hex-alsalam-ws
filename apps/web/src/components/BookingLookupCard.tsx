"use client";

import { useState } from "react";
import type { Locale } from "@hex-alsalam/domain/types";
import { Icon } from "@/components/AppIcon";
import { lookupLiveBooking, type LookupBookingResult } from "@/lib/alsalam-api";

interface BookingLookupCardProps {
  locale: Locale;
  doctorNames: Map<number, string>;
}

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    refPlaceholder: string;
    last4Placeholder: string;
    submit: string;
    checking: string;
    notFound: string;
    statusLabel: string;
    slotLabel: string;
    doctorLabel: string;
  }
> = {
  en: {
    title: "Track Your Booking Request",
    subtitle: "Enter your reference code and the last 4 digits of your phone number to check live status.",
    refPlaceholder: "ALS-20270214-4332",
    last4Placeholder: "Last 4 digits",
    submit: "Check Status",
    checking: "Checking…",
    notFound: "Booking not found or phone digits did not match.",
    statusLabel: "Status",
    slotLabel: "Date & Time",
    doctorLabel: "Physician",
  },
  ar: {
    title: "متابعة طلب الحجز",
    subtitle: "أدخل كود المرجع وآخر 4 أرقام من رقم هاتفك لمعرفة حالة الحجز فورًا.",
    refPlaceholder: "ALS-20270214-4332",
    last4Placeholder: "آخر 4 أرقام",
    submit: "تحقق من الحالة",
    checking: "جارٍ التحقق…",
    notFound: "لم يتم العثور على الحجز أو أن الأرقام غير مطابقة.",
    statusLabel: "الحالة",
    slotLabel: "التاريخ والوقت",
    doctorLabel: "الطبيب",
  },
  fr: {
    title: "Suivre votre demande",
    subtitle: "Saisissez votre référence et les 4 derniers chiffres de votre téléphone.",
    refPlaceholder: "ALS-20270214-4332",
    last4Placeholder: "4 derniers chiffres",
    submit: "Vérifier",
    checking: "Vérification…",
    notFound: "Demande introuvable ou chiffres incorrects.",
    statusLabel: "Statut",
    slotLabel: "Date & heure",
    doctorLabel: "Médecin",
  },
};

export function BookingLookupCard({ locale, doctorNames }: BookingLookupCardProps) {
  const c = COPY[locale];
  const [ref, setRef] = useState("");
  const [last4, setLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LookupBookingResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim() || last4.replace(/[^\d]/g, "").length !== 4) return;
    setLoading(true);
    const res = await lookupLiveBooking(ref, last4);
    setLoading(false);
    setResult(res);
  };

  return (
    <div className="mx-auto mt-10 max-w-7xl px-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs md:p-6 dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-slate-950 dark:text-white">
              <Icon icon="lucide:clipboard-check" width={18} height={18} className="text-teal-700 dark:text-teal-300" />
              {c.title}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{c.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder={c.refPlaceholder}
              dir="ltr"
              className="min-h-10 min-w-[190px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-white dark:focus:border-teal-400"
            />
            <input
              value={last4}
              onChange={(e) => setLast4(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
              placeholder={c.last4Placeholder}
              inputMode="numeric"
              dir="ltr"
              className="min-h-10 w-32 rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-white/15 dark:bg-slate-900/70 dark:text-white dark:focus:border-teal-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-10 shrink-0 rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-400 dark:text-teal-950 dark:hover:bg-teal-300"
            >
              {loading ? c.checking : c.submit}
            </button>
          </form>
        </div>

        {result && !result.ok && (
          <p className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-300">
            {result.error || c.notFound}
          </p>
        )}

        {result?.ok && result.booking && (
          <div className="mt-4 grid gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-xs sm:grid-cols-4 dark:border-teal-800/70 dark:bg-[#0c2b33]">
            <div>
              <p className="text-teal-800/80 dark:text-teal-300/80">Ref</p>
              <p className="mt-0.5 font-mono font-semibold text-teal-950 dark:text-white">{result.booking.referenceCode}</p>
            </div>
            <div>
              <p className="text-teal-800/80 dark:text-teal-300/80">{c.doctorLabel}</p>
              <p className="mt-0.5 font-semibold text-teal-950 dark:text-white">
                {doctorNames.get(result.booking.docCd) ?? `#${result.booking.docCd}`}
              </p>
            </div>
            <div>
              <p className="text-teal-800/80 dark:text-teal-300/80">{c.slotLabel}</p>
              <p className="mt-0.5 font-mono font-semibold tabular-nums text-teal-950 dark:text-white">
                {result.booking.date} · {result.booking.startTime}–{result.booking.endTime}
              </p>
            </div>
            <div>
              <p className="text-teal-800/80 dark:text-teal-300/80">{c.statusLabel}</p>
              <p className="mt-0.5 uppercase font-semibold text-emerald-800 dark:text-emerald-300">
                {result.booking.status}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
