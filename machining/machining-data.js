/* machining-data.js — every number in the Machining Reference app, with its source.
 * Global: MACHINING_DATA (browser) / module.exports (Node tests).
 * RULE: nothing in here is made up. Each table says where it came from (src: key into SOURCES).
 * Values marked flag:true are shown with ⚠ in the app (uncertain, derived from a rule, or odd in the source).
 */
(function (root) {
  'use strict';

  const SOURCES = {
    tc: { title: 'US Army TC 9-524, Fundamentals of Machine Tools (1996)', detail: 'Tables 4-2, 4-4 (drilling), 7-2, 7-3 (lathe), 8-1, 8-3 (milling); text on parting, knurling, tapers and reaming.', url: 'https://armypubs.army.mil/epubs/DR_pubs/DR_a/pdf/web/tc9_524.pdf' },
    rmTurn: { title: 'RoyMech — Turning (cutting speeds, rough and finish)', detail: 'HSS and carbide m/min for rough and finishing cuts.', url: 'https://roymech.org/Useful_Tables/Manufacturing/Turning.html' },
    rmMill: { title: 'RoyMech — Milling machines', detail: 'HSS roughing speeds, HSS feed per tooth by cutter form, cermet/carbide speeds and feeds.', url: 'https://roymech.org/Useful_Tables/Manufacturing/Milling.html' },
    rmDrill: { title: 'RoyMech — Drilling', detail: 'HSS drilling speeds; metric coarse tapping sizes (BS 1157:1975) and clearance holes (BS 4186:1967).', url: 'https://roymech.org/Useful_Tables/Manufacturing/Drilling.html' },
    lms: { title: 'LittleMachineShop — Cutting speeds', detail: 'Turning, milling, drilling and reaming speeds (ft/min) by AISI grade. Turning figures are for 0.004 in/rev feed and 0.040 in depth.', url: 'https://littlemachineshop.com/reference/cuttingspeeds.php' },
    harvey: { title: 'Harvey Tool — General machining guidelines', detail: 'Carbide end mill surface speeds (SFM) and chip load per tooth by cutter diameter.', url: 'https://www.harveytool.com/resources/general-machining-guidelines' },
    ensinger: { title: 'Ensinger — Machining recommendations for semi-finished engineering plastics', detail: 'Machining guidelines table: turning, milling and drilling for TECAMID (PA/nylon), TECAFORM (POM/acetal) and TECAFLON (PTFE).', url: 'https://www.ensingerplastics.com/-/media/ensinger/files/document-teaser-files/brochures/shapes/xxold-machining-guidelines-semi-finished-plastics-en.pdf' },
    sandvik: { title: 'Sandvik Coromant — Parting and grooving user guide; Parting off (knowledge page)', detail: 'Parting feed start values by bar diameter; reduce feed near centre; insert width by diameter.', url: 'https://www.sandvik.coromant.com/en-us/knowledge/parting-and-grooving/parting-off' },
    newman: { title: 'Newman Tools — Tap drill sizes', detail: 'UNC, UNF, metric coarse and fine, BSW, BSF, BSP and BSPT tapping drills (about 75% thread).', url: 'https://www.newmantools.com/tapdrill.htm' },
    guhring: { title: 'Gühring — Reamers catalogue, recommended stock allowance', detail: 'Stock left for reaming, in mm on diameter, by reamer size.', url: 'https://www.guhring.com.au/downloads/PDFs/Reamers,%20Countersinks%20and%20Deburring%20Tools.pdf' },
    mh: { title: "Machinery's Handbook (25th ed., p. 708) — Surface roughness produced by common production methods", detail: 'Reproduced by CAB Worldwide.', url: 'https://www.cabww.com/wp-content/uploads/2024/06/surface_roughness.pdf' },
    iso286: { title: 'ISO 286-1 / ISO 286-2:2010 — limits and fits', detail: 'IT grades and fundamental deviations. Checked against the published tables reproduced by calibr.pro and rpproto.com.', url: 'https://calibr.pro/tables/iso-tolerance-chart/' },
    iso1302: { title: 'ISO 1302 — roughness grade numbers N1 to N12', detail: 'N-number to Ra (µm) equivalents.', url: 'https://www.iso.org/standard/28089.html' },
    m300: { title: 'lathes.co.uk — Harrison M300 & T300; 600 Group M300 manual p.18', detail: '12 speeds, ratio 1.45, 40–2500 rpm (2.2 kW 3-phase). Full speed list printed only for the 1.1 kW single-phase version.', url: 'https://www.lathes.co.uk/harrison-m/page2.html' },
    units: { title: 'Exact unit definitions', detail: '1 in = 25.4 mm and 1 yd = 0.9144 m (so 1 ft = 0.3048 m), 1 lb = 0.45359237 kg (International Yard and Pound Agreement, 1959); standard gravity g = 9.80665 m/s² (3rd CGPM, 1901); 1 bar = 100 000 Pa.', url: 'https://www.nist.gov/pml/special-publication-811' },
  };

  // Materials offered in every calculator (order = dropdown order)
  const MATERIALS = [
    { id: 'mild', name: 'Mild steel (low carbon, e.g. EN1A, EN3, 1018)' },
    { id: 'medc', name: 'Medium carbon steel (e.g. EN8, 1045)' },
    { id: 'highc', name: 'High carbon steel (e.g. EN9, silver steel annealed)' },
    { id: 'alloy', name: 'Alloy steel (e.g. EN24, 4140/4340)' },
    { id: 'ss', name: 'Stainless, austenitic (304 / 316)' },
    { id: 'ci', name: 'Cast iron, grey' },
    { id: 'al', name: 'Aluminium alloys' },
    { id: 'brass', name: 'Brass (free-cutting / yellow)' },
    { id: 'bronze', name: 'Bronze, ordinary (gunmetal, leaded)' },
    { id: 'pbronze', name: 'Bronze, phosphor / high-tensile' },
    { id: 'cu', name: 'Copper' },
    { id: 'nylon', name: 'Nylon (PA)' },
    { id: 'acetal', name: 'Acetal (POM, Delrin)' },
    { id: 'ptfe', name: 'PTFE' },
  ];

  /* ---------- LATHE: cutting speed, m/min ----------
   * HSS: TC 9-524 Table 7-2 (straight turning). "the lower end of the cutting speed range can be used for rough
   *      cutting and the higher end for finish cutting" (TC 9-524 §7).
   * Carbide: RoyMech turning table (rough / finish) where it lists the material. Where it does not, TC 9-524 note:
   *      "Speeds for carbide-tipped bits can be 2 to 3 times the speed recommended for high-speed steel" (flagged).
   * rough/finish = speed used for roughing / finishing; lo/hi = range shown. */
  const TURN_SPEED = {
    mild:   { hss: { lo: 24.4, hi: 30.5, src: 'tc', row: 'Low-carbon steel' }, carbide: { rough: 106, finish: 190, src: 'rmTurn', row: 'Low carbon steel' } },
    medc:   { hss: { lo: 18.3, hi: 24.4, src: 'tc', row: 'Medium-carbon steel' }, carbide: { rough: 92, finish: 152, src: 'rmTurn', row: 'Medium carbon steel' } },
    highc:  { hss: { lo: 10.7, hi: 12.2, src: 'tc', row: 'High-carbon steel' }, carbide: { rough: 76, finish: 137, src: 'rmTurn', row: 'High carbon steel' } },
    alloy:  { hss: { sfmLo: 70, sfmHi: 200, src: 'lms', row: '4140, 4150 (free machining alloy)', flag: true, note: 'LittleMachineShop figures are for a light 0.1 mm/rev feed and 1 mm depth. EN24T (hardened and tempered) should run at the low end.' },
              carbide: { sfmLo: 430, sfmHi: 685, src: 'lms', row: '4140, 4150 (free machining alloy)', flag: true, note: 'Light-cut figures (0.1 mm/rev, 1 mm depth). Start at the low end on EN24T.' } },
    ss:     { hss: { lo: 12.2, hi: 15.2, src: 'tc', row: 'Stainless steel' }, carbide: { rule: 'tc23', src: 'tc', flag: true } },
    ci:     { hss: { lo: 15.2, hi: 24.4, src: 'tc', row: 'Cast iron' }, carbide: { rough: 69, finish: 125, src: 'rmTurn', row: 'Cast iron grey' } },
    al:     { hss: { lo: 61.0, hi: 91.4, src: 'tc', row: 'Aluminium and its alloys' }, carbide: { rough: 75, finish: 185, src: 'rmTurn', row: 'Aluminium' } },
    brass:  { hss: { lo: 30.5, hi: 61.0, src: 'tc', row: 'Ordinary brass and bronze' }, carbide: { rough: 175, finish: 275, src: 'rmTurn', row: 'Brass / bronze, free cutting' } },
    bronze: { hss: { lo: 30.5, hi: 61.0, src: 'tc', row: 'Ordinary brass and bronze' }, carbide: { rough: 175, finish: 275, src: 'rmTurn', row: 'Brass / bronze, free cutting', flag: true, note: 'RoyMech row is for free-cutting brass/bronze; non-free-cutting bronze may need less.' } },
    pbronze:{ hss: { lo: 12.2, hi: 18.3, src: 'tc', row: 'High-tensile bronze' }, carbide: { rule: 'tc23', src: 'tc', flag: true } },
    cu:     { hss: { lo: 18.3, hi: 24.4, src: 'tc', row: 'Copper' }, carbide: { rule: 'tc23', src: 'tc', flag: true } },
    // Plastics: Ensinger gives one set (tool material not split). RoyMech "plastics" is much slower — shown as a note.
    nylon:  { both: { lo: 250, hi: 500, src: 'ensinger', row: 'TECAMID / TECAST (PA)', flag: true, note: 'Ensinger does not split HSS and carbide. RoyMech\'s general "plastics" row is far slower (HSS 30 rough / 75 finish, carbide 60 / 150 m/min): use that on light lathes or if the plastic melts or strings.' } },
    acetal: { both: { lo: 300, hi: 600, src: 'ensinger', row: 'TECAFORM AD/AH (POM)', flag: true, note: 'Ensinger does not split HSS and carbide. RoyMech "plastics": HSS 30 / 75, carbide 60 / 150 m/min (rough / finish).' } },
    ptfe:   { both: { lo: 150, hi: 500, src: 'ensinger', row: 'TECAFLON PTFE', flag: true, note: 'Ensinger does not split HSS and carbide. RoyMech "plastics": HSS 30 / 75, carbide 60 / 150 m/min (rough / finish).' } },
  };
  // RoyMech's own HSS turning rows (shown in the reference tab as a second opinion)
  const RM_TURN_HSS = [
    ['Free cutting steel', 35, 90], ['Low carbon steel', 31, 80], ['Medium carbon steel', 30, 69], ['High carbon steel', 24, 61],
    ['Cast iron grey', 24, 41], ['Brass / bronze free cutting', 53, 110], ['Aluminium', 40, 90], ['Plastics', 30, 75],
  ];
  const RM_TURN_CARB = [
    ['Free cutting steel', 125, 205], ['Low carbon steel', 106, 190], ['Medium carbon steel', 92, 152], ['High carbon steel', 76, 137],
    ['Cast iron grey', 69, 125], ['Brass / bronze free cutting', 175, 275], ['Aluminium', 75, 185], ['Plastics', 60, 150],
  ];

  /* ---------- LATHE: feed, mm/rev ----------
   * TC 9-524 Table 7-3 "Feeds for various materials (using high-speed steel or carbide-tipped tool bits)", mm column. */
  const TURN_FEED = {
    mild:   { finish: 0.3, rough: 0.6, src: 'tc', row: 'Low-carbon steel' },
    medc:   { finish: 0.3, rough: 0.4, src: 'tc', row: 'Medium-carbon steel' },
    highc:  { finish: 0.1, rough: 0.3, src: 'tc', row: 'High-carbon steel' },
    alloy:  { finish: 0.3, rough: 0.4, src: 'tc', row: 'Medium-carbon steel (stand-in)', flag: true, note: 'TC 9-524 has no alloy steel feed row; the medium-carbon row is shown as a stand-in.' },
    ss:     { finish: 0.5, rough: 0.2, src: 'tc', row: 'Stainless steel', flag: true, note: 'Printed as finishing 0.5, roughing 0.2 mm/rev in TC 9-524, which looks transposed. Start at 0.2 mm/rev and keep the feed positive (stainless work-hardens).' },
    ci:     { finish: 0.08, rough: 0.5, src: 'tc', row: 'Cast iron' },
    al:     { finish: 0.08, rough: 0.5, src: 'tc', row: 'Aluminium (and alloys)' },
    brass:  { finish: 0.08, rough: 0.5, src: 'tc', row: 'Brass and bronze' },
    bronze: { finish: 0.08, rough: 0.5, src: 'tc', row: 'Brass and bronze' },
    pbronze:{ finish: 0.08, rough: 0.5, src: 'tc', row: 'High-tensile bronze' },
    cu:     { finish: 0.08, rough: 0.5, src: 'tc', row: 'Copper' },
    nylon:  { lo: 0.1, hi: 0.5, src: 'ensinger', row: 'TECAMID / TECAST (PA)' },
    acetal: { lo: 0.1, hi: 0.4, src: 'ensinger', row: 'TECAFORM AD/AH (POM)' },
    ptfe:   { lo: 0.1, hi: 0.3, src: 'ensinger', row: 'TECAFLON PTFE' },
  };

  /* Sandvik Coromant parting feed start values (carbide inserts), by component diameter (mm). */
  const PARTING_FEED = [
    { maxD: 8, width: 1, feed: 0.05 }, { maxD: 12, width: 1.5, feed: 0.07 }, { maxD: 16, width: 2, feed: 0.08 },
    { maxD: 24, width: 2.5, feed: 0.08 }, { maxD: 32, width: 3, feed: 0.12 }, { maxD: 40, width: 4, feed: 0.15 },
    { maxD: 48, width: 5, feed: 0.18 }, { maxD: 56, width: 6, feed: 0.20 },
  ];

  /* ---------- MILLING ---------- */
  // HSS cutting speed, m/min, ROUGHING (RoyMech). "For finishing cuts the speeds would increase 20% to 50%" (RoyMech
  // intro) / "For finishing process .. Increase speeds by 25-50%" (RoyMech table note). App uses 25–50%.
  const MILL_HSS = {
    mild:   { lo: 24, hi: 30, src: 'rmMill', row: 'Low carbon steel' },
    medc:   { lo: 23, hi: 30, src: 'rmMill', row: 'Med. carbon steel annealed' },
    highc:  { lo: 18, hi: 25, src: 'rmMill', row: 'High carbon steel annealed' },
    alloy:  { sfmLo: 35, sfmHi: 100, src: 'lms', row: '4140, 4150 (milling)', flag: true, note: 'RoyMech has no alloy steel row; LittleMachineShop milling figure for 4140/4150. Start low on EN24T.' },
    ss:     { lo: 18, hi: 25, src: 'rmMill', row: 'Stainless steel annealed' },
    ci:     { lo: 18, hi: 25, src: 'rmMill', row: 'Grey cast iron' },
    al:     { lo: 120, hi: 300, src: 'rmMill', row: 'Aluminium / alloys' },
    brass:  { lo: 60, hi: 90, src: 'rmMill', row: 'Brass' },
    bronze: { lo: 30, hi: 60, src: 'rmMill', row: 'Bronze' },
    pbronze:{ sfmLo: 30, sfmHi: 80, src: 'tc', row: 'Bronze, phosphor and manganese (end mill, roughing)' },
    cu:     null, // no HSS milling speed for copper in TC 9-524, RoyMech or LittleMachineShop
    nylon:  { lo: 250, hi: 500, src: 'ensinger', row: 'TECAMID / TECAST (PA)', both: true },
    acetal: { lo: 300, hi: 300, src: 'ensinger', row: 'TECAFORM AD/AH (POM)', both: true },
    ptfe:   { lo: 150, hi: 500, src: 'ensinger', row: 'TECAFLON PTFE', both: true },
  };
  // TC 9-524 Table 8-1 (HSS, sfpm) for the reference tab. [material, plain rough, plain finish, end rough, end finish]
  const TC_MILL_SFM = [
    ['Aluminum', '400–1000', '400–1000', '400–1000', '400–1000'], ['Brass, composition', '125–200', '90–200', '90–150', '90–150'],
    ['Brass, yellow', '150–200', '100–250', '100–200', '100–200'], ['Bronze, phosphor and manganese', '30–80', '25–100', '30–80', '30–80'],
    ['Cast iron (hard)', '25–40', '10–30', '25–40', '20–45'], ['Cast iron (soft and medium)', '40–75', '25–80', '35–65', '30–80'],
    ['Monel metal', '50–75', '50–75', '40–60', '40–60'], ['Steel, hard', '25–50', '25–70', '25–50', '25–70'], ['Steel, soft', '60–120', '45–110', '50–85', '45–100'],
  ];

  // Carbide end-type cutters (end mill, slot drill, ball nose): Harvey Tool SFM + chip load (in/tooth) by cutter diameter (in).
  const HARVEY_D = [0.125, 0.1875, 0.25, 0.375, 0.5, 0.625, 0.75, 1.0];
  const HARVEY = {
    mild:   { sfmLo: 100, sfmHi: 300, ipt: [.0005, .001, .0015, .002, .003, .004, .005, .006], row: 'Low alloy 10XX, 11XX, 13XX' },
    medc:   { sfmLo: 100, sfmHi: 300, ipt: [.0005, .001, .0015, .002, .003, .004, .005, .006], row: 'Low alloy 10XX, 11XX, 13XX (1045 is 10XX)' },
    highc:  { sfmLo: 100, sfmHi: 300, ipt: [.0005, .001, .0015, .002, .003, .004, .005, .006], row: 'Low alloy 10XX (1095 is 10XX)', flag: true, note: 'Harvey groups all 10XX steels together; run high carbon at the low end.' },
    alloy:  { sfmLo: 50, sfmHi: 250, ipt: [.0005, .0005, .001, .001, .001, .0015, .002, .004], row: 'High strength 4340, 6150, 52100, H-11, H-13' },
    ss:     { sfmLo: 100, sfmHi: 250, ipt: [.0001, .0002, .0005, .001, .0015, .002, .003, .004], row: 'Austenitic 304, 316, 321…' },
    ci:     { sfmLo: 100, sfmHi: 400, ipt: [.0005, .001, .002, .003, .004, .005, .006, .008], row: 'Gray cast iron' },
    al:     { sfmLo: 800, sfmHi: 1500, ipt: [.001, .002, .002, .003, .004, .005, .006, .007], row: 'Aluminium 2024, 6061, 7075' },
    brass:  { sfmLo: 800, sfmHi: 1500, ipt: [.001, .001, .002, .0025, .003, .004, .004, .005], row: 'Yellow brass, high lead brass, red brass' },
    bronze: { sfmLo: 600, sfmHi: 1000, ipt: [.001, .001, .002, .0025, .003, .004, .004, .005], row: 'Naval brass, high silicon bronze…', flag: true, note: 'Nearest Harvey row; Harvey has no gunmetal row.' },
    pbronze:{ sfmLo: 600, sfmHi: 1000, ipt: [.001, .001, .002, .0025, .003, .004, .004, .005], row: 'Naval brass, high silicon bronze…', flag: true, note: 'Nearest Harvey row; Harvey has no phosphor bronze row.' },
    cu:     { sfmLo: 700, sfmHi: 1000, ipt: [.001, .001, .002, .0025, .003, .004, .004, .005], row: 'Oxygen-free copper, nickel silver, beryllium copper' },
  };
  // Carbide face / side / slitting cutters: RoyMech cermet table (speed m/min, feed mm/tooth).
  const RM_CERMET = {
    mild:   { lo: 250, hi: 430, row: 'Steel, unalloyed' },
    medc:   { lo: 250, hi: 430, row: 'Steel, unalloyed' },
    highc:  { lo: 250, hi: 430, row: 'Steel, unalloyed' },
    alloy:  { lo: 180, hi: 360, row: 'Steel, low alloy', note: 'Hardened (e.g. EN24T): RoyMech gives 120–220 m/min.' },
    ss:     { lo: 120, hi: 120, row: 'Stainless steel 304 (316L: 90)' },
    ci:     { lo: 180, hi: 360, row: 'Cast iron grey' },
    al:     { lo: 450, hi: 550, row: 'Aluminium, low silicon (< 8%)' },
    brass:  { lo: 300, hi: 330, row: 'Bronze (no brass row)', flag: true },
    bronze: { lo: 300, hi: 330, row: 'Bronze' },
    pbronze:{ lo: 300, hi: 330, row: 'Bronze' },
    cu:     { lo: 370, hi: 370, row: 'Copper' },
  };
  // RoyMech cermet feed per tooth, mm, as printed (for the reference tab)
  const RM_CERMET_TABLE = [
    ['Aluminium, low silicon (< 8%)', '450–550', '0.12–0.18'], ['Aluminium / Al-bronze, high silicon (> 8%)', '250–350', '0.13–0.2'],
    ['Bronze', '300–330', '0.13–0.2'], ['Cast iron, malleable', '120–220', '0.08–0.15'], ['Cast iron, grey', '180–360', '0.1–0.4'],
    ['Cast iron, nodular (ductile)', '180–260', '0.1–0.2'], ['Copper', '370', '0.18'], ['Stainless steel 304', '120', '0.08'],
    ['Stainless steel 316L', '90', '0.08–0.1'], ['Steel, unalloyed', '250–430', '0.003–0.006 ⚠ (as printed)'], ['Steel, low alloy', '180–360', '0.08–0.15'],
    ['Steel, low alloy hardened', '120–220', '0.05–0.15'], ['Steel, high alloy annealed', '120–220', '0.076–0.15'], ['Steel, high alloy hardened', '76', '0.05'],
  ];

  // HSS feed per tooth, mm (RoyMech). Columns: plain heavy, plain light, face, side, end, form, slitting
  const RM_FZ_COLS = ['Plain heavy', 'Plain light', 'Face', 'Side', 'End', 'Form', 'Slitting'];
  const RM_FZ = {
    'Steel, low carbon (free cutting row)': [0.25, 0.15, 0.3, 0.15, 0.15, 0.1, 0.08],
    'Steel, low carbon': [0.2, 0.13, 0.25, 0.13, 0.13, 0.08, 0.08],
    'Steel, medium carbon': [0.2, 0.13, 0.23, 0.13, 0.1, 0.08, 0.05],
    'Steel, high carbon annealed': [0.1, 0.08, 0.15, 0.08, 0.05, 0.05, 0.05],
    'Stainless, free cutting': [0.2, 0.13, 0.25, 0.13, 0.1, 0.08, 0.05],
    'Stainless': [0.1, 0.08, 0.15, 0.1, 0.05, 0.05, 0.05],
    'Cast iron, grey': [0.3, 0.2, 0.36, 0.2, 0.2, 0.1, 0.1],
    'Cast iron, medium': [0.25, 0.15, 0.3, 0.15, 0.15, 0.1, 0.08],
    'Cast iron, malleable': [0.25, 0.15, 0.3, 0.15, 0.15, 0.1, 0.08],
    'Brass / bronze': [0.25, 0.2, 0.33, 0.2, 0.15, 0.1, 0.08],
    'Aluminium / alloys': [0.41, 0.2, 0.51, 0.3, 0.25, 0.18, 0.1],
  };
  const RM_FZ_MAP = { mild: 'Steel, low carbon', medc: 'Steel, medium carbon', highc: 'Steel, high carbon annealed', ss: 'Stainless', ci: 'Cast iron, grey',
    al: 'Aluminium / alloys', brass: 'Brass / bronze', bronze: 'Brass / bronze', pbronze: 'Brass / bronze', cu: 'Brass / bronze' };

  // TC 9-524 Table 8-3 chip per tooth, inches [lo, hi]. Columns: aluminum, bronze, cast iron, free machining steel, alloy steel
  const TC_FZ_MATS = ['Aluminium', 'Bronze', 'Cast iron', 'Free machining steel', 'Alloy steel'];
  const TC_FZ = {
    face:  { hss: [[.007, .022], [.005, .014], [.004, .016], [.003, .012], [.002, .008]], carbide: [[.007, .020], [.004, .012], [.006, .020], [.004, .016], [.003, .014]] },
    helical: { hss: [[.006, .018], [.003, .011], [.004, .018], [.002, .010], [.002, .007]], carbide: [[.006, .016], [.004, .010], [.002, .018], [.003, .013], [.003, .012]] },
    side:  { hss: [[.004, .013], [.003, .008], [.002, .009], [.002, .007], [.001, .005]], carbide: [[.004, .012], [.003, .007], [.003, .012], [.003, .009], [.002, .008]] },
    end:   { hss: [[.003, .011], [.003, .007], [.002, .008], [.001, .006], [.001, .004]], carbide: [[.003, .010], [.002, .006], [.003, .010], [.002, .008], [.002, .007]] },
    form:  { hss: [[.002, .007], [.001, .004], [.002, .005], [.001, .004], [.001, .003]], carbide: [[.002, .006], [.001, .004], [.002, .006], [.002, .005], [.001, .004]] },
    saw:   { hss: [[.002, .005], [.001, .003], [.001, .004], [.001, .003], [.005, .002]], carbide: [[.002, .005], [.001, .003], [.002, .006], [.001, .004], [.001, .004]] },
  };
  // Which TC column each material uses (flag when it is only a near match)
  const TC_FZ_MAP = { al: [0], bronze: [1], pbronze: [1], brass: [1, true], cu: [1, true], ci: [2], mild: [3, true], medc: [4, true], highc: [4, true], alloy: [4], ss: [4, true] };

  const CUTTERS = [
    { id: 'end', name: 'End mill', kind: 'end', rm: 4, tc: 'end' },
    { id: 'slot', name: 'Slot drill', kind: 'end', rm: 4, tc: 'end' },
    { id: 'ball', name: 'Ball nose', kind: 'end', rm: 4, tc: 'end' },
    { id: 'face', name: 'Face mill / shell mill', kind: 'face', rm: 2, tc: 'face' },
    { id: 'side', name: 'Side and face cutter', kind: 'face', rm: 3, tc: 'side' },
    { id: 'slab', name: 'Slab / plain (helical) mill', kind: 'face', rm: 0, tc: 'helical' },
    { id: 'saw', name: 'Slitting saw', kind: 'face', rm: 6, tc: 'saw' },
  ];

  // Plastics milling (Ensinger): speed m/min, feed (printed as "mm/r", note says "up to 0.5 mm/tooth")
  const PLASTIC_MILL_FZ = { nylon: [0.1, 0.45], acetal: [0.15, 0.5], ptfe: [0.1, 0.45] };

  /* ---------- DRILLING ---------- */
  // HSS twist drill cutting speed, m/min.
  const DRILL_SPEED = {
    mild:   { lo: 24.40, hi: 33.55, src: 'tc', row: 'Steel, low carbon 0.2–0.3 C' },
    medc:   { lo: 21.35, hi: 24.40, src: 'tc', row: 'Steel, medium carbon 0.4–0.5 C' },
    highc:  { lo: 15.25, hi: 18.30, src: 'tc', row: 'Steel, high carbon 1.2 C' },
    alloy:  { lo: 15.25, hi: 21.35, src: 'tc', row: 'Steel, alloy', note: 'Alloy steel at 300–400 Brinell (e.g. EN24T): TC 9-524 gives 6.10–9.15 m/min.' },
    ss:     { lo: 6, hi: 10, src: 'rmDrill', row: 'Aus. stainless steel', note: 'TC 9-524 "stainless, hard": 4.57–15.25 m/min.' },
    ci:     { lo: 21.35, hi: 30.50, src: 'tc', row: 'Cast iron, medium', note: 'Soft cast iron: 30.50–45.75 m/min.' },
    al:     { lo: 61.00, hi: 91.50, src: 'tc', row: 'Aluminium and alloys' },
    brass:  { lo: 61.00, hi: 91.50, src: 'tc', row: 'Brass' },
    bronze: { lo: 61.00, hi: 91.50, src: 'tc', row: 'Bronze' },
    pbronze:{ lo: 21.35, hi: 45.75, src: 'tc', row: 'Bronze, high tensile' },
    cu:     { lo: 61.00, hi: 91.50, src: 'tc', row: 'Copper', flag: true, note: 'RoyMech gives a lower 30–60 m/min for copper. Copper grabs: start low.' },
    nylon:  { lo: 50, hi: 150, src: 'ensinger', row: 'TECAMID / TECAST (PA)', both: true, feed: [0.1, 0.3] },
    acetal: { lo: 50, hi: 150, src: 'ensinger', row: 'TECAFORM AD/AH (POM)', both: true, feed: [0.1, 0.3] },
    ptfe:   { lo: 150, hi: 200, src: 'ensinger', row: 'TECAFLON PTFE', both: true, feed: [0.1, 0.3] },
  };
  // RoyMech drilling speeds (reference tab)
  const RM_DRILL = [
    ['Aluminium / alloys', '35–65'], ['Brass / bronze', '35–75'], ['Copper', '30–60'], ['Malleable iron', '20–40'], ['Grey cast iron', '24–30'],
    ['Nickel / Monel alloys', '12–20'], ['Nimonic alloys', '6–9'], ['Mild steel', '20–30'], ['Alloy steel', '12–18'], ['Medium carbon steel', '14–20'],
    ['High tensile steel', '5–14'], ['Stainless steel', '6–15'], ['Aus. stainless steel', '6–10'], ['Mart. stainless steel', '12–20'], ['Zinc based alloy', '45–75'],
  ];
  // TC 9-524 Table 4-4: feed per revolution (in) by drill diameter (in), HSS twist drills
  const DRILL_FEED = [
    [1 / 16, 0.0015], [1 / 8, [0.002, 0.003]], [3 / 16, 0.004], [1 / 4, 0.005], [5 / 16, 0.005], [3 / 8, 0.006], [7 / 16, 0.007], [1 / 2, 0.008],
    [9 / 16, 0.008], [5 / 8, 0.009], [11 / 16, 0.009], [3 / 4, 0.010], [13 / 16, 0.010], [7 / 8, 0.011], [15 / 16, 0.012], [1, 0.013],
    [1 + 1 / 16, 0.013], [1 + 1 / 8, 0.014], [1 + 3 / 16, 0.014], [1 + 1 / 4, 0.015], [1 + 5 / 16, 0.015], [1 + 3 / 8, 0.015], [1 + 7 / 16, 0.015],
    [1 + 1 / 2, 0.015], [1 + 9 / 16, 0.016], [1 + 5 / 8, 0.016], [1 + 11 / 16, 0.016], [1 + 3 / 4, 0.016], [1 + 13 / 16, 0.016], [1 + 7 / 8, 0.016],
    [1 + 15 / 16, 0.016], [2, 0.016],
  ];

  /* ---------- MACHINE PRESETS ---------- */
  const PRESETS = [
    { id: 'preset-m300-1ph', preset: true, kind: 'lathe', name: 'Harrison M300 (single-phase) ⚠',
      ranges: [{ label: 'Speeds', rpm: [20, 28, 42, 68, 90, 130, 185, 270, 400, 600, 850, 1250] }], src: 'm300',
      note: 'Only for the single-phase 1.1 kW machines (speed plate reads 20–1250 rpm). The standard 2.2 kW 3-phase M300 runs 40–2500 rpm in 12 steps (ratio 1.45), but no published source found lists every step: read your speed plate and add it under "My machines".' },
  ];

  /* ---------- THREADS (Newman Tools unless noted) ---------- */
  // Metric coarse: [size, pitch, tap drill (Newman)], clearance holes close/medium/free (RoyMech, BS 4186) where listed
  const METRIC_COARSE = [
    ['M1', 0.25, 0.75], ['M1.2', 0.25, 0.95], ['M1.4', 0.3, 1.1], ['M1.6', 0.35, 1.25, [1.7, 1.8, 2.0]], ['M2', 0.4, 1.6, [2.2, 2.4, 2.6]],
    ['M2.5', 0.45, 2.05, [2.7, 2.9, 3.1]], ['M3', 0.5, 2.5, [3.2, 3.4, 3.6]], ['M3.5', 0.6, 2.9, [3.75, 3.95, 4.2]], ['M4', 0.7, 3.3, [4.3, 4.5, 4.8]],
    ['M5', 0.8, 4.2, [5.3, 5.5, 5.8]], ['M6', 1, 5, [6.4, 6.6, 7.0]], ['M8', 1.25, 6.8, [8.4, 9.0, 10.0]], ['M10', 1.5, 8.5, [10.5, 11.0, 12.0]],
    ['M12', 1.75, 10.2, [13.0, 14.0, 15.0]], ['M14', 2, 12, [15.0, 16.0, 17.0]], ['M16', 2, 14, [17.0, 18.0, 19.0]], ['M18', 2.5, 15.5],
    ['M20', 2.5, 17.5, [21.0, 22.0, 24.0]], ['M22', 2.5, 19.5], ['M24', 3, 21, [25.0, 26.0, 28.0]], ['M27', 3, 24], ['M30', 3.5, 26.5, [31.0, 33.0, 35.0]],
    ['M33', 3.5, 29.5], ['M36', 4, 32, [37.0, 39.0, 42.0]], ['M39', 4, 35],
  ];
  const METRIC_FINE = [
    ['M4', 0.35, 3.6], ['M4', 0.5, 3.5], ['M5', 0.5, 4.5], ['M6', 0.5, 5.5], ['M6', 0.75, 5.25], ['M7', 0.75, 6.25], ['M8', 0.5, 7.5], ['M8', 0.75, 7.25],
    ['M8', 1, 7], ['M9', 1, 8], ['M10', 0.75, 9.25], ['M10', 1, 9], ['M10', 1.25, 8.8], ['M11', 1, 10], ['M12', 0.75, 11.25], ['M12', 1, 11],
    ['M12', 1.5, 10.5], ['M14', 1, 13], ['M14', 1.25, 12.8], ['M14', 1.5, 12.5], ['M16', 1, 15], ['M16', 1.5, 14.5], ['M18', 1, 17], ['M18', 2, 16],
    ['M20', 1, 19], ['M20', 1.5, 18.5], ['M20', 2, 18], ['M22', 1, 21], ['M22', 1.5, 20.5], ['M22', 2, 20], ['M24', 1.5, 22.5], ['M24', 2, 22],
    ['M27', 1.5, 25.5], ['M27', 2, 25], ['M30', 1.5, 28.5], ['M30', 2, 28], ['M33', 2, 31], ['M36', 3, 33], ['M39', 3, 36],
  ];
  // Number / letter drill decimal sizes (inch), from TC 9-524 Table 4-1
  const DRILL_DEC = { '#53': .0595, '#51': .0670, '#50': .0700, '#46': .0810, '#43': .0890, '#42': .0935, '#38': .1015, '#37': .1040, '#36': .1065,
    '#33': .1130, '#29': .1360, '#25': .1495, '#21': .1590, '#17': .1730, '#15': .1800, '#7': .2010, '#3': .2130, F: .2570, I: .2720, Q: .3320, U: .3680, W: .3860 };
  const UNC = [['#2-56', '#51'], ['#4-40', '#43'], ['#5-40', '#38'], ['#6-32', '#36'], ['#8-32', '#29'], ['#10-24', '#25'], ['#12-24', '#17'], ['1/4-20', '#7'],
    ['5/16-18', 'F'], ['3/8-16', '5/16'], ['7/16-14', 'U'], ['1/2-13', '27/64'], ['9/16-12', '31/64'], ['5/8-11', '17/32'], ['3/4-10', '21/32'], ['7/8-9', '49/64'], ['1-8', '7/8']];
  const UNF = [['#2-64', '#50'], ['#4-48', '#42'], ['#5-44', '#37'], ['#6-40', '#33'], ['#8-36', '#29'], ['#10-32', '#21'], ['#12-28', '#15'], ['1/4-28', '#3'],
    ['5/16-24', 'I'], ['3/8-24', 'Q'], ['7/16-20', 'W'], ['1/2-20', '29/64'], ['9/16-18', '33/64'], ['5/8-18', '37/64'], ['3/4-16', '11/16'], ['7/8-14', '13/16'], ['1-14', '15/16']];
  const BSW = [['1/8', 40, '2.55'], ['5/32', 32, '3.20'], ['3/16', 24, '3.70'], ['1/4', 20, '5.10'], ['5/16', 18, '6.50'], ['3/8', 16, '7.90'], ['7/16', 14, '9.30'],
    ['1/2', 12, '10.50'], ['9/16', 12, '12.10'], ['5/8', 11, '13.50'], ['11/16', 11, '15.00'], ['3/4', 10, '16.25'], ['7/8', 9, '19.25'], ['1', 8, '22.00']];
  const BSF = [['3/16', 32, '4.00'], ['1/4', 26, '5.30'], ['5/16', 22, '6.80'], ['3/8', 20, '8.30'], ['7/16', 18, '9.70'], ['1/2', 16, '11.10'], ['9/16', 16, '12.70'],
    ['5/8', 14, '14.00'], ['3/4', 12, '16.75'], ['7/8', 11, '19.75'], ['1', 10, '22.75']];
  // BSP: [size, TPI, major dia (in), BSPP (G) drill mm, BSPT (Rc) drill mm]
  const BSP = [['1/16', 28, 0.304, '6.6', '—'], ['1/8', 28, 0.383, '8.8', '8.4'], ['1/4', 19, 0.518, '11.8', '11.2'], ['3/8', 19, 0.656, '15.25', '14.75'],
    ['1/2', 14, 0.825, '19.00', '18.25'], ['5/8', 14, 0.902, '21', '—'], ['3/4', 14, 1.041, '24.5', '23.75'], ['7/8', 14, 1.189, '28.25', '—'],
    ['1', 11, 1.309, '30.75', '30'], ['1-1/4', 11, 1.650, '39.50', '38.5'], ['1-1/2', 11, 1.882, '45.5', '44.5'], ['1-3/4', 11, 2.116, '51.00', '—'], ['2', 11, 2.347, '57', '56']];

  /* ---------- REAMING ---------- */
  // Gühring stock allowance (mm on diameter): [up to Ø, all materials, hardened ≤48 HRC, hardened ≤63 HRC]
  const REAM_STOCK = [[6, '0.1–0.2', '0.1–0.2', '0.1'], [10, '0.2', '0.2', '0.1'], [16, '0.2–0.3', '0.2', '0.1–0.2'], [25, '0.3', '0.2', '0.2'],
    [40, '0.3–0.4', '0.3', '0.2'], [Infinity, '0.4–0.5', '0.3', '0.2']];
  // LittleMachineShop drilling & reaming speeds, ft/min: [material, drilling, reaming]
  const LMS_REAM = [['Plain carbon steel 1006–1026 (mild)', '60–100', '40–65'], ['Plain carbon steel 1027–1052 (medium)', '25–90', '15–60'],
    ['Free machining alloy 4140, 4150', '30–90', '15–60'], ['Stainless, austenitic (304 etc.)', '50–55', '30–35'], ['Cast iron, class 20–40', '80–100', '50–65'],
    ['Brass', '160–175', '160–175'], ['Bronze', '120–140', '110–120'], ['Aluminium, wrought', '350–400', '350–400']];

  /* ---------- SURFACE FINISH (Machinery's Handbook chart) ---------- */
  // [process, average application Ra µm [hi, lo], less frequent [hi, lo]]
  const RA_PROCESS = [
    ['Flame cutting', [25, 12.5], [50, 6.3]], ['Sawing', [25, 1.6], [50, 0.8]], ['Planing, shaping', [12.5, 1.6], [25, 0.4]], ['Drilling', [6.3, 1.6], [12.5, 0.8]],
    ['Milling', [6.3, 0.8], [25, 0.2]], ['Broaching', [3.2, 0.8], [6.3, 0.4]], ['Reaming', [3.2, 0.8], [6.3, 0.4]], ['Boring, turning', [6.3, 0.4], [25, 0.025]],
    ['Roller burnishing', [0.8, 0.2], [3.2, 0.05]], ['Grinding', [1.6, 0.1], [6.3, 0.025]], ['Honing', [0.8, 0.1], [1.6, 0.025]], ['Polishing', [0.4, 0.1], [0.8, 0.012]],
    ['Lapping', [0.4, 0.05], [0.8, 0.012]], ['Superfinishing', [0.2, 0.025], [0.8, 0.012]],
  ];
  const N_GRADES = [['N12', 50], ['N11', 25], ['N10', 12.5], ['N9', 6.3], ['N8', 3.2], ['N7', 1.6], ['N6', 0.8], ['N5', 0.4], ['N4', 0.2], ['N3', 0.1], ['N2', 0.05], ['N1', 0.025]];

  const DATA = { SOURCES, MATERIALS, TURN_SPEED, RM_TURN_HSS, RM_TURN_CARB, TURN_FEED, PARTING_FEED, MILL_HSS, TC_MILL_SFM, HARVEY_D, HARVEY, RM_CERMET,
    RM_CERMET_TABLE, RM_FZ_COLS, RM_FZ, RM_FZ_MAP, TC_FZ_MATS, TC_FZ, TC_FZ_MAP, CUTTERS, PLASTIC_MILL_FZ, DRILL_SPEED, RM_DRILL, DRILL_FEED, PRESETS,
    METRIC_COARSE, METRIC_FINE, DRILL_DEC, UNC, UNF, BSW, BSF, BSP, REAM_STOCK, LMS_REAM, RA_PROCESS, N_GRADES };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA; else root.MACHINING_DATA = DATA;
})(typeof self !== 'undefined' ? self : this);
