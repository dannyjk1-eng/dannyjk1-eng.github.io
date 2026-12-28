/* shaft-data.js — sourced tables for Turned Shaft, Bush & Spacer Builder.
 * Global: SHAFT_DATA (browser) / module.exports (Node).
 * RULE: nothing in here is made up. Each table names its source. ⚠ marks a
 * secondary reproduction, a rounded/legacy table, or a value that must be
 * checked against the governing standard or the maker's datasheet.
 */
(function (root) {
  'use strict';

  const SOURCES = {
    iso286: {
      t: 'ISO 286-1 / ISO 286-2:2010 — limits and fits',
      d: 'IT grades and fundamental deviations, copied from the Machining Reference engine in this suite. Checked against published tables at calibr.pro (ISO 286-2:2010).',
      u: 'https://calibr.pro/tables/iso-tolerance-chart/'
    },
    iso286suite: {
      t: 'Technician Tools — Machining Reference (machining-logic.js ISO 286 engine)',
      d: 'Same IT and deviation tables as the suite machining app, copied into this folder so the builder stays self-contained.',
      u: ''
    },
    bs4235: {
      t: 'RoyMech — BS 4235-1 parallel key and keyway dimensions',
      d: 'b × h, shaft depth t1, hub depth t2, radii and standard lengths. Copied from Gearboxes (gb-data.js) in this suite. Cross-checked to 50 mm against DIN 6885/1 as cited there.',
      u: 'https://www.roymech.co.uk/Useful_Tables/Keyways/keyways.htm'
    },
    din471: {
      t: 'RoyMech — DIN 471 external circlip and groove dimensions',
      d: 'Groove diameter d2, minimum width m, depth t and edge distance n. Legacy RoyMech table; DIN 471:2026-05 is the current edition — verify before manufacture.',
      u: 'https://roymech.org/Useful_Tables/Circlips/Circlips_External'
    },
    din472: {
      t: 'RoyMech — DIN 472 internal circlip and groove dimensions',
      d: 'Groove diameter d2, minimum width m, depth t and edge distance n. Legacy RoyMech table; verify against the current standard. Two source rows look mis-numbered (printed as 62 twice) and are omitted.',
      u: 'https://roymech.org/Useful_Tables/Circlips/Circlips_Internal'
    },
    iso261: {
      t: 'ISO 261 metric thread pitches (Radii reproduction of ISO 261, M3–M64)',
      d: 'Coarse and fine pitches for 1st and 2nd choice diameters. Pitches in parentheses in ISO 261 are best avoided and are still listed so they can be chosen knowingly.',
      u: 'https://www.radii.com.mx/en/tools/reference-tables/iso-261-metric-threads'
    },
    iso261suite: {
      t: 'Technician Tools — Machining Reference metric coarse and fine tap-drill tables (Newman Tools / RoyMech)',
      d: 'Used as a cross-check of coarse pitches. Fine-pitch coverage in that app is narrower than ISO 261.',
      u: ''
    },
    din76: {
      t: 'DIN 76-1:2025-10 external thread undercuts, as reproduced by ZENCNC ⚠',
      d: '⚠ Secondary table of Form A/B undercut diameter offset, widths and radius by pitch. DIN 76-1:2025-10 corrected some 2016 widths and radii. Verify against the edition named on the drawing. User-entered undercuts are always allowed.',
      u: 'https://zencnc.com/fachwissen/gewindefreistich/'
    },
    iso1035: {
      t: 'ISO 1035-1:1980 hot-rolled steel round bars — preferred and second-preference diameters',
      d: 'Stock diameter ladder. ISO 1035:2026 revises this series; confirm available merchant sizes. Blank length is the finished overall length plus any facing allowance the user enters.',
      u: 'https://webstore.ansi.org/preview-pages/ISO/preview_ISO+1035-1-1980.pdf'
    },
    bssa: {
      t: 'British Stainless Steel Association — physical properties of stainless steels to BS EN 10088-1',
      d: 'Density of 304 and 316 stainless, copied from Field Maths in this suite.',
      u: 'https://bssa.org.uk/bssa_articles/ambient-temperature-physical-properties-of-stainless-steels-to-bs-en-10088-1/'
    },
    mesteel: {
      t: 'MESteel — theoretical mass of carbon steel at 7.85 kg/dm³',
      d: 'Mild / carbon steel density, copied from Field Maths.',
      u: 'https://mesteel.com/product-info/carbon-steel/hot-rolled-plates/plate-weights'
    },
    en1991: {
      t: 'BS EN 1991-1-1:2002 Annex A — nominal densities',
      d: 'Aluminium 27.0 kN/m³. Cast iron range flagged in Field Maths.',
      u: 'https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.1.2002.pdf'
    },
    leea: {
      t: 'LEEA COPSULE — rounded material weights ⚠',
      d: '⚠ Brass and copper are LEEA rounded averages; EN 1991-1-1 gives a range.',
      u: 'https://copsule.leeaint.com/copsule/en-GB/latest/id-614e4a3e-6da0-45fa-8f46-806688bcce68.html'
    },
    nist: {
      t: 'NIST SP 811 — 1 in = 25.4 mm exactly; mass from volume × density',
      d: 'Used only for the millimetre-to-metre conversion in the mass calculation.',
      u: 'https://www.nist.gov/pml/special-publication-811'
    }
  };

  /* ISO 286 — copied from machining/machining-logic.js */
  const IT_B = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
  const IT = {
    5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
    6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
    7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
    8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
    9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
    10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
    11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400]
  };
  const FD_B = [3, 6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
  const ES_NEG = {
    c: [60, 70, 80, 95, 95, 110, 110, 120, 130, 140, 150, 170, 180, 200, 210, 230, 240, 260, 280, 300, 330, 360, 400, 440, 480],
    d: [20, 30, 40, 50, 50, 65, 65, 80, 80, 100, 100, 120, 120, 145, 145, 145, 170, 170, 170, 190, 190, 210, 210, 230, 230],
    e: [14, 20, 25, 32, 32, 40, 40, 50, 50, 60, 60, 72, 72, 85, 85, 85, 100, 100, 100, 110, 110, 125, 125, 135, 135],
    f: [6, 10, 13, 16, 16, 20, 20, 25, 25, 30, 30, 36, 36, 43, 43, 43, 50, 50, 50, 56, 56, 62, 62, 68, 68],
    g: [2, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 12, 12, 14, 14, 14, 15, 15, 15, 17, 17, 18, 18, 20, 20],
    h: new Array(25).fill(0)
  };
  const EI_POS = {
    k: [0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5],
    m: [2, 4, 6, 7, 7, 8, 8, 9, 9, 11, 11, 13, 13, 15, 15, 15, 17, 17, 17, 20, 20, 21, 21, 23, 23],
    n: [4, 8, 10, 12, 12, 15, 15, 17, 17, 20, 20, 23, 23, 27, 27, 27, 31, 31, 31, 34, 34, 37, 37, 40, 40],
    p: [6, 12, 15, 18, 18, 22, 22, 26, 26, 32, 32, 37, 37, 43, 43, 43, 50, 50, 50, 56, 56, 62, 62, 68, 68],
    r: [10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
    s: [14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252],
    u: [18, 23, 28, 33, 33, 41, 48, 60, 70, 87, 102, 124, 144, 170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540]
  };

  const FIT_CLASSES = [
    'H7', 'H8', 'H9', 'H11', 'G7', 'F8', 'D9', 'K7', 'N7', 'P7',
    'g6', 'h6', 'js6', 'k6', 'm6', 'n6', 'p6', 'r6', 's6', 'f7', 'h7', 'h9', 'h11'
  ];
  const PREFERRED_FITS = [
    { fit: 'H7/g6', name: 'Sliding', use: 'Moves and turns freely and locates accurately; not a free-running journal fit.' },
    { fit: 'H7/h6', name: 'Locational clearance', use: 'Snug location of stationary parts; assembled and taken apart freely.' },
    { fit: 'H7/k6', name: 'Locational transition', use: 'Accurate location; a light tap may be needed.' },
    { fit: 'H7/n6', name: 'Locational transition (tighter)', use: 'More interference than k6 where location matters more than easy removal.' },
    { fit: 'H7/p6', name: 'Locational interference', use: 'Press fit for location; not a heavy drive fit.' },
    { fit: 'H7/r6', name: 'Medium press', use: 'Press or shrink fit for ferrous parts.' },
    { fit: 'H8/f7', name: 'Close running', use: 'Running fit on accurate machines at moderate speeds.' },
    { fit: 'H9/d9', name: 'Free running', use: 'Large clearance; accuracy is not the main aim.' }
  ];

  /* BS 4235-1 — copied from gearboxes/gb-data.js KEYS
   * [over, incl, b, h, t1 shaft, t2 hub, r max, r min, length from, length to] */
  const KEYS = [
    [6, 8, 2, 2, 1.2, 1.0, 0.16, 0.08, 6, 20], [8, 10, 3, 3, 1.8, 1.4, 0.16, 0.08, 6, 36], [10, 12, 4, 4, 2.5, 1.8, 0.16, 0.08, 8, 45],
    [12, 17, 5, 5, 3.0, 2.3, 0.25, 0.16, 10, 56], [17, 22, 6, 6, 3.5, 2.8, 0.25, 0.16, 14, 70], [22, 30, 8, 7, 4.0, 3.3, 0.25, 0.16, 18, 90],
    [30, 38, 10, 8, 5.0, 3.3, 0.40, 0.25, 22, 110], [38, 44, 12, 8, 5.0, 3.3, 0.40, 0.25, 28, 140], [44, 50, 14, 9, 5.5, 3.8, 0.40, 0.25, 36, 160],
    [50, 58, 16, 10, 6.0, 4.3, 0.40, 0.25, 45, 180], [58, 65, 18, 11, 7.0, 4.4, 0.40, 0.25, 50, 200], [65, 75, 20, 12, 7.5, 4.9, 0.60, 0.40, 56, 220],
    [75, 85, 22, 14, 9.0, 5.4, 0.60, 0.40, 63, 250], [85, 95, 25, 14, 9.0, 5.4, 0.60, 0.40, 70, 280], [95, 110, 28, 16, 10.0, 6.4, 0.60, 0.40, 80, 320],
    [110, 130, 32, 18, 11.0, 7.4, 0.60, 0.40, 90, 360], [130, 150, 36, 20, 12.0, 8.4, 1.0, 0.7, 100, 400], [150, 170, 40, 22, 13.0, 9.4, 1.0, 0.7, null, null],
    [170, 200, 45, 25, 15.0, 10.4, 1.0, 0.7, null, null]
  ];
  const KEYLEN = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280, 320, 360, 400];

  /* DIN 471 external: [d1, d2, m min, t, n] from RoyMech groove columns */
  const CIRCLIP_EXT = [
    [3, 2.8, 0.50, 0.10, 0.3], [4, 3.8, 0.50, 0.10, 0.3], [5, 4.8, 0.70, 0.10, 0.3], [6, 5.7, 0.80, 0.15, 0.5],
    [7, 6.7, 0.90, 0.15, 0.5], [8, 7.6, 0.90, 0.20, 0.6], [9, 8.6, 1.10, 0.20, 0.6], [10, 9.6, 1.10, 0.20, 0.6],
    [11, 10.5, 1.10, 0.25, 0.8], [12, 11.5, 1.10, 0.25, 0.8], [13, 12.4, 1.10, 0.30, 0.9], [14, 13.4, 1.10, 0.30, 0.9],
    [15, 14.3, 1.10, 0.35, 1.1], [16, 15.2, 1.10, 0.40, 1.2], [17, 16.2, 1.10, 0.40, 1.2], [18, 17.0, 1.30, 0.50, 1.5],
    [19, 18.0, 1.30, 0.50, 1.5], [20, 19.0, 1.30, 0.50, 1.5], [21, 20.0, 1.30, 0.50, 1.5], [22, 21.0, 1.30, 0.50, 1.5],
    [23, 22.0, 1.30, 0.50, 1.5], [24, 22.9, 1.30, 0.55, 1.7], [25, 23.9, 1.30, 0.55, 1.7], [26, 24.9, 1.30, 0.55, 1.7],
    [27, 25.6, 1.30, 0.70, 2.1], [28, 26.6, 1.60, 0.70, 2.1], [29, 27.6, 1.60, 0.70, 2.1], [30, 28.6, 1.60, 0.70, 2.1],
    [31, 29.3, 1.60, 0.85, 2.6], [32, 30.3, 1.60, 0.85, 2.6], [33, 31.3, 1.60, 0.85, 2.6], [34, 32.3, 1.60, 0.85, 2.6],
    [35, 33.0, 1.60, 1.00, 3.0], [36, 34.0, 1.85, 1.00, 3.0], [37, 35.0, 1.85, 1.00, 3.0], [38, 36.0, 1.85, 1.00, 3.0],
    [39, 37.0, 1.85, 1.00, 3.0], [40, 37.5, 1.85, 1.25, 3.8], [41, 38.5, 1.85, 1.25, 3.8], [42, 39.5, 1.85, 1.25, 3.8],
    [44, 41.5, 1.85, 1.25, 3.8], [45, 42.5, 1.85, 1.25, 3.8], [46, 43.5, 1.85, 1.25, 3.8], [47, 44.5, 1.85, 1.25, 3.8],
    [48, 45.5, 1.85, 1.25, 3.8], [50, 47.0, 2.15, 1.50, 4.5], [52, 49.0, 2.15, 1.50, 4.5], [54, 51.0, 2.15, 1.50, 4.5],
    [55, 52.0, 2.15, 1.50, 4.5], [56, 53.0, 2.15, 1.50, 4.5], [57, 54.0, 2.15, 1.50, 4.5], [58, 55.0, 2.15, 1.50, 4.5],
    [60, 57.0, 2.15, 1.50, 4.5], [62, 59.0, 2.15, 1.50, 4.5], [63, 60.0, 2.15, 1.50, 4.5], [65, 62.0, 2.65, 1.50, 4.5],
    [67, 64.0, 2.65, 1.50, 4.5], [68, 65.0, 2.65, 1.50, 4.5], [70, 67.0, 2.65, 1.50, 4.5], [72, 69.0, 2.65, 1.50, 4.5],
    [75, 72.0, 2.65, 1.50, 4.5], [77, 74.0, 2.65, 1.50, 4.5], [78, 75.0, 2.65, 1.50, 4.5], [80, 76.5, 2.65, 1.75, 5.3],
    [82, 78.5, 2.65, 1.75, 5.3], [85, 81.5, 3.15, 1.75, 5.3], [87, 83.5, 3.15, 1.75, 5.3], [88, 84.5, 3.15, 1.75, 5.3],
    [90, 86.5, 3.15, 1.75, 5.3], [92, 88.5, 3.15, 1.75, 5.3], [95, 91.5, 3.15, 1.75, 5.3], [97, 93.5, 3.15, 1.75, 5.3],
    [98, 94.5, 3.15, 1.75, 5.3], [100, 96.5, 3.15, 1.75, 5.3], [102, 98.0, 4.15, 2.00, 6.0], [105, 101.0, 4.15, 2.00, 6.0],
    [107, 103.0, 4.15, 2.00, 6.0], [108, 104.0, 4.15, 2.00, 6.0], [110, 106.0, 4.15, 2.00, 6.0], [112, 108.0, 4.15, 2.00, 6.0],
    [115, 111.0, 4.15, 2.00, 6.0], [117, 113.0, 4.15, 2.00, 6.0], [118, 114.0, 4.15, 2.00, 6.0], [120, 116.0, 4.15, 2.00, 6.0],
    [122, 118.0, 4.15, 2.00, 6.0], [125, 121.0, 4.15, 2.00, 6.0], [127, 123.0, 4.15, 2.00, 6.0], [128, 124.0, 4.15, 2.00, 6.0],
    [130, 126.0, 4.15, 2.00, 6.0], [132, 128.0, 4.15, 2.00, 6.0], [135, 131.0, 4.15, 2.00, 6.0], [137, 133.0, 4.15, 2.00, 6.0],
    [138, 134.0, 4.15, 2.00, 6.0], [140, 136.0, 4.15, 2.00, 6.0], [142, 138.0, 4.15, 2.00, 6.0], [145, 141.0, 4.15, 2.00, 6.0],
    [147, 143.0, 4.15, 2.00, 6.0], [148, 144.0, 4.15, 2.00, 6.0], [150, 145.0, 4.15, 2.50, 7.5], [152, 147.0, 4.15, 2.50, 7.5],
    [155, 150.0, 4.15, 2.50, 7.5], [157, 152.0, 4.15, 2.50, 7.5], [158, 153.0, 4.15, 2.50, 7.5], [160, 155.0, 4.15, 2.50, 7.5],
    [162, 157.0, 4.15, 2.50, 7.5]
  ];

  /* DIN 472 internal: [d1 bore, d2, m min, t, n]. Omitted the duplicate “62” row
   * whose d2 of 66.0 looks like a 63 mm bore, and rows with missing cells. */
  const CIRCLIP_INT = [
    [8, 8.4, 0.90, 0.20, 0.6], [9, 9.4, 0.90, 0.20, 0.6], [10, 10.4, 1.10, 0.20, 0.6], [11, 11.4, 1.10, 0.20, 0.6],
    [12, 12.5, 1.10, 0.25, 0.8], [13, 13.6, 1.10, 0.30, 0.9], [14, 14.6, 1.10, 0.30, 0.9], [15, 15.7, 1.10, 0.35, 1.1],
    [16, 16.8, 1.10, 0.40, 1.2], [17, 17.8, 1.10, 0.40, 1.2], [18, 19.0, 1.10, 0.50, 1.5], [19, 20.0, 1.10, 0.50, 1.5],
    [20, 21.0, 1.10, 0.50, 1.5], [21, 22.0, 1.10, 0.50, 1.5], [22, 23.0, 1.10, 0.50, 1.5], [23, 24.1, 1.30, 0.55, 1.7],
    [24, 25.2, 1.30, 0.60, 1.8], [25, 26.2, 1.30, 0.60, 1.8], [26, 27.2, 1.30, 0.60, 1.8], [27, 28.4, 1.30, 0.70, 2.1],
    [28, 29.4, 1.30, 0.70, 2.1], [29, 30.4, 1.30, 0.70, 2.1], [30, 31.4, 1.30, 0.70, 2.1], [31, 32.7, 1.30, 0.85, 2.6],
    [32, 33.7, 1.30, 0.85, 2.6], [33, 34.7, 1.30, 0.85, 2.6], [34, 35.7, 1.60, 0.85, 2.6], [35, 37.0, 1.60, 1.00, 3.0],
    [36, 38.0, 1.60, 1.00, 3.0], [37, 39.0, 1.60, 1.00, 3.0], [38, 40.0, 1.60, 1.00, 3.0], [39, 41.0, 1.60, 1.00, 3.0],
    [40, 42.5, 1.85, 1.25, 3.8], [41, 43.5, 1.85, 1.25, 3.8], [42, 44.5, 1.85, 1.25, 3.8], [43, 45.5, 1.85, 1.25, 3.8],
    [44, 46.5, 1.85, 1.25, 3.8], [45, 47.5, 1.85, 1.25, 3.8], [46, 48.5, 1.85, 1.25, 3.8], [47, 49.5, 1.85, 1.25, 3.8],
    [48, 50.5, 1.85, 1.25, 3.8], [50, 53.0, 2.15, 1.50, 4.5], [51, 54.0, 2.15, 1.50, 4.5], [52, 55.0, 2.15, 1.50, 4.5],
    [53, 56.0, 2.15, 1.50, 4.5], [54, 57.0, 2.15, 1.50, 4.5], [55, 58.0, 2.15, 1.50, 4.5], [56, 59.0, 2.15, 1.50, 4.5],
    [57, 60.0, 2.15, 1.50, 4.5], [58, 61.0, 2.15, 1.50, 4.5], [60, 63.0, 2.15, 1.50, 4.5], [62, 65.0, 2.15, 1.50, 4.5],
    [64, 67.0, 2.15, 1.50, 4.5], [65, 68.0, 2.65, 1.50, 4.5], [67, 70.0, 2.65, 1.50, 4.5], [68, 71.0, 2.65, 1.50, 4.5],
    [70, 73.0, 2.65, 1.50, 4.5], [72, 75.0, 2.65, 1.50, 4.5], [75, 78.0, 2.65, 1.50, 4.5], [77, 80.0, 2.65, 1.50, 4.5],
    [78, 81.0, 2.65, 1.50, 4.5], [80, 83.5, 2.65, 1.75, 5.3], [82, 85.5, 2.65, 1.75, 5.3], [83, 86.5, 2.65, 1.75, 5.3],
    [85, 88.5, 3.15, 1.75, 5.3], [87, 90.5, 3.15, 1.75, 5.3], [88, 91.5, 3.15, 1.75, 5.3], [90, 93.5, 3.15, 1.75, 5.3],
    [92, 95.5, 3.15, 1.75, 5.3], [95, 98.5, 3.15, 1.75, 5.3], [97, 100.5, 3.15, 1.75, 5.3], [98, 101.5, 3.15, 1.75, 5.3],
    [100, 103.5, 3.15, 1.75, 5.3], [102, 106.0, 4.15, 2.00, 6.0], [105, 109.0, 4.15, 2.00, 6.0], [107, 111.0, 4.15, 2.00, 6.0],
    [108, 112.0, 4.15, 2.00, 6.0], [110, 114.0, 4.15, 2.00, 6.0], [112, 116.0, 4.15, 2.00, 6.0], [115, 119.0, 4.15, 2.00, 6.0],
    [117, 121.0, 4.15, 2.00, 6.0], [118, 122.0, 4.15, 2.00, 6.0], [120, 124.0, 4.15, 2.00, 6.0], [122, 126.0, 4.15, 2.00, 6.0],
    [125, 129.0, 4.15, 2.00, 6.0], [127, 131.0, 4.15, 2.00, 6.0], [128, 132.0, 4.15, 2.00, 6.0], [130, 134.0, 4.15, 2.00, 6.0],
    [132, 136.0, 4.15, 2.00, 6.0], [135, 139.0, 4.15, 2.00, 6.0], [137, 141.0, 4.15, 2.00, 6.0], [138, 142.0, 4.15, 2.00, 6.0],
    [140, 144.0, 4.15, 2.00, 6.0], [142, 146.0, 4.15, 2.00, 6.0], [145, 149.0, 4.15, 2.00, 6.0], [147, 151.0, 4.15, 2.00, 6.0],
    [148, 152.0, 4.15, 2.00, 6.0], [150, 155.0, 4.15, 2.50, 7.5], [152, 157.0, 4.15, 2.50, 7.5], [155, 160.0, 4.15, 2.50, 7.5],
    [157, 162.0, 4.15, 2.50, 7.5], [158, 163.0, 4.15, 2.50, 7.5], [160, 165.0, 4.15, 2.50, 7.5]
  ];

  /* ISO 261 pitches M3–M64. avoid:true = listed in parentheses in ISO 261. */
  const THREADS = [
    { d: 3, coarse: 0.5, fine: [0.35] }, { d: 3.5, coarse: 0.6, fine: [0.35] },
    { d: 4, coarse: 0.7, fine: [0.5] }, { d: 4.5, coarse: 0.75, fine: [0.5] },
    { d: 5, coarse: 0.8, fine: [0.5] }, { d: 6, coarse: 1, fine: [0.75] },
    { d: 7, coarse: 1, fine: [0.75] }, { d: 8, coarse: 1.25, fine: [1, 0.75] },
    { d: 10, coarse: 1.5, fine: [1.25, 1, 0.75] }, { d: 12, coarse: 1.75, fine: [1.5, 1.25, 1] },
    { d: 14, coarse: 2, fine: [1.5, 1.25, 1], note: 'M14×1.25 is listed for spark plugs only.' },
    { d: 16, coarse: 2, fine: [1.5, 1] }, { d: 18, coarse: 2.5, fine: [2, 1.5, 1] },
    { d: 20, coarse: 2.5, fine: [2, 1.5, 1] }, { d: 22, coarse: 2.5, fine: [2, 1.5, 1] },
    { d: 24, coarse: 3, fine: [2, 1.5, 1] }, { d: 27, coarse: 3, fine: [2, 1.5, 1] },
    { d: 30, coarse: 3.5, fine: [3, 2, 1.5, 1], avoid: [3] },
    { d: 33, coarse: 3.5, fine: [3, 2, 1.5], avoid: [3] },
    { d: 36, coarse: 4, fine: [3, 2, 1.5] }, { d: 39, coarse: 4, fine: [3, 2, 1.5] },
    { d: 42, coarse: 4.5, fine: [4, 3, 2, 1.5], avoid: [4] },
    { d: 45, coarse: 4.5, fine: [4, 3, 2, 1.5], avoid: [4] },
    { d: 48, coarse: 5, fine: [4, 3, 2, 1.5], avoid: [4] },
    { d: 52, coarse: 5, fine: [4, 3, 2, 1.5], avoid: [4] },
    { d: 56, coarse: 5.5, fine: [4, 3, 2, 1.5] }, { d: 60, coarse: 5.5, fine: [4, 3, 2, 1.5] },
    { d: 64, coarse: 6, fine: [4, 3, 2, 1.5] }
  ];

  /* DIN 76-1:2025-10 Form A/B external, ⚠ ZENCNC reproduction.
   * [P, dg offset (d − x), g1A, g1B, g2A, g2B, r] */
  const UNDERCUT = [
    [0.5, 0.8, 1.1, 0.5, 1.8, 1.3, 0.3], [0.6, 1.0, 1.2, 0.6, 2.1, 1.5, 0.3],
    [0.7, 1.1, 1.5, 0.8, 2.5, 1.8, 0.4], [0.75, 1.2, 1.6, 0.9, 2.6, 1.9, 0.4],
    [0.8, 1.3, 1.7, 0.9, 2.8, 2.0, 0.4], [1, 1.6, 2.1, 1.1, 3.5, 2.5, 0.5],
    [1.25, 2.0, 2.7, 1.5, 4.4, 3.1, 0.6], [1.5, 2.3, 3.2, 1.8, 5.3, 3.8, 0.8],
    [1.75, 2.6, 3.9, 2.1, 6.1, 4.4, 0.9], [2, 3.0, 4.5, 2.5, 7.0, 5.0, 1.0],
    [2.5, 3.6, 5.6, 3.2, 8.8, 6.3, 1.3], [3, 4.4, 6.7, 3.7, 10.5, 7.5, 1.5],
    [3.5, 5.0, 7.7, 4.7, 12.3, 9.0, 1.8], [4, 5.7, 9.0, 5.0, 14.0, 10.0, 2.0],
    [4.5, 6.4, 10.5, 5.5, 15.8, 11.3, 2.3], [5, 7.0, 11.5, 6.5, 17.5, 12.5, 2.5],
    [5.5, 7.7, 12.5, 7.5, 19.3, 13.8, 2.8], [6, 8.3, 14.0, 8.0, 21.0, 15.0, 3.0]
  ];

  /* ISO 1035-1:1980 preferred + second preference, merged and sorted */
  const BAR_D = [8, 10, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 32, 34, 35, 36, 38, 40, 42, 45, 47, 48, 50, 52, 55, 60, 63, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200, 220];

  const MATERIALS = [
    { id: 'ss316', name: '316 Stainless Steel', rho: 8000, src: 'bssa' },
    { id: 'ss304', name: '304 Stainless Steel', rho: 7900, src: 'bssa' },
    { id: 'steel', name: 'Mild / carbon steel', rho: 7850, src: 'mesteel' },
    { id: 'alu', name: 'Aluminium', rho: 2700, src: 'en1991' },
    { id: 'brass', name: 'Brass ⚠', rho: 8500, src: 'leea', flag: true },
    { id: 'copper', name: 'Copper ⚠', rho: 8800, src: 'leea', flag: true },
    { id: 'custom', name: 'Custom density…', rho: null, src: '' }
  ];

  const DATA = {
    SOURCES, IT_B, IT, FD_B, ES_NEG, EI_POS, FIT_CLASSES, PREFERRED_FITS,
    KEYS, KEYLEN, CIRCLIP_EXT, CIRCLIP_INT, THREADS, UNDERCUT, BAR_D, MATERIALS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.SHAFT_DATA = DATA;
})(typeof self !== 'undefined' ? self : this);
