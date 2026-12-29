# Scheduling & Admin Architecture — 3-Option Library Decision + Full Feature Backlog

Date: 2026-12-29 (Cairo EET)
Standing SOP codified in `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`: Never hand-roll components or utilities; always adopt/extend proven stable libraries and decide using a 3-option × 6-point side-by-side table.

## 1. Admin & Doctor Scheduling Library — 3 Options × 6 Points (Maximum Detail)

Target routes (temporary staff routes, decoupled behind hexagonal ports in `@hex-alsalam/domain`):
- `/admin/schedules/` — Staff clinic schedule viewer (filter by clinic/department, physician, day, booking status; live interaction with appointments generated from real doctor weekly hours).
- `/admin/manage-schedules/` — Doctor schedule definition & editor (add/edit/pause weekly shifts, slot duration, room/clinic assignment, buffer minutes, blackout dates, immediately driving `/admin/schedules/` and patient booking slot availability).

| 6-Point Criterion | Option A: Schedule-X (`@schedule-x/react@4.1.0` + `calendar@4.9.2`) [Recommended] | Option B: FullCalendar (`@fullcalendar/react@7.2.0` + `core@7.2.0`) | Option C: React Big Calendar (`react-big-calendar@1.20.0`) |
|---|---|---|---|
| 1. Exact Stack & Stability (Verified via `pnpm view`) | `@schedule-x/react@4.1.0`, `@schedule-x/calendar@4.9.2`, `@schedule-x/translations@4.9.2`, `@schedule-x/theme-default@4.9.2`, `@schedule-x/drag-and-drop@3.7.3`, `temporal-polyfill` (`0.3.2` peer). All MIT, all stable, zero RC/beta, React `^19` officially supported. Modern Preact + signals core (~50 KB gz). | `@fullcalendar/react@7.2.0` + `@fullcalendar/core@7.2.0` + `@full-ui/headless-calendar@7.2.0`, `temporal-polyfill ^1.0.7`. WARNING: `@fullcalendar/daygrid`, `timegrid`, `interaction` latest stable on npm are still `6.1.22` (`7.0.0-rc.0` is RC — banned by `tech-freeze.json`). Must stay on `6.1.22` for matching plugins or wait for v7 stable. | `react-big-calendar@1.20.0` (MIT, React `^19` peer listed). Requires a date adapter (`date-fns` / `dayjs` / `luxon`). Mature, battle-tested, zero plugin version skew, larger legacy bundle and older class-component styling heritage. |
| 2. Arabic RTL & Multilingual (`en` / `ar` / `fr`) | Strongest modern DX: ships native **`ar-EG` (Egyptian Arabic)**, `en-US`, and `fr-FR` in `@schedule-x/translations@4.9.2`, and **automatically flips RTL** from `<html dir="rtl">` with zero manual calendar direction flags. | Historically gold-standard `direction: 'rtl'` + `@fullcalendar/core/locales/ar` + `fr` + `en`, including full virtualized RTL timeline grids — once v7 plugin suite stabilizes (or pinned on v6.1.22). | Manual effort: relies on `date-fns`/`dayjs` locale + `rtl={dir === 'rtl'}` prop plus custom CSS overrides for header/gutter mirroring, scrollbars, and time-slot alignment in Arabic RTL. |
| 3. Features Needed for `/admin/schedules` & `/admin/manage-schedules` | Day/Week/Month/Agenda views, drag-and-drop rescheduling (`@schedule-x/drag-and-drop@3.7.3`), resize, event modals, color-coded calendars per clinic/specialty, `Africa/Cairo` timezone via Temporal API, dark/light CSS variables matching our theme toggle natively. **Gap:** side-by-side multi-doctor Resource columns are Schedule-X Premium (paid); on free MIT core, filter by clinic/doctor/color calendars (or pair with `@tanstack/react-table@9.3.8` clinic matrix). | Day/Week/Month/List, drag/resize, event snapping, `selectMirror`, business hours (perfect for marking a doctor's shift vs open/booked slots!). **Gap:** side-by-side Resource TimeGrid/Timeline requires commercial license (`@fullcalendar/resource-timegrid` is NOT MIT — commercial or AGPLv3). | Day/Week/Work-Week/Month/Agenda, **FREE built-in Resource columns** (`resources` / `resourceIdAccessor`) so reception can see 5–10 doctors side-by-side in one clinic day view at $0 cost, plus DnD addon for drag-reschedule and slot selection. |
| 4. License, Cost & ExpanPress Safety | **MIT core ($0)**, optional paid Premium only if side-by-side Gantt/Resource view is later purchased. Zero Vercel/ExpanPress risk. | **MIT core ($0)** for standard views; **Resource views cost commercial fee** (or AGPLv3 copyleft — incompatible with private commercial hospital software). Zero Vercel/ExpanPress risk. | **100% MIT ($0 forever)** including multi-doctor Resource views and drag-and-drop. Zero commercial tripwires. Zero Vercel/ExpanPress risk. |
| 5. Visual Polish & Theme Integration (Light/Dark + Astryx) | Cleanest out-of-the-box modern aesthetic, native CSS custom properties for dark/light theme parity with zero `!important` hacks, easiest to style alongside Astryx + Tailwind v4 without looking like a 2016 intranet. | Clean, structured enterprise look; v7 moves toward headless styling (`@full-ui/headless-calendar`), while v6 requires overriding `.fc-*` CSS classes for dark mode and rounded modern aesthetics. | Looks dated out of the box (classic Bootstrap/Google-Calendar-2015 lines); needs a deliberate custom CSS skin to avoid reinforcing an "AI template" or legacy hospital vibe in both Light and Dark modes. |
| 6. Upgrade Path & Risk to Phase 2 (Neon + Upstash) | Very clean: events & shifts map 1:1 to `doctor_schedules` + `appointments` Drizzle tables using ISO/Temporal timestamps (`Africa/Cairo`). Waitlist/conflicts enforced in backend API (never client-only). Lowest upgrade friction. | Solid long-term ecosystem if staying on v6.1.22 first, but upgrading v6 -> v7 later creates rework once v7 plugin suite leaves RC. Paid license needed if hospital demands multi-doctor timeline columns. | Zero license lock-in and free Resource columns today, but higher maintenance/CSS burden and weaker native `ar-EG`/Temporal support when scaling to complex timezone/DST rules or mobile parity. |

### Supporting Non-Hand-Rolled Libraries (Shared Regardless of Pick)
- Tables & filters (all-clinics list, appointments ledger, waitlist): **`@tanstack/react-table@9.3.8`** (MIT, React `>=18`).
- Doctor shift editor & booking forms + schema validation: **`react-hook-form@7.94.0`** (MIT) + **`zod@4.6.7`** (MIT).
- Offline icon bundling (eliminates first-paint Lucide CDN flicker): existing **`@iconify-json/lucide@1.2.137`** via `addCollection`.

## 2. Two-Page Scheduling System Architecture (Shared Domain Model)
Both pages read/write the SAME `ScheduleRepository` port in `packages/domain/`:
- Phase 1/Testing (immediate): `localStorage`-backed mock repository seeded dynamically from the real 200 physicians and 199 live weekly schedules (`doctors-deep.json`) with realistic mock appointments (confirmed, pending, checked-in, completed, cancelled, no-show) — changes in `/admin/manage-schedules/` immediately add/remove/block bookable slots in `/admin/schedules/` and patient doctor profiles!
- Option A Backend (live): swap adapter to Neon Postgres (`doctor_schedules`, `schedule_exceptions`, `appointments`, `booking_audit_log`) + Cloudflare Worker API + Upstash Redis (rate limits & slot holds) + Upstash QStash (reminder jobs & test email notifications to K.'s confirmed email address).
- Double-booking prevention: Postgres exclusion/unique constraint on `(doc_cd, slot_start_utc)` for active bookings (`status IN ('pending','confirmed','checked_in')`), never client-side checks alone.

## 3. Complete Enhanced Functionalities Backlog (Big + Small / Trivial)

### A. Scheduling & Booking (Option A Core)
1. Doctor weekly shift template editor (days, start/end, slot length 15/20/30/45m, buffer, clinic room, active/paused).
2. Schedule exceptions / blackout dates (vacations, conferences, public holidays, emergency closures).
3. Mock appointment generator seeded strictly from each doctor's real published schedule rows (never random off-hours).
4. Live slot availability calculation (shift minus blackouts minus active bookings minus held slots).
5. Walk-in / phone-in quick booking modal for reception staff.
6. Booking status workflow (`pending -> confirmed -> checked_in -> completed` / `cancelled` / `no_show`) with timestamp audit log.
7. Drag-and-drop rescheduling with conflict warning dialog.
8. Temporary 5-minute Redis slot hold while a patient fills the booking form (prevents race double-booking).
9. Test email notification (Resend / Mailchannels / SMTP via Worker) to K.'s confirmed email on every booking/status change.
10. Daily clinic roster printable sheet (`@media print` A4 formatted view per clinic/doctor).
11. CSV/Excel export of a doctor's day sheet or clinic bookings (using a vetted export helper).
12. Patient self-service booking reference code (`ALS-YYYYMMDD-XXXX`) + cancel/reschedule lookup token.
13. Waitlist queue when a popular professor's day is fully booked (auto-notify on cancellation via QStash).
14. Overbooking cap / emergency slot toggle per shift.

### B. Patient-Facing Discovery & Convenience (Big & Small)
15. Symptom-to-specialty quick chips (non-diagnostic triage helper; flags red-flag symptoms straight to 15745).
16. "Available Today / Available Tomorrow" instant filter on the Doctors directory (computed from real schedules!).
17. "Next Available Slot" pill right on every doctor card (saves clicks!).
18. Insurance coverage quick-checker inside doctor & department views (with direct billing / prior-approval indicators).
19. Multi-facet URL-synced search state (`?clinic=6&rank=professor&day=monday`) so filtered links are shareable!
20. Recently viewed doctors strip (saved in `localStorage`, zero server PII).
21. Favorite / bookmarked doctors button (heart/star icon, local device only).
22. One-tap **WhatsApp clinic link** (when hospital confirms official WhatsApp Business number).
23. One-tap **Add to Calendar (`.ics`)** download on every booked appointment & doctor schedule!
24. Share button on every doctor/department profile (Web Share API with `copyTextSafely` fallback).
25. "Copy clinic address" button beside Google Maps directions + Waze/Apple Maps deep links.
26. Live Cairo hospital status indicator ("Open 24/7 · Emergency & Lab active · Current Cairo time HH:MM").
27. Click-to-call branch extensions directory (Emergency, Lab, Radiology, Billing, Admissions, Patient Relations).
28. Printable single-page Doctor Schedule & Credentials card (`@media print` layout).
29. Interactive Lab Prep completion progress bar (`3 of 5 steps ready`) persisted per guide in `localStorage`.
30. Smart search typo tolerance (matches `opthalmology`/`ophthalmology`, `orthopedic`/`orthopaedic`, Arabic hamza normalization `أ/إ/آ/ا` & `ة/ه` & `ى/ي`!).

### C. Accessibility, Language & Typography (Small High-Impact Wins)
31. Offline Lucide icon bundling via `addCollection` (eliminates brief icon load flicker on first paint).
32. Dynamic font scaler (`A- / A / A+`) in header for elderly patients (WCAG 2.2 AA).
33. High-contrast focus rings & "Skip to main content" link across all routes.
34. Keyboard shortcut (`/` to focus search, `Esc` to close dialogs).
35. Arabic numeral preference toggle (Western `15745` vs Eastern Arabic-Indic `١٥٧٤٥` for patient comfort).
36. Full native FR/AR medical terminology editor pass on remaining long doctor titles.
37. Localized `404 Not Found` page (`en`/`ar`/`fr`) with instant search + `15745` CTA instead of default Next.js 404.

### D. SEO, Performance, Trust & PWA
38. `sitemap.xml` & `robots.txt` covering all 756 EN/AR/FR pages with `hreflang` alternates.
39. `schema.org/Hospital`, `schema.org/MedicalClinic`, `schema.org/Physician`, and `schema.org/FAQPage` JSON-LD rich snippets.
40. Open Graph & Twitter/WhatsApp link preview cards (clean hospital branding when someone shares a doctor link!).
41. Installable PWA manifest + service worker (offline `15745` emergency card + saved Lab Prep checklists + hospital address).
42. Cookie-less privacy-first analytics (Cloudflare Web Analytics — zero tracking banners needed, zero ExpanPress touch).
43. Automated `@axe-core/playwright` WCAG audit wired into CI/release gate alongside `pnpm audit:artas`.

### E. Editorial / Visual Polish & Anti-AI-Slop Upgrades
44. Real editorial typography pairing (refined serif/display heading face such as `Fraunces` or `Instrument Serif` for EN/FR + crisp `Cairo`/`Amiri` display pairing for AR, paired with clean sans + tabular mono metadata — breaks the generic Inter SaaS look immediately!).
45. Signature hero composition with real hospital/architectural photography or bespoke art-directed visual canvas (eliminates empty SaaS gradient hero feel!).
46. Asymmetric bento/editorial rhythm across Departments, Heritage (1982–2026), and Leadership (replaces monotonous identical 4-column `rounded-2xl` boxes!).
47. **True cinematic rolling scroll choreography:** sticky scroll-scrubbed Heritage timeline (`1982 -> 2000s -> 2010s -> 2026`) with animated progress spine, staggered viewport reveals with perceptible travel/scale/opacity (not 8px invisible micro-nudges!), parallax department imagery, section transition curtains, smooth scroll-linked header compression, and animated number counters on hospital stats (`41`, `10`, `200`, `78`).
48. Dedicated skeleton shimmer states & smooth route/tab view transitions + tactile micro-interactions (`whileHover`/`whileTap` spring curves calibrated cleanly across light & dark modes).
49. Dark-mode-aware photography scrims & elevated surface layering (no flat navy-on-navy boxes).

## 4. Honest Answer: When Do Critique, Upgrade, Rolling Scroll & Polish Happen?

Why the current site still feels flat / "AI-template-like" with minimal perceived motion:
- Our earlier motion pass intentionally used ultra-conservative `initial={{ opacity: 1, y: 8 }}` nudges and a 34px hero parallax — on a real laptop trackpad those are barely noticeable ("zero-motion").
- Every section currently repeats the same symmetrical `rounded-2xl border` SaaS card grid with generic Inter headings and no editorial visual centerpiece or sticky scroll-scrubbed narrative.

Recommended exact execution sequence (prevents throwing away polish work):
1. **Step 1 — Library Decision & Admin Scheduling Build (NOW, pending K.'s pick above):** Pick Option A (`Schedule-X`), Option B (`FullCalendar v6.1.22`), or Option C (`React Big Calendar`), plus confirm K.'s test email address. Build `/admin/schedules/` + `/admin/manage-schedules/` backed by shared `ScheduleRepository` mock/localStorage state seeded from the real 200 doctors + 199 schedules, wired with `@tanstack/react-table@9.3.8`, `react-hook-form@7.94.0`, and `zod@4.6.7`, plus `.ics` export & printable rosters.
2. **Step 2 — Anti-AI-Slop Visual Critique -> Editorial Redesign -> Real Rolling Scroll Wave (IMMEDIATELY AFTER Step 1):** Run a fresh brutal `impeccable critique` against live screenshots, then execute `typeset` (editorial serif/display pairing) -> `layout` (asymmetric editorial rhythm, break SaaS card monotony) -> `bolder` (signature hero + heritage story centerpiece) -> `animate` (true rolling scroll-linked sticky timeline, perceptible parallax/scale/reveal choreography, animated counters, header compression, View Transitions) -> `polish` + offline Lucide icons -> re-score critique targeting `38+/40`!
3. **Step 3 — Live Backend Wiring (Option A):** Neon Postgres migrations + Cloudflare Worker API + Upstash Redis slot holds + QStash reminder queue + real email dispatch to K.'s test email, protected by Turnstile + rate limits + `pnpm audit:artas` + full Adversarial Audit v3 review.
