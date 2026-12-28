# Impeccable Critique — `alsalam.getvintel.com` (Pass 1)

Date: 2026-12-29 00:43 EET
Target: `https://hex-alsalam-ws.pages.dev` (`apps/web/src/components/*`, `apps/web/messages/*`, `apps/web/src/app/globals.css`)
Detector: `detect.mjs` (1 warning: `gray-on-color` at `HospitalPortal.tsx:270`)

## Answers Before Critique
- **Cloudflare invoice `IN-93466738` ($5.70 USD):** `$5.00` = **Workers Paid** (`Dec 9, 2026 – Jan 8, 2027`) + `$0.70` = **Egypt VAT (14%)**. All other items (R2, Queues, Vectorize, D1, KV, Durable Objects, Observability, 10M requests, 6,000 build min/mo, 3,000 emails) are `$0.00` (included/zero overage).
- **Why search is instant:** Client-side React `useMemo` + `.toLowerCase().includes()` over pre-bundled JSON arrays (`51` departments, `200` doctors, `78` contractors) — zero network round-trips, zero external search library.
- **Ophthalmology spelling:** Confirmed spelled correctly (`Ophthalmology`, `O-P-H-T-H`) in `departments.json` and `doctors-index.json`.
- **Official Al Salam Hospital assets (`HTTP 200`):** `/assets/img/social/favicon-32x32.png`, `/assets/img/social/apple-touch-icon-180x180.png`, `/assets/img/logos/Alsalam_Logo.png`.
- **Live department discovery:** `Depart_One?Lang=en&Dep_Cd=3` (Ophthalmology) carries full descriptions AND linked `Doc_Cd` IDs (`['169', '177', '322']`). Scraping all 51 `Depart_One` pages populates both clickable department pages and the real `doctor_departments` join table.
- **Dr. Sherif Sobhy Fam research:** Consultant of Pediatrics & Infectious Diseases (Al Salam Mohandessin + Zamalek 27 Ismail Mohamed St. + former director at Imbaba Fever Hospital; also Mohandessin 3 Salah El Dein St.).

## Design Health Score (Nielsen's 10 Heuristics)

| # | Heuristic | Score | Key Issue |
|---|---|---|---|
| 1 | Visibility of System Status | 3/4 | Search filters react instantly; booking confirmation uses leaked "Phase 1 preview" copy. |
| 2 | Match System / Real World | 1/4 | Internal jargon leaks everywhere (`Cloudflare Pages`, `Phase 1`, `Doc_Cd=`, `Dep_Cd=`, `replica`, `founder input`). |
| 3 | User Control and Freedom | 2/4 | Departments and insurance cards are dead ends (not clickable); only 36/200 doctors open profile pages. |
| 4 | Consistency and Standards | 2/4 | Tailwind v4 unlayered styles clash with Astryx `Button`/`Badge` padding & blue accent vs teal palette; rounded pills chop text. |
| 5 | Error Prevention | 2/4 | Contact form missing (scroll-only); no inline validation messages on booking modal beyond HTML `required`. |
| 6 | Recognition Rather Than Recall | 2/4 | FR locale translates UI chrome only; 0/51 departments and 0/200 doctor names/titles have French translations. |
| 7 | Flexibility and Efficiency | 3/4 | Instant first-letter filtering works well; lacks quick clear-filters button and clickable cross-links (dept ↔ doctors ↔ insurance). |
| 8 | Aesthetic and Minimalist Design | 3/4 | Hero (EN/AR RTL) is strong and balanced; doctor profile Astryx buttons/badges and legacy bio noise spoil polish. |
| 9 | Error Recovery | 2/4 | Missing FAQ real answers (`FAQ Two`..`FAQ Six` Lorem Ipsum from legacy site!). |
| 10 | Help and Documentation | 1/4 | Placeholder Lorem Ipsum FAQs destroy patient trust completely. |
| **Total** | | **21/40** | **Acceptable (major fixes required before client sharing)** |

## Anti-Patterns Verdict
- **LLM Assessment:** Hero looks genuinely modern and RTL-clean, NOT generic slop. However, lower surfaces break credibility: leaked developer/hosting jargon, dead-end cards, Lorem Ipsum FAQs, untranslated FR data, rounded Astryx pill clipping, and `blue` Astryx button clash against `teal` hero.
- **Deterministic Scan (`detect.mjs`):** 1 warning — `gray-on-color` at `apps/web/src/components/HospitalPortal.tsx:270` (`text-slate-950` on `bg-teal-500` — use `text-teal-950` or white on darker teal).
- **Live Browser Evidence (Playwright Chrome):** `1` console `404` (missing favicon), `0` horizontal overflow on desktop/mobile EN/AR/FR, Astryx `Button`/`Badge` padding collapsed visually on `preview_doc754_en.png`.

