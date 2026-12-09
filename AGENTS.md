# Repository guidance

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
