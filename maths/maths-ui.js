/* maths-ui.js — screens for Field Maths (global MathsUI). Storage key: fieldMaths.state */
(function () {
  const D = window.MATHS_DATA, L = window.MathsLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('fieldMaths.state', {}) || {};
  const save = () => store.set('fieldMaths.state', S);
  const val = (k, d) => (S[k] !== undefined ? S[k] : (d !== undefined ? d : ''));

  // ---------- small HTML builders ----------
  const inp = (k, label, d, hint) => '<div class="field"><label for="fm-' + k + '">' + label + '</label><input type="text" inputmode="decimal" autocomplete="off" id="fm-' + k + '" data-k="' + k + '" value="' + esc(val(k, d)) + '">' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const sel = (k, label, opts, d) => '<div class="field"><label for="fm-' + k + '">' + label + '</label><select id="fm-' + k + '" data-k="' + k + '">' + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k, d)) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>';
  const seg = (k, opts, d) => '<div class="seg" data-seg="' + k + '">' + opts.map((o) => '<button type="button" data-v="' + esc(o[0]) + '"' + (String(val(k, d)) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const steps = (arr) => '<ol class="steps">' + arr.map((s) => '<li><span class="f">' + s.f + '</span><span class="w">' + s.w + '</span></li>').join('') + '</ol>';
  const ref = (title, rows, extra) => '<details class="ref"><summary>' + title + '</summary><div class="body"><div class="scroll"><table class="data how"><tbody>' + rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</tbody></table></div>' + (extra || '') + '</div></details>';
  const err = (list) => '<div class="errbox">' + list.map(esc).join('<br>') + '</div>';
  const warn = (list) => list.length ? '<div class="warnbox">' + list.map(esc).join('<br>') + '</div>' : '';
  const DEF = { ci_val: '50', pc_d: '100', pc_n: '8', pc_s: '0', tk_len: '1', of_turn: '90', of_n: '3' };
  const n = (k) => L.num(S[k] !== undefined ? S[k] : DEF[k]);
  const bad = (...xs) => xs.some((x) => Number.isNaN(x));
  const deg = (x) => fmt(x) + '°';
  const clean = (x) => (Math.abs(x) < 1e-9 ? 0 : x);

  // ---------- SVG helpers ----------
  const svgOpen = (w, h, label) => '<svg class="dia" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">';
  const txt = (x, y, s, o) => { o = o || {}; return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.size || 14) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || '#1d2733') + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle"' + (o.halo ? ' stroke="#fbfcfe" stroke-width="4" paint-order="stroke"' : '') + '>' + s + '</text>'; };
  const line = (a, b, st) => '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" ' + (st || 'stroke="#0b5cad" stroke-width="2"') + '/>';

  // ======================= TRIANGLES =======================
  function triSVG(t, labels) {
    const W = 360, H = 270, pad = 46;
    const P = t ? t.pts : { B: [0, 0], C: [4, 0], A: [1, 2.2] };
    const xs = [P.A[0], P.B[0], P.C[0]], ys = [P.A[1], P.B[1], P.C[1]];
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = Math.min((W - 2 * pad) / Math.max(maxx - minx, 1e-9), (H - 2 * pad) / Math.max(maxy - miny, 1e-9));
    const ox = (W - (maxx - minx) * sc) / 2 - minx * sc, oy = (H + (maxy - miny) * sc) / 2 + miny * sc;
    const m = (p) => [ox + p[0] * sc, oy - p[1] * sc];
    const A = m(P.A), B = m(P.B), C = m(P.C);
    const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3;
    const away = (p, dist) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * dist, p[1] + dy / l * dist]; };
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const lb = labels || {};
    let s = svgOpen(W, H, 'Triangle with sides a, b, c and angles A, B, C');
    s += '<polygon points="' + [A, B, C].map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="#e3eefb" stroke="#0b5cad" stroke-width="2.5" stroke-linejoin="round"/>';
    // right-angle mark at C
    if (t && Math.abs(t.C - 90) < 0.01) {
      const u = [(B[0] - C[0]), (B[1] - C[1])], v = [(A[0] - C[0]), (A[1] - C[1])];
      const lu = Math.hypot(...u), lv = Math.hypot(...v), k = 12;
      const p1 = [C[0] + u[0] / lu * k, C[1] + u[1] / lu * k], p2 = [C[0] + v[0] / lv * k, C[1] + v[1] / lv * k], p3 = [p1[0] + v[0] / lv * k, p1[1] + v[1] / lv * k];
      s += '<polyline points="' + [p1, p3, p2].map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="#0b5cad" stroke-width="1.5"/>';
    }
    // vertex labels outside
    [[A, 'A'], [B, 'B'], [C, 'C']].forEach(([p, l]) => { const q = away(p, 20); s += txt(q[0], q[1], l, { size: 16, fill: '#0b5cad', w: 700 }); });
    // side labels: side a opposite A = BC, b = AC, c = AB
    [[mid(B, C), 'a', lb.a], [mid(A, C), 'b', lb.b], [mid(A, B), 'c', lb.c]].forEach(([p, l, v]) => { const q = away(p, 18); s += txt(q[0], q[1], l + (v ? ' = ' + v : ''), { fill: '#a05a00', halo: true }); });
    // angle values just inside vertices
    if (t) [[A, t.A], [B, t.B], [C, t.C]].forEach(([p, v]) => { const dx = cx - p[0], dy = cy - p[1], l = Math.hypot(dx, dy) || 1; s += txt(p[0] + dx / l * 34, p[1] + dy / l * 34, fmt(v) + '°', { size: 12, fill: '#33404e', w: 500, halo: true }); });
    return s + '</svg>';
  }
  function renderTri() {
    const mode = val('triMode', 'gen');
    const right = mode === 'right';
    let h = '<section class="card"><h2>Triangles &amp; trig</h2>';
    h += seg('triMode', [['gen', 'Any triangle'], ['right', 'Right-angled at C']], 'gen');
    h += '<p class="note">Side a is opposite angle A, b opposite B, c opposite C.' + (right ? ' The right angle is at C, so c is the hypotenuse. Enter any two other values.' : ' Enter any three values, including at least one side.') + ' Leave unknown boxes blank. Lengths can be in any one unit.</p>';
    h += '<div class="row3">' + inp('tri_a', 'Side a') + inp('tri_b', 'Side b') + inp('tri_c', 'Side c' + (right ? ' (hyp.)' : '')) + '</div>';
    h += '<div class="row3">' + inp('tri_A', 'Angle A (°)') + inp('tri_B', 'Angle B (°)') + (right ? '<div class="field"><label>Angle C (°)</label><input type="text" value="90" disabled></div>' : inp('tri_C', 'Angle C (°)')) + '</div>';
    h += '<div class="btns"><button type="button" class="btn" data-clear="tri_">Clear</button></div>';
    const keys = ['a', 'b', 'c', 'A', 'B', 'C'];
    const iv = {}; keys.forEach((k) => { iv[k] = right && k === 'C' ? '' : (S['tri_' + k] || ''); });
    const entered = keys.filter((k) => String(iv[k]).trim() !== '').length;
    const need = right ? 2 : 3;
    let t = null, out = '';
    if (entered === 0) { out = '<p class="note">Example: sides a = 3, b = 4, c = 5 gives a 3-4-5 right-angled triangle.</p>'; }
    else if (entered < need) { out = '<p class="note">Enter ' + (need - entered) + ' more value' + (need - entered > 1 ? 's' : '') + '.</p>'; }
    else {
      const r = L.solveTriangle(iv, right);
      if (!r.ok) out = err(r.errors);
      else {
        t = r.solutions[0];
        out = warn(r.warnings) + '<p class="note">Method: <span class="pill">' + esc(r.method) + '</span></p>';
        r.solutions.forEach((s, i) => {
          out += '<div class="sol">' + (r.solutions.length > 1 ? '<h3>Solution ' + (i + 1) + '</h3>' : '');
          if (i > 0 || r.solutions.length > 1) out += triSVG(s, { a: fmt(s.a), b: fmt(s.b), c: fmt(s.c) });
          out += big([['Side a', fmt(s.a)], ['Angle A', deg(s.A)], ['Side b', fmt(s.b)], ['Angle B', deg(s.B)], ['Side c', fmt(s.c)], ['Angle C', deg(s.C)], ['Area', fmt(s.area), 'square units', false], ['Perimeter', fmt(s.perim)]]);
          out += '<h3>Steps</h3>' + steps(s.steps) + '</div>';
        });
      }
    }
    const labels = t && (!right || true) ? { a: fmt(t.a), b: fmt(t.b), c: fmt(t.c) } : null;
    h += triSVG(t, labels) + '<div class="res" id="fm-triOut">' + out + '</div></section>';
    h += '<section class="card">' + ref('Formulas reference', [
      ['Angle sum', 'A + B + C = 180°'],
      ['Triangle inequality', 'a + b &gt; c, a + c &gt; b, b + c &gt; a'],
      ['Pythagoras (C = 90°)', 'c² = a² + b²'],
      ['SOH', 'sin θ = opposite / hypotenuse'],
      ['CAH', 'cos θ = adjacent / hypotenuse'],
      ['TOA', 'tan θ = opposite / adjacent'],
      ['Sine rule', 'a / sin A = b / sin B = c / sin C'],
      ['Cosine rule (sides)', 'c² = a² + b² − 2ab·cos C'],
      ['Cosine rule (angles)', 'cos C = (a² + b² − c²) / 2ab'],
      ['Area', '½·a·b·sin C'],
      ['Area (Heron)', '√[s(s−a)(s−b)(s−c)], s = (a + b + c) / 2'],
      ['Area (right-angled)', '½ × leg × leg'],
      ['Perimeter', 'a + b + c'],
      ['SSA ambiguous case', 'Given a, A and b: two triangles if A &lt; 90° and b·sin A &lt; a &lt; b'],
    ]) + '</section>';
    return h;
  }

  // ======================= CIRCLES =======================
  function circSVG(p) {
    const W = 360, H = 280, cx = 170, cy = 140, R0 = 92;
    const th = p && p.theta > 0 ? p.theta : 110;
    const a0 = -th / 2 * Math.PI / 180 - Math.PI / 2 + 0; // centre the sector pointing up
    const start = -Math.PI / 2 - th / 2 * Math.PI / 180, end = -Math.PI / 2 + th / 2 * Math.PI / 180;
    const pt = (ang, r) => [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    const P1 = pt(start, R0), P2 = pt(end, R0);
    const large = th > 180 ? 1 : 0;
    let s = svgOpen(W, H, 'Circle showing radius, diameter, chord, arc, sagitta, segment and sector');
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '" fill="#f4f7fb" stroke="#0b5cad" stroke-width="2.5"/>';
    // sector fill
    s += '<path d="M' + cx + ',' + cy + ' L' + P1[0].toFixed(1) + ',' + P1[1].toFixed(1) + ' A' + R0 + ',' + R0 + ' 0 ' + large + ' 1 ' + P2[0].toFixed(1) + ',' + P2[1].toFixed(1) + ' Z" fill="#e3eefb" stroke="none"/>';
    // segment fill
    s += '<path d="M' + P1[0].toFixed(1) + ',' + P1[1].toFixed(1) + ' A' + R0 + ',' + R0 + ' 0 ' + large + ' 1 ' + P2[0].toFixed(1) + ',' + P2[1].toFixed(1) + ' Z" fill="#fbe3b5" stroke="none"/>';
    // arc highlight
    s += '<path d="M' + P1[0].toFixed(1) + ',' + P1[1].toFixed(1) + ' A' + R0 + ',' + R0 + ' 0 ' + large + ' 1 ' + P2[0].toFixed(1) + ',' + P2[1].toFixed(1) + '" fill="none" stroke="#c0392b" stroke-width="4"/>';
    // diameter (horizontal)
    s += line([cx - R0, cy + 0], [cx + R0, cy], 'stroke="#5d6b7a" stroke-width="1.5" stroke-dasharray="6 4"');
    // chord
    s += line(P1, P2, 'stroke="#1a8a4a" stroke-width="2.5"');
    // sagitta: from chord midpoint to arc midpoint (top)
    const mc = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], top = [cx, cy - R0];
    s += line(mc, top, 'stroke="#a05a00" stroke-width="2.5"');
    // radii to chord ends
    s += line([cx, cy], P1, 'stroke="#0b5cad" stroke-width="2"') + line([cx, cy], P2, 'stroke="#0b5cad" stroke-width="2"');
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#0b5cad"/>';
    // labels placed in fixed clear spots
    s += txt(cx + R0 * 0.45 + 16, cy + R0 * 0.55 - 8, 'r', { fill: '#0b5cad', size: 15, halo: true });
    s += line([cx, cy], pt(Math.PI * 0.28, R0), 'stroke="#0b5cad" stroke-width="2"');
    s += txt(cx - R0 * 0.55, cy + 12, 'd', { fill: '#5d6b7a', size: 14, halo: true });
    const chordLab = [(P1[0] + P2[0]) / 2, Math.max(P1[1], mc[1]) ];
    s += txt(cx, mc[1] + (th <= 180 ? 14 : -14), 'chord c', { fill: '#1a8a4a', size: 13, halo: true });
    s += txt(cx + 12, (mc[1] + top[1]) / 2 + (Math.abs(mc[1] - top[1]) < 18 ? -12 : 0), 'h', { fill: '#a05a00', anchor: 'start', halo: true });
    s += txt(cx, cy - R0 - 12, 'arc', { fill: '#c0392b', size: 13 });
    // legend at right/bottom
    s += '<rect x="292" y="222" width="12" height="12" fill="#fbe3b5" stroke="#999"/>' + txt(308, 228, 'segment', { anchor: 'start', size: 11, w: 500 });
    s += '<rect x="292" y="240" width="12" height="12" fill="#e3eefb" stroke="#999"/>' + txt(308, 246, 'sector', { anchor: 'start', size: 11, w: 500 });
    s += txt(8, 270, 'θ = central angle (' + fmt(th) + '°)', { anchor: 'start', size: 12, w: 500, fill: '#33404e' });
    return s + '</svg>';
  }
  function renderCirc() {
    let h = '<section class="card"><h2>Circles</h2><h3>Radius, diameter, circumference, area</h3>';
    h += '<div class="row2">' + sel('ci_key', 'I know the…', [['r', 'Radius r'], ['d', 'Diameter d'], ['c', 'Circumference C'], ['A', 'Area A']], 'r') + inp('ci_val', 'Value', DEF.ci_val) + '</div>';
    const key = val('ci_key', 'r'), v = n('ci_val');
    let r = null, out = '';
    if (bad(v)) out = err(['Enter a number.']);
    else if (v === null) out = '<p class="note">Enter a value.</p>';
    else if (v <= 0) out = err(['The value must be more than 0.']);
    else {
      const c = L.circleFrom(key, v); r = c.r;
      out = big([['Radius r', fmt(c.r)], ['Diameter d', fmt(c.d)], ['Circumference C', fmt(c.c)], ['Area A', fmt(c.A), 'square units']]);
      const st = [];
      if (key === 'c') st.push({ f: 'r = C / 2π', w: 'r = ' + fmt(v) + ' / 2π = ' + fmt(c.r) });
      if (key === 'A') st.push({ f: 'r = √(A / π)', w: 'r = √(' + fmt(v) + ' / π) = ' + fmt(c.r) });
      st.push({ f: 'd = 2r', w: 'd = ' + fmt(c.d) }, { f: 'C = π·d = 2π·r', w: 'C = ' + fmt(c.c) }, { f: 'A = π·r²', w: 'A = ' + fmt(c.A) });
      out += steps(st);
    }
    h += '<div class="res">' + out + '</div></section>';

    h += '<section class="card"><h3>Chord, arc, sagitta, segment and sector</h3>';
    h += '<p class="note">Uses the radius above. Or leave the radius out and give a chord and its sagitta to find the radius (handy for a broken pipe or shaft section). With a chord and sagitta bigger than r, the major (larger) segment is used.</p>';
    h += '<div class="row3">' + inp('ci_theta', 'Central angle θ (°)') + inp('ci_chord', 'Chord c') + inp('ci_h', 'Sagitta h') + '</div>';
    const th = n('ci_theta'), ch = n('ci_chord'), hh = n('ci_h');
    let p = null, o2 = '';
    if (bad(th, ch, hh)) o2 = err(['Enter numbers only.']);
    else if (th === null && ch === null && hh === null) o2 = '<p class="note">Enter a central angle, a chord, or a chord and sagitta. The diagram shows an example sector.</p>';
    else {
      const rr = (r !== null && !(ch > 0 && hh > 0 && v === null)) ? r : (ch > 0 && hh > 0 ? null : r);
      p = L.circleParts(rr, { theta: th, chord: ch, h: hh });
      if (p.errors.length && !p.r) o2 = err(p.errors);
      else {
        o2 = (p.errors.length ? warn(p.errors) : '') + big([['Radius r', fmt(p.r)], ['Central angle θ', deg(p.theta)], ['Chord c', fmt(p.chord)], ['Arc length', fmt(p.arc)], ['Sagitta h', fmt(p.h)], ['Segment area', fmt(p.segment), p.theta > 180 ? 'major segment' : 'minor segment'], ['Sector area', fmt(p.sector), '', true]]);
        o2 += steps(p.steps);
      }
      if (!p.r) p = null;
    }
    h += circSVG(p) + '<div class="res">' + o2 + '</div></section>';
    h += '<section class="card">' + ref('Formulas reference', [
      ['Diameter', 'd = 2r'],
      ['Circumference', 'C = π·d = 2π·r'],
      ['Area', 'A = π·r² = π·d² / 4'],
      ['Radius from C or A', 'r = C / 2π; r = √(A / π)'],
      ['Chord', 'c = 2r·sin(θ/2)'],
      ['Arc length', 'L = r·θ (θ in radians) = π·r·θ / 360 ×… '.replace(' / 360 ×… ', ' / 180')],
      ['Sagitta (segment height)', 'h = r − √(r² − c²/4) = r·(1 − cos(θ/2))'],
      ['Sector area', 'π·r²·θ / 360 = ½·r²·θ (rad)'],
      ['Segment area', '½·r²·(θ − sin θ) (θ in radians) = sector − triangle'],
      ['Radius from chord and sagitta', 'r = c² / (8h) + h / 2'],
      ['Degrees to radians', 'rad = degrees × π / 180'],
    ]) + '</section>';
    return h;
  }

  // ======================= DENSITY =======================
  function renderDens() {
    const mats = D.materials;
    const shape = val('de_shape', 'round'), mode = val('de_mode', 'fwd'), matId = val('de_mat', 'steel');
    const sh = L.SHAPES[shape] || L.SHAPES.round;
    let h = '<section class="card"><h2>Density, mass &amp; volume</h2>';
    h += seg('de_mode', [['fwd', 'Sizes → mass'], ['rev', 'Mass → size']], 'fwd');
    h += sel('de_shape', 'Shape', Object.keys(L.SHAPES).map((k) => [k, L.SHAPES[k].name]), 'round');
    h += sel('de_mat', 'Material', mats.map((m) => [m.id, esc(m.name) + (m.rho ? ' — ' + fmt(m.rho) + ' kg/m³' : '')]), 'steel');
    const mat = mats.find((m) => m.id === matId) || mats[0];
    if (mat.id === 'custom') h += inp('de_rho', 'Custom density (kg/m³)');
    const lk = sh.solveLen;
    const solveKey = val('de_solve', lk);
    const dims = {};
    h += '<div class="row2">' + sh.dims.map(([k, lab]) => {
      if (mode === 'rev' && k === solveKey) return '<div class="field"><label>' + lab + ' (mm)</label><input type="text" value="worked out below" disabled></div>';
      return inp('de_' + shape + '_' + k, lab + ' (mm)');
    }).join('') + '</div>';
    if (mode === 'rev') {
      if (sh.dims.length > 1) h += sel('de_solve', 'Work out', sh.dims.map(([k, lab]) => [k, lab]), lk);
      h += inp('de_mass', 'Mass (kg)');
    }
    const rho = mat.id === 'custom' ? n('de_rho') : mat.rho;
    sh.dims.forEach(([k]) => { dims[k] = n('de_' + shape + '_' + k); });
    let out = '';
    const errs = [];
    if (bad(rho, ...Object.values(dims))) errs.push('Enter numbers only.');
    else if (!(rho > 0)) errs.push('Choose a material or enter a custom density above 0.');
    if (errs.length) out = err(errs);
    else if (mode === 'fwd') {
      const missing = sh.dims.some(([k]) => dims[k] === null);
      const e2 = L.shapeCheck(shape, dims);
      if (missing) out = '<p class="note">Enter all the sizes.</p>';
      else if (e2.length) out = err(e2);
      else {
        const m = L.massFromDims(shape, dims, rho);
        out = big([['Mass', fmt(m.kg) + ' kg', m.kg < 1 ? fmt(m.kg * 1000) + ' g' : fmt(m.kg / 1000) + ' t'], ['Volume', fmt(m.litres) + ' L', fmt(m.m3) + ' m³'], ['Density used', fmt(rho) + ' kg/m³', esc(mat.name), true]]);
      }
    } else {
      const mass = n('de_mass');
      const need = sh.dims.filter(([k]) => k !== solveKey);
      if (bad(mass)) out = err(['Enter numbers only.']);
      else if (mass === null || need.some(([k]) => dims[k] === null)) out = '<p class="note">Enter the mass and the other sizes.</p>';
      else if (!(mass > 0)) out = err(['Mass must be more than 0.']);
      else {
        const e2 = L.shapeCheck(shape, Object.fromEntries(need.map(([k]) => [k, dims[k]])));
        let x = L.dimFromMass(shape, dims, rho, mass, solveKey);
        if (shape === 'tube' && solveKey === 'D') { // D appears squared via OD and ID: solve numerically
          const t = dims.t, Lt = dims.L, target = mass / rho * 1e9;
          let lo = 2 * t + 1e-9, hi = 1e6;
          for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (L.SHAPES.tube.vol({ D: mid, t, L: Lt }) < target) lo = mid; else hi = mid; }
          x = (lo + hi) / 2;
        }
        if (shape === 'tube' && solveKey === 't') { const od = dims.D, id = Math.sqrt(od * od - (mass / rho * 1e9) / dims.L * 4 / Math.PI); x = (od - id) / 2; }
        const dd = Object.assign({}, dims); dd[solveKey] = x;
        const e3 = L.shapeCheck(shape, dd);
        if (e2.length) out = err(e2);
        else if (!Number.isFinite(x) || e3.length) out = err(e3.length ? e3 : ['That mass does not fit these sizes.']);
        else {
          const lab = sh.dims.find(([k]) => k === solveKey)[1];
          out = big([[lab, fmt(x) + ' mm', fmt(x / 1000) + ' m'], ['Volume', fmt(mass / rho * 1000) + ' L', 'mass / density'], ['Density used', fmt(rho) + ' kg/m³', esc(mat.name), true]]);
        }
      }
    }
    if (mat.note) h += '<p class="note' + (mat.flag ? '' : '') + '">' + esc(mat.note) + '</p>';
    if (shape === 'hex') h += '<p class="note">Hex bar area = (√3 / 2) × across flats² ≈ 0.866 × AF².</p>';
    if (shape === 'tube') h += '<p class="note">Tube: metal only, inside diameter = OD − 2 × wall.</p>';
    if (/tank/.test(shape)) h += '<p class="note">Tank sizes are internal; the result is the contents if the material is the liquid, or use a metal density only for a solid block of that size.</p>';
    h += '<div class="res">' + out + '</div>';
    h += '<p class="src">Mass = volume × density. 1 litre = 0.001 m³.</p></section>';
    h += '<section class="card"><h3>Densities used</h3><div class="scroll"><table class="data"><thead><tr><th class="l">Material</th><th>kg/m³</th><th class="l">Source</th></tr></thead><tbody>' +
      mats.filter((m) => m.rho).map((m) => '<tr><td class="l">' + esc(m.name) + '</td><td>' + fmt(m.rho) + '</td><td class="l">' + esc(shortSrc(m.src)) + '</td></tr>').join('') + '</tbody></table></div><p class="src">Full references on the Sources tab.</p></section>';
    return h;
  }
  const SRCSHORT = { mesteel: 'MESteel plate weights', en1991: 'BS EN 1991-1-1 Annex A', leea: 'LEEA weight table', bssa: 'BSSA / BS EN 10088-1', en1563: 'DIN EN 1563', iso1127: 'ISO 1127', fasoplast: 'Fasoplast PVC-U data', gf: 'GF piping manual' };
  const shortSrc = (id) => SRCSHORT[id] || id;

  // ======================= PCD =======================
  function pcdSVG(res, D0) {
    const W = 360, H = 320, cx = 180, cy = 160, R0 = 112;
    let s = svgOpen(W, H, 'Bolt holes on a pitch circle');
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '" fill="none" stroke="#0b5cad" stroke-width="1.5" stroke-dasharray="6 4"/>';
    s += line([cx - R0 - 22, cy], [cx + R0 + 22, cy], 'stroke="#9aa7b5" stroke-width="1"') + line([cx, cy + R0 + 22], [cx, cy - R0 - 22], 'stroke="#9aa7b5" stroke-width="1"');
    s += txt(cx + R0 + 26, cy + 10, '+X', { anchor: 'start', size: 11, fill: '#5d6b7a' }) + txt(cx + 6, cy - R0 - 26, '+Y', { anchor: 'start', size: 11, fill: '#5d6b7a' });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="2.5" fill="#5d6b7a"/>';
    const hs = res.holes;
    hs.forEach((p, i) => {
      const x = cx + p.x / (D0 / 2) * R0, y = cy - p.y / (D0 / 2) * R0;
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="#fff" stroke="#a05a00" stroke-width="2"/>';
      const lx = cx + (x - cx) * 1.2, ly = cy + (y - cy) * 1.2;
      if (hs.length <= 36) s += txt(lx, ly, String(p.i), { size: 12, fill: '#a05a00', halo: true });
    });
    if (hs.length >= 2 && hs.length <= 36) {
      const a = hs[0], b = hs[1];
      s += line([cx + a.x / (D0 / 2) * R0, cy - a.y / (D0 / 2) * R0], [cx + b.x / (D0 / 2) * R0, cy - b.y / (D0 / 2) * R0], 'stroke="#1a8a4a" stroke-width="2"');
    }
    return s + '</svg>';
  }
  function renderPcd() {
    let h = '<section class="card"><h2>PCD &amp; bolt-hole positions</h2>';
    h += '<div class="row3">' + inp('pc_d', 'PCD (mm)', '100') + inp('pc_n', 'Number of holes', '8') + inp('pc_s', 'Start angle (°)', '0') + '</div>';
    h += '<p class="note">Angles are measured from the +X axis (3 o\'clock), anticlockwise positive. Holes are numbered in that direction from the start angle. X and Y are from the centre.</p>';
    const Dp = n('pc_d'), N = n('pc_n'), st = n('pc_s');
    let out = '', dia = '';
    if (bad(Dp, N, st)) out = err(['Enter numbers only.']);
    else if (Dp === null || N === null) out = '<p class="note">Enter the PCD and number of holes.</p>';
    else if (!(Dp > 0) || !(N >= 1) || Math.floor(N) !== N || N > 200) out = err(['PCD must be more than 0 and holes a whole number from 1 to 200.']);
    else {
      const r = L.pcd(Dp, N, st || 0);
      dia = pcdSVG(r, Dp);
      out = big([['Chord between adjacent holes', fmt(r.chord) + ' mm', 'PCD × sin(180° / N)'], ['Spacing along PCD', fmt(r.spacing) + ' mm', 'π × PCD / N']]);
      out += '<div class="scroll"><table class="data"><thead><tr><th>Hole</th><th>Angle °</th><th>X mm</th><th>Y mm</th></tr></thead><tbody>' + r.holes.map((p) => '<tr><td>' + p.i + '</td><td>' + fmt(p.ang) + '</td><td>' + fmt(clean(p.x)) + '</td><td>' + fmt(clean(p.y)) + '</td></tr>').join('') + '</tbody></table></div>';
      out += steps([{ f: 'X = (PCD / 2) × cos θ, Y = (PCD / 2) × sin θ', w: 'θ = start angle + (hole − 1) × 360° / N' }]);
    }
    h += dia + '<div class="res">' + out + '</div></section>';
    h += '<section class="card">' + ref('Formulas reference', [['Hole angle', 'θᵢ = start + (i − 1) × 360° / N'], ['Coordinates', 'X = R·cos θ, Y = R·sin θ, R = PCD / 2'], ['Chord between adjacent holes', 'PCD × sin(180° / N)'], ['Hole spacing on the PCD', 'π × PCD / N'], ['Radius from X, Y', 'R = √(X² + Y²)']]) + '</section>';
    return h;
  }

  // ======================= TANKS =======================
  function tankSVG(frac) {
    const W = 360, H = 210, cx = 110, cy = 105, R0 = 80;
    const f = Math.max(0, Math.min(1, frac));
    let s = svgOpen(W, H, 'Horizontal cylindrical tank part filled');
    s += '<defs><clipPath id="fm-tc"><circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '"/></clipPath></defs>';
    const yl = cy + R0 - f * 2 * R0;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '" fill="#f4f7fb"/>';
    s += '<rect x="' + (cx - R0) + '" y="' + yl.toFixed(1) + '" width="' + 2 * R0 + '" height="' + (cy + R0 - yl).toFixed(1) + '" fill="#9cc6ef" clip-path="url(#fm-tc)"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R0 + '" fill="none" stroke="#0b5cad" stroke-width="2.5"/>';
    s += line([cx + R0 + 14, cy + R0], [cx + R0 + 14, yl], 'stroke="#a05a00" stroke-width="2"');
    s += line([cx + R0 + 8, cy + R0], [cx + R0 + 20, cy + R0], 'stroke="#a05a00" stroke-width="2"') + line([cx + R0 + 8, yl], [cx + R0 + 20, yl], 'stroke="#a05a00" stroke-width="2"');
    s += txt(cx + R0 + 26, (cy + R0 + yl) / 2, 'depth h', { anchor: 'start', size: 13, fill: '#a05a00' });
    s += line([cx, cy], [cx, cy + R0], 'stroke="#5d6b7a" stroke-width="1.5" stroke-dasharray="5 4"') + txt(cx - 8, cy + R0 / 2, 'D', { anchor: 'end', size: 13, fill: '#5d6b7a' });
    return s + '</svg>';
  }
  function renderTank() {
    const mode = val('tk_mode', 'pipe');
    let h = '<section class="card"><h2>Pipe &amp; tank volumes</h2>';
    h += seg('tk_mode', [['pipe', 'Pipe'], ['horiz', 'Horizontal tank'], ['vert', 'Vertical tank']], 'pipe');
    let out = '', dia = '';
    if (mode === 'pipe') {
      h += '<div class="row2">' + inp('tk_bore', 'Bore / inside diameter (mm)') + inp('tk_len', 'Length (m)', '1') + '</div>';
      const b = n('tk_bore'), Ln = n('tk_len');
      if (bad(b, Ln)) out = err(['Enter numbers only.']);
      else if (b === null) out = '<p class="note">Enter the bore.</p>';
      else if (!(b > 0) || (Ln !== null && !(Ln > 0))) out = err(['Sizes must be more than 0.']);
      else {
        const lpm = L.litresPerM(b), len = Ln === null ? 1 : Ln;
        out = big([['Litres per metre', fmt(lpm) + ' L/m'], ['Volume for ' + fmt(len) + ' m', fmt(lpm * len) + ' L', fmt(lpm * len / 1000) + ' m³']]);
        out += steps([{ f: 'Litres per metre = π × bore² / 4 / 1000 (bore in mm)', w: 'π × ' + fmt(b) + '² / 4 / 1000 = ' + fmt(lpm) }]);
      }
    } else if (mode === 'horiz') {
      h += '<div class="row3">' + inp('tk_hd', 'Internal diameter (mm)') + inp('tk_hl', 'Internal length (mm)') + inp('tk_hh', 'Liquid depth (mm)') + '</div>';
      h += '<p class="note">Horizontal cylinder with flat ends. Dished ends are not included.</p>';
      const Dd = n('tk_hd'), Ll = n('tk_hl'), hh = n('tk_hh');
      let frac = 0.4;
      if (bad(Dd, Ll, hh)) out = err(['Enter numbers only.']);
      else if (Dd === null || Ll === null) out = '<p class="note">Enter the diameter and length, and the depth if part filled.</p>';
      else if (!(Dd > 0) || !(Ll > 0) || (hh !== null && hh < 0)) out = err(['Sizes must be more than 0.']);
      else {
        const depth = hh === null ? Dd : hh;
        const r = L.horizTank(Dd, Ll, depth); frac = r.frac;
        const full = L.cylLitres(Dd, Ll);
        out = big([['Contents', fmt(r.litres) + ' L', fmt(r.litres / 1000) + ' m³'], ['Full capacity', fmt(full) + ' L'], ['Filled', fmt(r.frac * 100) + ' %', '', true]]);
        if (depth > Dd) out += warn(['Depth is more than the diameter, so the tank is taken as full.']);
        out += steps([{ f: 'Segment area = r²·acos((r − h) / r) − (r − h)·√(2rh − h²)', w: 'r = ' + fmt(Dd / 2) + ' mm, h = ' + fmt(Math.min(depth, Dd)) + ' mm → area = ' + fmt(r.area) + ' mm²' }, { f: 'Volume = segment area × length', w: fmt(r.area) + ' × ' + fmt(Ll) + ' mm³ = ' + fmt(r.litres) + ' L' }]);
      }
      dia = tankSVG(frac);
    } else {
      h += seg('tk_vshape', [['round', 'Cylindrical'], ['rect', 'Rectangular']], 'round');
      const vs = val('tk_vshape', 'round');
      if (vs === 'round') h += '<div class="row3">' + inp('tk_vd', 'Internal diameter (mm)') + inp('tk_vh', 'Internal height (mm)') + inp('tk_vf', 'Liquid depth (mm)') + '</div>';
      else h += '<div class="row2">' + inp('tk_vl', 'Internal length (mm)') + inp('tk_vw', 'Internal width (mm)') + '</div><div class="row2">' + inp('tk_vh', 'Internal height (mm)') + inp('tk_vf', 'Liquid depth (mm)') + '</div>';
      const hh = n('tk_vh'), f = n('tk_vf');
      const a1 = vs === 'round' ? n('tk_vd') : n('tk_vl'), a2 = vs === 'round' ? null : n('tk_vw');
      if (bad(hh, f, a1, a2)) out = err(['Enter numbers only.']);
      else if (a1 === null || hh === null || (vs === 'rect' && a2 === null)) out = '<p class="note">Enter the sizes.</p>';
      else if (!(a1 > 0) || !(hh > 0) || (a2 !== null && !(a2 > 0)) || (f !== null && f < 0)) out = err(['Sizes must be more than 0.']);
      else {
        const vol = (d) => vs === 'round' ? L.cylLitres(a1, d) : L.rectTank(a1, a2, d);
        const depth = f === null ? hh : Math.min(f, hh);
        out = big([['Contents', fmt(vol(depth)) + ' L', fmt(vol(depth) / 1000) + ' m³'], ['Full capacity', fmt(vol(hh)) + ' L']]);
        if (f !== null && f > hh) out += warn(['Depth is more than the height, so the tank is taken as full.']);
        out += steps([{ f: vs === 'round' ? 'Volume = π × D² / 4 × depth' : 'Volume = length × width × depth', w: 'Contents = ' + fmt(vol(depth)) + ' L' }]);
      }
    }
    h += dia + '<div class="res">' + out + '</div></section>';
    h += '<section class="card">' + ref('Formulas reference', [
      ['Litres per metre of pipe', 'π × bore² / 4 / 1 000 000 × 1000, bore in mm'],
      ['Cylinder volume', 'V = π·r²·L'],
      ['Horizontal cylinder, part filled', 'A = r²·acos((r − h) / r) − (r − h)·√(2rh − h²); V = A × L'],
      ['Vertical cylinder', 'V = π·r² × depth'],
      ['Rectangular tank', 'V = L × W × depth'],
      ['Litres', '1 L = 1 000 000 mm³ = 0.001 m³'],
    ]) + '</section>';
    return h;
  }

  // ======================= OFFSETS =======================
  function offSVG(O, Rn, ang) {
    const W = 360, H = 220;
    let s = svgOpen(W, H, 'Pipe offset: offset, run and travel');
    const x0 = 40, y1 = 170, x1 = 300, y0 = 60;
    s += '<polyline points="' + x0 + ',' + y1 + ' 130,' + y1 + ' 220,' + y0 + ' ' + x1 + ',' + y0 + '" fill="none" stroke="#0b5cad" stroke-width="5" stroke-linejoin="round"/>';
    s += line([130, y1], [220, y1], 'stroke="#9aa7b5" stroke-width="1.5" stroke-dasharray="5 4"') + line([220, y1], [220, y0], 'stroke="#9aa7b5" stroke-width="1.5" stroke-dasharray="5 4"');
    s += txt(175, y1 + 16, 'run', { size: 13, fill: '#5d6b7a' });
    s += txt(228, (y0 + y1) / 2, 'offset', { anchor: 'start', size: 13, fill: '#5d6b7a' });
    s += txt(160, (y0 + y1) / 2 - 12, 'travel', { anchor: 'end', size: 13, fill: '#a05a00' });
    s += txt(150, y1 - 10, fmt(ang) + '°', { size: 12, fill: '#c0392b' });
    return s + '</svg>';
  }
  function renderOff() {
    const mode = val('of_mode', 'off');
    let h = '<section class="card"><h2>Offsets &amp; mitres</h2>';
    h += seg('of_mode', [['off', 'Pipe offset'], ['lob', 'Lobster-back / mitre'], ['brace', 'Brace / rafter']], 'off');
    let out = '', dia = '';
    if (mode === 'off') {
      h += '<div class="row2">' + inp('of_o', 'Offset / set (mm)') + inp('of_r', 'Run (mm)') + '</div>';
      h += '<p class="note">Offset (set) is the sideways shift; run is the distance along the original line between the start and end of the shift. Travel is the centre-to-centre length of the diagonal piece, before allowing for fitting take-off.</p>';
      const O = n('of_o'), Rn = n('of_r');
      if (bad(O, Rn)) out = err(['Enter numbers only.']);
      else if (O === null || Rn === null) out = '<p class="note">Enter the offset and run.</p>';
      else if (!(O > 0) || !(Rn > 0)) out = err(['Offset and run must be more than 0.']);
      else {
        const r = L.offset(O, Rn);
        dia = offSVG(O, Rn, r.angle);
        out = big([['Travel', fmt(r.travel) + ' mm'], ['Angle to run', deg(r.angle)], ['Travel for 45° fittings', fmt(O * Math.SQRT2) + ' mm', 'offset × 1.414'], ['Angle to offset line', deg(r.angleFromOffset)]]);
        out += steps([{ f: 'Travel = √(offset² + run²)', w: '√(' + fmt(O) + '² + ' + fmt(Rn) + '²) = ' + fmt(r.travel) }, { f: 'tan θ = offset / run', w: 'θ = arctan(' + fmt(O) + ' / ' + fmt(Rn) + ') = ' + deg(r.angle) }]);
      }
    } else if (mode === 'lob') {
      h += '<div class="row2">' + inp('of_turn', 'Bend / turn angle (°)', '90') + inp('of_n', 'Number of pieces', '3') + '</div>';
      h += '<p class="note">Pieces = straight sections in the bend, end pieces included (a 3-piece 90° bend has two joints). Cut angle is measured from square across the pipe. For a single mitre, use 2 pieces.</p>';
      const t = n('of_turn'), N = n('of_n');
      if (bad(t, N)) out = err(['Enter numbers only.']);
      else if (t === null || N === null) out = '<p class="note">Enter the turn angle and number of pieces.</p>';
      else if (!(t > 0) || t >= 180 || !(N >= 2) || Math.floor(N) !== N) out = err(['Turn must be between 0° and 180°, and pieces a whole number of 2 or more.']);
      else {
        const r = L.lobster(t, N);
        out = big([['Cut angle from square', deg(r.cut), 'on each end at a joint'], ['Turn at each joint', deg(r.deflect)], ['Joints', String(r.joints)], ['Single mitre cut', deg(L.mitre(t)), 'for one joint taking the whole turn']]);
        out += steps([{ f: 'Joints = pieces − 1', w: N + ' − 1 = ' + r.joints }, { f: 'Turn at each joint = bend angle / joints', w: fmt(t) + '° / ' + r.joints + ' = ' + deg(r.deflect) }, { f: 'Cut angle = turn at joint / 2', w: deg(r.deflect) + ' / 2 = ' + deg(r.cut) }]);
      }
    } else {
      h += '<div class="row2">' + inp('of_rise', 'Rise (mm)') + inp('of_run', 'Run (mm)') + '</div>';
      const ri = n('of_rise'), ru = n('of_run');
      if (bad(ri, ru)) out = err(['Enter numbers only.']);
      else if (ri === null || ru === null) out = '<p class="note">Enter the rise and run.</p>';
      else if (ri < 0 || !(ru > 0)) out = err(['Run must be more than 0 and rise 0 or more.']);
      else {
        const r = L.brace(ri, ru);
        out = big([['Brace length', fmt(r.len) + ' mm', 'between centre points'], ['Angle to horizontal', deg(r.angle)]]);
        out += steps([{ f: 'Length = √(rise² + run²)', w: '√(' + fmt(ri) + '² + ' + fmt(ru) + '²) = ' + fmt(r.len) }, { f: 'tan θ = rise / run', w: 'θ = ' + deg(r.angle) }]);
      }
    }
    h += dia + '<div class="res">' + out + '</div></section>';
    h += '<section class="card">' + ref('Formulas reference', [
      ['Offset travel', 'travel = √(offset² + run²)'],
      ['Offset angle', 'tan θ = offset / run'],
      ['45° offset', 'travel = offset × √2 = offset × 1.414'],
      ['Lobster-back cut', 'cut = bend angle / (2 × (pieces − 1))'],
      ['Single mitre', 'cut from square = turn / 2'],
      ['Brace / rafter', 'length = √(rise² + run²)'],
    ]) + '</section>';
    return h;
  }

  // ======================= SLOPES =======================
  function renderSlope() {
    let h = '<section class="card"><h2>Slopes &amp; gradients</h2>';
    h += '<div class="row2">' + sel('sl_k', 'I know the slope as…', [['pct', 'Percent (%)'], ['oneInX', '1 in X'], ['deg', 'Degrees (°)']], 'pct') + inp('sl_v', 'Value') + '</div>';
    h += inp('sl_len', 'Horizontal length for fall (m) — optional');
    const k = val('sl_k', 'pct'), v = n('sl_v'), Ln = n('sl_len');
    let out = '';
    if (bad(v, Ln)) out = err(['Enter numbers only.']);
    else if (v === null) out = '<p class="note">Enter a value. Example: 2% = 1 in 50 = 1.146°.</p>';
    else if (k === 'oneInX' && v === 0) out = err(['X cannot be 0 in “1 in X”.']);
    else if (k === 'deg' && Math.abs(v) >= 90) out = err(['Angle must be between −90° and 90°.']);
    else {
      const r = L.slope(k, v);
      out = big([['Percent', fmt(r.pct) + ' %'], ['Ratio', Number.isFinite(r.oneInX) ? '1 in ' + fmt(Math.abs(r.oneInX)) + (r.g < 0 ? ' (fall)' : '') : 'level'], ['Angle', deg(r.deg)], ['Rise / run', fmt(r.g)]]);
      if (Ln !== null) {
        if (!(Ln > 0)) out += err(['Length must be more than 0.']);
        else { const f = L.fall(r.g, Ln); out += big([['Fall over ' + fmt(Ln) + ' m (horizontal)', fmt(f * 1000) + ' mm', fmt(f) + ' m', true]]); out += steps([{ f: 'Fall = horizontal length × rise/run', w: fmt(Ln) + ' × ' + fmt(r.g) + ' = ' + fmt(f) + ' m' }]); }
      }
      out += steps([{ f: '% = 100 × tan θ; 1 in X, X = 1 / tan θ', w: fmt(r.pct) + ' %, ' + (Number.isFinite(r.oneInX) ? '1 in ' + fmt(Math.abs(r.oneInX)) : 'level') + ', ' + deg(r.deg) }]);
    }
    h += '<div class="res">' + out + '</div><p class="note">Gradients are rise divided by horizontal run. Negative values mean a fall.</p></section>';
    h += '<section class="card">' + ref('Formulas reference', [['Percent from degrees', '% = 100 × tan θ'], ['Degrees from percent', 'θ = arctan(% / 100)'], ['1 in X from percent', 'X = 100 / %'], ['Percent from 1 in X', '% = 100 / X'], ['Fall', 'fall = horizontal length × tan θ']]) + '</section>';
    return h;
  }

  // ======================= SOURCES =======================
  function renderSrc() {
    let h = '<section class="card"><h2>Sources</h2><p class="note">The maths sections use standard formulas. Only the material densities are taken from sources:</p><ol class="srcs">' +
      Object.values(D.sources).map((s) => '<li>' + (s.u ? '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>' : esc(s.t)) + '</li>').join('') + '</ol>' +
      '<p class="note">kN/m³ values in EN 1991-1-1 are converted at g = 9.81 m/s². ⚠ marks a rounded average or a value picked from a range.</p></section>';
    return h;
  }

  // ---------- render / events ----------
  const R = { tri: renderTri, circ: renderCirc, dens: renderDens, pcd: renderPcd, tank: renderTank, off: renderOff, slope: renderSlope, src: renderSrc };
  function render() {
    const tab = R[S.tab] ? S.tab : 'tri';
    document.querySelectorAll('#fm-nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    $('fm-main').innerHTML = R[tab]();
  }
  function onChange(e) {
    const el = e.target;
    if (!el.dataset || !el.dataset.k) return;
    S[el.dataset.k] = el.value;
    // shape change resets which dimension is solved
    if (el.dataset.k === 'de_shape') delete S.de_solve;
    save();
    const id = el.id, pos = el.selectionStart;
    render();
    const again = $(id);
    if (again && el.tagName === 'INPUT') { again.focus(); try { again.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } }
  }
  document.addEventListener('input', onChange);
  document.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') onChange(e); });
  document.addEventListener('click', (e) => {
    const tb = e.target.closest('#fm-nav button');
    if (tb) { S.tab = tb.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
    const sb = e.target.closest('.seg button');
    if (sb) { S[sb.parentNode.dataset.seg] = sb.dataset.v; save(); render(); return; }
    const cb = e.target.closest('[data-clear]');
    if (cb) { const p = cb.dataset.clear; Object.keys(S).forEach((k) => { if (k.startsWith(p)) delete S[k]; }); save(); render(); }
  });
  render();
})();
