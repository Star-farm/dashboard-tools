# Repository guidance

- Keep changes scoped to the request and preserve unrelated working-tree changes.
- Verify the result with relevant checks and report what you ran.
- Do not commit, push, or deploy unless explicitly requested.

## pstack routing

- Treat playbooks and skills as different things. A playbook defines the workflow. A skill provides a focused method or explanation used within that workflow.
- For read-only codebase questions, use the `investigation` playbook at `skills/poteto-mode/playbooks/investigation.md`. Do not look for `skills/investigation/SKILL.md`.
- After reading the playbook, load the relevant skills it names. For questions about how something works, use the `how` skill. For questions about why it was designed a certain way, also use `why`.
- When a task table names a playbook, say “playbook” and locate it under `skills/poteto-mode/playbooks/`. When it names a skill, locate its `SKILL.md` under `skills/<skill-name>/`.
