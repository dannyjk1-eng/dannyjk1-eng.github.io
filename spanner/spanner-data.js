/* spanner-data.js — every number in Spanner Sizes, with its source (global SPANNER_DATA).
 * Nothing here is invented: each value was read from a table fetched on 8 Dec 2026 (see `sources`).
 * Where only one source could be found, or sources disagree, the row carries a ⚠ note.
 * Lengths: metric rows in mm; inch rows are stored as fraction strings (exact, as the standard prints them)
 * and converted with 1 in = 25.4 mm (exact) in spanner-logic.js. Whitworth/BA widths are decimal inches.
 */
(function (root) {
  'use strict';

  const sources = {
    iso4014: { t: 'ISO 4014:2022 Hexagon head bolts (public preview): M1.6–M24 widths across flats', u: 'https://cdn.standards.iteh.ai/samples/72579/81f2b1e966b440d7a25f6734e508ea48/ISO-4014-2022.pdf' },
    hbs: { t: 'HBS: DIN 934 / ISO 4032 hexagon nuts datasheet', u: 'https://hbsfasteners.nl/assets/tds/hbs-tds-din-934-iso-4032.pdf' },
    datumnut: { t: 'datumcalc: DIN 934 / ISO 4032 hex nut dimensions M1.6–M64', u: 'https://datumcalc.com/hex-nut-dimensions/' },
    utilnut: { t: 'utilunit: metric hex nut dimensions (ISO 4032, DIN 934)', u: 'https://utilunit.com/hex-nuts/' },
    utilbolt: { t: 'utilunit: metric hex bolt dimensions (ISO 4014/4017, DIN 931/933)', u: 'https://utilunit.com/hex-bolts/' },
    datumbolt: { t: 'datumcalc: DIN 933 / ISO 4017 hex bolt dimensions', u: 'https://datumcalc.com/hex-bolt-dimensions/' },
    relindia: { t: 'REL: hex nuts, metric (ISO 4032 / DIN 934)', u: 'https://relindia.com/downloads/standards/hex-nuts-metric.pdf' },
    iso4775: { t: 'ISO 4775:1984 Hexagon nuts for high-strength structural bolting, large width across flats (public preview)', u: 'https://cdn.standards.iteh.ai/samples/10753/d5aa87656d1744d2b57e82c71996197a/ISO-4775-1984.pdf' },
    en14399: { t: 'BS EN 14399-4:2015 High-strength structural bolting, system HV (Tables 2 and 4, and the note on M12 and M20)', u: 'https://pppars.com/wp-content/uploads/2021/01/BS-EN-14399-4-2015.pdf' },
    andrews: { t: 'Andrews Fasteners: BS EN 14399-4 basic nuts dimensions (HV nuts)', u: 'https://andrewsfasteners.uk/standards/en-14399-4-basic-nuts-dimensions-hv-nuts/' },
    iso4762: { t: 'ISO 4762:2004 Hexagon socket head cap screws (public preview)', u: 'https://preview.sist.si/sist-preview/34460/06335046afaf46fb8e84d91a3eda001d/ISO-4762-2004.pdf' },
    fasteu: { t: 'fasteners.eu: ISO 4762 table (socket size s, M1.6–M64)', u: 'https://www.fasteners.eu/standards/ISO/4762' },
    datumshcs: { t: 'datumcalc: DIN 912 / ISO 4762 dimensions', u: 'https://datumcalc.com/socket-head-cap-screw-dimensions/' },
    hexvaro: { t: 'HEXVARO: DIN 912 / ISO 4762 dimensions and hex key sizes', u: 'https://www.hexvaro.com/resources/din-912-socket-head-cap-screw-dimensions/' },
    iso7380: { t: 'ISO 7380-1:2022 Hexagon socket button head screws (public preview)', u: 'https://cdn.standards.iteh.ai/samples/78699/a175805085534f98983d6c8aa583a5b0/ISO-7380-1-2022.pdf' },
    normtorial: { t: 'normtorial: ISO 10642 countersunk socket screw dimensions M3–M20', u: 'https://normtorial.com/screws/iso-10642/' },
    calibr: { t: 'calibr.pro: bolt head size chart (ISO/DIN, flange bolts, inch heads, hex keys)', u: 'https://calibr.pro/tables/bolt-head-size-chart/' },
    iso14579: { t: 'ISO 14579:2011 Hexalobular socket head cap screws (public preview): socket no. per thread', u: 'https://cdn.standards.iteh.ai/samples/56455/12ad7960b6da426593b3a6a783c47b84/ISO-14579-2011.pdf' },
    westtx: { t: 'Westfield Fasteners: Torx head cap screws (ISO 14579) datasheet', u: 'https://www.westfieldfasteners.co.uk/Datasheets/ScrewBolt_TXCap_M.pdf' },
    monge: { t: 'Monge: ISO 261 fine pitches by thread size (M3 and up)', u: 'https://dima-fomin.pl/en/library/standards/iso-261-fine' },
    engwiki: { t: 'EngineeringWiki: ISO metric threads (coarse and fine pitches)', u: 'https://engineeringwiki.org/tables/metric-threads' },
    bs1083: { t: 'BS 1083:1965 Precision hexagon bolts, screws and nuts (B.S.W. & B.S.F.): scanned standard, Table 1 (rows 1/4–1/2 read directly)', u: 'https://jl-fasteners.com/pic/1/BS1083%20Bolts_Screws_Nuts.pdf' },
    intafast: { t: 'Intafast: BS 1083 BSW/BSF hexagon bolts & setscrews (width across flats, TPI)', u: 'https://www.intafast.com/wp-content/uploads/2019/09/BS1083_BSW_BSF_BOLT_SETS.pdf' },
    tightenup: { t: 'Tighten-Up Ltd: technical data, Whitworth & BSF hexagons BS 1083', u: 'https://tightenup.co.uk/technical-data/' },
    wiki: { t: 'Wikipedia: British Standard Whitworth (spanner size section; hex head sizes BS 190 vs BS 1083)', u: 'https://en.wikipedia.org/wiki/British_Standard_Whitworth' },
    eicacimp: { t: 'EICAC: imperial bolt size chart (BS 916:1953 hexagon head, BSW/BSF)', u: 'https://eicac.co.uk/imperial-bolt-dimensions/' },
    eicacspan: { t: 'EICAC: spanner size comparison chart (jaw sizes and markings)', u: 'https://eicac.co.uk/spanner-size-comparison-chart/' },
    mlc: { t: 'MLC UK: spanner and socket size chart (Whitworth, BSF and BA markings)', u: 'https://mlc.org.uk/guides/spanner-size-chart' },
    westunc: { t: 'Westfield Fasteners: ASME B18.2.2 UNC full hex nuts (Table 1)', u: 'https://www.westfieldfasteners.co.uk/Standards/Nut-Hex-UNCoarse.html' },
    brass1822: { t: 'Brassland: ASME B18.2.2 hex nut dimensions chart', u: 'https://brassland.com/resources/tools/asme-b18-2-2-hex-nut-dimensions/' },
    taurus: { t: 'Taurusfix: ASME B18.2.2 hex nut dimensions (UNC and UNF rows)', u: 'https://taurusfix.com/standards/asme-b18-2-2' },
    hanover: { t: 'Hanover Fasteners: hex cap screw data sheet, ASME B18.2.1', u: 'https://hanoverfasteners.com/wp-content/uploads/2025/10/Hex-Cap-Screw-Data-Sheet-Inch.pdf' },
    fastenit7: { t: 'fasten.it: ASME B18.2.1 Table 7, heavy hex screws', u: 'https://www.fasten.it/en/norms/norm/asme_b18.2.1_table_7' },
    brass1863: { t: 'Brassland: ASME B18.6.3 machine screw nut dimensions', u: 'https://brassland.com/resources/tools/asme-b18-6-3-machine-screw-nut-dimensions/' },
    packer: { t: 'Packer Fastener: machine screw nuts', u: 'https://packerfastener.com/technical/nuts/machnut.html' },
    arun: { t: 'Arun Fasteners: BA brass hex full nuts (BA size, pitch, diameter, spanner mm)', u: 'https://arunfasteners.co.uk/ba-brass-hex-full-nuts/' },
    eicacba: { t: 'EICAC: British Association fastener dimensions (BS 93 hex head and full nut)', u: 'https://eicac.co.uk/british-association-fastener-dimensions/' },
    fdba: { t: 'Fastenerdata: BA hexagon full nut BS 57', u: 'https://www.fastenerdata.co.uk/fasteners/nuts/hexagon-full/ba/ba-hexagon-full-nut-grade-a-steel-bs57.html' },
    eugene: { t: 'Eugene Fastener: socket screw hex key size chart (inch)', u: 'https://www.eugenefast.com/home/page/resources/socket-screw-torque-hex-key-chart' },
    hexfast: { t: 'HexFastener: socket head cap screw dimensions (inch series, hex key J)', u: 'https://hexfastener.com/pages/socket-cap-screw-cad-drawing' },
  };

  /* ---------- Metric ----------
   * d, P (coarse pitch), ISO AF, DIN AF, non-preferred(1), fine pitches (ISO 261), cap key (ISO 4762),
   * button key (ISO 7380-1), countersunk key (ISO 10642), Torx socket no. (ISO 14579), heavy ISO 4775 AF, heavy EN 14399-4 AF */
  const MR = [
    ['M1.6', 0.35, 3.2, 3.2, 0, [], 1.5, null, null, null, null, null],
    ['M2', 0.4, 4, 4, 0, [], 1.5, null, null, 6, null, null],
    ['M2.5', 0.45, 5, 5, 0, [], 2, null, null, 8, null, null],
    ['M3', 0.5, 5.5, 5.5, 0, [0.35], 2.5, 2, 2, 10, null, null],
    ['M3.5', 0.6, 6, 6, 1, [0.35], null, null, null, null, null, null],
    ['M4', 0.7, 7, 7, 0, [0.5], 3, 2.5, 2.5, 20, null, null],
    ['M5', 0.8, 8, 8, 0, [0.5], 4, 3, 3, 25, null, null],
    ['M6', 1, 10, 10, 0, [0.75], 5, 4, 4, 30, null, null],
    ['M7', 1, 11, 11, 1, [0.75], null, null, null, null, null, null],
    ['M8', 1.25, 13, 13, 0, [1, 0.75], 6, 5, 5, 45, null, null],
    ['M10', 1.5, 16, 17, 0, [1.25, 1, 0.75], 8, 6, 6, 50, null, null],
    ['M12', 1.75, 18, 19, 0, [1.5, 1.25, 1], 10, 8, 8, 55, 21, 22],
    ['M14', 2, 21, 22, 1, [1.5, 1.25, 1], 12, null, null, 60, null, null],
    ['M16', 2, 24, 24, 0, [1.5, 1], 14, 10, 10, 70, 27, 27],
    ['M18', 2.5, 27, 27, 1, [2, 1.5, 1], null, null, null, 80, null, null],
    ['M20', 2.5, 30, 30, 0, [2, 1.5, 1], 17, null, 12, 90, 34, 32],
    ['M22', 2.5, 34, 32, 1, [2, 1.5, 1], null, null, null, null, 36, 36],
    ['M24', 3, 36, 36, 0, [2, 1.5, 1], 19, null, null, null, 41, 41],
    ['M27', 3, 41, 41, 1, [2, 1.5, 1], null, null, null, null, 46, 46],
    ['M30', 3.5, 46, 46, 0, [3, 2, 1.5, 1], 22, null, null, null, 50, 50],
    ['M33', 3.5, 50, 50, 1, [3, 2, 1.5], null, null, null, null, null, null],
    ['M36', 4, 55, 55, 0, [3, 2, 1.5], 27, null, null, null, 60, 60],
    ['M39', 4, 60, 60, 1, [3, 2, 1.5], null, null, null, null, null, null],
    ['M42', 4.5, 65, 65, 0, [4, 3, 2, 1.5], 32, null, null, null, null, null],
    ['M45', 4.5, 70, 70, 1, [4, 3, 2, 1.5], null, null, null, null, null, null],
    ['M48', 5, 75, 75, 0, [4, 3, 2, 1.5], 36, null, null, null, null, null],
    ['M52', 5, 80, 80, 1, [4, 3, 2, 1.5], null, null, null, null, null, null],
    ['M56', 5.5, 85, 85, 0, [4, 3, 2, 1.5], 41, null, null, null, null, null],
    ['M60', 5.5, 90, 90, 1, [4, 3, 2, 1.5], null, null, null, null, null, null],
    ['M64', 6, 95, 95, 0, [4, 3, 2, 1.5], 46, null, null, null, null, null],
  ];
  const metric = MR.map((r) => ({
    d: r[0], p: r[1], iso: r[2], din: r[3], np: !!r[4], fine: r[5],
    key: r[6], btn: r[7], csk: r[8], torx: r[9] == null ? null : 'T' + r[9],
    heavyIso: r[10], heavyEn: r[11],
  }));
  const metricNotes = {
    M7: 'Bolt heads only (ISO 4014, second-choice size); not in the ISO 4032 nut table.',
    M10: 'ISO 16 mm, old DIN 17 mm. A 17 mm spanner is 1 mm loose on an ISO head.',
    M12: 'ISO 18 mm, old DIN 19 mm. Heavy hex (HV): 21 mm to ISO 4775, 22 mm to EN 14399-4.',
    M14: 'ISO 21 mm, old DIN 22 mm.',
    M20: 'Heavy hex (HV): 34 mm to ISO 4775, but 32 mm to EN 14399-4 (current UK/EU structural bolting). Check the head.',
    M22: 'ISO 34 mm but old DIN 32 mm: here ISO is the larger one. Heavy hex 36 mm.',
  };
  /* Hexagon flange-head bolts (not pipe-flange bolting): wrench size s, mm. Single source (calibr.pro). */
  const flangeHead = [
    ['M5', 8, 8, 7], ['M6', 10, 10, 8], ['M8', 13, 13, 10], ['M10', 16, 15, 13], ['M12', 18, 16, 15], ['M16', 24, 21, 21],
  ].map((r) => ({ d: r[0], en1665: r[1], din6921: r[2], iso4162: r[3] }));

  /* ---------- Whitworth / BSF ----------
   * size, BSW tpi, BSF tpi, original hexagon AF in (BS 190 / BS 916:1953 pattern), BS 1083 hexagon AF in, note */
  const WR = [
    ['1/8', null, null, 0.338, null, 'One spanner chart also marks this jaw "3/16 BSF"; the BS 1083 table has no 3/16 size. ⚠'],
    ['3/16', null, null, 0.445, null, ''],
    ['1/4', 20, 26, 0.525, 0.445, ''],
    ['5/16', 18, 22, 0.600, 0.525, ''],
    ['3/8', 16, 20, 0.710, 0.600, ''],
    ['7/16', 14, 18, 0.820, 0.710, ''],
    ['1/2', 12, 16, 0.920, 0.820, ''],
    ['9/16', 12, 16, 1.010, 0.920, ''],
    ['5/8', 11, 14, 1.100, 1.010, ''],
    ['11/16', null, null, 1.200, 1.100, 'The 1.100 in BS-pattern jaw is a BSF size taken from two spanner charts; it is not in the BS 1083 dimension table. ⚠'],
    ['3/4', 10, 12, 1.300, 1.200, ''],
    ['13/16', null, null, 1.390, null, 'Original-hex width from one spanner chart only. ⚠'],
    ['7/8', 9, 11, 1.480, 1.300, ''],
    ['15/16', null, null, 1.580, null, 'Original-hex width from one spanner chart only. ⚠'],
    ['1', 8, 10, 1.670, 1.480, ''],
    ['1-1/8', 7, 9, 1.860, 1.670, ''],
    ['1-1/4', 7, 9, 2.050, 1.860, ''],
    ['1-3/8', null, 8, 2.220, 2.050, 'BSF only (no BSW 1-3/8 in BS 1083). Original-hex width from one spanner chart only. ⚠'],
    ['1-1/2', 6, 8, 2.410, 2.220, 'Original-hex width from one source only (Wikipedia BS 190 table). ⚠'],
    ['1-3/4', 5, 7, 2.760, 2.580, ''],
    ['2', 4.5, 7, 3.150, 2.760, 'Original-hex width from one source only (Wikipedia BS 190 table). ⚠'],
  ];
  const whit = WR.map((r) => ({ size: r[0], tpiW: r[1], tpiF: r[2], orig: r[3], bs1083: r[4], note: r[5] }));

  /* ---------- UNC / UNF (ASME B18.2.2 nut, ASME B18.2.1 hex bolt / cap screw, B18.2.1 Table 7 heavy hex) ----------
   * size, UNC tpi, UNF tpi, nut AF, hex bolt/cap screw AF, heavy hex AF */
  const UR = [
    ['1/4', 20, 28, '7/16', '7/16', null],
    ['5/16', 18, 24, '1/2', '1/2', null],
    ['3/8', 16, 24, '9/16', '9/16', null],
    ['7/16', 14, 20, '11/16', '5/8', null],
    ['1/2', 13, 20, '3/4', '3/4', '7/8'],
    ['9/16', 12, 18, '7/8', '13/16', null],
    ['5/8', 11, 18, '15/16', '15/16', '1-1/16'],
    ['3/4', 10, 16, '1-1/8', '1-1/8', '1-1/4'],
    ['7/8', 9, 14, '1-5/16', '1-5/16', '1-7/16'],
    ['1', 8, 12, '1-1/2', '1-1/2', '1-5/8'],
    ['1-1/8', 7, 12, '1-11/16', '1-11/16', '1-13/16'],
    ['1-1/4', 7, 12, '1-7/8', '1-7/8', '2'],
    ['1-3/8', 6, 12, '2-1/16', '2-1/16', '2-3/16'],
    ['1-1/2', 6, 12, '2-1/4', '2-1/4', '2-3/8'],
    ['1-3/4', 5, null, '2-5/8', '2-5/8', null],
    ['2', 4.5, null, '3', '3', null],
  ];
  const unified = UR.map((r) => ({ size: r[0], unc: r[1], unf: r[2], nut: r[3], bolt: r[4], heavy: r[5] }));
  const unifiedNotes = {
    '7/16': 'Cap screw / hex bolt head 5/8, but the nut is 11/16: two spanners for one thread size.',
    '9/16': 'Cap screw / hex bolt head 13/16, but the nut is 7/8: two spanners for one thread size.',
  };

  /* Machine-screw nuts (ASME B18.6.3): size, hex nut AF, UNC tpi, UNF tpi (tpi only where a fetched table gives it) */
  const SR = [
    ['#0', '5/32', null, 80], ['#1', '5/32', null, null], ['#2', '3/16', 56, 64], ['#3', '3/16', 48, 56], ['#4', '1/4', 40, 48],
    ['#5', '5/16', null, null], ['#6', '5/16', 32, 40], ['#8', '11/32', 32, 36], ['#10', '3/8', 24, 32], ['#12', '7/16', null, null],
  ];
  const small = SR.map((r) => ({ size: r[0], nut: r[1], unc: r[2], unf: r[3] }));

  /* ---------- BA (BS 57 nuts / BS 93 bolts) ----------
   * BA no., pitch mm, major dia mm, AF mm (Arun / MLC), AF in (EICAC BS 93), note */
  const BR = [
    [0, 1.00, 6.0, 10.5, 0.413, ''],
    [1, 0.90, 5.3, 9.275, 0.365, ''],
    [2, 0.81, 4.7, 8.225, 0.324, ''],
    [3, 0.73, 4.1, 7.175, 0.282, 'BS 57 nut table (Fastenerdata) prints 0.280 in (7.11 mm); the other sources give 0.282 in. ⚠'],
    [4, 0.66, 3.6, 6.3, 0.248, ''],
    [5, 0.59, 3.2, 5.6, 0.220, 'BS 57 nut table (Fastenerdata) prints 0.217 in (5.51 mm); the other sources give 0.220 in. ⚠'],
    [6, 0.53, 2.8, 4.9, 0.193, ''],
    [7, 0.48, 2.5, 4.375, 0.172, ''],
    [8, 0.43, 2.2, 3.85, 0.152, ''],
    [9, 0.39, 1.9, 3.325, 0.131, ''],
    [10, 0.35, 1.7, 2.975, 0.117, ''],
  ];
  const ba = BR.map((r) => ({ n: r[0], pitch: r[1], dia: r[2], mm: r[3], inch: r[4], note: r[5] }));

  /* ---------- Extra spanner jaws (spanner chart, EICAC) — spanners that exist but are not a bolt AF above ---------- */
  const extraMetricSpanners = [3.2, 4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 32, 34, 36, 38, 41, 46, 50, 55, 60];
  const extraAfSpanners = ['5/32', '3/16', '7/32', '15/64', '1/4', '9/32', '5/16', '11/32', '3/8', '7/16', '1/2', '9/16', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16', '1', '1-1/16', '1-1/8', '1-1/4', '1-5/16', '1-7/16', '1-1/2', '1-5/8', '1-11/16', '1-13/16', '1-7/8', '2', '2-1/16', '2-3/16', '2-1/4'];

  /* ---------- Imperial hex keys (socket head cap screws): size, UNC/UNF tpi text, key (in) ---------- */
  const KR = [
    ['#0', '—/80', '0.050'], ['#2', '56/64', '5/64'], ['#3', '48/56', '5/64'], ['#4', '40/48', '3/32'], ['#6', '32/40', '7/64'],
    ['#8', '32/36', '9/64'], ['#10', '24/32', '5/32'], ['1/4', '20/28', '3/16'], ['5/16', '18/24', '1/4'], ['3/8', '16/24', '5/16'],
    ['7/16', '14/20', '3/8'], ['1/2', '13/20', '3/8'], ['5/8', '11/18', '1/2'], ['3/4', '10/16', '5/8'], ['7/8', '9/14', '3/4'],
    ['1', '8/12', '3/4'], ['1-1/8', '7/12', '7/8'], ['1-1/4', '7/12', '7/8'], ['1-3/8', '6/12', '1'], ['1-1/2', '6/12', '1'],
  ];
  const inchKeys = KR.map((r) => ({ size: r[0], tpi: r[1], key: r[2] }));

  const gaps = [
    'Torx sizes for button and countersunk screws, set-screw (grub screw) keys, DIN 7984 low-head keys, twelve-point and security heads: not covered (no table fetched).',
    'Whitworth: BS 1083 widths for 1-5/8 in and above (apart from 1-3/4 and 2 in) and original-hex widths above 2 in: not covered.',
    'BA: 11BA and 12BA: not covered. BS 1768 Unified hexagons (British-made UNC/UNF): not covered.',
    'Machine-screw nuts at 1/4–3/8 in (ASME B18.6.3) are left out: two sources disagree. ASME B18.2.2 nut widths are used for those sizes.',
    'Fine-pitch lists start at M3 (the ISO 261 table fetched begins there).',
    'ASME B18.2.1 Table 7 shows a 3/8 in heavy hex row in one source (11/16 in) but a second source has no such row, so it is left out.',
  ];

  root.SPANNER_DATA = { sources, metric, metricNotes, flangeHead, whit, unified, unifiedNotes, small, ba, extraMetricSpanners, extraAfSpanners, inchKeys, gaps };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SPANNER_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
