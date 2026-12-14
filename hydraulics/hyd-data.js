/* hyd-data.js — Hydraulics & Pneumatics reference data (global HYD_DATA).
 * Every number here comes from a fetched source listed in SOURCES (ids in [brackets]).
 * ⚠ in a note = brand-varying, derived or uncertain value; the note says what to check.
 */
(function () {
  const SOURCES = [
    { id: 'P4400', t: 'Parker — Hydraulic Hoses, Fittings and Equipment, Catalogue 4400 UK (thread identification tables: BSP, JIC, ORFS, NPTF, metric 24° L/S, SAE O-ring boss)', u: 'https://www.parker.com/content/dam/Parker-com/Literature/Polymer-Hose-Division-Europe/Catalogs/4400_Rubber-Hydraulic/Parker-Hydraulic-Hoses--Fittings-and-Equipment-Catalogue-CAT_4400_UK.pdf' },
    { id: 'PTH', t: 'Parker — Technical Handbook UK, Catalogue 4400 (dash/DN sizes, max recommended fluid velocities, bend radius, routing, storage, injection-injury warning)', u: 'https://www.parker.com/content/dam/Parker-com/Literature/Polymer-Hose-Division-Europe/Sales-and-Marketing-Bulletins/4400_Rubber-Hydraulic/Technical-Handbook-UK.pdf' },
    { id: 'P4300', t: 'Parker — Catalogue 4300, Determining Tube Size for Hydraulic Systems (tube velocities and I.D. formula)', u: 'https://www.goodyearrubberproducts.com/files/Parker/ParkerTubeCatalog4300/Parker%20Tube%20Catalog%204300examin1.Page466.pdf' },
    { id: 'SEM', t: 'Semperit — Hydraulic Hoses catalogue (EN 853 1SN/2SN, EN 856 4SP/4SH, EN 856/SAE 100R13 data tables)', u: 'https://hoses.semperitgroup.com/fileadmin/user_upload/MediaLibrary/Hoses/Downloads/10-2026_Semperit_Hydraulic_Hoses.pdf' },
    { id: 'P4100', t: 'Parker — Fitting Assembly, Catalogue 4100-8/UK section F (assembly torques: port studs, Triple-Lok and O-Lok swivel nuts, NPT turns), as published by Hydraulic & Offshore Supplies, Sunderland', u: 'https://hos.co.uk/wp-content/uploads/sites/9/2024/05/Parker-Fitting-Assembly.pdf' },
    { id: 'HTM5', t: 'Parker — The Handbook of Hydraulic Filtration (HTM-5): ISO 4406 chart, beta ratio and efficiency', u: 'https://www.parker.com/content/dam/Parker-com/Literature/EMHFF/Miscellaneous/HTM-5.pdf' },
    { id: 'AP', t: 'Anton Paar Wiki — ISO viscosity classification (ISO 3448: midpoint ±10% at 40 °C)', u: 'https://wiki.anton-paar.com/en/iso-viscosity-classification/' },
    { id: 'HYDAC', t: 'HYDAC — What are the recommended precharge pressures? (FAQ)', u: 'https://betterfit-us.hydac.com/faq/what-are-the-recommended-precharge-pressures/' },
    { id: 'REX', t: 'Bosch Rexroth — RE 07009-B General Operating Instructions for Hydraulic Power Units and Assemblies (commissioning, accumulator filling, flushing, ISO 4406 targets)', u: 'https://www.boschrexroth.com/media/14c5c3c6-766d-490a-9635-d041f4ab2c45' },
    { id: 'VIC', t: 'Vickers (Eaton) — pump overhaul manual 07-624, trouble shooting table', u: 'http://www.vickershydraulic.com/site/pdfs/07-624.pdf' },
    { id: 'HSEINJ', t: 'HSE — Safety alert FOD 4-2014: Hydraulic injection injury', u: 'https://www.hse.gov.uk/safetybulletins/hydraulic-injection-injury.htm' },
    { id: 'HSEPSSR', t: 'HSE — Pressure Systems Safety Regulations 2000 (PSSR): scope, written scheme of examination, competent person', u: 'https://www.hse.gov.uk/pressure-systems/pssr.htm' },
    { id: 'L122', t: 'HSE — L122 Safety of pressure systems, PSSR 2000 Approved Code of Practice (free PDF; read for detail — not quoted here)', u: 'https://www.hse.gov.uk/pubns/priced/l122.pdf' },
    { id: 'ISO8573', t: 'ISO 8573-1:2010 Compressed air — Contaminants and purity classes (SIST preview: Tables 1–3)', u: 'https://preview.sist.si/sist-preview/46418/d8073a270c784349963dbf91a6cde57f/ISO-8573-1-2010.pdf' },
    { id: 'BCAS', t: 'BCAS Best Practice Guideline 102 — Food & beverage grade compressed air (copy hosted by Marshall Brewson)', u: 'https://marshallbrewson.co.uk/wp-content/uploads/2023/01/BPG-102-1-MB-Food-Beverage-grade-compressed-air.pdf' },
    { id: 'ACM', t: 'Atlas Copco — Compressed Air Manual, 9th edition (FAD, dryers, air requirement, receiver and pipe pressure-drop formulas)', u: 'https://www.atlascopco.com/content/dam/atlas-copco/compressor-technique/compressor-technique-service/documents/Compressed-Air-Manual-9th-edition.pdf' },
    { id: 'ACLEAK', t: 'Atlas Copco UK — Compressed air leaks: how to measure, find and fix them (leak table at 7 bar)', u: 'https://www.atlascopco.com/en-uk/compressors/air-compressor-blog/compressed-air-leaks' },
    { id: 'SMC', t: 'SMC — Air Cylinders Model Selection, technical data (air consumption formula)', u: 'https://ca01.smcworld.com/catalog/BEST-technical-data-en/pdf/AirCylinder-Select-Tech_en.pdf' },
    { id: 'KQ2', t: 'SMC — Series KQ2 one-touch fittings (metric and inch tube O.D. ranges)', u: 'https://content2.smcetech.com/pdf/KQ2_Inch.pdf' },
    { id: 'PCL', t: 'PCL (Pneumatic Components Ltd, Sheffield) — Couplings and Adaptors quick reference: bores, flows, interchange', u: 'https://www.pclairtechnology.com/media/assets/product/documents/PCL-Couplings-and-Adaptors.pdf' },
    { id: 'SISA', t: 'SISA — Quick coupler catalogue (Orion NW5.5 interchange)', u: 'https://www.sisa.be/sites/default/files/downloads/quick_coupler.pdf' },
    { id: 'CAGI', t: 'CAGI — Compressed Air & Gas Handbook, Chapter 6 Blowers (two- and three-lobe, centrifugal surge and choke)', u: 'https://www.cagi.org/assets/documents/pdfs/handbook/Chapter6Blowers_Final070822.pdf' },
    { id: 'AERZEN', t: 'Aerzen — Delta Blower Generation 5 (rotary lobe blower packages)', u: 'https://www.aerzen.com/us/products/product/blower-units-delta-blower-generation-5' },
    { id: 'HOSECO', t: 'The Hose Company UK — Which thread have I got? (where each thread type is commonly found on UK machinery)', u: 'https://thehosecompany.co.uk/hydraulic-fittings' },
    { id: 'ISO1219', t: 'ISO 1219-1:2012 Fluid power — graphical symbols (symbols here are simplified sketches, not copies of the standard)', u: 'https://www.iso.org/standard/60184.html' },
    { id: 'NIST', t: 'NIST SP 811 — unit conversion factors (1 psi = 6.894 757 kPa)', u: 'https://www.nist.gov/pml/special-publication-811' },
  ];

  // ---------- HOSES [SEM] — one maker; other makers' figures differ slightly ⚠ ----------
  // [DN, inch, dash, ID mm, WP bar, min bend radius mm]
  const HOSES = {
    '1SN': { name: 'EN 853 1SN (meets SAE 100R1)', build: 'One high-tensile steel wire braid', temp: '−40 to +100 °C (120 °C intermittent)', rows: [[6,'1/4','-4',6.6,225,100],[8,'5/16','-5',8.3,215,115],[10,'3/8','-6',9.9,180,125],[12,'1/2','-8',13.0,160,180],[16,'5/8','-10',16.4,130,200],[19,'3/4','-12',19.5,105,240],[25,'1','-16',26.0,88,300],[31,'1-1/4','-20',32.5,63,420],[38,'1-1/2','-24',38.7,50,500],[51,'2','-32',51.1,40,630]] },
    '2SN': { name: 'EN 853 2SN (meets SAE 100R2)', build: 'Two high-tensile steel wire braids', temp: '−40 to +100 °C (120 °C intermittent)', rows: [[6,'1/4','-4',6.6,400,100],[8,'5/16','-5',8.3,350,115],[10,'3/8','-6',9.9,330,130],[12,'1/2','-8',13.0,275,180],[16,'5/8','-10',16.4,250,200],[19,'3/4','-12',19.5,215,240],[25,'1','-16',26.0,165,300],[31,'1-1/4','-20',32.5,125,420],[38,'1-1/2','-24',38.7,90,500],[51,'2','-32',51.1,80,630]] },
    '4SP': { name: 'EN 856 4SP', build: 'Four spiral layers of high-tensile steel wire', temp: '−40 to +100 °C (120 °C intermittent)', rows: [[10,'3/8','-6',9.9,445,180],[12,'1/2','-8',13.0,425,230],[16,'5/8','-10',16.4,350,250],[19,'3/4','-12',19.5,350,300],[25,'1','-16',25.9,320,340],[31,'1-1/4','-20',32.5,210,460],[38,'1-1/2','-24',38.7,185,560],[51,'2','-32',51.1,165,660]] },
    '4SH': { name: 'EN 856 4SH', build: 'Four spiral layers of high-tensile steel wire', temp: '−40 to +100 °C (120 °C intermittent)', rows: [[16,'5/8','-10',16.4,420,200],[19,'3/4','-12',19.5,420,280],[25,'1','-16',25.9,380,340],[31,'1-1/4','-20',32.5,350,460],[38,'1-1/2','-24',38.7,290,560],[51,'2','-32',51.1,250,700]] },
    'R13': { name: 'EN 856 / SAE 100R13', build: 'Six spiral layers of high-tensile steel wire', temp: '−40 to +121 °C', rows: [[31,'1-1/4','-20',32.5,350,420],[38,'1-1/2','-24',38.7,350,500],[51,'2','-32',51.1,350,630]] },
  };
  // Parker dash / inch / DN / mm table [PTH]
  const DASH = [['-3','3/16',5,4.8],['-4','1/4',6,6.4],['-5','5/16',8,7.9],['-6','3/8',10,9.5],['-8','1/2',12,12.7],['-10','5/8',16,15.9],['-12','3/4',19,19.1],['-16','1',25,25.4],['-20','1 1/4',31,31.8],['-24','1 1/2',38,38.1],['-32','2',51,50.8],['-40','2 1/2',63,63.5],['-48','3',76,76.2]];

  // ---------- VELOCITIES ----------
  const VEL = {
    hose: { src: 'PTH', label: 'Parker hose handbook (UK)', pressure: 6.1, ret: 3.0, suction: 1.2 },
    tube: { src: 'P4300', label: 'Parker tube catalogue 4300', pressure: 7.62, ret: 3.05, suction: 1.22 },
  };

  // ---------- FLUIDS ----------
  const VG = [10, 15, 22, 32, 46, 68, 100, 150, 220]; // ISO 3448 limits = midpoint ±10 % [AP]
  const ISO4406 = [[24,80000,160000],[23,40000,80000],[22,20000,40000],[21,10000,20000],[20,5000,10000],[19,2500,5000],[18,1300,2500],[17,640,1300],[16,320,640],[15,160,320],[14,80,160],[13,40,80],[12,20,40],[11,10,20],[10,5,10],[9,2.5,5],[8,1.3,2.5],[7,0.64,1.3],[6,0.32,0.64]]; // [HTM5] per ml

  // ---------- ISO 8573-1:2010 [ISO8573] ----------
  const ISO8573_P = [['0','As specified by user/supplier, stricter than class 1','',''],['1','≤ 20 000','≤ 400','≤ 10'],['2','≤ 400 000','≤ 6 000','≤ 100'],['3','Not specified','≤ 90 000','≤ 1 000'],['4','Not specified','Not specified','≤ 10 000'],['5','Not specified','Not specified','≤ 100 000']];
  const ISO8573_W = [['1','≤ −70 °C PDP'],['2','≤ −40 °C PDP'],['3','≤ −20 °C PDP'],['4','≤ +3 °C PDP'],['5','≤ +7 °C PDP'],['6','≤ +10 °C PDP'],['7','Liquid water ≤ 0.5 g/m³'],['8','0.5 – 5 g/m³'],['9','5 – 10 g/m³']];
  const ISO8573_O = [['1','≤ 0.01 mg/m³'],['2','≤ 0.1 mg/m³'],['3','≤ 1 mg/m³'],['4','≤ 5 mg/m³'],['X','> 5 mg/m³']];

  // ---------- LEAKS at 7 bar(e) [ACLEAK]: hole mm, l/s, kW ----------
  const LEAK7 = [[1,1.2,0.4],[3,11.1,4.0],[5,31.0,10.8],[10,124,43.0]];

  // ---------- COUPLERS [PCL] [SISA] ----------
  const COUPLERS = [
    ['PCL Standard / Airflow / Vertex (UK profile)', '4.8 mm', '14 bar', 'CEJN 295, Rectus 19', 'PCL'],
    ['PCL XF-Euro (Euro 7.4 profile)', '7.4 mm', '35 bar', 'CEJN 320, Legris 25/26, Norgren 234/238, Rectus 25/26, Schrader InterCheck 35', 'PCL'],
    ['ARO 210 / Schrader Standard A style', '5.5 mm', '14 bar', 'ARO 210, CEJN 300, JWL 522/532, Rectus 14/22', 'PCL'],
    ['Orion NW5.5', '5.5 mm', '35 bar (SISA Series 22)', 'Parker/Rectus 14/22, CEJN 300, Orion 44510, ARO 210', 'SISA'],
    ['ISO B12 (PCL)', '5.5 mm', '35 bar', 'CEJN 310, Hanson 3000, Legris 24, Rectus 23/24', 'PCL'],
    ['PCL Mini', '5.0 mm', '35 bar', 'Camozzi Mini, CEJN 50, Legris 21, Norgren 233, Rectus 21, Schrader Mini', 'PCL'],
    ['PCL KF', '7.6 mm', '35 bar', 'CEJN 314/315, Nitto Kohki 200, Rectus 13', 'PCL'],
    ['PCL 100 Series', '10.3 mm', '14 bar', 'None listed', 'PCL'],
    ['PCL InstantAir', '5.6 mm', '17 bar', 'None listed', 'PCL'],
  ];

  // ---------- FITTINGS ----------
  // m = male thread OD (mm), f = female thread ID (mm). p = pitch mm, tpi = threads per inch.
  // Values from Parker 4400 UK [P4400] unless the type note says otherwise.
  const T = (n) => 25.4 / n;
  const FITS = [
    { id: 'bspp', name: 'BSPP (parallel)', std: 'BS 5200 / ISO 8434-6 / ISO 1179 ports', form: 'parallel', seals: ['cone60', 'bonded', 'oring_stud'], angle: '55° thread', seal: '60° cone (male seat cut inwards), bonded washer or ED/O-ring on a port stud', uk: 'UK and European machinery [HOSECO]',
      sizes: [['1/8','-2',28,9.70,8.60],['1/4','-4',19,13.20,11.50],['3/8','-6',19,16.70,14.90],['1/2','-8',14,20.90,18.60],['5/8','-10',14,22.90,20.60],['3/4','-12',14,26.40,24.10],['1','-16',11,33.20,30.30],['1-1/4','-20',11,41.90,38.90],['1-1/2','-24',11,47.80,44.90],['2','-32',11,59.60,56.70]] },
    { id: 'bspt', name: 'BSPT (tapered)', std: 'Parker end config. 91', form: 'tapered', seals: ['thread'], angle: '55° thread', seal: 'On the thread (taper)', uk: 'UK plant pipework and older kit', note: '⚠ Diameters copied from the BSPP rows (same thread size). On a taper the measured OD changes along the thread, so measure near the large end and expect ±0.5 mm.',
      sizes: [['1/8','-2',28,9.70,8.60],['1/4','-4',19,13.20,11.50],['3/8','-6',19,16.70,14.90],['1/2','-8',14,20.90,18.60],['3/4','-12',14,26.40,24.10],['1','-16',11,33.20,30.30],['1-1/4','-20',11,41.90,38.90],['1-1/2','-24',11,47.80,44.90],['2','-32',11,59.60,56.70]] },
    { id: 'npt', name: 'NPT / NPTF (tapered)', std: 'SAE J476a / J516', form: 'tapered', seals: ['thread'], angle: '60° thread', seal: 'On the thread (Dryseal taper); NPTF female 60° inverted seat on hose ends', uk: 'Equipment of US origin [P4400]', note: 'Male OD is measured on the 4th thread from the end [P4400].',
      sizes: [['1/8','-2',27,10.24,8.73],['1/4','-4',18,13.61,11.90],['3/8','-6',18,17.05,15.90],['1/2','-8',14,21.22,19.05],['3/4','-12',14,26.56,24.60],['1','-16',11.5,33.22,30.95],['1-1/4','-20',11.5,41.98,39.69],['1-1/2','-24',11.5,48.05,45.24],['2','-32',11.5,60.09,57.15]] },
    { id: 'jic', name: 'JIC 37° (UNF)', std: 'ISO 8434-2 / SAE J516', form: 'parallel', seals: ['cone37'], angle: '60° UNF thread', seal: '37° flare, metal to metal (male cone sticks out)', uk: 'Many American-built tractors and machines [HOSECO]',
      sizes: [['3/8-24','-3',24,9.50,8.60,'3/16"'],['7/16-20','-4',20,11.10,10.00,'1/4" / 6 mm'],['1/2-20','-5',20,12.70,11.60,'5/16" / 8 mm'],['9/16-18','-6',18,14.30,13.00,'3/8" / 10 mm'],['3/4-16','-8',16,19.10,17.60,'1/2" / 12 mm'],['7/8-14','-10',14,22.20,20.50,'5/8" / 14–16 mm'],['1-1/16-12','-12',12,27.00,24.60,'3/4" / 18–20 mm'],['1-3/16-12','-14',12,30.10,28.30,'7/8" / 22 mm'],['1-5/16-12','-16',12,33.30,31.30,'1" / 25 mm'],['1-5/8-12','-20',12,41.30,39.20,'1-1/4" / 30–32 mm'],['1-7/8-12','-24',12,47.60,45.60,'1-1/2" / 38 mm'],['2-1/2-12','-32',12,63.50,61.50,'2"']] },
    { id: 'orfs', name: 'ORFS (O-ring face seal)', std: 'ISO 8434-3 / ISO 12151-1 / SAE J516', form: 'parallel', seals: ['faceO'], angle: '60° UN thread', seal: 'O-ring in a groove on a flat face', uk: 'Many newer machines, some mini diggers [HOSECO]',
      sizes: [['9/16-18','-4',18,14.20,13.00],['11/16-16','-6',16,17.50,15.90],['13/16-16','-8',16,20.60,19.10],['1-14','-10',14,25.40,23.80],['1-3/16-12','-12',12,30.10,28.20],['1-7/16-12','-16',12,36.50,34.15],['1-11/16-12','-20',12,42.90,40.50],['2-12','-24',12,50.80,48.80]] },
    { id: 'orb', name: 'SAE O-ring boss (UNF port)', std: 'ISO 11926 / SAE J516', form: 'parallel', seals: ['oring_stud'], angle: '60° UNF thread', seal: 'O-ring under the hex, in the port spot-face', uk: 'US-built pumps, valves and cylinders', note: 'Male ODs from the Parker O-ring boss table [P4400]. Female IDs copied from the JIC row with the same UNF thread ⚠ (none for -2).',
      sizes: [['5/16-24','-2',24,7.93,null],['3/8-24','-3',24,9.52,8.60],['7/16-20','-4',20,11.11,10.00],['1/2-20','-5',20,12.70,11.60],['9/16-18','-6',18,14.28,13.00],['3/4-16','-8',16,19.10,17.60],['7/8-14','-10',14,22.22,20.50],['1-1/16-12','-12',12,27.00,24.60],['1-3/16-12','-14',12,30.10,28.30]] },
    { id: 'm24L', name: 'Metric 24° cone — L (light)', std: 'ISO 8434-1 / ISO 12151-2 (was DIN 20078)', form: 'parallel', pitchMM: true, seals: ['cone24'], angle: 'Metric fine thread', seal: '24° cone cut inwards in the male; female 24° cone, often with O-ring', uk: 'European-built machinery, e.g. German power packs [HOSECO]',
      sizes: [['6L','',1.5,12,10.5,'M12×1.5'],['8L','',1.5,14,12.5,'M14×1.5'],['10L','',1.5,16,14.5,'M16×1.5'],['12L','',1.5,18,16.5,'M18×1.5'],['15L','',1.5,22,20.5,'M22×1.5'],['18L','',1.5,26,24.5,'M26×1.5'],['22L','',2,30,27.9,'M30×2'],['28L','',2,36,33.9,'M36×2'],['35L','',2,45,42.9,'M45×2'],['42L','',2,52,49.9,'M52×2']] },
    { id: 'm24S', name: 'Metric 24° cone — S (heavy)', std: 'ISO 8434-1 / ISO 12151-2 (was DIN 20078)', form: 'parallel', pitchMM: true, seals: ['cone24'], angle: 'Metric fine thread', seal: '24° cone cut inwards in the male; female 24° cone, often with O-ring', uk: 'European-built machinery [HOSECO]',
      sizes: [['6S','',1.5,14,12.5,'M14×1.5'],['8S','',1.5,16,14.5,'M16×1.5'],['10S','',1.5,18,16.5,'M18×1.5'],['12S','',1.5,20,18.5,'M20×1.5'],['14S','',1.5,22,20.5,'M22×1.5'],['16S','',1.5,24,22.5,'M24×1.5'],['20S','',2,30,27.9,'M30×2'],['25S','',2,36,33.9,'M36×2'],['30S','',2,42,39.9,'M42×2'],['38S','',2,52,49.9,'M52×2']] },
    { id: 'mport', name: 'Metric parallel port stud', std: 'ISO 6149 / ISO 9974 / DIN 3852', form: 'parallel', pitchMM: true, seals: ['bonded', 'oring_stud'], angle: 'Metric fine thread', seal: 'Bonded/ED washer, cutting face or O-ring under the hex', uk: 'European pumps, valves and blocks', note: 'Sizes from the Parker EO port-torque table [P4100]. Male OD = nominal. Female ID ⚠ worked out as D − 1.0825 × pitch (ISO basic minor diameter), not measured data.',
      sizes: [['M10×1','',1,10,null],['M12×1.5','',1.5,12,null],['M14×1.5','',1.5,14,null],['M16×1.5','',1.5,16,null],['M18×1.5','',1.5,18,null],['M20×1.5','',1.5,20,null],['M22×1.5','',1.5,22,null],['M26×1.5','',1.5,26,null],['M27×2','',2,27,null],['M33×2','',2,33,null],['M42×2','',2,42,null],['M48×2','',2,48,null]] },
  ];
  // normalise: size rows -> objects with pitch in mm
  FITS.forEach((F) => {
    F.rows = F.sizes.map((r) => {
      const pitch = F.pitchMM ? r[2] : T(r[2]);
      let f = r[4];
      const derivedF = f == null && F.pitchMM;
      if (derivedF) f = Math.round((r[3] - 1.0825 * r[2]) * 100) / 100;
      return { nom: r[0], dash: r[1], tpi: F.pitchMM ? null : r[2], pitch, m: r[3], f, derivedF, extra: r[5] || '' };
    });
  });

  const SEALS = [
    ['any', 'Not sure'],
    ['cone24', '24° cone (metric)'],
    ['cone37', '37° flare — male cone sticks out'],
    ['cone60', '60° cone — male seat cut inwards'],
    ['faceO', 'Flat face with O-ring'],
    ['bonded', 'Bonded / Dowty washer'],
    ['oring_stud', 'O-ring under the hex (port stud)'],
    ['thread', 'Seals on the thread (taper)'],
  ];

  // ---------- TORQUES [P4100] — Parker parts, zinc-plated carbon steel, dry; +10 % tolerance ----------
  const TQ_JIC = [['-4','7/16-20',15,'2'],['-5','1/2-20',20,'2'],['-6','9/16-18',45,'1¼'],['-8','3/4-16',60,'1'],['-10','7/8-14',75,'1'],['-12','1-1/16-12',100,'1'],['-16','1-5/16-12',150,'1'],['-20','1-5/8-12',180,'1'],['-24','1-7/8-12',200,'1'],['-32','2-1/2-12',250,'1']];
  const TQ_ORFS = [['-4','9/16-18',25,'½'],['-6','11/16-16',40,'½'],['-8','13/16-16',55,'½'],['-10','1-14',115,'½'],['-12','1-3/16-12',130,'½'],['-16','1-7/16-12',150,'½'],['-20','1-11/16-12',190,'½'],['-24','2-12',245,'½'],['-32','2-1/2-12',490,'½']];
  // BSPP port studs (ISO 1179), EO L series: [thread, Form A washer, Form B cutting face, Form E ED-seal]
  const TQ_BSPP = [['G 1/8',9,18,18],['G 1/4',35,35,35],['G 3/8',45,70,70],['G 1/2 (15L)',65,140,90],['G 3/4',90,180,180],['G 1',150,330,310],['G 1-1/4',240,540,450],['G 1-1/2',290,630,540]];
  // Metric port studs, EO L series: [thread, Form A, Form B, Form E]
  const TQ_MPORT = [['M10×1',9,18,18],['M12×1.5',20,30,25],['M14×1.5',35,45,45],['M16×1.5',45,65,55],['M18×1.5',55,80,70],['M22×1.5',65,140,125],['M26×1.5',90,190,180],['M33×2',150,340,310],['M42×2',240,500,450],['M48×2',290,630,540]];
  // UNF (SAE ORB) port studs: [thread, L non-adj, L adj, S non-adj, S adj]
  const TQ_UNF = [['7/16-20',23,18,20,20],['1/2-20',28,28,40,40],['9/16-18',34,34,46,46],['3/4-16',60,55,80,80],['7/8-14',115,80,135,135],['1-1/16-12',140,100,185,185],['1-5/16-12',210,150,270,270],['1-5/8-12',290,290,340,340],['1-7/8-12',325,325,415,415]];
  const TQ_NPT = [['1/8-27','2–3'],['1/4-18','2–3'],['3/8-18','2–3'],['1/2-14','2–3'],['3/4-14','2–3'],['1-11½','1.5–2.5'],['1¼-11½','1.5–2.5'],['1½-11½','1.5–2.5']];

  window.HYD_DATA = { SOURCES, HOSES, DASH, VEL, VG, ISO4406, ISO8573_P, ISO8573_W, ISO8573_O, LEAK7, COUPLERS, FITS, SEALS, TQ_JIC, TQ_ORFS, TQ_BSPP, TQ_MPORT, TQ_UNF, TQ_NPT,
    PSI_PER_BAR: 100 / 6.894757, ATM: 1.01325 };
})();
