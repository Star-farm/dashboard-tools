# Testing and UI verification

## Unit and component tests

Run from `Dashboard/`. Vitest runs `tests/**/*.test.ts` in Node and `tests/**/*.test.tsx` in jsdom with Testing Library and `tests/setup.ts`. Use the TSX extension for tests that need a DOM. Playwright runs the browser tests in `e2e/`.

~~~powershell
npm run format:check
npm run lint
npm run typecheck
npm run test:run
npm run build
npm run quality:check
~~~

Run one file with `npm test -- --run tests/plot-map.test.tsx`. Coverage is available through `npm run test:coverage`. Tests cover aggregation, navigation, pages, filters, charts, maps, and interactions.

A successful command exits with status 0. Review the actual failure output rather than treating an earlier run as current evidence. `quality:check` stops at the first failing stage.

## Check a model data update

Run these tests from `Dashboard/` against the generated files before publishing a data update.

~~~powershell
npm test -- --run tests/glossary.test.tsx tests/language.test.tsx tests/model-data.test.ts
~~~

The glossary tests check term IDs, bilingual search, and filter counts. The model tests check [scenario coverage](DATA_PIPELINE.md#scenario-coverage), seasonal measures, and the presence of each plot file. They also check index precision, emission units, legend breaks, and missing values. File existence alone cannot verify plot order or values.

| Manual check | Expected result |
| --- | --- |
| Search for `stress man` under Môi trường. Switch to English. | The result includes Salinity stress days. The filter stays active. |
| Open Scenario 2 in Đồng Tháp. Switch between the two crop protection strategies. | Both use baseline weather. |
| Select Soil health, then Water pollution level. Inspect a plot in both languages. | Soil health uses 0.6–1 and water pollution uses 0–1. Vietnamese uses decimal commas. |
| Switch between Cropping system and Total greenhouse gas emissions. Inspect the requests and the same plot. | The layer files end in `.cropping_system.json` and `.total_ghg_co2e_ha.json`. The popup changes from a category to kg CO₂e/ha for a plot with both observations. |

## Playwright

`npm run e2e` starts Vite on the first available local port starting at 4174, invokes Playwright, and shuts Vite down. Microsoft Edge must be installed because `playwright.config.ts` selects `channel: 'msedge'`.

~~~powershell
npm run e2e
npm run e2e -- --grep "#map-scenario-1"
~~~

The responsive suite covers home, glossary, Scenario 1 information, province KPIs, and the four scenario maps in English and Vietnamese. It checks horizontal overflow at 320, 375, 390, 430, 768, 1024, and 1440 pixels, language changes, page errors, and failed requests. Screenshots at 375 pixels go to ignored `test-results/responsive/`.

The map component tests cover plot selection, keyboard behavior, and popups. Translation key and dataset-label coverage is checked by `tests/i18n-coverage.test.ts`; see [internationalization](INTERNATIONALIZATION.md) for the locale workflow. Viewport emulation is not a physical-device test.

## Manual and data checks

For changed pages, check both languages, routes and history, filters/reset, loading/error/empty states, keyboard focus, chart axes/units/legends/tooltips, reduced motion, and responsive layout. Seasonal charts should preserve their scenario definitions, fixed comparison populations, display labels, and units when filters change.

For scenario maps, check selected province and setup, year and harvest controls, plot selection, pan/zoom, legends, values, and localized labels. Review browser console and Network requests.

Preserve USD/VND paths, missing values, zero and negative values, scenario combinations, baselines, map CRS, plot order, geometry hashes, and source definitions. GIS generation is separate from UI verification.

`test:run` runs Dashboard Vitest and repository instruction-reference checks. `quality:check` runs format, lint, typecheck, tests, and build; it does not run E2E or GIS generation.
