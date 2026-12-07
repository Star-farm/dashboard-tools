# Active task

## Goal

Audit agent-facing repository text, replace code-verifiable instructions with executable checks where practical, and measure which instruction sets improve real task output.

## Success criteria

- Inventory Markdown instruction, skill, architecture, and specification files with byte sizes and claim-level triage labels.
- Remove clearly stale or code-restating prose and add executable enforcement where an existing check does not cover it.
- Run a preregistered blinded comparison of full, domain-only, and minimal instructions with three independent runs per condition, transcript adherence checks, objective probes, and an independent blinded judge.

## Decisions and preregistration

- Keep the repository's current nested `tools/agency-agents` submodule content read-only because it was already dirty before work began; do not overwrite those changes.
- Ablation prune rule: retain a larger instruction set only if its median blinded score exceeds the next smaller set by at least 2 points on a 10-point scale. Otherwise remove the larger set. A tie or gap below 2 is a prune.
- Planned task: harden `lineAxisScale` for finite, missing, non-finite, negative, zero, constant, and fractional series; score exact probe behavior, type safety, and focused change scope.
- Candidate and judge prompts, variants, and deterministic probes must be frozen before any candidate run. No candidate run has started.

## Completed evidence

- Initial status showed a modified `tools/agency-agents` submodule; its nested worktree contains many modified files.
- There are 356 Markdown files in the repository scan, including that submodule. No `.cursor/rules/` directory exists.
- `Dashboard/AGENTS.md`, referenced by both STAR-FARM skills, does not exist.
- `Dashboard/package.json` exposes lint, typecheck, test, build, and quality-check commands; `Dashboard/eslint.config.js` already contains project-specific structural checks.
- The current session exposes no candidate transcript retrieval tool and no separate-vendor judge model. Therefore the requested blinded eval is not yet auditable in this environment.
- Added `tools/audit-agent-text.mjs`, a generated CSV inventory of 356 Markdown files and a 32,410-block provisional claim triage; the scanner notes the inaccessible generated `Web App/VPS/.pytest_cache` directory.
- Reduced root instructions from 3,856 to 1,224 bytes and reduced the two STAR-FARM skills from 9,999 combined bytes to 4,031 bytes; corrected the nonexistent `Dashboard/AGENTS.md` reference.
- Added local instruction-reference lint and two regression tests; integrated them into `Dashboard` `test:run` and documented the change.
- `npm run test:run` passed: 42 Vitest files, 328 Dashboard tests, 2 instruction-reference tests, and the local-reference lint.

## Current state

Code/doc changes are complete for the auditable slice. The 3x3 ablation is not run because this session cannot retrieve candidate transcripts or supply an independent separate-vendor judge; no scores are claimed.

## Changed files

- `AGENTS.md`
- `.agents/skills/star-farm-maintenance/SKILL.md`
- `.agents/skills/star-farm-documentation/SKILL.md`
- `Dashboard/package.json`
- `Dashboard/docs/TESTING.md`
- `tools/audit-agent-text.mjs`
- `tools/audit-agent-text.test.mjs`
- `harness/instruction-audit/README.md`
- `harness/instruction-audit/inventory.csv`
- `harness/instruction-audit/claims.csv`
- `harness/context/active-task.md`

## Next actions

1. Resume the ablation only in an environment that exposes per-candidate transcripts and a separate-vendor judge.
2. Preserve the current `tools/agency-agents` nested worktree changes; do not reset or rewrite that submodule as part of this task.
