/* gb-data.js — sourced tables for Gearboxes (global GB_DATA).
 * Every number here comes from a fetched source listed in SOURCES (ids in [brackets]).
 * ⚠ in a note = maker-varying, partial, derived or unconfirmed value; the note says what to check.
 */
(function () {
  const SOURCES = [
    { id: 'SEWLUB', t: 'SEW-EURODRIVE — Lubricant approvals for SEW drives, 01 751 28 04 (Feb 2024) (oil types and ISO VG by gear unit series and ambient temperature, NBR/FKM seal temperature limits, food-grade H1 options, "do not mix synthetic and mineral")', u: 'https://media.sew-eurodrive.com/sew_master/media/sew-eurodrive/pdf/produkte-1/schmierstoffe/017512804-en.pdf' },
    { id: 'SEWEFF', t: 'SEW-EURODRIVE — Efficiency of R, F, K gear units (98 % 1-stage, 97 % 2-stage, 96 % 3-stage)', u: 'https://download.sew-eurodrive.com/download/html/33346739/en-EN/891277287548168610059.html' },
    { id: 'SEWEFFSW', t: 'SEW-EURODRIVE — Efficiency of S and W (helical-worm, SPIROPLAN) gear units', u: 'https://download.sew-eurodrive.com/download/html/33348626/en-EN/55361757579.html' },
    { id: 'SEWRUN', t: 'SEW-EURODRIVE — Run-in phase (efficiency reduction of new worm units, about 48 h)', u: 'https://download.sew-eurodrive.com/download/html/33346739/en-EN/891278170748168608523.html' },
    { id: 'SEWSF', t: 'SEW-EURODRIVE — Application service factor fB (hours/day, switching frequency Z, load classifications I–III)', u: 'https://download.sew-eurodrive.com/download/html/33346739/en-EN/4007542375551665968267.html' },
    { id: 'AGMASF', t: 'Superior Gearbox — Service factors for enclosed gear drives (AGMA-style tables by load and hours, and by application)', u: 'https://www.superiorgearbox.com/products/worm-gear/industrial-worm-gear-reducers/variodrive/variodrive-service-factors-for-enclosed-gear-drives-by-application/' },
    { id: 'KHK', t: 'KHK Gears — Gear technical reference: Calculation of Gear Dimensions (module, reference diameter, tip/root diameter, centre distance, helical gears)', u: 'https://khkgears.net/new/gear_knowledge/gear_technical_reference/calculation_gear_dimensions.html' },
    { id: 'KHKMOD', t: 'KHK Gears — Know about parameters that determine gear shapes (m = d / z; module values I and II series, JIS B 1701-2017)', u: 'https://khkgears.net/new/gear_knowledge/the-first-step-of-mechanism-design-using-gears/know-about-parameters-that-determine-gear-shapes.html' },
    { id: 'RMWORM', t: 'RoyMech — Worm Gears (ratio range, efficiency range, self-locking caution, lead angle)', u: 'https://roymech.org/Useful_Tables/Drive/Worm_Gears' },
    { id: 'OND', t: 'Ondrives — Precision Gears Technical (worm efficiency η = tan λ / tan(λ + ρ), sliding velocity, coefficient of friction table for mineral oil)', u: 'https://ondrives.com/images/uploaded/Precision%20Gears%20Technical.pdf' },
    { id: 'RMKEY', t: 'RoyMech — BS 4235-1 Parallel Key and Keyway Dimensions (b × h, t1, t2, r, tolerances, standard lengths)', u: 'https://www.roymech.co.uk/Useful_Tables/Keyways/keyways.htm' },
    { id: 'ELESA', t: 'Elesa+Ganter — DIN 6885/1 Keyways technical data (cross-check of keyway depths to 50 mm)', u: 'https://www.elesa-ganter.nl/static/uploads-cms2/DIN6885_Keyways_EN.pdf' },
    { id: 'DICHT', t: 'Hänssler (dicht.de) — DIN 3760 glossary (types A/AS/B/BS/C/CS, ISO 6194-1, NBR/FKM/PTFE, shaft and housing reference values)', u: 'https://www.dicht.de/en/sealing-technology/glossary/din-3760/' },
    { id: 'VCORE', t: 'Vessel Core — Oil seal size and type reader: DIN 3760 (size order shaft × bore × width, type letters, makers’ codes)', u: 'https://vesselcore.eu/oil-seal-size-reader' },
    { id: 'SKFLIST', t: 'SKF HMS5 RG radial shaft seal range (NBR, DIN 3760 / ISO 6194-1), as listed by ConCar-Shop (SKF reseller)', u: 'https://www.concar-shop.de/shop/en/seals/skf-radial-shaft-seals/skf-radial-shaft-seals-hms5/skf-radial-shaft-seals-seal-design-hms5-rg.html' },
    { id: 'SKFINST', t: 'SKF — Seal installation, general industrial applications', u: 'https://www.skf.com/us/products/industrial-seals/power-transmission-seals/radial-shaft-seals/seal-installation-general-industrial-applications' },
    { id: 'TOTAL', t: 'TotalEnergies Lubricants — Can gearbox oils be mixed together? (PAG / polyglycol warning)', u: 'https://lubricants.totalenergies.com/faq/application-facts/can-gearbox-oils-be-mixed-together' },
    { id: 'NSF', t: 'NSF — What makes a lubricant a food-grade lubricant (H1, 21 CFR 178.3570, 10 ppm)', u: 'https://www.nsf.org/knowledge-library/food-grade-lubricants-registrations' },
    { id: 'ML', t: 'Machinery Lubrication — How to Analyze Gear Failures (R. Errichello and J. Muller, Geartech)', u: 'https://www.machinerylubrication.com/Read/150/gear-failures' },
    { id: 'GT', t: 'Gear Technology — Gear Mesh Assembly (R. Wasilewski, Arrow Gear, May 2015): backlash and contact pattern checks', u: 'https://www.geartechnology.com/gear-mesh-assembly' },
    { id: 'CF', t: 'Checkfluid — Gearbox Sampling Tips (sampling location, valves, desiccant breathers)', u: 'https://www.checkfluid.com/pages.php?CDpath=52_69&pID=143' },
    { id: 'LOVEJOY', t: 'Lovejoy (Timken) — Sorting Out Flexible Couplings (elastomeric and metallic coupling families)', u: 'https://www.lovejoy-inc.com/resources/technical-articles/sorting-out-flexible-couplings/' },
    { id: 'FLUKE', t: 'Fluke 830 Laser Shaft Alignment Tool — Users Manual, Suggested shaft alignment tolerances (short flexible couplings, soft foot)', u: 'https://www.easymanua.ls/fluke/830/manual?p=144' },
    { id: 'ERG', t: 'Ergenc — Table: alignment tolerances for couplings (indicative, plus soft foot and thermal growth notes)', u: 'https://www.ergenc.com/en/kennis/tables/table-alignment-tolerances-for-couplings/' },
    { id: 'ACOEM', t: 'Acoem USA — Dial indicator alignment (rim-face and reverse dial methods)', u: 'https://acoem.us/resources/dial-indicator/' },
  ];

  // BS 4235-1 parallel keys [RMKEY]; to 50 mm cross-checked against DIN 6885/1 [ELESA].
  // [over, incl, b, h, t1 shaft, t2 hub, r max, r min, length from, length to (null = not listed)]
  const KEYS = [
    [6, 8, 2, 2, 1.2, 1.0, 0.16, 0.08, 6, 20], [8, 10, 3, 3, 1.8, 1.4, 0.16, 0.08, 6, 36], [10, 12, 4, 4, 2.5, 1.8, 0.16, 0.08, 8, 45],
    [12, 17, 5, 5, 3.0, 2.3, 0.25, 0.16, 10, 56], [17, 22, 6, 6, 3.5, 2.8, 0.25, 0.16, 14, 70], [22, 30, 8, 7, 4.0, 3.3, 0.25, 0.16, 18, 90],
    [30, 38, 10, 8, 5.0, 3.3, 0.40, 0.25, 22, 110], [38, 44, 12, 8, 5.0, 3.3, 0.40, 0.25, 28, 140], [44, 50, 14, 9, 5.5, 3.8, 0.40, 0.25, 36, 160],
    [50, 58, 16, 10, 6.0, 4.3, 0.40, 0.25, 45, 180], [58, 65, 18, 11, 7.0, 4.4, 0.40, 0.25, 50, 200], [65, 75, 20, 12, 7.5, 4.9, 0.60, 0.40, 56, 220],
    [75, 85, 22, 14, 9.0, 5.4, 0.60, 0.40, 63, 250], [85, 95, 25, 14, 9.0, 5.4, 0.60, 0.40, 70, 280], [95, 110, 28, 16, 10.0, 6.4, 0.60, 0.40, 80, 320],
    [110, 130, 32, 18, 11.0, 7.4, 0.60, 0.40, 90, 360], [130, 150, 36, 20, 12.0, 8.4, 1.0, 0.7, 100, 400], [150, 170, 40, 22, 13.0, 9.4, 1.0, 0.7, null, null],
    [170, 200, 45, 25, 15.0, 10.4, 1.0, 0.7, null, null], [200, 230, 50, 28, 17.0, 11.4, 1.0, 0.7, null, null], [230, 260, 56, 32, 20.0, 12.4, 1.6, 1.2, null, null],
    [260, 290, 63, 32, 20.0, 12.4, 1.6, 1.2, null, null], [290, 330, 70, 36, 22.0, 14.4, 1.6, 1.2, null, null], [330, 380, 80, 40, 25.0, 15.4, 2.5, 2.0, null, null],
    [380, 440, 90, 45, 28.0, 17.4, 2.5, 2.0, null, null], [440, 500, 100, 50, 31.0, 19.5, 2.5, 2.0, null, null],
  ];
  // keyway width tolerances by width band [RMKEY]: free (shaft H9 / hub D10), normal (shaft N9 / hub Js9), close (P9 both)
  const KEYTOL = [
    [2, 3, '+0.025/0', '+0.060/+0.020', '−0.004/−0.029', '±0.012', '−0.006/−0.031'],
    [4, 6, '+0.030/0', '+0.078/+0.030', '0/−0.030', '±0.015', '−0.012/−0.042'],
    [8, 10, '+0.036/0', '+0.098/+0.040', '0/−0.036', '±0.018', '−0.015/−0.051'],
    [12, 18, '+0.043/0', '+0.120/+0.050', '0/−0.043', '±0.021', '−0.018/−0.061'],
    [20, 28, '+0.052/0', '+0.149/+0.065', '0/−0.052', '±0.026', '−0.022/−0.074'],
    [32, 50, '+0.062/0', '+0.180/+0.080', '0/−0.062', '±0.031', '−0.026/−0.088'],
    [56, 80, '+0.074/0', '+0.220/+0.100', '0/−0.074', '±0.037', '−0.032/−0.106'],
    [90, 100, '+0.087/0', '+0.260/+0.120', '0/−0.087', '±0.043', '−0.037/−0.124'],
  ];
  const KEYLEN = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250, 280, 320, 360, 400];

  // SKF HMS5 RG (NBR, no dust lip) sizes d x D x b in mm [SKFLIST]. ⚠ One maker's range as listed by a reseller, not the full catalogue.
  const SEALS = '6x16x5 6x16x7 6x22x7 7x16x7 7x22x7 8x18x5 8x18x7 8x22x7 8x24x7 9x22x7 10x19x7 10x20x6 10x20x7 10x22x7 10x24x7 10x25x7 10x26x7 12x19x5 12x22x5 12x22x6 12x22x7 12x24x7 12x25x7 12x28x7 12x30x7 12x32x7 13x26x7 14x24x7 14x25x5 14x28x7 14x30x7 15x24x7 15x25x5 15x25x6 15x26x7 15x30x7 15x32x7 15x35x7 15x40x10 16x24x7 16x28x7 16x30x7 16x32x7 16x35x7 17x28x7 17x29x5 17x30x7 17x32x7 17x35x7 17x40x7 17x40x10 18x28x7 18x30x6 18x30x7 18x32x7 18x35x7 18x40x7 19x30x7 19x30x8 19x32x7 19x42x6 20x30x5 20x30x7 20x32x7 20x34x7 20x35x6 20x35x7 20x35x8 20x35x10 20x36x7 20x38x7 20x40x7 20x40x10 20x42x10 20x42x7 20x47x7 20x47x10 20x52x7 20x52x10 21x35x7 22x32x7 22x35x7 22x36x7 22x38x8 22x40x7 22x40x10 22x42x10 22x47x7 23x40x10 24x35x7 24x37x7 24x40x7 24x42x8 24x47x7 25x35x6 25x35x7 25x37x5 25x37x6 25x37x7 25x38x7 25x40x5 25x40x7 25x40x8 25x40x10 25x42x10 25x42x6 25x42x7 25x45x7 25x45x8 25x45x10 25x46x7 25x47x7 25x47x10 25x50x10 25x52x10 25x52x7 25x52x8 25x62x7 25x62x8 25x62x10 25x72x7 26x37x7 26x38x5 26x38x7 26x42x7 26x47x7 27x37x7 27x42x10 27x43x7 27x47x10 28x38x7 28x38x8 28x40x7 28x40x8 28x42x7 28x42x8 28x44x6 28x45x8 28x47x7 28x47x10 28x52x7 28x52x10 30x40x7 30x42x6 30x42x7 30x42x8 30x44x7 30x45x7 30x45x8 30x46x7 30x47x6 30x47x7 30x47x8 30x47x10 30x48x8 30x50x7 30x50x8 30x50x10 30x52x7 30x52x8 30x52x10 30x55x7 30x55x10 30x62x7 30x62x10 30x72x10 32x42x7 32x43x7 32x44x7 32x45x7 32x45x8 32x47x6 32x47x7 32x47x8 32x47x10 32x48x8 32x50x8 32x50x10 32x52x7 32x52x8 32x55x10 32x62x10 32x72x7 33x45x7 33x50x6 34x44x8 34x48x8 34x52x8 34x62x10 35x45x7 35x47x6 35x47x7 35x47x8 35x48x8 35x49x6 35x50x7 35x50x8 35x50x10 35x52x10 35x52x7 35x52x8 35x55x7 35x55x8 35x55x10 35x56x10 35x58x10 35x60x10 35x62x7 35x62x8 35x62x10 35x72x10 35x72x12 35x80x12 36x47x7 36x50x7 36x52x7 36x58x10 36x62x7 37x50x6 38x50x7 38x52x7 38x52x8 38x54x10 38x55x7 38x55x8 38x55x10 38x58x8 38x58x10 38x60x10 38x62x7 38x62x8 38x62x10 38x72x10 38x80x8 40x50x8 40x52x6 40x52x7 40x52x8 40x55x7 40x55x8 40x56x8 40x58x7 40x58x8 40x58x10 40x60x10 40x62x10 40x62x6 40x62x7 40x62x8 40x65x10 40x65x12 40x68x10 40x68x8 40x72x10 40x72x7 40x80x10 40x80x12 40x90x10 41x56x7 42x55x7 42x55x8 42x56x7 42x60x7 42x62x10 42x62x7 42x62x8 42x65x10 42x65x12 42x66x10 42x67x10 42x72x10 42x72x8 43x62x8 44x60x10 44x62x10 44x65x10 45x55x7 45x58x7 45x60x10 45x60x7 45x60x8 45x62x10 45x62x7 45x62x8 45x65x10 45x65x8 45x68x7 45x68x10 45x68x12 45x72x8 45x72x10 45x75x8 45x75x10 45x80x10 45x85x10 45x100x10 46x59x12 46x65x10 47x65x10 47x70x10 48x62x8 48x65x10 48x68x10 48x70x10 48x72x10 48x72x7 48x72x8 50x62x7 50x64x6 50x65x10 50x65x8 50x68x10 50x68x7 50x68x8 50x70x10 50x72x10 50x72x12 50x72x8 50x75x10 50x80x10 50x80x8 50x85x10 50x90x10 50x100x10 52x63x8 52x65x8 52x68x8 52x72x10 52x72x8 52x80x10 52x85x10 55x68x8 55x70x8 55x70x10 55x72x8 55x72x10 55x75x10 55x78x10 55x78x12 55x80x8 55x80x10 55x85x8 55x85x10 55x90x10 55x100x10 55x100x12 56x72x8 57x67x7 58x72x8 58x80x10 58x80x12 58x80x8 60x72x8 60x75x8 60x80x8 60x80x10 60x82x12 60x85x8 60x85x10 60x90x8 60x90x10 60x95x10 60x100x10 60x110x8 62x80x10 62x85x10 62x90x10 63x85x10 63x90x10 64x80x8 65x80x8 65x85x10 65x85x12 65x88x12 65x90x10 65x90x7 65x95x10 65x100x10 68x90x10 70x85x8 70x90x10 70x90x12 70x92x12 70x95x10 70x100x10 70x110x10 70x110x12 72x90x10 72x95x10 72x100x10 75x90x10 75x95x10 75x95x12 75x100x10 75x100x12 75x105x10 75x110x12 75x120x12 78x100x10 80x95x10 80x100x10 80x100x12 80x105x10 80x110x10 80x110x12 80x115x12 85x100x9 85x100x10 85x105x12 85x110x12 85x115x12 85x120x12 85x130x12 90x110x10 90x110x12 90x115x12 90x120x12 95x110x12 95x115x12 95x120x12 95x125x12 100x120x10 100x120x12 100x125x12 100x130x12 100x140x12 100x150x12 105x130x12 105x140x12 110x130x12 180x200x15 180x210x15 190x220x15 190x225x15 200x230x15 210x240x15 220x250x15 230x260x15 240x270x15 250x280x15 250x285x15 110x140x12 110x150x12 115x140x12 115x150x12 120x140x12 120x140x13 120x150x12 120x160x12 125x150x12 130x160x12 130x160x15 130x170x12 135x170x12 140x160x12 140x170x12 140x170x15 140x180x12 145x175x15 148x170x15 150x170x12 150x180x12 150x180x15 155x180x15 160x185x15 160x190x15 165x190x15 150x200x12 170x200x15 175x200x15 17x37x7 17x47x10 17x47x7 18x47x10 20x45x7 21x40x7 27x47x7 70x110x13'.split(' ').map((s) => s.split('x').map(Number));

  // Worm gear coefficient of friction, mineral oil, by sliding velocity [OND]. MU[tenths][whole m/s 0..30]
  const MU = [[0.15,0.0438,0.0329,0.0276,0.0242,0.0219,0.0202,0.0187,0.0176,0.0169,0.0161,0.0155,0.0149,0.0146,0.0143,0.0141,0.0139,0.0137,0.0135,0.0134,0.0132,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0123,0.0123],[0.0803,0.0423,0.0322,0.0272,0.0239,0.0217,0.02,0.0186,0.0175,0.0168,0.016,0.0154,0.0149,0.0146,0.0143,0.0141,0.0138,0.0136,0.0134,0.0133,0.0131,0.013,0.0129,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0123,null],[0.0694,0.041,0.0316,0.0268,0.0236,0.0215,0.0199,0.0185,0.0174,0.0166,0.0159,0.0154,0.0149,0.0146,0.0143,0.0141,0.0138,0.0136,0.0134,0.0133,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.0623,0.0396,0.0309,0.0265,0.0234,0.0214,0.0197,0.0184,0.0173,0.0166,0.0159,0.0153,0.0148,0.0145,0.0142,0.014,0.0138,0.0136,0.0134,0.0133,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.0583,0.0382,0.0304,0.0261,0.0232,0.0212,0.0196,0.0183,0.0173,0.0164,0.0159,0.0153,0.0148,0.0145,0.0142,0.014,0.0138,0.0136,0.0134,0.0133,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.0543,0.0369,0.0297,0.0257,0.0229,0.021,0.0194,0.0182,0.0172,0.0164,0.0158,0.0152,0.0147,0.0144,0.0142,0.0139,0.0138,0.0136,0.0134,0.0133,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.0521,0.0359,0.0293,0.0254,0.0226,0.0209,0.0193,0.0181,0.0172,0.0164,0.0157,0.0151,0.0147,0.0144,0.0142,0.0139,0.0137,0.0135,0.0134,0.0132,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.05,0.0352,0.0289,0.0251,0.0224,0.0207,0.0192,0.0179,0.017,0.0163,0.0156,0.0151,0.0147,0.0144,0.0142,0.0139,0.0137,0.0135,0.0134,0.0132,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0124,0.0123,null],[0.048,0.0344,0.0286,0.0248,0.0223,0.0205,0.019,0.0178,0.0169,0.0162,0.0156,0.015,0.0146,0.0144,0.0141,0.0139,0.0137,0.0135,0.0134,0.0132,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0123,0.0123,null],[0.0459,0.0336,0.028,0.0245,0.0221,0.0203,0.0189,0.0177,0.0169,0.0162,0.0156,0.015,0.0146,0.0144,0.0141,0.0139,0.0137,0.0135,0.0134,0.0132,0.0131,0.013,0.0129,0.0128,0.0127,0.0126,0.0125,0.0124,0.0123,0.0123,null]];

  // SEW lubricant table extracts [SEWLUB]: series, oil type, ISO VG, ambient °C from, to
  const SEWOIL = [
    ['R, F, K.7 (helical, parallel-shaft, helical-bevel)', 'CLP (mineral) — standard', 'VG 220', -15, 40],
    ['R, F, K.7', 'CLP (mineral) — cold', 'VG 150', -20, 30],
    ['R, F, K.7', 'CLP PG NSF H1 (polyglycol, food-grade)', 'VG 220', -25, 40],
    ['S, HS (helical-worm)', 'CLP (mineral) — standard', 'VG 680', 0, 40],
    ['S, HS', 'CLP (mineral) — cold', 'VG 150', -20, 25],
    ['S, HS', 'CLP PG (polyglycol)', 'VG 460', -20, 80],
    ['S, HS', 'CLP PG NSF H1 (polyglycol, food-grade)', 'VG 460', -20, 70],
  ];

  // AGMA-style service factors [AGMASF]
  const SF_LOAD = { hours: ['Up to 3 h/day', '3–10 h/day', 'Over 10 h/day'], uniform: [1.00, 1.00, 1.25], moderate: [1.00, 1.25, 1.50], heavy: [1.25, 1.50, 1.75], extreme: [1.50, 1.75, 2.00] };
  const SF_APPS = [
    ['Sewage: bar screens', null, 1.00, 1.25], ['Sewage: chemical feeders', null, 1.00, 1.25], ['Sewage: dewatering screens', 1.00, 1.25, 1.50],
    ['Sewage: scum breakers', 1.00, 1.25, 1.50], ['Sewage: slow or rapid mixers', 1.00, 1.25, 1.50], ['Clarifiers', null, 1.00, 1.25],
    ['Agitators: liquids and solids', 1.00, 1.25, 1.50], ['Agitators: pure liquids, variable density', 1.00, 1.25, 1.50],
    ['Blowers: lobe', 1.00, 1.25, 1.50], ['Blowers: centrifugal', 1.00, 1.25, null], ['Pumps: centrifugal', null, 1.00, 1.25],
    ['Pumps: rotary gear type', null, 1.00, 1.50], ['Pumps: rotary lobe or vane', null, 1.00, 1.25], ['Pumps: proportioning', 1.00, 1.25, 1.50],
    ['Screens: travelling water intake', null, 1.00, 1.25], ['Conveyors: uniformly fed', null, 1.00, 1.25], ['Conveyors: not uniformly fed', 1.00, 1.25, 1.50],
  ];

  // Fluke 830 suggested tolerances, short flexible couplings, metric [FLUKE]: rpm, offset acceptable, excellent (mm), angularity per 100 mm acceptable, excellent (mm)
  const ALIGN = [[750, 0.19, 0.09, 0.13, 0.09], [1500, 0.09, 0.06, 0.07, 0.05], [3000, 0.06, 0.03, 0.04, 0.03], [6000, 0.03, 0.02, 0.03, 0.02]];
  const ALIGN_ERG = [['Up to 1000', 0.10, 0.10], ['1000–2000', 0.07, 0.07], ['2000–3000', 0.05, 0.05], ['3000–4000', 0.03, 0.03], ['Above 4000', 0.02, 0.02]];
  const SOFTFOOT = 0.06;

  const SEWRUNIN = [['Helical-worm, 1 worm stage', 'approx. 50–280', 'approx. 12 %'], ['Helical-worm, 2-stage', 'approx. 20–75', 'approx. 6 %'], ['Helical-worm, 3-stage', 'approx. 20–90', 'approx. 3 %']];

  window.GB_DATA = { SOURCES, KEYS, KEYTOL, KEYLEN, SEALS, MU, SEWOIL, SF_LOAD, SF_APPS, ALIGN, ALIGN_ERG, SOFTFOOT, SEWRUNIN };
})();
