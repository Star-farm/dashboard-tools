# Active task

## Dashboard test cleanup

Removed four suites for the retired comparison chart, condition tooltip, condition styles and seasonal CSV output. Removed two catalog checks from home.test.tsx. Updated abbreviation, legend and chart tooltip tests to use current Scenario 1 labels. Added Dashboard/tests/scenario1-comparison.test.ts for both weather conditions and all three province files. The app loads these files, not all-seasonal.json. The earlier benchmark applies only to the standalone generator. The glossary still contains 1Mha and mobile labels still use BAU.

Final verification passed with 83 Vitest cases in 16 files, 4 audit checks, 10 Playwright cases, format, lint, typecheck and build. No pending steps.

## Dashboard seasonal build performance

Goal: reduce elapsed time for generating all-seasonal.json while preserving exact output and passing Dashboard tests. Baseline b3826d4 needs an explicit scenarioTypes.ts import on Node 24. With that repair, 1,248 groups match the tracked file byte for byte. CPU sampling identified repeated CSV parsing and aggregation.

Completed. Dashboard/src/shared/seasonalData.ts now aggregates details and BAU in one pass per CSV. The build script uses merged mode. ESLint rejected the former extensionless import and accepted the corrected version. Removed duplicate topic-navigation tests after moving desktop and mobile checks into header-navigation. Removed obsolete fixed price assertions and updated glossary, language, navigation and province route checks. Original Vitest had 14 failures. Dashboard quality:check passed with 97 Vitest and 4 audit tests, lint, typecheck, format and build. All 10 Playwright cases passed.

Reproduce from Dashboard with node scripts/benchmark-seasonal.mjs b3826d4. Both rounds used one warmup each and seven alternating fresh Node v24.16.0 processes per side. Times include startup, real CSV reads, aggregation and JSON write. Every result matched the reference SHA-256 d730fb3d5504fb17f51a577a67f9a49d23b457d9a43249eb2c926e40d1fa0ad8. Separate CPU profiles in Dashboard/.cache/season-b3826d4 show aggregate, parseCsv and garbage collection dominate both versions.

| Round | Before ms | After ms | Median reduction |
| --- | --- | --- | --- |
| 1 | 1343, 1363, 1455, 1379, 1318, 1429, 1588 | 773, 790, 877, 814, 819, 908, 821 | 40.6% |
| 2 | 1326, 1379, 1373, 1337, 1341, 1340, 1345 | 788, 778, 821, 819, 771, 782, 772 | 41.7% |

No outstanding Dashboard checks. Browser rendering speed and the separate Web App were outside this measurement.

## Previous task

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
