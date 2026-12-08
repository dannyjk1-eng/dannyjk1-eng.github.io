# Spanner Sizes (spanner/)

Offline PWA for the Technician Tools site. Built by DJK.

- `index.html`: layout and CSS (scoped to `.sp-app`, ids `sp-*`). Tables become cards at 640px and below.
- `spanner-data.js`: every width, each traceable to a source id (`SPANNER_DATA.sources`, 40 sources with URLs). Values marked ⚠ rest on a single source or conflict between sources. Anything unsourced is left out and listed in `SPANNER_DATA.gaps`.
- `spanner-logic.js`: unit handling (1 in = 25.4 mm exact), merged fastener and spanner lists, look-ups both ways, near-fit clearances (calculated, round-half-up), key finder (`SpannerLogic`).
- `spanner-ui.js`: screens (Metric, Imperial, Lookup, Keys, Sources); localStorage key `spannerRef.state`.
- `sw.js`: cache `spanner-ref-v1`. It caches only this folder's files and only deletes `spanner-ref-*` caches. **Bump the version when you change any file.**
- Near-fit clearance = spanner width minus head width, from nominal standard values. Bands (close fit ≤ 0.10 mm, some play ≤ 0.40 mm, loose above) are the app's own rule of thumb, labelled "calculated".
- Dev checks (not deployed): `node tests.js` (unit tests) and `node phone-check.js` (headless Chrome at 412×915, screenshots, overlap check, offline check). `sources.txt` lists the sources; `sources/` holds the fetched copies.
