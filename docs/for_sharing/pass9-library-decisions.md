# Pass 9–11 Library & Component Decisions (3 Options × 6 Points)

Date: 2026-12-30 EET
Repo: `Hex-Tech-Lab/hex-alsalam-ws`
Rule: No hand-rolling components/utilities. Every version and license below was verified live via `pnpm view` (no beta/RC/nightly).
Already installed bonus: `@astryxdesign/core@0.1.8` (123 exports) already includes `./CommandPalette`, `./PowerSearch`, `./Toast`, `./Breadcrumbs`, `./Dialog`, `./AlertDialog`, `./Avatar`, `./AvatarGroup`, `./Skeleton`, `./Tooltip`, `./Popover`, `./Badge`.

---

## 1. Command Palette (`Cmd+K` global jump search)

| Criterion | Option A: `@astryxdesign/core/CommandPalette` (Recommended first) | Option B: `cmdk@1.1.1` | Option C: `@radix-ui/react-dialog@1.3.8` + custom list |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Already installed in `@astryxdesign/core@0.1.8`; zero new deps, native design-token cohesion | Battle-tested headless React 19 command dialog used by Linear/Vercel | Dialog primitive only; forces hand-rolled keyboard roving focus & filter state |
| 2. Bundle / Speed Impact | 0 KB new package (tree-shaken, lazy-loaded on open) | ~5 KB gzipped (lazy-loaded on open) | ~10 KB gzipped + custom list logic |
| 3. Accessibility & RTL | Designed inside our existing Astryx system (verify RTL arrows/focus on wire-up) | Built-in `role="listbox"`, `aria-selected`, Escape, focus trap | Strong dialog ARIA; list ARIA must be hand-wired |
| 4. License & Cost | Already adopted ($0) | MIT ($0) | MIT ($0) |
| 5. Maintenance & Stability | Pinned at `0.1.8` in `tech-freeze.json` (early 0.x version) | Very mature `1.1.1` | Very mature `1.3.8` |
| 6. Cons / Risks | `0.1.8` API may need small check for Arabic RTL; fallback to `cmdk@1.1.1` if lacking | Adds 1 extra dep alongside Astryx + needs dark/light styling pass | Violates minimal hand-rolling guideline |

---

## 2. Fuzzy & Typo-Tolerant Search (`opth` -> `ophthalmology`, AR/EN/FR)

| Criterion | Option A: `fuse.js@7.5.0` (Recommended) | Option B: `minisearch@7.3.0` | Option C: `flexsearch@0.8.212` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Zero-dep client fuzzy scorer; trivial weighted keys (`name.en`, `name.ar`, `name.fr`, `title`, `university`, `insurer`) | Full-text inverted index with prefix + fuzzy + auto-suggest | Ultra-fast CJK/Unicode tokenizer built for 100k+ docs |
| 2. Bundle / Speed Impact | ~6 KB gzipped; instant across 329 records (200 doctors + 51 depts + 78 insurers) | ~7 KB gzipped; slightly more setup for index serialization | ~15 KB gzipped; overkill for 329 records |
| 3. Accessibility & RTL | Pure logic (pairs cleanly with Astryx/cmdk ARIA) | Pure logic | Pure logic |
| 4. License & Cost | Apache-2.0 ($0) | MIT ($0) | Apache-2.0 ($0) |
| 5. Maintenance & Stability | Very active, huge ecosystem, great TypeScript types | Active, clean TypeScript API | Quirky TS typings & complex encoder config |
| 6. Cons / Risks | Needs tiny Unicode normalization helper for Arabic hamza (`أ/إ/آ` -> `ا`) & `ة/ه` | Slightly heavier index rebuild when data updates | Hardest to debug & maintain |

---

## 3. Interactive Visual Org Chart (Dr. Sherif Fam `233` + Department Heads)

| Criterion | Option A: `@xyflow/react@13.1.0` (Recommended) | Option B: Upgrade existing `OrgStructureTree` (Astryx cards + CSS) | Option C: `d3-org-chart@3.1.1` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Official React Flow v13: zoom, pan, minimap, interactive node drawers, custom React cards | Pure declarative semantic HTML/CSS tree, prints effortlessly | Powerful org layout, but imperative D3 DOM mutation clashes with React 19 |
| 2. Bundle / Speed Impact | ~45 KB gzipped (lazy-loaded inside `LazySection`) | 0 KB extra | ~60 KB + D3 peer deps |
| 3. Accessibility & RTL | Keyboard node focus + ARIA controls built in | Native HTML list/tree semantics (best screen-reader support) | Weak keyboard & screen-reader support |
| 4. License & Cost | MIT ($0) | $0 | MIT ($0) |
| 5. Maintenance & Stability | Very active, React 19 ready | In-repo | Slower maintenance cycle |
| 6. Cons / Risks | Must set `preventScrolling={false}` so mobile users don't get trapped scrolling | Less interactive diagram feel when hospital org grows | Friction with strict TypeScript 6 / React 19 |

