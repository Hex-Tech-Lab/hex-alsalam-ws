import type { Locale, LocalizedList, LocalizedText } from "@/domain/types";

export function pickText(text: LocalizedText, locale: Locale): string {
  if (locale === "ar") return text.ar || text.en;
  if (locale === "fr") return text.fr || text.en;
  return text.en || text.ar;
}

export function pickList(list: LocalizedList, locale: Locale): string[] {
  if (locale === "ar") return list.ar.length ? list.ar : list.en;
  if (locale === "fr") return list.fr?.length ? list.fr : list.en;
  return list.en.length ? list.en : list.ar;
}
