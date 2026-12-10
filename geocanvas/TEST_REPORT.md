# Verification

## Automated checks

Run `npm run lint`, `npm run typecheck`, `npm run test:geocanvas`, and `npm run build` from the portfolio root. GitHub Actions runs these checks before uploading the Pages artifact.

The Node test suite exercises table parsing, escaping formula-like text in data exports, geographic ID precedence, aliases, duplicate handling, missing vs zero, geometry validation, project round trips and classification.

Local result, 10 December 2026: TypeScript, ESLint, all five Node tests, and the production Vite build passed.

## Browser checks

Start `npm run preview -- --host 127.0.0.1 --port 4175`. Run `node geocanvas/browser-check.mjs` with a resolvable Playwright package or set `PLAYWRIGHT_MODULE` to an existing Playwright module. Set `CHROMIUM_PATH` for a system Chromium or Edge installation. `PREVIEW_URL` can override the portfolio base URL.

The harness opens the portfolio card, checks the nested production entry, exercises CSV and XLSX previews, invalid imports, boundary joins, duplicate resolution, undo/redo, style edits, project recovery and reimport, SVG/PNG/CSV downloads, Kannada text retention, dark mode, keyboard save, and horizontal layout at 320, 390 and 768 CSS pixels. It also listens for console errors and failed requests.

Edge passed the V2 browser checks for the Karnataka state outline, 30-district snapshot, visual gallery, Udupi template, category styling, Kannada labels, and embedded SVG font and license. The final screenshot review confirmed readable layered labels, all gallery thumbnails, and Kannada rendering in the exported 1080 × 1080 Udupi PNG.

## Build footprint

- Studio entry JavaScript was approximately 58 kB uncompressed and 19 kB gzipped. Shared React and icon JavaScript was approximately 229 kB uncompressed and 71 kB gzipped. The Kannada font is a separate 91 kB asset.
- Excel parsing adds approximately 4.4 kB of JavaScript on demand. The Karnataka district snapshot is 328,371 bytes. Karnataka is the only bundled geography and the app loads boundary files as needed.
- The data table renders at most 40 rows at a time. The PNG exporter processes a single canvas and caps imported project dimensions at 4,096 pixels per side. Dedicated low-memory stress testing remains open.

## Coverage limitations

The browser polygon fixture is synthetic test geometry and is never bundled as geographic data. Automated assertions check stored Kannada text and PNG encoding. Full glyph coverage across platforms, WCAG 2.2 AA conformance, actual private-mode behavior, mobile Safari, and 4 GB system memory measurements remain open.
