# Pass 20 Report — Leadership Governance, Org Chart & EN/AR/FR Bio Parity Overhaul

- Date: 2027-01-01 (Cairo EET)
- Live site: `https://alsalam.getvintel.com` (Cloudflare Pages deployment `https://207acf6c.hex-alsalam-ws.pages.dev`)
- Neon Postgres: `hex-alsalam` / `alsalam` (`aws-eu-central-1` Frankfurt)
- Backend API Worker: `https://hex-alsalam-api.hex-tech-lab.workers.dev` (unchanged, ExpanPress 100% isolated)

## 1. Honest Root Cause Analysis

K. caught a serious quality gap on `Doc_Cd=148` (Dr. Emad Shenouda Naguib Samy):

1. `org-structure.seed.json` still had only `1` assigned leader (`233` Dr. Sherif Fam); `board-executive` remained an empty placeholder (`holderDocCd: null`), omitting `148` (General Manager, Board Member & Head of Radiology), `203` (Board Member since 2014 & Head of Renal & Dialysis Unit), and `28` (Head of Dermatology, Venereology & Andrology).
2. Earlier CV merge scripts prepended leadership lines to `bioLines.en` without mirroring them into `bioLines.ar` or `bioLines.fr`, leaving `41/200` doctors with EN/AR/FR parity gaps — Arabic and French visitors silently lost senior leadership titles across 41 doctors.
3. `Doc_Cd=148` was severely under-enriched (`academicDegree: "Unspecified"`, empty `university`, spelling `شنوده` instead of `شنودة`, missing MBA, Kasr Al-Ainy, ISR/PAARS/ESRNM/ASR, Chamber of Private Healthcare Providers, Medical Export Council, and radiology modality scope).
4. `Doc_Cd=233` (Dr. Sherif Fam) still carried UI button text `"حجز موعد"` inside `bioLines.ar` and machine-translated French grammar (`"Pédiatriques"`, `"Médical Directeur"`).
5. `apps/api/src/seed.ts` used `.onConflictDoNothing()`, so updated JSON records did not automatically overwrite stale rows in live Neon Postgres.
6. Visual QA on the first Pass 20 deploy caught ReactFlow `<Controls />` overlapping the Radiology card and truncated doctor names (`Dr. Emad She...`, `Dr. Hani Edwa...`, `Dr. Kamal Sha...`), plus minor title typos on `233` (`Infection` -> `Infectious`), `203` (`و الكلى` -> `والكلى`), and `28` (`و أمراض` -> `وأمراض`).

## 2. Changes Shipped

### Leadership & Org Structure (`org-structure.seed.json` — 4 -> 7 nodes)
- `board-executive` (level 0): `holderDocCd: 148` — General Manager & Board Member (Dr. Emad Shenouda Naguib Samy)
- `medical-director` (level 1): `holderDocCd: 233` — Medical Director (Dr. Sherif Sobhy Fam, `isMedicalDirector: true`)
- `board-member-renal` (level 1): `holderDocCd: 203` — Board Member (since 2014) & Head of Renal & Dialysis Unit (Dr. Hani Edward Yassa)
- `head-radiology` (level 2): `holderDocCd: 148` — Head of Radiology Department (since 1995)
- `head-dermatology` (level 2): `holderDocCd: 28` — Head of Dermatology, Venereology & Andrology (Dr. Kamal Sharobim Amin)
- `head-outpatient-clinics` & `head-diagnostic-services` (level 2): preserved structural slots (`holderDocCd: null`, pending official confirmation)

