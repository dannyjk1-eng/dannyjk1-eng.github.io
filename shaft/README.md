# Turned Shaft, Bush & Spacer Builder

Standalone offline PWA (by DJK) for stacking turned cylindrical steps into a shaft, bush or spacer.

## What it does

- Add, remove and reorder steps. Each step has a diameter and length, with optional chamfers, fillets, DIN 471 circlip grooves, metric threads and undercuts.
- Optional through-bore and optional BS 4235-1 parallel keyway (hub or shaft).
- ISO 286 fit lookup for 3–180 mm, with live min/max limits.
- BS 8888-style longitudinal half-section, dimensioned from Datum A at the left end face on the centreline.
- Blank bar size from the ISO 1035-1 diameter ladder, plus finished and blank mass.
- Print / Save PDF.

## Data

ISO 286 tables are copied from `machining/machining-logic.js`. Keyway sizes are copied from `gearboxes/gb-data.js`. Circlip grooves, thread pitches, undercuts, bar diameters and densities are credited in the app. Uncertain values are marked ⚠. Verify critical bearing fits against the bearing manufacturer’s datasheet.

## Files

| File | What |
|---|---|
| `shaft-data.js` | Sourced tables |
| `shaft-logic.js` | Fits, lookups, checks, mass |
| `shaft-drawing.js` | Half-section SVG |
| `shaft-ui.js` | Inputs, localStorage, print |
| `sw.js` | Cache `shaft-builder-v2`; only clears `shaft-builder-*` |

Changed a file? Bump `CACHE` in `sw.js`.
