# CLAUDE.md — hex-alsalam-ws (Alsalam Hospital Modern Replica)

`CLAUDE.md` is the master rulebook for this repository. Read `AGENTS.md`, `GEMINI.md`, and `docs/templates/UNIVERSAL_DNA.md` alongside it before making any edits. Conventions mirror `hex-expan` (two-repo split under `Hex-Tech-Lab`) and `hex-aim` (monorepo `packages/*` + `apps/*` for future Expo mobile).

## Priority #0 — Zero Risk to ExpanPress

ExpanPress (`expanpress.com`, Vercel Hobby) is 1000% priority above this project. Never consume Vercel slots, limits, or production resources belonging to ExpanPress. `hex-alsalam-ws` deploys on Cloudflare Pages (static export `output: 'export'`, zero 3 MiB Worker cap, unlimited bandwidth) + Namecheap DNS (`alsalam.getvintel.com`).

## Strict Client-Facing Copy Hygiene (Hard Ban — 2026-12-29)

Live client-facing pages must read 100% as Al Salam Hospital's own production website. NEVER display internal tooling, hosting (`Cloudflare Pages`, `Vercel`, `Next.js`), process (`Phase 1`, `Phase 2`, `preview`, `replica`, `prototype`, `extraction`, `scrape`, `index card`), internal IDs (`Doc_Cd=`, `Dep_Cd=`), or provenance flags (`founder_provided`, `verified by founder`) anywhere in visible UI copy, footers, badges, or dialogs. Keep provenance/tracking strictly inside code/DB/private docs.

## Universal DNA (canonical copy: `docs/templates/UNIVERSAL_DNA.md`)

Zero-trust posture + 4 Development Tenets + Premise Gate (`CONFIRMED` / `DRIFTED` / `ABSENT`) apply on every turn:
1. End-to-end (E2E) traversal (ingress -> domain -> persistence/adapter -> DOM).
2. Contract definition and enforcement (no type, field, name, unit, or enum drift).
3. Hunt breakages and tangents (fix critical leaks minimally; log P0/P1/P2 debt with `file:line`).
4. Mandatory skill execution (prove claims with real tests, typecheck, lint, build, live checks).

## Monorepo Layout

- `packages/domain` (`@hex-alsalam/domain`): Shared types, hexagonal ports, Drizzle/Neon Postgres twofold schema, `EN`/`AR`/`FR` text helpers, and Phase 1 JSON repository adapters (shared by `apps/web` and future `apps/mobile`).
- `apps/web` (`@hex-alsalam/web`): Next.js `16.4.5` App Router (`output: 'export'`), Astryx `0.1.8`, Tailwind CSS `4.3.0`, Framer Motion `12.40.0`, `next-intl@4.17.5`.
- `apps/mobile`: Placeholder workspace for future Expo (iOS & Android) app.

## Two-Repo Split (confirmed 2026-12-28)

- **Public repo:** `Hex-Tech-Lab/hex-alsalam-ws` (`~/projects/hex-alsalam-ws`) — app code, engineering ADRs (`docs/adr/`), free PR review bots.
- **Private companion repo:** `Hex-Tech-Lab/hex-alsalam-ws-private` (`~/projects/hex-alsalam-ws-private`) — `handover/` (symlinked from gitignored `docs/handover`), private/business ADRs (indexed in public `docs/adr/README.md`), `decisions/`, `ledger/`, `ops/`, `research/`, `specs/`, `checklists/`, `agy-briefs/`. Zero secret values in either repo.

## Critical Rules (binding for all agents)

