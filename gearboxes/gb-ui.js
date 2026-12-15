/* gb-ui.js — screens for Gearboxes (global GbUI). Storage key: gearboxes.state */
(function () {
  const D = window.GB_DATA, L = window.GbLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('gearboxes.state', {}) || {};
  const save = () => store.set('gearboxes.state', S);
  const DEF = {
    rt_z1: '17', rt_z2: '68', rt_z3: '', rt_z4: '', rt_n1: '1450', rt_n2: '',
    st_p: '5.5', st_n: '1450', st_i: '20', st_e: '96',
    pw_t: '700', pw_n: '72',
    sf_load: 'moderate', sf_h: '2', sf_fb: '1.4', sf_tr: '', sf_ta: '',
    gd_m: '3', gd_z1: '12', gd_z2: '24', gd_b: '0', gd_da: '', gd_z: '',
    ef_st: '2', wm_z1: '1', wm_m: '4', wm_d1: '40', wm_z2: '40', wm_n1: '1450', wm_p: '1.5', wm_mu: '',
    sl_d: '', sl_D: '', sl_b: '',
    kw_d: '45',
    al_n: '1480',
  };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const n = (k) => L.num(val(k));
  const bad = (...xs) => xs.some((x) => !Number.isFinite(x));

  // ---------- builders ----------
  const lh = (k, label, hint) => '<div class="lh"><label for="gb-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="decimal" autocomplete="off" id="gb-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const optList = (k, opts) => opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k)) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const sel = (k, label, opts, hint) => '<div class="field">' + lh(k, label, hint) + '<select id="gb-' + k + '" data-k="' + k + '">' + optList(k, opts) + '</select></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const steps = (arr) => '<details class="ref"><summary>Working</summary><div class="body"><ol class="steps">' + arr.map((s) => '<li>' + s + '</li>').join('') + '</ol></div></details>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0] + (s.t.split(' — ')[1] ? ' — ' + s.t.split(' — ')[1].split('(')[0].trim() : '')) + '</a>' : id; }).join('; ') + '</div>';
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const table = (head, rows, cls) => '<div class="scroll"><table class="data ' + (cls || '') + '"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' class="l"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const wtable = (head, rows) => '<div class="scroll"><table class="data how"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const ol = (items) => '<ol class="steps">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ol>';
  const det = (title, body, open) => '<details class="ref"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="body">' + body + '</div></details>';
  const tab = (t, label) => '<a href="#" data-tab="' + t + '">' + label + '</a>';
  const chk = (id, items) => '<div class="chk">' + items.map((t, i) => { const on = S['chk_' + id] && S['chk_' + id][i]; return '<label class="ck"><input type="checkbox" data-chk="' + id + '" data-i="' + i + '"' + (on ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('') + '</div><button type="button" class="btn" data-reset="' + id + '">Clear ticks</button>';

  // ---------- SVG helpers ----------
  const svg = (w, h, label, body, cls) => '<svg class="' + (cls || 'dia') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  const tx = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || '#1d2733') + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle">' + s + '</text>'; };
  const B = '#0b5cad', K = '#1d2733', AMB = '#e08a00', OIL = '#cfe2f7', GR = '#e3e8ee', MID = '#8a97a6';
  const ln = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linecap="round"/>';
  const rc = (x, y, w, h, st) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (st && st.rx ? ' rx="' + st.rx + '"' : '') + ' fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const ci = (x, y, r, st) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const pg = (pts, st) => '<polygon points="' + pts + '" fill="' + ((st && st.f) || K) + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 1.5) + '" stroke-linejoin="round"/>';
  const pa = (d, st) => '<path d="' + d + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>';
  // gear drawn as a toothed ring (simple, not to scale)
  function gearShape(cx, cy, r, teeth, st) {
    st = st || {}; const ro = r, ri = r - Math.max(4, r * 0.14); let d = '';
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * 2 * Math.PI, a1 = a0 + Math.PI / teeth * 0.45, a2 = a0 + Math.PI / teeth * 1.0, a3 = a0 + Math.PI / teeth * 1.45, a4 = a0 + 2 * Math.PI / teeth;
      const p = (a, rr) => (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
      d += (i === 0 ? 'M' : 'L') + p(a0, ri) + 'L' + p(a1, ro) + 'L' + p(a2, ro) + 'L' + p(a3, ri) + 'L' + p(a4, ri);
    }
    return '<path d="' + d + 'Z" fill="' + (st.f || '#fff') + '" stroke="' + (st.c || K) + '" stroke-width="' + (st.w || 1.8) + '" stroke-linejoin="round"/>' + ci(cx, cy, Math.max(3, r * 0.18), { f: '#fff', c: st.c || K, w: 1.5 });
  }
  const arrowR = (x, y, c) => pg((x) + ',' + (y) + ' ' + (x - 8) + ',' + (y - 5) + ' ' + (x - 8) + ',' + (y + 5), { f: c || AMB, c: c || AMB });
  const arrowD = (x, y, c) => pg((x) + ',' + (y) + ' ' + (x - 5) + ',' + (y - 8) + ' ' + (x + 5) + ',' + (y - 8), { f: c || AMB, c: c || AMB });

  // ---------- diagrams ----------
  const DIA = {
    helical() {
      let b = gearShape(110, 102, 34, 14, { f: '#eef3f9' }) + gearShape(214, 102, 66, 28, { f: '#fff' });
      b += rc(92, 180, 36, 24, { f: GR, w: 1.5 }) + rc(178, 180, 72, 24, { f: GR, w: 1.5 });
      for (let i = 0; i < 4; i++) b += ln(96 + i * 9, 202, 102 + i * 9, 182, { w: 1.2, c: MID });
      for (let i = 0; i < 8; i++) b += ln(182 + i * 9, 182, 188 + i * 9, 202, { w: 1.2, c: MID });
      b += tx(90, 16, 'Pinion (input)', { size: 12 }) + tx(250, 16, 'Wheel (output)', { size: 12 });
      b += tx(165, 224, 'Parallel shafts · angled (helical) teeth', { size: 12, w: 500 });
      return svg(330, 236, 'Helical gear pair: small pinion driving a larger wheel on a parallel shaft', b);
    },
    bevel() {
      let b = '';
      // input shaft horizontal from left, bevel pinion, crown wheel vertical, output shaft down
      b += rc(20, 82, 90, 14, { f: GR, w: 1.5 }) + tx(65, 68, 'Input', { size: 12 });
      b += pg('110,66 140,52 140,126 110,112', { f: '#eef3f9', c: K, w: 1.8 });
      b += pg('140,40 250,40 236,58 154,58', { f: '#fff', c: K, w: 1.8 });
      b += rc(186, 58, 14, 110, { f: GR, w: 1.5 }) + tx(250, 140, 'Output', { size: 12, anchor: 'start' }) + ln(204, 140, 244, 140, { w: 1, c: MID });
      b += tx(196, 24, 'Bevel wheel', { size: 12 }) + tx(84, 140, 'Bevel pinion', { size: 12 });
      b += tx(165, 192, 'Shafts at 90° · usually helical stages follow', { size: 12, w: 500 });
      return svg(330, 206, 'Bevel-helical: bevel pinion turns drive through 90 degrees', b);
    },
    worm() {
      let b = gearShape(165, 80, 58, 26, { f: '#fff' });
      b += rc(60, 140, 210, 26, { rx: 6, f: '#eef3f9', w: 1.8 });
      for (let i = 0; i < 11; i++) b += ln(74 + i * 18, 166, 86 + i * 18, 140, { w: 1.4, c: K });
      b += rc(20, 146, 40, 14, { f: GR, w: 1.5 }) + rc(270, 146, 40, 14, { f: GR, w: 1.5 });
      b += tx(165, 190, 'Worm (input) under the wheel · shafts cross at 90°', { size: 12, w: 500 });
      b += tx(270, 22, 'Wormwheel', { size: 12 }) + tx(270, 38, '(bronze rim)', { size: 11, w: 500, fill: '#5d6b7a' });
      return svg(330, 204, 'Worm and wormwheel: the worm turns the wheel at right angles', b);
    },
    planetary() {
      let b = ci(165, 98, 82, { f: '#eef3f9', w: 2 }) + ci(165, 98, 70, { f: '#fff', w: 1.5 });
      b += gearShape(165, 98, 22, 10, { f: '#dbe8f6' });
      [[165, 52], [205, 121], [125, 121]].forEach((p) => { b += gearShape(p[0], p[1], 22, 10, { f: '#fff' }); });
      b += pa('M165 52 L205 121 L125 121 Z', { c: AMB, w: 1.5, dash: '4 3' });
      b += tx(165, 98 + 34, 'Sun', { size: 11 });
      b += tx(290, 30, 'Ring (fixed)', { size: 12, anchor: 'end' });
      b += tx(40, 30, 'Planets', { size: 12, anchor: 'start' });
      b += tx(165, 196, 'Carrier (dashed) is the output', { size: 12, w: 500 });
      return svg(330, 208, 'Planetary stage: sun gear in the middle, three planets, fixed ring gear, carrier output', b);
    },
    shaftmount() {
      let b = rc(90, 40, 120, 100, { rx: 10, f: '#eef3f9', w: 2 });
      b += ci(150, 108, 18, { f: '#fff', w: 2 }) + ci(150, 108, 7, { f: GR, w: 1.5 });
      b += rc(30, 102, 240, 12, { f: GR, w: 1.2, dash: '5 3' });
      b += tx(150, 152, 'Hollow output bore on the driven shaft', { size: 11, w: 500 });
      b += ln(210, 60, 262, 60, { w: 4 }) + ci(266, 60, 5, { f: '#fff', w: 2 }) + ln(266, 65, 266, 112, { w: 3, c: AMB });
      b += rc(252, 112, 28, 10, { f: GR, w: 1.5 });
      b += tx(256, 28, 'Torque arm', { size: 12 });
      b += rc(110, 14, 50, 26, { f: '#fff', w: 1.5 }) + tx(135, 27, 'Motor', { size: 11 });
      b += tx(150, 190, 'Box hangs on the shaft; the arm stops it turning', { size: 12, w: 500 });
      return svg(330, 204, 'Shaft-mounted gearbox hung on the driven shaft with a torque arm', b);
    },
    section() {
      let b = rc(30, 30, 270, 150, { rx: 10, f: '#fbfcfe', w: 2.2 });
      b += rc(32, 132, 266, 46, { f: OIL, w: 0 }) + tx(165, 165, 'Oil sump', { size: 11, fill: B });
      b += rc(8, 70, 292, 10, { f: GR, w: 1.4 }) + rc(30, 120, 300, 10, { f: GR, w: 1.4 });
      b += rc(120, 52, 18, 46, { f: '#fff', w: 1.6 }) + rc(150, 88, 44, 74, { f: '#fff', w: 1.6 });
      [[46, 75], [276, 75], [46, 125], [276, 125]].forEach((p) => { b += rc(p[0] - 9, p[1] - 11, 18, 22, { f: '#dbe8f6', w: 1.4 }) + ci(p[0], p[1], 4, { f: '#fff', w: 1 }); });
      b += rc(26, 68, 6, 14, { f: AMB, c: AMB, w: 0 }) + rc(298, 118, 6, 14, { f: AMB, c: AMB, w: 0 });
      b += rc(236, 20, 20, 10, { f: GR, w: 1.4 }) + ln(246, 20, 246, 12, { w: 2 });
      b += ci(40, 180, 5, { f: AMB, c: AMB });
      b += tx(14, 58, 'Input', { size: 11, anchor: 'start' }) + tx(320, 146, 'Output', { size: 11, anchor: 'end' });
      b += tx(129, 42, 'Pinion', { size: 11 }) + tx(194, 64, 'Wheel', { size: 11 });
      b += tx(232, 8, 'Breather', { size: 11, anchor: 'end' });
      b += tx(78, 98, 'Bearings', { size: 11 }) + tx(56, 196, 'Drain / magnetic plug', { size: 11, anchor: 'start' });
      b += tx(250, 98, 'Seals (amber)', { size: 11 });
      return svg(330, 206, 'Single-stage gearbox section: input and output shafts, pinion and wheel, bearings, seals, breather, drain plug and oil sump', b);
    },
    seal(s) {
      // half-section of a lip seal; s = true for dust lip
      let b = rc(20, 150, 290, 14, { f: GR, w: 1.4 }) + tx(165, 178, 'Shaft', { size: 11 });
      b += rc(20, 20, 290, 26, { f: '#eef3f9', w: 1.4 }) + tx(165, 33, 'Housing bore', { size: 11 });
      b += pa('M120 46 L210 46 L210 118 L194 118 L194 60 L136 60 L136 100 L120 100 Z', { f: '#cfd8e3', c: K, w: 1.6 });
      b += pa('M118 46 L212 46 L212 64 L118 64 Z', { f: '#3d4a59', c: K, w: 1.2 });
      b += pa('M194 100 L176 150 L168 150 L180 100 Z', { f: '#3d4a59', c: K, w: 1.2 });
      b += ci(196, 132, 7, { f: '#fff', c: AMB, w: 2 });
      if (s) b += pa('M136 96 L126 150 L120 150 L130 96 Z', { f: '#3d4a59', c: K, w: 1.2 });
      b += tx(260, 92, 'Oil side', { size: 12, fill: B }) + tx(60, 92, 'Air side', { size: 12 });
      b += tx(250, 132, 'Spring', { size: 11, anchor: 'start', fill: '#a05a00' });
      b += ln(204, 132, 246, 132, { w: 1, c: MID });
      if (s) b += tx(70, 124, 'Dust lip', { size: 11 }) + ln(96, 124, 124, 132, { w: 1, c: MID });
      b += tx(172, 196, (s ? 'Type AS: main lip + dust lip' : 'Type A: one sealing lip'), { size: 12, w: 500 });
      return svg(330, 208, s ? 'Lip seal type AS half-section with sealing lip, garter spring and dust lip' : 'Lip seal type A half-section with one sealing lip and garter spring', b);
    },
    keyway() {
      let b = ci(150, 112, 70, { f: '#eef3f9', w: 2 });
      b += ci(150, 112, 94, { w: 1.4, c: MID, dash: '5 4' });
      b += rc(136, 30, 28, 22, { f: '#fff', w: 1.5 });
      b += rc(136, 42, 28, 24, { f: AMB, c: K, w: 1.5 });
      b += ln(118, 42, 118, 66, { w: 1, c: MID }) + tx(104, 54, 't1', { size: 12 });
      b += ln(182, 30, 182, 42, { w: 1, c: MID }) + tx(198, 36, 't2', { size: 12 });
      b += ln(136, 76, 164, 76, { w: 1, c: MID }) + tx(150, 88, 'b', { size: 12 });
      b += tx(252, 24, 'Hub', { size: 12, fill: '#5d6b7a' }) + tx(150, 140, 'Shaft d', { size: 12 });
      b += tx(268, 72, 'Key b × h', { size: 12, fill: '#a05a00' });
      b += tx(150, 202, 't1 = into shaft · t2 = into hub', { size: 12, w: 500 });
      return svg(310, 214, 'Shaft cross-section with parallel key: key width b, shaft keyway depth t1, hub keyway depth t2', b);
    },
    gearDims() {
      let b = gearShape(100, 100, 56, 18, { f: '#fff' }) + gearShape(212, 100, 56 * 0.95, 18, { f: '#fff' });
      b += ci(100, 100, 50, { c: B, w: 1.2, dash: '4 3' });
      b += ln(100, 100, 212, 100, { c: AMB, w: 1.5 });
      b += tx(156, 90, 'a', { size: 13, fill: '#a05a00' });
      b += tx(155, 174, 'dashed: d = reference (pitch) circle', { size: 11, fill: B, w: 500 });
      b += tx(155, 192, 'da = tip (outside) diameter', { size: 11, w: 500 });
      return svg(310, 204, 'Two gears in mesh: centre distance a, pitch circle d and tip diameter da', b);
    },
    align() {
      let b = '';
      // rim-and-face
      b += tx(82, 14, 'Rim and face', { size: 12 });
      b += rc(10, 54, 54, 16, { f: GR, w: 1.2 }) + rc(64, 34, 14, 56, { f: '#eef3f9', w: 1.5 }) + rc(86, 34, 14, 56, { f: '#eef3f9', w: 1.5 }) + rc(100, 54, 54, 16, { f: GR, w: 1.2 });
      b += ln(70, 34, 70, 24, { w: 2, c: MID }) + ln(70, 24, 104, 24, { w: 2, c: MID });
      b += ci(108, 30, 6, { f: '#fff', c: B, w: 2 }) + tx(130, 104, 'rim', { size: 11, fill: B });
      b += ci(92, 96, 6, { f: '#fff', c: AMB, w: 2 }) + tx(66, 110, 'face', { size: 11, fill: '#a05a00' });
      // reverse indicator
      b += tx(244, 14, 'Reverse indicator', { size: 12 });
      b += rc(176, 54, 50, 16, { f: GR, w: 1.2 }) + rc(226, 34, 14, 56, { f: '#eef3f9', w: 1.5 }) + rc(248, 34, 14, 56, { f: '#eef3f9', w: 1.5 }) + rc(262, 54, 50, 16, { f: GR, w: 1.2 });
      b += ln(232, 34, 232, 26, { w: 2, c: MID }) + ln(232, 26, 266, 26, { w: 2, c: MID }) + ci(266, 32, 5, { f: '#fff', c: B, w: 2 });
      b += ln(256, 90, 256, 98, { w: 2, c: MID }) + ln(256, 98, 222, 98, { w: 2, c: MID }) + ci(222, 92, 5, { f: '#fff', c: B, w: 2 });
      b += tx(244, 116, 'two rim readings', { size: 11, fill: B });
      b += tx(165, 140, 'Clocks read every 90° as the shafts turn together', { size: 11, w: 500 });
      return svg(330, 152, 'Rim and face method uses one rim and one face dial; reverse indicator uses a rim dial on each hub', b);
    },
    contact() {
      const box = (x, label, area) => { let b = rc(x, 30, 64, 92, { f: '#fff', w: 1.6 }); b += rc(area[0] + x, area[1], area[2], area[3], { f: '#2a64b8', c: '#2a64b8', w: 0 }); b += tx(x + 32, 138, label[0], { size: 11 }) + tx(x + 32, 154, label[1], { size: 11, w: 500, fill: '#5d6b7a' }); return b; };
      let b = tx(165, 14, 'Blue marking on a tooth flank (tip at top)', { size: 12 });
      b += box(10, ['Even', 'good'], [10, 50, 44, 50]);
      b += box(90, ['One end', 'misaligned'], [4, 46, 20, 60]);
      b += box(170, ['Near tip', 'check'], [8, 36, 48, 20]);
      b += box(250, ['Near root', 'check'], [8, 96, 48, 20]);
      return svg(330, 166, 'Contact patterns: centred and even is good; one end only suggests misalignment; tip-only or root-only patterns need checking', b);
    },
  };

  // ======================= PRINCIPLES =======================
  function principles() {
    const types = [
      ['Helical (inline or parallel-shaft)', DIA.helical(), ['Teeth cut at an angle, so several teeth share the load at once: smoother and quieter than straight-cut spur gears.', 'The angle makes an axial (end) thrust, which the bearings must take.', 'SEW quotes about 98 % efficiency for one stage, 97 % for two and 96 % for three stages.', 'Usual choice for pump, conveyor and screen drives where the motor can sit in line or alongside.'], ['SEWEFF']],
      ['Bevel-helical (right-angle)', DIA.bevel(), ['A bevel pair turns the drive through 90°, then helical stages give the rest of the reduction.', 'High efficiency like a helical box, in a right-angle package (SEW’s K series is this type, rated with the R/F family).', 'Bevel pinion position is set with shims at build; rebuilding needs the marked mounting distance (see Maintenance).'], ['SEWEFF', 'GT']],
      ['Worm (and helical-worm)', DIA.worm(), ['A screw-like worm drives a wheel at 90°. Big reduction in one stage, compact, quiet.', 'Sliding contact makes heat and loses power: efficiency runs from about 98 % at the lowest ratios down to about 20 % at the highest.', 'New worm units run below rated efficiency for roughly the first 48 hours (run-in).', 'High-ratio worms tend to self-lock, but never rely on that as a brake or hoist hold.'], ['RMWORM', 'SEWEFFSW', 'SEWRUN']],
      ['Planetary (epicyclic)', DIA.planetary(), ['Sun gear in the middle drives several planets that run inside a ring gear. The planet carrier is usually the output.', 'Load is shared between planets, so a lot of torque fits in a small, inline package.', 'Common on high-torque, low-speed drives such as large mixers and slewing drives.'], []],
      ['Shaft-mounted', DIA.shaftmount(), ['A hollow output bore slides straight onto the driven shaft (keyed, or clamped with a shrink disc) — no output coupling or alignment needed.', 'A torque arm stops the box turning. It must let the box float a little; do not bolt it rigid.', 'Typical on conveyors, screens and some mixers where there is no room for a coupling.'], []],
    ];
    let h = card('What a gearbox does', '<p>A gearbox swaps speed for torque. A 1450 rpm motor through a 20 : 1 box gives about 72 rpm at the output with roughly 20 times the torque, less the losses. Ratio (i) = input speed ÷ output speed = driven teeth ÷ driver teeth (multiplied together for each stage).</p>' +
      '<p>The nameplate is the first place to look: ratio i, output speed n2, output torque (M2 or T2), service factor fB, mounting position, oil grade and oil quantity are normally all on it.</p>' +
      '<div class="jump">' + tab('calcs', 'Ratio and torque calcs') + tab('oil', 'Oil grades') + tab('keys', 'Key sizes') + '</div>');
    h += types.map((t) => card(t[0], t[1] + ul(t[2]) + (t[3].length ? src(...t[3]) : '<div class="src">General description in our own words; no figures quoted.</div>'))).join('');
    h += card('Quick comparison', wtable(['Type', 'Shafts', 'Good for', 'Watch for'], [
      ['Helical', 'Parallel or inline', 'Efficiency, long life, pumps and conveyors', 'End thrust on bearings'],
      ['Bevel-helical', '90°', 'Right-angle drives at high efficiency', 'Bevel set-up (shims) on rebuild'],
      ['Worm', '90°', 'Big ratio in one stage, compact', 'Heat, lower efficiency, bronze wheel wear, oil grade'],
      ['Planetary', 'Inline', 'High torque in a small space', 'Planet bearings, oil level and cooling'],
      ['Shaft-mounted', 'On the driven shaft', 'No coupling to align', 'Torque arm condition, bore fretting'],
    ]));
    h += card('Makers you’ll meet (UK water sites)', ul([
      '<b>SEW-EURODRIVE</b>: geared motors in series letters — R helical inline, F parallel-shaft helical, K helical-bevel, S helical-worm, W SPIROPLAN right-angle. Lubricant tables are published per series.',
      '<b>Flender</b>: large industrial helical and bevel-helical units, and couplings.',
      '<b>David Brown / Radicon</b>: long-standing UK maker of worm, helical and bevel-helical units; older Radicon worm boxes are still common on plant.',
      '<b>Bonfiglioli</b>: helical, bevel-helical, worm and planetary units and geared motors.',
      '<b>NORD</b>: helical, parallel-shaft, bevel and worm geared motors.',
    ]) + '<p class="note">⚠ Range names change over time. Always take the full type code and serial from the nameplate when ordering parts or oil.</p>' + src('SEWLUB'));
    h += card('Water industry uses', wtable(['Duty', 'Typical drive', 'What to watch'], [
      ['Mixers (anoxic tanks, sludge)', 'Helical or planetary, often submersible geared mixers or top-entry on a tank', 'Shock from ragging; seal condition; thrust bearings on vertical shafts'],
      ['Surface aerators', 'Vertical-shaft right-angle or planetary unit carrying the rotor', 'Thrust and overhung load on the output; oil level and water ingress'],
      ['Progressive cavity pump drives (Mono, Seepex)', 'Helical inline or bevel-helical geared motor', 'High starting torque on thick sludge; correct rotation; coupling and alignment'],
      ['Screens (bar, band, drum, screw)', 'Shaft-mounted, worm or bevel-helical units', 'Jamming shocks; torque arm and shear pin or overload device; washwater on seals'],
    ]) + '<h3>Service factors for these duties (AGMA-style)</h3>' +
      table(['Application', 'Up to 3 h/day', '3–10 h/day', 'Over 10 h/day'], D.SF_APPS.filter((a) => /Sewage|Clarif|Agitat|Pumps|Screens/.test(a[0])).map((a) => [a[0], a[1] === null ? '—' : fmt(a[1]), a[2] === null ? '—' : fmt(a[2]), a[3] === null ? '—' : fmt(a[3])])) +
      warn('⚠ Partial: this table is one gearbox maker’s AGMA-style list. Surface aerators and progressive cavity pumps are not listed in it; use the gearbox maker’s own selection data for those.') + src('AGMASF'));
    return h;
  }

  // ======================= COMPONENTS =======================
  function components() {
    let h = card('Inside a gearbox', DIA.section() + '<p class="note">Simplified single-stage layout, not to scale.</p>');
    h += card('Gears', ul(['<b>Pinion</b> is the smaller gear (usually the driver); <b>wheel</b> or gear is the larger one.', '<b>Module (m)</b> sets tooth size in metric gears: reference diameter = teeth × module. Older UK and US gears may be in diametral pitch (DP) instead.', 'Helical gears in a pair have opposite hands (one left-hand, one right-hand) on parallel shafts.', 'Worm wheels are usually bronze on a hardened steel worm; the bronze is the part designed to wear.']) + '<div class="jump">' + tab('calcs', 'Module and PCD calc') + '</div>' + src('KHK', 'KHKMOD', 'RMWORM'));
    h += card('Shafts', ul(['Input (high-speed) shaft: small diameter, low torque. Output (low-speed) shaft: big diameter, high torque.', 'Check the seal running surface for grooves; a worn track will leak even with a new seal (see Seals).', 'Overhung load from belts, sprockets or pinions bends the shaft and loads the bearings; keep pulleys as close to the housing as possible and stay within the maker’s overhung load rating.']));
    h += card('Bearings', ul(['Taper roller bearings are common where helical or bevel gears make end thrust; they are set with shims for a small endfloat or preload.', 'Ball and cylindrical roller bearings carry radial load on lighter shafts.', 'Bearings usually share the gear oil; contamination in the oil damages bearings first, and gear damage often follows bearing failure.']) + '<div class="jump"><a href="../bearings/">Open the Bearings app</a></div>' + src('ML'));
    h += card('Seals', ul(['Lip seals (radial shaft seals) on each shaft end keep oil in and dirt out.', 'Some units add a V-ring or labyrinth in front of the lip seal on dirty duties.', 'Joints between case halves use gasket or liquid sealant; use what the maker specifies.']) + '<div class="jump">' + tab('seals', 'Lip seal guide and size finder') + '</div>');
    h += card('Breathers and plugs', ul(['The <b>breather</b> lets air out as the oil heats and back in as it cools. A blocked breather pressurises the case and pushes oil past the seals.', 'On wet or dirty sites a <b>desiccant breather</b> dries and filters the incoming air.', 'Fill, level and drain plugs move with the <b>mounting position</b>; the breather must be at the top in the actual position the box is fitted.', 'A <b>magnetic drain plug</b> collects steel wear particles — check it at every oil change.']) + src('CF'));
    h += card('Backstops', ul(['A backstop (holdback) lets the shaft turn one way only. Used on inclined conveyors, screw lifts and some pumps to stop run-back when stopped.', 'Check the rotation direction before first start: running a backstop the wrong way can destroy it instantly.', 'Some backstops have their own lubrication requirements — check the maker’s manual before changing oil type.']));
    h += card('Keys and shaft fixings', ul(['Parallel keys transmit torque from shaft to hub through their sides, not the top.', 'Hollow-shaft boxes may use a key, a shrink disc (clamp collar) or splines.', 'Fit a key so it can be removed; heavy fretting (red-brown dust) at a key means movement between parts.']) + '<div class="jump">' + tab('keys', 'Key and keyway table') + '</div>' + src('RMKEY'));
    return h;
  }

  // ======================= CALCS =======================
  const CALC = {
    ratio: {
      t: 'Ratio',
      body: () => '<p class="note">From teeth (one or two stages) or from speeds. Leave unused boxes empty.</p><div class="row2">' + inp('rt_z1', 'Stage 1 driver teeth') + inp('rt_z2', 'Stage 1 driven teeth') + '</div><div class="row2">' + inp('rt_z3', 'Stage 2 driver teeth', 'optional') + inp('rt_z4', 'Stage 2 driven teeth', 'optional') + '</div><div class="row2">' + inp('rt_n1', 'Input speed', 'rpm') + inp('rt_n2', 'Output speed', 'rpm, optional') + '</div>',
      calc() {
        const z1 = n('rt_z1'), z2 = n('rt_z2'), z3 = n('rt_z3'), z4 = n('rt_z4'), n1 = n('rt_n1'), n2 = n('rt_n2');
        const out = [];
        let i = NaN;
        if (!bad(z1, z2) && z1 > 0 && z2 > 0) { i = z2 / z1; if (!bad(z3, z4) && z3 > 0 && z4 > 0) i *= z4 / z3; }
        if (Number.isFinite(i)) out.push(['Ratio from teeth', fmt(i, 3) + ' : 1', Number.isFinite(n1) && n1 > 0 ? 'output ≈ ' + fmt(n1 / i, 1) + ' rpm' : '']);
        if (!bad(n1, n2) && n1 > 0 && n2 > 0) out.push(['Ratio from speeds', fmt(n1 / n2, 3) + ' : 1', 'motor slip makes this a little off the nameplate']);
        if (!out.length) return errb('Enter driver and driven teeth, or input and output speeds.');
        return big(out) + steps(['Ratio per stage = driven teeth ÷ driver teeth.', 'Total ratio = stage ratios multiplied together.', 'Output speed = input speed ÷ total ratio.']);
      },
    },
    speed: {
      t: 'Output speed and torque',
      body: () => '<div class="row2">' + inp('st_p', 'Motor power', 'kW') + inp('st_n', 'Motor speed', 'rpm (nameplate)') + '</div><div class="row2">' + inp('st_i', 'Gearbox ratio i') + inp('st_e', 'Efficiency', '% (see Efficiency below)') + '</div>',
      calc() {
        const p = n('st_p'), n1 = n('st_n'), i = n('st_i'), e = n('st_e');
        if (bad(p, n1, i, e) || p <= 0 || n1 <= 0 || i <= 0) return errb('Enter power, speed and ratio above zero.');
        if (e <= 0 || e > 100) return errb('Efficiency must be between 0 and 100 %.');
        const n2 = n1 / i, t1 = L.torque(p, n1), t2 = t1 * i * e / 100;
        return big([['Output speed', fmt(n2, 1) + ' rpm', ''], ['Output torque', fmt(t2, 0) + ' Nm', 'at full motor power'], ['Motor torque', fmt(t1, 1) + ' Nm', ''], ['Power at output', fmt(p * e / 100, 2) + ' kW', fmt(p * (1 - e / 100), 2) + ' kW lost as heat']]) +
          steps(['n2 = n1 ÷ i = ' + fmt(n1) + ' ÷ ' + fmt(i) + ' = ' + fmt(n2, 1) + ' rpm.', 'Motor torque T1 = 9550 × P ÷ n1 = 9550 × ' + fmt(p) + ' ÷ ' + fmt(n1) + ' = ' + fmt(t1, 1) + ' Nm (9550 ≈ 60 000 ÷ 2π).', 'Output torque T2 = T1 × i × η = ' + fmt(t1, 1) + ' × ' + fmt(i) + ' × ' + fmt(e / 100, 2) + ' = ' + fmt(t2, 0) + ' Nm.']) +
          '<p class="note">The real load torque is often less than full motor torque; use a clamp-meter power reading for a truer figure. Starting torque on a DOL start can be well above running torque.</p>';
      },
    },
    power: {
      t: 'Power from torque and speed',
      body: () => '<div class="row2">' + inp('pw_t', 'Torque', 'Nm') + inp('pw_n', 'Speed', 'rpm') + '</div>',
      calc() {
        const t = n('pw_t'), r = n('pw_n');
        if (bad(t, r) || t <= 0 || r <= 0) return errb('Enter torque and speed above zero.');
        const p = L.power(t, r);
        return big([['Power', fmt(p, 2) + ' kW', ''], ['In horsepower', fmt(p / 0.7457, 2) + ' hp', '1 hp = 0.7457 kW']]) + steps(['P = T × n ÷ 9550 = ' + fmt(t) + ' × ' + fmt(r) + ' ÷ 9550 = ' + fmt(p, 2) + ' kW.']);
      },
    },
    sf: {
      t: 'Service factor',
      body: () => '<p class="note">Required factor from load type and running hours, then compare with the gearbox. Use the application list on the Principles tab where your duty is listed.</p><div class="row2">' +
        sel('sf_load', 'Load type', [['uniform', 'Uniform'], ['moderate', 'Moderate shock'], ['heavy', 'Heavy shock'], ['extreme', 'Extreme shock']]) +
        sel('sf_h', 'Running time', [['0', 'Up to 3 h/day'], ['1', '3–10 h/day'], ['2', 'Over 10 h/day']]) + '</div><div class="row2">' +
        inp('sf_fb', 'Nameplate fB', 'optional') + inp('sf_tr', 'Rated output torque', 'Nm, optional') + '</div>' + inp('sf_ta', 'Actual output torque', 'Nm, optional (from the speed and torque calc)'),
      calc() {
        const ld = val('sf_load'), hi = Number(val('sf_h')), req = (D.SF_LOAD[ld] || D.SF_LOAD.moderate)[hi];
        const fb = n('sf_fb'), tr = n('sf_tr'), ta = n('sf_ta');
        const items = [['Required (motor drive)', fmt(req, 2), 'AGMA-style table']];
        let verdict = '';
        let have = NaN, how = '';
        if (!bad(tr, ta) && tr > 0 && ta > 0) { have = tr / ta; how = 'rated ÷ actual torque'; }
        else if (Number.isFinite(fb) && fb > 0) { have = fb; how = 'nameplate fB'; }
        if (Number.isFinite(have)) {
          items.push(['Gearbox has', fmt(have, 2), how]);
          verdict = have >= req ? '<div class="note" style="color:var(--good);font-weight:600">✔ Meets the required factor.</div>' : errb('Below the required factor: expect shorter life. Check the duty with the gearbox maker.');
        }
        return big(items) + verdict + warn('⚠ SEW and other makers use their own fB charts that also count starts per hour and load inertia (load classes I–III). Where the maker’s chart exists, it overrides this table.') + src('AGMASF', 'SEWSF');
      },
    },
    gear: {
      t: 'Gear module, PCD and centre distance',
      body: () => DIA.gearDims() + '<div class="row3">' + inp('gd_m', 'Module m', 'mm (normal module if helical)') + inp('gd_z1', 'Pinion teeth z1') + inp('gd_z2', 'Wheel teeth z2') + '</div>' + inp('gd_b', 'Helix angle β', 'degrees, 0 for spur') +
        '<h3>Find the module of a spur gear</h3><div class="row2">' + inp('gd_da', 'Measured tip diameter', 'mm, outside of teeth') + inp('gd_z', 'Number of teeth') + '</div><div id="gb-res-gear2"></div>',
      calc() {
        const m = n('gd_m'), z1 = n('gd_z1'), z2 = n('gd_z2'), b = Number.isFinite(n('gd_b')) ? n('gd_b') : 0;
        let h = '';
        if (bad(m, z1, z2) || m <= 0 || z1 <= 0 || z2 <= 0) h = errb('Enter module and both tooth counts.');
        else if (b < 0 || b >= 45) h = errb('Helix angle should be between 0 and 45°.');
        else {
          const g = L.gearDims(m, z1, z2, b);
          h = big([['Pinion PCD d1', fmt(g.d1, 2) + ' mm', 'tip ' + fmt(g.da1, 2) + ' · root ' + fmt(g.df1, 2)], ['Wheel PCD d2', fmt(g.d2, 2) + ' mm', 'tip ' + fmt(g.da2, 2) + ' · root ' + fmt(g.df2, 2)], ['Centre distance a', fmt(g.a, 2) + ' mm', 'standard gears, no profile shift'], ['Ratio', fmt(g.ratio, 3) + ' : 1', 'tooth depth ' + fmt(g.h, 2) + ' mm']]) +
            steps(['d = z × m' + (b ? ' ÷ cos β (helical)' : '') + '.', 'Tip diameter da = d + 2m; root diameter df = d − 2.5m; whole depth = 2.25m.', 'Centre distance a = (d1 + d2) ÷ 2.']) +
            '<p class="note">⚠ Profile-shifted gears (common in gearboxes) have a different centre distance and tip diameter; measure the actual centres.</p>';
        }
        const da = n('gd_da'), z = n('gd_z');
        let h2 = '';
        if (!bad(da, z) && da > 0 && z > 2) {
          const mm = L.moduleFromTip(da, z), nm = L.nearestModule(mm);
          h2 = big([['Module (calc)', fmt(mm, 3), 'm = da ÷ (z + 2)'], ['Nearest standard', fmt(nm[0], nm[0] < 1 ? 2 : 3).replace(/0+$/, '').replace(/\.$/, ''), 'series ' + nm[1] + (nm[1] === 'II' ? ' (second choice)' : ' (preferred)')]]) +
            (Math.abs(mm - nm[0]) / nm[0] > 0.04 ? warn('⚠ More than 4 % from a standard module: it may be helical, profile-shifted, worn, or a DP (inch) gear. DP = 25.4 ÷ module; this one would be about ' + fmt(25.4 / mm, 1) + ' DP.') : '');
        }
        setTimeout(() => { const el = $('gb-res-gear2'); if (el) el.innerHTML = h2 + src('KHK', 'KHKMOD'); }, 0);
        return h;
      },
    },
    eff: {
      t: 'Efficiency (helical and worm)',
      body: () => '<h3>Helical, parallel-shaft and bevel-helical</h3>' + sel('ef_st', 'Number of gear stages', [['1', '1 stage'], ['2', '2 stages'], ['3', '3 stages']]) + '<div id="gb-res-eff1"></div>' +
        '<h3>Worm pair estimate</h3><p class="note">Worm data are usually stamped on the wheel or in the parts list. Leave μ empty to use the mineral-oil table.</p><div class="row3">' + inp('wm_z1', 'Worm starts z1') + inp('wm_m', 'Axial module m', 'mm') + inp('wm_d1', 'Worm ref. dia d1', 'mm') + '</div><div class="row3">' + inp('wm_z2', 'Wheel teeth z2') + inp('wm_n1', 'Worm speed', 'rpm') + inp('wm_p', 'Input power', 'kW') + '</div>' + inp('wm_mu', 'Friction coefficient μ', 'optional override'),
      calc() {
        const st = Number(val('ef_st')), e1 = { 1: 98, 2: 97, 3: 96 }[st];
        setTimeout(() => { const el = $('gb-res-eff1'); if (el) el.innerHTML = big([['SEW figure', e1 + ' %', st + '-stage R/F/K']]) + src('SEWEFF'); }, 0);
        const z1 = n('wm_z1'), m = n('wm_m'), d1 = n('wm_d1'), z2 = n('wm_z2'), n1 = n('wm_n1'), p = n('wm_p'), mu = n('wm_mu');
        if (bad(z1, m, d1, n1) || z1 <= 0 || m <= 0 || d1 <= 0 || n1 <= 0) return errb('Enter worm starts, module, worm diameter and speed.');
        const w = L.worm(z1, m, d1, n1, mu);
        if (!Number.isFinite(w.eta) || w.eta <= 0) return errb('Those figures do not give a sensible result — check the module and diameter.');
        const items = [['Lead angle λ', fmt(w.lamDeg, 2) + '°', ''], ['Sliding speed', fmt(w.vg, 2) + ' m/s', ''], ['Friction μ', fmt(w.mu, 4), Number.isFinite(mu) ? 'your value' : 'table, mineral oil'], ['Mesh efficiency', fmt(w.eta * 100, 1) + ' %', 'gear mesh only']];
        if (Number.isFinite(z2) && z2 > 0) {
          const i = z2 / z1; items.push(['Ratio', fmt(i, 2) + ' : 1', 'output ' + fmt(n1 / i, 1) + ' rpm']);
          if (Number.isFinite(p) && p > 0) items.push(['Output torque', fmt(L.torque(p, n1) * i * w.eta, 0) + ' Nm', 'heat ≈ ' + fmt(p * (1 - w.eta), 2) + ' kW', true]);
        }
        return big(items) + steps(['tan λ = z1 × m ÷ d1.', 'Sliding speed vg = d1 × n1 ÷ (19 098 × cos λ).', 'μ from the table for that sliding speed; friction angle ρ = atan μ.', 'η = tan λ ÷ tan(λ + ρ).']) +
          warn('⚠ Mesh only: bearings, seals and oil churning lose more. New worm units also run about 3–12 % below rated efficiency for the first 48 h or so (SEW run-in figures). Low lead angles favour self-locking, but never rely on a worm to hold a load.') + src('OND', 'SEWRUN', 'RMWORM');
      },
    },
  };
  function calcs() {
    const ids = Object.keys(CALC);
    return card('Calculators', '<div class="jump">' + ids.map((id) => '<a href="#" data-jump="' + id + '">' + CALC[id].t + '</a>').join('') + '</div>') +
      ids.map((id) => '<section class="card" data-calc="' + id + '"><h2>' + CALC[id].t + '</h2>' + CALC[id].body() + '<div class="res" id="gb-res-' + id + '">' + CALC[id].calc() + '</div></section>').join('');
  }

  // ======================= LIP SEALS =======================
  function sealResult() {
    const d = n('sl_d'), DD = n('sl_D'), b = n('sl_b');
    if (bad(d) && bad(DD) && bad(b)) return '<p class="note">Enter at least the shaft diameter. Sizes match within ±0.3 mm.</p>';
    const hits = L.sealsFor(d, DD, b);
    if (!hits.length) return errb('No SKF HMS5 RG size in this list matches. ⚠ The list is not the full catalogue — check SKF, Freudenberg (Simrit) or your supplier, or look at inch sizes if the numbers fall between whole millimetres.');
    const shown = hits.slice(0, 60);
    return '<p class="note">' + hits.length + ' match' + (hits.length === 1 ? '' : 'es') + (hits.length > 60 ? ' (first 60 shown — add the bore or width)' : '') + '. Listed as d × D × b, SKF HMS5 RG (NBR, type A form, no dust lip).</p>' +
      table(['Size (d × D × b)', 'Shaft d', 'Bore D', 'Width b'], shown.map((s) => ['<b>' + fmt(s[0], s[0] % 1 ? 1 : 0) + ' × ' + fmt(s[1], s[1] % 1 ? 1 : 0) + ' × ' + fmt(s[2], s[2] % 1 ? 1 : 0) + '</b>', fmt(s[0], s[0] % 1 ? 1 : 0), fmt(s[1], s[1] % 1 ? 1 : 0), fmt(s[2], s[2] % 1 ? 1 : 0)]));
  }
  function seals() {
    let h = card('Lip seal types (DIN 3760 / ISO 6194-1)', '<div class="symgrid fit"><figure class="sym">' + DIA.seal(false).replace('class="dia"', 'class="fitsvg"') + '</figure><figure class="sym">' + DIA.seal(true).replace('class="dia"', 'class="fitsvg"') + '</figure></div>' +
      wtable(['Type', 'Outside', 'Lips', 'Use it when'], [
        ['A', 'Rubber-covered', 'Sealing lip', 'General gearbox use; rubber OD seals well and forgives small bore marks'],
        ['AS', 'Rubber-covered', 'Sealing lip + dust lip', 'Dusty or splashy outside (screens, outdoor drives)'],
        ['B', 'Open metal case', 'Sealing lip', 'Accurate, clean bore; firmer fit'],
        ['BS', 'Open metal case', 'Sealing lip + dust lip', 'As B, with dirt outside'],
        ['C', 'Closed metal case with inner case', 'Sealing lip', 'Stiffer seal for heavier duty or awkward fitting'],
        ['CS', 'Closed metal case with inner case', 'Sealing lip + dust lip', 'As C, with dirt outside'],
      ]) + '<p class="note">The S always means an extra dust (protection) lip on the air side. It keeps dirt off the main lip; it is not a pressure seal. Standard lip seals are meant for little or no pressure — about 0.5 bar is often quoted as the upper reference.</p>' +
      '<p class="note">⚠ Makers’ own codes (TC, SC, TB, BASL, HMS5, HMSA10, CRW1 and others) are read differently by different suppliers. Quote them as printed, alongside the size and a description.</p>' + src('DICHT', 'VCORE'));
    h += card('Lip material: NBR or FKM', wtable(['Material', 'Also called', 'Temperature (SEW approval, oil sump)', 'Notes'], [
      ['NBR', 'Nitrile', '−40 to +80 °C', 'Standard for mineral gear oils and greases. ⚠ SKF list HMS5 RG (NBR) at −40 to +100 °C; the gearbox maker’s limit is the one to follow.'],
      ['FKM', 'FPM, Viton', '−25 to +115 °C', 'Hotter running boxes (worm units), synthetic oils, more aggressive media. Usually brown or green, NBR usually black — ⚠ colour is a hint only.'],
      ['PTFE', '—', 'Maker-specific', 'Special designs for low friction or chemical duty; often needs a harder shaft and an installation sleeve.'],
    ]) + '<p class="note">SEW approves each oil against named seal compounds; some oils are only approved with FKM. When changing oil type, check the seal material too.</p>' + src('SEWLUB', 'SKFLIST', 'DICHT'));
    h += card('Reading the size', '<p>Three numbers, always in this order: <b>shaft diameter × housing bore × width</b>, in mm. <span class="code">40 × 62 × 8</span> fits a 40 mm shaft in a 62 mm bore and is 8 mm wide. Then the type and lip material, for example <span class="code">DIN 3760-AS 40×62×8-NBR</span>.</p><p class="note">If the numbers fall between whole millimetres (for example 1.125 × 2 × 0.25), it is an inch seal; order it in inches.</p>' + src('VCORE', 'DICHT'));
    h += card('Measuring an old seal', ol([
      'Measure the <b>shaft</b> on an unworn part next to the seal track, with a micrometer or vernier. Do not measure the seal’s bore — the lip is smaller than the shaft on purpose.',
      'Measure the <b>housing bore</b> (or the old seal’s outside diameter if the bore can’t be reached).',
      'Measure the <b>width</b> across the seal.',
      'Note the outside (rubber or metal), the number of lips, the lip material, the spring side and any makers’ code.',
      'Look at the shaft track: a groove you can feel with a fingernail needs a repair sleeve (thin wear sleeve) or the seal set at a slightly different depth if the housing allows.',
      'Note which way the main lip faced: the spring side faces the oil.',
    ]) + src('VCORE'));
    h += card('Size finder (common sizes)', '<div class="row3">' + inp('sl_d', 'Shaft d', 'mm') + inp('sl_D', 'Bore D', 'mm, optional') + inp('sl_b', 'Width b', 'mm, optional') + '</div><div id="gb-seal">' + sealResult() + '</div>' +
      warn('⚠ Partial list: ' + D.SEALS.length + ' sizes from SKF’s HMS5 RG range as listed by a UK/EU reseller (shafts 6–250 mm). It is not the full SKF or Freudenberg catalogue, and HMSA10 (with dust lip) sizes can differ. Freudenberg/Simrit sizes were not available to fetch.') + src('SKFLIST'));
    h += card('Fitting a lip seal', ol([
      'Clean the housing and shaft. Remove burrs from the bore edge, shaft end, keyway and any shoulder the lip must pass.',
      'Wipe the shaft and the seal lip with the oil the seal will hold. Lubricate the outside of a rubber-covered seal; a metal-cased one only lightly.',
      'If the lip must pass a keyway, threads, splines or a sharp step, slide it over a thin installation sleeve (or tape the keyway as a last resort) so the lip is not cut.',
      'Press the seal in square with a press or a drift that bears on the outer edge of the seal, with a tool larger than the bore. Never hammer on the middle of the seal.',
      'Seat it square to the bore: flush with the face, or against the shoulder or circlip using a suitable tool.',
      'Do not run a new lip in the old groove on the shaft.',
    ]) + '<h3>Shaft and housing (reference values)</h3>' + ul(['Housing bore H8, shaft h11 are often quoted fits.', 'Shaft running surface about Ra 0.2–0.8 µm and hardened, around 45 HRC or more, are often quoted. ⚠ Exact limits vary by seal maker and lip material.']) + src('SKFINST', 'DICHT'));
    return h;
  }

  // ======================= LUBRICATION =======================
  function oil() {
    let h = card('ISO VG and gear oils', '<p>The ISO VG number is the oil’s viscosity at 40 °C in mm²/s (cSt), within ±10 %. Gearboxes usually take VG 150 to VG 680: helical and bevel-helical boxes typically VG 220, worm boxes thicker (VG 460–680) because of the sliding contact.</p>' +
      '<p>Gear oil labels you will see: <b>CLP</b> = mineral gear oil with EP additives; <b>CLP HC</b> = synthetic hydrocarbon (PAO); <b>CLP PG</b> = polyglycol (PAG). Add “NSF H1” for food-grade versions.</p>' +
      '<div class="jump"><a href="../lube/">Open the Lubricants app (full ISO VG table, products)</a></div>' + src('SEWLUB'));
    h += card('SEW example: oil by series and ambient temperature', table(['Gear unit series', 'Oil type', 'ISO VG', 'Ambient °C'], D.SEWOIL.map((r) => [r[0], r[1], r[2], r[3] + ' to +' + r[4]])) +
      '<p class="note">These are SEW’s published approvals; other makers are similar but not identical. Use the nameplate oil and the maker’s list. Oil sump temperatures must also stay inside the seal limits (NBR to +80 °C, FKM to +115 °C in SEW’s approval).</p>' +
      warn('⚠ Partial: SEW’s oil change interval chart (hours against oil temperature) is a graph and is not reproduced here. Check the maker’s manual for intervals.') + src('SEWLUB'));
    h += card('Mixing oils: mineral, PAO, PAG', wtable(['Mixing', 'Result'], [
      ['Mineral + PAO (CLP + CLP HC)', 'Generally compatible, but SEW says do not mix synthetic and mineral oils in their units. Treat as “drain, don’t mix”.'],
      ['Mineral or PAO + ester', 'Generally compatible (oil supplier view).'],
      ['<b>PAG + anything else</b>', '<b>Do not mix.</b> Polyglycol can react with mineral, PAO and ester oils, form gum and gels in the case, and may not even mix with other PAGs.'],
    ]) + warn('PAG warning: worm boxes are often factory-filled with PAG. Check the nameplate before topping up. Changing to or from PAG needs a full drain and flush following the oil supplier’s changeover procedure; PAG can also attack some paints and seals.') +
      '<p class="note">⚠ The paint-and-seal remark is a general caution; check the PAG supplier’s compatibility notes for your unit.</p>' + src('TOTAL', 'SEWLUB'));
    h += card('Food-grade (NSF H1)', ul(['<b>NSF H1</b> means the lubricant is registered for possible incidental food contact: made only from ingredients allowed by US FDA 21 CFR 178.3570, colourless, odourless and tasteless, with a 10 ppm limit if it reaches food.', 'SEW lists H1 options in both polyglycol (CLP PG NSF H1) and synthetic hydrocarbon (CLP HC NSF H1) types.', 'H1 is a food-contact registration. It is <b>not</b> a WRAS drinking-water approval — for drinking-water contact, check the product’s WRAS / Regulation 31 status separately.', 'Do not mix H1 PAG oils with non-PAG oils, for the same reason as above.']) + src('NSF', 'SEWLUB'));
    h += card('Oil level and mounting position', ul(['Oil quantity depends on the mounting position (M1–M6 on SEW units). Fit the plugs and breather for the actual position, and fill to the level plug, not by the litres alone.', 'Over-filling makes heat and foaming; under-filling starves the upper bearings.', 'Check the level with the unit stopped and settled.']) + '<p class="note">⚠ Position codes differ between makers; read the nameplate and manual.</p>');
    return h;
  }

  // ======================= MAINTENANCE =======================
  function maint() {
    let h = card('Oil change', ol([
      'Isolate and lock off the drive. Let a hot box cool enough to handle, but drain while the oil is still warm so the dirt comes out with it.',
      'Take an oil sample first if you trend oil condition (see below).',
      'Remove the breather and drain plug; catch and label the oil for disposal.',
      'Check the magnetic plug: fine grey paste is normal wear; flakes, chips or bronze glitter (worm boxes) mean investigate.',
      'Flush only with the same type of oil, or the supplier’s flushing oil if changing type.',
      'Refit the drain plug with a new washer, fill with the nameplate oil to the level plug, refit a clean breather.',
      'Run, check for leaks, recheck level when stopped.',
    ]) + '<p class="note">Change interval: follow the maker’s chart; it shortens sharply as the oil runs hotter. Synthetic oils usually allow longer intervals.</p>' + src('SEWLUB'));
    h += card('Contact pattern with engineer’s blue', DIA.contact() + ol([
      'Clean several teeth on the pinion (or worm) and paint a thin, even coat of marking compound (engineer’s blue or gear marking compound).',
      'Turn the gears through the mesh by hand, with light braking on the output so the teeth are loaded.',
      'Read the marks on the mating teeth: a centred, even pattern along the face means good alignment.',
      'A mark at one end only means the shafts are not parallel (bearing wear, housing distortion or set-up error). Tip-only or root-only marks point to centre distance or tooth profile issues.',
      'Record the pattern (photo or tape lift) before stripping the box, so it can be compared later.',
    ]) + ul(['Spur and helical gears: little can be adjusted; the bearings fix the shaft positions. Only axial position can be moved to centre a crowned pattern.', 'Bevel and worm gears: axial position changes both contact and backlash. Set the bevel pinion to its marked mounting distance with shims, then bring the wheel in for backlash. Do not reuse old shims without measuring.', 'Worm: the contact should sit towards the leaving side of the wheel; set by shimming the wheel axially. ⚠ Follow the maker’s pattern drawing.']) + src('GT', 'ML'));
    h += card('Backlash', ol(['Lock one gear (usually the larger) so it cannot turn.', 'Set a dial test indicator on a tooth of the free gear, as near the pitch line and tangential as possible.', 'Rock the free gear back and forth and read the total movement.', 'Repeat at three or four positions around the gear; the readings should be similar. Big variation means run-out or a worn bearing.']) +
      '<p class="note">Backlash on spur and helical sets is fixed by tooth thickness and centre distance — you can measure it but not adjust it. ⚠ No acceptable values are given here: use the gearbox maker’s figures. Rising backlash over time means tooth or bearing wear.</p>' + src('GT'));
    h += card('Endfloat (shaft end play)', ol(['Mount a dial indicator on the casing with the plunger on the shaft end, in line with the shaft.', 'Push the shaft fully one way, zero the dial, then pull fully the other way (use a lever on a soft pad, not a hammer).', 'Rotate the shaft a little while pushing to seat taper rollers, and repeat.', 'Compare with the maker’s value; taper roller bearings are set with shims under the bearing cover.']) +
      '<p class="note">⚠ Gap: allowed endfloat depends on the unit and bearing type; we found no general figure we could stand behind. Use the maker’s manual.</p>');
    h += card('Alignment', '<p>Most gearbox bearing and seal failures on coupled drives trace back to misalignment or soft foot. See the Couplings tab for methods and tolerance guidance.</p><div class="jump">' + tab('couplings', 'Couplings and alignment') + '</div>');
    h += card('Breathers', ul(['Check the breather is clear at every visit; a blocked breather pushes oil out of the seals.', 'On wet, washdown or outdoor sites (screens, aerators) a desiccant breather keeps moist air and dust out. Change it when the colour indicator says so.', 'Fit the breather at the highest point for the actual mounting position; some units ship with a transport plug in its place — swap it before start-up.']) + src('CF'));
    h += card('Oil sampling', ol(['Sample with the unit running or just stopped, with hot, mixed oil.', 'Sample from the same point every time, ideally a fitted sampling valve or a pitot tube into the active oil zone.', 'Do not sample from the drain: sediment and water at the bottom are not representative.', 'Use a clean bottle, flush the valve first, label with unit, date, oil type and hours.', 'Trend results (wear metals, water, viscosity, particle count); one result on its own means little.']) + src('CF'));
    h += card('Routine check list', chk('routine', ['Oil level at the plug or sight glass, unit stopped', 'Breather clear (or desiccant colour OK)', 'No oil leaks at seals, joints or plugs', 'Temperature by hand or IR gun compared with last time', 'Listen for new noises (grinding, knocking, whine change)', 'Holding-down and torque arm bolts tight; torque arm bushes OK', 'Coupling guard on; coupling element condition', 'Magnetic plug and oil condition at oil change', 'Oil sample taken (if on the programme)']));
    return h;
  }

  // ======================= FAULTS =======================
  function faults() {
    let h = card('Noise', wtable(['What you hear', 'Likely causes', 'Check'], [
      ['Steady whine that rises with speed', 'Gear mesh: wear, poor contact pattern, misalignment', 'Contact pattern, backlash, oil level'],
      ['Rumble or growl', 'Bearing damage', 'Feel and listen at each bearing; endfloat; magnetic plug for debris'],
      ['Knock once per turn', 'Damaged or broken tooth, loose gear on its key', 'Turn by hand and look; key and hub fit'],
      ['Clatter at light load', 'Excess backlash, torsional vibration from the driven machine', 'Backlash; coupling element; load variation'],
      ['Noise after an oil change', 'Wrong grade, low level, foaming', 'Nameplate oil, level, breather'],
    ]));
    h += card('Heat', wtable(['Sign', 'Likely causes', 'Check'], [
      ['Running hotter than before', 'Overload, low or old oil, wrong viscosity, blocked breather or fins', 'Load current, oil level and age, clean fins and fan cowl'],
      ['Worm box hot from new', 'Normal during run-in (efficiency is lower for about 48 h)', 'Watch it settle; check oil type and level'],
      ['One bearing hotter than the rest', 'Bearing too tight (preload), failing, or misaligned coupling', 'Endfloat, alignment, overhung load'],
      ['Overfilled box hot', 'Churning losses and foaming', 'Level to the plug for the mounting position'],
    ]) + src('SEWRUN'));
    h += card('Leaks', wtable(['Where', 'Likely causes', 'Check'], [
      ['Shaft seal', 'Worn lip, grooved shaft, blocked breather, wrong seal material for the oil, misalignment or bearing play', 'Breather first; shaft track; seal material vs oil type'],
      ['Case joint or covers', 'Failed gasket or sealant, loose bolts, distortion', 'Bolt torque, flatness, sealant type'],
      ['Plugs', 'Missing or reused washer', 'Fit new sealing washers'],
      ['Breather', 'Overfill, wrong mounting position, foaming', 'Level and breather position'],
    ]) + src('DICHT', 'SEWLUB'));
    h += card('Gear tooth damage', wtable(['Damage', 'What it looks like', 'Usually caused by'], [
      ['Adhesive wear (mild)', 'Machining marks partly or fully gone; smooth', 'Normal run-in; if it carries on, oil too thin or overloaded'],
      ['Abrasive wear', 'Smooth parallel scratches or gouges in the direction of sliding', 'Dirt in the oil: sand, scale, rust, weld spatter, wear debris'],
      ['Polishing', 'Mirror-like shine, may be wavy, wear steps at the ends', 'Chemically active oil with very fine abrasive in it'],
      ['Macropitting (non-progressive)', 'Small pits under about 1 mm in local spots; stops after high spots go', 'Run-in on high points; usually not serious'],
      ['Macropitting (progressive / spalling)', 'Pits over about 1 mm spreading over the flank, joining into craters or flakes', 'Surface fatigue: overload, poor alignment, wrong oil'],
      ['Micropitting', 'Frosted, matte or grey-stained areas; very fine pits under magnification', 'Thin oil film: low viscosity, high load, rough surfaces'],
      ['Scuffing', 'Rough, torn, dull bands, often at tips or roots; can be severe', 'Oil film breaks down: too thin, too hot, overload, wrong additives'],
      ['Bending fatigue / breakage', 'Crack from the tooth root; beach marks on the fracture face', 'Repeated overload, stress raisers, misalignment'],
    ]) + '<p class="note">Before stripping a failed box, record the contact pattern and keep oil and magnetic plug samples. Gear failures often follow bearing failures.</p>' + src('ML'));
    return h;
  }

  // ======================= COUPLINGS & ALIGNMENT =======================
  function alignResult() {
    const r = n('al_n');
    if (!Number.isFinite(r) || r <= 0) return errb('Enter the running speed in rpm.');
    const row = L.alignRow(r), over = r > D.ALIGN[D.ALIGN.length - 1][0];
    return big([['Offset — acceptable', fmt(row[1], 2) + ' mm', 'excellent ' + fmt(row[2], 2) + ' mm'], ['Angularity — acceptable', fmt(row[3], 2) + ' mm', 'per 100 mm · excellent ' + fmt(row[4], 2)], ['Soft foot', 'under ' + fmt(D.SOFTFOOT, 2) + ' mm', 'any speed', true]]) +
      '<p class="note">Using the Fluke row for ' + row[0] + ' rpm' + (r < row[0] && !over ? ' (the next speed up, so slightly tighter than needed)' : '') + '.' + (over ? ' ⚠ Above the table range.' : '') + '</p>';
  }
  function couplings() {
    let h = card('Coupling types', wtable(['Type', 'How it works', 'Good for', 'Watch for'], [
      ['Jaw (spider)', 'Two hubs with interlocking jaws and a rubber or polyurethane spider between them', 'Small to medium pumps and gear motors; cheap, fail-safe (jaws still drive if the spider fails)', 'Spider wear and hardening; little misalignment allowed'],
      ['Tyre', 'A rubber tyre clamped between two flanges', 'Shock and misalignment, soft start; mixers, screw pumps', 'Tyre cracking; the tyre can be changed without moving the machines'],
      ['Gear', 'Hubs with external teeth inside a sleeve with internal teeth', 'High torque in a small size; allows end movement', 'Needs grease; wear if not lubricated; backlash'],
      ['Grid', 'A spring-steel grid laced through slotted hubs, in a greased cover', 'Damps shock, high torque, conveyors and crushers', 'Grease and cover seals; grid fatigue'],
      ['Disc (membrane)', 'Thin steel disc packs bolted between hubs', 'No lubrication, no backlash, high speed', 'Little parallel misalignment allowed; disc cracking if over-misaligned'],
      ['Fluid', 'Oil-filled hydrodynamic coupling; torque passes through moving oil', 'Soft start of heavy loads, overload slip (conveyors, crushers)', 'Oil level and fusible plug; heat; slip'],
    ]) + '<p class="note">Elastomer types (jaw, tyre) need no lubricant and absorb shock; metal types (gear, grid, disc) carry more torque for their size. Always use the coupling maker’s misalignment limits — they are a maximum, not a target.</p>' + src('LOVEJOY') + '<div class="src">Fluid coupling: general description in our own words; no figures quoted.</div>');
    h += card('Alignment basics', ul(['<b>Offset</b> (parallel) misalignment: shaft centrelines parallel but not in line. <b>Angularity</b>: centrelines at an angle, quoted as gap difference per 100 mm of coupling diameter.', 'Check horizontal and vertical planes. Move the machine that is easier to move (usually the motor), not the gearbox.', 'Align to well inside the tolerance — that is what makes bearings and seals last.', 'Allow for thermal growth where the two machines run at different temperatures.']) + src('ERG', 'FLUKE'));
    h += card('Soft foot first', '<p>A foot that doesn’t sit flat distorts the casing when bolted down, and alignment then won’t settle. Check each foot by slackening it with a dial on the foot (or the laser’s soft-foot routine). Shim any foot that moves more than about <b>' + fmt(D.SOFTFOOT, 2) + ' mm</b>, using a few thick shims rather than many thin ones.</p>' + src('FLUKE', 'ERG'));
    h += card('Methods', DIA.align() + wtable(['Method', 'How', 'Notes'], [
      ['Straight edge and feelers', 'Straight edge across the rims for offset; feeler gauges between faces for angularity', 'Rough only; fine for small jaw couplings at low speed'],
      ['Rim and face', 'One dial on the rim (offset) and one on the face (angularity), turned together', 'Simple; often needs the machines uncoupled; shaft end float upsets the face reading'],
      ['Reverse indicator', 'A dial on each hub reading the other hub’s rim', 'Angularity is worked out from the two offsets; machines usually stay coupled; good for longer spans'],
      ['Laser', 'Laser and detector on each shaft, rotated together', 'Fast, gives shim and move values directly, includes soft-foot check'],
    ]) + '<p class="note">With dial indicators, check bracket sag before you start and correct for it.</p>' + src('ACOEM'));
    h += card('Tolerance guide', '<p class="note">Fluke’s suggested values for short flexible couplings. Use the coupling or machine maker’s figures if tighter.</p>' + inp('al_n', 'Running speed', 'rpm') + '<div id="gb-align">' + alignResult() + '</div>' +
      table(['Speed (rpm)', 'Offset accept.', 'Offset excellent', 'Angle accept. /100', 'Angle excellent /100'], D.ALIGN.map((r) => [String(r[0]), fmt(r[1], 2), fmt(r[2], 2), fmt(r[3], 2), fmt(r[4], 2)])) +
      '<h3>Cross-check: Ergenc indicative table</h3>' + table(['Speed (rpm)', 'Offset (mm)', 'Angle (mm/100 mm)'], D.ALIGN_ERG.map((r) => [r[0], fmt(r[1], 2), fmt(r[2], 2)])) +
      warn('⚠ Tolerances are guidance from alignment tool and contractor sources, not a standard. The coupling maker’s and machine maker’s limits take precedence. All values in mm.') + src('FLUKE', 'ERG'));
    return h;
  }

  // ======================= KEYS =======================
  function keyResult() {
    const d = n('kw_d');
    if (!Number.isFinite(d) || d <= 0) return errb('Enter the shaft diameter in mm.');
    if (d < 6 || d > 500) return errb('The table covers shafts over 6 mm up to 500 mm.');
    const k = L.keyFor(d);
    if (!k) return errb('No row found.');
    const t = L.keyTol(k[2]);
    return big([['Key b × h', k[2] + ' × ' + k[3] + ' mm', 'for shafts over ' + k[0] + ' to ' + k[1] + ' mm'], ['Shaft keyway t1', fmt(k[4], 1) + ' mm', 'depth into the shaft'], ['Hub keyway t2', fmt(k[5], 1) + ' mm', 'depth into the hub'], ['Corner radius r', fmt(k[7], 2) + '–' + fmt(k[6], 2) + ' mm', 'min–max'],
      ['Key lengths', k[8] ? k[8] + ' to ' + k[9] + ' mm' : '—', k[8] ? 'standard range for this width' : '⚠ not listed for this width in the source', true]]) +
      (t ? table(['Keyway width fit (b = ' + k[2] + ' mm)', 'Shaft', 'Hub'], [['Free (hub slides)', 'H9 ' + t[2], 'D10 ' + t[3]], ['Normal', 'N9 ' + t[4], 'Js9 ' + t[5]], ['Close / interference', 'P9 ' + t[6], 'P9 ' + t[6]]]) : '') +
      (d === k[1] ? '<p class="note">' + fmt(d, 0) + ' mm sits on a boundary: it belongs to the row up to and including ' + k[1] + ' mm.</p>' : '');
  }
  function keys() {
    let h = card('Key finder (BS 4235-1 / DIN 6885-1 parallel keys)', DIA.keyway() + inp('kw_d', 'Shaft diameter d', 'mm') + '<div id="gb-key">' + keyResult() + '</div>' +
      '<p class="note">Key size follows the shaft diameter, but that does not prove the key is strong enough: key length, fit and materials matter too.</p>' + src('RMKEY', 'ELESA'));
    h += card('Full table (mm)', table(['Shaft over–incl.', 'b × h', 't1 shaft', 't2 hub', 'r max', 'Lengths'], D.KEYS.map((k) => [k[0] + '–' + k[1], k[2] + ' × ' + k[3], fmt(k[4], 1), fmt(k[5], 1), fmt(k[6], 2), k[8] ? k[8] + '–' + k[9] : '—'])) +
      '<p class="note">Depth tolerances: t1 and t2 are +0.1/0 up to 22 mm shafts, +0.2/0 from 22 to 130 mm and +0.3/0 above 130 mm. Values to 50 mm checked against the DIN 6885-1 table. ⚠ The 440–500 mm hub depth reads 19.5 in the source, breaking the .4 pattern of the rows above; check the standard if you need it.</p>' + src('RMKEY', 'ELESA'));
    h += card('Standard key lengths (mm)', '<p>' + D.KEYLEN.join(' · ') + '</p><p class="note">Pick the length to suit the hub, within the range for the key width.</p>' + src('RMKEY'));
    h += card('Fitting and measuring', ul(['Measure the keyway width with slip gauges or a key-seat gauge, not a vernier jaw tip.', 'Depth t1 is from the shaft surface at the keyway edge; quickest check is a micrometer over the key in place, then subtract the shaft diameter.', 'Free fit: the hub can slide on the key. Normal fit: usual for gears and couplings. Close fit: for reversing or shock loads.', 'A key should bear on its sides; it should not be tight on the top in the hub.', 'Sharp keyway ends near a shoulder are a crack starter; keep the end radius.', 'Inch shafts use inch keys (BS 46 / ANSI); do not force a metric key into an inch keyway.']) + '<p class="note">⚠ The measuring tips and the inch key standard names are general workshop practice, not from the fetched sources.</p>' + src('RMKEY'));
    return h;
  }

  // ======================= SOURCES =======================
  function sources() {
    return card('Sources', '<p class="note">Every figure in this app comes from one of these, in our own wording. ⚠ marks values that vary by maker, are partial, derived, or that we couldn’t confirm — the note next to each says what to check.</p><ol class="srcs">' + D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>[' + s.id + ']</b> ' + esc(s.t) + '<br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>').join('') + '</ol>') +
      card('Known gaps', ul([
        'DIN 3760, ISO 6194, BS 4235-1 and the AGMA standards are paywalled; tables come from makers, suppliers and RoyMech.',
        'Lip seal sizes are SKF HMS5 RG only, as listed by a reseller — not the full catalogue. No Freudenberg/Simrit list could be fetched.',
        'Service factors are one maker’s AGMA-style table. Surface aerators and progressive cavity pumps are not in it. SEW’s own fB chart (with starts per hour) is a graph and is not reproduced.',
        'Oil change intervals: SEW’s chart is a graph and is not reproduced.',
        'No general figures for backlash or bearing endfloat: always use the maker’s manual.',
        'Alignment tolerances are guidance from Fluke and a contractor, not a standard.',
        'Worm efficiency is a mesh-only estimate using a mineral-oil friction table; synthetic oils and bronze grade change it.',
        'Gearbox type descriptions, water-industry uses, components, fault tables and the fluid coupling entry are general descriptions in our own words.',
      ]));
  }

  // ======================= SHELL =======================
  const TABS = [['principles', 'Principles', principles], ['components', 'Parts', components], ['calcs', 'Calcs', calcs], ['seals', 'Seals', seals], ['oil', 'Oil', oil],
    ['maint', 'Maintain', maint], ['faults', 'Faults', faults], ['couplings', 'Couplings', couplings], ['keys', 'Keys', keys], ['sources', 'Sources', sources]];
  function current() { return TABS.find((x) => x[0] === S.tab) || TABS[0]; }
  function renderNav() {
    const c = current();
    $('gb-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
  }
  function render() { renderNav(); $('gb-main').innerHTML = current()[2](); }
  function recalc(target) {
    const cardEl = target.closest('[data-calc]');
    if (cardEl) { const id = cardEl.dataset.calc; $('gb-res-' + id).innerHTML = CALC[id].calc(); return; }
    if ($('gb-seal')) $('gb-seal').innerHTML = sealResult();
    if ($('gb-align')) $('gb-align').innerHTML = alignResult();
    if ($('gb-key')) $('gb-key').innerHTML = keyResult();
  }
  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('#gb-nav button, a[data-tab]');
      if (t) { e.preventDefault(); S.tab = t.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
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
  window.GbUI = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
