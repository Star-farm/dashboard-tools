---
name: star-farm-maintenance
description: Maintain the STAR-FARM Dashboard's React application, prepared data, and maps while preserving scientific and geographic meaning.
---

# STAR-FARM maintenance

Use this skill for source or data changes under `Dashboard/`. Read the repository `AGENTS.md`, check the current working tree, and inspect the source and relevant guide before editing. The separate `Web App/` and `Data Studio guide/` projects are outside Dashboard scope.

Keep feature logic inside its feature unless multiple consumers need it. Treat source data and checked-in generated data as separate layers. Before changing calculations or map inputs, trace the source rows and preserve units, missing-versus-zero meaning, scenario definitions, weights, and geographic alignment. GIS intersections require the documented external inputs and GIS workflow.

For visible behavior, use the existing Vietnamese and English dictionaries and preserve source IDs and codes. For map or chart changes, consider keyboard access, selection, filters, legends, units, and missing values. Use browser evidence for emulated layouts; claim physical-device behavior only with device evidence.

Update the relevant guide when code changes alter a data contract, architecture boundary, user behavior, or developer workflow. Keep license notices and required tooling directives. Do not push, merge, or deploy unless requested.

For focused documentation work, use `star-farm-documentation` in `SYNC` mode. Use `VERIFY` for a documentation-only check; use `FULL` for a requested complete guide audit.

Use shared `ChartInfo` for Recharts tooltip rows and pass formatting and units separately. See `Dashboard/docs/DEVELOPMENT.md` for tooltip conventions.
