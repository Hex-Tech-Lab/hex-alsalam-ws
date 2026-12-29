# AGENTS.md — hex-alsalam-ws

Modern bilingual (`EN`/`AR` RTL) replica and upgrade of Al Salam Hospital — Mohandessin (`https://www.alsalamhospital.org/Index?Lang=en`).

## House Conventions Inherited from hex-expan

- **Package manager:** `pnpm` only (via Corepack). `npm`, `npx`, `yarn`, `bun` are forbidden.
- **Python tooling:** `uv` only for Python scripts/envs.
- **Search:** `rg` (never `grep`), `fzf` (never `plocate`), `code-review-graph` before edits.
- **GitHub visibility:** Public repo (for free PR review bots). Confirm owner: `Hex-Tech-Lab` org (per `hex-expan` convention) vs personal `TechHypeXP`.
- **Ledger protocol v2:** Append-only `docs/agent_ledger.jsonl` using exact `date -u +%FT%TZ` timestamps (protocol: `/home/kellyb_dev/projects/hex-expan/docs/agent_ledger.PROTOCOL.md`). Claim before work; update on state change.
- **Session resume:** Read `docs/handover/THOS_ALSALAM_ROLLING.md` RESUME block (gitignored local file) and latest `task_id` state in `docs/agent_ledger.jsonl`.
- **Recipes first:** Check `~/.claude/recipes/ROSTER.md` before building or researching (notably `pr-gate-minimum-level-and-agy.md`, `class-sweep-before-gate.md`, `arabic-social-packs-winter.md`, `adversarial-audit-prompt.md`, `atomic-file-write.md`, `vercel-env-add-stdin.md`).
- **Universal DNA & Skills Cascade SOP (inherited from `hex-expan`, no waivers):**
  - Canonical DNA: `docs/templates/UNIVERSAL_DNA.md` (zero-trust posture, 4 tenets, premise gate `CONFIRMED`/`DRIFTED`/`ABSENT`).
  - Full Skill Cascade & Escalation/Reiteration SOP: `docs/ops/SKILLS_SOP.md` (`graph first -> minimal 7-10 -> HEAD change reruns minimal -> required 10-15 from ~/.claude/hooks/skill-gates.sh -> full set -> code-reviewer -> code-review`).
  - Concurrency cap: `docs/ops/AGENT_CONCURRENCY.json`.
- **Tech freeze:** `tech-freeze.json` pins exact stable versions. No beta/RC/nightly releases.
- **Library-first + 3-options × 6-points SOP (binding, 2026-12-29):** Never hand-roll components or utilities (calendars, tables, forms, validation, editors, charts, ARIA/keyboard). Always evaluate proven OSS libraries and present 3 options side-by-side in 1 detailed 6-point comparison table before building any component or feature.

## Agent Roles

- **AGY (Antigravity — Gemini Helium/Flash/Pro):** Primary builder for UI/presentation, bilingual RTL layouts, Playwright extraction, visual QA, and architecture.
- **OC (OpenCode):** Optional mechanical extraction/scripting support when delegated.
- **CC / CCT (Claude):** Orchestrator, final auditor, verifier when running multi-agent sessions.

## Verified Live Source Snapshot (2026-12-28 Cairo)

Target: `https://www.alsalamhospital.org` (`robots.txt` empty, `/sitemap.xml` returns `404 Not Found`, `/sitemap_index.xml` returns `404 Not Found`, `/Reservation?Lang=en` returns `404 Not Found`).

- Top-level routes (`HTTP 200 OK`): `/Index?Lang=en`, `/About?Lang=en`, `/Departs?Lang=en&Dep_Type=C` (Clinics), `/Departs?Lang=en&Dep_Type=S` (Services), `/Depart_One?Lang=en&Dep_Cd=*`, `/Doctors?Lang=en`, `/Doctor_One?Lang=en&Doc_Cd=*`, `/Contracts?Lang=en`, `/Offers`, `/Faqs`, `/Careers?Lang=en`, `/Contact?Lang=en`.
- Clinics (`Dep_Type=C`): 41 unique `Dep_Cd` IDs.
- Services (`Dep_Type=S`): 10 unique `Dep_Cd` IDs.
- Doctors (`Doctors?Lang=en` and `Doctors?Lang=ar`): 204 cards, 200 unique `Doc_Cd` IDs (`0` to `798`, 4 duplicate card IDs: `0`, `235`, `716`, `731`). EN/AR parity: 0 diff. 141 real photos, 63 empty placeholders (`Doc_Empty1.webp`). `Dep_Grp` counts: `0` -> 200, `1` -> 67, `2` -> 85, `3` -> 15.
- `Doc_Cd` distribution by 100-bin: `0-99`: 10, `100-199`: 17, `200-299`: 23, `300-399`: 20, `400-499`: 11, `500-599`: 37, `600-699`: 25, `700-799`: 57.
- Insurance Contractors (`/Contracts?Lang=en`): 78 contractors (`h3`-`h5` headings + 78 `/Pict/Cont/*.webp` logos).
- Note on `Doc_Cd` as chronology proxy: `Doctor_One?Lang=en&Doc_Cd=754` carries no join date in HTML (only copyright `2026`); monotonic `Doc_Cd` IDs are the strongest available proxy for older/middle/newer onboarding order.

## Phase Plan

- **Phase 0 (complete on sign-off):** Governance absorbed, site structure mapped, open decisions confirmed.
- **Phase 1 (updated replica):** Extract full EN/AR structured data (all 41 clinics, 10 services, 78 contractors, stratified doctor sample + `Doc_Cd=754` — or all 200 index cards + deep profiles for the stratified sample) -> `DESIGN.md` + `src/domain/` + `src/infrastructure/data/` -> Next.js App Router + Meta Astryx + Tailwind v4 + Framer Motion -> global `impeccable` (`/critique` -> `/animate` -> `/polish`) -> Playwright desktop/mobile EN/AR checks -> Vercel preview.
- **Phase 2 (super features):** Live slot booking backend, instant multi-facet search/filters, insurance lookup, clinician/admin tools.

## Gate Order (once scaffolded)

`pnpm lint` -> `pnpm exec tsc --noEmit` -> `pnpm build` -> unit/component tests -> Playwright visual/RTL check -> `impeccable` review -> PR via `pr-review-workflow`.

## Deliverable & Sharing Rules

- User-facing reports/previews: save in `docs/for_sharing/` with an `.html` companion alongside every `.md` report.
- Share exact absolute paths + live `http://localhost:<port>/...` URL + permanent Windows WSL URL (`file://wsl.localhost/Ubuntu/home/kellyb_dev/projects/hex-alsalam-ws/...`) and UNC path (`\\wsl.localhost\Ubuntu\home\kellyb_dev\projects\hex-alsalam-ws\...`).
