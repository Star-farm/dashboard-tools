# Testing and UI verification

## Unit and component tests

Run from `Dashboard/`. Vitest uses jsdom, Testing Library, and `tests/setup.ts`. `vite.config.ts` limits discovery to `tests/**/*.test.ts` and `tests/**/*.test.tsx`, leaving browser tests to Playwright.

~~~powershell
npm run format:check
npm run lint
npm run typecheck
npm run test:run
npm run build
npm run quality:check
~~~

Run one test with `npm run test:run -- tests/plot-map.test.tsx`. Coverage is available through `npm run test:coverage`. Tests cover aggregation, navigation, pages, filters, charts, maps, and interactions.

A successful command exits with status 0. Review the actual failure output rather than treating an earlier run as current evidence. `quality:check` stops at the first failing stage.

## Playwright

`npm run e2e` starts Vite on `127.0.0.1:4174`, invokes Playwright, and shuts Vite down. Microsoft Edge must be installed because `playwright.config.ts` selects `channel: 'msedge'`.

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
