import { Icon } from "@/components/AppIcon";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@hex-alsalam/domain/types";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  locale: Locale;
  ariaLabel?: string;
}

const DEFAULT_LABEL: Record<Locale, string> = {
  en: "Breadcrumb",
  ar: "مسار التنقل",
  fr: "Fil d'Ariane",
};

/**
 * Accessible, RTL-aware breadcrumb trail with Schema.org BreadcrumbList JSON-LD.
 */
export function Breadcrumbs({ items, locale, ariaLabel }: BreadcrumbsProps) {
  const isRtl = locale === "ar";
  const chevron = isRtl ? "lucide:chevron-left" : "lucide:chevron-right";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.href
        ? {
            item: `https://alsalam.getvintel.com/${locale}${
              item.href.startsWith("/") ? item.href : `/${item.href}`
            }`,
          }
        : {}),
    })),
  };

  return (
    <nav aria-label={ariaLabel ?? DEFAULT_LABEL[locale]} className="mb-4">
      <script type="application/ld+json">
        {JSON.stringify(jsonLd).replace(/</g, "\\u003c")}
      </script>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${idx}-${item.label}`} className="inline-flex min-w-0 items-center gap-1.5">
              {idx > 0 && (
                <Icon
                  icon={chevron}
                  width={13}
                  height={13}
                  aria-hidden="true"
                  className="shrink-0 text-slate-400 dark:text-slate-500"
                />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-8 items-center truncate rounded-md px-1 font-medium text-teal-800 transition hover:bg-teal-50 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-300 dark:hover:bg-teal-950/50 dark:hover:text-teal-100"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="inline-flex min-h-8 items-center truncate px-1 font-semibold text-slate-900 dark:text-slate-100"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
