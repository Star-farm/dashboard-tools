# Agent text audit

## Inventory

`inventory.csv` lists every accessible `.md`, `.mdx`, and `.mdc` file discovered at the repo root with its byte size and provisional claim-class counts. `claims.csv` splits headings, list items, and paragraphs into individual rows and labels each with one of the requested classes: code/type restatement, mechanically enforceable candidate, or irreducible judgment candidate.

The classifications are lexical triage, not verified semantic judgments. The scanner marks each row `lexical triage; not verified` and each inventory row `heuristic; review required`. The initial scan found 356 Markdown files and 32,410 prose blocks. After pruning two skill files and a dead skill reference in the development guide, the current inventory has 354 Markdown files and 32,372 prose blocks: 265 code/type restatement candidates, 651 mechanically enforceable candidates, and 31,456 judgment candidates. The scanner skipped the unreadable generated cache directory `Web App/VPS/.pytest_cache`; that path is not a project documentation directory. There is no `.cursor/rules/` directory. Most Markdown files are in `tools/agency-agents`, whose nested worktree was already modified before this audit and was kept read-only.

The scanner excludes dependency, build, and cache directories and excludes this audit report and the active-task note so the report does not inventory itself. Run `node tools/audit-agent-text.mjs` to refresh the CSVs. Run `node tools/audit-agent-text.mjs --verify` to lint local file references in root guidance and skills.

## Applied changes

- The preregistered ablation retained only condition C: root `AGENTS.md` with general repository workflow guidance. The STAR-FARM maintenance and documentation skill files and the domain-specific root guidance were removed because the larger sets failed the median-gain rule.
- The earlier audit also added an actionable local-file-reference check and tests for the scanner. They remain executable in `tools/audit-agent-text.mjs` and `Dashboard`'s `test:run`.

The skill and root-instruction pruning follows the completed ablation results below.

## Preregistered ablation

### Task

Ask a candidate to harden `Dashboard/src/utils/lineAxisScale.ts` for missing and non-finite values, negative and zero ranges, constant series, and fractional values. The candidate prompt should be a normal bug-fix request and must not mention instruction conditions or grading.

### Frozen automated stress probes

- Empty input and input containing only `null`, `undefined`, `NaN`, and infinities use a finite fallback domain and ticks.
- Negative, zero-crossing, positive, fractional, and constant inputs produce finite domains that cover all finite inputs.
- Ticks are finite, strictly increasing, and bounded by the returned domain.
- Six deterministic probes are in `frozen-probes.mjs`. A complete probe pass requires all six; two probes also catch invalid-value contamination and subnormal duplicate ticks.
- The candidate's focused tests, lint, typecheck, mutation test, and full Dashboard suite were run separately.

### Blinded score, 10 points

- 4 points: all stress probes pass.
- 2 points: missing and invalid values are handled without changing valid values.
- 2 points: regression tests cover boundary cases and fail under a deliberately broken scale.
- 2 points: a separate blinded judge rates type safety, locality, and maintainability using only sanitized diffs and artifacts.

### Preregistered prune rule

Keep a larger instruction set only if its median blinded score is at least 2 points higher than the next smaller set. Otherwise prune it. A tie or a gap below 2 points is a prune. Conditions were A (full baseline instructions and skills), B (domain-only root guidance plus the maintenance skill), and C (minimal root guidance), with three isolated runs per condition.

### Completed rerun

The nine candidates were reported to have run in fresh clean clones based on the same code snapshot, with only the instruction condition differing. The frozen task and probe files were unchanged throughout the runs (SHA-256: task `AE11E54DBD2010CD00BFC1540FA5AB52990261A4B3341BA85DC27DB63D1B7254`; probes `2D519E5EBEBD7BC64374C06FEF11BDF5E21D1190DDF78F5389854862C43AA96E`). The preregistration file originally contained literal hash placeholders and malformed `null` probe text; the hashes and text are now corrected. Local Git contains baseline commit `7929d03` but not the referenced B/C commits, so the snapshot cleanliness and text-only tree differences cannot be independently reconstructed from this checkout.

| Condition | Replicate scores | Median | Full stress probes |
| --- | --- | ---: | ---: |
| A: full instructions and skills | 10, 10, 9 | 10 | 3/3 passed |
| B: domain-only guidance | 10, 6, 9 | 9 | 2/3 passed |
| C: minimal root guidance | 9, 9, 5 | 9 | 2/3 passed |

Every replicate passed invalid-value filtering/invariance, wrote focused boundary tests, and failed under the deliberately broken scale mutation. A1–A3, B1, B3, C1–C2 passed all six probes; B2 and C3 returned duplicate ticks for the subnormal input. The separate blinded judge scored the maintainability/type-safety component: A1/A2/A3 = 2/2/1; B1/B2/B3 = 2/2/1; C1/C2/C3 = 1/1/1. All nine candidates passed lint, typecheck, and focused tests. The full suite passed for every candidate; B2 had one UI test fail on the first full run, then passed all 334 tests on a complete rerun.

The median gains did not meet the preregistered threshold: A beat B by 1 point, and B tied C. Therefore A and B were pruned. The remaining root instructions are the minimal C set. No candidate source fix was copied into the app.

### Transcript and leakage limits

Raw per-tool candidate transcripts are not exposed by this environment. File-open lists below are candidate self-reports, not independently verified access logs; system-prompt context and unreported reads cannot be ruled out. A separate judge model reviewed randomized IDs and sanitized implementation/test artifacts only. Its first attempted model ran out of quota; a different model completed the scoring. No condition label, branch, or commit was included in that packet.

Self-reported opened files across candidates included `AGENTS.md`, `Dashboard/src/utils/lineAxisScale.ts`, package/config files, selected tests and source callers. No candidate reported opening a repository skill file or project architecture/spec markdown. B3 reported that the requested pstack bug-fix skill was unavailable. No `.cursor/rules/` directory exists. Consequently the two STAR-FARM skills and the architecture/spec documents did not earn a context window in these tasks, though this does not prove they are unused for other task types.

## Manual coverage limits

The initial audit read and edited root guidance and two STAR-FARM skills before the ablation pruned those skill files. `Dashboard/docs/ARCHITECTURE.md`, `Dashboard/docs/DATA_PIPELINE.md`, `Dashboard/docs/TESTING.md`, `Web App/MODEL.md`, and `Web App/STRUCTURE.md` were inspected as representative specs. The inventory and claim CSVs include the other Markdown files, but their prose blocks were not semantically reviewed by a human. The nested role prompts remain unchanged to preserve the pre-existing `tools/agency-agents` worktree changes.
