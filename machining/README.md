# Machining Reference

A phone-friendly, installable workshop reference: ISO limits and fits, plus lathe, milling and drilling speeds and feeds. It uses the same pattern as the other Technician Tools apps: plain HTML/JS, its own service worker, and it works offline.

Live path (once published): `https://dannyjk1-eng.github.io/machining/`

## What it does

- **Limits & fits**: the ISO 286 hole and shaft limits for a size and fit, and the maximum and minimum clearance or interference. Also has a reference of preferred fits, deviations and IT grades.
- **Lathe, Milling, Drilling**:
  - Pick the material, tooling (HSS or carbide) and size to get Vc, rpm and feed. Milling also gives fz and table feed vf = fz × z × n.
  - Each calculator has a reference tab with the source tables.
- **Machine speeds**:
  - Pick a preset or add your own machine, with optional high and low ranges. The calculators then show the nearest speed at or below the calculated one.
  - You can back up and move machines as copy-paste JSON. They are stored in `machiningRef.machines`.
- **Units**:
  - Choose metric or imperial output for each quantity. The choice is stored in `machiningRef.units`.
  - A Unit Converter tab uses exact definitions.
- **Charts**:
  - Tapping drills: metric coarse and fine, UNC/UNF, BSW/BSF, BSP.
  - Taper calculator: compound angle and tailstock set-over.
  - Reaming allowances, Ra by process, and knurling and parting tips.
- **Sources** tab: every number cites a source. Derived or odd values are flagged ⚠.

## Files

| File | What |
|---|---|
| `machining-data.js` | **All numbers**, each with a `src` key into `SOURCES`. Global `MACHINING_DATA`. |
| `machining-logic.js` | ISO 286 engine, formulas, unit conversions, calculators, machine store. Global `MachiningLogic`. |
| `machining-ui.js` | Screens. Global `MachiningUI`. |
| `index.html` | Shell and CSS. CSS is scoped to `.mr-app`, ids are `mr-*` and storage keys `machiningRef.*`. |
| `sw.js` / `manifest.json` / `icons/` | PWA. The cache is `machining-ref-v1`. It only touches `machining-ref-*` caches and its own files. |
| `build-standalone.js` | `node build-standalone.js` writes a single-file `machining-reference-standalone.html`. |

Changed a file? Bump `CACHE` in `sw.js`.
