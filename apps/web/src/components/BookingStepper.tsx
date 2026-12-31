"use client";

import type { Locale } from "@hex-alsalam/domain/types";
import { Icon } from "@/components/AppIcon";

interface BookingStepperProps {
  activeStep: 1 | 2 | 3;
  locale: Locale;
}

const STEPS: Record<Locale, string[]> = {
  en: ["Slot", "Details", "Confirm"],
  ar: ["الموعد", "البيانات", "التأكيد"],
  fr: ["Créneau", "Détails", "Confirmé"],
};

/**
 * Adapted from 21st.dev #774 (Origin UI Stepper) directly onto Tailwind v4 + AppIcon
 * (zero shadcn/ui, zero @radix-ui/react-icons, zero new dependencies).
 */
export function BookingStepper({ activeStep, locale }: BookingStepperProps) {
  const labels = STEPS[locale];

  return (
    <ol aria-label="Booking progress" className="mt-4 flex w-full items-center gap-2">
      {labels.map((label, idx) => {
        const step = (idx + 1) as 1 | 2 | 3;
        const completed = step < activeStep || (activeStep === 3 && step === 3);
        const active = step === activeStep;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="flex flex-1 items-center gap-2 last:flex-none"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold transition ${
                  completed || active
                    ? "bg-teal-700 text-white dark:bg-teal-400 dark:text-teal-950"
                    : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {completed ? <Icon icon="lucide:check" width={13} height={13} /> : step}
              </span>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  active || completed
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {label}
              </span>
            </span>
            {idx < labels.length - 1 && (
              <span
                aria-hidden="true"
                className={`h-0.5 flex-1 rounded-full transition ${
                  step < activeStep
                    ? "bg-teal-700 dark:bg-teal-400"
                    : "bg-slate-200 dark:bg-slate-700"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
