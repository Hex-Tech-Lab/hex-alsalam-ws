"use client";

import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import type {
  Contractor,
  DepartmentSummary,
  DoctorCardSummary,
  Locale,
} from "@hex-alsalam/domain/types";
import { pickText } from "@hex-alsalam/domain/text";
import { Icon } from "@/components/AppIcon";
import { useRouter } from "@/i18n/navigation";
import { createMultilingualFuse } from "@/lib/multilingual-search";

interface CommandPaletteProps {
  locale: Locale;
  doctors: DoctorCardSummary[];
  clinics: DepartmentSummary[];
  services: DepartmentSummary[];
  contractors: Contractor[];
  onSelectContractor?: (contractor: Contractor) => void;
}

interface SearchRecord {
  id: string;
  kind: "doctor" | "clinic" | "service" | "contractor";
  label: string;
  sub: string;
  searchEn: string;
  searchAr: string;
  searchFr: string;
  extra: string;
  href?: string;
  contractor?: Contractor;
}

const COPY: Record<
  Locale,
  {
    trigger: string;
    placeholder: string;
    empty: string;
    doctors: string;
    clinics: string;
    services: string;
    insurers: string;
    hint: string;
  }
> = {
  en: {
    trigger: "Search",
    placeholder: "Search doctors, clinics, services, insurers… (EN/AR/FR/DE/ES/HY)",
    empty: "No matching results.",
    doctors: "Doctors",
    clinics: "Outpatient Clinics",
    services: "Diagnostic Services",
    insurers: "Insurance & Corporate",
    hint: "Esc to close",
  },
  ar: {
    trigger: "بحث",
    placeholder: "ابحث عن طبيب أو عيادة أو خدمة أو شركة تأمين…",
    empty: "لا توجد نتائج مطابقة.",
    doctors: "الأطباء",
    clinics: "العيادات الخارجية",
    services: "الخدمات التشخيصية",
    insurers: "شركات التأمين والتعاقد",
    hint: "Esc للإغلاق",
  },
  fr: {
    trigger: "Rechercher",
    placeholder: "Médecins, cliniques, services, assurances…",
    empty: "Aucun résultat correspondant.",
    doctors: "Médecins",
    clinics: "Cliniques externes",
    services: "Services diagnostiques",
    insurers: "Assurances et conventions",
    hint: "Échap pour fermer",
  },
};

