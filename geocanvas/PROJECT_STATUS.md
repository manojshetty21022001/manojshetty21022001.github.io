# GeoCanvas Studio status

## Current milestone

Phase 1 foundation with attributed Survey of India boundaries and a rainfall example. Current Karnataka district coverage remains open because the published district file has a 30-district snapshot.

## Implemented

- Independent studio and hash routes inside the portfolio Vite build.
- Editable rainfall example, point symbols, imported polygon boundaries, and choropleths.
- On-demand official India state/UT and Karnataka 30-district layers, with source identifiers and attribution.
- CSV, TSV, pasted cells, XLSX worksheet import, GeoJSON and editable project JSON.
- Worker-based CSV/TSV parsing with cancellation and UTF-8 and BOM-marked UTF-16 support.
- Identifier-first matching, selected regional aliases, matching reports, and duplicate rejection.
- Editable paginated cells, search, row insert/delete, column insert, undo/redo, and live map synchronization.
- Palette, classification, labels, legend, canvas dimensions, SVG, PNG, CSV, project JSON, and IndexedDB recovery.
- Portfolio card and GitHub Pages build checks. See [TEST_REPORT.md](TEST_REPORT.md) for verified coverage.

## Pending and known limitations

- Current Karnataka district boundaries, additional geographic levels, and genuine statistical datasets. For the official layers shipped here, the publisher does not specify a boundary reference year. The sample coordinates are approximate and every sample rainfall reading is illustrative. See [DATA_SOURCES.md](DATA_SOURCES.md).
- The renderer uses a local equirectangular approximation. Global projection, antimeridian splitting, topology processing, accurate scale bars and advanced label placement remain open.
- The interface currently uses English. Kannada text can be entered and is retained in vector exports. Raster typography depends on platform fallback fonts.
- Excel support is limited to ordinary unencrypted XLSX worksheets. Date serials and custom Excel display formatting are retained as stored values. Formula cells are skipped. Legacy XLS imports remain open.
- The import limit is 12 MB per file. A worksheet is limited to 50,000 rows, 100 columns, and 16 MiB per required uncompressed XML entry. GeoJSON is limited to 10,000 features. Local 4 GB performance has not been benchmarked.
- See [FEATURE_MATRIX.md](FEATURE_MATRIX.md) for the remaining requirements.

## Deployment

The existing Pages workflow builds and stages the independent entry. Work was tested locally. Remote deployment requires user authorization.

## Exact next development step

Obtain a dated, redistributable Karnataka district layer that includes Vijayanagara. Validate each feature against source district identifiers and test the corresponding joins before offering it alongside the 30-district snapshot. The next independent milestone is to stress-test the import worker and SVG renderer on 4 GB hardware before raising data limits.
