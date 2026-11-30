# Lubricants Reference

Offline phone reference for industrial oils, greases and grease fittings, in the same family as **Flange ID** and **Pipe Reference**. Plain HTML, JS and SVG with no build step. It works offline once opened online (service worker), or as one file (`lubricants-reference-standalone.html`).

Intended path on the Technician Tools site, when published: `dannyjk1-eng.github.io/lube/` (not published in this first issue).

## What it does
- **Machine**: pick the plant you are working on (rolling bearings, motor bearings, enclosed gearboxes, worm boxes, screw / vane / piston compressors, general pumps, potable-water pumps and valves, hydraulics, chains, pneumatic tools). Each type explains the usual specification (for example CLP 220 for an industrial gearbox) and lists common UK products that were confirmed from a maker data sheet or a current WRAS / NSF listing.
- **WRAS / food-grade only** toggle (remembered as `lubeRef.wrasFood`): hides ordinary industrial products and leaves only items that are WRAS-approved for drinking-water contact, or NSF H1 for incidental food contact. The two schemes are badged separately and are not treated as the same thing. A product is flagged WRAS only if it is in the section 5160 extract of 28 Nov 2026; it is flagged H1 only if that registration was in the NSF White Book extract of the same date.
- **Decode**: type CLP 220, HLP 46, HVLP, KP2K-20, NLGI 2, EP2, ISO VG 68, AGMA 5 EP, SAE 90, NSF H1 or WRAS and get a plain-English reading, plus matching products.
- **Charts**: ISO 3448 viscosity bands, historical AGMA 9005-D94 numbers, an approximate SAE J306 overlap (SAE grades are defined at 100 °C, not 40 °C), the SKF thickener compatibility chart, and NLGI penetration grades.
- **Calculator**: SKF grease replenishment Gp = 0.005 × D × B g from the side, or 0.002 × D × B through the ring, with an optional free-volume estimate. An *approximate* relubrication interval is read from SKF Diagram 2 and adjusted per Table 2 (temperature, vertical shaft, large bore, special CRB cages). Hours above 30 000 are capped. This is not a substitute for the SKF Bearing Calculator.
- **Fittings**: DIN 71412 hydraulic nipples (straight, 45°, 90°) with a drawing, button-head and flush types, and a thread table (metric, R 1/8 / R 1/4 BSPT, 1/4-28 UNF, 1/8 and 1/4 NPT) giving the tap, die, tap drill and hex size, plus look-alike threads that will strip if forced (M6 × 1 vs 1/4-28, M10 × 1 vs R 1/8, BSPT vs NPT).
- **Catalogue**: the sourced UK product list, searchable.
- **WRAS list**: all 90 section 5160 lubricant approvals from the 28 Nov 2026 directory snapshot, with expiry dates.

## Data rules
- Values come from the cited standard extracts and maker data sheets (read 28–30 Nov 2026). Nothing is interpolated except the SKF Diagram 2 interval, which is flagged as an approximate chart reading.
- Typical physical characteristics are labelled typical — they are not guarantees.
- A WRAS or NSF H1 flag is never inferred from a brand or a “food grade” marketing name. SKF LGFP 2 is described as food-compatible in the SKF catalogue but is **not** H1-flagged here, because no White Book number was found under that exact name in the extract.
- Uncertain figures carry an `unverified` note (button-head dimensions, some SAE J306 grades, Diagram 2 hours, some hex sizes taken from a multi-catalogue compilation).

## Files
| File | What |
|---|---|
| `lube-data.js` | **All data**, each value citing `sources`. Global `LUBE_DATA`. |
| `lube-logic.js` | Decoder, filters, compatibility, quantity and interval. Global `LubeLogic`. |
| `lube-drawing.js` | Nipple SVGs. Global `LubeDrawing`. |
| `index.html` | Screen code. CSS scoped to `.lr-app`, ids `lr-*`, one global `LubeUI`, storage keys `lubeRef.*`. |
| `sw.js` / `manifest.json` / `icons/` | PWA. The cache is `lube-ref-v1`, and it only touches `lube-ref-*` caches and its own files. |
| `tests.js` | `node tests.js`: data sanity, data-sheet spot checks, decoder, filters, calculators. |
| `build-standalone.js` | `node build-standalone.js` writes `lubricants-reference-standalone.html`. |
| `make-icons.py` | Rebuilds the PWA icons. |
| `wras-5160.json` | The WRAS snapshot used to build the embedded `LUBE_DATA.wras` array (also embedded in `lube-data.js`, so the app does not fetch this file at run time). |

**Changed a file?** Bump `CACHE` in `sw.js`, run `node tests.js`, then `node build-standalone.js`.

## Not in this first issue
- The app has not been published to GitHub Pages yet, and the Technician Tools hub has not yet been given a card for it.
- A sister **Bearing Reference** app (identify from measurements, catalogue, drawings) was requested alongside this work and is not in this folder.
- Some common UK products (Mobilux EP 2, Mobilgrease XHP 222, Castrol Spheerol / LMX, Shell Corena compressor oils, Mobil DTE / Rarus) are not listed yet, because a current data sheet was not read for typ. figures in this issue. The machine pages still state the specification (CLP, HLP, VDL, and so on).
- Worm, vane-compressor and airline sections explain the rule but have little or no named product, for the same reason.