---

## 4. Patient Check-In QR Code (Doctor Cards, Booking Confirmations & Lab Prep)

| Criterion | Option A: `qrcode.react@4.2.0` (Recommended) | Option B: `qr-code-styling@1.9.2` | Option C: `react-qr-code@2.2.0` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Zero-dep pure React `QRCodeSVG`/`QRCodeCanvas`; crisp vector print + optional embedded logo | Branded rounded dots/gradients + center logo | Minimal pure SVG QR component |
| 2. Bundle / Speed Impact | ~4 KB gzipped (lazy-loaded on modal/print) | ~24 KB gzipped | ~3 KB gzipped |
| 3. Accessibility & RTL | Built-in `title` / `aria-label` support | Manual canvas/SVG labels | Minimal ARIA |
| 4. License & Cost | ISC ($0) | MIT ($0) | MIT ($0) |
| 5. Maintenance & Stability | Industry standard, React 19 compatible | Moderate update cadence | Stable, minimal surface |
| 6. Cons / Risks | Less decorative styling than `qr-code-styling` | Overweight for clinical check-in codes | No Canvas export / fewer error-correction helpers |

---

## 5. Printable Prep Sheets, Doctor Schedules & Admin Rosters

| Criterion | Option A: `react-to-print@3.3.0` (Recommended) | Option B: `@react-pdf/renderer@4.9.2` | Option C: Raw `window.print()` + `@media print` only |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Prints exact React subtrees (AR RTL fonts, QR code, brand logo) without maintaining duplicate PDF layouts | True downloadable PDF files with separate Yoga layout DSL | Zero dep, prints whole window (harder to isolate a single card/receipt) |
| 2. Bundle / Speed Impact | ~4 KB gzipped | ~300+ KB gzipped + Arabic font embedding hurdles | 0 KB |
| 3. Accessibility & RTL | Preserves Cairo/Readex Pro RTL typography & browser print preview identically | Arabic BiDi/shaping bugs common in `@react-pdf/renderer` | Relies on hiding header/footer/modals manually |
| 4. License & Cost | MIT ($0) | MIT ($0) | $0 |
| 5. Maintenance & Stability | Very active, React 19 ready | Active, complex font pipeline | Browser standard |
| 6. Cons / Risks | Generates browser Print/Save-as-PDF (not server-signed PDF blob) | Heavy bundle & known RTL Arabic shaping headaches | Clumsy when printing just 1 booking receipt or lab checklist |

---

## 6. Lab Fasting Countdown Timer (Patient Lab Prep Guide)

| Criterion | Option A: `react-timer-hook@4.0.9` (Recommended) | Option B: Custom `setInterval` + `localStorage` hook | Option C: Native `<input type="time">` + manual reminder note |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Battle-tested headless `useTimer`/`useStopwatch` handling pause/resume/restart/expiry callbacks | Hand-rolled timer drift/visibility-tab bugs | Zero timer functionality (weak UX) |
| 2. Bundle / Speed Impact | ~2 KB gzipped | 0 KB | 0 KB |
| 3. Accessibility & RTL | Pairs with `role="timer"` + `tabular-nums` + localized labels | Must build ARIA + drift compensation ourselves | Accessible but static |
| 4. License & Cost | ISC ($0) | $0 | $0 |
| 5. Maintenance & Stability | Stable, zero runtime deps | In-repo bug surface | N/A |
| 6. Cons / Risks | Needs `expiryTimestamp` saved to `localStorage` so timer survives refresh | Violates no-hand-roll rule | Does not deliver a live fasting timer |

---

## 7. Toast / Action Feedback Notifications (Copy Hotline, Booking Saved, Shift Errors)

| Criterion | Option A: `@astryxdesign/core/Toast` (Recommended first) | Option B: `sonner@2.0.8` | Option C: `@radix-ui/react-toast@1.3.8` |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Already installed in `@astryxdesign/core@0.1.8`; zero extra deps | Drop-in gold-standard toast stack used across modern React apps (`dir="rtl"` built in) | Low-level headless toast primitive needing custom styling & queue wrapper |
| 2. Bundle / Speed Impact | 0 KB new package | ~5 KB gzipped | ~8 KB gzipped |
| 3. Accessibility & RTL | Built into Astryx design tokens (verify RTL corner placement & `aria-live`) | Built-in `aria-live`, swipe-to-dismiss, `dir="rtl"` | Strong Radix ARIA primitives |
| 4. License & Cost | Already adopted ($0) | MIT ($0) | MIT ($0) |
| 5. Maintenance & Stability | Pinned `0.1.8` in `tech-freeze.json` | Very active `2.0.8` | Very active `1.3.8` |
| 6. Cons / Risks | Verify `Toast` works smoothly in static export + dark mode; fallback to `sonner@2.0.8` if needed | Adds 1 extra dep if Astryx already covers it | More boilerplate than `sonner` |

