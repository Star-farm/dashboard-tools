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
- The task and probes were frozen before the valid rerun. Three fresh candidates ran in each of A/B/C. The preregistration file had literal hash placeholders; actual task/probe hashes are recorded in the audit report.

## Completed evidence

- Initial status showed a modified `tools/agency-agents` submodule; its nested worktree contains many modified files.
- The initial scan found 356 Markdown files; the post-prune inventory has 354. No `.cursor/rules/` directory exists.
- `Dashboard/AGENTS.md`, referenced by both STAR-FARM skills, does not exist.
- `Dashboard/package.json` exposes lint, typecheck, test, build, and quality-check commands; `Dashboard/eslint.config.js` already contains project-specific structural checks.
- Raw candidate transcripts are unavailable; file access was checked through self-reported read lists only. A separate blinded model reviewed sanitized artifacts after the first judge model hit its quota limit.
- Added `tools/audit-agent-text.mjs`; after pruning and removing a dead skill reference from `Dashboard/docs/DEVELOPMENT.md`, it generated a CSV inventory of 354 Markdown files and 32,372 provisionally classified text blocks. The scanner notes the inaccessible generated `Web App/VPS/.pytest_cache` directory.
- The ablation medians were A=10, B=9, C=9. Both larger instruction sets failed the preregistered 2-point gain rule, so the two STAR-FARM skill files and domain-specific root prose were removed. The remaining root guidance is the minimal C version.
- The preregistration task/probe hashes were filled in from the frozen files, and the malformed `null` probe text was repaired. Local Git contains baseline commit `7929d03`, but not the referenced B/C commit IDs, so the treatment snapshots and text-only tree differences cannot be independently reconstructed here.
- Refreshed the current inventory: 354 Markdown files, 4,672,826 combined bytes, and 32,372 prose blocks. The 32,372 class labels remain lexical triage rather than semantic review.
- Current verification: `Dashboard`: `npm run test:run` passed 328 Vitest tests, 2 scanner tests, and instruction-reference lint.
- Added local instruction-reference lint and scanner regression tests; integrated them into `Dashboard` `test:run` and documented the change.
- All nine candidates passed focused tests, lint, and typecheck. Full suites passed: A1/A2/A3=333 each, B1=333, B2=334 on rerun after one transient UI test failure, B3=332, C1/C2/C3=334 each.
- Automated frozen probes passed 3/3 in A, 2/3 in B, and 2/3 in C. B2 and C3 produced duplicate ticks on subnormal values. All nine added tests failed under the deliberately broken mutation.

## Current state

The audit, enforcement, and 3x3 ablation are complete for the planned slice. Pruning kept only the minimal root instructions. Candidate source changes stayed in temporary experimental clones and were not copied into the app. Raw transcripts remain unavailable, so the read/open audit is self-reported rather than independently verified.

## Changed files

- `AGENTS.md`
- `Dashboard/docs/DEVELOPMENT.md`
- `.agents/skills/star-farm-maintenance/SKILL.md` (deleted by the preregistered prune rule)
- `.agents/skills/star-farm-documentation/SKILL.md` (deleted by the preregistered prune rule)
- `Dashboard/package.json`
- `Dashboard/docs/TESTING.md`
- `tools/audit-agent-text.mjs`
- `tools/audit-agent-text.test.mjs`
- `harness/instruction-audit/ablation-rerun-preregistration.md`
- `harness/instruction-audit/frozen-task.md`
- `harness/instruction-audit/frozen-probes.mjs`
- `harness/instruction-audit/README.md`
- `harness/instruction-audit/inventory.csv`
- `harness/instruction-audit/claims.csv`
- `harness/context/active-task.md`

## Next actions

- Preserve the current `tools/agency-agents` nested worktree changes; do not reset or rewrite that submodule.