## Priority Issues (P0–P3)
1. **[P0] Leaked internal/dev/hosting copy on client-facing pages** (`messages/{en,ar,fr}.json`, `HospitalPortal.tsx`, `DoctorProfileView.tsx`, `OrgStructureTree.tsx`): mentions `Cloudflare Pages`, `Phase 1`, `Phase 2`, `replica`, `founder input`, `Doc_Cd #`, `Dep_Cd #`, `extraction pass`, `Index Card`. **Fix:** Rewrite 100% of visible copy in authentic Al Salam Hospital patient voice; move provenance/IDs to code/DB only.
2. **[P0] Placeholder Lorem Ipsum FAQs** (`packages/domain/src/data/site.json`): `FAQ Two`–`FAQ Six` are Latin Lorem Ipsum from the legacy site. **Fix:** Replace with verified real FAQs in EN/AR/FR (hours, 15745 emergency, Mohandessin address, booking, insurance acceptance, visiting hours, lab/radiology).
3. **[P0] Incomplete French (`FR`) data translation** (`0/51` departments, `0/200` doctors have `fr` fields). **Fix:** Populate full `fr` translations for all 51 departments, 200 doctor titles/specialties (plus proper French doctor prefixes & transliterated names), org roles, FAQs, and history timeline.
4. **[P1] Dead-end cards (Departments, Insurance, 164 Doctors) + missing Contact Form:** Clicking a clinic/service or insurer goes nowhere; Contact section has no form. **Fix:** Scrape all 51 `Depart_One` pages (extracting descriptions + linked doctors!), add static `/[locale]/departments/[depCd]` pages, clickable insurance drawer/filter modal (showing accepted coverage notes & contact), interactive Contact Us form, and History/Timeline section (`Founded August 1982 by Dr. Fathi Iskander`).
5. **[P1] Astryx `Badge`/`Button` styling & pill clipping** (`globals.css`, `preview_doc754_en.png`): unlayered Tailwind v4 resets strip Astryx padding, blue accent clashes with teal, and full-radius pills crop characters. **Fix:** Wrap `@layer` cascade cleanly in `globals.css`, switch badges to crisp rectangular rounded tags (`rounded-md px-2.5 py-1`) with generous padding, unify primary accent to deep teal (`teal-700`).
6. **[P2] Missing official hospital favicon/logo + `404` console error + `bioLines` noise + `.wrangler/` tracked:** Download & serve official `favicon-32x32.png`, `apple-touch-icon-180x180.png`, and `Alsalam_Logo.png` locally (zero external hotlink dependency); filter `"DOCTOR APPOINTMENTS"` / `"Book An Appointment"` from `bioLines`; add `.wrangler/` to `.gitignore`.
7. **[P2] Medical degree & rank tracking + standardized multi-section doctor bios:** Split doctor credentials into `academicDegree`, `academicRank`, `university`, `displayPrefix`, and structured 6-part compact bio template (Summary, Credentials, Clinical Focus, Affiliations/External Clinics, Hours, Languages), starting with Dr. Sherif Sobhy Fam (`Doc_Cd=233`) and Dr. Eva Magdy Botros Nakhla (`Doc_Cd=754`).
8. **[P3] `detect.mjs` contrast warning (`HospitalPortal.tsx:270`):** Replace `text-slate-950` on `bg-teal-500` with `text-teal-950` (or `bg-teal-600 text-white`).

## Persona Red Flags
- **Jordan (First-Timer / Patient):** Reads "Phase 1 preview on Cloudflare Pages" and Lorem Ipsum FAQs — immediately doubts whether this is a real hospital site.
- **Casey (Mobile Arabic Patient):** Switches to `FR` expecting French clinic names and gets English; taps Orthopedic Surgery expecting hours/doctors and nothing opens.
- **Riley (Stress Tester):** Clicks `Doc_Cd=754` and sees `"DOCTOR APPOINTMENTS"` listed as a credential bullet and a clipped `"Full Profile"` pill.

## Recommended Action Order (once K. approves)
1. Scrub 100% of internal copy (`P0`) + replace Lorem Ipsum FAQs (`P0`) + add official favicon/logo (`P2`) + fix `globals.css` `@layer` & rectangular badge styling (`P1`) + untrack `.wrangler/`.
2. Scrape all 51 `Depart_One` pages (EN/AR + linked doctors!) + build clickable `/[locale]/departments/[depCd]` pages + History Timeline (1982–2026) + Contact Us form + clickable Insurance drawer (`P1`).
3. Add full `FR` translations across all 51 departments, 200 doctor titles/specialties, FAQs, and history (`P0`).
4. Add `academicDegree`/`academicRank`/`university` schema + 6-part standardized bio recipe (starting with researched Dr. Sherif Sobhy Fam `Doc_Cd=233` & top leadership, then remaining doctors in background batches).
5. Re-run `impeccable` (`detect.mjs`, `/polish`, Playwright EN/AR/FR mobile+desktop) -> redeploy live to `alsalam.getvintel.com`.
