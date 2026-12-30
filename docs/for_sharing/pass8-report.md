# Pass 8 Engineering, Performance & Pairwise Responsive Report

Date: 2026-12-30 EET
Repo: `Hex-Tech-Lab/hex-alsalam-ws`
Target: `https://alsalam.getvintel.com`

## 1. Bundle Split & Smart/Staggered Loading (Verified)

| Metric | Pass 6 | Pass 7 | Pass 8 | Delta (vs Pass 7) |
| :--- | ---: | ---: | ---: | ---: |
| Largest JS chunk | ~1020 KB + 603 KB Lucide | 1020 KB (`doctors-deep` + `zod`) | 440 KB (Schedule-X admin only) | -580 KB (-56.9%) |
| Total JS chunks (`_next/static/chunks`) | 3.3 MB | 2.7 MB | 2.0 MB | -0.7 MB (-25.9%) |
| `en/index.html` | ~810 KB | 810 KB | 426 KB | -384 KB (-47.4%) |
| `ar/index.html` | ~820 KB | ~820 KB | 437 KB | -383 KB (-46.7%) |
| Static export (`apps/web/out`) | ~110 MB | 108 MB | 102 MB | -6 MB (-5.6%) |
| `next build` (758 pages) | ~31s | 29s | 23.3s | -5.7s (-19.7%) |

Root causes fixed:
- Added subpath exports to `packages/domain/package.json` (`./types`, `./text`, `./scheduling`, `./schema`) so client components no longer import the root barrel containing `doctors-deep.json` and `zod`.
- Added `DoctorCardSummary` / `DepartmentSummary` and `listDoctorSummaries()` / `listDepartmentSummaries()` so the landing page and department pages only serialize card metadata instead of 200 full bios/schedules.
- Added `LazySection` (`IntersectionObserver`, `rootMargin: 400px`) + `next/dynamic` code splitting for `OrgStructureTree` and `HeritageScrollTimeline` (and removed duplicate `id="history"`).
- Added `fetchPriority="high"` + `decoding="async"` on primary doctor/department photos and `loading="lazy"` + `decoding="async"` on secondary images.

## 2. Navigation, State Restoration & Data Accuracy

- Accessible, RTL-aware `Breadcrumbs` component (`nav[aria-label]`, flipped chevrons in Arabic, `aria-current="page"`, safe `BreadcrumbList` JSON-LD with `<` escaped and zero `dangerouslySetInnerHTML`) added to `/[locale]/doctors/[docCd]/`, `/[locale]/departments/[depCd]/`, `/admin/schedules/`, and `/admin/manage-schedules/`.
- `sessionStorage` state + scroll restoration (`alsalam-portal-state-v1-${locale}`) preserves active department tab, search queries, filters, visible doctor count, active lab prep guide, and exact `scrollY` across reload/back navigation (`scroll_restore_y=1400`, exact match).
- Academic degree & discipline fixes (`39` verified updates + Vitest regression test):
  - Physical Therapy (`746`, `747`, `748`, `749`, `750`, `751`): `Medical Degree` -> `Physical Therapy Degree` (`بكالوريوس العلاج الطبيعي` / `Diplôme de kinésithérapie`).
  - Dental BDS (`46`, `66`, `247`, `279`, `549`, `695`, `775`): `Medical Degree` -> `Dental Degree (BDS)`.
  - Dental PhD (`383`, `744`): `PhD (Dentistry)` (plus typo `Orthodonist` -> `Orthodontics` on `744`).
  - `539` (`Dr. Mohamed Ahmed Hafez`): Arabic title states `دكتوراه بجامعه القاهره` -> `MD_PhD`, `Cairo University`.
  - `251` (`Dr. Hani Neametalla`): `university: "Paris University"`.
- Provenance-tracked spoken languages (`languageSources` in JSON; clean UI display):
  - `27` (`Dr. Mohsen Barsoum`): +`French` (`inferred_education`, Institut Gustave-Roussy, Paris).
  - `200` (`Dr. Antoine Halibian`): +`French` (`inferred_education`, SAMU France) +`Armenian` (`inferred_heritage`).
  - `251` (`Dr. Hani Neametalla`): +`French` (`inferred_education`, Paris University).
  - `364` (`Dr. Abd Elmeguid Kassem`): +`German` (`inferred_education`, TU Munich + German Embassy Cairo).
  - `555` (`Dr. Rafik Soliman`): +`Italian` (`inferred_education`, Italy fellowship).
- Kept Académie française rule for FR titles (`Dr`/`Pr` without period).

## 3. Gates, Pairwise Testing & SOP Status (Honest Audit)

