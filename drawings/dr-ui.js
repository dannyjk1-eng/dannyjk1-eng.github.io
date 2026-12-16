/* dr-ui.js — screens for Drawings (global DrUI). Storage key: drawings.state */
(function () {
  const D = window.DR_DATA, L = window.DrLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('drawings.state', {}) || {};
  const save = () => store.set('drawings.state', S);
  const DEF = { symq: '', symcat: 'all', tag: 'FIT-101', glq: '', qmode: 'mix', cu_dim: '2000', cu_a: '228.6', cu_b: '228.6', cu_gap: '3', cu_w: '2' };
  const val = (k) => (S[k] !== undefined ? S[k] : DEF[k]);

  // ---------- builders ----------
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const ul = (a) => '<ul class="list">' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  const ol = (a) => '<ol class="steps">' + a.map((x) => '<li>' + x + '</li>').join('') + '</ol>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const note = (t) => '<p class="note">' + t + '</p>';
  const table = (head, rows, how) => '<div class="scroll"><table class="data' + (how ? ' how' : '') + '"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 || how ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map((r) => '<tr>' + r.map((c, i) => '<td' + (i === 0 || how ? ' class="l"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const srcName = (id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? s.t.split(' — ')[0] : id; };
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => '<a href="#src-' + id + '" data-src="' + id + '">' + esc(srcName(id)) + '</a>').join('; ') + '</div>';
  const lh = (k, label, hint) => '<div class="lh"><label for="dr-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint, mode) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" id="dr-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const svg = (vb, inner, label, cls) => '<svg class="' + (cls || 'dia') + '" viewBox="' + vb + '" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>';
  const symSvg = (s, cls) => svg('0 0 120 80', s.g, s.n, cls || 'symsvg');
  const G = (inner, w) => '<g stroke="#1d2733" stroke-width="' + (w || 2) + '" fill="none" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g>';
  const TX = (x, y, t, fs, anchor, wt) => '<text x="' + x + '" y="' + y + '" font-size="' + (fs || 11) + '" text-anchor="' + (anchor || 'middle') + '" font-weight="' + (wt || 600) + '" fill="#1d2733">' + t + '</text>';
  const DOT = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.5) + '" fill="#1d2733" stroke="none"/>';
  const fig = (s) => '<figure class="sym">' + symSvg(s) + '<figcaption>' + esc(s.n) + '</figcaption><div class="std">' + esc(s.std) + '</div><div class="sn">' + esc(s.note) + '</div>' + (s.flag ? '<div class="sf">' + esc(s.flag) + '</div>' : '') + '</figure>';
  const miniFig = (title, g, sub) => '<figure class="sym">' + svg('0 0 120 80', g, title, 'symsvg') + '<figcaption>' + title + '</figcaption>' + (sub ? '<div class="sn">' + sub + '</div>' : '') + '</figure>';

  // ======================= SYMBOLS =======================
  function symGrid() {
    const list = L.searchSymbols(val('symq'), val('symcat'));
    if (!list.length) return '<p class="note">No symbol matches “' + esc(val('symq')) + '”. Try a shorter word, or the Glossary tab for abbreviations.</p>';
    return '<p class="muted">' + list.length + ' symbol' + (list.length === 1 ? '' : 's') + '</p><div class="symgrid">' + list.map(fig).join('') + '</div>';
  }
  function symbols() {
    const chips = '<div class="chips" id="dr-cats">' + D.CATS.map((c) => '<button type="button" data-cat="' + c[0] + '"' + (val('symcat') === c[0] ? ' class="on"' : '') + '>' + c[1] + '</button>').join('') + '</div>';
    return card('P&amp;ID symbol finder', '<div class="field"><label for="dr-symq">Search symbols</label><input type="text" inputmode="search" autocomplete="off" id="dr-symq" data-k="symq" placeholder="e.g. check, penstock, PLC, pneumatic" value="' + esc(val('symq')) + '"></div>' + chips + '<div id="dr-symgrid">' + symGrid() + '</div>' +
      note('All drawings here are our own, drawn from written descriptions of ISO 10628-2 (equipment, valves, piping) and ISA-5.1 (instruments and signal lines). Standards are paywalled, so the shapes are close but not copies. ⚠ items vary between companies.') + src('DKISO', 'DKVS', 'DKISA', 'DTVAL', 'DTACT', 'DTPUMP', 'DTLINE', 'SEWAU')) +
      card('ISO vs US-style legends: what changes', ul([
        '<b>Gate valve:</b> ISO adds a short bar across the middle; a plain bow-tie is a general valve in ISO but a gate valve on US-style legends.',
        '<b>Check valve:</b> the usual form is a bow-tie with the downstream (outlet) triangle filled, with a flow arrow; ISO puts a small dot on the upper corner of the inlet side.',
        '<b>Control valve:</b> ISO draws an arrow through the body and no actuator; US-style P&amp;IDs draw the actuator (dome, M, S) on the stem.',
        '<b>Pumps and compressors:</b> ISO uses a circle with lines meeting (pump) or narrowing without meeting (compressor); US legends draw a circle with a tangential outlet on a base.',
        '<b>Instruments:</b> ISO 10628-2 has no instrument symbols. ISO-style drawings use IEC 62424 ovals, others use ISA-5.1 bubbles.',
      ]) + warn('⚠ UK water companies have their own legend sheets (penstocks, screens, aerators, wet-well pumps). The legend on the drawing you are holding always wins.') + src('DKVS', 'DKISO', 'SEWAU')) +
      card('Reading a P&amp;ID: quick tips', ul([
        'Start with the legend sheet and the revision box. Modifications are often red-penned onto P&amp;IDs, and those marked-up copies are the record of the current plant.',
        'Heavy lines are the process pipes, thin lines are instrument connections and signals; the marks along a thin line say what kind of signal it is (see the Lines filter).',
        'Line numbers usually pack in size, service, sequence number and pipe class, in an order set by the company.',
        'A and B after an equipment tag (P-101A / P-101B) are usually duty and standby units, both drawn.',
        'An instrument bubble’s letters say what is measured and what the device does; the number is the loop. See the Tags tab.',
        'FO / FC under a valve = fails open / fails closed on loss of air, power or signal.',
      ]) + src('ISAWIKI', 'DTLINE', 'DTPUMP', 'DTACT')) +
      card('Other symbol sets in Technician Tools', '<div class="lk">' +
        '<a href="../welding/">Weld symbols<span>Welding &amp; Fabrication → Guides → Weld symbols (ISO 2553 basics: arrow line, reference line, arrow side / other side)</span></a>' +
        '<a href="../hydraulics/">Hydraulic and pneumatic circuit symbols<span>Hydraulics &amp; Pneumatics → Hydraulics → Principles → Common circuit symbols (ISO 1219-1 style)</span></a>' +
        '</div>');
  }

  // ======================= TAGS =======================
  function tagResult() {
    const t = String(val('tag') || '').trim();
    if (!t) return '<p class="note">Type a tag, e.g. FIT-101, LSH or PDT.</p>';
    const r = L.decode(t);
    if (!r.ok) return '<div class="errbox">' + esc(r.error) + '</div>';
    const rows = r.parts.map((p) => ['<b>' + p.l + '</b>', p.col >= 0 ? r.cols[p.col] : '—', esc(p.m || '?')]);
    let h = '<div class="tagres">' + esc(r.sp.letters) + ' = ' + esc(r.name) + '</div>' + table(['Letter', 'Read as', 'Meaning'], rows, true);
    const loopBits = [];
    if (r.sp.prefix) loopBits.push('<b>' + esc(r.sp.prefix) + '</b> in front: usually an area, plant or unit number ⚠ (company scheme).');
    if (r.sp.loop) loopBits.push('<b>' + esc(r.sp.loop) + '</b> is the loop number: every instrument in the same loop shares it (e.g. ' + esc(r.sp.letters[0]) + 'T-' + esc(r.sp.loop) + ', ' + esc(r.sp.letters[0]) + 'IC-' + esc(r.sp.loop) + ', ' + esc(r.sp.letters[0]) + 'V-' + esc(r.sp.loop) + ').');
    if (r.sp.suffix) loopBits.push('<b>' + esc(r.sp.suffix) + '</b> after the number: a suffix to tell apart duplicate devices in one loop (e.g. A and B) ⚠ (company scheme).');
    if (loopBits.length) h += ul(loopBits);
    if (r.flags.length) h += r.flags.map((f) => warn('⚠ ' + esc(f))).join('');
    return h;
  }
  function tags() {
    const ex = '<div class="chips">' + D.TAG_EXAMPLES.slice(0, 16).concat(['DO']).map((t) => '<button type="button" data-tag="' + t + '">' + t + '</button>').join('') + '</div>';
    const rows = Object.keys(D.LETTERS).map((k) => ['<b>' + k + '</b>'].concat(D.LETTERS[k].map((x) => esc(x) || '—')));
    const bubbles = D.SYMBOLS.filter((s) => s.cat === 'instr');
    return card('Tag decoder', '<div class="field"><label for="dr-tag">Instrument tag</label><input type="text" inputmode="text" autocapitalize="characters" autocomplete="off" spellcheck="false" id="dr-tag" data-k="tag" value="' + esc(val('tag')) + '"><div class="hint">Letters, with or without the loop number (FIT, LSH, PDT-101, 1-FIT-101A)</div></div>' + ex +
      '<div id="dr-tagres" class="res">' + tagResult() + '</div>' +
      note('Reads the letters by position using the ISA-5.1 letter table. A letter can mean different things depending on where it sits: L is level first, light as a readout and low as a modifier.') + src('ISAWIKI', 'ISABLOG')) +
      card('How a tag is built', ol([
        '<b>First letter</b> = what is measured or starts the loop (F flow, L level, P pressure, T temperature, A analysis…). It describes the variable, not the device: a level transmitter that uses a DP cell is still LT, not PDT.',
        '<b>Optional modifier</b> straight after it changes the variable: D differential (PDT), F ratio, Q totalise (FQI), S safety with F, P or T (PSV).',
        '<b>Succeeding letters</b> = what the device does: readouts (A alarm, E element, G gauge, I indicate, R record) then outputs (C control, S switch, T transmit, V valve, Y relay/convert, Z actuator).',
        '<b>Function modifiers</b> at the end: H high, L low (HH, LL for trips), M middle, O open, C closed.',
        '<b>Loop number</b> after the letters: unique to the loop, shared by every device in it. Example: FT-045 measures, FIC-045 controls, FV-045 is the valve.',
      ]) + warn('⚠ Prefixes (area or plant numbers), suffix letters, and the user’s choice letters (C, D, G, M, N, O, B) are set by each company. Water companies also tag some analysers with their own abbreviations (DO, pH, NH4). Check the drawing legend or tag register.') + src('ISAWIKI', 'ISABLOG')) +
      card('ISA-5.1 letter table', '<div class="scroll"><table class="data how"><thead><tr><th>Letter</th><th>First letter (variable)</th><th>Variable modifier</th><th>Readout / passive</th><th>Output / active</th><th>Function modifier</th></tr></thead><tbody>' +
        rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
        note('“User’s choice” letters have no fixed meaning; the project defines them on its legend. ⚠ The 2009 edition added Close, Deviation, Open, Run and Stop as function modifiers; older drawings may not use them. Z as a modifier for safety instrumented systems is also a later addition.') + src('ISAWIKI', 'ISABLOG')) +
      card('Instrument bubbles: where the device is', '<div class="symgrid">' + bubbles.map(fig).join('') + '</div>' +
        note('Shape = what kind of function (discrete instrument, shared display, PLC, computer). Line through it = where the operator can reach it: none = field, solid = main control room, dashed = behind the panel, double = local panel.') + src('DKISA', 'DKINS'));
  }

  // ======================= DRAWINGS =======================
  const projSym = (first) => {
    const cl = '<path d="M6 50H164" stroke-width="1" stroke-dasharray="12 3 2 3"/>';
    const circ = (cx) => '<circle cx="' + cx + '" cy="50" r="28"/><circle cx="' + cx + '" cy="50" r="10"/>';
    const trap = (x1, x2) => '<path d="M' + x1 + ' 40L' + x2 + ' 22V78L' + x1 + ' 60Z"/>';
    return svg('0 0 170 100', G(cl + (first ? trap(16, 70) + circ(118) : circ(46) + trap(98, 152))), first ? 'First angle projection symbol' : 'Third angle projection symbol', 'symsvg');
  };
  const viewBox = (x, y, label) => '<rect x="' + x + '" y="' + y + '" width="80" height="55" rx="3"/>' + '</g>' + TX(x + 40, y + 32, label, 11) + '<g stroke="#1d2733" stroke-width="1.6" fill="#fff">';
  const layout = (first) => {
    const boxes = first
      ? viewBox(110, 10, 'Front') + viewBox(205, 10, 'From left') + viewBox(15, 10, 'From right') + viewBox(110, 85, 'From above')
      : viewBox(110, 85, 'Front') + viewBox(15, 85, 'From left') + viewBox(205, 85, 'From right') + viewBox(110, 10, 'From above');
    return svg('0 0 300 150', '<g stroke="#1d2733" stroke-width="1.6" fill="#fff">' + boxes + '</g>', first ? 'First angle view layout' : 'Third angle view layout', 'wide');
  };
  function lineTypes() {
    const rows = [
      ['<path d="M10 Y H120" stroke-width="3"/>', 'Visible outline (wide)'],
      ['<path d="M10 Y H120" stroke-width="1.2"/>', 'Dimension, projection, hatching'],
      ['<path d="M10 Y H120" stroke-width="1.2" stroke-dasharray="6 3"/>', 'Hidden edge'],
      ['<path d="M10 Y H120" stroke-width="1.2" stroke-dasharray="16 3 2 3"/>', 'Centre line, symmetry'],
      ['<path d="M10 Y H120" stroke-width="1.2" stroke-dasharray="16 3 2 3"/><path d="M10 Y H24M106 Y H120" stroke-width="3"/>', 'Cutting plane'],
      ['<path d="M10 Y H120" stroke-width="1.2" stroke-dasharray="16 3 2 3 2 3"/>', 'Adjacent part / extreme position'],
      ['<path d="M10 Y H56L60 Y-6L64 Y+6L68 Y H120" stroke-width="1.2"/>', 'Break (long)'],
      ['<path d="M10 Y Q24 Y-6 38 Y T66 Y T94 Y T120 Y" stroke-width="1.2"/>', 'Break (short) / local section limit'],
    ];
    let inner = '';
    rows.forEach((r, i) => { const y = 20 + i * 24; inner += G(r[0].replace(/Y-6/g, y - 6).replace(/Y\+6/g, y + 6).replace(/Y/g, y)) + TX(132, y + 4, r[1], 11, 'start', 500); });
    return svg('0 0 340 200', inner, 'ISO 128 line types', 'wide');
  }
  function sectionSvg() {
    const pat = '<defs><pattern id="dr-hat" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#1d2733" stroke-width="1"/></pattern></defs>';
    const parent = G('<circle cx="70" cy="75" r="45"/><circle cx="70" cy="75" r="22"/>') +
      G('<path d="M70 26V124" stroke-dasharray="14 3 2 3"/>', 1.2) + G('<path d="M70 16V28M70 122V134"/>', 3) +
      G('<path d="M70 20H54M70 130H54"/>', 1.4) + '<path d="M48 20l8 -4v8z" fill="#1d2733"/><path d="M48 130l8 -4v8z" fill="#1d2733"/>' +
      TX(38, 24, 'A', 12) + TX(38, 134, 'A', 12);
    const sec = '<rect x="180" y="30" width="110" height="22" fill="url(#dr-hat)"/><rect x="180" y="98" width="110" height="22" fill="url(#dr-hat)"/>' +
      G('<rect x="180" y="30" width="110" height="90"/><path d="M180 52H290M180 98H290"/>') + G('<path d="M172 75H298" stroke-dasharray="14 3 2 3"/>', 1.2) + TX(235, 22, 'A–A', 12);
    return svg('0 0 320 150', pat + parent + sec, 'Cutting plane A-A and the matching section view of a sleeve', 'wide');
  }
  function drawings() {
    return card('The drawing sheet (BS 8888)', ul([
      '<b>Title block:</b> title, drawing number, scale, projection symbol, date, drawn by, approval. Check the number and revision against the job before anything else.',
      '<b>Revision table:</b> each change gets a letter or number, a short description, a date and an approver. Work only from the latest issue.',
      '<b>Scale:</b> 1:1 full size, 1:2, 1:5, 1:10, 1:20 reductions, 2:1, 5:1, 10:1 enlargements. Never measure the print: use the dimensions.',
      '<b>Standards:</b> BS 8888 is the UK standard for technical drawings; it takes its line types from ISO 128 and accepts first or third angle projection, as long as the symbol is shown.',
    ]) + table(['Sheet', 'Size (mm)'], D.SHEETS.map((s) => ['<b>' + s[0] + '</b>', s[1]])) + src('GQLAY', 'CCPROJ')) +
      card('First angle vs third angle projection', '<div class="symgrid fit"><figure class="sym">' + projSym(true) + '<figcaption>First angle symbol</figcaption><div class="sn">Cone on the left, circles on the right.</div></figure><figure class="sym">' + projSym(false) + '<figcaption>Third angle symbol</figcaption><div class="sn">Circles on the left, cone on the right.</div></figure></div>' +
        '<h3>First angle (common in UK and Europe)</h3>' + layout(true) + '<h3>Third angle (US practice, also many UK jobs)</h3>' + layout(false) +
        ul(['Both methods use exactly the same views; only where they sit on the sheet changes.', 'First angle: the view from above goes <b>below</b> the front view, the view from the left goes on the <b>right</b>.', 'Third angle: the view from above goes <b>above</b> the front view, the view from the left goes on the <b>left</b>.', 'No symbol? Find a feature that is hidden from one side and visible from the other, and see which side its view is on.', 'Read a handed part with the wrong method and you make its mirror image. Find the symbol first.']) + src('CCPROJ', 'GQLAY')) +
      card('Views', ul([
        'Each orthographic view shows two of the three dimensions true length: front = length and height, from above = length and depth, side = depth and height. Neighbouring views line up so features can be traced across.',
        'Isometric views show three faces at once to help picture the part. They are not normally dimensioned.',
        'Auxiliary views look square-on to a sloping face; detail views enlarge a small area and carry a letter and their own scale.',
      ]) + src('CCPROJ', 'GQLAY', 'CCLINE')) +
      card('Line types (ISO 128)', lineTypes() + note('Wide lines are twice the width of narrow ones (e.g. 0.5 and 0.25 mm). Where lines fall on top of each other, the visible outline wins, then hidden, then centre line.') + src('CCLINE', 'GQLAY')) +
      card('Sections and hatching', sectionSvg() + ul([
        'The cutting plane is a chain line, thick at the ends, with arrows showing the direction of viewing and letters naming the section (A–A).',
        'Cut surfaces are hatched with thin lines, normally at 45°. One part keeps the same hatching in every section; parts next to each other are hatched the opposite way.',
        'Not hatched when cut along their length: shafts, bolts, nuts, washers, pins, keys, ribs and webs, spokes, balls and rollers.',
      ]) + table(['Section', 'What it is'], [['Full', 'One plane right through the part'], ['Half', 'Half sectioned, half outside view, split at the centre line'], ['Offset (stepped)', 'Plane steps to pass through features not in line'], ['Revolved', 'Cross-section turned 90° and drawn on the view'], ['Removed', 'Cross-section drawn away from the view, labelled'], ['Local (part)', 'Small cut-away bounded by a freehand line']], true) + src('CCLINE', 'GQLAY')) +
      card('Dimensions', ul([
        'Types: linear, angular, diameter (Ø20) and radius (R5).',
        'Dimension lines and projection lines are thin continuous lines; dimensions sit outside the outline where possible, and each feature is dimensioned once.',
        '<b>Chain dimensions</b> (each from the last) add up their tolerances along the chain. <b>Baseline (datum) dimensions</b> are all taken from one face, so each position carries only its own tolerance.',
        'The size that matters for the fit or function should be dimensioned directly.',
        'Every dimension has a tolerance: either written next to it or taken from the general tolerance note in the title block (see Tolerances).',
      ]) + src('GQDIM', 'CCDIM'));
  }

  // ======================= TOLERANCES =======================
  const gdtIcon = (k) => {
    const m = {
      straight: '<path d="M8 15H36"/>', flat: '<path d="M12 21L18 9H36L30 21Z"/>', circ: '<circle cx="22" cy="15" r="9"/>',
      cyl: '<circle cx="22" cy="15" r="7"/><path d="M10 25L18 5M26 25L34 5"/>', pline: '<path d="M8 22A14 14 0 0 1 36 22"/>', psurf: '<path d="M8 22A14 14 0 0 1 36 22Z"/>',
      perp: '<path d="M22 6V24M10 24H34"/>', ang: '<path d="M10 24H34M10 24L30 8"/>', par: '<path d="M14 24L22 6M24 24L32 6"/>',
      pos: '<circle cx="22" cy="15" r="7"/><path d="M22 4V26M11 15H33"/>', conc: '<circle cx="22" cy="15" r="9"/><circle cx="22" cy="15" r="4"/>', sym: '<path d="M12 9H32M7 15H37M12 21H32"/>',
      run: '<path d="M14 24L28 10"/><path d="M31 7L22 10L28 16Z" fill="#1d2733"/>', trun: '<path d="M10 24L22 12M22 24L34 12"/><path d="M25 9L17 11L23 17Z M37 9L29 11L35 17Z" fill="#1d2733"/>',
    };
    return svg('0 0 44 30', G(m[k], 1.6), k, 'mini');
  };
  function surfSvg() {
    const v = (ox, extra) => G('<path d="M' + ox + ' 50L' + (ox + 10) + ' 66L' + (ox + 32) + ' 20"/>' + (extra || ''), 1.6);
    const bar = (ox) => '<path d="M' + ox + ' 50H' + (ox + 17.6) + '"/>';
    return svg('0 0 330 90', v(15) + v(95, bar(95)) + v(175, '<circle cx="185" cy="55" r="5"/>') + v(255, bar(255) + '<path d="M287 20H325"/>') + TX(291, 15, 'Ra 1.6', 11, 'start'), 'Surface texture symbols', 'wide');
  }
  function fcfSvg() {
    return svg('0 0 260 50', G('<rect x="4" y="8" width="252" height="34"/><path d="M44 8V42M150 8V42M186 8V42M222 8V42"/>', 1.6) +
      G('<circle cx="24" cy="25" r="8"/><path d="M24 13V37M12 25H36"/>', 1.4) + TX(97, 31, 'Ø0.10', 14) + TX(168, 31, 'A', 14) + TX(204, 31, 'B', 14) + TX(239, 31, 'C', 14), 'Feature control frame: position, diameter 0.10, datums A B C', 'wide');
  }
  function datumSvg() {
    return svg('0 0 120 70', G('<path d="M10 60H110" stroke-width="3"/><path d="M60 48V36"/><rect x="48" y="12" width="24" height="24"/>', 1.6) + '<path d="M50 60L60 48L70 60Z" fill="#1d2733"/>' + TX(60, 29, 'A', 14), 'Datum feature symbol A', 'symsvg');
  }
  function tolerances() {
    return card('Ways a tolerance is written', ul([
      '<b>Plus/minus:</b> 50.00 ±0.10 → 49.90 to 50.10.',
      '<b>Limits:</b> largest and smallest size written directly, e.g. 50.10 over 49.90.',
      '<b>Unequal (bilateral):</b> 10.00 +0.05 / −0.03 → 9.97 to 10.05.',
      '<b>One-sided (unilateral):</b> 10.00 +0.05 / 0 → 10.00 to 10.05.',
      '<b>ISO fit code:</b> H7, g6 etc. (ISO 286) — capital letters for holes, small letters for shafts.',
    ]) + src('GQDIM')) +
      card('General tolerances: ISO 2768-1', table(['Size (mm)', 'f fine', 'm medium', 'c coarse', 'v very coarse'], D.ISO2768) +
        note('A title block note such as “ISO 2768-m” applies class m to every dimension without its own tolerance. Example: an untoleranced 45 mm under class m is 44.7 to 45.3 mm. ⚠ Angles and radii have their own tables (not shown); the old ISO 2768-2 “K” part of “mK” is withdrawn but still seen on drawings.') + src('CCDIM')) +
      card('Fits: hole and shaft (ISO 286)', table(['Type', 'Fit', 'Hole basis', 'Typical use'], D.FITS.map((f) => [f[0], f[1], '<b>' + f[2] + '</b>', f[3]]), true) +
        ul(['Hole basis keeps the hole size fixed (H) and changes the shaft to get the fit; shaft basis does the opposite.', 'Example H8/f7 on 50 mm: hole +0.000 to +0.039, shaft −0.050 to −0.025, so clearance 0.025 to 0.089 mm.', 'Example H7/k6 on 50 mm: hole +0.000 to +0.025, shaft +0.002 to +0.018: from 0.023 clearance to 0.018 interference (transition).']) +
        note('For actual limits at your size use a fits table or the Measurement app; the band depends on the diameter.') + src('WIKIFIT', 'GQDIM')) +
      card('Surface finish (ISO 1302)', surfSvg() + ol(['Basic tick: a surface texture requirement, any process.', 'Bar across: material must be removed (machined, ground).', 'Circle: material removal not allowed (left as cast, forged, coated).', 'Value on the extended leg, e.g. Ra 1.6 µm = average roughness.']) +
        table(['Old N grade', 'Ra (µm)'], D.RA) +
        note('⚠ N grades and the old triangle (▽) marks are obsolete but still appear on older drawings; the table converts them to Ra. Full ISO callouts can also give the process, lay direction and cut-off.') + src('THSURF', 'WIKIRA')) +
      card('Geometric tolerancing (GD&amp;T basics)', '<div class="scroll"><table class="data how"><thead><tr><th>Symbol</th><th>Characteristic</th><th>Type</th><th>Datum?</th></tr></thead><tbody>' +
        D.GDT.map((g) => '<tr><td>' + gdtIcon(g[0]) + '</td><td>' + g[1] + '</td><td>' + g[2] + '</td><td>' + g[3] + '</td></tr>').join('') + '</tbody></table></div>' +
        '<h3>Reading a tolerance frame</h3>' + fcfSvg() + ul(['Left to right: the characteristic (here position), the tolerance (Ø0.10 = a cylindrical zone 0.10 mm across), then datums A, B, C in order of priority.', 'Form tolerances (flatness, straightness, roundness, cylindricity) have no datum: e.g. flatness 0.05 means the whole face lies between two planes 0.05 apart.', 'Ⓜ after the value = at maximum material condition (bonus tolerance as the feature moves off MMC); Ⓛ = least material condition.']) +
        '<h3>Datum feature</h3><div class="symgrid fit"><figure class="sym">' + datumSvg() + '<figcaption>Datum A</figcaption><div class="sn">Letter in a box, joined to the surface by a filled triangle. Measurements are taken from it.</div></figure></div>' +
        note('⚠ The symbol list follows ASME Y14.5 via Wikipedia; ASME dropped concentricity and symmetry in 2018 but ISO 1101 (used under BS 8888) still has them. Symbols here are our own sketches.') + src('WIKIGDT', 'GQDIM'));
  }

  // ======================= ISOMETRICS =======================
  function isoSvg() {
    const pipe = G('<path d="M84 200L179.3 145V117M179.3 93V65L283.2 125"/>', 3);
    const box = G('<rect x="44" y="188" width="40" height="24" fill="#fff"/>', 1.6) + TX(64, 204, 'P-101', 10);
    const north = G('<path d="M30 60L56 45"/>', 1.6) + '<path d="M61 42L51.7 43.3L55.7 50.3Z" fill="#1d2733"/>' + TX(72, 43, 'N', 12, 'middle', 700);
    const flow = '<path d="M118.6 180L108.8 181L112.8 188Z" fill="#1d2733"/>';
    const valve = G('<path d="M171.3 93H187.3L171.3 117H187.3Z"/><path d="M172 90H186.6M172 120H186.6"/><path d="M187.3 105H198M198 99V111"/>', 1.6);
    const welds = DOT(179.3, 145) + DOT(179.3, 65) + G('<path d="M226.3 90L236.3 100M236.3 90L226.3 100"/>', 1.6);
    const balloon = G('<circle cx="208" cy="140" r="8"/><path d="M202.5 134.2L187 121"/>', 1.2) + TX(208, 144, '3', 10);
    const labels = TX(140.6, 192, '1500', 11) + TX(170, 60, 'EL +3.500', 10, 'end') + TX(239.3, 84, '2000', 11) + TX(222, 117, 'FW', 10) + TX(283, 146, 'CONT. SHT 2', 10);
    return svg('0 0 340 250', pipe + box + north + flow + valve + welds + balloon + labels, 'Example isometric: pump nozzle, north run, rise with a gate valve, east run with a field weld', 'wide');
  }
  function cutRes() {
    const dim = L.num(val('cu_dim')), a = L.num(val('cu_a')), b = L.num(val('cu_b')), gap = L.num(val('cu_gap')), w = L.num(val('cu_w'));
    if (!Number.isFinite(dim)) return '<p class="note">Enter the isometric dimension.</p>';
    const v = L.cutLength(dim, a || 0, b || 0, gap || 0, w || 0, 0);
    if (!(v > 0)) return '<div class="errbox">Take-outs and gaps are longer than the dimension: check the numbers.</div>';
    return '<div class="big"><div class="wide"><div class="k">Cut length</div><div class="v">' + L.fmt(v, 1) + ' mm</div><div class="s">' + L.fmt(dim, 1) + ' − ' + L.fmt(a || 0, 1) + ' − ' + L.fmt(b || 0, 1) + ' − ' + L.fmt(gap || 0, 1) + ' × ' + (w || 0) + '</div></div></div>';
  }
  function isos() {
    const P = (inner) => G(inner);
    const isym = [
      ['Shop weld', P('<path d="M4 40H116"/>') + DOT(60, 40, 4.5), 'Solid dot in the convention shown here.'],
      ['Field weld', P('<path d="M4 40H116"/><path d="M53 33L67 47M67 33L53 47"/>'), '⚠ Often an X or “FW”; conventions vary.'],
      ['Flanged joint', P('<path d="M4 40H54M66 40H116"/><path d="M54 28V52M66 28V52"/>'), 'Pair of short bars across the line.'],
      ['Valve in line', P('<path d="M4 40H36M84 40H116"/><path d="M36 28V52M84 28V52"/><path d="M40 30L80 50V30L40 50Z"/>'), 'Body between its flanges; type from the BOM.'],
      ['Reducer', P('<path d="M4 40H44M76 40H116"/><path d="M44 26V54L76 46V34Z"/>'), 'Concentric shown; eccentric is marked FOB / FOT.'],
      ['Slope (fall)', P('<path d="M4 50H116"/><path d="M30 30H84"/><path d="M90 30l-8 -4v8z" fill="#1d2733"/>') + TX(57, 22, '1:200', 10), 'Arrow points downhill with the ratio.'],
    ];
    return card('What an isometric is', ul([
      'A pictorial drawing of <b>one line</b> (or part of one) from end to end, drawn as a single line along three axes: vertical stays vertical, the two horizontal plant directions are drawn 30° either side of horizontal.',
      '<b>Not to scale.</b> Lengths come from the written dimensions only, never by measuring the sheet.',
      'It carries everything to build the line: fittings, flanges, valves, welds, supports, dimensions, elevations and a bill of materials (BOM).',
      'The P&amp;ID says what is connected; the iso says exactly what the line is made of and how long each piece is. A part on the P&amp;ID that is missing from the iso is a mistake in the iso.',
    ]) + src('PTISO')) +
      card('Reading one: an example', isoSvg() + note('Example only: pump P-101 nozzle, 1500 north with the flow arrow, rise to EL +3.500 through a gate valve (item 3 in the BOM), then 2000 east with a field weld (FW), continuing on sheet 2. Dots are shop welds.') + ol([
        'Check the line number, sheet and revision against the drawing register or P&amp;ID.',
        'Find the <b>north arrow</b> and say the directions: it marks plant north (not true north). With north up-right, east is down-right.',
        'Find both ends: equipment nozzle, branch, continuation to another sheet, vent or drain.',
        'Walk the line in the flow direction, one leg at a time: direction from the axis, length from the dimension, level from the nearest elevation.',
        'Name each part from its item number in the BOM, not from the symbol alone.',
        'Mark the joints: shop welds, field welds and flanges. Field joints are where the spools start and finish.',
        'Find the supports and read their tags; the symbol alone rarely says rest, guide, stop or spring.',
        'Read the notes: slopes, valve orientation, items removed for testing.',
        'Add up the legs in each direction and check they close against the end coordinates and elevations.',
      ]) + src('PTISO', 'PRISO')) +
      card('Iso symbols and marks', '<div class="symgrid">' + isym.map((x) => miniFig(x[0], x[1], x[2])).join('') + '</div>' +
        table(['Mark', 'Meaning'], [['CL EL', 'Centreline elevation'], ['BOP', 'Bottom of pipe (elevation)'], ['TOS', 'Top of steel (support level)'], ['BW / SW / THD', 'Butt weld / socket weld / threaded'], ['WN / SO / RF', 'Weld neck / slip-on / raised face (flanges)'], ['LR / SR', 'Long / short radius elbow'], ['FOB / FOT', 'Flat on bottom / top (eccentric reducer)'], ['FW / FFW', 'Field weld / field-fit weld (left long to cut on site)'], ['CONT.', 'Continued on another sheet or line'], ['TYP', 'Typical: applies to every similar item']], true) +
        warn('⚠ Weld marks, valve and support symbols differ between companies and contractors. The legend on the first sheet of the set wins.') + src('PTISO', 'PRISO')) +
      card('Slopes, offsets, spools and the BOM', ul([
        '<b>Slopes:</b> shown by different elevations at each end of a leg, or a slope note with an arrow pointing downhill and a ratio such as 1:200.',
        '<b>Offsets:</b> a leg off the three axes is drawn with a hatched triangle showing the two sides it is built from. A <b>rolling offset</b> moves in two directions at once and is drawn inside a box so all three sides can be dimensioned.',
        '<b>Spools:</b> shop-made pieces between field joints, each with a spool number. Every weld has a number used for inspection and test records.',
        '<b>BOM:</b> each item number on the sheet matches a line in the bill of materials with size, description and quantity, often split into shop and field material.',
      ]) + src('PTISO', 'PRISO')) +
      card('Cut length from an iso', '<div data-calc="cut">' + inp('cu_dim', 'Iso dimension', 'mm, centre to centre or to face') +
        '<div class="row2">' + inp('cu_a', 'Take-out end A', 'mm') + inp('cu_b', 'Take-out end B', 'mm') + '</div>' +
        '<div class="row2">' + inp('cu_gap', 'Root gap', 'mm per butt weld') + inp('cu_w', 'Butt welds', 'number') + '</div>' +
        '<div id="dr-cutres" class="res">' + cutRes() + '</div></div>' +
        ul(['Rule: cut = iso dimension − take-out at each end − root gap × number of butt welds.', 'A take-out is what the fitting adds, e.g. a 90° long-radius elbow’s centre-to-end (1.5 × NPS in inches for ASME B16.9; 228.6 mm for 6 in).', 'Leave extra on field-fit (FFW) pieces, often about 100 mm; socket welds need the 1.6 mm gap at the bottom of the socket instead of a root gap.', 'Your welding procedure sets the root gap; 1.6 to 3 mm is common.']) +
        note('Default numbers are the worked example: 6 in pipe, 2000 mm between two 90° LR elbows, 3 mm gaps → 1536.8 mm. ⚠ For metric (EN) fittings, use the maker’s take-out.') + src('PRCUT'));
  }

  // ======================= ELECTRICAL =======================
  function elecSyms() {
    const lead = '<path d="M4 40H44M76 40H116"/>';
    const no = lead + '<path d="M44 40L74 26"/>';
    const nc = lead + '<path d="M76 40V30"/><path d="M44 40L80 28"/>';
    const pb = (x) => '<path d="M' + x + ' 33V16" stroke-dasharray="3 2"/><path d="M' + (x - 7) + ' 18V14H' + (x + 7) + 'V18"/>';
    return [
      ['Normally open (make) contact', G(no), 'Closes when the coil or button operates. IEC 60617 S00227.'],
      ['Normally closed (break) contact', G(nc), 'Opens when operated. S00229.'],
      ['Coil (contactor / relay)', G('<path d="M4 40H48M72 40H116"/><rect x="48" y="28" width="24" height="24"/>') + TX(34, 32, 'A1', 9) + TX(86, 32, 'A2', 9), 'Coil terminals are A1 and A2. S00305.'],
      ['Thermal overload', G('<path d="M4 40H40M80 40H116"/><rect x="40" y="26" width="40" height="28"/><path d="M47 46H54V34H66V46H73"/>'), '⚠ Simplified. Its NC contact 95-96 drops out the contactor.'],
      ['Fuse', G('<path d="M4 40H116"/><rect x="44" y="32" width="32" height="16"/>'), 'S00362.'],
      ['Circuit breaker (MCB)', G(no + '<path d="M72 36L80 44M80 36L72 44"/>'), 'Cross on the fixed contact. S00287.'],
      ['Isolator (disconnector)', G(no + '<path d="M76 33V47"/>'), 'Bar on the fixed contact: a lockable off switch, not for starting and stopping.'],
      ['Push button, NO (start)', G(no + pb(59)), 'Dashed link to the button head.'],
      ['Push button, NC (stop)', G(nc + pb(62)), 'Opens when pressed.'],
      ['Indicator lamp', G('<path d="M4 40H48M72 40H116"/><circle cx="60" cy="40" r="12"/><path d="M51.5 31.5L68.5 48.5M68.5 31.5L51.5 48.5"/>'), 'S00965.'],
      ['Motor, three-phase', G('<path d="M4 40H38"/><circle cx="60" cy="40" r="22"/>') + TX(60, 40, 'M', 12) + TX(60, 55, '3~', 10), 'Circle with M.'],
    ];
  }
  function dolSvg() {
    const w = G('<path d="M12 22V150M428 22V150"/>') +
      G('<path d="M12 70H40M70 70H95M127 70H160M192 70H225M259 70H330M360 70H428"/><rect x="40" y="64" width="30" height="12"/><path d="M40 70H70"/>' +
        '<path d="M95 70L131 58M127 70V60"/>' + '<path d="M160 70L196 58M192 70V60"/>' + '<path d="M225 70L255 58"/>' +
        '<path d="M215 70V125H230M264 125H275V70"/><path d="M230 125L260 113"/><rect x="330" y="58" width="30" height="24"/>', 1.6) +
      G('<path d="M178 64V48M240 64V48" stroke-dasharray="3 2"/><path d="M171 52V48H185V52M233 52V48H247V52"/>', 1.4) + DOT(215, 70, 3) + DOT(275, 70, 3) +
      TX(12, 15, 'L', 11) + TX(428, 15, 'N', 11) + TX(55, 38, 'F3', 10) + TX(113, 38, 'F2 95-96', 10) + TX(180, 38, 'S1 stop', 10) + TX(242, 38, 'S2 start', 10) +
      TX(345, 50, 'K1', 10) + TX(322, 95, 'A1', 9) + TX(368, 95, 'A2', 9) + TX(247, 145, 'K1 13-14', 10);
    return svg('0 0 440 170', w, 'DOL control circuit with hold-in contact', 'wide');
  }
  function sdSvg() {
    const bx = (x, y, w, h, t) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="#fff"/>' + '</g>' + TX(x + w / 2, y + h / 2 + 4, t, 11) + '<g stroke="#1d2733" stroke-width="1.6" fill="none">';
    const inner = '<g stroke="#1d2733" stroke-width="1.6" fill="none">' +
      '<path d="M90 38H120M210 38H240M285 56V95M165 56V95M210 113H225V160H240M210 178H225V160"/>' +
      bx(10, 20, 80, 36, 'L1 L2 L3') + bx(120, 20, 90, 36, 'K1 main') + bx(240, 20, 90, 36, 'Overload') + bx(120, 95, 90, 36, 'K2 delta') + bx(120, 160, 90, 36, 'K3 star') +
      '<rect x="240" y="95" width="90" height="90" rx="4" fill="#fff"/></g>' + TX(285, 115, 'Motor', 11, 'middle', 700) + TX(285, 140, 'U1 V1 W1', 10) + TX(285, 165, 'W2 U2 V2', 10) + DOT(225, 160, 3);
    return svg('0 0 340 220', inner, 'Star-delta starter block diagram', 'wide');
  }
  function mccSvg() {
    const cell = (x, y, w, h, t, fs) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' + '</g>' + TX(x + w / 2, y + h / 2 + 4, t, fs || 10) + '<g stroke="#1d2733" stroke-width="1.4" fill="#fff">';
    let inner = '<g stroke="#1d2733" stroke-width="1.4" fill="#fff">' + cell(10, 10, 320, 26, 'Horizontal busbars') + '<rect x="10" y="36" width="80" height="164"/></g>' + TX(50, 112, 'Incomer', 11) + TX(50, 128, '(main isolator)', 9, 'middle', 500) + '<g stroke="#1d2733" stroke-width="1.4" fill="#fff">';
    const cols = [['P1 DOL', 'P2 DOL', 'Mixer DOL', 'Spare'], ['Blower 1 VSD', 'Blower 2 VSD', 'RAS pump VSD', 'Spare'], ['Penstock 1', 'Penstock 2', 'Lighting', 'Spare']];
    cols.forEach((c, i) => c.forEach((t, j) => { inner += cell(90 + i * 80, 36 + j * 41, 80, 41, t); }));
    return svg('0 0 340 210', inner + '</g>', 'Example MCC front layout', 'wide');
  }
  function electrical() {
    return '<div class="warnbox red"><b>Safety first.</b> Fitters must not work on electrical equipment unless they are competent and authorised to do so under the site’s electrical safety rules. Pressing stop is not isolation: isolate and lock off, prove dead at the point of work, and remember control circuits can be fed from a separate supply. Use these pages to read drawings and talk to the electricians, not to work live. (HSE: Electricity at Work Regulations 1989.)</div>' +
      card('Schematic symbols (IEC 60617 style)', '<div class="symgrid">' + elecSyms().map((x) => miniFig(x[0], x[1], x[2])).join('') + '</div>' +
        note('Our own simplified sketches in the IEC 60617 style used on UK drawings. Older drawings and US (ANSI) drawings look different: always check the legend.') + src('DKIEC', 'OHM')) +
      card('Device letters and terminal numbers', table(['Letter', 'Used for', 'Examples'], [['K', 'Processing signals', 'Relays, contactor coils, timers'], ['Q', 'Switching power', 'Contactors, breakers, power switches'], ['F', 'Protection', 'Fuses, overload relays'], ['S', 'Manual signal', 'Push buttons, selector switches'], ['M', 'Mechanical energy', 'Motors'], ['P', 'Presenting information', 'Lamps, meters'], ['X', 'Connecting', 'Terminals, plugs and sockets']], true) +
        ul(['Main poles 1-2, 3-4, 5-6 (also L1-T1, L2-T2, L3-T3).', 'Coil A1-A2.', 'Auxiliary contacts: NO end in 3-4 (13-14, 43-44), NC end in 1-2 (21-22, 31-32).', 'Overload: NC 95-96, NO 97-98.']) +
        note('⚠ Letter codes are IEC 81346-2; older drawings use IEC 60750 / DIN 40719 letters (e.g. H for lamps). The same device keeps its letter on every sheet: K1’s coil and all its contacts are “K1”.') + src('DKIEC', 'OHM')) +
      card('DOL starter: reading the control circuit', dolSvg() + ol([
        'Press start (S2). Current flows through the control fuse F3, the overload contact 95-96 and the stop button to the coil K1, and K1 pulls in.',
        'K1’s auxiliary 13-14 is wired across the start button. It closes with K1, so the coil stays in when you let go: the hold-in (latch).',
        'Press stop (S1, normally closed): the circuit breaks, K1 drops out and 13-14 opens, so it stays off.',
        'Overload trips: 95-96 opens and has the same effect as stop.',
        'Power cut: the coil drops out and the motor will not restart by itself when power returns (no-volt protection).',
      ]) + ul(['DOL gives full starting torque but draws about 5 to 8 times full-load current (FLC) for a few seconds.', 'Set the overload to the nameplate FLC for the voltage and connection in use. Class 10 suits normal motors; Class 20 or 30 allow longer starts.']) +
        note('⚠ Device names on this drawing (F2, F3, S1, S2) are examples; each panel drawing numbers its own.') + src('OHM', 'GGC')) +
      card('Star-delta starter', sdSvg() + ol([
        'Start: K1 (main) and K3 (star) close. K3 joins W2, U2 and V2 into a star point, so each winding gets 230 V on a 400 V supply.',
        'A timer runs for a few seconds while the motor gets up to speed.',
        'Changeover: K3 opens, then K2 (delta) closes, connecting each winding across two lines at 400 V.',
      ]) + ul(['Starting current and torque are both about a third of DOL, so it suits centrifugal pumps, fans and machines that start unloaded.', 'K2 and K3 are interlocked (each has an NC contact of the other in its coil circuit, often a mechanical interlock too): both in together is a short circuit.', 'Overload after K1 in the winding lines is set to 0.58 × FLC (FLC ÷ √3). If it is in the incoming supply, it is set to full FLC: check the drawing.', 'The motor needs six winding ends brought out and must be rated to run in delta on the supply (e.g. 400 V Δ / 690 V Y).']) + src('OHM', 'GGC')) +
      card('Soft starters and VSDs (inverters)', ul([
        '<b>Soft starter:</b> ramps the voltage up (and often down) to limit starting current. Good on pumps to reduce water hammer. No speed control.',
        '<b>VSD / inverter:</b> changes frequency and voltage, so it can start with little more than FLC and run at any speed. Saves energy on pumps and blowers.',
        'VSDs bring earth leakage (may need a Type B RCD), screened motor cables and EMC requirements.',
      ]) + src('OHM', 'GGC')) +
      card('MCC (motor control centre)', mccSvg() + ul([
        'An MCC is an assembly of enclosed compartments fed from a common busbar; each compartment holds one motor starter (DOL, star-delta, soft start or VSD) with its protection and controls.',
        'It gives one central place to isolate, start and protect the motors spread around a plant.',
        'Find the drive on the schematic by its MCC section and drawer reference, then the field device by its tag.',
      ]) + warn('⚠ The layout above is an illustration only: real MCCs differ in form, drawer sizes and labelling. Isolation is by the site’s electrical rules and permits.') + src('RSE', 'GGC')) +
      card('Reading a control circuit: a method', ol([
        'Find the supply: control transformer or fuse, live rail and neutral or 0 V rail.',
        'Follow one rung at a time from the live rail to the coil: every contact in series must be closed for the coil to energise.',
        'Contacts are drawn in the de-energised (shelf) state. NO = open until operated; NC = closed until operated.',
        'For each contact, find its coil by the shared name (K1 contact → K1 coil) and the cross-reference numbers.',
        'Look for latches (an NO contact of the coil across the start button), interlocks (an NC contact of another device) and trips (overload, E-stop).',
        'Check push button colours: E-stop red on yellow; start white (grey, black or green allowed); stop black (red allowed if not near an E-stop).',
      ]) + note('⚠ Steps 1–5 are general practice written in our own words, based on how the DOL and star-delta circuits in the source work.') + src('OHM'));
  }

  // ======================= GLOSSARY =======================
  function glList() {
    const list = L.searchGlossary(val('glq'));
    if (!list.length) return '<p class="note">Nothing found for “' + esc(val('glq')) + '”.</p>';
    return '<p class="muted">' + list.length + ' term' + (list.length === 1 ? '' : 's') + '</p>' + list.map((g) => '<div class="gl"><b>' + esc(g[0]) + '</b> — ' + esc(g[1]) + (g[2] ? '<div class="gn">' + esc(g[2]) + '</div>' : '') + (g[4] ? '<div class="gn" style="color:var(--flag)">' + esc(g[4]) + '</div>' : '') + '<div class="src">Source: ' + g[3].map((id) => '<a href="#src-' + id + '" data-src="' + id + '">' + esc(srcName(id)) + '</a>').join('; ') + '</div></div>').join('');
  }
  function glossary() {
    return card('Abbreviations', '<div class="field"><label for="dr-glq">Search</label><input type="text" inputmode="search" autocomplete="off" id="dr-glq" data-k="glq" placeholder="e.g. RAS, VSD, CSO" value="' + esc(val('glq')) + '"></div><div id="dr-gllist">' + glList() + '</div>' +
      note('UK water and wastewater terms, plus drawing and panel abbreviations. ⚠ Some letters mean different things on different drawings (CSO, PRV, FW): check the legend.'));
  }

  // ======================= QUIZ =======================
  let Q = null;
  const qs = () => { S.quiz = S.quiz || { right: 0, total: 0, streak: 0, best: 0 }; return S.quiz; };
  function newQ() { const m = val('qmode'); const kind = m === 'mix' ? (Math.random() < 0.5 ? 'sym' : 'tag') : m; Q = L.makeQuestion(kind); Q.done = false; }
  function quizBody() {
    if (!Q) newQ();
    const s = qs();
    let h = '<div class="score"><span class="pill">Score ' + s.right + ' / ' + s.total + '</span><span class="pill">Streak ' + s.streak + '</span><span class="pill">Best ' + s.best + '</span></div>';
    h += '<p style="margin-top:10px"><b>' + esc(Q.prompt) + '</b></p>';
    if (Q.kind === 'sym') { const sy = D.SYMBOLS.find((x) => x.id === Q.id); h += symSvg(sy, 'qsym'); } else h += '<div class="qtag">' + esc(Q.tag) + '</div>';
    h += '<div class="qopts">' + Q.options.map((o, i) => { let c = ''; if (Q.done) { if (o === Q.answer) c = ' class="right"'; else if (o === Q.pick) c = ' class="wrong"'; } return '<button type="button" data-ans="' + i + '"' + c + (Q.done ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
    if (Q.done) {
      h += '<p>' + (Q.pick === Q.answer ? '✓ Correct.' : '✗ It is: <b>' + esc(Q.answer) + '</b>.') + '</p>';
      if (Q.kind === 'sym') { const sy = D.SYMBOLS.find((x) => x.id === Q.id); h += '<p class="note">' + esc(sy.note) + (sy.flag ? ' ' + esc(sy.flag) : '') + '</p>'; }
      h += '<button type="button" class="btn" data-next="1">Next question</button>';
    }
    return h;
  }
  function quiz() {
    const modes = [['mix', 'Mixed'], ['sym', 'Symbols'], ['tag', 'Tags']];
    return card('Quiz', '<div class="chips">' + modes.map((m) => '<button type="button" data-qmode="' + m[0] + '"' + (val('qmode') === m[0] ? ' class="on"' : '') + '>' + m[1] + '</button>').join('') + '</div><div id="dr-quiz">' + quizBody() + '</div>' +
      '<button type="button" class="btn" data-qreset="1">Reset score</button>' + note('Symbol questions use the catalogue drawings; tag questions use the ISA letter decoder. Score is kept on this phone only.'));
  }

  // ======================= SOURCES =======================
  function sources() {
    return card('Sources', '<p class="note">Content is written in our own words from these pages; symbol drawings are our own. ⚠ marks company variants, partial or unconfirmed items.</p><ol class="srcs">' + D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>[' + s.id + ']</b> ' + esc(s.t) + '<br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>').join('') + '</ol>') +
      card('Known gaps', ul([
        'ISA-5.1, ISO 10628-2, BS 8888, ISO 128, ISO 1101, ISO 1302 and IEC 60617 are paywalled: content comes from published summaries and the symbols are our own drawings from descriptions.',
        'No public UK water-company or WRc P&ID legend could be found. Penstock, screen, submersible pump and aerator symbols vary by company; one Australian water utility legend is cited as an example.',
        'Tag decoding follows the ISA letter table. Company tag schemes (prefixes, suffixes, analyser codes such as DO, pH) can differ.',
        'Electrical symbols are simplified IEC-style sketches; the overload and MCC drawings are illustrations.',
        'GD&T list is ASME-based; ISO 1101 differs in places. Only linear ISO 2768 tolerances are shown.',
        'Isometric weld, support and valve marks are conventions, not a standard.',
      ]));
  }

  // ======================= SHELL =======================
  const TABS = [['symbols', 'Symbols', symbols], ['tags', 'Tags', tags], ['drawings', 'Drawings', drawings], ['tolerances', 'Tolerances', tolerances], ['isos', 'Isos', isos],
    ['electrical', 'Electrical', electrical], ['glossary', 'Glossary', glossary], ['quiz', 'Quiz', quiz], ['sources', 'Sources', sources]];
  function current() { return TABS.find((x) => x[0] === S.tab) || TABS[0]; }
  function renderNav() { const c = current(); $('dr-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join(''); }
  function render() { renderNav(); $('dr-main').innerHTML = current()[2](); }
  function update(k) {
    if (k === 'symq' && $('dr-symgrid')) $('dr-symgrid').innerHTML = symGrid();
    if (k === 'tag' && $('dr-tagres')) $('dr-tagres').innerHTML = tagResult();
    if (k === 'glq' && $('dr-gllist')) $('dr-gllist').innerHTML = glList();
    if (/^cu_/.test(k) && $('dr-cutres')) $('dr-cutres').innerHTML = cutRes();
  }
  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('#dr-nav button');
      if (t) { e.preventDefault(); S.tab = t.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
      const c = e.target.closest('[data-cat]');
      if (c) { S.symcat = c.dataset.cat; save(); document.querySelectorAll('#dr-cats button').forEach((b) => b.classList.toggle('on', b.dataset.cat === S.symcat)); $('dr-symgrid').innerHTML = symGrid(); return; }
      const tg = e.target.closest('[data-tag]');
      if (tg) { S.tag = tg.dataset.tag; save(); $('dr-tag').value = S.tag; update('tag'); return; }
      const qm = e.target.closest('[data-qmode]');
      if (qm) { S.qmode = qm.dataset.qmode; save(); newQ(); render(); return; }
      const an = e.target.closest('[data-ans]');
      if (an && Q && !Q.done) { Q.done = true; Q.pick = Q.options[+an.dataset.ans]; const s = qs(); s.total++; if (Q.pick === Q.answer) { s.right++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; save(); $('dr-quiz').innerHTML = quizBody(); return; }
      if (e.target.closest('[data-next]')) { newQ(); $('dr-quiz').innerHTML = quizBody(); return; }
      if (e.target.closest('[data-qreset]')) { S.quiz = { right: 0, total: 0, streak: 0, best: 0 }; save(); $('dr-quiz').innerHTML = quizBody(); return; }
      const sl = e.target.closest('[data-src]');
      if (sl) { e.preventDefault(); S.tab = 'sources'; save(); render(); const el = $('src-' + sl.dataset.src); if (el) el.scrollIntoView({ block: 'center' }); return; }
    });
    document.addEventListener('input', (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; S[k] = e.target.value; save(); update(k); });
    render();
  }
  window.DrUI = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
