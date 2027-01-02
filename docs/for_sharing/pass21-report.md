# Pass 21 Report — Local Insurer Logos, WhySMS Inbound Webhook, `21st.dev` #28276 Timeline & Daily Progress

- Date: 2027-01-02 (Cairo EET)
- Live site: `https://alsalam.getvintel.com` (Cloudflare Pages `https://5c8d2217.hex-alsalam-ws.pages.dev`)
- Backend API Worker: `https://hex-alsalam-api.hex-tech-lab.workers.dev` (Version `20422c9e-0b65-4001-acb6-df70bfef2787`)
- Neon Postgres: `hex-alsalam` / `alsalam` (`aws-eu-central-1` Frankfurt)

## 1. WhySMS Webhook Setup ("Add WebHook for received messages")

Ready to save directly in the WhySMS dashboard:
- Webhook URL: `https://hex-alsalam-api.hex-tech-lab.workers.dev/api/webhooks/whysms-dlr`
- Upgraded Worker `20422c9e`:
  - `GET /api/webhooks/whysms-dlr` -> `HTTP 200` (`{"ok":true,"service":"hex-alsalam-whysms-webhook","accepts":["dlr","inbound_sms"]}`) for dashboard reachability verification.
  - `POST /api/webhooks/whysms-dlr` -> accepts both Delivery Receipts (`{ uid, to, status, delivered_at }`) and inbound received SMS payloads (`{ from, to, message | body | text, received_at }`), logging masked-sender `sms_inbound` rows into `booking_audit_log`.
  - Empty `POST {}` -> `HTTP 422` (fail-closed validation).
  - `/api/health` -> `dbConfigured: true`, `redisConfigured: true`, `qstashConfigured: true`, `smsConfigured: true`.

## 2. Pass 21 Changes Shipped

1. **78/78 Insurer Logos Mirrored Locally (`apps/web/public/logos/`):**
   - Downloaded all 78 `.webp` files from `alsalamhospital.org/Pict/Cont/` (`failed: 0`), updated `contractors.json` to `/logos/*.webp`, upgraded `apps/api/src/seed.ts` contractors block to `.onConflictDoUpdate()`, and verified Neon `alsalam` (`local_logos: 78`).
   - Live Chrome check on `#insurance`: `114/114` rendered image elements use `/logos/` (`hotlinks: 0`).
2. **`21st.dev` Daily Unlock — `#28276` Interactive Timeline:**
   - Quota check on `2027-01-02` returned `freeRetrievalsRemaining: 1` (reset `2027-01-03T00:00:00Z` / `02:00 EET`); unlocked **`#28276` Interactive Timeline** (`remaining: 0/2` today).
   - Adapted natively into `HeritageScrollTimeline.tsx` (zero `shadcn/ui`, zero new deps; Tailwind v4 + Framer Motion + `AppIcon`) adding an interactive year-selector rail (`role="tab"`), prev/next arrows, and `AnimatePresence` spotlight above the sticky scroll-scrubbed 1982–2026 spine.
   - Total `21st.dev` components unlocked & integrated so far: **6** (`#9594`, `#10098`, `#774`, `#18221`, `#1115`, `#28276`). Design Bug Bot reviews spent: **0/5** (all reserved for ExpanPress).
3. **Thin Doctors Audit & Verified Enrichments (`22` reviewed):**
   - `576` Dr. Ahmed Eltawel (previously blank title): verified Kasr Al-Ainy `MD_PhD`, `MRCOG (London)`, Lecturer & Consultant OB/GYN & IVF/ICSI, Sheikh Zayed private clinic (`26th July Axis`), synced to Neon.
   - `558` Dr. Bishouy Adel Beshir & `579` Dr. Joseph Michel Merhem: populated missing EN/AR/FR titles (General & Oncologic Surgery; Psychiatry).
   - `549` Dr. Ramy Rafik Ramses: verified Roxy/Heliopolis private clinic (`7 Al-Ahram St.`, `01288926262`) & dental scope.
   - `284` Dr. Atef George: verified Helmiyet El-Zaytoun private clinic (`74B Selim El-Awal St.`) & respiratory scope.
   - Fixed typos/ranks on `572` (`Cardiologist -> Cardiology`), `697` (`Psychiotherapy -> Psychotherapy` + duplicate AR + proper hamza `د. أميرة عبد العزيز حنا`), `80` (`consultant` rank + AR spacing), `505` (FR grammar), and `751` (`Alaah -> Allah`).
   - Residual `Alaah` in `doctors-deep.json` `751` summary plus `Psychiotherapy`/`Cardiologist` in `departments.json` were cleaned in JSON immediately after live check (rolls into next Pages deploy).
   - Remaining un-enriched thin doctors keep `academicDegree: "Unspecified"` honestly — zero fabricated degrees.

