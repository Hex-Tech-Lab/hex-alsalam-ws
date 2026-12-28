# DESIGN.md — Al Salam Hospital (Mohandessin)

Phase 1 design system tokens and architecture guidelines. Built with Meta Astryx (`@astryxdesign/core@0.1.8` + `@astryxdesign/theme-neutral@0.1.8`), StyleX (`@stylexjs/stylex@0.19.2`), Tailwind CSS `4.3.0`, Framer Motion `12.40.0`, and `next-intl` (`en`, `ar` RTL, `fr`).

## Brand Identity (extracted from `alsalamhospital.org`)
- **Name (EN):** Al Salam Hospital — Mohandessin
- **Name (AR):** مستشفى السلام — المهندسين
- **Name (FR):** Hôpital Al Salam — Mohandessin
- **24/7 Emergency Hotline:** `15745` (persistent tap-to-call CTA on mobile & header)
- **Address:** 3 Syria St., El Mohandeseen, Giza, Egypt
- **Email:** `info@alsalamhospital.org`
- **Social:** `https://www.facebook.com/AlSalamHospitalMohandeseen`

## Visual Direction (2027 High-Trust Clinical Aesthetic)
- **Surface Hierarchy:** Calm clinical off-white canvas (`slate-50`), crisp white cards (`#FFFFFF`), high-contrast slate ink (`slate-950`/`slate-700`).
- **Accent Palette:** Deep medical teal (`teal-700`/`teal-900`) for primary CTAs and emergency actions; neutral gray dividers (`slate-200`). Never flashy neon or distracting bounce effects.
- **Typography:**
  - `EN` / `FR`: `Inter` (`--font-inter`)
  - `AR`: `Cairo` (`--font-cairo`) — clean modern geometric Arabic matching Inter's x-height and optical weight.
- **Directionality (`LTR` / `RTL`):** Logical CSS/Tailwind properties only (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`). Never `ml-*`/`mr-*`/`left-*`/`right-*`.

## Motion Guidelines (`framer-motion` `12.40.0`)
- Clinical, crisp, low-overshoot curves (`ease: [0.22, 1, 0.36, 1]`, duration `0.25s`–`0.45s`).
- Scroll reveals use `whileInView` + `viewport={{ once: true, amount: 0.2 }}`.
- Always respect `prefers-reduced-motion` (enforced globally in `src/app/globals.css`).

## Verified `@astryxdesign/core@0.1.8` Component Mapping
- **Navigation:** `TopNav`, `MobileNav`, `Breadcrumbs`, `Link`
- **Search & Discovery:** `PowerSearch`, `Typeahead`, `Selector`, `MultiSelector`, `SegmentedControl`, `TabList`
- **Directory & Profiles:** `Card`, `ClickableCard`, `Avatar`, `Badge`, `MetadataList`, `Table`, `Pagination`, `Skeleton`, `EmptyState`
- **Org Structure (twofold schema):** `TreeList` (renders `OrgPosition` hierarchy including Dr. Sherif Fam `Doc_Cd=233`, Medical Director)
- **Booking & Forms:** `Dialog`, `FormLayout`, `Field`, `TextInput`, `NumberInput`, `DateInput`, `TimeInput`, `Calendar`, `Button`, `Toast`
- **Layout:** `AppShell`, `Section`, `Grid`, `HStack`, `VStack`, `Stack`, `Divider`, `Center`

## Accessibility Policy
- Zero hand-rolled ARIA or keyboard behavior. Use `@astryxdesign/core@0.1.8` primitives first; only propose a single targeted `@radix-ui/*` package if a widget is genuinely missing.
- Minimum `44x44px` tap targets on mobile for hotline `15745`, language switcher, and booking actions.
