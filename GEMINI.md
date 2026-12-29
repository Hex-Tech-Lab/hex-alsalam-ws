# GEMINI.md — hex-alsalam-ws

See `CLAUDE.md` and `AGENTS.md` for authoritative rules, architecture, tech freeze, and skills mandates.

## Core Directives

- **Recipes first:** Check `~/.claude/recipes/ROSTER.md` before researching or building; add a recipe for any solved multi-attempt problem.
- **Tooling:** `pnpm` only (never `npm`/`npx`/`yarn`/`bun`), `uv` for Python, `rg` (never `grep`), `fzf` (never `plocate`), `timeout 120s` on shell commands.
- **Ledger protocol v2:** Claim before work and log tick-level state changes in `docs/agent_ledger.jsonl` with exact `date -u +%FT%TZ`. Read `docs/handover/THOS_ALSALAM_ROLLING.md` RESUME block first.
- **Public repo hygiene:** Never commit `.env*`, raw private scrapes, or `docs/handover/`.
- **Time & formatting:** Cairo time (`EET`/`EEST`) in chat, UTC+ms in data. No bold in body text (headings/highlights only). Name errors with their HTTP/code number.
- **Library-first + 3-options × 6-points SOP (binding, 2026-12-29):** Never hand-roll components or functionality (always prefer/extend battle-tested libraries). Present 3 options side-by-side in 1 detailed 6-point table before picking or building any component/feature.

## Comms Protocol & Response Quality Gate

Strictly concise lines (no filler or preambles):
1. Status light + what changed:
   - 🟢 Green: verified working (explicitly name the command/test/check that proved it).
   - 🟡 Yellow: should work, untested/pending verification.
   - 🔴 Red: guessed, stuck, or broken.
2. Needed from K.: "None needed" if self-contained.
3. Recommendation: clear pick + `why:` and `why not:` lines.
4. Next steps: agent actions needed to finish.

## Timestamp & Deliverable Mandates

- **Interim updates:** `Finished: <HH:MM:SS TZ> | Duration: <time> | Sub-task: <name> | Status: <light>`.
- **Full task completions:** Structured table (Sub-task, Start Time, Finish Time, Duration, Estimated Time, Variance in figures and %, Status).
- **Reports/deliverables:** Save in `docs/for_sharing/` with `.md` + `.html` companion, and share absolute paths + `http://localhost:<port>/...` + `file://wsl.localhost/Ubuntu/...` + `\\wsl.localhost\Ubuntu\...`.
