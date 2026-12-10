# Geographic and statistical data sources

## Bundled geographic layers

| Layer | Publisher | Resource update | Boundary reference year | Coverage |
| --- | --- | --- | --- | --- |
| Karnataka state outline | Survey of India via the National Water Data Portal | 1 May 2025 | Unspecified by publisher | Only source state code 29 is included. |
| Karnataka district snapshot | Survey of India via the National Water Data Portal | 1 May 2025 | Unspecified by publisher | The 30 records marked with state code 29 in the source archive. The snapshot excludes Vijayanagara. |

Verified on 10 December 2026. Both resource pages mark the files **Other (Open)**. The National Water Data Portal requires accurate reproduction and attribution. The portal's update dates describe publication metadata and do not date the underlying boundaries. [State resource metadata](https://nwdp.nwic.gov.in/dataset/state-boundary/resource/f039e721-132c-4a24-9e5e-07af03064b4d) · [District resource metadata](https://nwdp.nwic.gov.in/dataset/district-boundary/resource/8d9aa2e9-9806-4f26-a4ac-48ba21e9b96d) · [NWDP copyright policy](https://nwdp.nwic.gov.in/footer/copyrightPolicy)

The GeoJSON derives from the publisher archives. The conversion preserves state and district source codes and reprojects EPSG:7755 to WGS 84 with six-decimal coordinate precision. Geometry is simplified in the source projection for browser rendering, with thresholds of 400 metres for states and 160 metres for districts. Exact shared arcs are simplified from the same endpoint ordering. Use the source archives for detailed geometry. [EPSG:7755 definition](https://opengeospatial.github.io/ontology-crs/data/def/crs/EPSG/0/7755/index.html)

| Source archive | SHA-256 |
| --- | --- |
| `state_nwic_geojson.zip` | `a932ea29e7afd0fea1e1068f3beeeadb760e6b2baae9783f5822bbefd4224ebd` |
| `district_nwic_geojson.zip` | `44c734cc72139f2447dcebfe2791cac862dc5ba265e158912d797cf3410d5c37` |

To reproduce the bundles, run `python geocanvas/prepare-boundaries.py <state-zip>` and `python geocanvas/prepare-boundaries.py <district-zip> --karnataka-districts` from the project root.

## Current districts and redistribution

Downloaded the [K-GIS district archive](https://kgis.ksrsac.in/kgisdocuments/PDF_KML_SHP/District/KML/District_MapToKML.zip) and inspected its nested KMZ. It contains 31 placemarks, including Vijayanagara and Bengaluru South. The [K-GIS downloads page](https://kgis.ksrsac.in/kgis/downloads.aspx) and [data exchange protocol](https://ksrsac.in/web/sites/default/files/projects/2018-02/K-GIS%20Data%20Exchange%20Protocol.pdf#page=22) do not establish redistribution terms for this exact file. The archive is excluded from the bundle. The [district administration](https://bengalurusouth.nic.in/en/about-district/?lang=en) confirms the 23 May 2025 Ramanagara rename. Source names remain intact in the snapshot and the name matcher accepts the current name.

The [2011 Census A-02 Karnataka table](https://www.censusindia.gov.in/nada/index.php/catalog/43362) reports population counts on 2011 district jurisdictions. The [Census website policy](https://censusindia.gov.in/census.website/en/node/286) asks for permission to reproduce its material. This release links to the publisher without bundling the table.

Kannada typography uses the Noto Sans Kannada web subset from Fontsource 5.2.9. The [font license](NOTO-KANNADA-LICENSE.txt) is SIL Open Font License 1.1 and accompanies the embedded font in SVG exports.

## Other reviewed boundary catalogs

| Publisher | Product | Published | Reference period | Current availability |
| --- | --- | --- | --- | --- |
| Survey of India | Administrative Boundary Database, including district and taluk/subdistrict coverage | Catalog dated 2025 | Verify for the file obtained | Digital boundary product documented. File-level integrity and redistribution terms remain unverified. |
| National Water Informatics Centre, Ministry of Jal Shakti | Admin Boundaries, states/districts/blocks | 28 September 2022 | Catalog does not establish a boundary reference year | Catalog reviewed. Download archive, territorial representation, and redistribution terms remain unverified. |
| Karnataka State Remote Sensing Applications Centre | Karnataka GIS district and taluk downloads | Portal updated 21 April 2026 | Confirm per file | Source for further verification. Redistribution terms for the district and taluk datasets remain unverified. |

Publisher pages reviewed on 10 December 2026. [Survey of India product information](https://onlinemaps.surveyofindia.gov.in/AboutPortal.aspx) · [OGD Admin Boundaries catalog](https://www.data.gov.in/catalog/admin-boundaries) · [Karnataka GIS downloads](https://kgis.ksrsac.in/kgis/downloads.aspx)

Provide WGS 84 GeoJSON and publisher metadata for a local import. The application validates supported geometry and stores the entered provenance with the project. The person importing the file verifies the publisher, license, reference year and territorial representation.

## Reference workflows

- iipmaps documents paste-and-match, map styling, data exports, image exports, and recent projects. [District map walkthrough](https://iipmaps.com/blog/how-to-create-a-district-level-map-of-india-in-5-minutes/)
- DataBandar’s editor documents file upload, pasted values, district subsets, styling, legends, and image, data and embed exports. [DataBandar editor](https://databandar.com/map/india)