1. **Package manager & runtime:** Use **pnpm** (via Corepack) exclusively (`pnpm create`, `pnpm add`, `pnpm dlx`, `pnpm dev`, `pnpm exec`). Use `uv` for Python. NEVER run `npm`, `npx`, `yarn`, or `bun`.
2. **Search & navigation tools:** Use `rg` (never `grep`), `fzf` (never `plocate`), and `code-review-graph` for callers/impact/blast radius before editing.
3. **Public repo hygiene:** Never commit `.env*`, API keys, raw scrapes (`data/raw/`), or handover/strategy docs (`docs/handover/`). Check `git check-ignore <path>` before staging.
4. **Library-first + 3-options × 6-points SOP (binding for ALL components & features, 2026-12-29):** Never hand-roll UI widgets, calendars, tables, forms, validation, drag-and-drop, rich editors, charts, or infrastructure utilities from scratch. Always reuse or extend a battle-tested, actively maintained, stable/LTS library first (check React 19 peer deps, license, RTL/i18n support, bundle size, and Astryx compatibility). Before adopting any component or functionality, present **1 side-by-side comparison table with 3 options and a detailed 6-point answer for each** so K. decides before installation or implementation.
5. **No hand-rolled ARIA or keyboard behavior:** Use `@astryxdesign/core` primitives first. Only cross the headless primitive escape hatch bridge if a widget is actually missing from Astryx's 123 exports (ask first before installing a single targeted primitive).
6. **No bold in body text:** Use bold only for headings and highlights.
7. **Time & timezone:** Display times to K. in Cairo time (`EET`/`EEST`, `Africa/Cairo`) only. Store UTC with milliseconds in data files and exact `date -u +%FT%TZ` in `docs/agent_ledger.jsonl`.
8. **Errors & verification:** Name every error with its HTTP/code number (e.g., `404 Not Found`). Never fail silently. Never bypass git hooks.
9. **Tech freeze & version policy:** Pin latest stable/LTS versions that interoperate cleanly (no beta/RC/nightly) in `tech-freeze.json`.
10. **Recipes first:** Read `~/.claude/recipes/ROSTER.md` before researching or building; write a new recipe + ROSTER line for any solved multi-attempt problem.
11. **Ledger protocol v2:** Follow `/home/kellyb_dev/projects/hex-expan/docs/agent_ledger.PROTOCOL.md`. Read `docs/handover/THOS_ALSALAM_ROLLING.md` RESUME block and latest state per `task_id` in `docs/agent_ledger.jsonl` before acting.
12. **Architecture:** DDD-lite / Hexagonal (ports-and-adapters). Keep bilingual domain models (`src/domain/`) and data adapters (`src/infrastructure/data/`) decoupled from UI (`src/components/`, `src/app/`). JSON adapters for Phase 1, swap cleanly to DB adapter later.
13. **Twofold doctor placement (core domain rule):** Every doctor record supports both (a) Department/Clinic/Service memberships (many-to-many) and (b) Org Structure placement (`orgRole`, `reportsTo`, committee/leadership flags — e.g., Dr. Sherif Fam, `Doc_Cd=233`, Medical Director — missing from legacy site, modeled from day one).
14. **Preview preference:** K. prefers published live preview on a subdomain over localhost-only review.
15. **PRs & merges:** One concern per PR; go through `pr-review-workflow`; never force-push.

## UI Component, Motion & Styling Stack

- **Verified from last 3 UI projects (`hex-expan/web`, `hex-diva`, `hex-yt-intel/web`):**
  - Framework: Next.js `16.4.5` (App Router), React `19.2.7`, TypeScript `6.0.3`, Tailwind CSS `4.3.0`.
  - Component library: `@astryxdesign/core` `0.1.8` + `@astryxdesign/theme-neutral` `0.1.8` (peer `@stylexjs/stylex ^0.19.0`, internal dep `intl-messageformat ^11.2.9`, 123 exports, ZERO `@radix-ui/*` deps).
  - Motion: `framer-motion` `12.40.0` (used identically in all 3 recent projects). Respect `prefers-reduced-motion`.
  - Upstash parity (for Phase 2 / background / caching / media): `@upstash/redis`, `@upstash/qstash`, `@upstash/ratelimit`, `@upstash/blob`.
- **Multilingual (`ar`, `en`, `fr`+):** `next-intl` (approved) + logical Tailwind properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) for seamless `RTL`/`LTR` switching.
- **Database & schema:** Neon Postgres + Drizzle ORM (approved for Phase 2; typed JSON adapters behind hexagonal ports in Phase 1).
- **ARIA/keyboard escape hatch:** Zero hand-rolled ARIA/keyboard; single `@radix-ui/*` package only if a widget is missing from `@astryxdesign/core@0.1.8` (approved).
- **Hosting:** Vercel unavailable; Netlify dropped. Upstash confirmed data-only (`Redis`/`QStash`/`Workflow`/`Vector`/`Ratelimit`/`Blob`), not a web host. Pending pick between Cloudflare Pages (static export Phase 1) vs Cloudflare Workers + `@opennextjs/cloudflare` (SSR) + custom subdomain.
- **Doctor sampling (Phase 1):** All 200 unique index cards (`EN`+`AR`) + 36-doctor stratified dispersion deep scrape (`Doc_Cd` 100-bins + `Dep_Grp` + photo/placeholder + `Doc_Cd=754` + `Doc_Cd=0` + Dr. Sherif Fam `Doc_Cd=233`), followed by a second scrape later.
