"use client";

import { DropdownMenu } from "@astryxdesign/core/DropdownMenu";
import type { Locale } from "@hex-alsalam/domain/types";
import { Icon } from "@/components/AppIcon";
import { usePathname, useRouter } from "@/i18n/navigation";

const LOCALE_META: Record<Locale, { short: string; label: string }> = {
  en: { short: "EN", label: "English" },
  ar: { short: "ع", label: "العربية" },
  fr: { short: "FR", label: "Français" },
};

const SECTION_LABEL: Record<Locale, { primary: string; more: string; aria: string }> = {
  en: { primary: "Language", more: "International", aria: "Switch language" },
  ar: { primary: "اللغة", more: "لغات أخرى", aria: "تغيير اللغة" },
  fr: { primary: "Langue", more: "International", aria: "Changer de langue" },
};

/**
 * Single unified language switcher built on @astryxdesign/core DropdownMenu
 * (built-in popover positioning, keyboard navigation, Escape close, focus return).
 * Ready to list Spanish (ES) and German (DE) cleanly whenever enabled.
 */
export function LanguageMenu({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();
  const current = LOCALE_META[locale];
  const labels = SECTION_LABEL[locale];

  const go = (next: Locale) => {
    if (next === locale) return;
    router.replace(pathname, { locale: next });
  };

  return (
    <div className="lang-menu-wrap shrink-0">
      <DropdownMenu
        hasChevron
        placement="below"
        menuWidth={176}
        button={{
          label: labels.aria,
          variant: "secondary",
          size: "sm",
          icon: <Icon icon="lucide:globe" width={14} height={14} />,
          children: current.short,
        }}
        items={[
          {
            type: "section",
            title: labels.primary,
            items: [
              { label: locale === "en" ? "✓ English" : "English", onClick: () => go("en") },
              { label: locale === "ar" ? "✓ العربية" : "العربية", onClick: () => go("ar") },
            ],
          },
          { type: "divider" },
          {
            type: "section",
            title: labels.more,
            items: [{ label: locale === "fr" ? "✓ Français" : "Français", onClick: () => go("fr") }],
          },
        ]}
      />
    </div>
  );
}
