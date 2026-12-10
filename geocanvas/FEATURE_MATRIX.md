# Feature matrix

| Area | Implemented | Remaining |
| --- | --- | --- |
| Workspace | Responsive editor, collapsible panels, preview, fullscreen, light/dark, shortcut save and undo | Panel width resizing, advanced and beginner modes, searchable settings, expanded shortcut coverage |
| Sections | All core navigation destinations and rainfall route | Rich dataset catalog, real boundary hierarchy, full documentation |
| Geography | Survey of India states and union territories, Karnataka 30-district snapshot, user-supplied WGS 84 Point, Polygon and MultiPolygon | Current Karnataka districts, district/subdistrict levels nationwide, global catalog, historical geographies, hierarchy |
| Rendering | Boundary, choropleth, proportional symbols | Additional analytical map types, international projection, layers, comparisons, 3D and animations |
| Import | CSV, TSV, spreadsheet paste, XLSX worksheets, GeoJSON, project JSON | XLS, generic JSON tables, KML, GPX, TopoJSON, Shapefile, public URLs and encoding controls |
| Matching | IDs, exact names, Kannada and historical aliases for selected names, unresolved counts and report | Fuzzy suggestions, mapping rules, confidence display, separate reporting of duplicate and ambiguous records |
| Sheet | Cell editing, search, paginated rows, add/delete rows, add columns, undo and redo | Batch selection, advanced table operations, calculated columns and validation tooling |
| Styling | Equal interval, quantile, continuous, four palettes, border color, missing color, place labels, legend, paper and preset dimensions | Jenks and other breaks, pattern fills, per-region settings, custom legends, graphic/layout elements, complete canvas presets |
| Rainfall | Sample station workspace, observation-column selection, rankings, missing readings | Official station data, actual/normal departure, observation periods, standardized categories and time aggregation |
| Analytics | Count, missing count, total, mean, median, top rankings and map highlighting | Min/max, standard deviation, percent contribution, histograms and correlation |
| Export | PNG, SVG, CSV, matching CSV and editable project JSON | PDF, JPEG, WebP, transparent PNG, workbook/geometry exports, interactive HTML, ZIP, animation |
| Projects | IndexedDB save/recovery, recent projects, JSON portability | Thumbnails, dedicated rename/delete/duplicate management |
| Localization | English interface, Unicode text, Indian number formatting | Complete Kannada and Hindi catalogs and embedded Unicode fonts |
| Performance | On-demand Excel and simplified geometry bundles, cancellable CSV/TSV worker, bounded input, paginated table and bounded history | Workers for other imports, high-resolution counterpart layers and RAM benchmarks |
| Release | Nested Vite entry, canonical, metadata, favicon, social preview, sitemap, workflow check | Accessibility audit, remote smoke test and authorized deployment |
