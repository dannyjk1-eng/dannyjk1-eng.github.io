# Wet-Well & Pumping Station Builder

Standalone offline planning aid for wet wells and small pumping stations (by DJK).

## Features
- Circular or rectangular wet well, invert and cover, optional adjacent dry well / valve chamber.
- Wet-mounted submersible pumps on Flygt / Sulzer discharge connections and twin guide rails, or dry-mounted pumps. One to three pumps.
- Snap-together flanged pipework: riser, elbows, tee, NRV, gate valve, puddle flange, full-bore magmeter, Bauer drawoff and tank return.
- Flygt-style benching with a concrete 60° or smooth 45° toggle, used in the storage volume.
- 3D view (vendored Three.js) plus 2D plan and section.
- Ultrasonic or radar level with backup floats; duty / assist / stop / alarm / low cut-out; duty rotation.
- Time-stepped level simulation from generic or imported Pump Sizing `pump-curve-v1` curves.
- BOM with EN 1092-1 bolt counts from the suite flange tables. Save/Load JSON, print, PLC settings handoff.

## Data
Flange drilling is copied from `/flange/` for offline use. Pump curves, friction and fitting K values follow `/pumps/`. ⚠ marks a range, a derived figure, or a job-dependent value.

## Safety
Guidance only. A wet well can be a confined space. Check the maker drawing, the sewerage company rules and the site safe system of work before ordering parts or entering a well.