## 3. Daily Progress Summary (Cairo EET)

| Date | Ledger Entries | Highlights | `21st.dev` Unlocks |
| --- | --- | --- | --- |
| 2026-12-28 | 5 | Phase 0 governance, public/private two-repo split, Phase 1 bootstrap & initial extraction | — |
| 2026-12-29 | 14 | Passes 1–6: 200 doctors + 51 depts + 78 contractors, EN/AR/FR, ThemeToggle, favicon, ARTAS audit, Schedule-X Option A scheduling, AR fonts | — |
| 2026-12-30 | 13 | Passes 7–13: Option B AR fonts, bundle split, 10 approved libs, Zero-CLS, OG PNGs, Neon `alsalam`, dedicated Redis, 200/200 CV audit, degree invariant | Setup + MCP registered |
| 2026-12-31 | 9 | Passes 14–18: split hero, unified Fuse.js, Zoom-Scroll, 51/51 SpecialtyIconTile, WhySMS v3 + DLR + OTP latency KPI, BookingLookupCard | Wave 1 (`#9594`, `#10098`) + Wave 2 (`#774`) |
| 2027-01-01 | 3 | Passes 19–20: InsuranceMarquee + AnimatedTabs, org chart `4 -> 7` nodes (`148`, `233`, `203`, `28`), `Doc_Cd=148` full upgrade, `41/41` bio parity gaps closed, ReactFlow polish | Wave 3 (`#18221`, `#1115`) |
| 2027-01-02 | 1 | Pass 21: `78/78` local insurer logos, WhySMS `GET` + inbound SMS webhook, `#28276` interactive timeline spotlight, verified thin doctors & typo fixes | Wave 4 (`#28276`; `0/2` left today) |

## 4. Verification Gates

| Check | Status | Evidence |
| --- | --- | --- |
| `pnpm freeze:check` | PASS | 4 manifests, 36 pins, 0 drifts |
| `pnpm audit:artas` | PASS | 63 files, 0 findings |
| `pnpm type-check` / `lint` / `vitest` | PASS | 0 errors, `17/17` tests |
| `pnpm build` | PASS | `758/758` static pages |
| Worker `20422c9e` live probe | PASS | `GET` `200`, `POST {}` `422`, `/api/health` all `true` |
| Neon `alsalam` read-back | PASS | `local_logos: 78`, `doc_cd 576` `MD_PhD` / `Kasr Al-Ainy` |
| Live Chrome DOM checks | PASS | `114/114` local `/logos/`, `0` hotlinks, `4` timeline tabs interactive, `576`/`697` verified, `errors: []` |
| Live PICT pairwise matrix | PASS | `25/25`, `Failures: 0`, `scroll_restore_y=1400` |

## 5. Schedule Going Forward

- `2027-01-03 02:00 EET` (`00:00 UTC`): next `21st.dev` daily reset (`2/2` fresh unlocks) -> recommended picks: **Motion Accordion** (upgrade FAQ section) + **Interactive Pricing/Info Matrix or Contact Card** (no fake pricing; contact/ER action card) or **Testimonial/Review Carousel** only if verified hospital data exists.
- Next code/content pass (Pass 22): deploy the residual JSON typo cleanup + localize `Today` / `1990s` / `2000s-2010s` year-rail labels in `site.history` + wire the next 2 daily `21st.dev` unlocks.