- `freeze:check` (ported `scripts/verify_freeze.mjs`): PASS (`3` manifests, `21` pinned versions, `0` drift, `0` prereleases).
- `audit:artas`: PASS (`46` files, `0` findings — caught and fixed `dangerouslySetInnerHTML` in `Breadcrumbs.tsx`).
- `tsc --noEmit`: PASS (`0` errors).
- `eslint .`: PASS (`0` errors, `0` warnings).
- `vitest run`: PASS (`10/10` tests).
- Microsoft `pict` pairwise suite (`tests/pairwise/responsive-matrix.pict` + `scripts/run-pairwise-responsive.py`):
  - Caught 2 real mobile (`390x844`) sticky-header overflows on first run (`clinic_1` EN `403/390`, `service_121` FR `401/390`, plus `1px` on `doctor_200` AR `391/390`).
  - Fixed header spacing in `DepartmentDetailView.tsx` and `DoctorProfileView.tsx`.
  - Re-run: **25/25 PASS**, `0` failures, `0` console/page errors, `bc=True` on every detail/admin route, `scroll_restore_y=1400`.
- Honest gap vs `hex-expan`:
  - `~/.claude/hooks/skill-gates.sh` only recognizes `hex-expan` and `hex-yt-intel` (line 60); `hex-alsalam-ws` is not registered there yet, so PR gates were NOT automatically enforced by that hook.
  - `hex-expan`'s `scripts/qa-intel.ts` currently has 17 upstream `ts-morph 28` type errors in copied rules (noted in `hex-expan/CLAUDE.md` line 61), so we ported clean `verify_freeze.mjs`, `artas-scan.mjs`, and `pict` pairwise first instead of copying broken rules.
  - Next QA additions queued: install `@axe-core/playwright` + `@playwright/test` a11y spec and register `hex-alsalam-ws` in `skill-gates.sh`.

## 4. Pass 9 Library Picks — 3 Options x 6 Points (SOP Table)

### 4A. Command Palette (`Cmd+K` instant search across doctors, clinics, services, 78 insurers)

| Criterion | Option A: `cmdk` (Recommended) | Option B: `@radix-ui/react-dialog` + custom list | Option C: `@tanstack/react-virtual` + `fuse.js` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Battle-tested headless React 19 dialog + keyboard command list used by Vercel/Linear; drop-in RTL support | Solid ARIA dialog, but forces us to hand-roll arrow-key roving focus & filtering state | Great fuzzy ranking/virtualization, but not a dialog/command primitive |
| 2. Bundle / Speed Impact | ~5 KB gzipped; lazy-loaded on first `Cmd+K` / search click | ~10 KB gzipped + extra custom JS | ~18 KB gzipped (overkill for ~329 total records) |
| 3. Accessibility & RTL | Built-in `role="listbox"`, `aria-selected`, Escape, focus trap | Strong dialog ARIA; list ARIA must be wired manually | Manual ARIA required for listbox/combobox |
| 4. License & Cost | MIT ($0) | MIT ($0) | MIT / Apache-2.0 ($0) |
| 5. Maintenance & Stability | Very active, zero runtime deps beyond Radix Dialog | Mature Radix primitive | Both mature |
| 6. Cons / Risks | Requires styling pass for dark/light tokens & Arabic typography | Violates minimal hand-rolling guideline for command navigation | Needs separate dialog wrapper |

### 4B. Visual Hospital Org Chart (Medical Director Dr. Sherif Fam `233` + Department Heads)

| Criterion | Option A: `@xyflow/react` (Recommended) | Option B: CSS Grid/Flexbox semantic tree (`OrgStructureTree` upgrade) | Option C: `d3-org-chart` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Official React Flow v12: zoom, pan, minimap, interactive node drawers, RTL-safe custom React cards | Zero new dep, ultra-fast SSR, prints cleanly, easy RTL mirroring | Powerful canvas/SVG layout, but imperative DOM mutation clashes with React 19 |
| 2. Bundle / Speed Impact | ~45 KB gzipped (lazy-loaded in `LazySection`) | 0 KB extra | ~60 KB + D3 peers |
| 3. Accessibility & RTL | Keyboard node focus + ARIA controls built in | Native HTML semantics, perfect screen-reader hierarchy | Weak keyboard/screen-reader support |
| 4. License & Cost | MIT ($0) | $0 | MIT ($0) |
| 5. Maintenance & Stability | Very active, React 19 compatible | Maintained in-repo | Less frequent updates |
| 6. Cons / Risks | Slight touch-scroll trap risk on mobile unless `preventScrolling={false}` | Less "interactive diagram" feel for large org expansions | Harder TypeScript/React 19 integration |

### 4C. Patient Check-In QR Code & Printable Prep Sheet

| Criterion | Option A: `qrcode.react` (Recommended) | Option B: `qr-code-styling` | Option C: `react-qr-code` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Pure SVG/Canvas React component (`QRCodeSVG`), zero DOM hacking, crisp print output | Styled/branded rounded QR with center logo | Minimal pure SVG QR component |
| 2. Bundle / Speed Impact | ~4 KB gzipped (dynamic import on doctor/lab modal) | ~24 KB gzipped | ~3 KB gzipped |
| 3. Accessibility & RTL | Built-in `title` / `aria-label` support | Manual SVG/canvas labels | Minimal ARIA |
| 4. License & Cost | ISC ($0) | MIT ($0) | MIT ($0) |
| 5. Maintenance & Stability | Very popular, zero deps, React 19 ready | Moderate | Stable, fewer options |
| 6. Cons / Risks | Less decorative styling than `qr-code-styling` | Heavy for a simple check-in code | Fewer error-correction/logo options |