export function CommandPalette({
  locale,
  doctors,
  clinics,
  services,
  contractors,
  onSelectContractor,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const copy = COPY[locale];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const records = useMemo<SearchRecord[]>(() => {
    const list: SearchRecord[] = [];
    for (const d of doctors) {
      list.push({
        id: `doc-${d.docCd}`,
        kind: "doctor",
        label: pickText(d.name, locale),
        sub: pickText(d.title, locale),
        searchEn: `${d.name.en} ${d.title.en}`,
        searchAr: `${d.name.ar} ${d.title.ar}`,
        searchFr: `${d.name.fr ?? ""} ${d.title.fr ?? ""}`,
        extra: d.credentials?.university ?? "",
        href: `/doctors/${d.docCd}`,
      });
    }
    for (const c of clinics) {
      list.push({
        id: `cli-${c.depCd}`,
        kind: "clinic",
        label: pickText(c.title, locale),
        sub: pickText(c.summary, locale),
        searchEn: c.title.en,
        searchAr: c.title.ar,
        searchFr: c.title.fr ?? "",
        extra: "clinic",
        href: `/departments/${c.depCd}`,
      });
    }
    for (const s of services) {
      list.push({
        id: `srv-${s.depCd}`,
        kind: "service",
        label: pickText(s.title, locale),
        sub: pickText(s.summary, locale),
        searchEn: s.title.en,
        searchAr: s.title.ar,
        searchFr: s.title.fr ?? "",
        extra: "service diagnostic",
        href: `/departments/${s.depCd}`,
      });
    }
    for (const ins of contractors) {
      list.push({
        id: `ins-${ins.slug}`,
        kind: "contractor",
        label: pickText(ins.name, locale),
        sub: copy.insurers,
        searchEn: ins.name.en,
        searchAr: ins.name.ar,
        searchFr: ins.name.fr ?? "",
        extra: ins.slug,
        contractor: ins,
      });
    }
    return list;
  }, [doctors, clinics, services, contractors, locale, copy.insurers]);

  const search = useMemo(
    () =>
      createMultilingualFuse(records, (r) => [
        { name: "label", value: r.label, weight: 3 },
        { name: "en", value: r.searchEn, weight: 2 },
        { name: "ar", value: r.searchAr, weight: 2 },
        { name: "fr", value: r.searchFr, weight: 2 },
        { name: "extra", value: r.extra, weight: 1 },
      ]),
    [records]
  );

  const matched = useMemo(() => {
    if (!query.trim()) {
      return [
        ...records.filter((r) => r.kind === "clinic").slice(0, 5),
        ...records.filter((r) => r.kind === "doctor").slice(0, 6),
        ...records.filter((r) => r.kind === "service").slice(0, 3),
        ...records.filter((r) => r.kind === "contractor").slice(0, 4),
      ];
    }
    return search(query).slice(0, 28);
  }, [query, records, search]);

  const grouped = useMemo(
    () => ({
      doctor: matched.filter((r) => r.kind === "doctor"),
      clinic: matched.filter((r) => r.kind === "clinic"),
      service: matched.filter((r) => r.kind === "service"),
      contractor: matched.filter((r) => r.kind === "contractor"),
    }),
    [matched]
  );

  const handleSelect = (item: SearchRecord) => {
    setOpen(false);
    setQuery("");
    if (item.href) {
      router.push(item.href);
    } else if (item.contractor && onSelectContractor) {
      onSelectContractor(item.contractor);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={copy.trigger}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition hover:border-teal-500 hover:text-teal-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-400"
      >
        <Icon icon="lucide:search" width={14} height={14} />
        <span className="hidden lg:inline">{copy.trigger}</span>
        <kbd className="hidden rounded border border-slate-300 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-500 lg:inline dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/55 p-4 pt-[12vh] backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0f1d2e]"
            onClick={(e) => e.stopPropagation()}
          >
            <Command label={copy.trigger} shouldFilter={false}>
              <div className="flex items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-700">
                <Icon icon="lucide:search" width={17} height={17} className="shrink-0 text-teal-700 dark:text-teal-300" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder={copy.placeholder}
                  className="h-12 w-full bg-transparent text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  {copy.hint}
                </button>
              </div>
              <Command.List className="max-h-[55vh] overflow-y-auto p-2">
                {matched.length === 0 && (
                  <Command.Empty className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    {copy.empty}
                  </Command.Empty>
                )}

                {(
                  [
                    ["doctor", copy.doctors, "lucide:stethoscope"],
                    ["clinic", copy.clinics, "lucide:hospital"],
                    ["service", copy.services, "lucide:microscope"],
                    ["contractor", copy.insurers, "lucide:shield-check"],
                  ] as const
                ).map(([kind, heading, icon]) => {
                  const list = grouped[kind];
                  if (list.length === 0) return null;
                  return (
                    <Command.Group
                      key={kind}
                      heading={heading}
                      className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-slate-500 dark:[&_[cmdk-group-heading]]:text-slate-400"
                    >
                      {list.map((item) => (
                        <Command.Item
                          key={item.id}
                          value={item.id}
                          onSelect={() => handleSelect(item)}
                          className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-teal-950 aria-selected:bg-teal-50 aria-selected:text-teal-950 dark:text-teal-50 dark:aria-selected:bg-teal-950/60 dark:aria-selected:text-teal-100"
                        >
                          <Icon icon={icon} width={16} height={16} className="shrink-0 text-teal-700 dark:text-teal-300" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{item.label}</p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                          </div>
                          <Icon
                            icon={locale === "ar" ? "lucide:chevron-left" : "lucide:chevron-right"}
                            width={14}
                            height={14}
                            className="shrink-0 text-slate-400"
                          />
                        </Command.Item>
                      ))}
                    </Command.Group>
                  );
                })}
              </Command.List>
            </Command>
          </div>
        </div>
      )}
    </>
  );
}
