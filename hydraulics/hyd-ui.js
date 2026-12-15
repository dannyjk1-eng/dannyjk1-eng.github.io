/* hyd-ui.js — screens for Hydraulics & Pneumatics (global HydUI). Storage key: hydPneu.state */
(function () {
  const D = window.HYD_DATA, L = window.HydLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('hydPneu.state', {}) || {};
  const save = () => store.set('hydPneu.state', S);
  const DEF = {
    cf_b: '80', cf_r: '45', cf_p: '160', cf_pu: 'bar',
    cs_b: '80', cs_r: '45', cs_q: '20', cs_s: '500',
    pf_cc: '28', pf_n: '1450', pf_e: '95',
    hp_p: '160', hp_pu: 'bar', hp_q: '40', hp_e: '85',
    hb_q: '40', hb_src: 'hose',
    mt_cc: '100', mt_p: '150', mt_pu: 'bar', mt_q: '60', mt_ev: '95', mt_em: '90',
    ac_p1: '100', ac_p2: '180', ac_pu: 'bar', ac_dv: '2', ac_n: '1', ac_p0: '',
    ap_b: '63', ap_r: '20', ap_s: '200', ap_p: '6', ap_pu: 'bar', ap_c: '10', ap_n: '1', ap_da: '1',
    cz_d: '1500', cz_u: '100', cz_l: '10', cz_r: '15',
    rv_q: '100', rv_p1: '1', rv_t1: '30', rv_t0: '40', rv_f: '30', rv_dp: '0.5',
    pd_q: '100', pd_l: '100', pd_d: '40', pd_p: '7', pd_pu: 'bar', pd_t: '0.1',
    lk_d: '3', lk_p: '7', lk_pu: 'bar', lk_h: '8760', lk_c: '0.25', lk_n: '1',
    fi_form: 'any', fi_g: 'male', fi_od: '', fi_p: '', fi_pu: 'tpi', fi_seal: 'any',
    hs_t: '2SN',
  };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const n = (k) => L.num(val(k));
  const bad = (...xs) => xs.some((x) => !Number.isFinite(x));

  // ---------- builders ----------
  const lh = (k, label, hint) => '<div class="lh"><label for="hp-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="decimal" autocomplete="off" id="hp-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const optList = (k, opts) => opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k)) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const sel = (k, label, opts) => '<div class="field">' + lh(k, label) + '<select id="hp-' + k + '" data-k="' + k + '">' + optList(k, opts) + '</select></div>';
  const PU = [['bar', 'bar'], ['psi', 'psi'], ['MPa', 'MPa']];
  // pressure input with inline unit select
  const pin = (k, ku, label, hint) => '<div class="field">' + lh(k, label, hint) + '<div class="pin"><input type="text" inputmode="decimal" autocomplete="off" id="hp-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"><select aria-label="Pressure unit" data-k="' + ku + '">' + optList(ku, PU) + '</select></div></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const steps = (arr) => '<details class="ref"><summary>Working</summary><div class="body"><ol class="steps">' + arr.map((s) => '<li>' + s + '</li>').join('') + '</ol></div></details>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0] + (s.t.split(' — ')[1] ? ' — ' + s.t.split(' — ')[1].split('(')[0].trim() : '')) + '</a>' : id; }).join('; ') + '</div>';
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const table = (head, rows, cls) => '<div class="scroll"><table class="data ' + (cls || '') + '"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' class="l"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const wtable = (head, rows) => '<div class="scroll"><table class="data how"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const det = (title, body, open) => '<details class="ref"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="body">' + body + '</div></details>';
  const pu = (k) => val(k);
  const pBar = (k, ku) => L.toBar(n(k), pu(ku));
  const showP = (bar) => fmt(bar, 1) + ' bar · ' + fmt(bar * D.PSI_PER_BAR, 0) + ' psi · ' + fmt(bar / 10, 2) + ' MPa';

  // ---------- SVG helpers ----------
  const svg = (w, h, label, body, cls) => '<svg class="' + (cls || 'dia') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  const tx = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || '#1d2733') + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle">' + s + '</text>'; };
  const B = '#0b5cad', K = '#1d2733', AMB = '#e08a00', OIL = '#cfe2f7';
  const ln = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linecap="round"/>';
  const rc = (x, y, w, h, st) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const ci = (x, y, r, st) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"/>';
  const pg = (pts, st) => '<polygon points="' + pts + '" fill="' + ((st && st.f) || K) + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 1.5) + '" stroke-linejoin="round"/>';
  const pa = (d, st) => '<path d="' + d + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>';

  function pascalSVG() {
    let b = '';
    b += rc(30, 70, 70, 90, { f: OIL }) + rc(200, 50, 130, 110, { f: OIL });
    b += rc(100, 135, 100, 25, { f: OIL, c: OIL, w: 0 }) + ln(100, 135, 200, 135) + ln(100, 160, 200, 160);
    b += ln(100, 70, 100, 135, { c: OIL, w: 3 }) + ln(200, 50, 200, 135, { c: OIL, w: 3 }) + ln(100, 70, 100, 135) + ln(200, 50, 200, 135);
    b += rc(30, 62, 70, 12, { f: '#8796a8' }) + rc(200, 42, 130, 12, { f: '#8796a8' });
    b += ln(65, 20, 65, 56, { c: AMB, w: 3 }) + pg('58,48 72,48 65,58', { f: AMB, c: AMB });
    b += ln(265, 38, 265, 10, { c: B, w: 3 }) + pg('258,16 272,16 265,6', { f: B, c: B });
    b += tx(65, 12, 'F1 (small)', { size: 12 }) + tx(252, 20, 'F2 = F1 × A2/A1', { size: 12, anchor: 'end' });
    b += tx(65, 115, 'A1', { size: 14 }) + tx(265, 105, 'A2', { size: 14 });
    b += tx(180, 186, 'Same pressure p everywhere in the oil', { size: 12, w: 500, fill: '#33404e' });
    return svg(360, 200, 'Pascal’s law: a small force on a small piston makes a large force on a large piston', b);
  }
  function circuitSVG(open) {
    let b = '';
    // tank
    b += pa('M20 95 L20 120 L80 120 L80 95') + tx(50, 135, 'Tank', { size: 11 });
    b += ci(50, 60, 16) + pg('50,46 43,58 57,58') + tx(50, 26, 'Pump', { size: 11 });
    b += ln(50, 76, 50, 110);
    b += rc(130, 40, 60, 40, { f: '#eef4fb' }) + (open ? tx(160, 60, 'Valve', { size: 11 }) : tx(160, 53, 'Pump/', { size: 11 }) + tx(160, 67, 'valve', { size: 11 }));
    b += ln(66, 60, 130, 60);
    b += rc(240, 40, 100, 40, { f: '#eef4fb' }) + tx(290, 60, open ? 'Actuator' : 'Motor', { size: 11 });
    b += ln(190, 52, 240, 52) + ln(190, 68, 240, 68);
    if (open) { b += pa('M160 80 L160 110 L80 110', { c: B }) + tx(205, 102, 'Return to tank', { size: 11, fill: B, anchor: 'start' }); }
    else { b += pa('M340 60 L352 60 L352 100 L120 100 L120 70 L130 70', { c: B }) + tx(236, 116, 'Return goes back to pump inlet', { size: 11, fill: B }); }
    return svg(360, 145, open ? 'Open circuit: return oil goes back to the tank' : 'Closed circuit: return oil goes straight back to the pump', b);
  }
  // simplified ISO 1219-style symbols, each 120×80
  const SYM = {
    pump: () => ci(60, 40, 22) + pg('60,18 52,32 68,32') + ln(60, 62, 60, 76) + ln(60, 4, 60, 18),
    motor: () => ci(60, 40, 22) + pg('60,32 52,18 68,18') + ln(60, 62, 60, 76) + ln(60, 4, 60, 18),
    comp: () => ci(60, 40, 22) + pg('60,18 52,32 68,32', { f: '#fff' }) + ln(60, 62, 60, 76) + ln(60, 4, 60, 18),
    cyl2: () => rc(14, 26, 74, 28) + ln(44, 26, 44, 54, { w: 4 }) + ln(44, 40, 112, 40, { w: 4 }) + ln(24, 54, 24, 70) + ln(78, 54, 78, 70),
    cyl1: () => rc(14, 26, 74, 28) + ln(34, 26, 34, 54, { w: 4 }) + ln(34, 40, 112, 40, { w: 4 }) + pa('M38 30 l6 20 l6 -20 l6 20 l6 -20 l6 20 l6 -20 l6 20') + ln(22, 54, 22, 70),
    dcv: () => rc(6, 22, 36, 34) + rc(42, 22, 36, 34) + rc(78, 22, 36, 34) + ln(14, 56, 34, 22) + pg('34,22 26,26 32,30') + ln(34, 56, 14, 22) + pg('14,22 16,30 22,26') + ln(86, 56, 86, 22) + pg('86,22 82,30 90,30') + ln(106, 56, 106, 22) + pg('106,56 102,48 110,48') + ln(54, 56, 54, 48) + ln(50, 48, 58, 48) + ln(66, 56, 66, 48) + ln(62, 48, 70, 48) + ln(54, 22, 54, 30) + ln(50, 30, 58, 30) + ln(66, 22, 66, 30) + ln(62, 30, 70, 30) + ln(54, 56, 54, 72) + ln(66, 56, 66, 72),
    relief: () => rc(38, 18, 44, 44) + ln(54, 62, 54, 76) + ln(66, 62, 66, 76) + ln(54, 52, 66, 26) + pg('66,26 58,30 64,36') + pa('M82 40 l6 -6 l6 12 l6 -12 l6 12 l6 -6') + pa('M54 70 L28 70 L28 30 L38 30', { dash: '4 3' }),
    check: () => ln(60, 4, 60, 22) + ln(60, 58, 60, 76) + ci(60, 46, 10) + pa('M44 28 L60 52 L76 28'),
    flow: () => ln(60, 4, 60, 76) + pa('M44 24 Q60 40 44 56') + pa('M76 24 Q60 40 76 56') + ln(34, 62, 86, 18) + pg('86,18 76,20 82,28'),
    filter: () => pg('60,10 90,40 60,70 30,40', { f: 'none', c: K, w: 2 }) + ln(38, 40, 82, 40, { dash: '5 3' }) + ln(60, 0, 60, 10) + ln(60, 70, 60, 80),
    accum: () => pa('M44 22 Q44 10 60 10 Q76 10 76 22 L76 58 Q76 70 60 70 Q44 70 44 58 Z') + ln(44, 38, 76, 38) + ln(60, 70, 60, 80),
    tank: () => pa('M30 34 L30 66 L90 66 L90 34') + ln(60, 6, 60, 60),
    gauge: () => ci(60, 40, 22) + ln(46, 54, 74, 26) + pg('74,26 64,30 70,36') + ln(60, 62, 60, 78),
  };
  const symTile = (k, label) => '<figure class="sym">' + svg(120, 80, label, SYM[k](), 'symsvg') + '<figcaption>' + label + '</figcaption></figure>';
  // fitting end sketches 220×90 (side view of a male end; female shown where noted)
  function fitSVG(kind) {
    let b = '';
    const hex = rc(10, 20, 44, 50, { f: '#d5dde6' }) + ln(10, 36, 54, 36, { c: '#8796a8', w: 1 }) + ln(10, 54, 54, 54, { c: '#8796a8', w: 1 });
    const thr = (x0, x1, top, bot, taper) => { let p = ''; for (let x = x0; x < x1; x += 7) { const k = taper ? (x - x0) / (x1 - x0) * taper : 0; p += ln(x, top + k, x + 3.5, top + k - 5) + ln(x, bot - k, x + 3.5, bot - k + 5); } return rc(x0, top, x1 - x0, bot - top, { f: '#eef2f6', c: '#8796a8', w: 1 }) + p; };
    if (kind === 'cone60' || kind === 'cone24') {
      b += hex + thr(54, 150, 30, 60) + rc(150, 30, 20, 30, { f: '#eef2f6', c: '#8796a8', w: 1 });
      b += pa(kind === 'cone60' ? 'M170 30 L150 40 L150 50 L170 60' : 'M170 30 L140 40 L140 50 L170 60', { c: B, w: 3 });
      b += tx(236, 14, kind === 'cone60' ? '60° seat' : '24° seat', { size: 12, fill: B, anchor: 'end' }) + tx(236, 46, 'cut inwards', { size: 11, w: 500, fill: B, anchor: 'end' });
    } else if (kind === 'cone37') {
      b += hex + thr(54, 140, 30, 60) + pa('M140 32 L176 40 L176 50 L140 58', { c: B, w: 3, f: '#d8e7f8' });
      b += tx(236, 14, '37° nose', { size: 12, fill: B, anchor: 'end' }) + tx(236, 46, 'sticks out', { size: 11, w: 500, fill: B, anchor: 'end' });
    } else if (kind === 'faceO') {
      b += hex + thr(54, 150, 30, 60) + rc(150, 28, 10, 34, { f: '#eef2f6', c: '#8796a8', w: 1 }) + ln(160, 28, 160, 62, { c: B, w: 3 }) + ci(160, 37, 3.5, { f: AMB, c: AMB, w: 1 }) + ci(160, 53, 3.5, { f: AMB, c: AMB, w: 1 });
      b += tx(194, 22, 'Flat face', { size: 12, fill: B }) + tx(194, 38, '+ O-ring', { size: 11, w: 500, fill: AMB });
    } else if (kind === 'thread') {
      b += hex + thr(54, 170, 28, 62, 7);
      b += tx(194, 76, 'Tapered', { size: 12, fill: B });
    } else if (kind === 'bonded') {
      b += hex + rc(54, 22, 6, 46, { f: AMB, c: AMB, w: 1 }) + thr(60, 160, 30, 60);
      b += tx(57, 84, 'Bonded washer', { size: 11, fill: AMB, anchor: 'start' });
    } else if (kind === 'oring_stud') {
      b += hex + rc(54, 28, 10, 34, { f: '#eef2f6', c: '#8796a8', w: 1 }) + ci(59, 30, 4, { f: AMB, c: AMB, w: 1 }) + ci(59, 60, 4, { f: AMB, c: AMB, w: 1 }) + thr(64, 160, 30, 60);
      b += tx(60, 84, 'O-ring under hex', { size: 11, fill: AMB, anchor: 'start' });
    }
    return svg(240, 92, 'Fitting end sketch', b, 'fitsvg');
  }
  function cylSVG(rod) {
    let b = rc(30, 30, 190, 70, { f: OIL }) + rc(110, 30, 14, 70, { f: '#8796a8' }) + rc(124, 54, 150, 22, { f: '#c3ccd6' });
        b += tx(70, 65, 'A1', { size: 14 }) + tx(170, 44, 'A2 = A1 − rod', { size: 11 });
    b += ln(250, 54, 250, 76, { c: B, w: 1.5 }) + tx(258, 92, 'rod d', { size: 12, fill: B, anchor: 'start' });
    b += ln(16, 30, 16, 100, { c: B, w: 1.5 }) + tx(16, 20, 'bore D', { size: 12, fill: B, anchor: 'start' });
    b += tx(125, 128, rod ? 'Push = p × A1   ·   Pull = p × A2' : '', { size: 12, w: 500, fill: '#33404e' });
    return svg(320, 140, 'Cylinder with bore D, rod d, full area A1 and annulus A2', b);
  }

  // ======================= HYDRAULICS =======================
  function hPrinciples() {
    return card('Pascal’s law', '<p>Pressure put on a trapped fluid acts equally in every direction. So a small force on a small piston gives a large force on a large piston: <b>F = p × A</b>. You trade distance for force — the big piston moves less.</p>' + pascalSVG() +
      '<p class="note">Units: 1 bar on 1 mm² = 0.1 N. So 100 bar on a 50 mm bore (1 963 mm²) = 19.6 kN. Hydraulic oil is treated as almost incompressible, which is why it transmits force so stiffly.</p>') +
      card('Open and closed circuits', circuitSVG(true) + '<p><b>Open circuit</b> — the pump draws from the tank and oil returns to the tank through the valve. Most industrial power packs, cranes and presses.</p>' + circuitSVG(false) + '<p><b>Closed circuit</b> — oil from the motor goes straight back to the pump inlet (hydrostatic drives). A small charge pump tops up leakage and cools the loop.</p>') +
      card('How the parts work together', ul([
        '<b>Pump</b> makes <i>flow</i>, not pressure. Pressure only rises when the flow meets a load or restriction.',
        '<b>Relief valve</b> caps the maximum pressure and protects the pump and hoses.',
        '<b>Directional valve</b> sends the flow to one side of the actuator or the other, or holds it.',
        '<b>Flow control</b> sets actuator speed; <b>check valves</b> let flow pass one way only.',
        '<b>Actuators</b> (cylinders and motors) turn pressure × flow back into force × speed or torque × rpm.',
        '<b>Filter, tank and cooler</b> keep the oil clean, de-aerated and at a sensible temperature.',
      ])) +
      card('Common circuit symbols', '<p class="note">Simplified sketches in the style of ISO 1219-1 to help read a schematic. Line rules: solid = working line, dashed = pilot/drain, filled triangle = hydraulic, hollow triangle = pneumatic.</p><div class="symgrid">' +
        [['pump', 'Fixed pump'], ['motor', 'Fixed motor'], ['comp', 'Compressor (hollow = air)'], ['cyl2', 'Double-acting cylinder'], ['cyl1', 'Single-acting, spring return'], ['dcv', '4/3 valve, closed centre'], ['relief', 'Relief valve'], ['check', 'Check valve'], ['flow', 'Adjustable throttle'], ['filter', 'Filter'], ['accum', 'Accumulator (gas)'], ['tank', 'Tank'], ['gauge', 'Pressure gauge']].map((s) => symTile(s[0], s[1])).join('') + '</div>' + src('ISO1219'));
  }
  function hComponents() {
    const comp = (t, rows) => det(t, wtable(['', ''], rows));
    return card('Components — what they do and what to check', '<p class="note">Tap a heading to open it.</p>' +
      comp('Pumps — gear, vane, piston', [['Gear', 'Two meshing gears carry oil round the outside of the housing. Simple, tolerant of dirt, fixed displacement. Worn gear pumps lose flow when hot.'], ['Vane', 'Vanes in a slotted rotor sweep oil round an offset ring. Quieter; some are variable. Sensitive to cavitation and dirty oil.'], ['Piston (axial)', 'Pistons in a rotating barrel against a swash plate. High pressure, often variable with pressure or load-sensing control. Needs clean oil and a filled case — fill the case through the drain port before first start.'], ['Checks', 'Noise (cavitation/aeration), case-drain flow on piston pumps, hot spots, coupling alignment, rotation direction.']]) +
      comp('Valves', [['Directional (DCV)', 'Spool valves; number of ports/positions, e.g. 4/3. Centre type (closed, tandem, float) changes how the circuit behaves at rest.'], ['Relief', 'Opens to tank at the set pressure. A relief set too low gives slow, weak actuators and heat; set too high risks bursts.'], ['Check / pilot-operated check', 'One-way flow; pilot-operated checks hold a load until pilot pressure opens them.'], ['Flow control', 'Throttle or pressure-compensated valve that sets speed. Meter-in or meter-out.'], ['Counterbalance', 'Holds a load and stops it running away when lowering. Never crack its fittings with a load hanging — the trapped pressure is real.']]) +
      comp('Cylinders and motors', [['Cylinders', 'Single or double acting. Push uses the full bore; pull uses the annulus (bore minus rod), so pull is weaker and faster.'], ['Seal leaks', 'Rod seal leaks show outside. Piston seal bypass shows as drift or slow creep under load.'], ['Motors', 'Gear, vane, piston, orbital (gerotor). Torque comes from displacement × pressure; speed from flow ÷ displacement.']]) +
      comp('Accumulators (precharge)', [['What', 'A gas (nitrogen) spring that stores oil under pressure: bladder, piston or diaphragm type.'], ['Precharge — energy storage', 'P0 = 0.9 × P1 (P1 = minimum working pressure) — HYDAC.'], ['Precharge — shock absorption', 'P0 = 0.6 to 0.9 × Pm (median working pressure at free flow) — HYDAC.'], ['Precharge — pulsation damping', 'P0 = 0.6 to 0.8 × Pm — HYDAC.'], ['Gas', 'Only nitrogen. Rexroth specify Class 4.0, 99.99 %. Never oxygen or air. Label the accumulator with its precharge and note it on the circuit diagram (Rexroth).'], ['Safety', 'An accumulator stays charged after the pump stops. Dump it to tank and check the gauge reads zero before opening anything.']]) +
      comp('Filters', [['Suction strainer', 'Coarse mesh protecting the pump. A blocked one causes cavitation.'], ['Pressure filter', 'Protects valves; rated for full system pressure.'], ['Return filter', 'Cleans everything coming back; most common place for the main filter.'], ['Indicators', 'Change elements when the clogging indicator says so, not just by the calendar. Check the bypass valve isn’t stuck open.']]) +
      comp('Power packs', [['Parts', 'Tank, electric motor, pump, relief valve, filters, cooler, level/temperature switches, valve manifold, gauges, sometimes an accumulator.'], ['Routine checks', 'Oil level and condition, filter indicators, temperature, leaks, noise, gauge readings against the circuit diagram, accumulator precharge.']]) +
      src('HYDAC', 'REX'));
  }
  function hHoses() {
    const t = val('hs_t'), H = D.HOSES[t] || D.HOSES['2SN'];
    const rows = H.rows.map((r) => [r[0] + ' · ' + r[1] + '" · ' + r[2], fmt(r[3], 1), r[4], fmt(r[4] * D.PSI_PER_BAR, 0), r[5]]);
    return card('Hose pressure and bend radius', '<div class="seg" data-seg="hs_t">' + Object.keys(D.HOSES).map((k) => '<button type="button" data-v="' + k + '"' + (k === t ? ' class="on"' : '') + '>' + k + '</button>').join('') + '</div>' +
      '<p><b>' + H.name + '</b> — ' + H.build + '. ' + H.temp + '.</p>' +
      table(['DN · inch · dash', 'ID mm', 'WP bar', 'WP psi', 'Min bend mm'], rows) +
      warn('⚠ These are one maker’s figures (Semperit). Other brands of the same standard differ slightly — always check the layflat and the maker’s data for the hose actually fitted. The working pressure only holds if you respect the minimum bend radius (Parker).') + src('SEM', 'PTH')) +
      card('Hose sizes — dash, inch and DN', '<p class="note">Dash size = hose ID in sixteenths of an inch (−8 = 8/16 = 1/2"). European standards use DN.</p>' + table(['Dash', 'Inch', 'DN', 'mm'], D.DASH.map((r) => [r[0], r[1], r[2], fmt(r[3], 1)])) + src('PTH')) +
      card('Reading the layflat (layline)', '<p>Example: <span class="code">MAKER  EN 853 2SN  DN12  1/2"  WP 275 bar  4000 psi  Q3-25</span></p>' + ul([
        '<b>Standard and type</b> — EN 853 1SN/2SN (braided), EN 856 4SP/4SH (spiral), SAE 100R… Tells you the construction.',
        '<b>Size</b> — DN and/or inch/dash. This is the bore, not the outside diameter.',
        '<b>WP</b> — maximum working pressure. Must be at or above the system relief setting, including spikes.',
        '<b>Date code</b> — the manufacture date (format varies by maker ⚠). Use it with the hose age limits your site applies.',
        '<b>Can’t read it?</b> Parker: if the print has worn off, cut the old hose and measure the bore — measure the overall length and fitting orientation first.',
      ]) + src('PTH')) +
      card('Routing, twist and abrasion', ul([
        'Leave enough slack for movement and vibration, but not so much it snags or rubs (Parker).',
        'Never bend below the minimum bend radius and never twist a hose when fitting it (Parker).',
        'Consider the plane of movement when routing (Parker).',
        'Protect from rubbing with sleeves or guards; clamp so it can’t chafe on edges.',
        'Keep away from heat sources and UV when storing; store stress-free, never bent below the minimum radius (Parker storage rules).',
        'Fit whip restraints on high-pressure ends where a blow-off could hurt someone (Parker).',
      ]) + src('PTH')) +
      card('Injection injury — read this', '<div class="errbox"><b>A pinhole leak can inject oil through skin deep into muscle, and may be almost invisible.</b> HSE: serious injuries reported above 100 bar, and possibly as low as 7 bar. Never feel for leaks with your hand — use card. <b>If injected, go to hospital immediately</b> and tell them it is a high-pressure injection injury, even if it looks like a pinprick. Without treatment it can lead to amputation.</div>' + src('HSEINJ', 'PTH'));
  }
  function hFluids() {
    const vgRows = D.VG.map((g) => ['ISO VG ' + g, fmt(g * 0.9, 1), g, fmt(g * 1.1, 1)]);
    return card('ISO VG viscosity grades', '<p class="note">Kinematic viscosity at 40 °C in mm²/s (cSt). Limits are the midpoint ±10 % (ISO 3448). Hydraulic oils are usually HM/HLP 32, 46 or 68 — use the grade on the machine plate or in the manual.</p>' + table(['Grade', 'Min', 'Mid', 'Max'], vgRows) + src('AP')) +
      card('ISO 4406 cleanliness code', '<p>Three numbers = particles per ml at <b>≥4 µm(c) / ≥6 µm(c) / ≥14 µm(c)</b>. Each step up roughly doubles the count. Example: 19/16/13.</p>' + table(['Code', 'More than / ml', 'Up to / ml'], D.ISO4406.map((r) => [r[0], fmt(r[1], 2), fmt(r[2], 2)])) +
        '<h3>Targets (Rexroth)</h3>' + ul(['General industrial hydraulics: <b>20/18/15</b>.', 'Systems with servo or high-quality control valves: e.g. <b>19/16/13</b> or better.', 'Always check the component makers’ data sheets — they set the real target.', 'New oil straight from the drum often isn’t clean enough: fill through a filter unit (Rexroth).']) + src('HTM5', 'REX')) +
      card('Beta ratio and filter rating', '<p><b>βx = particles upstream ÷ particles downstream</b> at size x µm (multi-pass test). Efficiency = (1 − 1/β) × 100 %.</p>' +
        '<div class="row2">' + inp('bt_b', 'Beta ratio β') + inp('bt_x', 'At size x (µm)') + '</div><div id="hp-beta"></div>' + src('HTM5')) +
      card('Fluid condition — quick signs', wtable(['Sign', 'Likely meaning', 'Action'], [
        ['Milky / cloudy', 'Water in the oil', 'Find the source (cooler, breather, wash-down), drain water, sample'],
        ['Foam in tank', 'Air getting in — suction leak, low level, return above oil level', 'See Fault finding: aeration'],
        ['Dark, burnt smell', 'Overheating / oxidation', 'Check cooler, relief setting, internal leakage; change oil'],
        ['Filter indicator in the red', 'Element loaded — or a sudden contamination event', 'Change element; sample if it happens fast'],
      ]) + '<p class="note">⚠ General guidance from the Vickers and Rexroth trouble-shooting sections; confirm with an oil sample before major work.</p>' + src('VIC', 'REX'));
  }

  // ---------- calculators: each { id, title, body(), calc() } ----------
  const CALC = {};
  const defCalc = (id, title, body, calc) => { CALC[id] = { id, title, body, calc }; };

  defCalc('cf', 'Cylinder push and pull force', () => cylSVG(true) + '<div class="row2">' + inp('cf_b', 'Bore D (mm)') + inp('cf_r', 'Rod d (mm)') + '</div>' + pin('cf_p', 'cf_pu', 'Pressure'), () => {
    const b = n('cf_b'), r = n('cf_r'), p = pBar('cf_p', 'cf_pu');
    if (bad(b, r, p) || b <= 0 || r < 0) return errb('Enter bore, rod and pressure.');
    if (r >= b) return errb('Rod must be smaller than the bore.');
    const c = L.cylForce(b, r, p);
    return big([['Push (extend)', fmt(c.push / 1000, 2) + ' kN', fmt(c.push / 9806.65, 2) + ' tonne-force'], ['Pull (retract)', fmt(c.pull / 1000, 2) + ' kN', fmt(c.pull / 9806.65, 2) + ' tonne-force'], ['Pressure used', showP(p), '', true]]) +
      steps(['A1 = π × ' + fmt(b) + '² ÷ 4 = ' + fmt(c.A1, 0) + ' mm²', 'A2 = A1 − π × ' + fmt(r) + '² ÷ 4 = ' + fmt(c.A2, 0) + ' mm²', 'F = bar × mm² × 0.1 N → push ' + fmt(c.push, 0) + ' N, pull ' + fmt(c.pull, 0) + ' N']) +
      '<p class="note">Theoretical force; seal friction and back-pressure reduce it.</p>';
  });
  defCalc('cs', 'Cylinder speed from flow', () => '<div class="row2">' + inp('cs_b', 'Bore D (mm)') + inp('cs_r', 'Rod d (mm)') + '</div><div class="row2">' + inp('cs_q', 'Flow (L/min)') + inp('cs_s', 'Stroke (mm)', 'Optional — for cycle time') + '</div>', () => {
    const b = n('cs_b'), r = n('cs_r'), q = n('cs_q'), s = n('cs_s');
    if (bad(b, r, q) || b <= 0 || q <= 0) return errb('Enter bore, rod and flow.');
    if (r >= b) return errb('Rod must be smaller than the bore.');
    const c = L.cylSpeed(b, r, q, Number.isFinite(s) ? s : 0);
    return big([['Extend speed', fmt(c.vOut * 1000, 1) + ' mm/s', fmt(c.vOut * 60, 2) + ' m/min'], ['Retract speed', fmt(c.vIn * 1000, 1) + ' mm/s', fmt(c.vIn * 60, 2) + ' m/min'], ['Extend time', Number.isFinite(c.tOut) && s > 0 ? fmt(c.tOut, 1) + ' s' : '—', ''], ['Retract time', Number.isFinite(c.tIn) && s > 0 ? fmt(c.tIn, 1) + ' s' : '—', '']]) +
      steps(['v = Q ÷ A: (' + fmt(q) + ' L/min ÷ 60 000) ÷ A (m²)', 'Area ratio A1/A2 = ' + fmt(c.ratio, 2) + ' — on retract, the oil leaving the full-bore side is ' + fmt(c.ratio, 2) + ' × the pump flow, so size the return line for it.']);
  });
  defCalc('pf', 'Pump flow from displacement', () => '<div class="row3">' + inp('pf_cc', 'Displacement (cc/rev)') + inp('pf_n', 'Speed (rpm)') + inp('pf_e', 'Volumetric eff. (%)', 'Maker’s figure; worn pumps lower') + '</div>', () => {
    const cc = n('pf_cc'), rpm = n('pf_n'), e = n('pf_e');
    if (bad(cc, rpm, e) || cc <= 0 || rpm <= 0 || e <= 0 || e > 100) return errb('Enter displacement, speed and efficiency (1–100 %).');
    const q = L.pumpFlow(cc, rpm, e);
    return big([['Actual flow', fmt(q, 1) + ' L/min', fmt(q / 60, 2) + ' L/s'], ['Theoretical', fmt(cc * rpm / 1000, 1) + ' L/min', 'at 100 %']]) + steps(['Q = cc × rpm ÷ 1000 × η = ' + fmt(cc) + ' × ' + fmt(rpm) + ' ÷ 1000 × ' + fmt(e / 100, 2) + ' = ' + fmt(q, 1) + ' L/min']);
  });
  defCalc('hp', 'Hydraulic power', () => pin('hp_p', 'hp_pu', 'Pressure') + '<div class="row2">' + inp('hp_q', 'Flow (L/min)') + inp('hp_e', 'Overall eff. (%)', 'Pump/motor; for drive power') + '</div>', () => {
    const p = pBar('hp_p', 'hp_pu'), q = n('hp_q'), e = n('hp_e');
    if (bad(p, q) || p <= 0 || q <= 0) return errb('Enter pressure and flow.');
    const kw = L.hydPower(p, q);
    const okE = Number.isFinite(e) && e > 0 && e <= 100;
    return big([['Hydraulic power', fmt(kw, 2) + ' kW', ''], ['Drive power needed', okE ? fmt(kw / (e / 100), 2) + ' kW' : '—', okE ? 'at ' + fmt(e) + ' % overall' : 'enter efficiency']]) + steps(['kW = bar × L/min ÷ 600 = ' + fmt(p, 1) + ' × ' + fmt(q) + ' ÷ 600 = ' + fmt(kw, 2) + ' kW']);
  });
  defCalc('hb', 'Hose or pipe bore from velocity', () => '<div class="row2">' + inp('hb_q', 'Flow (L/min)') + sel('hb_src', 'Velocity limits from', [['hose', 'Parker hose'], ['tube', 'Parker tube']]) + '</div>', () => {
    const q = n('hb_q'), V = D.VEL[val('hb_src')] || D.VEL.hose;
    if (bad(q) || q <= 0) return errb('Enter flow.');
    const lines = [['Suction', V.suction], ['Return', V.ret], ['Pressure', V.pressure]];
    const ids = D.HOSES['2SN'].rows.map((r) => r);
    const pick = (dmin) => { const r = ids.find((x) => x[3] >= dmin); return r ? 'DN' + r[0] + ' (' + r[1] + '", ID ' + fmt(r[3], 1) + ' mm) → ' + fmt(L.velIn(q, r[3]), 2) + ' m/s' : 'larger than DN51 — use parallel lines or pipe'; };
    return big(lines.map((l) => { const d = L.boreFor(q, l[1]); return [l[0] + ' line (≤ ' + fmt(l[1], 2) + ' m/s)', 'ID ≥ ' + fmt(d, 1) + ' mm', 'Next hose: ' + pick(d), true]; })) +
      steps(['ID (mm) = 4.61 × √(L/min ÷ m/s) (Parker 4300)', 'Hose IDs from the 2SN table (Semperit). Check the actual hose ID on the maker’s data.']) + src(V.src, 'P4300', 'SEM') +
      '<p class="note">These are maximum velocities. Lower is better on suction lines — Parker 4300 notes high suction velocity causes cavitation.</p>';
  });
  defCalc('mt', 'Hydraulic motor torque and speed', () => '<div class="row2">' + inp('mt_cc', 'Displacement (cc/rev)') + inp('mt_q', 'Flow in (L/min)') + '</div>' + pin('mt_p', 'mt_pu', 'Pressure difference across motor') + '<div class="row2">' + inp('mt_ev', 'Volumetric eff. (%)') + inp('mt_em', 'Mech.-hydraulic eff. (%)') + '</div>', () => {
    const cc = n('mt_cc'), p = pBar('mt_p', 'mt_pu'), q = n('mt_q'), ev = n('mt_ev'), em = n('mt_em');
    if (bad(cc, p, q, ev, em) || cc <= 0 || p <= 0 || q <= 0 || ev <= 0 || em <= 0 || ev > 100 || em > 100) return errb('Enter all values (efficiencies 1–100 %).');
    const m = L.motor(cc, p, q, ev, em);
    return big([['Torque', fmt(m.torque, 1) + ' N·m', ''], ['Speed', fmt(m.rpm, 0) + ' rpm', ''], ['Output power', fmt(m.kW, 2) + ' kW', '', true]]) +
      steps(['T = cc × Δbar ÷ (20π) × ηmh = ' + fmt(cc) + ' × ' + fmt(p, 1) + ' ÷ 62.83 × ' + fmt(em / 100, 2), 'n = L/min × 1000 ÷ cc × ηv', 'Derived from T = V·Δp ÷ 2π with cc → m³ and bar → Pa.']);
  });
  defCalc('ac', 'Accumulator size (Boyle’s law)', () => '<div class="row2">' + pin('ac_p1', 'ac_pu', 'Min working P1 (gauge)') + inp('ac_p2', 'Max working P2 (same unit)') + '</div><div class="row2">' + inp('ac_dv', 'Oil needed ΔV (L)') + sel('ac_n', 'Gas process (isothermal / adiabatic)', [['1', 'Slow, n = 1'], ['1.4', 'Fast, n = 1.4']]) + '</div>' + inp('ac_p0', 'Precharge P0 (same unit)', 'Blank = 0.9 × P1 (HYDAC, energy storage)'), () => {
    const u = pu('ac_pu'), p1 = L.toBar(n('ac_p1'), u), p2 = L.toBar(n('ac_p2'), u), dv = n('ac_dv'), nn = n('ac_n');
    let p0 = L.toBar(n('ac_p0'), u); const auto = !Number.isFinite(p0); if (auto) p0 = 0.9 * p1;
    if (bad(p1, p2, dv) || p1 <= 0 || dv <= 0) return errb('Enter P1, P2 and ΔV.');
    if (p2 <= p1) return errb('P2 must be higher than P1.');
    if (p0 >= p1) return errb('Precharge must be below P1.');
    const a = L.accum(p0, p1, p2, dv, nn);
    return big([['Gas volume V0 (min. size)', fmt(a.V0, 2) + ' L', 'choose the next size up'], ['Precharge P0', fmt(L.fromBar(p0, u), 1) + ' ' + u, auto ? '0.9 × P1' : 'as entered'], ['Gas at P1', fmt(a.V1, 2) + ' L', ''], ['Gas at P2', fmt(a.V2, 2) + ' L', '']]) +
      steps(['Absolute pressures: add 1.013 bar to each gauge value', 'P0·V0ⁿ = P1·V1ⁿ = P2·V2ⁿ', 'V0 = ΔV ÷ ((P0/P1)^(1/n) − (P0/P2)^(1/n))']) +
      '<p class="note">Ideal-gas estimate. Makers apply real-gas corrections at high pressure — confirm with the accumulator maker’s sizing. ⚠ Check the maker’s maximum P2 ÷ P0 ratio for the accumulator type.</p>' + src('HYDAC');
  });

  defCalc('ap', 'Cylinder air consumption', () => '<div class="row3">' + inp('ap_b', 'Bore (mm)') + inp('ap_r', 'Rod (mm)') + inp('ap_s', 'Stroke (mm)') + '</div>' + pin('ap_p', 'ap_pu', 'Working pressure (gauge)') + '<div class="row3">' + inp('ap_c', 'Cycles / min') + inp('ap_n', 'No. of cylinders') + sel('ap_da', 'Type', [['1', 'Double acting'], ['0', 'Single acting']]) + '</div>', () => {
    const b = n('ap_b'), r = n('ap_r'), s = n('ap_s'), p = pBar('ap_p', 'ap_pu'), c = n('ap_c'), k = n('ap_n'), da = val('ap_da') === '1';
    if (bad(b, r, s, p, c, k) || b <= 0 || s <= 0 || p < 0 || c <= 0 || k <= 0) return errb('Enter all values.');
    if (r >= b) return errb('Rod must be smaller than the bore.');
    const a = L.airCyl(b, r, s, p, c, da, k);
    return big([['Free air', fmt(a.lpm, 1) + ' L/min', fmt(a.lpm / 60, 2) + ' L/s (ANR)'], ['Per cycle', fmt(a.perCycle, 2) + ' L', 'free air, all strokes']]) +
      steps(['q = (A1·L' + (da ? ' + A2·L' : '') + ') × (P + 0.1) ÷ 0.1, P in MPa (SMC)', 'Q = q × cycles/min × cylinders', 'Excludes the tube volume between valve and cylinder — add it for short-stroke fast cyclers.']) + src('SMC');
  });
  defCalc('cz', 'Compressor sizing to demand', () => '<div class="row2">' + inp('cz_d', 'Sum of consumers (L/min free air)') + inp('cz_u', 'Utilisation (%)', 'Share of the time they run together') + '</div><div class="row2">' + inp('cz_l', 'Leakage allowance (%)') + inp('cz_r', 'Reserve / future (%)') + '</div>', () => {
    const d = n('cz_d'), u = n('cz_u'), l = n('cz_l'), r = n('cz_r');
    if (bad(d, u, l, r) || d <= 0 || u <= 0) return errb('Enter demand and percentages.');
    const avg = d * u / 100, need = avg * (1 + l / 100) * (1 + r / 100);
    return big([['Average demand', fmt(avg, 0) + ' L/min', fmt(avg / 1000, 2) + ' m³/min'], ['Compressor FAD needed', fmt(need, 0) + ' L/min', fmt(need / 60, 1) + ' L/s · ' + fmt(need / 1000, 2) + ' m³/min']]) +
      steps(['Atlas Copco: sum the consumers × their utilisation factor, then add for leakage, wear and future changes.', 'Their worked example adds a 15 % margin. Leak allowance and reserve are your judgement ⚠ — measure real leakage if you can.', 'Compare with the compressor’s FAD (not displacement) at your working pressure.']) + src('ACM');
  });
  defCalc('rv', 'Air receiver size (load/unload compressor)', () => '<div class="row2">' + inp('rv_q', 'Compressor FAD qc (L/s)') + inp('rv_dp', 'Load–unload band (bar)') + '</div><div class="row3">' + inp('rv_t1', 'Max inlet temp (°C)') + inp('rv_t0', 'Air temp in receiver (°C)') + inp('rv_f', 'Min. seconds per cycle') + '</div>' + inp('rv_p1', 'Inlet pressure p1 (bar abs)'), () => {
    const q = n('rv_q'), dp = n('rv_dp'), t1 = n('rv_t1'), t0 = n('rv_t0'), sec = n('rv_f'), p1 = n('rv_p1');
    if (bad(q, dp, t1, t0, sec, p1) || q <= 0 || dp <= 0 || sec <= 0 || p1 <= 0) return errb('Enter all values.');
    const v = L.receiver(q, p1, t0, t1, 1 / sec, dp);
    return big([['Minimum receiver', fmt(v, 0) + ' L', 'pick the next standard size up']]) +
      steps(['V = 0.25 × qc × p1 × T0 ÷ (fmax × (pU − pL) × T1), temperatures in K (Atlas Copco)', 'fmax = 1 ÷ ' + fmt(sec) + ' s. Atlas Copco use 1 cycle per 30 s for their compressors.', 'For a VSD compressor use the FAD at minimum speed — the receiver needed is much smaller.']) + src('ACM') +
      '<p class="note">A receiver is a pressure vessel under PSSR — see Safety.</p>';
  });
  defCalc('pd', 'Air pipe pressure drop', () => '<div class="row3">' + inp('pd_q', 'Flow qc (L/s FAD)') + inp('pd_l', 'Length incl. fittings (m)') + inp('pd_d', 'Pipe ID (mm)') + '</div><div class="row2">' + pin('pd_p', 'pd_pu', 'Start pressure (gauge)') + inp('pd_t', 'Target drop (bar)', 'For the minimum-ID answer') + '</div>', () => {
    const q = n('pd_q'), l = n('pd_l'), d = n('pd_d'), p = pBar('pd_p', 'pd_pu'), t = n('pd_t');
    if (bad(q, l, d, p) || q <= 0 || l <= 0 || d <= 0 || p < 0) return errb('Enter flow, length, ID and pressure.');
    const pa = p + D.ATM, dp = L.pDrop(q, l, d, pa);
    const dmin = Number.isFinite(t) && t > 0 ? L.dFor(q, l, t, pa) : NaN;
    return big([['Pressure drop', fmt(dp, 3) + ' bar', fmt(dp * D.PSI_PER_BAR, 2) + ' psi'], ['Min. ID for target', Number.isFinite(dmin) ? fmt(dmin, 1) + ' mm' : '—', Number.isFinite(t) ? 'for ' + fmt(t, 3) + ' bar' : '']]) +
      steps(['Δp = 450 × qc^1.85 × l ÷ (d⁵ × p), p in bar(a) (Atlas Copco)', 'Add bends, tees and valves as equivalent pipe length.', 'Atlas Copco guide figures: risers 0.02, distribution 0.05, service pipes 0.03 bar — 0.10 bar total for the fixed pipework.']) + src('ACM');
  });
  defCalc('lk', 'Yearly cost of an air leak', () => '<div class="row2">' + inp('lk_d', 'Hole diameter (mm)') + pin('lk_p', 'lk_pu', 'Line pressure (gauge)') + '</div><div class="row3">' + inp('lk_n', 'No. of leaks') + inp('lk_h', 'Hours pressurised / yr', '8 760 = all year') + inp('lk_c', 'Electricity (£/kWh)', 'Enter your tariff') + '</div>', () => {
    const d = n('lk_d'), p = pBar('lk_p', 'lk_pu'), k = n('lk_n'), h = n('lk_h'), c = n('lk_c');
    if (bad(d, p, k, h, c) || d <= 0 || p <= 0 || k <= 0 || h <= 0 || c < 0) return errb('Enter all values.');
    const r = L.leak(d, p);
    const kw = r.kW * k, cost = kw * h * c;
    return big([['Air lost', fmt(r.ls * k, 1) + ' L/s', fmt(r.ls * k * 60 / 1000, 2) + ' m³/min'], ['Power wasted', fmt(kw, 2) + ' kW', ''], ['Cost per year', '£' + fmt(cost, 0), fmt(kw * h, 0) + ' kWh', true]]) +
      (r.extrap ? warn('⚠ Hole size is outside the 1–10 mm table, so the flow is extrapolated with the square of the diameter.') : '') +
      steps(['Atlas Copco table at 7 bar(e): 1 mm 1.2 L/s, 3 mm 11.1, 5 mm 31.0, 10 mm 124 L/s', 'Interpolated on a log–log scale: ' + fmt(r.ls7, 2) + ' L/s at 7 bar', '⚠ Other pressures: scaled by absolute pressure ((p + 1.013) ÷ 8.013) — a choked-flow approximation, not from the table → ' + fmt(r.ls, 2) + ' L/s', 'Power ≈ ' + fmt(r.kwPerLs, 3) + ' kW per L/s (mean of the table)', 'Cost = kW × hours × £/kWh']) + src('ACLEAK');
  });

  const calcCards = (ids) => ids.map((id) => '<section class="card calc" data-calc="' + id + '"><h2>' + CALC[id].title + '</h2>' + CALC[id].body() + '<div class="res" id="hp-res-' + id + '">' + CALC[id].calc() + '</div></section>').join('');
  const calcNav = (ids) => '<nav class="jump" aria-label="Calculators">' + ids.map((id) => '<a href="#" data-jump="' + id + '">' + CALC[id].title.replace(/ \(.*\)/, '') + '</a>').join('') + '</nav>';
  function hCalcs() { const ids = ['cf', 'cs', 'pf', 'hp', 'hb', 'mt', 'ac']; return card('Hydraulic calculations', '<p class="note">Type a pressure in bar, psi or MPa using the unit box next to it. Results update as you type.</p>' + calcNav(ids)) + calcCards(ids); }
  function pCalcs() { const ids = ['ap', 'cz', 'rv', 'pd', 'lk']; return card('Pneumatic calculations', '<p class="note">Pressures are gauge unless the label says absolute. Free air = air at inlet conditions (FAD).</p>' + calcNav(ids)) + calcCards(ids); }

  // ---------- fault tables ----------
  const faultTable = (rows) => rows.map((r) => det(r[0], wtable(['Likely causes', 'Checks'], [[ul(r[1]), ul(r[2])]]))).join('');
  function hFaults() {
    return card('Hydraulic fault finding', '<p class="note">Symptom → likely causes → checks. Tap a symptom. Make safe first (see Safety).</p>' + faultTable([
      ['Cavitation (pump screams/whines, erosion)', ['Oil too heavy (cold or wrong grade)', 'Blocked suction strainer or filter', 'Suction line plugged, collapsed or too small', 'Pump speed too high'], ['Oil grade and temperature', 'Clean/replace strainer', 'Suction hose not collapsed, valves fully open', 'Suction velocity — see bore calculator']],
      ['Aeration (foam, erratic, rattling)', ['Air drawn in at suction joints or pump shaft seal', 'Low oil level', 'Return line ending above the oil level'], ['Tighten/replace suction fittings and seals', 'Top up', 'Return outlet below oil level', 'Bleed at the highest points (Rexroth)']],
      ['Overheating', ['Low oil level', 'Contaminated oil', 'Relief valve set too high or too low', 'Oil too light', 'Internal leakage in pump, valves or cylinders', 'Cooler blocked or not working'], ['Level and oil condition', 'Relief setting against the circuit diagram', 'Case-drain flow / leakage', 'Cooler water/air flow and fins']],
      ['Slow or weak actuators', ['Pump worn (low flow)', 'Relief set low or stuck open', 'Internal bypass across piston seals or valve spools', 'Flow control set wrong'], ['Flow test the pump', 'Pressure at the actuator under load', 'Isolate sections to find the bypass']],
      ['Jerky movement', ['Air in the system', 'Sticking valve spool or contamination', 'Low pressure or flow', 'Worn guides or a binding load'], ['Bleed and cycle at low pressure (Rexroth)', 'Filter condition and oil sample', 'Mechanical alignment']],
      ['Cylinder drift / creep under load', ['Piston seal bypass', 'Leaking check or counterbalance valve', 'DCV spool leakage'], ['Isolate cylinder ports and watch for movement', 'Test the holding valve', 'Never open a holding circuit with the load up']],
      ['Noise', ['Cavitation or aeration (above)', 'Coupling misalignment, worn bearings', 'Relief valve chattering'], ['Listen at the pump inlet', 'Alignment and coupling insert', 'Relief setting and stability']],
      ['Leaks', ['Worn shaft or rod seals', 'Damaged fittings, wrong thread mix, under/over-torque', 'Hose damage or age'], ['Identify the fitting type (Fittings ID) and torque to the maker’s figure', 'Inspect hoses (Checklists)', 'Never feel for leaks by hand']],
    ]) + src('VIC', 'REX'));
  }
  function pFaults() {
    return card('Pneumatic fault finding', '<p class="note">⚠ Causes and checks drawn from the Atlas Copco manual and BCAS guidance; your compressor manual comes first.</p>' + faultTable([
      ['Low pressure at the tools', ['Demand higher than compressor FAD', 'Leaks (often 10–15 % of output — Atlas Copco)', 'Pipe too small or too long (pressure drop)', 'Blocked filters, undersized FRL or hose couplings'], ['Gauge at compressor vs at point of use', 'Leak survey (listen with plant quiet)', 'Pressure-drop calculator', 'Filter ΔP indicators']],
      ['Water in the lines', ['Dryer off, overloaded or failed', 'Condensate drains stuck or blocked', 'Dryer bypass open', 'Pipe falls back towards users, no drop legs'], ['Dryer running and dew point', 'Test every drain (receiver, filters, dryer)', 'Bypass valves closed']],
      ['Compressor running hot / tripping', ['Blocked cooler or poor ventilation', 'Low oil level or wrong oil', 'Blocked intake filter or separator', 'Ambient too hot'], ['Clean coolers, check room air flow', 'Oil level and grade', 'Service intervals on filter and separator']],
      ['Compressor short-cycling', ['Receiver too small for the load/unload band', 'Pressure switch band too narrow', 'Big leak'], ['Receiver calculator', 'Switch settings', 'Leak check']],
      ['Oil carry-over', ['Separator element worn', 'Oil level too high', 'Scavenge line blocked'], ['Separator ΔP and service hours', 'Level when stopped']],
      ['Noisy blower', ['Belt slip or wear', 'Bearing wear, low/old oil', 'Blocked inlet filter or silencer', 'Relief valve lifting (pressure too high)', 'Surge on a centrifugal at low flow'], ['Belt tension and condition', 'Oil level/condition', 'Filter ΔP', 'Discharge pressure vs relief setting', 'Operating point vs surge line']],
    ]) + src('ACM', 'CAGI'));
  }

  // ---------- checklists (ticks saved on this phone) ----------
  const CHK = {
    comm: ['Line system in good, work-safe condition; cooling and suction taps open (Rexroth)', 'Fill with the specified oil through a filter unit; don’t remove filler strainers (Rexroth)', 'Fill pump case through the drain port where fitted (Rexroth)', 'Pressure and flow valves at minimum; DCVs in basic position; don’t touch sealed valves (Rexroth)', 'Accumulators: oil side bled and depressurised, then precharge with nitrogen to the circuit diagram; label it (Rexroth)', 'Start motor in inching mode — check rotation (Rexroth)', 'Flush: run at reduced pressure, near operating temperature; take oil samples until the ISO 4406 target is reached (Rexroth)', 'Cycle actuators several times and bleed at the highest points until no foam, no jerks, no noise (Rexroth)', 'Raise load in steps; watch level, refill if needed (Rexroth)', 'Monitor running temperature over several hours (Rexroth)', 'Check all joints for leaks — and again after a few hours (Rexroth)'],
    hose: ['Layflat: right standard, size and WP ≥ relief setting (Parker)', 'Date code within your site’s hose-age policy ⚠', 'No cuts, abrasion through the cover, exposed or rusty wire', 'No blisters, soft spots, kinks or flattening', 'Not twisted; not bent below minimum bend radius (Parker)', 'Fittings: no cracks, corrosion, slippage at the ferrule or leaks', 'Routing: slack for movement, not snagging or rubbing (Parker)', 'Clamps and guards in place; whip restraints where needed (Parker)', 'Cover not hard, brittle or cracked from heat (Parker)'],
  };
  const chkList = (k) => { const T = S['chk_' + k] || {}; return '<div class="chk">' + CHK[k].map((t, i) => '<label class="ck"><input type="checkbox" data-chk="' + k + '" data-i="' + i + '"' + (T[i] ? ' checked' : '') + '><span>' + t + '</span></label>').join('') + '<button type="button" class="btn" data-reset="' + k + '">Clear ticks</button></div>'; };
  function hChecks() {
    return card('Commissioning and flushing', '<p class="note">Based on Rexroth RE 07009-B. The machine’s own instructions come first.</p>' + chkList('comm') + src('REX')) +
      card('Hose assembly inspection', '<p class="note">Short field check before re-pressurising. Replace if in doubt.</p>' + chkList('hose') + src('PTH'));
  }

  // ======================= PNEUMATICS =======================
  function pPrinciples() {
    return card('Gauge, absolute and free air', ul([
      '<b>Gauge pressure</b> (bar g, barg) reads zero at atmosphere — what a normal gauge shows.',
      '<b>Absolute</b> (bar a) = gauge + atmospheric. Standard atmosphere ≈ 1.013 bar. Gas laws, receiver and pipe formulas need absolute.',
      '<b>Free air / FAD</b> — compressor output recalculated to inlet conditions (1 bar(a), 20 °C in Atlas Copco’s definition, per ISO 1217). Air use by tools and cylinders is quoted the same way so they can be compared.',
      '<b>Normal litres (Nl)</b> use 1.013 bar(a) and 0 °C instead — not quite the same as FAD (Atlas Copco).',
    ]) + src('ACM')) +
      card('ISO 8573-1:2010 air purity classes', '<p>Written <b>ISO 8573-1:2010 [A:B:C]</b> — A particles, B water, C total oil.</p><h3>A — Particles (max. per m³)</h3>' + table(['Class', '0.1–0.5 µm', '0.5–1 µm', '1–5 µm'], D.ISO8573_P) +
        '<h3>B — Water</h3>' + table(['Class', 'Limit'], D.ISO8573_W) + '<h3>C — Total oil (liquid, aerosol, vapour)</h3>' + table(['Class', 'Limit'], D.ISO8573_O) + src('ISO8573')) +
      card('Food-grade air (BCAS)', ul([
        'BCAS Best Practice Guideline 102 recommends <b>ISO 8573-1:2010 Class 1:2:1</b> as the minimum for both <b>direct</b> and <b>indirect</b> food contact air.',
        'Direct: air touching product, packaging or prep surfaces (sparging, air knives, conveying, drying). Indirect: instrument/control air whose exhaust can reach those surfaces.',
        'Class 1 particles needs a high-efficiency dry particulate filter (0.01 µm). Class 2 water needs a dryer with a constant pressure dew point below −40 °C; microbes stop growing below about −26 °C PDP.',
        'Class 1 oil needs coalescing filters plus an oil-vapour (carbon) stage. Oil-injected compressors can be used with food-grade lubricant and maintained purification.',
        'Non-food (workshop) air on a food site has a lower minimum class — ⚠ check BPG 102 for it (the table was an image in the copy read).',
      ]) + '<p class="note">For water-industry sites, check your own specification for instrument air and any potable-water contact — WRAS approval applies to fittings in contact with drinking water, not to air quality.</p>' + src('BCAS'));
  }
  function pCompressors() {
    const r = (t, d) => det(t, '<p>' + d + '</p>');
    return card('Compressor types', r('Piston (reciprocating)', 'A piston compresses air in a cylinder with inlet and outlet valves; one or two stages. Good for intermittent use. Check valves, rings, belt and oil.') +
      r('Rotary screw', 'Two meshing helical rotors compress air continuously. Oil-injected types are the industrial workhorse; oil-free types use two dry stages. Suited to continuous duty.') +
      r('Vane', 'Vanes in an off-centre rotor sweep and compress air. Compact and quiet; vane wear is the service item.') +
      r('Scroll', 'One spiral orbits inside a fixed spiral, trapping and squeezing air. Oil-free, quiet, small outputs — labs and instrument air.') + src('ACM')) +
      card('FAD vs displacement', '<p><b>Displacement</b> is the swept volume × speed — a theoretical figure. <b>FAD</b> is the measured output at the outlet, recalculated to inlet conditions (ISO 1217). FAD is always lower because of clearance volume, heating and leakage. Size and compare compressors on FAD at your working pressure.</p>' + src('ACM')) +
      card('Service basics', ul(['<b>Oil</b> — level daily/weekly when stopped; grade and change interval from the maker. Food sites: food-grade lubricant where BCAS requires it.', '<b>Separator</b> (oil-injected screw) — high separator ΔP or oil carry-over means it’s due.', '<b>Intake filter</b> — a blocked intake cuts FAD and raises temperature.', '<b>Belts</b> — tension and wear; replace as a set.', '<b>Coolers</b> — clean fins; check ventilation.', '<b>Drains</b> — test them; a stuck drain floods the dryer and lines.', '<b>Receiver</b> — under PSSR; examinations to the written scheme (see Safety).']) + '<p class="note">⚠ Intervals vary by maker and duty — always use the compressor manual.</p>' + src('ACM', 'BCAS', 'HSEPSSR'));
  }
  function pBlowers() {
    return card('Blowers at WwTW aeration', '<p>Blowers move large volumes at low pressure to the diffusers in activated-sludge lanes. Air flow is trimmed to hold the dissolved oxygen (DO) set-point measured by probes in the lanes, by changing blower speed (VSD), the number of duty blowers, and/or air control valves on each lane.</p><p class="note">⚠ DO set-points and control logic are site-specific — check your site’s control philosophy rather than a generic figure.</p>') +
      card('Rotary lobe and tri-lobe (e.g. Aerzen Delta, Robuschi)', ul(['Positive displacement: two counter-rotating rotors trap pockets of air and carry them from inlet to outlet (CAGI).', 'Two-lobe types pulse as each pocket meets discharge pressure; the <b>three-lobe</b> design with 120° geometry reduces these pulsations and strengthens the rotor (CAGI).', 'Flow is roughly proportional to speed; pressure is set by the diffuser depth and pipework, not the blower.', 'Timing gears and bearings run in oil at each end.']) + src('CAGI', 'AERZEN')) +
      card('Screw blowers', '<p>Twin screw rotors built for blower pressures. Unlike lobe blowers, which push air into the discharge without compressing it first (CAGI), screw blowers compress internally. Usually packaged with VSD, silencers and an acoustic hood. ⚠ Efficiency versus lobe units depends on duty — compare makers’ data at your pressure.</p>' + src('CAGI')) +
      card('Centrifugal and turbo blowers', ul(['An impeller accelerates the air; flow falls as discharge pressure rises along the blower curve.', '<b>Surge</b>: below the minimum flow for a given pressure, flow reverses then re-establishes, again and again — pulsing, vibration and damage. Keep to the right of the surge line (CAGI).', '<b>Choke</b> is the opposite limit at maximum flow (CAGI).', 'High-speed turbo units (air or magnetic bearings) have their own controller protection — don’t override it.']) + src('CAGI')) +
      card('Blower checks', wtable(['Item', 'What to look for'], [['Belts', 'Tension, wear, alignment; replace as a set'], ['Oil', 'Level in both end covers when stopped, condition, leaks'], ['Relief valve', 'Lifts at the right pressure; not passing. Lifting often = blocked diffusers or closed valve'], ['Inlet filter / silencer', 'Filter ΔP indicator; a blocked filter raises temperature and power'], ['Acoustic hood', 'Ventilation fan running, panels sealed, no debris'], ['Non-return valve', 'Closing properly — a passing NRV can spin a stopped blower backwards'], ['Centrifugals', 'Surge alarms and blow-off valve working; operating point vs surge line']]) + '<p class="note">⚠ General checks; follow the blower maker’s O&M manual.</p>' + src('CAGI'));
  }
  function pTreatment() {
    return card('FRL — filter, regulator, lubricator', ul(['<b>Filter</b> removes water droplets and particles; drain it (auto or manual).', '<b>Regulator</b> sets the downstream pressure — set the lowest that does the job, as leaks and use rise with pressure.', '<b>Lubricator</b> adds oil mist for tools that need it. Not on instrument, food or breathing air, and not on valves/cylinders built for dry air.'])) +
      card('Dryers', wtable(['Type', 'Typical dew point', 'Notes'], [['Refrigerant', '+2 to +10 °C PDP (Atlas Copco)', 'Cools air to condense water, then reheats. Can’t go below freezing. Fine for general workshop air (ISO class 4–6 water).'], ['Desiccant (adsorption)', 'Dryers are offered to −20, −40 or −70 °C PDP (BCAS)', 'Silica gel, molecular sieve or activated alumina in twin towers; one dries while the other regenerates. Needed for food-grade class 2 water and outdoor lines that freeze.']]) + src('ACM', 'BCAS')) +
      card('Filter grades and drains', ul(['<b>General-purpose (pre-filter)</b> — removes bulk water, particles and some oil aerosol.', '<b>High-efficiency coalescing</b> — oil aerosol and fine particles.', '<b>Dry particulate</b> — after a desiccant dryer; down to 0.01 µm for Class 1 particles (BCAS).', '<b>Oil-vapour reduction (activated carbon)</b> — needed for Class 1 total oil (BCAS).', '<b>Drains</b> — manual, mechanical (float) or automatic/electronic (BCAS lists all three). Test regularly; zero-loss types avoid wasting air.']) + src('BCAS'));
  }
  function pHoses() {
    const push = '<p><b>Metric OD (mm):</b> 4, 6, 8, 10, 12, 16 &nbsp; <b>Inch OD:</b> 1/8, 5/32, 3/16, 1/4, 5/16, 3/8, 1/2</p><p class="note">Push-in fittings take the tube <b>outside</b> diameter. 5/32" (3.97 mm) and 1/4" (6.35 mm) look like 4 mm and 6 mm but are not the same — SMC treat them as separate sizes. Measure the OD and check the fitting marking.</p>';
    return card('Hose and tube materials', wtable(['Type', 'Typical use'], [['Rubber air hose', 'Workshop and site air lines; tough, flexible, heat tolerant'], ['PVC (braided)', 'Light-duty air lines; stiffens in the cold'], ['Polyurethane (PU)', 'Push-in tube for machines and panels; flexible, kink-resistant'], ['Nylon (PA)', 'Push-in tube where higher pressure/temperature or stiffness is needed']]) + '<p class="note">⚠ Pressure ratings fall with temperature — check the tube maker’s chart.</p>') +
      card('Push-in fittings — tube OD sizes', push + src('KQ2')) +
      card('Quick couplers — profiles are NOT interchangeable', '<p>A plug only fits a coupling of the same profile. Same thread or similar size means nothing — match the profile (lay the plug on the PCL actual-size chart).</p>' + table(['Profile', 'Bore', 'Max WP', 'Interchanges with'], D.COUPLERS.map((c) => [c[0], c[1], c[2], c[3]])) + src('PCL', 'SISA'));
  }

  // ======================= SHARED: FITTINGS ID =======================
  function fittings() {
    const tools = ul(['<b>Vernier or digital calipers</b> — measure thread OD on a male (largest point) or ID on a female (Parker).', '<b>Thread pitch gauge with metric and TPI leaves</b> — hold against a light background (Parker).', '<b>Seat angle gauge</b> for 24°, 37° and 45° — tells metric, JIC and SAE 45° apart.', '<b>Torch and rag</b> — clean the threads first; dirt hides the crests.', 'Kits: Parker’s ID kit includes calipers and thread gauges (Parker 4400); Gates and other hose makers sell similar kits ⚠ check current part numbers.']);
    const form = '<div class="row2">' + sel('fi_form', 'Thread form', [['any', 'Not sure'], ['parallel', 'Parallel'], ['tapered', 'Tapered']]) + sel('fi_g', 'Measuring a', [['male', 'Male (OD)'], ['female', 'Female (ID)']]) + '</div>' +
      inp('fi_od', 'Thread diameter (mm)', 'Measure across the crests with calipers') +
      '<div class="row2">' + inp('fi_p', 'Pitch (blank if unknown)') + sel('fi_pu', 'Pitch unit', [['tpi', 'Threads per inch'], ['mm', 'mm (metric)']]) + '</div>' +
      sel('fi_seal', 'How it seals', D.SEALS);
    return card('Identify a fitting', '<p class="note">Enter what you measure. Results rank the closest sizes across BSPP, BSPT, NPT, JIC, ORFS, SAE O-ring boss, metric 24° L/S and metric ports.</p>' + form + '<div class="res" id="hp-fit"></div>') +
      card('Tools you’ll need', tools + src('P4400')) +
      card('Step by step in the field', '<ol class="steps"><li>Make it safe and depressurised (see Safety). Clean the thread.</li><li><b>Parallel or tapered?</b> Lay a straight edge along the crests or look along it. Tapered = BSPT or NPT.</li><li><b>Seal type</b>: cone in or out, flat face with O-ring, bonded washer, O-ring under the hex, or on the thread.</li><li><b>Measure the diameter</b> in mm.</li><li><b>Count the pitch</b>: try the metric leaves and the TPI leaves — one will sit perfectly.</li><li>For cones, check the angle with the seat gauge (24°, 37°, 45°; BSP is 60°).</li></ol>' + '<div class="symgrid fit">' +
        [['cone60', 'BSPP 60° cone'], ['cone24', 'Metric 24° (L/S)'], ['cone37', 'JIC 37°'], ['faceO', 'ORFS'], ['thread', 'BSPT / NPT taper'], ['bonded', 'BSPP / metric port, bonded seal'], ['oring_stud', 'SAE ORB / ISO 6149 port']].map((f) => '<figure class="sym">' + fitSVG(f[0]) + '<figcaption>' + f[1] + '</figcaption></figure>').join('') + '</div>' + src('P4400')) +
      card('Classic confusions', confusionsHTML()) +
      card('Identifying marks', ul(['<b>Hose layflat</b> — standard, DN/inch, WP, maker and date (see Hoses).', '<b>Crimp ferrule</b> — maker’s part number stamp; it encodes the hose series and size (e.g. Parker series and dash size) ⚠ format varies by maker.', '<b>Adaptor bodies</b> — size/thread marks or part numbers stamped on the hex.', '<b>Metric 24° L or S</b> — stamped on the body or nut; also tell them apart by tube OD and nut length — S has the longer nut for the same thread (Parker table).', '<b>Grooves/rings</b> — some makers mark metric or ORFS adaptors with a groove on the hex ⚠ not universal; always measure.', '<b>Seat style</b> — JIC nose sticks out; BSP and metric seats are cut inwards (Hose Company UK).']) + src('P4400', 'HOSECO')) +
      card('What’s most common in the UK — check in this order', '<ol class="steps"><li><b>BSP</b> (BSPP, plus BSPT on pipework) — UK and European machinery.</li><li><b>Metric 24° L/S</b> — European-built kit, e.g. German power packs and valves.</li><li><b>JIC 37°</b> — American-built machines; <b>ORFS</b> on many newer machines and some mini diggers.</li><li><b>NPT/NPTF</b> — equipment of US origin, US pneumatics and instruments.</li></ol>' + warn('⚠ Typical, not guaranteed. Based on a UK hose supplier’s guide and Parker’s notes on where each type is used; no survey of UK plant was found. Always measure.') + src('HOSECO', 'P4400')) +
      card('Size tables', D.FITS.map((F) => det(F.name, '<p class="note">' + F.std + ' · ' + F.angle + ' · Seal: ' + F.seal + (F.note ? '<br>' + F.note : '') + '</p>' + table(['Size', 'Dash', F.pitchMM ? 'Pitch mm' : 'TPI', 'Pitch mm', 'Male OD', 'Female ID'], F.rows.map((r) => [r.nom + (r.extra ? ' <span class="muted">' + r.extra + '</span>' : ''), r.dash || '—', F.pitchMM ? fmt(r.pitch, 2) : r.tpi, fmt(r.pitch, 3), fmt(r.m, 2), r.f == null ? '—' : fmt(r.f, 2) + (r.derivedF ? ' ⚠' : '')])))).join('') + src('P4400', 'P4100')) +
      card('Assembly torques (Parker published)', '<p class="note">Parker figures for Parker components: zinc-plated carbon steel, unlubricated, tolerance +10 %. Lubricate stainless steel and use the top of the range. Other makers’ figures differ — use theirs for their parts. Blank = no published torque found.</p>' +
        det('JIC 37° swivel nut (Triple-Lok)', table(['Dash', 'Thread', 'N·m', 'Flats (FFFT)'], D.TQ_JIC)) +
        det('ORFS swivel nut (O-Lok)', table(['Dash', 'Thread', 'N·m', 'Flats (FFWR)'], D.TQ_ORFS) + '<p class="note">⚠ The source table prints some thread sizes oddly (e.g. “1.1/16-16” on the −6 row); threads here follow the dash size.</p>') +
        det('BSPP port studs (ISO 1179), EO L series', table(['Thread', 'Form A washer', 'Form B cutting face', 'Form E ED-seal'], D.TQ_BSPP.map((r) => [r[0], r[1], r[2], r[3]]))) +
        det('Metric port studs, EO L series', table(['Thread', 'Form A washer', 'Form B cutting face', 'Form E ED-seal'], D.TQ_MPORT.map((r) => [r[0], r[1], r[2], r[3]]))) +
        det('SAE O-ring boss (UNF) port studs', table(['Thread', 'L non-adj.', 'L adjustable', 'S non-adj.', 'S adjustable'], D.TQ_UNF.map((r) => [r[0], r[1], r[2], r[3], r[4]]))) +
        det('NPT / NPTF — turns, not torque', table(['Thread', 'Turns from finger tight (TFFT)'], D.TQ_NPT)) +
        det('Metric 24° cone nuts (EO)', '<p>Parker assemble EO swivel nuts by <b>turns</b>: hand-tight, then a firm ¼ turn (1½ flats) for factory pre-assembled ends. No torque is published for these here — follow the EO assembly instructions.</p>') +
        det('BSP 60° cone hose nuts', '<p>No published torque found in the sources used — leave blank and use the hose-fitting maker’s figure.</p>') + src('P4100'));
  }
  function confusionsHTML() {
    const c = L.confusions();
    const lab = (x) => x.F.name.split(' (')[0] + ' ' + x.r.nom + (x.r.extra && x.F.pitchMM ? '' : '');
    const thr = (x) => (x.F.pitchMM ? fmt(x.r.pitch, 2) + ' mm' : x.r.tpi + ' TPI') + ', ' + fmt(x.r.m, 2) + ' mm';
    return '<p class="note">Worked out from the size tables: pairs from different families whose male thread OD is within 0.8 mm and pitch within 6 %. These won’t seal together even if they start to screw on. Classic ones: 5/8 BSP vs 7/8-14 JIC/ORB (same 14 TPI, 0.7 mm apart) and BSPT vs NPT at the same size.</p>' + det('Show all ' + c.length + ' look-alike pairs', table(['Looks like', 'Could be', 'OD diff.'], c.map((p) => [lab(p.a) + '<br><span class="muted">' + thr(p.a) + '</span>', lab(p.b) + '<br><span class="muted">' + thr(p.b) + '</span>', fmt(p.dd, 2) + ' mm']))) +
      '<p class="note">Thread angle also differs: BSP 55° vs NPT/UNF 60° — a 1/2" BSPT and 1/2" NPT both have 14 TPI (Parker).</p>' + src('P4400');
  }
  function fitResult() {
    const od = n('fi_od'), p = n('fi_p');
    if (!Number.isFinite(od)) return '<p class="note">Enter at least the thread diameter.</p>';
    const r = L.identify({ form: val('fi_form'), od, gender: val('fi_g'), pitch: p, punit: Number.isFinite(p) && p > 0 ? val('fi_pu') : 'none', seal: val('fi_seal') });
    if (!r.length) return errb('No match within tolerance. Re-measure (crests, not roots), check the pitch unit, or set seal and form to “Not sure”.');
    const top = r[0];
    let h = '<div class="matches">' + r.map((m, i) => '<div class="match' + (i === 0 ? ' top' : '') + '"><div class="mh"><b>' + m.F.name + ' ' + esc(m.r.nom) + '</b>' + (m.r.dash ? ' <span class="pill">' + m.r.dash + '</span>' : '') + ' <span class="grade g-' + m.grade.toLowerCase() + '">' + m.grade + '</span></div>' +
      '<div class="ms">' + (m.F.pitchMM ? 'M' + fmt(m.r.m, 0) + '×' + fmt(m.r.pitch, 2) : m.r.tpi + ' TPI (' + fmt(m.r.pitch, 3) + ' mm)') + ' · ' + (val('fi_g') === 'female' ? 'female ID ' : 'male OD ') + fmt(m.ref, 2) + ' mm (yours ' + fmt(od, 2) + ', Δ ' + fmt(m.dd, 2) + ')' + (m.r.extra ? ' · ' + m.r.extra : '') + '</div><div class="ms muted">' + m.F.seal + (m.r.derivedF && val('fi_g') === 'female' ? ' · ⚠ female ID calculated' : '') + '</div></div>').join('') + '</div>';
    const other = r.find((m) => m.F.id !== top.F.id && m.score > top.score * 0.5);
    if (other) h += warn('Close call between ' + top.F.name + ' and ' + other.F.name + '. Check the seal/seat angle and pitch to be sure.');
    if (!Number.isFinite(p)) h += '<p class="note">Add the pitch to narrow it down.</p>';
    return h + src('P4400');
  }

  // ======================= SHARED: SAFETY, SOURCES =======================
  function safety() {
    return card('Stored energy — isolate before you touch', ul([
      '<b>Pump off and locked off is not enough.</b> Pressure can stay trapped behind check valves, counterbalance valves, closed-centre spools and in accumulators.',
      '<b>Accumulators</b> stay charged after shutdown: dump to tank and prove zero on a gauge. The gas side stays at precharge — only competent people with the charging kit touch that (Rexroth).',
      '<b>Gravity loads</b>: lower or mechanically prop booms, rams and lids before opening any line. Never rely on a hydraulic valve to hold a load you work under.',
      '<b>Air receivers and pipework</b>: isolate, vent to zero, and lock the isolator. Air lines whip when a hose blows off — use whip restraints (Parker).',
      '<b>Test points</b>: connect the gauge hose to the gauge first, then to the coupling; separate at the coupling side (Rexroth).',
      '<b>Prove dead</b>: crack a fitting slowly with a rag over it, face away, and expect a spurt.',
    ]) + src('REX', 'PTH')) +
      card('Injection injuries', '<div class="errbox"><b>Seek hospital treatment immediately</b> for any suspected injection — even a tiny puncture. Tell A&amp;E it is a high-pressure injection injury. Delay can mean amputation (HSE).</div>' + ul(['HSE: serious injuries reported above 100 bar; may occur as low as 7 bar.', 'Harm comes from the jet damaging tissue and from the fluid’s toxicity (HSE).', 'Never search for leaks with your hand; use card or wood. Don’t look closely at pressurised hoses, especially near fittings (Parker).', 'Match replacement fittings to the original maker’s specification (HSE).']) + src('HSEINJ', 'PTH')) +
      card('PSSR 2000 — pressure systems', ul([
        'PSSR aims to prevent serious injury from <b>stored energy</b> if a pressure system fails (HSE).',
        'Covers compressed air and gases above <b>0.5 bar</b> above atmospheric, steam, and hot water above 110 °C — so air receivers, compressors and their pipework (HSE).',
        '<b>Hydraulic oil is not a relevant fluid</b>: HSE say hydraulic systems don’t store energy in the system so aren’t covered. ⚠ A gas-charged accumulator holds compressed nitrogen — check L122 or your competent person on whether it falls in scope.',
        'Before use, a <b>written scheme of examination (WSE)</b> must be in place and an examination done (HSE).',
        'The <b>competent person</b> draws up or certifies the WSE, examines to it, reports in writing, flags repairs and imminent danger, and agrees postponements. In-house competent persons must be independent of operations (HSE).',
        'The examination interval is set in the WSE by the competent person — don’t guess it.',
        'Users of hired kit (e.g. a site compressor) must make sure the WSE and certificate are current (HSE).',
      ]) + '<p class="note">HSE L122 (Approved Code of Practice) has the detail — free PDF linked in Sources.</p>' + src('HSEPSSR', 'L122')) +
      card('Receiver checks you can do', ul(['Data plate legible; safe working pressure known.', 'Safety valve fitted, sealed, and not isolatable from the receiver.', 'Pressure gauge working.', 'Drain working — water corrodes receivers from the inside.', 'No external corrosion, dents or unauthorised welding.', 'Current examination report available.']) + '<p class="note">⚠ General good practice, not a substitute for the WSE.</p>');
  }
  function sources() {
    return card('Sources', '<p class="note">Every figure in this app comes from one of these. ⚠ marks values that vary by maker, are derived, or that we couldn’t confirm — the note next to each says what to check.</p><ol class="srcs">' + D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>[' + s.id + ']</b> ' + esc(s.t) + '<br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>').join('') + '</ol>') +
      card('Known gaps', ul(['Full EN/ISO/SAE standards are paywalled, so hose and thread data come from makers’ catalogues.', 'Hose ratings are from one maker (Semperit); check the hose actually fitted.', 'Torques are Parker’s for Parker parts only; BSP 60° cone and metric 24° cone nuts have no torque here.', 'No UK survey of fitting types was found — the check order is typical, not guaranteed.', 'Leak flow at pressures other than 7 bar is an approximation.']));
  }

  // ======================= SHELL =======================
  const TABS = {
    hyd: [['principles', 'Principles', hPrinciples], ['components', 'Components', hComponents], ['hoses', 'Hoses', hHoses], ['fluids', 'Fluids', hFluids], ['calcs', 'Calcs', hCalcs], ['faults', 'Faults', hFaults], ['checks', 'Checklists', hChecks]],
    pne: [['principles', 'Air quality', pPrinciples], ['compressors', 'Compressors', pCompressors], ['blowers', 'Blowers', pBlowers], ['treatment', 'Treatment', pTreatment], ['hoses', 'Hoses', pHoses], ['calcs', 'Calcs', pCalcs], ['faults', 'Faults', pFaults]],
    shared: [['fittings', 'Fittings ID', fittings], ['safety', 'Safety', safety], ['sources', 'Sources', sources]],
  };
  function current() {
    const mode = S.mode === 'pne' ? 'pne' : 'hyd';
    const all = TABS[mode].concat(TABS.shared);
    let t = all.find((x) => x[0] === S.tab);
    if (!t) t = all[0];
    return { mode, t };
  }
  function renderNav() {
    const c = current();
    document.querySelectorAll('#hp-mode button').forEach((b) => b.classList.toggle('on', b.dataset.mode === c.mode));
    $('hp-nav').innerHTML = TABS[c.mode].map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c.t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
    $('hp-nav2').innerHTML = TABS.shared.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c.t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
  }
  function render() {
    renderNav();
    const c = current();
    $('hp-main').innerHTML = c.t[2]();
    if (c.t[0] === 'fittings') $('hp-fit').innerHTML = fitResult();
    if (c.t[0] === 'fluids') betaRes();
  }
  function betaRes() {
    const el = $('hp-beta'); if (!el) return;
    const b = n('bt_b'), x = n('bt_x');
    if (!Number.isFinite(b)) { el.innerHTML = '<p class="note">Example: β = 200 → 99.5 % efficient at that size.</p>'; return; }
    if (b < 1) { el.innerHTML = errb('β must be 1 or more.'); return; }
    el.innerHTML = big([['Efficiency', fmt((1 - 1 / b) * 100, 2) + ' %', Number.isFinite(x) ? 'for particles ≥ ' + fmt(x) + ' µm' : ''], ['Passes through', '1 in ' + fmt(b, 0), '']]);
  }
  function recalc(target) {
    const cardEl = target.closest('[data-calc]');
    if (cardEl) { const id = cardEl.dataset.calc; $('hp-res-' + id).innerHTML = CALC[id].calc(); return; }
    if (target.closest('#hp-main') && $('hp-fit')) $('hp-fit').innerHTML = fitResult();
    if ($('hp-beta')) betaRes();
  }
  function init() {
    if (!S.mode) S.mode = 'hyd';
    document.addEventListener('click', (e) => {
      const m = e.target.closest('#hp-mode button');
      if (m) { S.mode = m.dataset.mode; save(); render(); window.scrollTo(0, 0); return; }
      const t = e.target.closest('#hp-nav button, #hp-nav2 button');
      if (t) { S.tab = t.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
      const sg = e.target.closest('.seg[data-seg] button');
      if (sg) { S[sg.parentNode.dataset.seg] = sg.dataset.v; save(); render(); return; }
      const j = e.target.closest('[data-jump]');
      if (j) { e.preventDefault(); const el = document.querySelector('[data-calc="' + j.dataset.jump + '"]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const sl = e.target.closest('[data-src]');
      if (sl) { e.preventDefault(); S.tab = 'sources'; save(); render(); const el = $('src-' + sl.dataset.src); if (el) el.scrollIntoView({ block: 'center' }); return; }
      const rs = e.target.closest('[data-reset]');
      if (rs) { S['chk_' + rs.dataset.reset] = {}; save(); render(); return; }
    });
    document.addEventListener('input', (e) => {
      const k = e.target.dataset && e.target.dataset.k;
      if (!k) return;
      S[k] = e.target.value; save(); recalc(e.target);
    });
    document.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset && el.dataset.chk) { const key = 'chk_' + el.dataset.chk; S[key] = S[key] || {}; S[key][el.dataset.i] = el.checked; save(); return; }
      if (el.dataset && el.dataset.k) { S[el.dataset.k] = el.value; save(); recalc(el); }
    });
    render();
  }
  window.HydUI = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
