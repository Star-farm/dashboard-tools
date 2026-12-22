# Feature guides

This reference maps the current user-facing areas to their implementation. See [architecture](ARCHITECTURE.md) for module boundaries and [data pipeline](DATA_PIPELINE.md) for data contracts.

| Area | Implementation | Notes |
| --- | --- | --- |
| Home | `src/features/home/HomePage.tsx` | Introduces the project and links to scenario tables, comparisons, and the scenario-specific maps. |
| Scenario analysis | `src/features/map/Scenario*Page.tsx` and `src/shared/` | Shared seasonal data transforms, labels, and formatting support the scenario tables and maps. Keep identifiers, units, population, and missing-value rules unchanged. |
| Province KPIs | `src/features/scenarios/ProvinceKpiPage.tsx` | Aggregates scenario outcomes by province and setup using the shared scenario definitions. |
| Scenario maps | `src/features/map/ModelSeasonsMapPage.tsx`, `PlotMap.tsx`, `MapBasemap.tsx`, and `modelSeasonsMapData.ts` | The header links to four maps. Select a province and two scenario settings, then choose a layer under Economy, Resources, or Environment. Change the year and harvest to inspect individual plots. `mapConfiguration.ts` limits the options to available variants. `plotLayers.ts` defines the labels, units, and legend scales. Plot geometry must match the sequential plot columns in the source data. |
| Scenario tables | `src/features/map/Scenario1DataPage.tsx` through `Scenario4DataPage.tsx` and matching comparison pages | Each scenario has information and comparison views. Shared input data and aggregate definitions are documented in [data pipeline](DATA_PIPELINE.md#model-season-scenario-maps). |
| Glossary | `src/features/glossary/` | The 50 bilingual terms and seven category filters use `src/data/indicators.csv`. |

## Shared code

Reusable scenario data types, transforms, labels, and formatting live in `src/shared/`. Shared components live in `src/components/`, route and app state in `src/app/`, and page-only behavior under its owning feature. Keep imports flowing from feature pages toward shared modules; avoid circular imports.

Scenario map data is fetched from `public/map-data/model-seasons/`. Administrative boundaries, currency metadata, and the offline basemap are shared by the active maps. The browser does not use map tiles or a map API.

To add a page, register its hash in `src/app/usePageNavigation.ts`, lazy-load it from `src/app/App.tsx`, and add a localized navigation link. Check both languages, keyboard navigation, loading/error states, and the responsive viewport behavior.

Feature tests live in `tests/`; browser journeys and viewport checks are in `e2e/`. The test suite is documentation of expected behavior, not a substitute for checking source populations, units, geometry order, and other data contracts.
