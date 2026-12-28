import { defineRouting } from "next-intl/routing";

export const LOCALES = ["en", "ar", "fr"] as const;
export type AppLocale = (typeof LOCALES)[number];

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "en",
  localePrefix: "always",
});

export function isRtlLocale(locale: string): boolean {
  return locale === "ar";
}
