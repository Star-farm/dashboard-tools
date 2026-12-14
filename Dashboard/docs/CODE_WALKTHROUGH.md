# Code walkthrough

## App entry

`src/main.tsx` loads global styles, creates the React root, and mounts `src/app/App.tsx` inside StrictMode and an error boundary. `App` reads the URL hash through `usePageNavigation`, then renders the corresponding home, glossary, scenario, province KPI, or scenario map page inside the shared site shell.

`src/app/usePageNavigation.ts` is the route table. When a new page is added, add its hash mapping and `Page` type, lazy-load its component in `App.tsx`, add page metadata in `src/i18n/useLanguage.ts`, and add its user-facing navigation link.

## Scenario analyses

The scenario 1–4 data and comparison pages implement annual and crop-season scopes directly. Shared labels and units live in `src/shared/seasonalFormatting.ts`; CSV aggregation and packed seasonal data live in `src/shared/seasonalData.ts` and `scripts/build-scenario-data.mjs`.

## Scenario tables and maps

Scenario information and comparison pages live under `src/features/map/Scenario*`. They share scenario definitions and seasonal transforms instead of copying domain data across pages. Scenario-specific plot maps use `src/features/map/ModelSeasonsMapPage.tsx` and the shared `PlotMap.tsx` component.

`ModelSeasonsMapPage` loads the map manifest, province geometry, per-plot values, administrative boundaries, and currency metadata using `useMapFile`. It selects the appropriate province and scenario variant, then passes metric values and color breaks to `PlotMap`. `PlotMap` renders plot shapes and boundaries, handles selection and keyboard interaction, and supports pan and zoom. `MapBasemap.tsx` adds the bundled Natural Earth background.

## Prepared data

`scripts/build-scenario-data.mjs` reads the paired Dashboard CSV sources and produces packed seasonal rows. `scripts/build-model-seasons-map-data.mjs` and `scripts/build-model-seasons-map-geometry.mjs` produce the map summaries, plot arrays, and geometry. See [data pipeline](DATA_PIPELINE.md) for source definitions, counts, and validation requirements.
