# Spool Piece Designer

Standalone parametric pipe spool piece designer PWA (by DJK).

## Features
- **Live reference data (zero duplicated tables):** loads `../pipes/pipe-data.js` (`PIPE_DATA`) and `../flange/flange-data.js` (`FLANGE_TABLES`) directly at runtime.
- **Parametric controls:** pipe standard/schedule & DN size, overall spool length (150–6000 mm), independent End A / End B flanged or plain-bevelled ends, Weld-Neck (WN) or Slip-On (SO) welded connections, dynamic welded bosses (1/2", 3/4", 1", 1-1/2", 2" BSP) with axial X position, angle in degrees (CW/CCW), and automatic clash validation.
- **Toggleable 3D / 2D views:**
  - **3D View:** rotatable shaded isometric Three.js render (vendored locally in `vendor/`, MIT licensed) with true hollow pipe, drilled flange bolt holes on PCD, weld-neck hubs / slip-on collars, weld fillets, bosses, and toggleable projected dimension tags.
  - **2D Drawing:** BS 8888-style third-angle orthographic projection SVG (Front Elevation / Longitudinal Section, End View with bolt-hole pattern & boss angles, Plan View, and Title Block).
- **Print / Save PDF:** A4 landscape manufacturing sheet combining a 3D isometric snapshot, full dimensioned 2D multi-view SVG, and Bill of Materials / Fabrication Specification table.

## Safety & Verification
Reference only — verify all dimensions, weld procedures (WPS), and pressure ratings against OEM and project standards before manufacture.
