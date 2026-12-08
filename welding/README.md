# Welding & Fabrication (welding/)

Offline PWA for the Technician Tools site. Built by DJK.

- `index.html`: layout and CSS (scoped to `.wf-app`, ids `wf-*`).
- `weld-data.js`: every number, each with a source id (`WELD_DATA.sources`). Values marked ⚠ are uncertain or printed oddly in the source.
- `weld-logic.js`: unit conversion (exact factors), look-ups, range checks, decoders (`WeldLogic`).
- `weld-ui.js`: screens; localStorage keys `weldRef.state` and `weldRef.machines`.
- `sw.js`: cache `welding-ref-v1`. It caches only this folder's files and only deletes `welding-ref-*` caches. **Bump the version when you change any file.**
- Settings are starting points copied from published maker tables (BOC, ESAB, Miller and others). Nothing is interpolated: if no row matches, the nearest published rows either side are shown.
- The "Find manual" button opens a web search in a new tab. The app does not scrape or fetch anything.
- Dev checks (not deployed): `node tests.js` (unit tests) and `node phone-check.js` (headless Chrome at 390×844, screenshots, overlap check, offline check).
