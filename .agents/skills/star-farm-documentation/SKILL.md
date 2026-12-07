---
name: star-farm-documentation
description: Audit, write, synchronize, or verify STAR-FARM Dashboard developer documentation against source, tests, data contracts, and project guidance.
---

# STAR-FARM documentation

Use for documentation rooted at `Dashboard/`. The adjacent `Web App/` and `Data Studio guide/` are separate projects. Read the repository `AGENTS.md`, inspect current sources, and treat code and generated-data contracts as authoritative.

## Modes

- **FULL** — compare the existing guides with source, scripts, tests, dependencies, assets, and project guidance; update existing documents first.
- **SYNC** — update only guides affected by a meaningful code, route, data, architecture, or workflow change.
- **ONBOARDING** — explain verified setup, boundaries, learning path, and troubleshooting for new developers.
- **ARCHITECTURE** — describe actual module responsibilities, runtime boundaries, state, data loading, and verified diagrams.
- **CODE-WALKTHROUGH** — trace real entry points, types, transformations, state, rendering, and interactions.
- **DATA** — document source inputs, generators, outputs, validation, domain meaning, and safe regeneration.
- **VERIFY** — check claims, commands, paths, local links, and Mermaid syntax; avoid unrelated edits.

Infer the narrowest mode that fulfills the request. A complete documentation audit uses `FULL`.

## Rules

- Keep Dashboard guides under `Dashboard/docs/` and link useful guides from `Dashboard/README.md`.
- Confirm functions, types, routes, paths, metrics, data contracts, and dependencies in source before documenting them.
- Routine development uses checked-in generated data. Do not regenerate it to validate prose.
- Preserve source IDs, scenario codes, units, missing values, geographic alignment, and scientific meaning. Describe localization as display-time translation where applicable.
- Do not claim tests, browser behavior, or device results unless verified.
- For documentation-only work, do not modify application code, data, CI, or deployment state. Do not push or merge.
- Prefer relative Markdown links. Verify Mermaid relationships and syntax.

For Dashboard maintenance, read `../star-farm-maintenance/SKILL.md`. The repository `AGENTS.md` is the policy source.
