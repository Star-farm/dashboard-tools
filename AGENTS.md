# Repository guidance

## First step for Dashboard work

Before investigating or editing anything in `Dashboard/`, open [the Dashboard impact graph](Dashboard/docs/IMPACT.md). Locate the affected page, file, or data source. Follow the arrows to direct and indirect consumers.

Once you identify a source file, run `npm --prefix Dashboard run impact -- <path-relative-to-Dashboard>` from the repository root before editing. Check runtime links in the graph and confirm consumers in the current code. State which screens and shared behavior could change. Update the graph in the same change if connections change.

## General rules

- Always leave visible space between the last content and the site footer on every Dashboard page and tab. Check direct links on desktop and mobile. Scenario comparison pages use `economic-comparison-page` on the page root for 64px of space at widths of 768px and above and 40px below 768px.
- Keep changes scoped to the request and preserve unrelated working-tree changes.
- Verify the result with relevant checks and report what you ran.
- Do not commit, push, or deploy unless explicitly requested.

## pstack routing

- Keep the two pstack artifact types distinct. A playbook defines the workflow for a task. A skill gives a focused method, principle, or reference used while doing that task.
- Always search the pstack playbooks first when routing a task. Do not search for or select a skill before checking whether a matching playbook exists.
- Treat the task table as a router, not as a substitute for reading the selected instructions. First check the playbooks for a workflow that fits the task. If one fits, read and follow it, then read the skills it names or that directly apply. If no playbook fits, search the skills and use the best matching skill. For a multi-step task, check `poteto-mode` and follow the playbook it selects. For a narrow task, use a skill directly only after confirming that no playbook fits. If the task table names a playbook, read it even when a related skill also appears in the table.
- For questions about how something works, use the `how` skill only after the playbook check. For questions about why it was designed a certain way, also use `why` after the playbook check.
- Find pstack files in the installed pstack plugin, not by assuming the repository has a top-level `skills/` directory. In the plugin root, playbooks live at `skills/poteto-mode/playbooks/<playbook-name>.md`. Skills live at `skills/<skill-name>/SKILL.md`. For example, `investigation` is `skills/poteto-mode/playbooks/investigation.md`, while `how` is `skills/how/SKILL.md`.
- Use the installed pstack plugin location exposed by Codex to identify the plugin root. Search `skills/poteto-mode/playbooks/` first. Only after finding no matching playbook, search `skills/` for a matching skill. If a named file is not at its expected path, search the installed pstack plugin for the exact filename with `rg --files`; do not guess a different path or turn a playbook name into a skill path. If pstack or the requested file is unavailable, say so briefly and continue with the closest available instructions.

## Bug-fixing workflow

For every bug fix, follow these steps in order:

1. **Reproduce the bug**
   - Reproduce the issue before modifying any code.
   - Capture the expected behavior, actual behavior, and reproduction steps.
   - Create a failing regression test whenever possible.

2. **Identify the root cause**
   - Trace the issue to its underlying cause.
   - Support the diagnosis with concrete evidence from code, tests, or logs.
   - Do not fix symptoms or rely on unverified assumptions.

3. **Fix the root cause**
   - Implement the smallest correct and maintainable solution.
   - Avoid temporary workarounds and unrelated changes.

4. **Prove the fix works**
   - Rerun the original reproduction steps.
   - Demonstrate that the previously failing regression test now passes.
   - Run relevant tests, lint checks, and builds to detect regressions.
   - Do not claim the bug is fixed without verification evidence.

5. **Prevent recurrence**
   - Create or extend a lint rule targeting the underlying bug pattern
     whenever it can be detected statically.
   - Verify that the rule rejects the incorrect pattern and accepts
     valid implementations.
   - Integrate the rule into the existing verification pipeline.
   - If static detection is not feasible, enforce prevention through
     regression tests, architectural checks, type constraints, or
     runtime validation.
   - Explain why the chosen prevention mechanism is appropriate.

6. **Report the outcome**
   - Bug reproduction.
   - Root cause and supporting evidence.
   - Implemented fix.
   - Verification results.
   - Recurrence prevention mechanism.

Do not skip any step unless it is technically infeasible.
Explicitly explain any skipped step and its limitations.
