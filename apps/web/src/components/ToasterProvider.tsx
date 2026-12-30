"use client";

import { Toaster } from "sonner";
import type { Locale } from "@hex-alsalam/domain/types";

interface ToasterProviderProps {
  locale: Locale;
}

export function ToasterProvider({ locale }: ToasterProviderProps) {
  const dir = locale === "ar" ? "rtl" : "ltr";
  return (
    <Toaster
      dir={dir}
      position={dir === "rtl" ? "bottom-left" : "bottom-right"}
      richColors
      closeButton
      toastOptions={{
        className:
          "border border-slate-200 bg-white text-slate-900 shadow-lg dark:border-slate-700 dark:bg-[#0f1d2e] dark:text-slate-100",
      }}
    />
  );
}
