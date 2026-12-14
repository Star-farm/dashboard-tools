# Architecture

## Runtime

The Dashboard is a static single-page React application. Vite bundles TypeScript and styles and copies public files into `dist/`. The browser reads checked-in data and local map assets; it does not call a simulation backend or map service. Data preparation is separate; see [data pipeline](DATA_PIPELINE.md).

~~~mermaid
flowchart LR
  Hash[URL hash] --> Nav[src/app navigation]
  Nav --> App[App shell]
  App --> Feature[Feature page]
  Feature --> Data[src/data and public map assets]
  Feature --> Shared[src/shared and src/components]
  Data --> UI[Charts tables filters and maps]
  Shared --> UI
~~~

## Shell and navigation

- `src/main.tsx` imports global styles and mounts React inside StrictMode and an error boundary.
- `src/app/App.tsx` composes the header, lazy feature pages, language controls, chart selection context, footer, and back-to-top control.
- `src/app/usePageNavigation.ts` maps URL hashes to typed pages, listens for `hashchange`, and supports browser history. No routing library is installed.
- `src/i18n/` owns language state and translations.
- Removed feature routes resolve to the not-found page.

Most data pages use React lazy imports. Home, glossary, and not-found are directly imported. The URL hash owns route state; `src/i18n/useLanguage.ts` updates document language and metadata.

## Module responsibilities

| Path | Responsibility |
| --- | --- |
| `src/app/` | App shell, navigation, site chrome, and route-level state. |
| `src/components/` | Shared chart controls, filters, analysis, and description UI. |
| `src/features/home/`, `src/features/glossary/` | Home and glossary pages. |
| `src/features/map/` | Scenario-specific maps, scenario tables, plot rendering, and map data loading. |
| `src/features/scenarios/` | Scenario detail and province KPI pages, aggregation, and page-specific analysis. |
| `src/shared/` | Reused scenario data types, seasonal data transforms, formatting helpers, and labels. |
| `src/data/` | Source CSVs and generated scenario JSON. |
| `src/styles/` | Global, navigation, chart, and feature CSS. |
| `src/utils/` | CSV parsing and formatting helpers. |

Put reusable domain logic consumed by multiple current features in `src/shared/`; keep feature-only logic in its owning feature. Shared presentation components belong in `src/components/`.

## Data and state

Aggregation scripts read source CSVs and produce checked-in JSON. Feature components select and format values for charts, tables, filters, and maps. Keep calculations, units, populations, missing-value rules, and denominators with their data transforms.

`ChartSelectionProvider` shares chart-series selection through a page subtree. Scenario pages own their filters. Scenario maps own province, scenario setup, year, harvest, metric, selected plot, and viewport state.

`src/features/map/useMapFile.ts` shares in-flight requests, cancels abandoned requests, retries failures, and caches successful map files. Map pages combine SVG plot geometry, values, administrative boundaries, and the local basemap. Pan and zoom change viewport placement without changing the underlying data.

## Maps and language

The four active scenario maps load summary and plot values from `public/map-data/model-seasons/`. `PlotMap.tsx` draws plot paths and administrative boundaries, handles plot selection and keyboard interaction, and supports pan and zoom. `MapBasemap.tsx` positions the bundled Natural Earth WebP below map layers; localized country and sea labels are SVG text. Runtime map rendering makes no tile or map API requests.

Recharts charts live in feature modules and receive selected or aggregated values. The scenario 1–4 data and comparison pages implement annual and crop-season views directly. Shared seasonal labels and units live in `src/shared/seasonalFormatting.ts`.

Translations live in `src/i18n/` and feature or domain dictionaries. `useLanguage` updates page metadata when the language changes. Responsive behavior is implemented by shared and feature styles in `src/styles/` and viewport checks in `e2e/`.

Preserve units, missing values, zeroes, negatives, populations, baselines, scenario definitions, map CRS/order, and geometry fingerprints. Keep GIS generation separate from development, tests, quality checks, and builds. Update these guides when module boundaries or data contracts change.
