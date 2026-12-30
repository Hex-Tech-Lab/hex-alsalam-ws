"use client";

import { useEffect, useState } from "react";
import { useTimer } from "react-timer-hook";
import { Icon } from "@/components/AppIcon";
import { toast } from "sonner";
import type { Locale } from "@hex-alsalam/domain/types";

const STORAGE_KEY = "alsalam-fasting-timer-v1";

const COPY: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    hours: (h: number) => string;
    start: string;
    pause: string;
    reset: string;
    done: string;
    started: (h: number) => string;
  }
> = {
  en: {
    title: "Fasting Countdown Timer",
    subtitle: "Pick your lab fasting window and leave this tab or reload freely.",
    hours: (h) => `${h}h`,
    start: "Start",
    pause: "Pause",
    reset: "Reset",
    done: "Fasting window complete — ready for your lab visit.",
    started: (h) => `${h}-hour fasting timer started`,
  },
  ar: {
    title: "مؤقت الصيام للتحاليل",
    subtitle: "اختر مدة الصيام المطلوبة وسيظل المؤقت محفوظًا عند إعادة تحميل الصفحة.",
    hours: (h) => `${h} س`,
    start: "ابدأ",
    pause: "إيقاف مؤقت",
    reset: "إعادة ضبط",
    done: "اكتملت مدة الصيام — يمكنك التوجه للمختبر.",
    started: (h) => `تم بدء مؤقت الصيام لمدة ${h} ساعة`,
  },
  fr: {
    title: "Minuteur de jeûne",
    subtitle: "Choisissez la durée de jeûne ; le compte à rebours reste enregistré.",
    hours: (h) => `${h}h`,
    start: "Démarrer",
    pause: "Pause",
    reset: "Réinitialiser",
    done: "Période de jeûne terminée — prêt pour le laboratoire.",
    started: (h) => `Minuteur de jeûne de ${h} h démarré`,
  },
};

function makeExpiry(hoursFromNow: number): Date {
  const d = new Date();
  d.setSeconds(d.getSeconds() + hoursFromNow * 3600);
  return d;
}

export function FastingTimer({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const [selectedHours, setSelectedHours] = useState(8);
  const [initialExpiry] = useState<Date>(() => makeExpiry(8));

  const { seconds, minutes, hours, isRunning, pause, resume, restart } = useTimer({
    expiryTimestamp: initialExpiry,
    autoStart: false,
    onExpire: () => toast.success(copy.done),
  });

  // Restore saved expiry timestamp on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { expiryMs: number; hours: number };
      if (saved.expiryMs > Date.now()) {
        window.setTimeout(() => {
          setSelectedHours(saved.hours);
          restart(new Date(saved.expiryMs), true);
        }, 0);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [restart]);

  const startPreset = (hrs: number) => {
    const expiry = makeExpiry(hrs);
    setSelectedHours(hrs);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ expiryMs: expiry.getTime(), hours: hrs })
      );
    } catch {
      // Ignore storage errors
    }
    restart(expiry, true);
    toast.success(copy.started(hrs));
  };

  const resetTimer = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    restart(makeExpiry(selectedHours), false);
  };

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 print:hidden dark:border-slate-800 dark:bg-[#0f1d2e]">
      <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
        <Icon icon="lucide:timer" width={18} height={18} />
        <h3 className="text-sm font-semibold">{copy.title}</h3>
      </div>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{copy.subtitle}</p>

      <div
        role="timer"
        aria-live="off"
        className="font-display my-4 rounded-xl bg-teal-50 py-3 text-center text-3xl font-semibold tabular-nums tracking-wider text-teal-950 dark:bg-[#0c2b33] dark:text-teal-100"
      >
        {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2">
        {[8, 10, 12].map((hrs) => (
          <button
            key={hrs}
            type="button"
            onClick={() => startPreset(hrs)}
            className={`min-h-9 rounded-lg border text-xs font-semibold transition ${
              selectedHours === hrs && isRunning
                ? "border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-teal-950"
                : "border-slate-300 bg-slate-50 text-slate-800 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            {copy.hours(hrs)}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => (isRunning ? pause() : resume())}
          className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
        >
          <Icon icon={isRunning ? "lucide:pause" : "lucide:play"} width={14} height={14} />
          {isRunning ? copy.pause : copy.start}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          aria-label={copy.reset}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Icon icon="lucide:rotate-ccw" width={14} height={14} />
          {copy.reset}
        </button>
      </div>
    </div>
  );
}
