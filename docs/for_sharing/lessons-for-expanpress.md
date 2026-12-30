# Reusable Lessons for ExpanPress (from hex-alsalam-ws Passes 1–16)

Date: 2026-12-31 01:12 EET
Scope: UI/UX, design engineering, `21st.dev`, MCP setup, automated QA, performance, and platform isolation patterns transferable directly to `hex-expan` (excludes SMS/WhySMS).

## 1. `21st.dev` Without `shadcn/ui` Bloat

- Install MCP via `claude mcp add --scope user --transport http 21st https://21st.dev/api/mcp` and mirror into shared `~/.gemini/config/mcp_config.json` (zero `npx`, use `pnpm dlx @21st-dev/cli@latest`).
- Authenticate directly in your own local terminal (`pnpm dlx @21st-dev/cli@latest login --paste`) rather than bouncing PKCE codes through chat (avoids `120s` shell timeouts and keeps codes out of logs).
- Treat `21st.dev` downloads as standalone React/Tailwind/Framer Motion TSX reference code: never install `shadcn/ui`, `components.json`, or `react-icons` into an Astryx + Tailwind v4 codebase. Adapt layout and motion directly onto project tokens, `AppIcon`, and `useReducedMotion()`.
- Budget free tier strategically: `2` unlocks/day resetting at `00:00:00Z` (`02:00 EET`). Always run free `21st find` queries first, inspect `previewUrl` + `livePreviewUrl` + install counts (`>100` preferred), and schedule unlocks right after `00:00Z` using native `schedule` timers.
- Reserve free Design Bug Bot reviews (`5` one-time) strictly for `hex-expan` — spent `0/5` on Al Salam.

## 2. Visual QA Beats Automated Checks Alone

- Automated `tsc`, `eslint`, `vitest`, `axe-core`, and `next build` passed while real eyes on Playwright screenshots caught 5 high-impact defects immediately:
  - Flat white hero with empty left half in Arabic RTL -> fixed with asymmetric split hero + dark-emerald command showcase card.
  - Legacy hotlinked stock images (screaming cartoon-steam child, glowing CGI organs) dragging perceived quality down -> replaced with cohesive zero-CGI architectural `SpecialtyIconTile` backed by `@iconify-json/lucide`.
  - Substring regex collisions: `"ent"` matched inside `"Dental"`, and `"ct"` matched inside `"inFECTious"` -> always audit regex classifiers across every dataset item with Node before deploying and prefer word boundaries (`\bent\b`, `\bct\b`).
  - `overflow-hidden` on a `<section>` clipped a live search dropdown -> put `overflow-hidden` strictly on an inner background glow wrapper, never on the section containing popovers/dropdowns.
  - Unlocalized English category pills leaking onto Arabic cards -> bind every badge/category key to an `EN/AR/FR` dictionary.
- Always open real `1440x900` EN + AR and `390x844` mobile screenshots via `read_file` before declaring polish done.

## 3. Zero-CLS, Bundle Speed & Pairwise Testing

- SSR Iconify Zero-CLS pattern: extract only needed Lucide icons from `@iconify-json/lucide` into a selective collection (`~21 KB` for 77 icons vs `597 KB` full dump) and pass `ssr` to `<IconifyIcon ssr {...props} />`. Eliminates empty `<span></span>` placeholders and dropped homepage CLS to `0`.
- Subpath domain exports (`./types`, `./text`, `./scheduling`, `./schema`) + lightweight `Summary` DTOs cut largest JS chunk from `1,020 KB` -> `440 KB` and initial HTML from `810 KB` -> `426 KB`.
- `LazySection` + `next/dynamic` keeps heavy below-the-fold widgets (org graph, timelines) off initial hydration.
- Microsoft `pict` pairwise matrix (`tests/pairwise/responsive-matrix.pict` + Playwright) covers `viewport x locale x theme x route` in just `25` cases (~80s live) and caught real mobile header overflows (`403/390 -> 390/390`) plus `sessionStorage` scroll-restoration regressions.
- Check `origin` CORS when running pairwise locally (`127.0.0.1:<port>` vs `localhost:3000` vs production origin).

## 4. Scroll Choreography & Mobile-First Hierarchy

- Replace endless mobile scrolling with compact initial pagination (`hidden sm:flex` after N items with `"Show all"` toggle -> zero hydration mismatch, zero desktop change) + a 4-tap persistent mobile bottom quick-action dock.
- Add genuine scroll-scrubbed Zoom-Scroll showcases (`useScroll` + `useTransform` on GPU-only `scale` and `borderRadius`, wrapped in `hidden md:block` with compact static mobile card and `useReducedMotion()` fallback) instead of repeating identical reveal cards down the page.
- Never show pricing UI when prices are absent; choose utility components (`Logo Marquee`, `Animated Tabs`, `Stepper`, `Accordion`) tied directly to real content.

## 5. Multi-Service Safety, Secrets & Data Integrity

- Never assume a CLI command omits a field because the API lacks it: `upstash qstash get` omits signing keys, while `GET https://qstash-<region>.upstash.io/v2/keys` returns `current` + `next` (`HTTP 200`).
- Always verify live usage stats (`30d` request totals, queues, schedules, topics) before touching any shared cloud resource; pipe secrets exclusively via stdin (`wrangler secret put`), never print values, and fail closed (`503`/`401`) until signing keys exist.
- Check Drizzle/Postgres error `err.cause?.code` (not just `err.code`) when mapping `23505` unique violations to `HTTP 409`.
- Lock data integrity bugs with permanent Vitest invariants after every fix:
  - Degree-vs-bio mismatch invariant (caught `23` records across `200` physicians -> `0` remaining).
  - Entity uniqueness invariant (`clinics`, `services`, `doctors`, `contractors` -> `0` duplicates).
- Run `sharp` OG card generation with explicit `metadataBase`, verifying RTL Arabic text shaping visually (avoid SVG `direction="rtl"` double-flip clips).
- Keep `AGENTS.md` / `SKILLS_SOP.md` / `.git/skill-gates-ok` + `docs/agent_ledger.jsonl` synced on every deploy, and always pair `.md` reports with `.html` companions in `docs/for_sharing/`.