---

## 8. Automated WCAG 2.1 AA Accessibility Gate

| Criterion | Option A: `@axe-core/playwright@4.14.1` + `@playwright/test@1.66.1` (Recommended) | Option B: `pa11y@10.0.0` | Option C: Lighthouse CLI only |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Same stack already used in `hex-expan` (`test:a11y`, `e2e/a11y.spec.ts`); plugs directly into our Playwright pairwise matrix | Standalone headless runner outside Playwright | Broad perf/SEO audit, fewer targeted component assertions |
| 2. Bundle / Speed Impact | 0 KB runtime (devDependency only) | 0 KB runtime (extra Puppeteer browser download) | 0 KB runtime (slower per-route) |
| 3. Accessibility & RTL | Deep WCAG 2.1 AA rules (contrast, labels, focus, RTL landmark checks) | Good HTML_CodeSniffer / axe checks | Subset of axe rules |
| 4. License & Cost | MPL-2.0 / Apache-2.0 ($0) | LGPL-3.0-only ($0) | Apache-2.0 ($0) |
| 5. Maintenance & Stability | Industry standard, actively maintained | Stable, separate runtime | Active |
| 6. Cons / Risks | Slightly slower CI than unit tests (dev-only) | Duplicate browser dependency alongside Playwright | Less granular CI failure diffs |

---

## 9. Build-Time `og:image` Social Cards (WhatsApp / LinkedIn Previews)

| Criterion | Option A: `sharp@0.35.6` + SVG template script (Recommended) | Option B: Playwright HTML-to-PNG build script | Option C: `next/og` (`@vercel/og` Satori) |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Ultra-fast native image compositor at build time; outputs static PNGs for `output: 'export'` | Renders exact CSS/Arabic Google Fonts identically to browser (0 native C++ issues), slower for 251 cards | Great for dynamic SSR routes; does NOT run per-request on static CF Pages export |
| 2. Bundle / Speed Impact | 0 KB runtime (dev-only); ~2–4s for 251 cards | 0 KB runtime (dev-only); ~40–60s for 251 cards | Extra edge runtime/WASM setup |
| 3. Accessibility & RTL | Wait — **Arabic ligature shaping risk** in raw SVG/librsvg unless fonts tested | **Perfect** Arabic Cairo/Alexandria shaping via Chrome HarfBuzz | Satori has known Arabic shaping limitations |
| 4. License & Cost | Apache-2.0 ($0) | Already installed ($0) | MPL-2.0 ($0) |
| 5. Maintenance & Stability | Very active | Zero extra dep | Active |
| 6. Cons / Risks | Must test Arabic text shaping in librsvg first; if shaping glitches, switch to Option B (Playwright) | Slower batch generation (cache by content hash) | Requires SSR/Worker runtime |

---

## 10. Pass 11 Live Backend API (Neon Postgres + Upstash Redis/QStash)

| Criterion | Option A: Cloudflare Worker + `hono@5.0.6` (Recommended) | Option B: `@opennextjs/cloudflare@1.21.2` full SSR | Option C: Direct Upstash QStash / external webhook only |
| :--- | :--- | :--- | :--- |
| 1. Architecture & Fit | Keeps our blazing-fast static CF Pages frontend (`102 MB`, zero cold start!) and puts `/api/bookings`, `/api/schedules`, rate-limiting & QStash webhooks on a tiny `$5` Workers Paid API you already pay for | Moves entire Next.js app to Workers SSR (heavier, slower, bigger bundle limits) | No relational DB writes or live slot conflict protection |
| 2. Bundle / Speed Impact | ~14 KB Worker bundle, <5ms cold start, zero impact on patient static pages | Large Worker bundle; risks Workers size limits with Schedule-X/Astryx | N/A |
| 3. Accessibility & RTL | Shared `@hex-alsalam/domain/scheduling` Zod schemas across UI & API | Same monorepo sharing | No server-side validation |
| 4. License & Cost | MIT ($0 extra; uses your existing $5/mo CF Workers Paid + Neon free tier + $50 Upstash credit) | MIT (higher CPU/RAM usage on Workers) | $0 extra, incomplete architecture |
| 5. Maintenance & Stability | Gold-standard Cloudflare runtime framework (`hono@5.0.6`) | Younger adapter with occasional Next.js 16 edge quirks | N/A |
| 6. Cons / Risks | Two tiny deploys (Pages frontend + Worker API) and CORS header config | Much higher operational complexity & risk | Cannot prevent double-bookings |
