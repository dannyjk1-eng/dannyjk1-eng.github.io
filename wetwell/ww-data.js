/* ww-data.js — catalogue, defaults and sourced notes for the Wet-Well
 * & Pumping Station Builder. ⚠ marks a range, a derived figure, a generic
 * example, or a value that depends on the job. Never invent a published
 * maximum that was not found.
 */
(function (root) {
  'use strict';

  var SOURCES = [
    { id: 'FLYGT-GS', t: 'Xylem Flygt — Guide system datasheet (Issue 7). Twin guide bars and an upper guide-bar holder; sliding bracket inserted at the upper holder; optional extension pipe, extension bracket and intermediate holder clamped to the discharge pipe. Bars ¾", 1", 2" and 3"; galvanised, 304 or 316; 3 m and 6 m bar lengths listed.', u: 'https://pumpselect.com.ua/assets/templates/images/flygt/flygt-upper-guide-bar-bracket.pdf' },
    { id: 'TREBLES', t: 'Trebles — Flygt discharge connection and guide system. Wet-pit P installation: pump lowered onto the discharge connection, automatic hook-up; twin guide bars; integrated lower guide-bar support on the discharge connection; upper guide holder; optional extension brackets for deep stations.', u: 'https://trebles.co.uk/suppliers/flygt/pumping-accessories/flygt-discharge-connection-and-guide-system/' },
    { id: 'SULZER-PED', t: 'Trade Pumps — ABS Sulzer pedestal kit listing. Guide-rail kit includes guide-rail claw, guide-rail mounting peg and pedestal seal. Product page for MF/Piranha 154–334; other sizes use their own kit. ⚠', u: 'https://www.tradepumps.com/abs-sulzer1-1-4-pedestal-for-mf154-334' },
    { id: 'ETK', t: 'Engineering ToolBox — minor loss coefficients: flanged regular 90° elbow 0.3; flanged long-radius 45° elbow 0.2; flanged tee dividing branched flow 1.0; gate valve fully open 0.15; swing check forward flow 2.', u: 'https://www.engineeringtoolbox.com/minor-loss-coefficients-pipes-d_626.html' },
    { id: 'EPANET', t: 'EPANET 2.2 User Manual Table 3.3, as tabulated by Water Engineering Tools: square entrance K = 0.5, exit K = 1.0. Same figures used in Pump Sizing.', u: 'https://waterengineeringtools.com/tables/minor-loss-coefficients/' },
    { id: 'EN1092', t: 'BS EN 1092-1 flange drilling, bolt count, bolt size and PCD — taken from the Flange ID tables in this suite (EN 1092-1:2018).', u: '../flange/' },
    { id: 'PUMPS', t: 'Pump Sizing, Curves & Field Guide in this suite — 3-point curve model, generic presets, pump-curve-v1 JSON, Darcy–Weisbach friction and duty-point solver.', u: '../pumps/' },
    { id: 'DCG', t: 'Water UK — Design and Construction Guidance v2.3 (Nov 2023), Appendix C. Rising-main velocity 0.75–1.8 m/s when the pump is running. Same source as Pump Sizing.', u: 'https://www.water.org.uk/sites/default/files/2023-11/SSG%20Appendix%20C%20-%20Design%20and%20Construction%20Guidance%20v2-3_0.pdf' },
    { id: 'SFA8', t: 'Water UK — Sewers for Adoption 8th edition (Aug 2018). Same rising-main velocity band as the later Design and Construction Guidance.', u: 'https://www.water.org.uk/sites/default/files/wp/2018/10/SfA-8-Master-2.pdf' },
    { id: 'EN752', t: 'BS EN 752:2015 / EN 752. For drains and sewers under DN 300, self-cleansing is generally a daily velocity of at least 0.7 m/s. National rules can be stricter. Same source as Pump Sizing.', u: 'https://knowledge.bsigroup.com/products/drain-and-sewer-systems-outside-buildings-sewer-system-management' },
    { id: 'HSE-CS', t: 'HSE — Introduction to working in confined spaces. A confined space is enclosed or largely enclosed with a reasonably foreseeable risk of fire, explosion, loss of consciousness, asphyxiation or drowning. Avoid entry where possible; otherwise assess, ventilate, isolate incoming liquids or gases, and plan rescue.', u: 'https://www.hse.gov.uk/confinedspace/introduction.htm' },
    { id: 'HSE-L101', t: 'HSE L101 — Safe work in confined spaces (Confined Spaces Regulations 1997 ACOP). Wells and similar pits can be confined spaces. A safe system of work covers isolation from liquids and from mechanical and electrical equipment, atmosphere testing, ventilation, access and rescue.', u: 'https://www.hse.gov.uk/pubns/priced/l101.pdf' },
    { id: 'WUK-CS', t: 'Water UK — Occasional guidance note on confined spaces (2019). Pump wells are listed among water-industry spaces that can be confined spaces. Complex wet-well entries may fall in NC3 or NC4 and need a detailed risk assessment and safe system of work.', u: 'https://water.org.uk/sites/default/files/wp/2018/11/confined-spaces-2019.pdf' },
    { id: 'HSE-SEW', t: 'HSE INDG198 — Working with sewage: the health hazards. Sewage can cause gastroenteritis, Weil’s disease, hepatitis and other illness. Reduce exposure, wear suitable PPE, wash hands, and keep welfare facilities separate from eating areas.', u: 'https://www.hse.gov.uk/pubns/indg198.pdf' }
  ];

  /* Guide-bar nominal sizes from the Flygt guide-system datasheet [FLYGT-GS].
   * Actual OD is not published on that sheet — ⚠ do not treat the inch name as a measured OD. */
  var RAIL_SIZES = [
    { id: '0.75', name: '¾″', inch: 0.75 },
    { id: '1', name: '1″', inch: 1 },
    { id: '2', name: '2″', inch: 2 },
    { id: '3', name: '3″', inch: 3 }
  ];

  var RAIL_MATS = [
    { id: 'galv', name: 'Galvanised steel' },
    { id: '316', name: 'Stainless steel 316' }
  ];

  /* Stock lengths listed on the Flygt datasheet [FLYGT-GS]. */
  var RAIL_STOCK_M = [3, 6];

  /* Fitting K values. 45° uses the flanged long-radius figure — ⚠ regular 45° flanged is not listed. */
  var PARTS = [
    { id: 'pipe', name: 'Straight pipe', k: 0, flanged: true, length: true },
    { id: 'elbow90', name: '90° elbow', k: 0.3, flanged: true, src: 'ETK' },
    { id: 'elbow45', name: '45° elbow', k: 0.2, flanged: true, src: 'ETK', note: '⚠ Flanged long-radius 45° from Engineering ToolBox. A regular 45° flanged K was not listed.' },
    { id: 'tee', name: 'Tee (branch)', k: 1.0, flanged: true, src: 'ETK', note: 'Flanged dividing branched flow.' },
    { id: 'nrv', name: 'Non-return valve', k: 2, flanged: true, src: 'ETK', note: 'Swing check, forward flow. EPANET lists 2.5. ⚠' },
    { id: 'gate', name: 'Isolation (gate) valve', k: 0.15, flanged: true, src: 'ETK', note: 'Fully open. EPANET lists 0.2. ⚠' },
    { id: 'puddle', name: 'Wall puddle flange', k: 0, flanged: true, note: 'Treated as a wall sleeve with a flange each side. No separate published K used. ⚠' }
  ];

  var DN_CHOICES = [50, 65, 80, 100, 125, 150, 200, 250, 300];

  var GAPS = [
    'Planning and visualisation tool — not a certified design, not a substitute for the maker’s installation drawing or the sewerage company specification.',
    'No structural checks: cover slab, well walls, puddle-flange thrust, rail deflection or lifting-beam loads.',
    'Clash check is basic overlap of schematic solids only.',
    'Flange adaptors (plain-end pipe to flange) are not in the builder yet; every part is modelled flanged both ends.',
    'Pipe bore is taken as DN millimetres for friction. Real ID depends on material and class. ⚠',
    'Intermediate guide-rail spacing is user-set. No published maximum spacing was found on the sources used. ⚠',
    'Starts-per-hour limit is user-set. Check the motor and pump maker. ⚠',
    'Generic pump curves are examples, not OEM data. Import a Pump Sizing JSON for a job curve.',
    'Dry-well suction pipework is schematic. NPSH, priming and casing drain are not calculated here.',
    'Future water-treatment modules (screens, grit, dosing) can plug into WetWellLogic.computeStation; they are not in this release.'
  ];

  function wallHalfM(well) {
    if (!well) return 1.2;
    return well.shape === 'rect' ? Math.max(0.6, well.widthM / 2) : Math.max(0.6, well.diameterM / 2);
  }

  /* Dry well on: leave the wet well horizontally through the wall puddle,
   * below cover, then NRV and isolation in the valve chamber.
   * Dry well off: rise inside the well, still below the cover, then out. */
  function defaultPipework(dn, depthM, dryWell, well) {
    var half = wallHalfM(well);
    var pumpZ = -(well && well.shape === 'rect' ? well.widthM : (well && well.diameterM) || 2.4) * 0.12 + 0.22;
    var toWall = Math.max(0.45, half - pumpZ);
    if (dryWell) {
      var intoDry = Math.max(0.55, ((well && well.dryWidthM) || 2.0) * 0.38);
      return [
        { type: 'pipe', dn: dn, lengthM: toWall, dir: '+z' },
        { type: 'puddle', dn: dn, dir: '+z' },
        { type: 'pipe', dn: dn, lengthM: intoDry, dir: '+z' },
        { type: 'nrv', dn: dn, dir: '+z' },
        { type: 'gate', dn: dn, dir: '+z' },
        { type: 'pipe', dn: dn, lengthM: 0.40, dir: '+z' }
      ];
    }
    var rise = Math.max(0.8, depthM - 1.35);
    return [
      { type: 'pipe', dn: dn, lengthM: 0.40, dir: '+z' },
      { type: 'elbow90', dn: dn, dir: '+y' },
      { type: 'pipe', dn: dn, lengthM: rise, dir: '+y' },
      { type: 'elbow90', dn: dn, dir: '+z' },
      { type: 'pipe', dn: dn, lengthM: Math.max(0.45, half - pumpZ - 0.40), dir: '+z' },
      { type: 'nrv', dn: dn, dir: '+z' },
      { type: 'gate', dn: dn, dir: '+z' },
      { type: 'pipe', dn: dn, lengthM: 0.40, dir: '+z' }
    ];
  }

  function defaultState() {
    var dn = 150;
    var depth = 4.5;
    return {
      schema: 'wetwell-station-v1',
      well: {
        shape: 'circ',
        diameterM: 2.4,
        lengthM: 3.0,
        widthM: 2.2,
        invertRl: 10.0,
        coverRl: 14.5,
        dryWell: true,
        dryLengthM: 2.6,
        dryWidthM: 2.0
      },
      mount: 'wet',
      pumpCount: 2,
      dn: dn,
      pn: 16,
      rails: {
        size: '2',
        material: 'galv',
        upperDropM: 0.25,
        interSpacingM: 3.0,
        useIntermediate: true
      },
      pipework: [
        defaultPipework(dn, depth, true, { shape: 'circ', diameterM: 2.4, widthM: 2.2, dryWidthM: 2.0 }),
        defaultPipework(dn, depth, true, { shape: 'circ', diameterM: 2.4, widthM: 2.2, dryWidthM: 2.0 }),
        defaultPipework(dn, depth, true, { shape: 'circ', diameterM: 2.4, widthM: 2.2, dryWidthM: 2.0 })
      ],
      levels: {
        sensor: 'ultrasonic',
        floats: true,
        stopM: 0.80,
        dutyStartM: 2.20,
        assistStartM: 2.60,
        hlaM: 3.00,
        lowCutM: 0.50
      },
      control: {
        rotate: 'cycle',
        rotateHours: 24,
        startLimit: 10
      },
      sim: {
        inflowLs: 8,
        durationMin: 90,
        dtS: 2,
        dischargeRl: 22.0,
        curveId: 'sewage',
        customCurve: null,
        tempC: 15,
        ksMm: 0.15
      }
    };
  }

  root.WetWellData = {
    SOURCES: SOURCES,
    RAIL_SIZES: RAIL_SIZES,
    RAIL_MATS: RAIL_MATS,
    RAIL_STOCK_M: RAIL_STOCK_M,
    PARTS: PARTS,
    DN_CHOICES: DN_CHOICES,
    GAPS: GAPS,
    SCHEMA: 'wetwell-station-v1',
    PLC_SCHEMA: 'wetwell-plc-handoff-v1',
    defaultPipework: defaultPipework,
    defaultState: defaultState,
    wallHalfM: wallHalfM,
    V_MIN_RM: 0.75,
    V_MAX_RM: 1.8,
    V_SELF_CLEAN: 0.7
  };
})(typeof window !== 'undefined' ? window : global);
