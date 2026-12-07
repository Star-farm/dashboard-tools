# Workspace guidance

## Workflow

- For Codex work, use the relevant pstack skill. For multi-step work, start with `poteto-mode`; restate the goal and wait for the user's confirmation before beginning.
- Check `git status` before editing and preserve unrelated changes.

## Domain judgment

- Before changing Dashboard calculations or map data, read `Dashboard/docs/DATA_PIPELINE.md` and trace the checked-in sources. Preserve units, null-versus-zero meaning, scenario definitions, area shares, and geographic alignment.
- Keep Vietnamese and English UI copy in the existing dictionaries. Preserve source IDs and codes, and translate labels only at display time.
- For map or responsive UI changes, preserve keyboard and pointer behavior. Browser emulation does not establish physical-device behavior; report device claims only with device evidence.
- Update the relevant guide when a change alters a data contract, architecture boundary, or developer workflow.
- Keep GIS intersection generation separate from routine development; it requires the documented external inputs and GIS environment.

## External actions

- Do not push, merge, deploy, or send external messages unless the user explicitly requests that action.
