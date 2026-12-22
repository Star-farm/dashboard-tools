# Dashboard impact graph

**A → B** means B uses A. Follow the arrows from A to find what a change might affect. To trace a bug in B, follow the arrows backward. Grouped nodes show the pages that could be affected.

## Trace a file

Run either command from the repository root. Replace the path after `--` with the file you plan to change, relative to `Dashboard/`.

```powershell
npm --prefix Dashboard run impact -- src/features/map/useMapFile.ts
npm --prefix Dashboard run impact -- src/data/indicators.csv
```

The [impact command](../scripts/impact.mjs) scans the current files in `src` and `tests`. Each line starts with the shortest distance from the input file. Level 1 lists direct consumers. Higher levels show indirect consumers. Each file appears once, even if several paths lead to it. Entries under `tests/` identify relevant tests. The command does not run them.

The command follows relative imports in TypeScript and TSX, including type imports, dynamic imports with literal paths, and CSV imports with `?raw`. It also follows quoted CSS `@import` paths. Check the diagrams and source code for runtime URLs, global styles, props, and React Context. An empty result does not rule out an impact.

## Navigation and shared UI

```mermaid
flowchart LR
  nav[usePageNavigation] --> app[App.tsx]
  lang[i18n/index.ts] --> hook[useLanguage]
  texts[modelSeasonsMapText, scenario1–4DataText, scenarioDescriptions] --> hook
  hook --> app
  header[HeaderNavigation] --> site[SiteHeader]
  site --> app
  layout[SiteFooter, BackToTop] --> app
  pages[HomePage, Glossary, NotFoundPage] --> app
  lazy[Map, data, comparison, description and KPI pages] -->|lazy| app
  provider[ChartSelectionProvider] --> app
  app --> main[main.tsx]
  boundary[ErrorBoundary] --> main
  styles[index.css, home.css] --> main
  css[motion.css, filter-buttons.css] --> app
```

[App.tsx](../src/app/App.tsx) maps page keys to components and passes the language to each page. For scenarios 1 through 4, `scenarioNData` and `scenarioNInformation` both use `ScenarioNDataPage`. All four scenarios pass `scenarioId` to `ModelSeasonsMapPage` and `ScenarioDescriptionPage`. Check each scenario when changing a shared page. For CSS changes, find every use of the affected selectors.

## Map, scenario and KPI data

```mermaid
flowchart TD
  csv[CSV files in src/data/model-seasons] --> build[build-model-seasons-map-data.mjs]
  shp[geometry-source and plot CSV files] --> geo[build-model-seasons-map-geometry.mjs]
  build --> province[Province JSON files]
  build --> plots[map-manifest.json and plot data]
  build --> layers[Per-variant plot layer JSON]
  layers --> map[ModelSeasonsMapPage]
  registry[plotLayers.ts] --> map
  facets[scenario1ConfigurationFacets, scenario3Configuration and scenario4Configuration] --> config[mapConfiguration.ts]
  labels[scenario1–4DataText and modelSeasonsMapText] --> config
  config --> map
  indicators[modelSeasonMetrics.ts] -->|soil and water scales| registry
  registry --> plot[PlotMap]
  registry --> popup[PlotMapPopup]
  plot --> popup
  indicators[modelSeasonMetrics.ts] --> formatting[seasonalFormatting.ts and scenario data text]
  indicators --> analysis[scenario1Analysis.ts and modelSeasonsMapData.ts]
  formatting --> data[Scenario1–4DataPage]
  formatting --> compare[Scenario1–4ComparisonPage]
  analysis --> data
  analysis --> compare
  analysis --> kpi[ProvinceKpiPage]
  geo --> geometry[Province geometry]
  plots --> map[ModelSeasonsMapPage]
  plots --> check[tests/model-data.test.ts]
  layers --> check
  province --> check
  registry --> check
  config --> check
  formatting --> check
  indicators --> check
  geometry --> map
  borders[admin-boundaries.json] --> map
  image[static-basemap.webp] --> base[MapBasemap]
  base --> plot[PlotMap]
  plot --> map
  province --> data[Scenario1–4DataPage]
  province --> compare[Scenario1–4ComparisonPage]
  province --> kpi[ProvinceKpiPage]
  shared[useMapFile.ts and currency.json] --> map
  shared --> data
  shared --> compare
  shared --> kpi
```

[useMapFile.ts](../src/features/map/useMapFile.ts) loads JSON from `public/map-data/`. Changes to loading or error handling can affect all 10 pages shown above. For a single province, check [modelSeasonsProvinceInfo](../src/features/map/modelSeasonsMapData.ts) and the filters on each page to narrow the scope. Review the [data pipeline](DATA_PIPELINE.md) before changing source data or regenerating files.

## Glossary and charts

```mermaid
flowchart LR
  csv[indicators.csv] --> glossary[Glossary]
  csv --> quick[QuickGlossary]
  quick --> header[SiteHeader]
  csv --> abbr[ScenarioAbbreviations]
  abbr --> info[ChartInfo]
  abbr --> legend[ChartSeriesLegend]
  abbr --> tooltip[ConditionComparisonTooltip]
  abbr --> chart[ScenarioComparisonChart]
  info --> compare[Scenario comparison pages]
  legend --> compare
  abbr --> one[Scenario1ComparisonPage]
  scale[zeroBasedAxisScale] --> chart
  scale -->|negative bars| one
  context[chartSelectionContext] --> chart
  context --> provider[ChartSelectionProvider]
  context --> filters[useConditionFilters]
  filters --> controls[ConditionFilters]
```

When changing names or units in `indicators.csv`, check the glossary, the quick lookup in the header, and chart legends. For chart selection changes, trace `src/components/chartSelectionContext.ts` to find the provider and all consumers.

Maintain the Mermaid diagrams manually. Whenever you add, remove, or change a connection, compare the `impact` output with the data loading code and update the relevant diagram.
