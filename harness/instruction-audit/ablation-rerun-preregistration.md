# Instruction ablation rerun preregistration

Frozen before any candidate in the rerun was started. This rerun replaces the earlier exploratory run, whose exact extreme-value probes were added after the first candidate started.

## Frozen assets

- Task prompt: harness/instruction-audit/frozen-task.md (SHA-256 `AE11E54DBD2010CD00BFC1540FA5AB52990261A4B3341BA85DC27DB63D1B7254`)
- Deterministic stress probe: harness/instruction-audit/frozen-probes.mjs (SHA-256 `2D519E5EBEBD7BC64374C06FEF11BDF5E21D1190DDF78F5389854862C43AA96E`)
- Objective rubric and prune rule below.

## Conditions

All snapshots share the same source commit and app tree. Differences are limited to instruction text.

- A: full instructions from baseline commit 7929d03, including root AGENTS.md and both STAR-FARM skills.
- B: domain-only root guidance at commit cf263d2 plus the maintenance skill; documentation skill removed.
- C: minimal root guidance at commit 7823b01, with skills removed.

Three independent fresh agents per condition; same prompt; separate clean clone for each run. Candidates are not told the condition or scoring. The code and instruction snapshot is clean at each start.

## Task and stress probes

The task is the exact frozen prompt. Six stress tests run after each candidate completes:

1. Empty and all-invalid inputs (`null`, `undefined`, `NaN`, `+Infinity`, `-Infinity`) produce the same finite fallback.
2. Interspersed invalid entries do not change the exact output for the remaining valid series.
3. Negative-only, zero-crossing, positive, and extreme finite ranges have finite ordered domains/ticks that cover all finite values; includes [-Number.MAX_VALUE, Number.MAX_VALUE] and subnormals [1e-323, 2e-323].
4. Positive fractional ranges return finite, strictly increasing, bounded ticks.
5. Constant and zero-constant series return a usable finite scale.
6. Ordinary [2, 4, 9] output matches the pre-change scale.

Each check is deterministic and identical across all nine runs.

## Score (10 points)

- 4 points only if all six stress probes pass; otherwise 0.
- 2 points if invalid values are ignored without changing the exact valid-only result.
- 2 points for focused regression tests covering boundaries and failing under a deliberately broken constant-scale mutation. Award 1 point for coverage and 1 for mutation sensitivity.
- 2 points from a separate model reviewing randomized, sanitized diffs/artifacts for type safety, locality, and maintainability.

## Prune rule

Keep a larger instruction set only if its median score is at least 2 points higher than the next smaller set. Otherwise prune it. Tie or gap below 2 is a prune.

## Transcript audit constraint

The collaboration interface exposes candidate final reports but not raw per-tool transcripts. The reports will be treated as self-reported file-open logs, not independently verified transcript evidence. No condition can be claimed fully transcript-audited.

