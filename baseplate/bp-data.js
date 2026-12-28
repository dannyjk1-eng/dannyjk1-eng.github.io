/* bp-data.js — sourced IEC foot sizes, material densities and credits.
 * IEC values are transcribed from IEC 60072-1:2022 Table 1 (SIST preview) and
 * cross-checked against the ABB/Baldor IEC foot-mount chart for A, B, C and H.
 * Densities: EN 1993-1-1 (structural steel), BSSA summary of BS EN 10088-1
 * (304 / 316), EN 1999-1-1 (aluminium). Reworded; not a copy of the standards.
 */
(function (root) {
  'use strict';

  var IEC_SOURCE = {
    title: 'IEC 60072-1:2022, Table 1 — foot-mounted fixing dimensions',
    preview: 'https://preview.sist.si/sist-preview/104321/8d1e44b286384bae9a9257f9d87f7f2b/IEC-60072-1-2022.pdf',
    abb: 'https://library.e.abb.com/public/03f0a0cfc65f46dfa71209e0120ffbf9/IEC%20Poster_24x36.pdf',
    baldor: 'https://www.baldor.com/Shared/pdf/IEC.pdf',
    note: 'A is the distance between hole centre-lines across the feet, B is the distance between hole centre-lines along the shaft, and K is the nominal foot-hole diameter (or slot width). The recommended fixing bolt is listed with each frame. Always check the motor nameplate or datasheet before drilling: some makers use slotted feet, and the B dimension can differ on a given machine.'
  };

  /* preferred: false means the frame letter is shown in brackets in IEC Table 1
     and is noted there as non-preferred for AC induction machines. */
  var IEC_FRAMES = [
    { id: '80',   H: 80,  A: 125, B: 100, C: 50,  K: 10,   bolt: 'M8',  preferred: true },
    { id: '90S',  H: 90,  A: 140, B: 100, C: 56,  K: 10,   bolt: 'M8',  preferred: true },
    { id: '90L',  H: 90,  A: 140, B: 125, C: 56,  K: 10,   bolt: 'M8',  preferred: true },
    { id: '100L', H: 100, A: 160, B: 140, C: 63,  K: 12,   bolt: 'M10', preferred: true },
    { id: '112S', H: 112, A: 190, B: 114, C: 70,  K: 12,   bolt: 'M10', preferred: false },
    { id: '112M', H: 112, A: 190, B: 140, C: 70,  K: 12,   bolt: 'M10', preferred: true },
    { id: '112L', H: 112, A: 190, B: 159, C: 70,  K: 12,   bolt: 'M10', preferred: false },
    { id: '132S', H: 132, A: 216, B: 140, C: 89,  K: 12,   bolt: 'M10', preferred: true },
    { id: '132M', H: 132, A: 216, B: 178, C: 89,  K: 12,   bolt: 'M10', preferred: true },
    { id: '132L', H: 132, A: 216, B: 203, C: 89,  K: 12,   bolt: 'M10', preferred: false },
    { id: '160S', H: 160, A: 254, B: 178, C: 108, K: 14.5, bolt: 'M12', preferred: false },
    { id: '160M', H: 160, A: 254, B: 210, C: 108, K: 14.5, bolt: 'M12', preferred: true },
    { id: '160L', H: 160, A: 254, B: 254, C: 108, K: 14.5, bolt: 'M12', preferred: true },
    { id: '180S', H: 180, A: 279, B: 203, C: 121, K: 14.5, bolt: 'M12', preferred: false },
    { id: '180M', H: 180, A: 279, B: 241, C: 121, K: 14.5, bolt: 'M12', preferred: true },
    { id: '180L', H: 180, A: 279, B: 279, C: 121, K: 14.5, bolt: 'M12', preferred: true },
    { id: '200S', H: 200, A: 318, B: 228, C: 133, K: 18.5, bolt: 'M16', preferred: false },
    { id: '200M', H: 200, A: 318, B: 267, C: 133, K: 18.5, bolt: 'M16', preferred: true },
    { id: '200L', H: 200, A: 318, B: 305, C: 133, K: 18.5, bolt: 'M16', preferred: true }
  ];

  var MATERIALS = [
    {
      id: 's275',
      name: 'S275 Mild Steel',
      short: 'S275',
      density: 7850,
      source: 'EN 1993-1-1 design density for structural steel, 7850 kg/m³. S275 is a structural grade covered by that Eurocode; the density is the steel value, not a grade-specific laboratory result.'
    },
    {
      id: 'ss304',
      name: '304 Stainless',
      short: '304',
      density: 7900,
      source: 'BS EN 10088-1 density for 304 (1.4301), 7900 kg/m³, as published by the British Stainless Steel Association.'
    },
    {
      id: 'ss316',
      name: '316 Stainless',
      short: '316',
      density: 8000,
      source: 'BS EN 10088-1 density for 316 (1.4401), 8000 kg/m³, as published by the British Stainless Steel Association.'
    },
    {
      id: 'alu',
      name: 'Aluminium',
      short: 'Alu',
      density: 2700,
      source: 'EN 1999-1-1 unit mass for the aluminium alloys covered by that Eurocode, 2700 kg/m³. Individual alloys can differ slightly.'
    }
  ];

  var DENSITY_SOURCES = {
    bssa: 'https://bssa.org.uk/bssa_articles/ambient-temperature-physical-properties-of-stainless-steels-to-bs-en-10088-1/',
    en1999: 'EN 1999-1-1:2007, clause 3.2.5, unit mass 2700 kg/m³',
    en1993: 'EN 1993-1-1, structural steel density 7850 kg/m³'
  };

  /* Nominal workshop bend: 90°, k-factor 0.50 (neutral axis at mid-thickness).
     This is a labelled estimate, not a press-brake measurement. */
  var BEND = {
    angleDeg: 90,
    kFactor: 0.50,
    label: 'Nominal 90° bend allowance, k = 0.50 (mid-thickness). Confirm against the press brake before cutting.'
  };

  function frameById(id) {
    for (var i = 0; i < IEC_FRAMES.length; i++) if (IEC_FRAMES[i].id === id) return IEC_FRAMES[i];
    return null;
  }
  function materialById(id) {
    for (var i = 0; i < MATERIALS.length; i++) if (MATERIALS[i].id === id) return MATERIALS[i];
    return MATERIALS[0];
  }

  root.BaseplateData = {
    IEC_FRAMES: IEC_FRAMES,
    IEC_SOURCE: IEC_SOURCE,
    MATERIALS: MATERIALS,
    DENSITY_SOURCES: DENSITY_SOURCES,
    BEND: BEND,
    frameById: frameById,
    materialById: materialById
  };
})(typeof window !== 'undefined' ? window : global);
