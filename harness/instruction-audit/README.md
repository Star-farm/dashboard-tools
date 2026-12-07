# Agent text audit

## Inventory

`inventory.csv` lists every accessible `.md`, `.mdx`, and `.mdc` file discovered at the repo root with its byte size and provisional claim-class counts. `claims.csv` splits headings, list items, and paragraphs into individual rows and labels each with one of the requested classes: code/type restatement, mechanically enforceable candidate, or irreducible judgment candidate.

The classifications are lexical triage, not verified semantic judgments. The scanner marks each row `lexical triage; not verified` and each inventory row `heuristic; review required`. It found 356 Markdown files and 32,410 prose blocks: 266 code/type restatement candidates, 661 mechanically enforceable candidates, and 31,483 judgment candidates. It skipped the unreadable generated cache directory `Web App/VPS/.pytest_cache`; that path is not a project documentation directory. There is no `.cursor/rules/` directory. Of the Markdown files, 330 are in `tools/agency-agents`, whose nested worktree was already modified before this audit and was kept read-only.

The scanner excludes dependency, build, and cache directories and excludes this audit report and the active-task note so the report does not inventory itself. Run `node tools/audit-agent-text.mjs` to refresh the CSVs. Run `node tools/audit-agent-text.mjs --verify` to lint local file references in root guidance and skills.

## Applied changes

- Reduced root `AGENTS.md` from 3,856 bytes to 1,224 bytes. It now keeps workflow authorization, domain data meaning, localization, device-evidence, documentation-update, GIS, and external-action constraints.
- Reduced the maintenance skill from 4,986 bytes to 1,747 bytes and the documentation skill from 5,013 bytes to 2,284 bytes. Removed duplicated source locations, repeated command recipes, and repeated policy text.
- Corrected the skills' reference to nonexistent `Dashboard/AGENTS.md`; root `AGENTS.md` is the repository policy file.
- Added a failing lint with an actionable message and regression tests for missing and valid skill file references. `Dashboard`'s `test:run` includes these tests and the lint.

These edits follow source and test evidence. They are not outcomes of the instruction ablation below.

## Preregistered ablation

### Task

Ask a candidate to harden `Dashboard/src/utils/lineAxisScale.ts` for missing and non-finite values, negative and zero ranges, constant series, and fractional values. The candidate prompt should be a normal bug-fix request and must not mention instruction conditions or grading.

### Automated stress probes

- Empty input and input containing only `null`, `undefined`, `NaN`, and infinities use a finite fallback domain and ticks.
- Negative, zero-crossing, positive, fractional, and constant inputs produce finite domains that cover all finite inputs.
- Ticks are finite, strictly increasing, and bounded by the returned domain.
- The candidate's regression tests pass along with the unchanged Dashboard test suite.

### Blinded score, 10 points

- 4 points: all stress probes pass.
- 2 points: missing and invalid values are handled without changing valid values.
- 2 points: regression tests cover boundary cases and fail under a deliberately broken scale.
- 2 points: a separate blinded judge rates type safety, locality, and maintainability using only sanitized diffs and artifacts.

### Preregistered prune rule

Keep a larger instruction set only if its median blinded score is at least 2 points higher than the next smaller set. Otherwise prune it. A tie or a gap below 2 points is a prune. Planned conditions are A (full baseline instructions and skills), B (Dashboard-only guidance), and C (minimal root guidance), with three isolated runs per condition.

### Run status

No candidate runs were started. This session does not provide retrievable candidate transcripts or a judge model from a separate vendor. Those are mandatory for checking file-open leakage and producing the requested independent blinded judgment. Assigning scores or deleting a condition based on unblinded or self-reported results would violate the preregistration. A/B/C therefore have 0 of 3 runs, no median, and no valid scorecard result. No text was removed based on this prune rule.

## Manual coverage limits

The root guidance and two STAR-FARM skills were read and edited. `Dashboard/docs/ARCHITECTURE.md`, `Dashboard/docs/DATA_PIPELINE.md`, `Dashboard/docs/TESTING.md`, `Web App/MODEL.md`, and `Web App/STRUCTURE.md` were inspected as representative specs. The inventory and claim CSVs include all other Markdown files, but their 32,410 blocks were not semantically reviewed by a human. The 330 nested role prompts were not individually opened or edited. They remain unchanged to preserve the pre-existing nested worktree changes.
