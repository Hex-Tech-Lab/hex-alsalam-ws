import Fuse, { type IFuseOptions } from "fuse.js";

/**
 * Extensible multilingual text normalizer supporting:
 * - English (EN)
 * - Arabic (AR): hamza variants (أ/إ/آ/ٱ -> ا), ى -> ي, ة -> ه, tashkil/tatwil strip
 * - French (FR), Spanish (ES), German (DE): NFD diacritic strip, ß -> ss, œ/æ ligatures
 * - Armenian (HY), Greek (EL), Cyrillic, etc.: Unicode NFC + case folding
 */
const SEARCH_ALIASES: Record<string, string> = {
  opth: "ophthalmology",
  ophtalmo: "ophthalmology",
  ent: "ear nose throat",
  obgyn: "gynecology obstetrics",
  cardio: "cardiology",
  neuro: "neurology",
  ortho: "orthopedic",
  derma: "dermatology",
  peds: "pediatrics",
  uro: "urology",
  gastro: "gastroenterology",
  onco: "oncology",
  psy: "psychiatry",
  physio: "physical therapy",
  dent: "dental",
  eyes: "ophthalmology",
  قلب: "القلب",
  اسنان: "الأسنان",
  عيون: "العيون",
  اطفال: "الأطفال",
  عظام: "العظام",
};

export function normalizeMultilingual(raw: string): string {
  if (!raw) return "";
  let s = raw
    .normalize("NFD")
    // Strip combining marks (Latin accents + Arabic harakat/tashkil)
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, "")
    // Remove Arabic tatwil (kashida)
    .replace(/\u0640/g, "")
    // Normalize German / French ligatures
    .replace(/ß/g, "ss")
    .replace(/ẞ/g, "ss")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    // Normalize Arabic letters for forgiving search
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .normalize("NFC")
    .toLowerCase()
    .trim();

  // Expand short clinical aliases when typed as a whole token
  const tokens = s.split(/\s+/);
  s = tokens.map((tok) => (SEARCH_ALIASES[tok] ? `${tok} ${SEARCH_ALIASES[tok]}` : tok)).join(" ");
  return s;
}

export function createMultilingualFuse<T>(
  items: T[],
  getFields: (item: T) => Array<{ name: string; value: string; weight?: number }>,
  options?: Partial<IFuseOptions<{ item: T; fields: Record<string, string> }>>
) {
  const indexed = items.map((item) => {
    const fields: Record<string, string> = {};
    for (const f of getFields(item)) {
      fields[f.name] = normalizeMultilingual(f.value);
    }
    return { item, fields };
  });

  const sampleKeys = items.length
    ? getFields(items[0]).map((f) => ({
        name: `fields.${f.name}`,
        weight: f.weight ?? 1,
      }))
    : [];

  const fuse = new Fuse(indexed, {
    keys: sampleKeys,
    threshold: 0.36,
    ignoreLocation: true,
    minMatchCharLength: 1,
    includeScore: true,
    ...options,
  });

  return (query: string): T[] => {
    const q = normalizeMultilingual(query);
    if (!q) return items;
    return fuse.search(q).map((r) => r.item.item);
  };
}
