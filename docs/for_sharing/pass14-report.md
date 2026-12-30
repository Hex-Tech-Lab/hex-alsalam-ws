# Pass 14 Visual & Mobile Overhaul Report — hex-alsalam-ws

Date: 2026-12-31 00:11 EET (`2026-12-30T22:11Z`)
Public Repo: `Hex-Tech-Lab/hex-alsalam-ws` (`9fa34f5`)
Live Frontend: `https://alsalam.getvintel.com` (Cloudflare Pages `https://43705079.hex-alsalam-ws.pages.dev`, `429s`)
Live API Worker: `https://hex-alsalam-api.hex-tech-lab.workers.dev` (`b856af99`, `GET /` HTTP `200`)

## 1. Delivered in Pass 14

- Asymmetric editorial split hero (`HospitalPortal.tsx`): start column holds headline, subtitle, unified live search, and compact 4-metric strip; end column holds dark-emerald Mohandessin Command Card (`ER Open Now · 24/7`, `EST. 1982`, 3 featured real-photo consultants, direct Clinics & Directions CTAs) — eliminates empty AR left half.
- Fixed hero search box + button mismatch: button updated to localized `Search` / `بحث` / `Rechercher`; typing pops an unclipped categorized Fuse.js dropdown across Insurance, Clinics/Services, and Doctors with exact-match category priority (`AXA` surfaces Insurance #1 above fuzzy doctor matches); submit routes intelligently to the best matching section.
- Sticky animated Zoom-Scroll campus showcase (`HospitalZoomShowcase.tsx`): true scroll-scrubbed `useScroll` + `useTransform` GPU-only scaling (`0.88 -> 1.0 -> 1.03`), border-radius tightening (`32 -> 16`), subtle blueprint grid, radial emerald/cyan glow, honoring `useReducedMotion()`. Collapses cleanly to a compact single-viewport card on mobile (`< md`).
- Replaced all `51/51` legacy hotlinked `alsalamhospital.org/Pict/Dep/*_1.webp` CGI stock banners (screaming cartoon-steam child, glowing kidneys, CGI floating brain) with zero-CGI architectural `SpecialtyIconTile.tsx` backed by 27 newly added official Lucide medical icons from `@iconify-json/lucide` (fixed `Dental Clinics` matching `"ent"` inside `"dental"` -> verified `DENTAL CARE` smile icon).
- Mobile compact experience: added responsive compact pagination (`8` clinics / `12` insurers initially on `< sm` with `Show all` toggle; full grid on `sm:+` with zero hydration mismatch) and replaced the single bottom hotline bar with a 4-tap Mobile Quick-Jump Dock (`15745`, `Clinics`, `Doctors`, `Insurance`).
- Egypt-first WhatsApp & SMS handoffs: added `https://wa.me/?text=...` and `sms:?body=...` share buttons in `DoctorProfileView.tsx` booking confirmation and `HospitalPortal.tsx` contact confirmation (zero fabricated phone numbers).
- Wordmark contrast tuning in `globals.css` (`brightness(0.62) contrast(1.38) saturate(1.22)` on light headers).

## 2. ExpanPress Isolation & SMS / 21st.dev Audit

- ExpanPress (`hex-expan`) services audited (read-only, zero secrets printed): `SUPABASE_*`, `RESEND_API_KEY`, `UPSTASH_REDIS_*`, `QSTASH_*` (active EU `3e4b0b2d`: `1,302` req/30d), `UPSTASH_BLOB_TOKEN`, `@sentry/nextjs`, Vercel. Zero ExpanPress services, quotas, or Design Bug Bot reviews touched.
- Upstash QStash: `us-east-1` (`51dfba7c`) is idle (`0` req/30d, `0` schedules, `0` queues, `0` topics). Moving it to team `hex-alsalam` returned `"you can't move your QStash to a team without a payment method"`. Note `POST /api/webhooks/booking-created` is not yet wired in `apps/api/src/index.ts`.
- Diva SMS check: `hex-diva` mentions SMS only conceptually in `docs/WORKFLOWS.md`; no SMS SDK, provider, or API key exists in `hex-diva` or any sibling repo scanned (`geromax-hub`, `hex-mob-*`, `hex-airline-wizard`, `hex-adhd-prep`, `hex-rag-dss`). Drop the SMS provider name (e.g., SMSMisr, VictoryLink, Cequens, BeOn, Twilio) to wire real SMS delivery + OTP.
- `21st.dev` MCP registered in both `~/.claude.json` (`claude mcp add`) and shared `~/.gemini/config/mcp_config.json` (`Neon`, `upstash`, `21st`). CLI `2.0.9` works via `pnpm dlx @21st-dev/cli@latest`; previous paste-login timed out at `120s`. Zero of the 5 free Design Bug Bot reviews used (reserved for ExpanPress).

## 3. Verification Evidence

| Check | Result | Detail |
| :--- | :--- | :--- |
| `pnpm freeze:check` | PASS | `4` manifests, `36` pins, `0` drift, `0` prereleases |
| `pnpm audit:artas` | PASS | `0` findings |
| `pnpm type-check` / `pnpm lint` | PASS | `0` errors / `0` warnings |
| `pnpm test` (Vitest) | PASS | `3/3` files, `14/14` tests |
| `pnpm build` (Next.js) | PASS | `758/758` static pages in `19.0s` |
| CF Pages deploy | PASS | `4547` uploaded + `310` cached (`429s`) -> `43705079.hex-alsalam-ws.pages.dev` |
| Live Playwright feature checks | PASS | `dep_hotlinks_home=0`, `dept1_hotlinks=0`, `axa_first_in_dropdown=true`, `has_dental_care=true`, `has_zoom_showcase=true`, `has_featured_card=true`, `ar_split_and_zoom_ok=true`, `errors=[]` |
| Live visual screenshots | PASS | `docs/for_sharing/pass14_*.png` inspected directly (EN/AR hero, zoom showcase, clean clinics, unclipped dropdown, mobile dock) |
