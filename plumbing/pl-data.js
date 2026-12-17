/* pl-data.js — sourced data for Plumbing (global PL_DATA). Every figure is tied to an entry in SOURCES.
 * ⚠ = maker-specific, conflicting between sources, or the standard itself could not be checked (paywalled).
 */
(function () {
  const SOURCES = [
    { id: 'wedX', t: 'Wednesbury Tube (Mueller) — Black Label EN 1057 data sheet (formerly BS 2871 Table X): sizes, tempers, max working pressures, kg/m, bending note', u: 'https://www.wednesburytube.com/downloads/UK/BlackLabel-v3.pdf' },
    { id: 'wedY', t: 'Wednesbury Tube (Mueller) — White Label EN 1057 data sheet (formerly Table Y): sizes, R250/R290/R220 pressures, kg/m, spring bending limit', u: 'https://www.wednesburytube.com/downloads/UK/WhiteLabel-v2.pdf' },
    { id: 'wedZ', t: 'Wednesbury Tube (Mueller) — Red Label EN 1057 data sheet (formerly Table Z): sizes, pressures, kg/m, "cannot be bent" (copy hosted by a stockist)', u: 'https://www.omraniyadubai.com/pdf/red_label_data_sheet.pdf' },
    { id: 'etb', t: 'Engineering ToolBox — BS 2871 copper tubes Table X, Y and Z: wall thickness and working pressure, 6–159 mm', u: 'https://www.engineeringtoolbox.com/copper-tube-working-pressure-d_20.html' },
    { id: 'lawton', t: 'Lawton Tubes — copper tube straight lengths and coils (part list: OD, wall, temper, Table X/Y/W)', u: 'https://lawtontubes.co.uk/product/copper-tube-plain-straight-length/' },
    { id: 'lawfix', t: 'Lawton Tubes — Fixing Copper Tube data sheet (support intervals, bracing, expansion)', u: 'https://lawtontubes.co.uk/wp-content/uploads/2021/06/Fixing-Copper-Tube.pdf' },
    { id: 'mcib', t: 'Mueller Europe — Copper Tube in Buildings (expansion 16.8×10⁻⁶/°C, density, bending guide, clip spacing Table 10, soldering and compression jointing)', u: 'https://www.specifiedby.com/mueller-europe/kuterlon-copper-tube-to-bs-en-1057-r220-r250-r290/copper-tube-in-buildings_ddafacf7.pdf' },
    { id: 'stev', t: 'Stevenson Plumbing & Electrical Supplies — Imperial copper pipe size information (UK imperial OD chart)', u: 'https://www.stevensonplumbing.co.uk/imperial-copper-pipe.html' },
    { id: 'conex', t: 'Conex Bänninger — Conex Compression technical brochure (jointing steps, turns table, torque values, insertion depths, spanner sizes, liners)', u: 'https://conexbanninger.com/en/wp-content/uploads/sites/12/2024/08/Conex-Compression-Tech-Brochure-International-17-02-25-New-Branding-WEB.pdf' },
    { id: 'kuter', t: 'Pegler Yorkshire — Kuterlite compression fittings brochure (turns, remaking joints)', u: 'https://www.mytub.co.uk/product_images/Pegler_Yorkshire_KuterCompFit_Brochure.pdf' },
    { id: 'xpi', t: 'Pegler Yorkshire — VSH XPress installation instructions (socket depths, press procedure, 66.7 mm slings)', u: 'https://www.wolseley.co.uk/wcsstore/ExtendedSitesCatalogAssetStore/images/products/AssetPush/DTP_AssetPushHighRes/std.lang.all/ti/on/VSH_XPress_Installation.pdf' },
    { id: 'vsh', t: 'Aalberts integrated piping systems — VSH XPress technical manual (M-profile, Leak Before Pressed, O-ring types)', u: 'https://aalberts-ips.eu/wp-content/uploads/sites/5/2023/10/VSH-XPress_A4TM_5007134_2026_5.0_EN.pdf' },
    { id: 'bpress', t: 'Conex Bänninger — >B< Press & >B< Press XL technical brochure (unpressed joint indicator 0.1–6.0 bar, insertion depths, M-profile jaws, distance from brazed joints)', u: 'https://conexbanninger.com/wp-content/uploads/2025/06/BPress-Tech-Brochure-UK-19-03-26-WEB.pdf' },
    { id: 'mapress', t: 'Geberit — Mapress planning and installation guide (pressing indicator, stainless pipe bracket spacing incl. EN 806-4 values, expansion coefficients)', u: 'https://www.geberit.co.uk/_assets/local-media/literature/installation-guides/geberit-mapress-installation-guide.pdf' },
    { id: 'viega', t: 'Viega UK — SC-Contur (unpressed connections leak during testing)', u: 'https://www.viega.co.uk/en/products/Press%20connection%20technology/Profipress-and-Profipress-S/SC-Contur.html' },
    { id: 'sf', t: 'JG Speedfit — Plastic push-fit for plumbing & heating, Technical Specs Guide (July 2024)', u: 'https://www.johnguest.com/sites/jg/files/2024-08/JG%20Speedfit%20Technical%20Specs%20Guide%20July%202024.pdf' },
    { id: 'hep', t: 'Wavin — Hep2O Installer Guide (insertion depths, demounting, bend radii, clipping, testing, fault finding)', u: 'https://mediahub.wavin.com/asset/6470097a-60e8-4600-bfd2-159d683f7c60/Hep2O-Installer-Guide.pdf' },
    { id: 'wavfaq', t: 'Wavin MyPortal — "What is the thermal expansion of Hep2O?" (PB 0.13 mm/m per °C)', u: 'https://myportal.wavin.co.uk/forum/what-thermal-expansion-hep2o' },
    { id: 'hil', t: 'Hilmor (DiversiTech) — HIL-GLM tube bender instructions and data sheet (15 and 22 mm formers, marking, offsets)', u: 'https://www.diversitech.global/storage/app/media/DataSheets/Installation%20Instructions/HILMOR-Gear-Bender-Instructions-GLM-A4.pdf' },
    { id: 'wruks', t: 'Water Regs UK — Capillary jointing using solders and fluxes, leaflet 9-04-02 (lead-free solder, fluxing, heating, flushing)', u: 'https://www.waterregsuk.co.uk/downloads/publications/aims/9-04-02-soldersfluxes-v3-1web-_apr2021_.pdf' },
    { id: 'nfu', t: 'NFU Mutual — Fire safety guide to hot works (clearing combustibles, blankets, 60-minute monitoring)', u: 'https://www.nfumutual.co.uk/globalassets/business/rms/2021-update/hot-works-fire-safety-guide.pdf' },
    { id: 'regs', t: 'The Water Supply (Water Fittings) Regulations 1999 (SI 1999/1148) — regulation 5 (notification), Schedule 1 (fluid categories), Schedule 2 (requirements incl. paras 10–15)', u: 'https://www.legislation.gov.uk/uksi/1999/1148/contents/made' },
    { id: 'wrukbf', t: 'Water Regs UK — Different types of backflow prevention (Regulators\u2019 Specification tables, Type AA/AB notes)', u: 'https://www.waterregsuk.co.uk/topics/different-types-of-backflow-prevention/' },
    { id: 'defra', t: 'Defra — Specification on the Prevention of Backflow (dated 6 May 2026; comes into effect 6 May 2027)', u: 'https://assets.publishing.service.gov.uk/media/69f2092ab0c3a4023e5d6e2f/_1_Specification_on_the_Prevention_of_Backflow.pdf' },
    { id: 'south', t: 'Southern Water — Installing, modifying and maintaining domestic plumbing systems (servicing valves, fluid category examples, testing, flushing, disinfection, notification)', u: 'https://www.southernwater.co.uk/media/uidd51te/watersupplyregs.pdf' },
    { id: 'esw', t: 'Essex & Suffolk Water (Northumbrian Water Group) — Guidance Note 3: Pressure testing of new water service pipework (BS EN 806-4 Tests A and B)', u: 'https://www.eswater.co.uk/globalassets/customer-pdfs/developer-pdfs/esw/pressure-testing-of-new-supplies-esw.pdf' },
    { id: 'gps', t: 'Aliaxis — GPS PE pipe product handbook, potable water (above-ground PE support spacing)', u: 'https://www.aliaxis.co.uk/website/aliaxis-uk/Downloads/Handbooks/Potable%20Water_GPS%20PE%20Pipe_Product%20handbook.pdf' },
    { id: 'radius', t: 'Radius Systems — Above ground polyethylene pipe support (black PE100 for UV, bracket advice)', u: 'https://www.radius-systems.com/uploads/documents/RS-Above-ground-PE-pipe-support.pdf' },
    { id: 'bfpa', t: 'British Fluid Power Association — How to: application of thread sealant (tapes, pastes and adhesives)', u: 'https://bfpa.co.uk/wp-content/uploads/2019/06/How-to...-Application-of-Thread-Sealant-tapes-pastes-and-adhesives.pdf' },
    { id: 'fermit', t: 'Fermit — FRp PTFE thread sealing tape technical data sheet (EN 751-3, DN ≤ 10, wrapping direction, 50% overlap)', u: 'https://www.fermit.de/files/fermit/media/pdf/Technische%20Datenblaetter%20EN/01_sanitaer-und-heizungs-technik/TD_24010_Fermit_FRp_Gewindedichtband_EN.pdf' },
    { id: 'loc55', t: 'Henkel — LOCTITE 55 Pipe Cord technical data sheet (WRAS / BS 6920, EN 751-2 ARp, taper threads to 4")', u: 'https://datasheets.tdx.henkel.com/LOCTITE-55-Pipe-Cord-en_GL.pdf' },
    { id: 'roy', t: 'RoyMech — Pipe threads to BS EN ISO 228 and BS EN 10226 (G, R, Rp, Rc designations; G thread dimensions)', u: 'https://www.roymech.co.uk/Useful_Tables/Flanges/Pipe_Threads.html' },
    { id: 'newman', t: 'Newman Tools — Tap drill sizes incl. BSP (TPI, major diameter); same data as the Machining app', u: 'https://www.newmantools.com/tapdrill.htm' },
    { id: 'swn', t: 'Scottish Water — Your guide to noise in pipes (water hammer, air chambers, PRVs, loose pipes)', u: 'https://www.scottishwater.co.uk/-/media/ScottishWater/Document-Hub/Factsheets-and-Leaflets/Factsheets/240921SWNoiseinPipesv2lr.pdf' },
    { id: 'wsb', t: 'WaterSafe — "I can hear a banging noise coming from my pipework"', u: 'https://www.watersafe.org.uk/advice/common_plumbing_questions1/noisy_pipes/i_can_hear_a_banging_noise_coming_from_my_pipework_what_could_it_be/' },
    { id: 'wsf', t: 'WaterSafe — What should I do if a pipe freezes?', u: 'https://www.watersafe.org.uk/advice/general_plumbing_advice/winter_advice/what_should_i_do_if_a_pipe_freezes/' },
    { id: 'vai', t: 'Vaillant UK — How to clear an airlock in a hot water system', u: 'https://www.vaillant.co.uk/advice/heating-tips/home-advice/how-to-clear-an-airlock-in-a-hot-water-system/' },
    { id: 'wras', t: 'WRAS — Approvals Directory (search WRAS-approved products)', u: 'https://www.wrasapprovals.co.uk/approvals-directory/' },
    { id: 'bpec', t: 'BPEC — Essential Plumbing Skills: Copper Pipe (most benders bend at 4 × diameter to the centre line; 15 mm 60 mm, 22 mm 88 mm)', u: 'https://bpec.org.uk/wp-content/uploads/2019/11/BPEC-Essential-Plumbing-Skills-Copper-Pipefinal-version.pdf' },
    { id: 'bpec2', t: 'BPEC — Copper Skills: producing bends and offsets (4 × diameter centreline radius; spring back)', u: 'http://bpec.org.uk/wp-content/uploads/2016/01/BPEC-Copper-Bends.pdf' },
    { id: 'robend', t: 'Rothenberger — ROBEND H+W Plus operating instructions (R column: 15 mm 45 mm, 22 mm 81 mm) and product page', u: 'https://rothenberger.com/gb-en/products/manual-bending-devices/robend-h-w-plus-15mm-with-handle-bar-24515' },
  ];

  // Copper density 8.9 g/cm³ [mcib] — used only to calculate kg/m where no maker figure was found (marked "calc").
  const CU_DENSITY = 8.9;
  // EN 1057 copper tube. Each row: OD mm, then per table { w: wall mm, t: temper, p: max working pressure bar (≤65 °C), kg: kg/m (null = calc), src }
  // 15–267 mm X: [wedX]. 15–108 Y: [wedY]. 15–54 Z: [wedZ]. 6–12 mm and Z above 54 mm: BS 2871 values [etb] (N/mm² × 10 = bar); Table X 6–12 walls also [lawton].
  const COPPER = [
    { od: 6, X: { w: 0.6, t: 'R250', p: 133, kg: null, s: 'etb' }, Y: { w: 0.8, t: 'R250/R220', p: 144, kg: null, s: 'etb' }, Z: { w: 0.5, t: 'R290', p: 113, kg: null, s: 'etb' } },
    { od: 8, X: { w: 0.6, t: 'R250', p: 97, kg: null, s: 'etb' }, Y: { w: 0.8, t: 'R250/R220', p: 105, kg: null, s: 'etb' }, Z: { w: 0.5, t: 'R290', p: 98, kg: null, s: 'etb' } },
    { od: 10, X: { w: 0.6, t: 'R250', p: 77, kg: null, s: 'etb' }, Y: { w: 0.8, t: 'R250/R220', p: 82, kg: null, s: 'etb' }, Z: { w: 0.5, t: 'R290', p: 78, kg: null, s: 'etb' } },
    { od: 12, X: { w: 0.6, t: 'R250', p: 63, kg: null, s: 'etb' }, Y: { w: 0.8, t: 'R250/R220', p: 67, kg: null, s: 'etb' }, Z: { w: 0.5, t: 'R290', p: 64, kg: null, s: 'etb' } },
    { od: 15, X: { w: 0.7, t: 'R250', p: 58, kg: 0.280, s: 'wedX' }, Y: { w: 1.0, t: 'R250 · R220', p: '87 · 67', kg: 0.391, s: 'wedY' }, Z: { w: 0.5, t: 'R290', p: 50, kg: 0.203, s: 'wedZ' } },
    { od: 22, X: { w: 0.9, t: 'R250', p: 51, kg: 0.531, s: 'wedX' }, Y: { w: 1.2, t: 'R250 · R220', p: '69 · 57', kg: 0.698, s: 'wedY' }, Z: { w: 0.6, t: 'R290', p: 41, kg: 0.359, s: 'wedZ' } },
    { od: 28, X: { w: 0.9, t: 'R250', p: 40, kg: 0.682, s: 'wedX' }, Y: { w: 1.2, t: 'R250 · R220', p: '55 · 42', kg: 0.899, s: 'wedY' }, Z: { w: 0.6, t: 'R290', p: 32, kg: 0.460, s: 'wedZ' } },
    { od: 35, X: { w: 1.2, t: 'R250', p: 42, kg: 1.134, s: 'wedX' }, Y: { w: 1.5, t: 'R250', p: 54, kg: 1.405, s: 'wedY' }, Z: { w: 0.7, t: 'R290', p: 30, kg: 0.671, s: 'wedZ' } },
    { od: 42, X: { w: 1.2, t: 'R290 ⚠', p: 35, kg: 1.369, s: 'wedX' }, Y: { w: 1.5, t: 'R290', p: 53, kg: 1.699, s: 'wedY' }, Z: { w: 0.8, t: 'R290', p: 28, kg: 0.922, s: 'wedZ' } },
    { od: 54, X: { w: 1.2, t: 'R290', p: 27, kg: 1.772, s: 'wedX' }, Y: { w: 2.0, t: 'R290', p: 55, kg: 2.908, s: 'wedY' }, Z: { w: 0.9, t: 'R290', p: 25, kg: 1.336, s: 'wedZ' } },
    { od: 66.7, X: { w: 1.2, t: 'R290', p: 26, kg: 2.197, s: 'wedX' }, Y: { w: 2.0, t: 'R290', p: 45, kg: 3.617, s: 'wedY' }, Z: { w: 1.0, t: 'R290', p: 20, kg: null, s: 'etb' } },
    { od: 76.1, X: { w: 1.5, t: 'R290', p: 29, kg: 3.134, s: 'wedX' }, Y: { w: 2.0, t: 'R290', p: 39, kg: 4.151, s: 'wedY' }, Z: { w: 1.2, t: 'R290', p: 19, kg: null, s: 'etb' } },
    { od: 108, X: { w: 1.5, t: 'R290', p: 20, kg: 4.472, s: 'wedX' }, Y: { w: 2.5, t: 'R290', p: 34, kg: 7.383, s: 'wedY' }, Z: { w: 1.2, t: 'R290', p: 17, kg: null, s: 'etb' } },
    { od: 133, X: { w: 1.5, t: 'R290', p: 16, kg: 5.531, s: 'wedX' }, Y: null, Z: { w: 1.5, t: 'R290', p: 16, kg: null, s: 'etb' } },
    { od: 159, X: { w: 2.0, t: 'R290', p: 18, kg: 8.800, s: 'wedX' }, Y: null, Z: { w: 1.5, t: 'R290', p: 15, kg: null, s: 'etb' } },
    { od: 219, X: { w: 3.0, t: 'R290', p: 20, kg: 18.202, s: 'wedX' }, Y: null, Z: null },
    { od: 267, X: { w: 3.0, t: 'R290', p: 16, kg: 22.247, s: 'wedX' }, Y: null, Z: null },
  ];
  // Microbore / soft coils (Table W/Y annealed) [lawton]
  const COILS = [[6, 0.6, 'TW', 'R220'], [8, 0.6, 'TW', 'R220'], [10, 0.7, 'TW', 'R220'], [10, 0.8, 'TY', 'R220'], [15, 1.0, 'TY', 'R220'], [22, 1.2, 'TY', 'R220']];
  // EN 1057 OD tolerance on mean diameter [wedX]: [over, up to and incl., ±mm]
  const OD_TOL = [[6, 18, 0.04], [18, 28, 0.05], [28, 54, 0.06], [54, 76.1, 0.07], [76.1, 108, 0.07], [108, 159, 0.2], [159, 267, 0.6]];
  // Old UK imperial copper: nominal bore and OD [stev]
  const IMPERIAL = [['½"', 0.596, 15.14, 15], ['¾"', 0.846, 21.49, 22], ['1"', 1.112, 28.24, 28], ['1¼"', 1.362, 34.59, 35], ['1½"', 1.612, 40.94, 42], ['2"', 2.218, 56.34, 54]];

  // Conex Compression: turns after hand-tight (Table 7) [conex]
  const CONEX_TURNS = [
    ['Copper EN 1057 R250 (half hard)', '1¼', '1', '¾'],
    ['Copper EN 1057 R290 (hard)', '1', '¾', '½'],
    ['Copper EN 1057 R220 (annealed) — liner required', '1¼', '1', '—'],
  ];
  const CONEX_TURNS_OTHER = [['Stainless EN 10312, 6–22 mm', '¾'], ['Stainless, 28 mm', '½'], ['Carbon steel EN 10305, 6–22 mm', '¾'], ['Carbon steel, 28 mm', '½'], ['PB or PE-X plastic, 10–28 mm (with liner)', '1½']];
  // Conex torque alternative (Table 8), copper only [conex]
  const CONEX_TORQUE = [['6–10', '20 ± 5'], ['15', '30 ± 5'], ['22', '40 ± 5'], ['28', '55 ± 5'], ['35–54', '100 ± 5']];
  // Conex insertion depth E, min tube length L, min distance A, spanner (Tables 5–6) [conex]
  const CONEX_DIMS = [[8, 17, 49, 15, 16], [10, 18, 51, 15, 18], [12, 20, 56, 16, 20], [15, 21, 58, 16, 25], [22, 25, 67, 17, 33], [28, 26, 69, 17, 39], [35, 31, 81, 19, 48], [42, 34, 85, 21, 57], [54, 41, 106, 24, 72]];
  // Press: socket / insertion depth (mm) [xpi] and [bpress]
  const PRESS_DEPTH = [[12, 17, 18], [15, 20, 22], [18, 20, 22], [22, 21, 23], [28, 23, 24], [35, 26, 26], [42, 30, 36], [54, 35, 40], [66.7, 50, null], [76.1, 50, null], [108, 64, null]];
  // >B<Press minimum distance from an existing brazed joint (mm) [bpress]
  const BPRESS_BRAZE = [[12, 5], [15, 5], [18, 5], [22, 5], [28, 5], [35, 10], [42, 15], [54, 20]];
  // Push-fit: Speedfit pipe stop distance [sf]; Hep2O insertion depth incl. sleeve [hep]
  const PUSH_DEPTH = [[10, 20, 28], [15, 30, 32], [22, 35, 33], [28, 44, 36]];

  // Minimum bend radius (copper makers) [mcib] Table 9 (root = inside radius). Not the radius a hand bender's former produces.
  const BEND_CU = [['Under 10 mm', '3 × OD', 'External spring or bending machine'], ['10–22 mm', '3 × OD', 'Internal spring or bending machine'], ['Over 22 mm', '3 × OD', 'Bending machine']];
  // Hand bender radii: [bender, 15 mm, 22 mm, radius type, note]
  const BENDER_R = [
    ['Typical hand bender (BPEC general guide)', '60 mm', '88 mm', 'Centreline (4 \u00d7 OD)', 'BPEC says \u201cmost benders\u201d. Not tied to one brand.'],
    ['Rothenberger ROBEND H+W Plus', '45 mm \u26a0', '81 mm \u26a0', 'Not stated \u26a0', 'From the R column of the operating instructions.'],
  ];
  // Plastic minimum bend radii (mm): [OD, Speedfit PEX with clips, Speedfit PB with clips, Speedfit cold-forming bend, Hep2O 8×D] [sf] [hep]
  const BEND_PLASTIC = [[10, 100, 80, 30, 80], [15, 175, 175, 75, 120], [22, 225, 225, 110, 176], [28, 300, 300, null, null]];

  // Supports. Copper [mcib] Table 10: [OD, vertical m, horizontal m]
  const CLIP_CU = [[6, 0.6, 0.4], [8, 0.9, 0.6], [10, 1.2, 0.8], [12, 1.5, 1.0], [15, 1.8, 1.2], [22, 2.4, 1.8], [28, 2.4, 1.8], [35, 3.0, 2.4], [42, 3.0, 2.4], [54, 3.0, 2.7], [67, 3.6, 3.0], [76.1, 3.6, 3.0], [108, 3.6, 3.0], [133, 3.6, 3.0], [159, 4.2, 3.6]];
  // Stainless (Geberit Mapress Table 81): [OD, Geberit recommended m, EN 806-4 m] [mapress]
  const CLIP_SS = [[12, 1.5, 1.0], [15, 1.5, 1.0], [18, 1.5, 1.2], [22, 2.5, 1.8], [28, 2.5, 1.8], [35, 3.5, 2.4], [42, 3.5, 2.4], [54, 3.5, 2.7], [76.1, 5.0, 3.0], [88.9, 5.0, 3.0], [108, 5.0, 3.0]];
  // Plastic push-fit pipe, surface mounted: [OD, Speedfit H mm, Speedfit V mm, Hep2O H m, Hep2O V m] [sf] [hep]
  const CLIP_PL = [[10, 300, 500, 0.3, 0.5], [15, 300, 500, 0.3, 0.5], [22, 500, 800, 0.5, 0.8], [28, 800, 1000, 0.8, 1.0]];
  // MDPE / PE SDR11 above ground, horizontal (vertical may be doubled) [gps]
  const CLIP_PE = [[20, 0.6], [25, 0.7], [32, 0.9], [63, 1.1]];
  // Linear expansion, mm per metre per °C
  const EXPANSION = [
    { id: 'cu', name: 'Copper', a: 0.0168, src: 'mcib', note: '16.8 × 10⁻⁶ per °C (20–100 °C)' },
    { id: 'ss', name: 'Stainless 1.4401 (316)', a: 0.0165, src: 'mapress', note: 'Geberit Mapress Stainless' },
    { id: 'ss430', name: 'Stainless 1.4521', a: 0.0104, src: 'mapress', note: 'Geberit Mapress Stainless' },
    { id: 'pb', name: 'Polybutylene (Hep2O)', a: 0.13, src: 'wavfaq', note: '0.13 mm/m per °C' },
    { id: 'pex', name: 'PE-X (Speedfit) ⚠', a: 0.01 * 1000 / 62, src: 'sf', note: 'Speedfit gives 1% of length between 20 and 82 °C; averaged here (calc ≈ 0.161) ⚠' },
  ];

  // BSP pipe threads: [size, TPI, major dia mm] — G dimensions [roy]; ¾" major dia from [newman] (RoyMech prints 26,411) ⚠
  const BSP = [['⅛', 28, 9.728], ['¼', 19, 13.157], ['⅜', 19, 16.662], ['½', 14, 20.955], ['¾', 14, 26.441], ['1', 11, 33.249], ['1¼', 11, 41.910], ['1½', 11, 47.803], ['2', 11, 59.614]];

  // Backflow: [type, description, back-pressure cat, back-siphonage cat] ('X' = not acceptable) [wrukbf] [defra]
  const BF_AIR = [['AA', 'Air gap with unrestricted discharge above spillover level', '5', '5'], ['AB', 'Air gap with weir overflow', '5', '5'], ['AC', 'Air gap with vented submerged inlet', '3', '3'], ['AD', 'Air gap with injector', '5', '5'], ['AF', 'Air gap with circular overflow', '4', '4'], ['AG', 'Air gap with minimum size circular overflow (by measure or vacuum test)', '3', '3'], ['AUK1', 'Air gap with interposed cistern (e.g. WC suite)', '3', '5'], ['AUK2', 'Tap gap over domestic sanitary appliances (basin, bidet, bath, shower tray)', 'X', '3'], ['AUK3', 'Tap gap over higher-risk appliances (any sink; some healthcare appliances)', 'X', '5'], ['DC', 'Pipe interrupter with permanent atmospheric vent', 'X', '5']];
  const BF_MECH = [['BA', 'Verifiable backflow preventer with reduced pressure zone (RPZ)', '4', '4'], ['CA', 'Non-verifiable disconnector, pressure zones differ ≤ 10%', '3', '3'], ['DA', 'Anti-vacuum valve (vacuum breaker)', 'X', '3'], ['DB', 'Pipe interrupter with atmospheric vent and moving element', 'X', '4'], ['DUK1', 'Anti-vacuum valve with single check valve', '2', '3'], ['EA', 'Verifiable single check valve', '2', '2'], ['EB', 'Non-verifiable single check valve', '2', '2'], ['EC', 'Verifiable double check valve', '3', '3'], ['ED', 'Non-verifiable double check valve', '3', '3'], ['HA', 'Hose union backflow preventer (existing hose union taps in houses only)', '2', '3'], ['HC', 'Diverter with automatic return (some domestic appliances)', 'X', '3'], ['HUK1', 'Hose union tap with double check valve (replacement only, houses)', '3', '3'], ['LA', 'Pressurised air inlet valve', 'X', '2'], ['LB', 'Pressurised air inlet valve with downstream check valve', '2', '3']];
  // AUK2 tap gaps [wrukbf]
  const TAPGAP = [['Not exceeding G ½', '20 mm'], ['Over G ½, not exceeding G ¾', '25 mm'], ['Over G ¾', '70 mm']];

  window.PL_DATA = { SOURCES, CU_DENSITY, COPPER, COILS, OD_TOL, IMPERIAL, CONEX_TURNS, CONEX_TURNS_OTHER, CONEX_TORQUE, CONEX_DIMS, PRESS_DEPTH, BPRESS_BRAZE, PUSH_DEPTH,
    BEND_CU, BENDER_R, BEND_PLASTIC, CLIP_CU, CLIP_SS, CLIP_PL, CLIP_PE, EXPANSION, BSP, BF_AIR, BF_MECH, TAPGAP };
})();
