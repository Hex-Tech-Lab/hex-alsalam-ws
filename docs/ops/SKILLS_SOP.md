# Skills SOP (hex-alsalam-ws — inherited verbatim from hex-expan)

Status: runbook. Canonical mandate is `AGENTS.md` ("Universal Skills Mandate") and `docs/templates/UNIVERSAL_DNA.md`. If this file and `AGENTS.md` disagree, `AGENTS.md` wins and this file must be corrected.

## 1. Where Skills & Recipes Live (Single Source of Truth)

- Global skills: `~/.claude/skills/` and `~/.gemini/antigravity-cli/skills/` (never duplicate into git).
- Global recipes roster: `~/.claude/recipes/ROSTER.md` (read first before researching or building; add a recipe + ROSTER line for every solved multi-attempt problem).
- Key inherited recipes for this repo:
  - `pr-gate-minimum-level-and-agy.md` — skill cascade at minimum level + AGY Hydrogen high-effort legwork
  - `class-sweep-before-gate.md` — sweep the entire defect class before the first fix
  - `arabic-social-packs-winter.md` — Arabic RTL layout lessons
  - `adversarial-audit-prompt.md` — red-team audit runner
  - `atomic-file-write.md` — safe script writes
  - `vercel-env-add-stdin.md` — secret handling without printing

## 2. Skill Cascade & Escalation/Reiteration Order (no waivers)

1. **Graph first:** Update the code graph (`build-graph`) and scope the change with `get_minimal_context_tool` and `get_impact_radius_tool` before any edit.
2. **Minimal set (7–10 most effective skills):** Run on current HEAD, fix findings, and reiterate until clean.
3. **Every HEAD change:** Re-run the minimal set on the new HEAD. Quarantine old records (`skill-gates-quarantine-<date>/`); never reuse stale SHA evidence.
4. **Required set (10–15, read from `~/.claude/hooks/skill-gates.sh`, not memory):**
   Simulate PR create (prints list, creates nothing):
   ```bash
   printf '%s' '{"tool_input":{"command":"gh pr create --base main"},"cwd":"<repo>"}' | bash ~/.claude/hooks/skill-gates.sh
   ```
   Run only skills not yet clean at this HEAD, fix, reiterate.
5. **Full set:** Run all remaining skills applicable to touched paths (for UI: `impeccable`, `ui-ux-pro-max`, `web-design-guidelines`, `vercel-react-best-practices`, `motion-foundations`, `motion-patterns`, `accessibility-review`).
6. **Close:** Finish with `code-reviewer`, then built-in code review.

## 3. Gate Record Format

- Path: `$(git rev-parse --git-dir)/skill-gates/<skill>-<first 8 of HEAD>.md`
- Header:
  - Line 1: `=== SKILL GATE EVIDENCE: <skill> ===`
  - Line 2: `Commit: <full 40-char git rev-parse HEAD>`
  - Line 3: `Verdict: PASS` (or `N/A`, `FAIL`, `PARTIAL`)
- Body: actual commands, exit codes, and output. Never copy from an older SHA.

## 4. Reporting Contract

- Every turn names the skills/tools used.
- Every completed task ends with `### Skills Run + Findings`: skill, HEAD, result, and open findings.
- Include Universal DNA premise gate (`CONFIRMED` / `DRIFTED` / `ABSENT`) whenever verifying existing artifacts or claims.

## 5. Who Runs What

- AGY (Gemini Helium / Hydrogen, high effort) executes builds, UI/RTL QA, mechanical passes, and skill audits.
- Claude keeps orchestration, architecture, verification, and final audit when running multi-agent sessions.
- A lane's report is data, not proof, until verified against live output.

## 6. Concurrency Cap

See `docs/ops/AGENT_CONCURRENCY.json` (machine: 5 cores / 5 GB RAM; default comfortable cap 3–4 concurrent agents/subagents).

## 7. Keep Current

Update this file in the same change that alters the skill order, gate, or roster. Log in `docs/agent_ledger.jsonl`.
