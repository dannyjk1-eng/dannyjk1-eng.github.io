/* pumps-data.js — sourced tables for Pump Sizing, Curves & Field Guide.
 * Every number cites a source id in SOURCES. ⚠ marks a range, a derived
 * figure, a generic example, or a value that depends on the job.
 */
(function (root) {
  'use strict';

  var SOURCES = [
    { id: 'DCG', t: 'Water UK — Design and Construction Guidance v2.3 (Nov 2023), Appendix C of the Sewerage Sector Guidance. Rising-main velocity 0.75–1.8 m/s; ks 0.3 mm up to 1.1 m/s and 0.15 mm from 1.1 to 1.8 m/s; foul gravity 0.75 m/s at one-third design flow; surface-water gravity 1 m/s at pipe-full.', u: 'https://www.water.org.uk/sites/default/files/2023-11/SSG%20Appendix%20C%20-%20Design%20and%20Construction%20Guidance%20v2-3_0.pdf' },
    { id: 'SFA8', t: 'Water UK — Sewers for Adoption 8th edition (Aug 2018). Same rising-main velocity band and gravity self-cleansing figures as the later Design and Construction Guidance.', u: 'https://www.water.org.uk/sites/default/files/wp/2018/10/SfA-8-Master-2.pdf' },
    { id: 'EN752', t: 'BS EN 752:2015 / EN 752 drain and sewer systems outside buildings. For drains and sewers under DN 300, self-cleansing is generally a daily velocity of at least 0.7 m/s, or a gradient of at least 1:DN. National rules can be stricter.', u: 'https://knowledge.bsigroup.com/products/drain-and-sewer-systems-outside-buildings-sewer-system-management' },
    { id: 'HI963', t: 'Hydraulic Institute — ANSI/HI 9.6.3 Rotodynamic Pumps: Guideline for Operating Regions. Preferred operating region (POR) is defined relative to BEP flow.', u: 'https://www.pumps.org/product/ansi-hi-9-6-3-rotodynamic-pumps-guideline-for-operating-regions/' },
    { id: 'PSBEP', t: 'Pumps & Systems — Pump Selection: Understanding Manufacturer Family Performance Charts, Part 1 (summarising ANSI/HI 9.6.3 POR as 70–120% of BEP flow for most rotodynamic pumps, and 80–120% above specific speed 4500 US customary).', u: 'https://www.pumpsandsystems.com/article/pump-selection-understanding-manufacturer-family-performance-charts-part-1/' },
    { id: 'WILO', t: 'Wilo USA — Best Efficiency Point. POR described as typically 70–120% of BEP flow for continuous duty at or below 4500 rpm.', u: 'https://wilo.com/us/en_us/Training/On-Demand-Resources/Pump-Basics/Best-Efficiency-Point/' },
    { id: 'HIAff', t: 'Hydraulic Institute Data Tool — affinity rules: Q ∝ n, H ∝ n², P ∝ n³ (ANSI/HI 14.6 modelling; ANSI/HI 14.3 limitations).', u: 'https://datatool-beta.pumps.org/pump-system-fundamentals/rotodynamic-pump-curves-phase3' },
    { id: 'DOE', t: 'US DOE Pumping Systems Tip Sheet #11 — affinity laws, and the warning that they do not replace a system-curve check when static head is present.', u: 'https://www.energy.gov/sites/default/files/2014/05/f16/adjust_speed_pumping.pdf' },
    { id: 'PDH', t: 'PDH Online M125 — affinity laws for speed and for impeller diameter. Diameter trim is less accurate than a speed change because the rest of the pump is not scaled.', u: 'https://www.pdhonline.com/courses/m125/m125content.pdf' },
    { id: 'ETVap', t: 'Engineering ToolBox — water saturation (vapour) pressure vs temperature, kPa.', u: 'https://www.engineeringtoolbox.com/water-vapor-saturation-pressure-d_599.html' },
    { id: 'ETDens', t: 'Engineering ToolBox — water density vs temperature. 998.21 kg/m³ at 20 °C; g taken as 9.80665 m/s².', u: 'https://www.engineeringtoolbox.com/water-density-specific-weight-d_595.html' },
    { id: 'ETVisc', t: 'Engineering ToolBox — water kinematic viscosity vs temperature (m²/s × 10⁻⁶).', u: 'https://www.engineeringtoolbox.com/water-dynamic-kinematic-viscosity-d_596.html' },
    { id: 'ETAlt', t: 'Engineering ToolBox — atmospheric pressure vs elevation: p = 101325 (1 − 2.25577×10⁻⁵ h)^5.25588 Pa.', u: 'https://www.engineeringtoolbox.com/air-altitude-pressure-d_462.html' },
    { id: 'ETK', t: 'Engineering ToolBox — minor loss coefficients: gate valve fully open 0.15; flanged regular 90° elbow 0.3; swing check forward flow 2.', u: 'https://www.engineeringtoolbox.com/minor-loss-coefficients-pipes-d_626.html' },
    { id: 'EPANET', t: 'EPANET 2.2 User Manual Table 3.3 (Rossman et al., 2020), as tabulated by Water Engineering Tools: square entrance K = 0.5, exit K = 1.0. Swing-check and gate values in that table differ from Engineering ToolBox.', u: 'https://waterengineeringtools.com/tables/minor-loss-coefficients/' },
    { id: 'ETRough', t: 'Engineering ToolBox — absolute roughness k: PVC/PE 0.0015–0.007 mm; commercial steel 0.045–0.09 mm; galvanised steel 0.15 mm; new cast iron 0.25–0.8 mm.', u: 'https://www.engineeringtoolbox.com/surface-roughness-ventilation-ducts-d_209.html' },
    { id: 'BKNpsp', t: 'Beckwith & Kuffel — NPSH available: open sump NPSHA = atmospheric head ± static suction head − suction friction − vapour-pressure head. Hydraulic Institute definition cited there.', u: 'https://b-k.com/services/technical-resources/net-positive-suction-head-cavitation' },
    { id: 'HINPSH', t: 'Hydraulic Institute FAQ (Pumps & Systems, 2010): NPSHA greater than NPSHR is the first check; HI experience is that a ratio of about 2 to 5 is often needed to stay clear of damaging cavitation. Treat the ratio as ⚠ job-dependent.', u: 'https://www.pumpsandsystems.com/article/hydraulic-institute-pump-faqs-november-2010/' },
    { id: 'IEC72', t: 'IEC 60072-1:2022 preferred output series (kW), as published in the identical GOST IEC 60072-1-2024 Table 6 preferred scale.', u: 'https://www.elec.ru/files/2024/12/05/gostiec60072-1-2024.pdf' },
    { id: 'IECWeb', t: 'IEC Webstore — IEC 60072-1:2022 Rotating electrical machines — Dimensions and output series — Part 1.', u: 'https://webstore.iec.ch/en/publication/67088' },
    { id: 'GF', t: 'Grundfos Product Center — official sizing and product pages, including published curves and documents.', u: 'https://product-selection.grundfos.com/' },
    { id: 'XYL', t: 'Xylem Solver (Xylect now redirects here) — Flygt and Xylem selection, curves and documents.', u: 'https://solver.xylem.com/' },
    { id: 'SUL', t: 'Sulzer Select — official online pump selection (registration). ABS wastewater uses Sulzer’s Absel tool.', u: 'https://www.sulzer.com/en/shared/services/sulzer-select-online-pump-configuration-tool' },
    { id: 'KSB', t: 'KSB EasySelect — official selection tool; product pages offer characteristic curves and CAD downloads.', u: 'https://www.ksb.com/en-nl/tools/planning-tools/ksb-easyselect' },
    { id: 'NOV', t: 'NOV — Mono and Moyno progressing-cavity pumps, official brand pages.', u: 'https://www.nov.com/products-and-services/brands/mono-and-moyno' },
    { id: 'NET', t: 'NETZSCH Pumps & Systems — official site for NEMO progressing-cavity, dosing and related pumps.', u: 'https://pumps-systems.netzsch.com/en' }
  ];

  /* Preferred scale, IEC 60072-1 Table 6 [IEC72]. */
  var IEC_KW = [0.06, 0.09, 0.12, 0.16, 0.25, 0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 280, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900, 1000];

  /* Water vapour pressure kPa vs °C [ETVap]. Interpolated between rows. */
  var VAPOUR = [[0.01, 0.61165], [2, 0.70599], [4, 0.81355], [10, 1.2282], [14, 1.5990], [18, 2.0647], [20, 2.3393], [25, 3.1699], [30, 4.2470], [34, 5.3251], [40, 7.3849], [44, 9.1124], [50, 12.352], [54, 15.022], [60, 19.946], [70, 31.201], [80, 47.414], [90, 70.182], [96, 87.771], [100, 101.42]];

  /* Density kg/m³ [ETDens] and kinematic viscosity ×10⁻⁶ m²/s [ETVisc]. */
  var WATER = [
    [0.01, 999.85, 1.7918], [10, 999.70, 1.3065], [20, 998.21, 1.0035], [25, 997.05, 0.8927],
    [30, 995.65, 0.8007], [40, 992.22, 0.6579], [50, 988.04, 0.5531], [60, 983.20, 0.4740],
    [70, 977.76, 0.4127], [80, 971.79, 0.3643], [90, 965.31, 0.3255], [100, 958.35, 0.2938]
  ];

  /* Roughness mm. Single picks inside published ranges are marked ⚠. */
  var MATERIALS = [
    { id: 'pe', name: 'PE / PVC (smooth)', k: 0.007, note: '⚠ Upper end of Engineering ToolBox 0.0015–0.007 mm. New smooth plastic is often nearer 0.0015 mm.', src: 'ETRough' },
    { id: 'steel', name: 'Commercial steel (new)', k: 0.045, note: '⚠ Lower end of 0.045–0.09 mm. Age and scale raise this.', src: 'ETRough' },
    { id: 'galv', name: 'Galvanised steel', k: 0.15, note: 'Published single value 0.15 mm.', src: 'ETRough' },
    { id: 'ci', name: 'New cast iron', k: 0.25, note: '⚠ Lower end of 0.25–0.8 mm.', src: 'ETRough' },
    { id: 'rm-low', name: 'Rising main ≤1.1 m/s', k: 0.3, note: 'Design ks from DCG D6.3, not a bare-pipe catalogue value. Includes slime.', src: 'DCG' },
    { id: 'rm-high', name: 'Rising main 1.1–1.8', k: 0.15, note: 'Design ks from DCG D6.3 for the higher velocity band.', src: 'DCG' },
    { id: 'custom', name: 'Custom ks', k: null, note: 'Enter the ks used on the drawing or in the sewerage company calc.', src: 'DCG' }
  ];

  /* K presets. Values differ between published tables — ⚠. */
  var FITTINGS = [
    { id: 'nrv', name: 'NRV / swing check', k: 2, src: 'ETK', note: 'Engineering ToolBox swing check, forward flow. EPANET Table 3.3 lists 2.5. ⚠' },
    { id: 'gate', name: 'Gate valve, fully open', k: 0.15, src: 'ETK', note: 'Engineering ToolBox. EPANET lists 0.2. ⚠' },
    { id: 'bend', name: '90° bend, flanged regular', k: 0.3, src: 'ETK', note: 'Threaded regular 90° is listed as 1.5. ⚠' },
    { id: 'entry', name: 'Entry, square / sharp', k: 0.5, src: 'EPANET', note: 'EPANET square entrance.' },
    { id: 'exit', name: 'Exit to tank / well', k: 1.0, src: 'EPANET', note: 'Full velocity head at discharge.' }
  ];

  /* Generic example curves — not OEM data. ⚠ */
  var PRESETS = [
    {
      id: 'sewage', name: 'Generic example — Submersible sewage', generic: true,
      rpm: 1450, impeller: 220,
      shutoff: 18, bepQ: 25, bepH: 12, bepEff: 62, bepNpshr: 4.5, runQ: 40, runH: 6,
      note: 'Illustrative wastewater shape only. Not a Flygt, Sulzer or other OEM curve.'
    },
    {
      id: 'endsuction', name: 'Generic example — End-suction clean water', generic: true,
      rpm: 2900, impeller: 200,
      shutoff: 38, bepQ: 18, bepH: 28, bepEff: 74, bepNpshr: 3.2, runQ: 30, runH: 16,
      note: 'Illustrative clean-water end-suction shape only. Read the maker curve before ordering.'
    },
    {
      id: 'multi', name: 'Generic example — Multistage high-head', generic: true,
      rpm: 2900, impeller: 0,
      shutoff: 92, bepQ: 8, bepH: 70, bepEff: 68, bepNpshr: 2.6, runQ: 13, runH: 42,
      note: 'Illustrative booster / borehole-style shape only. Stage count and NPSHr are maker-specific.'
    },
    {
      id: 'channel', name: 'Generic example — Channel / vortex wastewater', generic: true,
      rpm: 1450, impeller: 240,
      shutoff: 16, bepQ: 30, bepH: 10, bepEff: 55, bepNpshr: 5.0, runQ: 48, runH: 5,
      note: 'Illustrative solids-handling shape, flatter and lower efficiency than clean-water. Not an OEM curve.'
    }
  ];

  var TYPES = [
    { id: 'endsuction', name: 'End-suction centrifugal', fluids: ['clean'], solids: ['none', 'small'], lift: ['flooded', 'low'],
      pros: 'Simple, cheap to maintain, good efficiency on clean water. Easy to strip on a dry floor.',
      watch: 'Needs a flooded suction or a short lift. Rags and grit wreck the wear rings and seal.',
      uk: 'Booster sets, washwater, treated effluent and building services.' },
    { id: 'vortex', name: 'Submersible vortex', fluids: ['sewage', 'slurry'], solids: ['rags', 'small', 'grit'], lift: ['flooded'],
      pros: 'Recessed impeller lets rags and solids pass. Sits in the wet well, so no suction lift.',
      watch: 'Lower efficiency than a channel impeller. Still rags if the duty is far left of BEP.',
      uk: 'Small foul pumping stations and unscreened sewage where a free passage matters more than efficiency.' },
    { id: 'channel', name: 'Submersible channel', fluids: ['sewage', 'clean'], solids: ['small', 'none'], lift: ['flooded'],
      pros: 'Better efficiency than vortex when solids are modest. Standard wet-well machine on many UK sites.',
      watch: 'Needs the free passage the maker states. Screened sewage is kinder than raw rags.',
      uk: 'Adopted foul stations and treated-effluent transfer, usually on a duckfoot and guide rails.' },
    { id: 'chopper', name: 'Submersible chopper / cutter', fluids: ['sewage'], solids: ['rags'], lift: ['flooded'],
      pros: 'Cuts rags so a smaller rising main can still be used where a macerator is accepted.',
      watch: 'Cutter wear, and the sewerage company may refuse a main below its usual bore. ⚠',
      uk: 'Difficult catchments, small-bore rising mains, and sites with wipes and rags.' },
    { id: 'pc', name: 'Progressive cavity', fluids: ['sludge', 'slurry', 'dose'], solids: ['grit', 'small'], lift: ['flooded', 'low'],
      pros: 'Handles viscous sludge and keeps a fairly steady flow against changing head.',
      watch: 'Dry running kills the stator. Needs a dry-run trip and the right elastomer.',
      uk: 'Sludge transfer, cake, and some chemical or polymer duties. Mono and Netzsch are common names.' },
    { id: 'dose', name: 'Peristaltic / diaphragm dosing', fluids: ['dose'], solids: ['none'], lift: ['flooded', 'low', 'high'],
      pros: 'Meters small flows. Hose or diaphragm keeps the chemical off the drive.',
      watch: 'Hose life, pulsation, and back-pressure from the injection point. Not a transfer pump.',
      uk: 'Ferric, hypochlorite, polymer and pH correction on treatment works.' },
    { id: 'multi', name: 'Multistage booster', fluids: ['clean'], solids: ['none'], lift: ['flooded', 'low'],
      pros: 'High head from stacked stages in a small footprint.',
      watch: 'Clean water only. Poor NPSH or grit scores the stages. Follow the maker NPSHr curve.',
      uk: 'Potable boosters, washwater and high-head clean-water transfer.' }
  ];

  var SURVEY = [
    'Wet-well invert level, and pump start / stop / alarm levels',
    'Static lift from the lowest pumping water level to the discharge point',
    'Rising-main DN or OD, material, lining, and route length',
    'Fittings: bends, NRVs, isolation valves, entry and exit',
    'High points on the rising main, and whether air valves are fitted',
    'Existing motor nameplate: kW, voltage, rpm, current, IP rating',
    'Pump nameplate: maker, type, impeller, serial, duty if stamped',
    'Drawdown flow test: well size, drop, and pump-down time',
    'Fluid: screened or raw sewage, sludge, clean water, chemical, grit',
    'Suction arrangement: flooded well, or lift; any suction pipe length',
    'Site elevation if well above sea level, and water temperature',
    'Power supply: DOL, soft start or VFD, and available spare ways'
  ];

  var FAULTS = [
    { t: 'Mechanical seal leak', d: 'Weeping from the seal chamber, or oil in the leakage tell-tale on a submersible. Faces scored by dry running, grit, or a shaft that is not turning true. Isolate, prove dead, and follow the maker’s seal kit — do not run a dry seal “to see”.' },
    { t: 'Cavitation', d: 'Gravel noise, falling flow, pitted impeller eye. NPSHa has dropped below what the pump needs: blocked suction, low wet-well level, hot water, or a long suction lift. Compare NPSHa with the curve NPSHr, and leave a margin. ⚠' },
    { t: 'Air entrainment', d: 'Similar noise, but the cause is air, not vapour: vortexing in a shallow wet well, a leaking suction joint, or a falling inlet that plunges. Raise the stop level, baffle the inlet, or repair the leak. NPSH sums will not fix an air leak.' },
    { t: 'Duckfoot / pedestal seal bypass', d: 'The pump is running but the well is not dropping as it should. The claw or seal ring is not seated, the pedestal face is worn, or debris holds the pump off the duckfoot. Lift, clean the faces, and check the OEM claw — they are not interchangeable. ⚠' },
    { t: 'Ragging', d: 'Current high, flow low, pump hot. Wipes and rags wrap the impeller or block the volute. Isolate and lock off before opening. A vortex or cutter may suit the catchment better than a tight channel impeller.' },
    { t: 'Running off the curve / dead-heading', d: 'Closed valve or blocked main: flow near zero, head near shut-off, motor may trip or the casing heats. A duty far right of BEP overloads the motor and can cavitate. Read the curve; do not leave a centrifugal pump dead-headed.' },
    { t: 'NRV slam / water hammer', d: 'A bang when the pump stops, sometimes a burst or a moved pipe. The column reverses and the check valve shuts late. Look at the NRV type, air valves, and whether a surge study is needed on a long main. ⚠' }
  ];

  var OEM = [
    { name: 'Grundfos Product Center', url: 'https://product-selection.grundfos.com/', note: 'Curves, datasheets and CAD from the product pages.' },
    { name: 'Xylem Solver (Flygt / Xylect)', url: 'https://solver.xylem.com/', note: 'Xylect now redirects here. Curves and documents for Flygt wastewater pumps.' },
    { name: 'Sulzer Select', url: 'https://www.sulzer.com/en/shared/services/sulzer-select-online-pump-configuration-tool', note: 'Registration needed. ABS wastewater selection uses Sulzer Absel.' },
    { name: 'KSB EasySelect', url: 'https://www.ksb.com/en-nl/tools/planning-tools/ksb-easyselect', note: 'Curves, datasheets and CAD from the selection tool and product pages.' },
    { name: 'NOV Mono / Moyno', url: 'https://www.nov.com/products-and-services/brands/mono-and-moyno', note: 'Progressing-cavity ranges. Selection is usually through NOV, not a public curve plotter.' },
    { name: 'NETZSCH Pumps & Systems', url: 'https://pumps-systems.netzsch.com/en', note: 'NEMO progressing-cavity and dosing ranges. Ask NETZSCH for the curve and spare-parts list.' }
  ];

  /* Acronyms and shorthand used on the three tabs. Own wording. */
  var GLOSSARY = [
    { a: '3D', e: 'Three-dimensional', d: 'Maker layout models of the pump, usually the outer envelope rather than the internals.' },
    { a: 'ANSI', e: 'American National Standards Institute', d: 'Cited with Hydraulic Institute pump standards in the sources list.' },
    { a: 'bar g', e: 'Bar gauge', d: 'Pressure above atmosphere, as a site pressure gauge usually reads.' },
    { a: 'BEP', e: 'Best efficiency point', d: 'The flow and head where the pump runs most efficiently.' },
    { a: 'BS', e: 'British Standard', d: 'A UK national standard, often published with a matching European Norm.' },
    { a: 'CAD', e: 'Computer-aided design', d: 'Maker drawing or 3D files of the pump outline, flanges and lifting points.' },
    { a: 'DCG', e: 'Design and Construction Guidance', d: 'Water UK rules used here for rising-main velocity and design ks.' },
    { a: 'DN', e: 'Nominal diameter', d: 'The size name of a pipe or flange. It is not always the exact bore.' },
    { a: 'DOE', e: 'Department of Energy', d: 'US agency whose pump tip sheet is cited for the affinity laws.' },
    { a: 'DOL', e: 'Direct on line', d: 'Starting the motor straight on the mains, with no soft starter or VFD.' },
    { a: 'EN', e: 'European Norm', d: 'A European standard, such as EN 752 for drains and sewers.' },
    { a: 'HI', e: 'Hydraulic Institute', d: 'Pump body whose notes this app cites for operating region and NPSH margin.' },
    { a: 'H–Q', e: 'Head versus flow', d: 'The usual pump-curve plot: head up the side, flow along the bottom.' },
    { a: 'ID', e: 'Internal diameter', d: 'The pipe bore used for velocity and friction.' },
    { a: 'IEC', e: 'International Electrotechnical Commission', d: 'Here, the preferred motor kilowatt steps used to pick the next motor size.' },
    { a: 'IP', e: 'Ingress Protection', d: 'The dust and water rating stamped on a motor nameplate.' },
    { a: 'JSON', e: 'JavaScript Object Notation', d: 'The file format used to export and import custom pump curves.' },
    { a: 'K', e: 'Loss coefficient', d: 'A fitting’s minor-loss factor. Head lost is K times the velocity head.' },
    { a: 'ks', e: 'Hydraulic roughness', d: 'The roughness height used in the friction calculation, in millimetres.' },
    { a: 'NPSH', e: 'Net positive suction head', d: 'The pressure margin of the liquid above boiling at the pump inlet.' },
    { a: 'NPSHa', e: 'Net positive suction head available', d: 'The NPSH the site actually provides at the pump.' },
    { a: 'NPSHr', e: 'Net positive suction head required', d: 'The NPSH the pump needs, read from the maker curve.' },
    { a: 'NRV', e: 'Non-return valve', d: 'A check valve that lets flow go one way and stops the rising main draining back.' },
    { a: 'OD', e: 'Outside diameter', d: 'The outer size of the pipe, often the figure stamped on plastic mains.' },
    { a: 'OEM', e: 'Original equipment manufacturer', d: 'The company that made the pump.' },
    { a: 'PDF', e: 'Portable Document Format', d: 'Spare-parts sheets, service manuals, and Print / Save PDF.' },
    { a: 'PE', e: 'Polyethylene', d: 'A smooth plastic pipe material.' },
    { a: 'pH', e: 'Acidity or alkalinity', d: 'A scale of how acid or alkaline the liquid is. Neutral water is about 7.' },
    { a: 'POR', e: 'Preferred operating region', d: 'The flow band around BEP where continuous running is usually acceptable. This app uses 70–120% of BEP flow. ⚠' },
    { a: 'PVC', e: 'Polyvinyl chloride', d: 'A smooth plastic pipe material.' },
    { a: 'Q', e: 'Flow rate', d: 'Volume of liquid per unit time. On the curve plot, Q is the horizontal axis.' },
    { a: 'rpm', e: 'Revolutions per minute', d: 'Pump or motor speed.' },
    { a: 'SfA', e: 'Sewers for Adoption', d: 'The earlier Water UK adoption guide, cited with the later DCG.' },
    { a: 'SG', e: 'Specific gravity', d: 'How heavy the liquid is compared with water. Water is 1.00.' },
    { a: 'SSG', e: 'Sewerage Sector Guidance', d: 'The Water UK document that holds the Design and Construction Guidance.' },
    { a: 'STEP', e: 'Standard for the Exchange of Product model data', d: 'A common 3D CAD file type from maker portals. It is usually the outer envelope, not the spare-parts list.' },
    { a: 'TDH', e: 'Total dynamic head', d: 'The head the pump must produce: static lift, pressure difference, friction and fitting losses.' },
    { a: 'VFD', e: 'Variable frequency drive', d: 'A motor controller that changes pump speed and slides the pump curve.' },
    { a: 'ΣK', e: 'Sum of K', d: 'All the fitting loss coefficients added together.' }
  ];

  root.PumpData = {
    SOURCES: SOURCES,
    IEC_KW: IEC_KW,
    VAPOUR: VAPOUR,
    WATER: WATER,
    MATERIALS: MATERIALS,
    FITTINGS: FITTINGS,
    PRESETS: PRESETS,
    TYPES: TYPES,
    SURVEY: SURVEY,
    FAULTS: FAULTS,
    OEM: OEM,
    GLOSSARY: GLOSSARY,
    G: 9.80665,
    POR_LO: 0.70,
    POR_HI: 1.20,
    V_MIN_RM: 0.75,
    V_MAX_RM: 1.8,
    SCHEMA: 'pump-curve-v1'
  };
})(typeof window !== 'undefined' ? window : global);