### `Doc_Cd=148` Full Verified Upgrade (`doctors-deep.json`, `doctors-index.json`, `doctor-departments.json`)
- Arabic spelling corrected to ta marbuta: `د. عماد شنودة نجيب`.
- Credentials: `academicRank: "consultant"`, `academicDegree: "MSc"` (Master's enum tier — no destructive enum migration), `university: "Cairo University (Kasr Al-Ainy)"`, `degreeLabel` explicitly showing `MBBCh (Kasr Al-Ainy) · MBA Healthcare Management` in EN/AR/FR.
- Exact `7/7/7` EN/AR/FR `bioLines` covering: GM/Board/Head of Radiology since 1995, full diagnostic & interventional modality scope, Kasr Al-Ainy + MBA Healthcare Management, ISR (2018–2027), PAARS (2023–2027), ESRNM (2022–2026), ASR (2022–2026), Honorary Fellowship (Dec 2026), ESR/RSNA/RCMEA/Africa Health ExCon, Chamber of Private Healthcare Providers (2006–present), Medical Export Council (2014–present), and YellowDotMed.
- Placed #1 in `LeadershipShowcase` priority list: `[148, 233, 203, 28, 513, 530]`.

### All 41 EN/AR/FR `bioLines` Parity Gaps Fixed (`200/200` at 0 gaps)
- Fixed all 34 prepend-only gaps, all 5 two-sided gaps (`64, 85, 197, 275, 302` upgraded to `6/6/6` with zero dropped lines in any language), `148` (`7/7/7`), and `233` (`3/3/3`, removed `"حجز موعد"` noise and fixed FR grammar).
- Fixed Arabic hamza on `203` (`د. هاني إدوارد`) and title typos on `233`, `203`, `28`.
- Updated primary leadership roles on `doctor-departments.json` for `(148, 28)`, `(233, 11)`, `(203, 23)`, and `(28, 36)`.
- Left `Doc_Cd=358` `university` intentionally blank (`""`) rather than fabricating an unverified medical school alongside his verified `MRCOG (London)` credential.

### Permanent Regression Invariants & Database Sync
- Added two permanent Vitest invariants in `packages/domain/src/data/__tests__/repository.test.ts`:
  - Exact EN/AR/FR `bioLines` length parity + zero UI noise across all `200` doctors.
  - Explicit org-chart assignments for `148`, `233`, `203`, `28` + `148` GM/Board/MBA/Kasr Al-Ainy checks.
- Upgraded `apps/api/src/seed.ts` to use Drizzle `.onConflictDoUpdate()` for `doctors`, `doctor_departments`, and `org_positions`.
- Verified live read-back from Neon `alsalam`: `org_positions: 7`, `doctors: 200`, `doc_cd 148: 7/7/7`, `NEON_PARITY_GAPS: 0`.

### Org Chart Visual Polish (`OrgStructureTree.tsx` & `HospitalPortal.tsx`)
- Moved ReactFlow `<Controls position="top-right" />` into open whitespace (eliminated overlap on Radiology card in both EN & AR).
- Stacked full holder name above `View Profile & Book` inside wider `272px` cards (`COL_W = 296`, `ROW_H = 205`, canvas height `610px`, `#org` container `max-w-6xl`).
- Styled level-0 executive root node with emerald highlight and crown icon.

## 3. Verification Evidence

| Check | Result |
| --- | --- |
| `pnpm freeze:check` | PASS (`4` manifests, `36` pinned versions, `0` drifts) |
| `pnpm audit:artas` | PASS (`63` files, `0` findings) |
| `pnpm type-check` | PASS (`0` errors) |
| `pnpm lint` | PASS (`0` errors) |
| `pnpm test` (`vitest run`) | PASS (`17/17`, incl. both new Pass 20 invariants) |
| `pnpm build` | PASS (`758/758` static pages in `13.2s`) |
| Neon `alsalam` read-back | PASS (`org_positions: 7`, `148: 7/7/7`, `NEON_PARITY_GAPS: 0`) |
| Live Chrome DOM checks (`alsalam.getvintel.com`) | PASS (EN/AR/FR `148`, AR `233`, EN/AR `#org`, `7` ReactFlow nodes, `errors: []`) |
| Live PICT pairwise responsive matrix | PASS (`25/25`, `Failures: 0`, `scroll_restore_y=1400`) |
| Visual screenshot inspection (`pass20_live_*_polished.png`) | PASS (zero `<Controls />` overlap, zero truncated leader names) |

## 4. Open Honest Follow-Ups (Not Fabricated)

1. `22` doctors still have `<= 1` line thin bios (`[0, 46, 80, 284, 289, 437, 505, 549, 558, 572, 576, 579, 697, 702, 714, 746, 747, 748, 749, 750, 751, 777]`). Deepening them requires individual verified public-source research (never invented).
2. `78` insurer `.webp` logos are still hotlinked from `alsalamhospital.org`; mirroring them into `apps/web/public/logos/` would eliminate external hotlink lag in `InsuranceMarquee`.
3. `head-outpatient-clinics` and `head-diagnostic-services` remain unassigned structural slots until official hospital roster confirmation.
