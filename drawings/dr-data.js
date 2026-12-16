/* dr-data.js — sourced data for Drawings (global DR_DATA). Symbol drawings are our own, from the text descriptions in the sources.
 * Every symbol, letter and term carries source ids (see SOURCES). ⚠ marks company variants, partial or unconfirmed items. */
(function () {
  // ---------- small SVG helpers (viewBox 0 0 120 80) ----------
  const G = (inner) => '<g stroke="#1d2733" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g>';
  const T = (x, y, t, fs, w) => '<text x="' + x + '" y="' + y + '" font-size="' + (fs || 9) + '" font-weight="' + (w || 700) + '" text-anchor="middle" fill="#1d2733" stroke="none">' + t + '</text>';
  const DOT = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1d2733"/>';
  const PIPE = '<path d="M4 40H42M78 40H116"/>';
  const BOW = '<path d="M42 28L78 52V28L42 52Z"/>';
  const STEM = (top) => '<path d="M60 40V' + top + '"/>';
  const DOME = '<path d="M47 22H73A13 13 0 0 0 47 22Z"/>';
  const ARROW = (x1, y, x2) => '<path d="M' + x1 + ' ' + y + 'H' + (x2 - 6) + '"/><path d="M' + x2 + ' ' + y + 'l-8 -4v8z" fill="#1d2733" stroke-width="1"/>';
  const BUB = 'stroke-width="1.6"';
  const LTHIN = 'stroke-width="1.3"';

  const SOURCES = [
    { id: 'ISAWIKI', t: 'Wikipedia — Piping and instrumentation diagram (ISA 5.1 identification letters, loop/tag example, ISO 10628 symbol list)', u: 'https://en.wikipedia.org/wiki/Piping_and_instrumentation_diagram' },
    { id: 'ISABLOG', t: 'Instrumentation Blog — ISA 5.1 instrument identification letters table', u: 'https://www.instrumentationblog.in/tools/instrument-tags/isa-instrument-letter-codes/' },
    { id: 'DKISA', t: 'Deskely — ISA 5.1 symbols: instrument bubbles, letters and lines', u: 'https://deskely.com/resources/pid-symbols/isa-5-1' },
    { id: 'DKINS', t: 'Deskely — P&ID instrument symbols (ISA 5.1)', u: 'https://deskely.com/resources/pid-symbols/instruments' },
    { id: 'DKISO', t: 'Deskely — ISO 10628 P&ID symbols (ISO 10628-2 list and registration numbers)', u: 'https://deskely.com/resources/pid-symbols/iso-10628' },
    { id: 'DKVS', t: 'Deskely — ISA vs ISO P&ID symbols (how ISO 10628-2 draws valves, pumps, compressors, exchangers, filters)', u: 'https://deskely.com/resources/pid-symbols/isa-vs-iso' },
    { id: 'DKVAL', t: 'Deskely — P&ID valve symbols', u: 'https://deskely.com/resources/pid-symbols/valves' },
    { id: 'DTVAL', t: 'Deck Twin — P&ID valve symbols (how each symbol is drawn)', u: 'https://decktwin.com/symbols/valves' },
    { id: 'DTACT', t: 'Deck Twin — valve actuator and fail position symbols', u: 'https://decktwin.com/symbols/actuators' },
    { id: 'DTPUMP', t: 'Deck Twin — pump symbols', u: 'https://decktwin.com/symbols/pumps' },
    { id: 'DTLINE', t: 'Deck Twin — P&ID line symbols: process lines and ISA signal lines', u: 'https://decktwin.com/symbols/lines' },
    { id: 'SEWAU', t: 'South East Water (Australia) — P&ID symbols and legend standard (example of a water utility’s own legend)', u: 'https://southeastwater.com.au/content/dam/building-and-development/developers/technical-standards/STD_0000_P00X_SEW_PID_Standard_Set.pdf' },
    { id: 'CCPROJ', t: 'CheckedCalc — First angle vs third angle projection: views and symbols', u: 'https://checkedcalc.com/learn/technical-drawings/first-angle-vs-third-angle-projection/' },
    { id: 'CCLINE', t: 'CheckedCalc — Section views and types of lines (ISO 128-2 / 128-3)', u: 'https://checkedcalc.com/learn/technical-drawings/lines-sections-and-details/' },
    { id: 'CCDIM', t: 'CheckedCalc — Dimensioning and ISO 2768 general tolerances', u: 'https://checkedcalc.com/learn/technical-drawings/dimensioning-and-general-tolerances/' },
    { id: 'GQLAY', t: 'Geomiq Academy — BS 8888 drawing layout and conventions', u: 'https://geomiq.com/academy/bs-8888-engineering-drawing-standards/drawing-layout-and-conventions/' },
    { id: 'GQDIM', t: 'Geomiq Academy — BS 8888 dimensioning and tolerancing', u: 'https://geomiq.com/academy/bs-8888-engineering-drawing-standards/dimensioning-and-tolerancing/' },
    { id: 'WIKIFIT', t: 'Wikipedia — Engineering fit (ISO system of limits and fits)', u: 'https://en.wikipedia.org/wiki/Engineering_fit' },
    { id: 'WIKIGDT', t: 'Wikipedia — Geometric dimensioning and tolerancing (symbols and modifiers)', u: 'https://en.wikipedia.org/wiki/Geometric_dimensioning_and_tolerancing' },
    { id: 'THSURF', t: 'Taylor Hobson — Drawing indication of surface texture (ISO 1302)', u: 'https://www.taylor-hobson.com/-/media/ametektaylorhobson/files/learning-zone/training-material/drawing-indication.pdf' },
    { id: 'WIKIRA', t: 'Wikipedia — Surface roughness (Ra and N grade table)', u: 'https://en.wikipedia.org/wiki/Surface_roughness' },
    { id: 'PTISO', t: 'Piping Toolset — How to read a piping isometric drawing', u: 'https://pipingtoolset.com/guides/piping-isometric-drawings/' },
    { id: 'PRISO', t: 'Pipe Ref — Piping isometric symbols and conventions', u: 'https://piperef.net/isometric-symbols.html' },
    { id: 'PRCUT', t: 'Pipe Ref — How to calculate pipe cut length (take-outs and weld gaps)', u: 'https://piperef.net/how-to-calculate-pipe-cut-length.html' },
    { id: 'OHM', t: 'Ohm & Token — Motor starters explained: DOL, star-delta, contactors and overloads', u: 'https://www.ohmandtoken.com/learn/motor-starters-dol-star-delta' },
    { id: 'DKIEC', t: 'Deskely — IEC 60617 electrical symbols and IEC 81346-2 letters', u: 'https://deskely.com/resources/electrical-symbols/iec-60617' },
    { id: 'GGC', t: 'G&G Controls — Control panel glossary', u: 'https://gandgcontrols.co.uk/glossary' },
    { id: 'RSE', t: 'RSE Control Systems — Glossary (MCC, SCADA)', u: 'https://www.saftronics.co.uk/resources/glossary/' },
    { id: 'HSE', t: 'HSE — Electricity at work: frequently asked questions', u: 'https://www.hse.gov.uk/electricity/faq.htm' },
    { id: 'MCERTS', t: 'CSA Group — MCERTS Bulletin 26: abbreviations used in MCERTS site inspection reports', u: 'https://www.csagroupuk.org/wp-content/uploads/2015/07/MCERTSbulletin26.pdf' },
    { id: 'UUDWMP', t: 'United Utilities — Drainage and Wastewater Management Plan 2023 glossary', u: 'https://www.unitedutilities.com/globalassets/z_corporate-site/about-us-pdfs/dwmp-2023/c003_glossary1.pdf' },
    { id: 'STDWMP', t: 'Severn Trent — Drainage and Wastewater Management Plan glossary', u: 'https://www.severntrent.com/content/dam/stw-plc/about-us/drainage-and-wastewater-management-plan/ST-DWMP-Glossary-JUN22.pdf' },
    { id: 'RBG', t: 'Reynolds Bauhm — Water engineering glossary', u: 'https://reynoldsbauhm.co.uk/water-engineering-glossary' },
    { id: 'OFWRGF', t: 'Ofwat — Rapid gravity filters: a technical guide (January 2026)', u: 'https://www.ofwat.gov.uk/wp-content/uploads/2026/02/WTW-RGF-and-Civils-Technical-guide.pdf' },
    { id: 'GLDNRV', t: 'Greater London Drainage — Non-return valve (NRV)', u: 'https://greaterlondondrainage.co.uk/glossary/non-return-valve-nrv/' },
  ];

  // ---------- P&ID symbol catalogue ----------
  // cat: valves | actuated | pumps | equip | instr | lines.  std = drawing style shown.  flag = ⚠ text (company variants etc.)
  const SYMBOLS = [
    { id: 'valve', n: 'Valve, general', cat: 'valves', std: 'ISO 10628-2 (2101)', k: 'valve general bow tie isolation', note: 'Two triangles meeting at their points, drawn in the line. Most valve symbols are built on this body.', src: ['DKISO', 'DKVAL'], g: G(PIPE + BOW) },
    { id: 'gate', n: 'Gate (sluice) valve', cat: 'valves', std: 'ISO 10628-2 (X8074)', k: 'gate sluice valve isolation', note: 'ISO adds a short bar across the middle of the body.', flag: '⚠ On US-style and many company legends a plain bow-tie (no bar) is the gate valve. Check the legend sheet.', src: ['DKVS', 'DTVAL'], g: G(PIPE + BOW + '<path d="M60 31V49"/>') },
    { id: 'globe', n: 'Globe valve', cat: 'valves', std: 'ISO 10628-2 (X8068) and ISA', k: 'globe valve regulating throttling', note: 'Solid dot where the triangles meet. Drawn the same in ISO and US practice.', src: ['DKVS', 'DTVAL'], g: G(PIPE + BOW + DOT(60, 40, 4.5)) },
    { id: 'ball', n: 'Ball valve', cat: 'valves', std: 'ISO 10628-2 (X8071)', k: 'ball valve quarter turn', note: 'The triangles stop at an open circle in the middle (US legends often draw the bow-tie with a circle at the centre).', src: ['DKVS', 'DTVAL'], g: G('<path d="M4 40H42M78 40H116"/><path d="M42 28V52L53 40ZM78 28V52L67 40Z"/><circle cx="60" cy="40" r="7"/>') },
    { id: 'butterfly', n: 'Butterfly valve', cat: 'valves', std: 'Common legend form', k: 'butterfly valve bfv wafer disc', note: 'Two short parallel bars across the pipe (wafer body) with a diagonal disc line between them and a dot for the shaft. The disc is drawn clear of both bars so each bar reads on its own.', flag: '⚠ ISO 10628-2 form 1 is a bow-tie valve body with a short bar and a central dot; form 2 is a rectangle with a diagonal and a dot. US legends often use a bow-tie with the shaft drawn through it.', src: ['SEWAU', 'DTVAL', 'DKVS'], g: G('<path d="M4 40H48M72 40H116"/><path d="M48 22V58M72 22V58"/><path d="M55 50L65 30"/>' + DOT(60, 40, 3.5)) },
    { id: 'plug', n: 'Plug valve', cat: 'valves', std: 'US-style legend', k: 'plug valve quarter turn', note: 'Bow-tie with a small upright rectangle (the plug) in the middle.', src: ['DTVAL', 'DKVAL'], g: G(PIPE + BOW + '<rect x="55" y="32" width="10" height="16" fill="#fff"/>') },
    { id: 'diaphragm', n: 'Diaphragm valve', cat: 'valves', std: 'US-style legend', k: 'diaphragm valve weir saunders', note: 'Bow-tie with a curved bonnet arc over the top of the body.', src: ['DTVAL', 'DKVAL'], g: G(PIPE + BOW + '<path d="M47 31Q60 15 73 31"/>') },
    { id: 'check', n: 'Check valve / NRV', cat: 'valves', std: 'Common legend form', k: 'check valve nrv non return reflux', note: 'Bow-tie with the downstream (outlet) triangle filled. The arrow above shows the flow direction: flow goes from the open side to the filled side.', flag: '⚠ Which half is filled varies between legends, and some water legends draw an open triangle against a vertical bar (the seat) instead. Always check the flow arrow and the legend.', src: ['DKVAL', 'DTVAL', 'SEWAU'], g: G(PIPE + '<path d="M42 28V52L60 40Z"/><path d="M78 28V52L60 40Z" fill="#1d2733"/>' + ARROW(34, 14, 88)) },
    { id: 'checkus', n: 'Check valve / NRV (ISO)', cat: 'valves', std: 'ISO 10628-2 (X8077)', k: 'check valve nrv non return reflux iso', note: 'ISO form: plain valve body with a small solid dot centred on the upper corner of the inlet side. The arrow above shows the flow direction.', flag: '⚠ Swing and lift checks have their own ISO numbers.', src: ['DKVS', 'DKVAL'], g: G(PIPE + BOW + DOT(42, 28, 3.5) + ARROW(34, 14, 88)) },
    { id: 'nc', n: 'Normally closed valve', cat: 'valves', std: 'US-style legend', k: 'normally closed valve nc filled locked closed lc', note: 'Bow-tie filled solid. LO / LC written beside a valve means locked open / locked closed.', src: ['DTVAL', 'DKVAL'], g: G(PIPE + '<path d="M42 28L78 52V28L42 52Z" fill="#1d2733"/>') },
    { id: 'psv', n: 'Safety / relief valve (PSV)', cat: 'valves', std: 'ISO 10628-2 (X2125)', k: 'psv prv relief safety valve spring', note: 'Angle body: inlet triangle from below pointing up, outlet triangle pointing out to the side, spring zig-zag on top. Inlet and outlet pipes connect to the triangles.', flag: '⚠ PRV is used on some drawings for a relief valve and on others for a pressure reducing valve.', src: ['DKVS', 'DTVAL'], g: G('<path d="M60 76V58"/><path d="M48 58H72L60 40Z"/><path d="M78 28V52L60 40Z"/><path d="M78 40H116"/><path d="M60 40V31L53 28L67 23L53 18L67 13L60 10"/>') },
    { id: 'prv', n: 'Pressure reducing valve (self-acting)', cat: 'valves', std: 'Common legend form', k: 'prv pressure reducing regulator pcv self actuated', note: 'Globe body with a diaphragm head and a sensing line from the downstream pipe. Tagged PCV on ISA drawings.', flag: '⚠ Legends vary; some draw a box marked PRV. Check the legend.', src: ['DTACT', 'ISAWIKI'], g: G(PIPE + BOW + DOT(60, 40, 4) + STEM(22) + DOME + '<path d="M73 17H100V40" ' + LTHIN + '/>') },
    { id: 'cv', n: 'Control valve (ISO)', cat: 'actuated', std: 'ISO 10628-2 (X8087)', k: 'control valve modulating iso arrow', note: 'Diagonal arrow through the body. ISO draws no actuator: how it is driven is shown with the instrumentation.', src: ['DKVS', 'DKISO'], g: G(PIPE + BOW + '<path d="M40 58L76 26"/><path d="M81 21.5L77.6 29.4L72.6 23.8Z" fill="#1d2733" stroke-width="1"/>') },
    { id: 'pneu', n: 'Pneumatic diaphragm actuator', cat: 'actuated', std: 'ISA / US legend', k: 'pneumatic air diaphragm actuator control valve fv lv pv', note: 'Dome on the stem: the usual modulating control valve. Tag names the loop (FV, LV, PV…). FO / FC beside it = fail open / fail closed.', src: ['DTACT', 'DKISA'], g: G(PIPE + BOW + STEM(22) + DOME) },
    { id: 'piston', n: 'Piston (cylinder) actuator', cat: 'actuated', std: 'ISA / US legend', k: 'pneumatic piston cylinder actuator spring return xv', note: 'Rectangle (cylinder) on the stem with a piston line. A spring inside means single acting, spring return.', src: ['DTACT'], g: G(PIPE + BOW + STEM(26) + '<rect x="46" y="6" width="28" height="20"/><path d="M46 19H74"/><path d="M50 15L55 10L60 15L65 10L70 15" stroke-width="1.4"/>') },
    { id: 'mov', n: 'Motor operated valve (MOV)', cat: 'actuated', std: 'ISA / US legend', k: 'motor operated valve mov electric actuator auma rotork', note: 'Circle with M on the stem.', src: ['DTACT', 'DKISA'], g: G(PIPE + BOW + STEM(26) + '<circle cx="60" cy="15" r="11"/>' + T(60, 19.5, 'M', 11)) },
    { id: 'sov', n: 'Solenoid valve (SOV)', cat: 'actuated', std: 'ISA / US legend', k: 'solenoid valve sov electric', note: 'Square box with S on the stem; also drawn on the air supply to a bigger actuator.', src: ['DTACT', 'DKISA'], g: G(PIPE + BOW + STEM(27) + '<rect x="50" y="7" width="20" height="20"/>' + T(60, 21, 'S', 11)) },
    { id: 'hand', n: 'Handwheel operated valve', cat: 'actuated', std: 'ISA / US legend', k: 'handwheel manual valve hv', note: 'Stem with a short bar on top (a T).', src: ['DTACT'], g: G(PIPE + BOW + STEM(16) + '<path d="M48 16H72"/>') },
    { id: 'penstock', n: 'Penstock / sluice gate', cat: 'valves', std: 'Water-industry legend item', k: 'penstock sluice gate stop board stoplog channel', note: 'Water legends list stop / penstock / stop board items. Shown here as a gate plate across the channel with a spindle and handwheel; an actuated penstock adds the actuator on the spindle.', flag: '⚠ No single standard symbol: drawn in our own style. Each water company uses its own legend.', src: ['SEWAU'], g: G('<path d="M4 40H52M68 40H116"/><rect x="52" y="26" width="16" height="32" fill="#fff"/><path d="M52 34H68M52 42H68M52 50H68" stroke-width="1.2"/><path d="M60 26V12M50 12H70"/>') },
    { id: 'pump', n: 'Pump, general (ISO)', cat: 'pumps', std: 'ISO 10628-2 (2301)', k: 'pump general liquid iso', note: 'Circle with two lines meeting at the outlet. The centrifugal type adds a line through the middle; each PD type has its own mark inside.', src: ['DKVS'], g: G('<path d="M4 40H40M80 40H116"/><circle cx="60" cy="40" r="20"/><path d="M50 22.7L80 40L50 57.3"/>') },
    { id: 'cpump', n: 'Centrifugal pump', cat: 'pumps', std: 'US-style legend', k: 'centrifugal pump end suction', note: 'Circle with suction at the centre of one side and the discharge leaving tangentially from the top, on a small base.', src: ['DTPUMP'], g: G('<path d="M4 42H42"/><circle cx="60" cy="42" r="18"/><path d="M60 24H116"/><path d="M44 72H76M50 72L53 58.6M70 72L67 58.6"/>') },
    { id: 'pcpump', n: 'Progressive cavity pump', cat: 'pumps', std: 'US-style legend', k: 'progressive cavity pc pump mono seepex sludge helical', note: 'Long casing with a single sine-shaped rotor; suction on top at one end, discharge at the other. ISO 10628-2 (8093) puts a rotor mark inside the pump circle instead.', flag: '⚠ Water legends often label it “pump – progressive cavity” or “helical”; shapes vary.', src: ['DTPUMP', 'DKVS', 'SEWAU'], g: G('<path d="M4 10H30V30"/><rect x="20" y="30" width="80" height="24" rx="6"/><path d="M26 42C34 30 42 30 50 42S66 54 74 42S90 30 94 42"/><path d="M100 42H116"/>') },
    { id: 'subpump', n: 'Submersible pump', cat: 'pumps', std: 'US-style legend', k: 'submersible pump wet well sump flygt', note: 'Pump and motor as one capsule at the bottom of a sump, below the water line, hanging from its discharge pipe; the cable runs up beside it.', flag: '⚠ Water legends also show “centrifugal wet well” pumps; check the legend.', src: ['DTPUMP', 'SEWAU'], g: G('<path d="M22 16V72H98V16"/><path d="M22 28Q32 23 42 28T62 28T82 28T98 28" ' + LTHIN + '/><rect x="50" y="46" width="20" height="22" rx="8"/><path d="M60 46V6H116"/><path d="M70 50C78 44 76 34 80 20" ' + LTHIN + ' stroke-dasharray="3 3"/>') },
    { id: 'comp', n: 'Compressor (ISO)', cat: 'pumps', std: 'ISO 10628-2 (2302)', k: 'compressor air iso', note: 'Circle with two lines narrowing towards the outlet without meeting.', src: ['DKVS'], g: G('<path d="M4 40H40M80 40H116"/><circle cx="60" cy="40" r="20"/><path d="M50 22.7L78.8 33.2M50 57.3L78.8 46.8"/>') },
    { id: 'blower', n: 'Blower / fan (ISO)', cat: 'pumps', std: 'ISO 10628-2 (X8164)', k: 'blower fan aeration air', note: 'Compressor outline with a three-blade rotor inside. Aeration blowers on a WwTW are often shown this way.', flag: '⚠ Water legends may use their own “air blower” symbol.', src: ['DKVS', 'SEWAU'], g: G('<path d="M4 40H40M80 40H116"/><circle cx="60" cy="40" r="20"/><path d="M50 22.7L78.8 33.2M50 57.3L78.8 46.8"/><path d="M60 40V30M60 40L51.3 45M60 40L68.7 45" stroke-width="1.6"/>' + DOT(60, 40, 2)) },
    { id: 'opentank', n: 'Open tank', cat: 'equip', std: 'ISO 10628-2 (2061)', k: 'open tank basin channel', note: 'Open at the top.', src: ['DKVS', 'DKISO'], g: G('<path d="M28 14V66H92V14"/>') },
    { id: 'vessel', n: 'Closed vessel (dished ends)', cat: 'equip', std: 'ISO 10628-2 (2062)', k: 'vessel tank receiver pressure dished', note: 'Upright or horizontal body with rounded (dished) heads.', src: ['DKVS', 'DKISO'], g: G('<path d="M42 22A18 10 0 0 1 78 22V58A18 10 0 0 1 42 58Z"/>') },
    { id: 'conetank', n: 'Cone-roof tank', cat: 'equip', std: 'ISO 10628-2 (X2063)', k: 'cone roof storage tank', note: 'Flat-bottomed tank with a shallow pointed roof.', src: ['DKVS'], g: G('<path d="M26 66V28L60 14L94 28V66Z"/>') },
    { id: 'filter', n: 'Filter (liquid)', cat: 'equip', std: 'ISO 10628-2 (X8116)', k: 'filter liquid cartridge bag', note: 'A box with a dashed line for the filter element.', src: ['DKVS'], g: G('<path d="M4 30H30M90 50H116"/><rect x="30" y="18" width="60" height="44"/><path d="M30 40H90" stroke-dasharray="5 4"/>') },
    { id: 'strainer', n: 'Strainer', cat: 'equip', std: 'ISO 10628-2 (X8090)', k: 'strainer y type basket', note: 'Narrow box with a dashed diagonal; ISO uses one symbol for all strainer bodies.', src: ['DKVS'], g: G('<path d="M4 40H48M72 40H116"/><rect x="48" y="24" width="24" height="32"/><path d="M48 56L72 24" stroke-dasharray="4 3"/>') },
    { id: 'screen', n: 'Inlet screen (bar screen)', cat: 'equip', std: 'Water-industry legend item', k: 'screen bar screen inlet works rake', note: 'Shown here as a channel with inclined bars across the flow. Water legends list “screen” as its own item.', flag: '⚠ No single standard symbol: drawn in our own style. ISO 10628-2 has screening devices, but company legends differ.', src: ['SEWAU', 'DKVS'], g: G('<path d="M4 22H116M4 58H116"/><path d="M50 24L58 56M60 24L68 56M70 24L78 56" stroke-width="2.4"/>' + ARROW(8, 40, 40)) },
    { id: 'hx', n: 'Heat exchanger, general', cat: 'equip', std: 'ISO 10628-2 (X8079)', k: 'heat exchanger general', note: 'Circle with a zig-zag line through it.', src: ['DKVS'], g: G('<circle cx="60" cy="40" r="20"/><path d="M24 40H44L49 31L55 49L61 31L67 49L72 40H96"/>') },
    { id: 'shelltube', n: 'Shell and tube exchanger', cat: 'equip', std: 'ISO 10628-2 (2511)', k: 'shell tube heat exchanger cooler', note: 'Shell with tube sheets and tubes drawn inside.', src: ['DKVS'], g: G('<rect x="22" y="24" width="76" height="32"/><path d="M32 24V56M88 24V56"/><path d="M32 34H88M32 40H88M32 46H88" ' + LTHIN + '/><path d="M44 24V10M76 56V70M4 40H22M98 40H116"/>') },
    { id: 'plate', n: 'Plate heat exchanger', cat: 'equip', std: 'ISO 10628-2 (2516)', k: 'plate heat exchanger phe', note: 'Frame divided into plates, each with crossed lines.', src: ['DKVS'], g: G('<rect x="34" y="16" width="52" height="48"/><path d="M47 16V64M60 16V64M73 16V64"/><path d="M34 16L47 64M47 16L34 64M47 16L60 64M60 16L47 64M60 16L73 64M73 16L60 64M73 16L86 64M86 16L73 64" stroke-width="1"/>') },
    { id: 'b_field', n: 'Field-mounted instrument', cat: 'instr', std: 'ISA 5.1', k: 'bubble field local instrument circle', note: 'Circle, no line: mounted in the plant and read there.', src: ['DKISA', 'DKINS'], g: G('<circle cx="60" cy="40" r="22" ' + BUB + '/>' + T(60, 37, 'PI') + T(60, 50, '101')) },
    { id: 'b_panel', n: 'Control room panel instrument', cat: 'instr', std: 'ISA 5.1', k: 'bubble panel control room solid line', note: 'Circle with a solid line: in the main control room, operator accessible.', src: ['DKISA', 'DKINS'], g: G('<circle cx="60" cy="40" r="22" ' + BUB + '/><path d="M38 40H82" ' + BUB + '/>' + T(60, 35, 'FIC') + T(60, 51, '101')) },
    { id: 'b_behind', n: 'Behind-panel instrument', cat: 'instr', std: 'ISA 5.1', k: 'bubble behind panel dashed line not accessible', note: 'Dashed line: in the control room but not on the panel face; not normally used by the operator.', src: ['DKISA', 'DKINS'], g: G('<circle cx="60" cy="40" r="22" ' + BUB + '/><path d="M38 40H82" ' + BUB + ' stroke-dasharray="4 3"/>' + T(60, 35, 'FY') + T(60, 51, '101')) },
    { id: 'b_local', n: 'Local panel instrument', cat: 'instr', std: 'ISA 5.1', k: 'bubble local panel auxiliary double line', note: 'Double line: on a local or auxiliary panel in the plant (e.g. a package panel).', flag: '⚠ Some company legends use this differently.', src: ['DKISA', 'DKINS'], g: G('<circle cx="60" cy="40" r="22" ' + BUB + '/><path d="M38.6 37.5H81.4M38.6 42.5H81.4" stroke-width="1.4"/>' + T(60, 33, 'PIC') + T(60, 53, '101')) },
    { id: 'b_dcs', n: 'DCS / shared display', cat: 'instr', std: 'ISA 5.1', k: 'dcs shared display scada circle in square', note: 'Circle in a square: a function in a shared control system, seen on screen. On UK water sites this is often the SCADA/HMI.', flag: '⚠ How SCADA, PLC and outstation (RTU) functions are split between the square symbols varies by company.', src: ['DKISA', 'DKINS'], g: G('<rect x="38" y="18" width="44" height="44" ' + BUB + '/><circle cx="60" cy="40" r="22" ' + BUB + '/><path d="M38 40H82" ' + BUB + '/>' + T(60, 35, 'LIC') + T(60, 51, '101')) },
    { id: 'b_plc', n: 'PLC function', cat: 'instr', std: 'ISA 5.1', k: 'plc programmable logic controller diamond in square', note: 'Diamond in a square: carried out in a PLC, often sequences, interlocks and packages.', src: ['DKISA', 'DKINS'], g: G('<rect x="38" y="18" width="44" height="44" ' + BUB + '/><path d="M60 18L82 40L60 62L38 40Z" ' + BUB + '/><path d="M38 40H82" ' + BUB + '/>' + T(60, 36, 'LS') + T(60, 50, '101')) },
    { id: 'b_comp', n: 'Computer function', cat: 'instr', std: 'ISA 5.1', k: 'computer function hexagon', note: 'Hexagon: a function in a separate computer, not the DCS or PLC.', src: ['DKISA', 'DKINS'], g: G('<path d="M38 40L49 21H71L82 40L71 59H49Z" ' + BUB + '/><path d="M38 40H82" ' + BUB + '/>' + T(60, 35, 'FY') + T(60, 51, '101')) },
    { id: 'b_il', n: 'Interlock (logic)', cat: 'instr', std: 'ISA 5.1', k: 'interlock logic diamond trip permit', note: 'Diamond with I inside: logic that trips or permits something, e.g. stop a pump on low level.', src: ['DKISA', 'DKINS'], g: G('<path d="M60 18L82 40L60 62L38 40Z" ' + BUB + '/>' + T(60, 44.5, 'I', 13)) },
    { id: 'l_main', n: 'Main process line', cat: 'lines', std: 'Common legend', k: 'process line pipe heavy main', note: 'Heavy solid line with its line number along it.', src: ['DTLINE'], g: G('<path d="M4 40H116" stroke-width="4"/>') },
    { id: 'l_sec', n: 'Secondary / utility line', cat: 'lines', std: 'Common legend', k: 'secondary minor utility line', note: 'Medium solid line: drains, vents, dosing, air.', src: ['DTLINE'], g: G('<path d="M4 40H116"/>') },
    { id: 'l_conn', n: 'Instrument connection / supply', cat: 'lines', std: 'ISA 5.1', k: 'impulse line instrument connection supply thin', note: 'Thin solid line from the process to an instrument, or an instrument supply.', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + '/>') },
    { id: 'l_pneu', n: 'Pneumatic signal', cat: 'lines', std: 'ISA 5.1', k: 'pneumatic signal air slashes', note: 'Thin line with pairs of short slashes (//).', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + '/><path d="M31 47L37 33M37 47L43 33M77 47L83 33M83 47L89 33" ' + LTHIN + '/>') },
    { id: 'l_elec', n: 'Electrical signal', cat: 'lines', std: 'ISA 5.1', k: 'electric electronic signal dashed 4-20ma', note: 'Thin dashed line (analogue 4–20 mA or on/off).', flag: '⚠ Older drawings may use other line codes; read the legend.', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + ' stroke-dasharray="7 5"/>') },
    { id: 'l_hyd', n: 'Hydraulic signal', cat: 'lines', std: 'ISA 5.1', k: 'hydraulic signal l marks', note: 'Thin line with small L marks.', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + '/><path d="M28 26V40H35M58 26V40H65M88 26V40H95" ' + LTHIN + '/>') },
    { id: 'l_cap', n: 'Capillary (filled system)', cat: 'lines', std: 'ISA 5.1', k: 'capillary filled system x marks', note: 'Thin line with small × marks: a filled capillary, e.g. diaphragm seal to transmitter.', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + '/><path d="M32 34L40 46M40 34L32 46M56 34L64 46M64 34L56 46M80 34L88 46M88 34L80 46" ' + LTHIN + '/>') },
    { id: 'l_data', n: 'Data / software link', cat: 'lines', std: 'ISA 5.1', k: 'data link software link communication bus circles', note: 'Thin line with small open circles: links inside or between control systems (bus, comms).', src: ['DTLINE', 'DKISA'], g: G('<path d="M4 40H116" ' + LTHIN + '/><circle cx="30" cy="40" r="4" fill="#fff" ' + LTHIN + '/><circle cx="60" cy="40" r="4" fill="#fff" ' + LTHIN + '/><circle cx="90" cy="40" r="4" fill="#fff" ' + LTHIN + '/>') },
    { id: 'l_mech', n: 'Mechanical link', cat: 'lines', std: 'ISA 5.1', k: 'mechanical link float lever', note: 'Thin line with a small open circle at each end (pivots).', src: ['DTLINE'], g: G('<path d="M14 40H106" ' + LTHIN + '/><circle cx="10" cy="40" r="4" ' + LTHIN + '/><circle cx="110" cy="40" r="4" ' + LTHIN + '/>') },
    { id: 'l_wifi', n: 'Wireless / unguided signal', cat: 'lines', std: 'ISA 5.1', k: 'wireless radio unguided electromagnetic wave', note: 'A free wave with no straight line: radio, wireless transmitters, non-contact radar.', src: ['DTLINE'], g: G('<path d="M8 40Q18 28 28 40T48 40T68 40T88 40T108 40" ' + LTHIN + '/>') },
  ];
  const CATS = [['all', 'All'], ['valves', 'Valves'], ['actuated', 'Actuated'], ['pumps', 'Pumps & air'], ['equip', 'Tanks & kit'], ['instr', 'Instruments'], ['lines', 'Lines']];

  // ---------- ISA 5.1 identification letters ----------
  // [first letter (measured/initiating variable), variable modifier, readout/passive, output/active, function modifier]
  const LETTERS = {
    A: ['Analysis', '', 'Alarm', '', ''],
    B: ['Burner, combustion', '', 'User’s choice', 'User’s choice', 'User’s choice'],
    C: ['User’s choice (often conductivity)', '', '', 'Control', 'Close'],
    D: ['User’s choice (often density)', 'Difference, differential', '', '', 'Deviation'],
    E: ['Voltage', '', 'Sensor, primary element', '', ''],
    F: ['Flow, flow rate', 'Ratio', '', '', ''],
    G: ['User’s choice', '', 'Glass, gauge, viewing device', '', ''],
    H: ['Hand', '', '', '', 'High'],
    I: ['Current (electrical)', '', 'Indicate', '', ''],
    J: ['Power', 'Scan', '', '', ''],
    K: ['Time, schedule', 'Time rate of change', '', 'Control station', ''],
    L: ['Level', '', 'Light', '', 'Low'],
    M: ['User’s choice (often moisture)', '', '', '', 'Middle, intermediate'],
    N: ['User’s choice', '', 'User’s choice', 'User’s choice', 'User’s choice'],
    O: ['User’s choice', '', 'Orifice, restriction', '', 'Open'],
    P: ['Pressure', '', 'Point (test) connection', '', ''],
    Q: ['Quantity', 'Integrate, totalise', 'Integrate, totalise', '', ''],
    R: ['Radiation', '', 'Record', '', 'Run'],
    S: ['Speed, frequency', 'Safety', '', 'Switch', 'Stop'],
    T: ['Temperature', '', '', 'Transmit', ''],
    U: ['Multivariable', '', 'Multifunction', 'Multifunction', ''],
    V: ['Vibration, machinery analysis', '', '', 'Valve, damper, louvre', ''],
    W: ['Weight, force', '', 'Well, probe', '', ''],
    X: ['Unclassified', 'X axis', 'Accessory / unclassified', 'Unclassified', 'Unclassified'],
    Y: ['Event, state, presence', 'Y axis', '', 'Relay, compute, convert', ''],
    Z: ['Position, dimension', 'Z axis / safety instrumented system', '', 'Driver, actuator, final element', ''],
  };
  // Tags used for the quick examples and the tag quiz. Meanings come from the decoder (dr-logic.js) using LETTERS.
  const TAG_EXAMPLES = ['FIT', 'LIT', 'PT', 'PDT', 'LSH', 'LSLL', 'TIC', 'PSV', 'FQI', 'PI', 'TE', 'TW', 'FE', 'LG', 'ZSC', 'ZSO', 'HS', 'LAH', 'PAL', 'AIT', 'FCV', 'LV', 'XV', 'SIC', 'JI', 'VT', 'FY', 'PDI', 'TSH', 'LIC', 'DO'];

  // ---------- Abbreviations glossary: [abbreviation, meaning, plain note, sources, flag] ----------
  const GLOSSARY = [
    ['WwTW', 'Wastewater Treatment Works', 'Treats sewage before the final effluent goes back to a watercourse.', ['MCERTS', 'UUDWMP'], ''],
    ['STW', 'Sewage Treatment Works', 'Older name for a WwTW (also STC, Sewage Treatment Centre).', ['MCERTS'], ''],
    ['WTW', 'Water Treatment Works', 'Treats raw water to drinking water. Also called WSW, Water Supply Works.', ['MCERTS'], ''],
    ['ASP', 'Activated Sludge Plant', 'Aerated biological treatment using a suspended mass of micro-organisms.', ['MCERTS'], ''],
    ['RAS', 'Return Activated Sludge', 'Settled sludge pumped from the final settlement tanks back to the aeration lanes to keep the biomass up.', ['MCERTS', 'RBG'], ''],
    ['SAS', 'Surplus Activated Sludge', 'Excess activated sludge taken out of the process and sent to sludge treatment.', ['MCERTS'], ''],
    ['MLSS', 'Mixed Liquor Suspended Solids', 'Solids concentration in the aeration tank (g/L or mg/L).', ['RBG'], ''],
    ['DO', 'Dissolved Oxygen', 'How much oxygen is dissolved in the water; controls aeration blowers. On a P&ID the analyser is usually tagged A… with “DO” written beside the bubble.', ['UUDWMP', 'ISAWIKI'], '⚠ Tagging of DO probes varies by company'],
    ['DAF', 'Dissolved Air Flotation', 'Fine air bubbles float solids to the surface to be skimmed off.', ['MCERTS', 'RBG'], ''],
    ['SBR', 'Sequencing Batch Reactor', 'Activated sludge in timed batches in one tank: fill, react, settle, decant, idle.', ['RBG', 'MCERTS'], ''],
    ['MBR', 'Membrane Bio-reactor', 'Activated sludge with membranes instead of a settlement tank.', ['MCERTS', 'RBG'], ''],
    ['MBBR', 'Moving Bed Bio-reactor', '', ['MCERTS'], ''],
    ['SAF', 'Submerged Aerated Filter', 'Also SAFF (flooded), nSAF (nitrifying), HSAF (hybrid).', ['MCERTS'], ''],
    ['BAFF', 'Biological Aerated Flooded Filter', 'Written BA(F)F in the source; BAF without the second F.', ['MCERTS'], ''],
    ['RBC', 'Rotating Biological Contactor', '', ['MCERTS'], ''],
    ['PST', 'Primary Settlement Tank', '', ['MCERTS'], ''],
    ['FST', 'Final Settlement Tank', '', ['MCERTS'], ''],
    ['HST', 'Humus Settlement Tank', 'Settles the humus solids after filter beds.', ['MCERTS'], ''],
    ['AD', 'Anaerobic Digester', '', ['MCERTS'], ''],
    ['SHT', 'Sludge Holding Tank', '', ['MCERTS'], ''],
    ['CSO', 'Combined Sewer Overflow', 'Overflow from a combined sewer in storm conditions.', ['MCERTS'], '⚠ On a P&ID valve, CSO can mean car-sealed open'],
    ['CEO', 'Combined Emergency Overflow', '', ['MCERTS'], ''],
    ['EO', 'Emergency Overflow', 'Also EMO.', ['MCERTS'], ''],
    ['SPS', 'Sewage Pumping Station', 'Lifts wastewater through a rising main so it can carry on by gravity.', ['STDWMP'], ''],
    ['PS', 'Pumping Station', 'Also EPS (effluent), SPS (sewage), WPS (wastewater), TPS (terminal).', ['MCERTS'], ''],
    ['DWF', 'Dry Weather Flow', 'The average daily flow to a wastewater treatment works.', ['UUDWMP', 'MCERTS'], ''],
    ['FFT', 'Flow to Full Treatment', 'Also FTFT.', ['MCERTS'], ''],
    ['FE', 'Final Effluent', '', ['MCERTS'], ''],
    ['FTS', 'Flow to Storm', '', ['MCERTS'], ''],
    ['PE', 'Population Equivalent', 'Pollution load expressed as a number of people.', ['UUDWMP', 'MCERTS'], ''],
    ['BOD', 'Biochemical Oxygen Demand', 'Oxygen used by micro-organisms breaking down the organic matter (BOD5 = 5 days at 20 °C).', ['RBG', 'UUDWMP'], ''],
    ['COD', 'Chemical Oxygen Demand', '', ['RBG', 'UUDWMP'], ''],
    ['HRT', 'Hydraulic Retention Time', 'Tank volume divided by flow.', ['RBG'], ''],
    ['RGF', 'Rapid Gravity Filter', 'Sand/media filter at a water treatment works, cleaned by backwashing.', ['OFWRGF'], ''],
    ['GAC', 'Granular Activated Carbon', '', ['RBG'], ''],
    ['RO', 'Reverse Osmosis', '', ['MCERTS'], ''],
    ['UV', 'Ultraviolet (disinfection)', '', ['MCERTS'], ''],
    ['Ml/d', 'Megalitres per day', 'Written Mld in the source.', ['MCERTS'], ''],
    ['NRV', 'Non-Return Valve', 'Stops flow running backwards, e.g. on a pump delivery. Same job as a check valve.', ['GLDNRV'], ''],
    ['PSV', 'Pressure Safety Valve', 'P (pressure) + S (safety) + V (valve) in ISA letters.', ['ISABLOG'], ''],
    ['PRV', 'Pressure Reducing Valve, or Pressure Relief Valve', 'Both meanings are used.', ['ISAWIKI', 'DTVAL'], '⚠ Check the legend: reducing or relief'],
    ['PCV', 'Pressure Control Valve', 'ISA tag for a self-acting pressure regulator.', ['DTVAL'], ''],
    ['MOV', 'Motor Operated Valve', '', ['DKISA', 'DTACT'], ''],
    ['SOV', 'Solenoid Operated Valve', '', ['DKISA', 'DTACT'], ''],
    ['XV', 'On-off valve', 'X is unclassified in ISA; XV is the usual tag for an on-off valve.', ['ISAWIKI'], ''],
    ['FO / FC', 'Fail Open / Fail Closed', 'Where the valve goes on loss of air, power or signal. FL = fail locked (last position).', ['DTACT'], ''],
    ['LO / LC', 'Locked Open / Locked Closed', 'Written beside a valve.', ['DTVAL'], ''],
    ['MCC', 'Motor Control Centre', 'Enclosed compartments on a common busbar, each holding a motor starter.', ['RSE'], ''],
    ['DOL', 'Direct-On-Line', 'Simplest motor starter: contactor straight onto the supply.', ['GGC', 'OHM'], ''],
    ['VSD', 'Variable Speed Drive', 'Also VFD or inverter. Varies the supply frequency to change motor speed.', ['GGC', 'OHM'], ''],
    ['MCB', 'Miniature Circuit Breaker', 'Type C or D used on motor circuits to ride through the starting current.', ['OHM'], ''],
    ['RCD', 'Residual Current Device', 'Trips when current leaks to earth.', ['GGC'], ''],
    ['PLC', 'Programmable Logic Controller', 'Industrial computer running the panel’s control logic.', ['GGC'], ''],
    ['HMI', 'Human-Machine Interface', 'Operator screen on or near the panel.', ['GGC'], ''],
    ['SCADA', 'Supervisory Control And Data Acquisition', 'Central system gathering data from remote sites and plant.', ['MCERTS', 'RSE'], ''],
    ['P&ID', 'Piping and Instrumentation Diagram', 'Shows equipment, pipes, valves and instruments and how they connect and are controlled.', ['ISAWIKI'], ''],
    ['PFD', 'Process Flow Diagram', 'Simpler overview of the process above the P&ID.', ['UUDWMP', 'ISAWIKI'], ''],
    ['HAZOP', 'Hazard and Operability study', 'Structured safety review based on the P&IDs.', ['ISAWIKI'], ''],
    ['BOM', 'Bill of Materials', 'Parts list on an isometric or assembly drawing.', ['PTISO'], ''],
    ['DN', 'Nominal diameter (mm)', 'e.g. DN100.', ['MCERTS'], ''],
    ['GRP', 'Glass-Reinforced Plastic', '', ['MCERTS'], ''],
    ['SS', 'Stainless Steel', '', ['MCERTS'], ''],
    ['EM', 'Electromagnetic (flowmeter)', 'Mag meter. UFM = ultrasonic flowmeter.', ['MCERTS'], ''],
    ['FW / FFW', 'Field Weld / Field-Fit Weld', 'On isometrics. FFW pipe is left long to cut on site.', ['PTISO', 'PRISO'], '⚠ In a weld list FW can mean fillet weld'],
    ['CL / EL', 'Centreline / Elevation', '“CL EL” is the elevation of the pipe centreline.', ['PTISO'], ''],
    ['BOP / TOS', 'Bottom of Pipe / Top of Steel', '', ['PTISO'], ''],
    ['FOB / FOT', 'Flat on Bottom / Flat on Top', 'Orientation of an eccentric reducer.', ['PTISO'], ''],
    ['TYP', 'Typical', 'The note applies to every similar item.', ['PTISO'], ''],
    ['WIMES', 'Water Industry Mechanical and Electrical Specifications', 'UK water industry equipment specifications published through Water UK.', ['RBG'], ''],
    ['EA', 'Environment Agency', '', ['STDWMP'], ''],
  ];

  // ---------- Engineering drawing tables ----------
  const SHEETS = [['A0', '841 × 1189'], ['A1', '594 × 841'], ['A2', '420 × 594'], ['A3', '297 × 420'], ['A4', '210 × 297']];
  // ISO 2768-1 linear general tolerances (mm), via CheckedCalc
  const ISO2768 = [
    ['0.5 to 3', '±0.05', '±0.1', '±0.2', '—'], ['over 3 to 6', '±0.05', '±0.1', '±0.3', '±0.5'], ['over 6 to 30', '±0.1', '±0.2', '±0.5', '±1'],
    ['over 30 to 120', '±0.15', '±0.3', '±0.8', '±1.5'], ['over 120 to 400', '±0.2', '±0.5', '±1.2', '±2.5'], ['over 400 to 1000', '±0.3', '±0.8', '±2', '±4'],
    ['over 1000 to 2000', '±0.5', '±1.2', '±3', '±6'], ['over 2000 to 4000', '—', '±2', '±4', '±8'],
  ];
  // ISO hole-basis fits, via Wikipedia Engineering fit
  const FITS = [
    ['Clearance', 'Loose running', 'H11/c11', 'Pivots, latches, parts affected by corrosion, heat or dirt'],
    ['Clearance', 'Free running', 'H9/d9', 'High speeds, big temperature swings'],
    ['Clearance', 'Close running', 'H8/f7', 'Shafts, spindles, sliding rods'],
    ['Clearance', 'Sliding', 'H7/g6', 'Guiding shafts, sliding gears'],
    ['Clearance', 'Location', 'H7/h6', 'Precise guiding; assembles without force'],
    ['Transition', 'Similar', 'H7/k6', 'Hubs, gears, pulleys, bearings; rubber mallet'],
    ['Transition', 'Fixed', 'H7/n6', 'Plugs, driven bushes; light press'],
    ['Interference', 'Press', 'H7/p6', 'Hubs, bearings, bushings; cold pressing'],
    ['Interference', 'Driving', 'H7/s6', 'Permanent gears, shafts, bushes; hot or heavy press'],
  ];
  // Ra vs old N grade, via Wikipedia Surface roughness
  const RA = [['N12', '50'], ['N11', '25'], ['N10', '12.5'], ['N9', '6.3'], ['N8', '3.2'], ['N7', '1.6'], ['N6', '0.8'], ['N5', '0.4'], ['N4', '0.2'], ['N3', '0.1'], ['N2', '0.05'], ['N1', '0.025']];
  // GD&T characteristics, via Wikipedia GD&T and Geomiq
  const GDT = [
    ['straight', 'Straightness', 'Form', 'No'], ['flat', 'Flatness', 'Form', 'No'], ['circ', 'Circularity (roundness)', 'Form', 'No'], ['cyl', 'Cylindricity', 'Form', 'No'],
    ['pline', 'Profile of a line', 'Profile', 'Optional'], ['psurf', 'Profile of a surface', 'Profile', 'Optional'],
    ['perp', 'Perpendicularity', 'Orientation', 'Yes'], ['ang', 'Angularity', 'Orientation', 'Yes'], ['par', 'Parallelism', 'Orientation', 'Yes'],
    ['pos', 'Position', 'Location', 'Yes'], ['conc', 'Concentricity / coaxiality ⚠', 'Location', 'Yes'], ['sym', 'Symmetry ⚠', 'Location', 'Yes'],
    ['run', 'Circular run-out', 'Run-out', 'Yes'], ['trun', 'Total run-out', 'Run-out', 'Yes'],
  ];

  window.DR_DATA = { SOURCES, SYMBOLS, CATS, LETTERS, TAG_EXAMPLES, GLOSSARY, SHEETS, ISO2768, FITS, RA, GDT };
})();
