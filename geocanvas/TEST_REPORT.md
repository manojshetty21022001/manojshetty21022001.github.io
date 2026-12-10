# Verification

## Automated checks

Run `npm run lint`, `npm run typecheck`, `npm run test:geocanvas`, and `npm run build` from the portfolio root. GitHub Actions runs these checks before uploading the Pages artifact.

The Node test suite exercises table parsing, escaping formula-like text in data exports, geographic ID precedence, aliases, duplicate handling, missing vs zero, geometry validation, project round trips and classification.

Local result, 10 December 2026: TypeScript, ESLint, all five Node tests, and the production Vite build passed.

## Browser checks

Start `npm run preview -- --host 127.0.0.1 --port 4175`. Run `node geocanvas/browser-check.mjs` with a resolvable Playwright package or set `PLAYWRIGHT_MODULE` to an existing Playwright module. Set `CHROMIUM_PATH` for a system Chromium or Edge installation. `PREVIEW_URL` can override the portfolio base URL.

The harness opens the portfolio card, checks the nested production entry, exercises CSV and XLSX previews, invalid imports, boundary joins, duplicate resolution, undo/redo, style edits, project recovery and reimport, SVG/PNG/CSV downloads, Kannada text retention, dark mode, keyboard save, and horizontal layout at 320, 390 and 768 CSS pixels. It also listens for console errors and failed requests.

Headless Edge passed the harness on the production build from the Git checkout. It verified the workbook worksheet picker, UTF-16 TSV decoding through the CSV/TSV worker, 36 national features, 30 Karnataka district features, the interactive rainfall example, and the social preview asset. The console and request checks reported no errors.

## Build footprint

- Studio entry JavaScript was approximately 54 kB uncompressed and 18 kB gzipped. Shared React and icon JavaScript was approximately 229 kB uncompressed and 71 kB gzipped. CSS and fonts are separate assets.
- Excel parsing adds approximately 4.4 kB of JavaScript on demand. National geometry is 1,121,098 bytes, and the Karnataka snapshot is 328,371 bytes. Geometry is fetched when a layer opens.
- The data table renders at most 40 rows at a time. The PNG exporter processes a single canvas and caps imported project dimensions at 4,096 pixels per side. Dedicated low-memory stress testing remains open.

## Coverage limitations

The browser polygon fixture is synthetic test geometry and is never bundled as geographic data. Automated assertions check stored Kannada text and PNG encoding. Full glyph coverage across platforms, WCAG 2.2 AA conformance, actual private-mode behavior, mobile Safari, and 4 GB system memory measurements remain open.
