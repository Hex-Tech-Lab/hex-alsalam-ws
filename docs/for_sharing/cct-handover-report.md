# Al Salam Hospital Portal — Pass 4 Audit, Fixes & Next-Step Roadmap

Date: 2026-12-29 (Cairo EET)
Live URL: `https://alsalam.getvintel.com` (`https://hex-alsalam-ws.pages.dev`)

## 1. Summary of Fixes Completed in Pass 4
- **Full-screen Light/Dark theme parity:** Replaced patchy dark overrides with Tailwind v4 semantic `dark:` utilities across every section (including Header, Hero, Quick Strip, Clinics & Services, Doctors Directory, Lab Prep Guide, Leadership Tree, Insurance logo cards, History, About/FAQs, Contact section, Dialogs, and Mobile Emergency Bar). In Light mode the entire site uses a crisp daylight clinical palette; in Dark mode the entire site flips synchronously to obsidian navy. All 78 insurance logos sit inside white frames so dark logos remain sharp in Dark mode.
- **Localized theme toggle:** `ThemeToggle` now provides Arabic, French, and English accessible labels, `aria-pressed` state, and cross-tab sync.
- **Truthful form outcomes:** Static Appointment Request and Contact Us forms no longer claim a message was "received" automatically. They now present an honest "ready to send" confirmation with a pre-filled email draft (`mailto:info@alsalamhospital.org`), a copy button with legacy fallback, and one-tap call `15745`.
- **Safe clipboard fallback:** Added a shared `copyTextSafely` helper with textarea fallback and honest error feedback when browser clipboard permissions are unavailable.
- **Multilingual data polish:** Cleaned 267 EN/AR/FR spelling and literal-translation issues across departments and physicians, and populated factual EN/AR/FR descriptions for Pulmonary Function (`121`), Fever & Infectious Diseases (`122`), and CT Scan (`45`).
- **Automated ARTAS + audit scan:** Added `pnpm audit:artas` (`scripts/artas-scan.mjs`) covering ARTAS V05/V10/V19/V20 checks, `target="_blank"` hygiene, `http://` checks, `dangerouslySetInnerHTML` allowlist, dark-mode `!important` checks, client copy hygiene, and truthful form copy.

## 2. Automated Checks Summary
- `pnpm audit:artas`: 26 files scanned, 0 findings.
- `impeccable detect.mjs`: `[]` (after aligning `dark:text-slate-950` -> `dark:text-teal-950` on teal buttons).
- Cloudflare Pages `Git Provider`: currently `No` (requires one-time interactive GitHub App connection in the Cloudflare dashboard to enable ~30s automatic cloud deploys).

## 3. Next-Step Feature & Architecture Options (3 Options × 6 Criteria)

| Criterion | Option A: Live Backend & Booking (Recommended Next) | Option B: Patient Utility & PWA Pack | Option C: Full Directory Enrichment & Editorial CMS |
|---|---|---|---|
| Scope | Connect Neon Postgres (`schema.ts` ready) + Cloudflare Worker API + Upstash Redis/QStash for real appointment requests, contact form delivery, and rate limiting. | Add offline-ready PWA manifest + service worker (emergency 15745 card, saved Lab Prep checklist, campus directions), WhatsApp deep-links, and printable doctor schedule cards. | Run verified public-source CV enrichment for the remaining 199 physicians, native FR/AR medical editing pass, and lightweight admin editor for hospital staff to update clinic hours. |
| Patient Value | High: turns draft booking/contact forms into real confirmed reception tickets with instant acknowledgment. | High: fast mobile repeat access, offline emergency contact, zero friction on Egyptian mobile networks. | Medium-High: richer biographies, accurate sub-specialties, and fresh clinic schedules without code deploys. |
| Cost & ExpanPress Risk | Low ($0–$5/mo within existing Cloudflare Workers Paid + $50 Upstash credit + Neon free tier). Zero Vercel/ExpanPress touch. | Zero additional cost; runs 100% inside static Cloudflare Pages. Zero Vercel/ExpanPress touch. | Low ($0–$10/mo optional CMS/DB); zero Vercel/ExpanPress touch. |
| Complexity / Effort | Medium-High (API endpoints, validation, transactional email/queue, spam protection). | Low-Medium (1–2 days, pure frontend + service worker). | Medium (batch research verification + human medical sign-off before publishing). |
| Security & Privacy Posture | Requires strict PII handling, rate limiting, Turnstile/honeypot anti-spam, audit logs, and zero raw patient data in client logs. | Minimal attack surface (no patient PII stored server-side; local checklist stays on device). | Low risk; requires source provenance checks so no physician credentials are ever fabricated. |
| Prerequisite | Founder confirms notification channel (hospital email vs WhatsApp vs reception dashboard) and Neon project creation. | None — can ship immediately after Pass 4 goes live. | Access to official hospital HR/physician CVs or approved public clinic profiles. |

## 4. Additional Enhancements Worth Considering (Research-Backed)
- **Symptom-to-Specialty Triage Helper:** Client-side guided keyword chips (e.g., chest pain -> emergency 15745 banner + Cardiology; child fever -> Pediatrics) without giving medical diagnoses.
- **Insurance Eligibility Quick-Checker:** Filterable matrix pairing each of the 78 contractors with outpatient/inpatient/direct-billing notes once verified by hospital billing.
- **Structured SEO & Rich Results:** `schema.org/Hospital` and `schema.org/Physician` JSON-LD plus `sitemap.xml` and `robots.txt` for English, Arabic, and French search indexing.
- **WCAG 2.2 AA Dynamic Text Scaling:** Optional `A- / A+` accessibility font scaler in the header alongside dark/light mode for elderly patients.
- **Mobile Expo App (`apps/mobile/`):** Reuse `@hex-alsalam/domain` once the Phase 2 booking API is live.
