# Code walkthrough

## App entry

`src/main.tsx` loads global styles, creates the React root, and mounts `src/app/App.tsx` inside StrictMode and an error boundary. `App` reads the URL hash through `usePageNavigation`, then renders the corresponding home, glossary, scenario, province KPI, or scenario map page inside the shared site shell.

`src/app/usePageNavigation.ts` is the route table. When a new page is added, add its hash mapping and `Page` type, lazy-load its component in `App.tsx`, add page metadata in `src/i18n/useLanguage.ts`, and add its user-facing navigation link.

## Scenario details

`src/features/scenarios/ScenarioDetailsPage.tsx` owns the scenario detail page. It loads packed `src/data/scenario-details.json` and shared seasonal data, then applies scenario and province filters before presenting metrics.

`src/components/AnalysisView.tsx` lets scenario pages switch between annual and seasonal analyses. It lazy-loads `src/shared/SeasonalComparison.tsx`; seasonal records are unpacked by `src/shared/seasonalData.ts`. Reused filters and display labels live in `src/shared/`.

## Scenario tables and maps

Scenario information and comparison pages live under `src/features/map/Scenario*`. They share scenario definitions and seasonal transforms instead of copying domain data across pages. Scenario-specific plot maps use `src/features/map/ModelSeasonsMapPage.tsx` and the shared `PlotMap.tsx` component.

`ModelSeasonsMapPage` loads the map manifest, province geometry, per-plot values, administrative boundaries, and currency metadata using `useMapFile`. It selects the appropriate province and scenario variant, then passes metric values and color breaks to `PlotMap`. `PlotMap` renders plot shapes and boundaries, handles selection and keyboard interaction, and supports pan and zoom. `MapBasemap.tsx` adds the bundled Natural Earth background.

## Prepared data

`scripts/build-scenario-data.mjs` reads the paired Dashboard CSV sources and produces scenario details and packed seasonal rows. `scripts/build-model-seasons-map-data.mjs` and `scripts/build-model-seasons-map-geometry.mjs` produce the map summaries, plot arrays, and geometry. See [data pipeline](DATA_PIPELINE.md) for source definitions, counts, and validation requirements.
