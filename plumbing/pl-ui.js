/* pl-ui.js — screens for Plumbing (global PlUI). Storage key: plumbing.state */
(function () {
  const D = window.PL_DATA, L = window.PlLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('plumbing.state', {}) || {};
  const save = () => store.set('plumbing.state', S);
  const DEF = { cu_od: '15.14', off_a: '45', off_o: '100', off_x: '300', bd_r: '', bd_a: '90', ex_m: 'cu', ex_l: '10', ex_t: '60', bsp_od: '20.9' };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const n = (k) => L.num(val(k));
  const W = '⚠';

  // ---------- builders (same pattern as the sibling apps) ----------
  const lh = (k, label, hint) => '<div class="lh"><label for="pl-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="decimal" autocomplete="off" id="pl-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const optList = (k, opts) => opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k)) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const sel = (k, label, opts, hint) => '<div class="field">' + lh(k, label, hint) + '<select id="pl-' + k + '" data-k="' + k + '">' + optList(k, opts) + '</select></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0]) + '</a>' : id; }).join('; ') + '</div>';
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const table = (head, rows) => '<div class="scroll"><table class="data"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' class="l"' : '') + '>' + (c === null || c === undefined ? '—' : c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const wtable = (head, rows) => '<div class="scroll"><table class="data how"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const ol = (items) => '<ol class="steps">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ol>';
  const det = (title, body, open) => '<details class="ref"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="body">' + body + '</div></details>';
  const useAvoid = (use, avoid) => '<div class="ua"><div class="u"><h3>Use when</h3>' + ul(use) + '</div><div class="a"><h3>Avoid when</h3>' + ul(avoid) + '</div></div>';
  const jump = (items) => '<div class="jump">' + items.map((i) => '<a href="#' + i[0] + '" data-to="' + i[0] + '">' + i[1] + '</a>').join('') + '</div>';

  // ---------- SVG helpers ----------
  const svg = (w, h, label, body) => '<svg class="dia" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  const tx = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 12) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || '#1d2733') + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle"' + (o.style ? ' font-style="' + o.style + '"' : '') + '>' + s + '</text>'; };
  const B = '#0b5cad', K = '#1d2733', MID = '#8a97a6', GR = '#dfe5ec', NUT = '#c3ccd6', COP = '#e3a678', COP2 = '#cf8a5a', BRASS = '#e6c46a', SOL = '#9aa5b1', WAT = '#cfe2f7', PLA = '#eef3f9', WALL = '#d8d2c4';
  const ln = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linecap="round"/>';
  const rc = (x, y, w, h, st) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (st && st.rx ? ' rx="' + st.rx + '"' : '') + ' fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 1.5 : st.w) + '"/>';
  const ci = (x, y, r, st) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 1.5 : st.w) + '"/>';
  const pg = (pts, st) => '<polygon points="' + pts.map((p) => p.join(',')).join(' ') + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 1.5 : st.w) + '" stroke-linejoin="round"/>';
  const pa = (d, st) => '<path d="' + d + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '" stroke-linejoin="round" stroke-linecap="' + ((st && st.cap) || 'round') + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const head = (x, y, a, c) => { const h = 8, s = 4; const bx = x - h * Math.cos(a), by = y - h * Math.sin(a); return '<polygon points="' + x + ',' + y + ' ' + (bx + s * Math.sin(a)).toFixed(1) + ',' + (by - s * Math.cos(a)).toFixed(1) + ' ' + (bx - s * Math.sin(a)).toFixed(1) + ',' + (by + s * Math.cos(a)).toFixed(1) + '" fill="' + (c || B) + '"/>'; };
  // dimension line with arrow heads at both ends
  const dim = (x1, y1, x2, y2, c) => { c = c || B; const a = Math.atan2(y2 - y1, x2 - x1); return ln(x1, y1, x2, y2, { c, w: 1.5 }) + head(x2, y2, a, c) + head(x1, y1, a + Math.PI, c); };
  // mirror a half-section about the centre line y = cl
  const mir = (body, cl) => body + '<g transform="matrix(1 0 0 -1 0 ' + (2 * cl) + ')">' + body + '</g>';
  // pipe drawn along a centreline path: dark outline then fill colour
  const pipe = (d, wd, fill) => pa(d, { c: K, w: wd + 3, cap: 'butt' }) + pa(d, { c: fill || COP, w: wd, cap: 'butt' });
  // Callouts: labels in a right-hand column; slots assigned so no two leaders cross (tries every order, up to 7 labels).
  // Leaders carry class "lead" for the layout check.
  const segX = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
  function labs(arr, lx) {
    lx = lx || 222; const slots = arr.map((a) => a[1]).sort((p, q) => p - q); const nn = arr.length;
    let best = null, bestCost = Infinity; const perm = [], used = [];
    const rec = () => { if (perm.length === nn) { let x = 0; for (let i = 0; i < nn; i++) for (let j = i + 1; j < nn; j++) if (segX([lx - 4, slots[perm[i]]], [arr[i][2], arr[i][3]], [lx - 4, slots[perm[j]]], [arr[j][2], arr[j][3]])) x++; let len = 0; for (let i = 0; i < nn; i++) len += Math.hypot(lx - arr[i][2], slots[perm[i]] - arr[i][3]); const cost = x * 1e6 + len; if (cost < bestCost) { bestCost = cost; best = perm.slice(); } return; }
      for (let s = 0; s < nn; s++) if (!used[s]) { used[s] = 1; perm.push(s); rec(); perm.pop(); used[s] = 0; } };
    rec();
    return arr.map((a, i) => { const ly = slots[best[i]]; return '<line class="lead" x1="' + (lx - 4) + '" y1="' + ly + '" x2="' + a[2] + '" y2="' + a[3] + '" stroke="' + MID + '" stroke-width="1" stroke-linecap="round"/>' + ci(a[2], a[3], 2.2, { f: MID, c: MID, w: 0 }) + tx(lx, ly, a[0], { anchor: 'start' }); }).join('');
  }
  const cline = (x1, x2, y) => ln(x1, y, x2, y, { c: MID, w: 1, dash: '8 3 2 3' });

  // ---------- diagrams ----------
  function dCompression() {
    const cl = 95;
    const half = rc(8, 65, 142, 6, { f: COP }) +
      pg([[116, 57], [116, 55], [150, 55], [150, 45], [200, 45], [200, 71], [150, 71], [150, 65], [130, 65]], { f: GR }) +
      pg([[92, 64], [92, 43], [146, 43], [146, 55], [104, 55], [104, 64]], { f: NUT }) +
      pg([[104, 65], [104, 60], [107, 58], [114, 58], [126, 65]], { f: BRASS });
    return svg(340, 190, 'Compression fitting cross-section', mir(half, cl) + cline(4, 206, cl) + tx(40, 142, 'Copper tube') +
      labs([['Capnut', 24, 120, 48], ['Body', 46, 178, 50], ['Thread', 68, 134, 55], ['Olive (ring)', 90, 111, 61], ['Tube stop', 112, 150, 68]]));
  }
  function dSolder(ring) {
    const cl = 110;
    const fit = ring ? [[90, 82], [90, 76], [118, 76], [122, 68], [138, 68], [142, 76], [200, 76], [200, 92], [170, 92], [170, 82], [140, 82], [138, 75], [122, 75], [120, 82]]
      : [[90, 82], [90, 76], [200, 76], [200, 92], [170, 92], [170, 82]];
    let half = rc(8, 86, 162, 6, { f: COP }) + pg(fit, { f: COP2 });
    if (ring) half += rc(122.5, 75.5, 15, 6.5, { f: SOL, w: 1 });
    let body = mir(half, cl) + cline(4, 206, cl) + tx(40, 158, 'Copper tube');
    const lb = [['Fitting socket', 40, 186, 80], ['Tube stop', 128, 170, 88]];
    if (ring) { lb.push(['Solder ring', 62, 130, 78]); lb.push(['Capillary gap', 84, 104, 84]); lb.push(['Ring shows here', 106, 91, 84]); }
    else { body += pa('M 56 18 L 66 18 Q 82 18 86 46 L 88 78', { c: SOL, w: 3.5 }) + tx(50, 18, 'Solder', { anchor: 'end' }); lb.push(['Feed at mouth', 62, 88, 72]); lb.push(['Capillary gap', 84, 120, 84]); }
    return svg(340, 180, ring ? 'Solder ring fitting cross-section' : 'End-feed fitting cross-section', body + labs(lb));
  }
  function dPress() {
    const cl = 100;
    const half = rc(8, 70, 167, 6, { f: COP }) +
      pg([[95, 69], [95, 63], [100, 52], [130, 52], [135, 63], [200, 63], [200, 76], [175, 76], [175, 69], [131, 69], [129, 57], [101, 57], [99, 69]], { f: GR }) +
      ci(115, 63, 5.6, { f: '#2c3440', c: K, w: 1 }) + ln(88, 67, 88, 77, { c: B, w: 3 });
    const jaw = pa('M 92 60 L 92 44 L 138 44 L 138 60', { c: B, w: 1.5, dash: '5 3' });
    return svg(340, 200, 'Press fitting cross-section', mir(half, cl) + jaw + cline(4, 206, cl) + tx(40, 146, 'Tube') +
      labs([['Press jaw', 22, 120, 44], ['Bead', 44, 128, 53], ['O-ring', 66, 115, 63], ['Depth mark', 88, 88, 68], ['Tube stop', 110, 175, 72]]));
  }
  function dPush() {
    const cl = 100;
    const half = rc(8, 70, 162, 6, { f: PLA }) + rc(128, 76, 42, 4, { f: '#9fb3c8', w: 1 }) +
      pg([[60, 56], [60, 40], [200, 40], [200, 80], [170, 80], [170, 69], [118, 69], [118, 57], [106, 57], [106, 69], [100, 69], [100, 56]], { f: GR }) +
      rc(46, 57, 36, 12, { f: '#c9d9ee', w: 1.2 }) + rc(84, 57, 14, 6, { f: SOL, w: 1 }) + pg([[86, 63], [91, 63], [90, 69.5]], { f: SOL, w: 1 }) + pg([[92, 63], [97, 63], [96, 69.5]], { f: SOL, w: 1 }) +
      ci(112, 63.5, 5.4, { f: '#2c3440', c: K, w: 1 });
    return svg(340, 200, 'Push-fit fitting cross-section', mir(half, cl) + cline(4, 206, cl) + tx(30, 146, 'Pipe') +
      labs([['Body', 20, 160, 44], ['Release collet', 42, 52, 60], ['Grip teeth', 64, 91, 66], ['O-ring', 86, 112, 62], ['Pipe stop', 108, 170, 74], ['Pipe insert', 130, 150, 78]]));
  }
  function dBend90() {
    const d = 'M 30 150 H 140 A 50 50 0 0 0 190 100 V 22';
    const body = rc(16, 138, 14, 24, { f: GR }) + pipe(d, 11) +
      pa('M 140 150 H 190 V 100', { c: MID, w: 1, dash: '4 3' }) + ln(140, 140, 140, 156, { c: B, w: 2.5 }) +
      ln(140, 100, 175.4, 135.4, { c: MID, w: 1 }) + tx(150, 128, 'R') +
      ln(30, 166, 30, 189, { c: MID, w: 1 }) + ln(196, 104, 196, 189, { c: MID, w: 1 }) + dim(31, 185, 195, 185) +
      tx(113, 206, 'A = fixed end to back of bend') + tx(32, 128, 'Fixed end', { anchor: 'start' }) + tx(132, 108, 'Bend start mark', { anchor: 'end' }) + tx(158, 171, 'Setback = R') +
      labs([['Back of bend', 60, 196, 60], ['Intersection', 150, 190, 150]], 222);
    return svg(340, 214, '90 degree bend marking', body);
  }
  function dMeasure() {
    // 90 degree bend laid flat; outside lines of both legs extended to the back corner C = (206, 172)
    const d = 'M 24 144 H 140 A 60 60 0 0 0 200 84 V 16';
    const body = pipe(d, 11) +
      ln(14, 172, 214, 172, { c: MID, w: 1, dash: '5 3' }) + ln(206, 180, 206, 10, { c: MID, w: 1, dash: '5 3' }) +
      ci(206, 172, 3, { f: '#fff', c: B, w: 1.5 }) +
      ln(140, 150, 140, 178, { c: MID, w: 1 }) +
      ln(140, 180, 140, 190, { c: MID, w: 1 }) + ln(206, 180, 206, 190, { c: MID, w: 1 }) +
      dim(141, 188, 205, 188) + tx(150, 205, 'Outside radius', { anchor: 'end' }) +
      tx(128, 128, 'Bend starts', { anchor: 'end' }) + ln(134, 131, 140, 143, { c: MID, w: 1 }) +
      labs([['Back corner', 172, 206, 172], ['Straight edge', 40, 206, 30]], 226);
    return svg(340, 220, 'Measuring the outside radius of a 90 degree bend', body);
  }
  function dOffset() {
    const d = 'M 10 150 H 90 L 170 70 H 250';
    const arc = 'M 120 150 A 30 30 0 0 0 111.2 128.8';
    const body = pipe(d, 10) + ln(96, 150, 300, 150, { c: MID, w: 1, dash: '4 3' }) + ln(256, 70, 300, 70, { c: MID, w: 1, dash: '4 3' }) +
      dim(286, 72, 286, 148) + tx(300, 110, 'O', { anchor: 'start', size: 14 }) +
      ln(90, 158, 90, 182, { c: MID, w: 1 }) + ln(170, 78, 170, 182, { c: MID, w: 1 }) + dim(92, 176, 168, 176) + tx(130, 191, 'A', { size: 14 }) +
      tx(112, 96, 'T', { size: 14 }) + pa(arc, { c: B, w: 1.5 }) + tx(133, 137, 'θ', { size: 14 }) + tx(250, 52, 'Upper run') + tx(40, 132, 'Lower run');
    return svg(340, 200, 'Offset geometry', body);
  }
  function dPassover() {
    const d = 'M 10 140 H 120 L 170 106 L 220 140 H 330';
    const body = ci(170, 140, 14, { f: COP }) + pipe(d, 10) + tx(170, 86, 'Centre bend') + tx(118, 165, 'Side bend') + tx(222, 165, 'Side bend') + tx(170, 182, 'Pipe crossed');
    return svg(340, 194, 'Passover', body);
  }
  function dCrank() {
    const d = 'M 10 140 H 90 L 120 96 H 220 L 250 140 H 330';
    const body = rc(8, 150, 324, 12, { f: WALL, w: 1 }) + rc(130, 108, 80, 42, { f: WALL, w: 1 }) + pipe(d, 10) +
      tx(100, 84, 'Set out', { anchor: 'end' }) + tx(240, 84, 'Set back', { anchor: 'start' }) + tx(170, 178, 'Obstruction (e.g. pier)') + tx(50, 122, 'Wall line');
    return svg(340, 190, 'Crank round an obstruction', body);
  }
  function dAA() {
    const body = rc(62, 120, 136, 58, { f: WAT, w: 0 }) + pa('M 60 90 V 180 H 200 V 90', { c: K, w: 3 }) + pipe('M 110 8 V 50', 10, GR) +
      ln(40, 90, 214, 90, { c: MID, w: 1, dash: '4 3' }) + dim(134, 52, 134, 88);
    return svg(340, 190, 'Type AA air gap', body + labs([['Inlet pipe', 24, 110, 28], ['Air gap', 60, 134, 70], ['Spillover level', 96, 200, 90], ['Water', 132, 160, 150]]));
  }
  function dAB() {
    const body = rc(62, 120, 136, 58, { f: WAT, w: 0 }) + pa('M 60 60 V 180 H 200 V 118', { c: K, w: 3 }) + pa('M 200 96 V 60', { c: K, w: 3 }) + pa('M 196 118 H 204', { c: K, w: 2 }) +
      pipe('M 110 8 V 70', 10, GR) + ln(40, 108, 214, 108, { c: MID, w: 1, dash: '4 3' }) + dim(134, 72, 134, 106);
    return svg(340, 190, 'Type AB air gap', body + labs([['Inlet pipe', 24, 110, 30], ['Air gap', 56, 134, 89], ['Weir slot', 88, 200, 104], ['Critical level', 120, 182, 108], ['Water', 152, 160, 150]]));
  }
  function dTapGap() {
    const body = rc(12, 118, 196, 6, { f: GR, w: 1 }) + pipe('M 26 118 V 44 H 120 V 70', 10, '#c9d1da') +
      pa('M 70 120 Q 70 178 140 178 Q 200 178 200 120', { c: K, w: 3, f: '#fff' }) + ln(60, 120, 214, 120, { c: MID, w: 1, dash: '4 3' }) + dim(146, 76, 146, 118);
    return svg(340, 190, 'Type AUK2 tap gap', body + labs([['Tap outlet', 40, 120, 74], ['Tap gap', 72, 146, 97], ['Spillover (rim)', 104, 200, 120], ['Basin', 136, 160, 160]]));
  }

  // ---------- 1. Copper ----------
  function copperRows() {
    return D.COPPER.map((r) => { const c = (t) => t ? fmt(t.w, 1) : '—'; const p = (t) => t ? t.p : '—';
      const kg = (t) => t ? (t.kg !== null ? fmt(t.kg, 3) : fmt(L.cuMass(r.od, t.w), 3) + '<small>calc</small>') : '—';
      return [String(r.od), c(r.X), r.X ? r.X.t : '—', p(r.X), kg(r.X), c(r.Y), p(r.Y), kg(r.Y), c(r.Z), p(r.Z), kg(r.Z)]; });
  }
  function cuMatch() {
    const od = n('cu_od'); if (!Number.isFinite(od) || od <= 3 || od > 300) return errb('Enter the measured outside diameter in mm (for example 15.1).');
    const m = L.matchOD(od); const imp = m.imp; const dm = m.metric.d, di = imp.d;
    const metricLikely = Math.abs(dm) <= Math.max(0.15, m.tol * 2) && Math.abs(dm) <= Math.abs(di);
    const out = big([['Nearest EN 1057 size', m.metric.od + ' mm', 'You measured ' + (dm >= 0 ? '+' : '') + fmt(dm, 2) + ' mm from it. Mean-OD tolerance ±' + fmt(m.tol, 2) + ' mm.'],
      ['Nearest old imperial', imp.r[0] + ' (' + fmt(imp.r[2], 2) + ' mm)', (di >= 0 ? '+' : '') + fmt(di, 2) + ' mm from it. Metric neighbour: ' + imp.r[3] + ' mm.']]);
    const verdict = metricLikely ? '<p><b>Most likely metric ' + m.metric.od + ' mm.</b> Standard fittings for that size apply.</p>'
      : '<p><b>Could be imperial ' + imp.r[0] + '.</b> Use imperial olives or a metric-to-imperial adaptor coupling rather than assuming a metric fitting will seal ' + W + '.</p>';
    return out + verdict + '<p class="note">Measure with a vernier at two points 90° apart and average. Old pipe can be oval, so expect some scatter.</p>';
  }
  function copper() {
    return card('Copper tube to BS EN 1057',
      '<p>UK copper tube is made to BS EN 1057 from phosphorus-deoxidised copper CW024A. Three tempers: <b>R220</b> annealed (soft, coils), <b>R250</b> half hard (straight lengths), <b>R290</b> hard. The old BS 2871 table names are still used on site: Table X, Y and Z.</p>' +
      wtable(['Table', 'What it is', 'Typical use'], [
        ['X (Black Label)', 'Half hard R250 to 35 mm, hard R290 above', 'Above-ground hot and cold water, sanitation, central heating. Plastic-coated tube if it is buried.'],
        ['Y (White Label)', 'Thicker wall. R250 or R220 coils; R290 above 35 mm', 'Underground services (plastic coated) and soft coils. Pressures are higher than X.'],
        ['Z (Red Label)', 'Thin-wall hard R290', 'Straight runs only, with fittings for every change of direction. <b>Cannot be bent.</b>'],
      ]) + src('wedX', 'wedY', 'wedZ', 'mcib'), 'pl-cu') +
    card('Sizes, wall thickness, pressure and weight',
      '<p class="note">Wall in mm. Pressure is the maker\u2019s maximum working pressure in bar for water or gas up to 65 °C. kg/m from the maker; "calc" means calculated from OD, wall and copper density 8.9 g/cm³. Bore = OD − 2 × wall.</p>' +
      table(['OD mm', 'X wall', 'X temper', 'X bar', 'X kg/m', 'Y wall', 'Y bar', 'Y kg/m', 'Z wall', 'Z bar', 'Z kg/m'], copperRows()) +
      ul(['Y at 15–28 mm: the pressure shows half hard · annealed.', '6–12 mm and Table Z above 54 mm come from the old BS 2871 tables. EN 1057 itself is paywalled, so these sizes could not be checked against it ' + W + '.',
        '42 mm Table X: Wednesbury lists it as hard R290; Lawton lists 42 × 1.2 as R250 ' + W + '.', 'Microbore and soft coils (Lawton): 6 × 0.6, 8 × 0.6 and 10 × 0.7 (Table W, R220); 10 × 0.8, 15 × 1.0 and 22 × 1.2 (Table Y, R220).']) +
      src('wedX', 'wedY', 'wedZ', 'etb', 'lawton', 'mcib'), 'pl-cusize') +
    card('Old imperial pipe and size check',
      '<p>Before metrication (around 1972) UK copper was sold by nominal bore, so the OD is bigger than the name.</p>' +
      table(['Imperial', 'OD in', 'OD mm', 'Nearest metric', 'Difference'], D.IMPERIAL.map((r) => [r[0], fmt(r[1], 3), fmt(r[2], 2), r[3] + ' mm', (r[2] - r[3] >= 0 ? '+' : '') + fmt(r[2] - r[3], 2) + ' mm'])) +
      ul(['Joining new metric to old imperial: use imperial compression olives, or metric-to-imperial end-feed or solder-ring adaptor couplers.', 'Push-fit makers list old imperial pipe as a cause of weeping joints (Hep2O fault finding). Measure first.', 'Copper from Ireland or America is often not the same as UK sizes (different wall thickness), so measure it too.']) +
      '<h3>What size is this pipe?</h3>' + inp('cu_od', 'Measured outside diameter (mm)', 'Matches it to EN 1057 and old imperial sizes') + '<div id="pl-cum" class="res">' + cuMatch() + '</div>' +
      src('stev', 'hep', 'wedX'), 'pl-imp');
  }

  // ---------- 2. Fittings ----------
  function fittings() {
    return card('Fittings for copper',
      jump([['pl-fc', 'Compression'], ['pl-fs', 'Soldered'], ['pl-fp', 'Press'], ['pl-fpf', 'Push-fit']]) +
      '<p class="note">Fittings for copper are covered by BS EN 1254 (part 1 capillary, part 2 compression; other parts cover press and push-fit ends). The standard is paywalled, so the details below come from the makers\u2019 guides ' + W + '.</p>') +
    card('Compression (BS EN 1254-2)', dCompression() +
      '<p>The capnut drives the olive (compression ring) into the cone in the body, which squeezes it onto the tube to make a metal-to-metal seal. <b>Type A</b> is non-manipulative: the tube end is not shaped. <b>Type B</b> is manipulative: the tube end is flared or formed, and Mueller says buried copper should use Type B.</p>' +
      det('Making the joint (Conex steps)', ol(['Cut square with a rotary tube cutter, or a pipe slice for plastic. Never use an angle grinder or cutting torch.', 'Check for deep scratches or scores. If there are any, cut back.', 'Deburr inside and out.', 'Slide on the capnut, then the olive.', 'Push the tube fully into the body up to the tube stop and do the nut up hand tight.', 'Mark the nut and tube so you can count turns.', 'Tighten with a flat-faced or adjustable spanner (not serrated grips) by the turns in the table, or use a torque wrench.']), true) +
      '<h3>Tightening after hand tight ' + W + '</h3>' + table(['Tube (Conex)', '6–18 mm', '22 mm', '28–54 mm'], D.CONEX_TURNS) +
      table(['Other tube (Conex)', 'Turns'], D.CONEX_TURNS_OTHER) +
      table(['Size mm (copper only)', 'Torque Nm'], D.CONEX_TORQUE) +
      warn(W + ' Turns are specific to each maker. Pegler Yorkshire Kuterlite says 1 turn (360°) for 6–12 mm and ¾ turn (270°) for 15–54 mm, which is less than Conex gives for 15–18 mm half-hard tube. Use the figures for the fitting you are holding.') +
      det('Insertion depth, tube length and spanner (Conex)', table(['Tube mm', 'Insertion E mm', 'Min tube L mm', 'Min gap A mm', 'Spanner mm'], D.CONEX_DIMS)) +
      ul(['Jointing compound should not normally be needed and can spoil the metal-to-metal seal. Conex says 54 mm may need a WRAS-approved sealant.', 'Soft (R220) copper and PB / PE-X plastic pipe need a tube liner (insert).', 'Remaking: Kuterlite joints can be taken apart and remade if the parts are clean and undamaged. Re-tighten only enough to nip the olive.', 'Internal reducers: take the turns from the smaller tube size.']) +
      useAvoid(['Accessible connections: taps, valves, appliances and other things that may need taking apart.', 'Where heat or a flame is not allowed or is unsafe.', 'Joining copper to plastic or stainless (with the right liner and turns).'],
        ['Buried or inaccessible positions with Type A fittings: use Type B (manipulative) underground. Mueller says the fittings are approved for surface fixing or readily accessible ducts.', 'Over-tightening: Mueller warns that over-tightened brass compression nuts are most at risk of stress-corrosion cracking where ammonia cleaners are used.', 'Scored, oval or badly cut tube.']) +
      src('conex', 'kuter', 'mcib'), 'pl-fc') +
    card('Soldered: end-feed and solder ring (BS EN 1254-1)', '<div class="pair">' + dSolder(false) + dSolder(true) + '</div>' +
      '<p>Both are capillary joints. The tube slides into a close-fitting socket and molten solder is drawn into the narrow gap. An <b>end-feed</b> fitting has a plain socket, so you feed solder wire in at the mouth. A <b>solder-ring</b> (integral ring) fitting carries its own ring of solder in a groove. Heat it until a complete ring of solder shows at the mouth.</p>' +
      ul(['End-feed: Water Regs UK says a length of solder roughly equal to the tube diameter is enough on small tubes. Add only enough to fill the gap.', 'Only lead-free solder on any pipe carrying wholesome (drinking) water. See the Soldering tab.', 'Keep heat and flux away from plastic. Speedfit says solder no closer than 450 mm to a Speedfit fitting on the same copper pipe.']) +
      useAvoid(['Neat, permanent, low-cost joints in copper.', 'Joints that will be concealed or hard to reach. Mueller says compression fittings are for surface fixing or readily accessible ducts.'],
        ['Where hot work is not allowed or the fire risk is high: use press or compression.', 'Wet pipes that cannot be drained: the joint will not take solder.', 'Near plastic pipe and fittings, unless you shield them and keep flux away.']) +
      src('wruks', 'mcib', 'sf', 'hep'), 'pl-fs') +
    card('Press (copper and stainless)', dPress() +
      '<p>A press tool and jaw squeeze the bead at the fitting mouth, which compresses an O-ring onto the tube and grips it. No flame.</p>' +
      wtable(['Make', 'Profile', 'Unpressed joint check'], [
        ['Yorkshire / VSH XPress (Aalberts)', 'M-profile jaws or slings (Pegler Yorkshire supplies its own 66.7 mm sling)', '"Leak Before Pressed": an unpressed joint leaks during the first pressure test'],
        ['Conex Bänninger >B< Press', 'M-profile jaws approved for 15–28 mm', 'Unpressed joint indicator: unpressed joints leak at 0.1–6.0 bar'],
        ['Geberit Mapress', 'Geberit\u2019s own pressing jaws and collars', 'Pressing indicator: still intact = not pressed; destroyed and easy to remove = pressed'],
        ['Viega Profipress', 'V-profile (Viega)', 'SC-Contur: unpressed connections leak during testing'],
      ]) +
      '<h3>Insertion (socket) depth, mm</h3>' + table(['Tube OD', 'XPress', '>B< Press'], D.PRESS_DEPTH) +
      det('Pressing steps (XPress)', ol(['Cut square and deburr. Mark the insertion depth on the tube with the depth tool.', 'Check the O-ring is present and undamaged.', 'Push the tube in to the tube stop. Only press when it is right in.', 'Fit the correct jaw or sling for the size and material. Check the tool and jaws are within service.', 'Keep the tool square (90°) to the tube and supported, not hanging on the pipe. Keep hands clear.', 'Press. The joint is complete when the jaws fully close round the mouth.', 'Check the depth mark is still at the mouth and the jaw witness marks are there. Mark the joint as done, then pressure test.']), true) +
      ul(['Jaws must match the fitting system\u2019s profile. Check the maker\u2019s tool and jaw compatibility chart ' + W + '.', 'Pegler Yorkshire: 108 mm XPress needs two pressing operations (Novopress), and a 66.7 mm fitting pressed with the wrong sling cannot be recovered.', '>B< Press: keep at least 5 mm (12–28 mm) to 20 mm (54 mm) from an existing brazed joint.']) +
      useAvoid(['Hot-work restrictions, occupied buildings, or wet pipes that will not take solder.', 'Fast, consistent joints on larger copper or stainless.'],
        ['When you do not have the correct profile jaws for that system.', 'When the tube is not fully inserted or not supported.', 'With mixed brands of jaw and sling outside the maker\u2019s approval.']) +
      src('xpi', 'vsh', 'bpress', 'mapress', 'viega'), 'pl-fp') +
    card('Push-fit (Speedfit, Hep2O)', dPush() +
      '<p>A toothed collet or grab ring grips the pipe and an O-ring seals it. They work on plastic pipe (with an insert) and on BS EN 1057 copper.</p>' +
      table(['Pipe OD mm', 'Speedfit stop depth', 'Hep2O depth incl. sleeve'], D.PUSH_DEPTH) +
      ul(['Plastic pipe always needs the maker\u2019s pipe insert or support sleeve, fully inserted. Use only that maker\u2019s insert with its pipe.', 'Cut plastic square with a proper pipe cutter (not a hacksaw). Hep2O lists hacksaw dust and burrs under the O-ring as a cause of weeps.', 'Push in to the pipe stop, then pull back to check it grips. Speedfit pipe has insertion marks.', 'Copper: Hep2O suits R250 copper. 10 mm R220 is possible with care (chamfer the cut end). Neither suits stainless; Hep2O also says no to chrome-plated pipe (use compression).', 'Speedfit fittings for PEX and copper must not be buried in ground, soil or concrete.', 'Clips no closer than 60 mm to a Speedfit fitting.']) +
      det('Taking apart (demounting)', ul(['Speedfit: depressurise, remove any collet clip or cover, push the collet square against the fitting and hold it, then pull the pipe out. The release aid gives a better grip on the collet.', 'Hep2O: use a HepKey, HepKey Plus or HepTool to hold the release ring in, then withdraw the pipe. Key colours: 10 green, 15 blue, 22 purple, 28 orange.'])) +
      useAvoid(['Quick repairs and first fix without heat. Joints can be taken apart.', 'Plastic runs cabled through joists.'],
        ['Stainless pipe, and chrome-plated pipe for Hep2O.', 'Burying in ground or concrete (Speedfit).', 'Uncontrolled heat sources and the first metre from a boiler: both makers want at least 1 m of copper from the boiler.', 'Old imperial copper.']) +
      src('sf', 'hep'), 'pl-fpf');
  }

  // ---------- 3. Bending ----------
  function offRes() {
    const a = n('off_a'), o = n('off_o'), x = n('off_x');
    if (!Number.isFinite(o) || o <= 0) return errb('Enter the offset (the distance between the two parallel runs, centre to centre) in mm.');
    const r = L.offset(a, o);
    let out = big([['Travel (bend centre to bend centre)', fmt(r.travel, 1) + ' mm', 'Offset × ' + fmt(r.mult, 3)], ['Advance (along the run)', fmt(r.advance, 1) + ' mm', 'Offset ÷ tan ' + a + '°'],
      ['Take-up', fmt(r.takeUp, 1) + ' mm', 'The pipe uses this much more length than a straight run of the same advance.', true]]);
    if (Number.isFinite(x) && x > 0) out += '<h3>Where to mark</h3>' + ol(['Mark 1 (first bend centre): ' + fmt(x, 0) + ' mm from the pipe end.', 'Mark 2 (second bend centre): ' + fmt(x + r.travel, 0) + ' mm from the pipe end, which is the travel (' + fmt(r.travel, 0) + ' mm) past mark 1.', 'Bend both to ' + a + '° in opposite directions, keeping them in the same plane.']);
    return out + '<p class="note">These are centreline figures for sharp bends. Real bends have a radius, and where each mark goes on the former depends on the machine ' + W + '. Try a scrap piece first.</p>';
  }
  const PRESETS = [['', 'Choose…'], ['60', 'Typical hand bender 15 mm: 60 mm (BPEC)'], ['88', 'Typical hand bender 22 mm: 88 mm (BPEC)'], ['45', 'ROBEND H+W Plus 15 mm: 45 mm ' + W], ['81', 'ROBEND H+W Plus 22 mm: 81 mm ' + W]];
  const presetOpts = () => PRESETS.map((o) => '<option value="' + o[0] + '"' + (String(val('bd_r')) === o[0] && o[0] !== '' ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  function bendRes() {
    const r = n('bd_r'), a = n('bd_a');
    if (!Number.isFinite(r) || r <= 0) return '<p class="note">Enter your bender’s centreline radius, pick a preset, or measure it as shown above. The minimum 3 × OD is not the radius your bender makes.</p>';
    const b = L.bend(r, a);
    return big([['Setback (tangent length)', fmt(b.tan, 1) + ' mm', 'R × tan(θ/2)'], ['Arc length', fmt(b.arc, 1) + ' mm', 'R × θ (radians)'], ['Gain', fmt(b.gain, 1) + ' mm', '2 × setback − arc. The bent pipe needs this much less than the two straight legs measured to the corner.', true]]);
  }
  function bending() {
    return card('Bending copper',
      '<p>Copper bends cold. Use a spring for small sizes, or a bending machine with a former and guide. Mueller says sand loading and hot bending are no longer needed.</p>' +
      '<h3>Minimum bend radius (copper makers)</h3>' +
      table(['Tube OD', 'Minimum inside (root) radius'], D.BEND_CU.map((r) => [r[0], r[1] + '<small>' + r[2] + '</small>'])) +
      warn('<b>This is a minimum, not what your bender makes.</b> 3 × OD is the tightest bend the copper makers allow before the tube is at risk of kinking or thinning. Hand benders and machines use larger formers, so a real bend is usually bigger: for 15 mm, 3 × OD is 45 mm, while BPEC gives 60 mm to the centre line for most benders. Measure your own bender (see below).') +
      ul(['Spring bending is normally limited to 22 mm and tight bends are not advised (Wednesbury). Springs should be to BS 5431.', W + ' Conflict: Mueller\u2019s table gives 3 × OD (inside radius). The same guide also says bends over the knee with a spring should be no tighter than 5 × the tube diameter to the inside of the bend. Use 5 × D for hand and spring work and 3 × D only on a machine.', 'Do not spring-bend coiled (annealed) tube.', 'Hard tube (R290, Table Z) cannot be bent. Mueller says hard-drawn tube over 18 mm is generally not suitable for bending.', 'Over 54 mm, or tighter than 3 × D inside radius, is specialist work.', 'Corrugations on the inside of a bend, or flattening on the outside, mean the guide pressure is wrong. Severe ones can cause erosion or fatigue cracks.']) +
      src('mcib', 'wedY', 'wedZ', 'bpec'), 'pl-bend') +
    card('Hand bender radii',
      '<p>The radius a bender produces depends on its former. Published figures:</p>' +
      D.BENDER_R.map((r) => '<h3>' + r[0] + '</h3>' + table(['Pipe', 'Radius', 'Measured to'], [['15 mm', r[1], r[3]], ['22 mm', r[2], r[3]]]) + '<p class="note">' + r[4] + '</p>').join('') +
      ul(['BPEC, the plumbing training body, says most benders bend at 4 × the pipe diameter to the centre line: 60 mm for 15 mm and 88 mm for 22 mm. The inside radius is then 52.5 mm (15 mm) or 77 mm (22 mm).',
        W + ' Rothenberger lists the ROBEND H+W Plus with R = 45 mm (15 mm) and 81 mm (22 mm), but does not say whether R is to the centre line or the inside of the bend. It is a tight-radius bender, so do not assume it matches a GLM-type lever bender.',
        'No published former radius was found for the Irwin / Record / Hilmor GLM, the Rothenberger Multibender, Monument or Draper 15/22 mm hand benders. Their instructions and data sheets checked do not give one, so they are left out. Measure yours.',
        'Copper springs back a little when released, so the finished bend opens slightly (BPEC, Hilmor).']) +
      '<h3>Measure your own bender</h3>' + dMeasure() +
      ol(['Bend a scrap piece of the same size pipe to 90° on your bender, and let it spring back.',
        'Lay it flat. Put a straight edge along the back (outside) of each straight leg and mark where the two lines cross. That crossing is the back corner.',
        'On one leg, find where the pipe leaves the straight edge and starts to curve (the start of the bend).',
        'Measure from the back corner to the start of the bend, along that leg. This is the outside radius.',
        'Centreline radius R = outside radius − half the pipe OD (7.5 mm for 15 mm, 11 mm for 22 mm).',
        'For a 90° bend the setback is R. Enter R in the calculator below.']) +
      '<p class="note">Example: if the outside radius measures 67.5 mm on 15 mm pipe, R = 67.5 − 7.5 = 60 mm, the BPEC figure.</p>' +
      src('bpec', 'bpec2', 'robend', 'hil'), 'pl-bender') +
    card('Marking out a 90° bend', dBend90() +
      ol(['Decide the dimension from a fixed point (the fitting or the end) to the back (outside) of the finished bend, A.', 'Hilmor method: measure and mark the dimension on the pipe. Put the pipe in the former, then use a square against the pipe and the bottom of the former groove (for an inside measurement) or the outside edge of the former (for an outside measurement), and slide the pipe until the mark meets it.', 'Bend steadily to 90°, using the 45° and 90° marks on the former disc. Check with a square. Copper springs back a little.', 'Keep the former and guide clean and free of grit.']) +
      '<p class="note">Each machine has its own mark-up rule. Follow the instructions for yours ' + W + '.</p>' +
      '<h3>Gain and setback</h3><p>On a bend of centreline radius R, each tangent point is R × tan(θ/2) back from where the straight legs would meet. For 90° that is R. The arc is shorter than the two setbacks added together. The difference is the <b>gain</b>, so a pipe measured to the corner is too long by that amount.</p>' +
      '<div class="field">' + lh('bd_pre', 'Preset', 'Fills in the radius below') + '<select id="pl-bd_pre" data-k="bd_pre">' + presetOpts() + '</select></div>' +
      '<div class="row2">' + inp('bd_r', 'Your bender’s radius (mm)', 'Centreline radius R') + sel('bd_a', 'Bend angle', [['90', '90°'], ['60', '60°'], ['45', '45°'], ['30', '30°'], ['22.5', '22.5°']], 'Angle of this bend') + '</div><div id="pl-bdr" class="res">' + bendRes() + '</div>' +
      src('hil'), 'pl-b90') +
    card('Offsets (sets)', dOffset() +
      '<p>An offset moves a pipe sideways onto a parallel line using two equal bends in opposite directions. <b>O</b> is the offset, <b>T</b> the travel along the sloping part, <b>A</b> the advance along the run and <b>θ</b> the bend angle.</p>' +
      '<p><b>T = O ÷ sin θ</b> &nbsp; <b>A = O ÷ tan θ</b></p>' +
      '<div class="row3">' + sel('off_a', 'Bend angle', [['22.5', '22.5°'], ['30', '30°'], ['45', '45°'], ['60', '60°']], 'Both bends') + inp('off_o', 'Offset O (mm)', 'Centre to centre') + inp('off_x', 'First bend from end (mm)', 'Optional') + '</div>' +
      '<div id="pl-offr" class="res">' + offRes() + '</div>' +
      det('Worked example', '<p>A 100 mm offset with two 45° bends. sin 45° = 0.707, so the travel is 100 ÷ 0.707 = <b>141.4 mm</b>. tan 45° = 1, so the advance is <b>100 mm</b>. The pipe uses 41.4 mm more than a straight 100 mm. If the first bend centre is 300 mm from the end, mark the second at 300 + 141 = <b>441 mm</b>.</p><p>Multipliers (1 ÷ sin θ): 22.5° 2.613, 30° 2.000, 45° 1.414, 60° 1.155.</p>') +
      '<p class="note">Hilmor\u2019s hand-bender method for small sets: make the first bend at about 45° for sets of 100 mm or more, and less for smaller sets. Then place the pipe back in the machine and set the offset with a straight edge against the former.</p>' + src('hil'), 'pl-off') +
    card('Passovers and cranks', dPassover() +
      '<p>A <b>passover</b> takes one pipe over another that crosses it, using a centre bend and two side bends. Make the centre bend first, then the side bends, and check it clears the crossed pipe and any insulation.</p>' + dCrank() +
      '<p>A <b>crank</b> here means two offsets back to back: the pipe sets out round an obstruction such as a pier and then sets back onto its original line. Work out each set as an offset. ' + W + ' Trainers and books use "crank" and "set" in slightly different ways.</p>' +
      '<p class="note">These shapes are geometry shown in our own drawings. No maker figures are used.</p>', 'pl-pass') +
    card('Bending plastic pipe',
      table(['OD mm', 'Speedfit PEX, clips', 'Speedfit PB, clips', 'Speedfit cold-form bend', 'Hep2O (8 × D)'], D.BEND_PLASTIC.map((r) => [r[0], r[1] + ' mm', r[2] + ' mm', r[3] ? r[3] + ' mm' : '—', r[4] ? r[4] + ' mm' : '—'])) +
      ul(['Hold gentle bends with clips either side, placed to keep the radius.', 'Speedfit: tighter bends with cold-forming bends. Internal springs are available for 10–22 mm. Never heat the pipe with a blowlamp or hot-air gun.', 'Hep2O minimum bend radius is 8 × pipe diameter.']) + src('sf', 'hep'), 'pl-bpl');
  }

  // ---------- 4. Soldering ----------
  function soldering() {
    return card('Soft soldering copper (capillary joints)',
      warn('<b>Lead solder is illegal on any pipe carrying wholesome water</b> (drinking, cooking or food preparation). Use lead-free solder, for example No. 23 tin/copper to EN 29453, which melts at about 230–240 °C. Water Regs UK says a water supplier who finds lead solder can make the installer replace every affected joint at their own cost, and the installer can be prosecuted. Lead solder is only allowed on non-drinking systems such as sealed central heating.') +
      '<h3>Procedure</h3>' + ol(['<b>Cut</b> square with a tube cutter.', '<b>Deburr</b> inside and out, and re-round the end if it is soft tube.', '<b>Clean</b> the outside of the tube and the inside of the fitting to bright metal with an abrasive nylon pad. It leaves no steel particles, unlike wire wool.', '<b>Flux</b> the cleaned tube end straight away, thinly and evenly. Water Regs UK says flux the tube only, not the fitting. Mueller says do not let flux creep into the bore.', '<b>Assemble</b> with a slight twist to spread the flux, push in to the tube stop, support the pipe, and wipe the excess flux off the mouth.', '<b>Heat</b> the tube and fitting evenly (LPG torch, hot-air gun or electric resistance tool).', '<b>Apply solder.</b> Solder-ring fittings: heat until a full ring of solder shows at the mouth. End-feed fittings: take the heat away now and then and touch solder on the joint. When it melts on contact, feed only enough to fill the gap (about one tube diameter of wire on small sizes).', '<b>Leave it</b> to cool without moving it.', '<b>Wipe</b> off the outside flux residue.', '<b>Flush</b> the pipework with water as soon as possible. Water-based fluxes usually clear with a cold flush. Grease-based fluxes need hot-water flushing.']) +
      det('Fluxes', ul(['Active fluxes (zinc chloride or zinc ammonium chloride) work well, but their residues are very corrosive at the joint and away from it.', 'So-called "self-cleaning" or acid fluxes contain hydrochloric acid and need careful use, with the excess removed.', 'Water Regs UK prefers water-soluble fluxes with lead-free solder because they flush out easily. Grease-based fluxes do not drain away readily.', 'Old fluxes made for lead solder can char at lead-free temperatures and leave carbon in the pipe that speeds up corrosion.', 'Excess flux has caused copper corrosion and blue water. Use it sparingly.', 'Near plastic: Speedfit recommends non-acidic, zinc-chloride-free flux and keeping all flux off its pipe and fittings.'])) +
      src('wruks', 'mcib', 'sf'), 'pl-sol') +
    card('Fire safety (hot work)',
      ul(['Clear combustibles from the work area. Where they cannot be moved, protect them with non-combustible blankets or a heat mat.', 'Check behind: material on the other side of a wall or partition can catch from conducted heat, and so can insulation behind metal.', 'Keep a suitable extinguisher to hand. Follow any hot-work permit on site.', '<b>Fire watch:</b> NFU Mutual says the area should be watched by a competent person for at least 60 minutes after the work finishes, to find smouldering material, and strongly recommends further checks after that.', 'Clear away hot waste and spent material.']) +
      src('nfu'), 'pl-fire') +
    card('Common soldering faults', wtable(['Fault', 'Likely cause', 'Prevention'], [
      ['Dry joint (solder not drawn in, weeps on test)', 'Dirty or unfluxed surfaces, not enough heat, or the flux burnt off before the solder ran', 'Clean to bright metal, flux straight away, heat evenly and test with solder before feeding'],
      ['Overheated joint (blackened, flux charred, solder runs out)', 'Too much heat for too long, especially with old-style fluxes and lead-free solder', 'Use a flux made for lead-free solder and stop heating when the solder flows'],
      ['Flux not flushed (blue water, pitting later)', 'Excess or corrosive flux left in the pipe', 'Use flux sparingly on the tube only, then flush every section'],
      ['Lumps of solder inside the pipe', 'Too much solder fed into an end-feed joint', 'Feed about one tube diameter of wire on small sizes'],
      ['Joint pulled apart or cracked later', 'Pipe moved while the solder set, or no allowance for expansion', 'Support the pipe and leave it to cool; allow for expansion on hot runs'],
    ]) + '<p class="note">Faults are summarised from the Water Regs UK and Mueller guidance. The wording is ours.</p>' + src('wruks', 'mcib'), 'pl-solf');
  }

  // ---------- 5. Water Regs / WRAS ----------
  const bfRow = (r) => [r[0], r[1], r[2], r[3]];
  function regs() {
    return card('Water Supply (Water Fittings) Regulations 1999',
      '<p>These apply in England and Wales (Scotland has matching Byelaws). Water suppliers enforce them. Key points:</p>' +
      ul(['<b>Materials (Sch. 2 para 2):</b> fittings and materials must not contaminate the water. WRAS approval is the usual way to show a product complies. Search the WRAS Approvals Directory.', '<b>Stop valves (para 10):</b> every supply pipe or distributing pipe serving separate premises needs its own stop valve, sited so that premises can be shut off without shutting off any others.', '<b>Servicing valves and drain taps (para 11):</b> systems must be able to be drained down and have enough servicing valves and drain taps to keep water loss low during maintenance. Southern Water\u2019s guide says inlets to float valves, cisterns, washing machines, dishwashers, water heaters and softeners should have a servicing valve.', '<b>Testing (para 12):</b> the system must withstand 1.5 × its maximum operating pressure. See the Testing tab.', '<b>Flushing (para 13):</b> test, flush and, where needed, disinfect before first use.', '<b>Cross-connection (para 14):</b> pipes carrying non-wholesome water (rainwater, recycled water) must be clearly identified and never connected to supply pipes.', '<b>Backflow (para 15):</b> every system needs adequate backflow protection, suited to the highest fluid category downstream.', '<b>Cold water (para 9):</b> cold pipes to taps must, as far as reasonably practicable, stay below 25 °C.']) +
      '<h3>Notification (regulation 5)</h3><p>Give notice to the water supplier and wait for consent (it has 10 working days) before work such as:</p>' +
      ul(['Erecting a building or structure (not a pond or pool), extending or altering a system in premises other than a house, or a material change of use.', 'A bath over 230 litres; a bidet with ascending spray or flexible hose; certain single shower units; a pump or booster drawing more than 12 l/min from a supply pipe.', 'Reverse osmosis units; water treatment that discharges waste water or uses water for regeneration.', 'An RPZ valve or other mechanical device protecting against fluid category 4 or 5.', 'A garden watering system unless it is operated by hand.', 'Any pipe outside a building laid less than 750 mm or more than 1350 mm below ground.', 'A pond or pool over 10,000 litres filled automatically.']) +
      '<p class="note">An approved contractor does not need to notify for: alterations in non-house premises, bidets with ascending spray or flexible hose, or RPZ / category 4–5 devices (reg 5(2)).</p>' + src('regs', 'south', 'wras'), 'pl-regs') +
    card('Fluid categories (Schedule 1)', wtable(['Cat', 'Definition (summary)', 'Examples'], [
      ['1', 'Wholesome water supplied by the water undertaker', 'Mains cold water'],
      ['2', 'Category 1 water whose taste, smell or look is impaired by a change in temperature or by substances', 'Hot water distribution; domestic water softener using common-salt regeneration (single check valve on the inlet)'],
      ['3', 'Slight health hazard: substances of low toxicity', 'Ethylene glycol, copper sulphate, sodium hypochlorite, common disinfectants. Submerged inlets to baths and basins in a house; a shower hose that can reach into a basin, bath or shower tray'],
      ['4', 'Significant health hazard: toxic substances', 'Chemical or carcinogenic substances, pesticides (insecticides, herbicides), environmental organisms of potential health significance'],
      ['5', 'Serious health hazard: pathogens, radioactive or very toxic substances', 'Faecal material and other human waste, butchery or animal waste, pathogens from any source. A WC, sink or bidet within reach of a flexible hose; bidets generally; greywater'],
    ]) + src('regs', 'south'), 'pl-fcat') +
    card('Air gaps and backflow devices', '<div class="pair">' + dAA() + dAB() + '</div>' + dTapGap() +
      ul(['<b>Type AA:</b> the inlet discharges through an unobstructed air gap into a receptacle that always has an unrestricted spillover to the atmosphere. The air gap, measured vertically from the lowest discharge point to the spillover level, must be at least 20 mm or twice the internal diameter of the supply, whichever is greater. Protects up to category 5. Water Regs UK says inspect every 6 months (BS EN 806-5).', '<b>Type AB:</b> as AA, but the gap is measured to the critical level of a rectangular weir (slot) overflow. Also category 5.', '<b>Tap gaps (AUK2):</b> taps over domestic basins, bidets, baths and shower trays need a gap from the outlet to the spillover level of at least 20 mm (up to G ½), 25 mm (over G ½ up to G ¾) or 70 mm (over G ¾). AUK3 (higher-risk appliances such as any sink) needs at least 20 mm or twice the inlet diameter, whichever is greater.']) +
      '<h3>Non-mechanical arrangements</h3>' + table(['Type', 'Description', 'Back-pressure', 'Back-siphonage'], D.BF_AIR.map(bfRow)) +
      '<h3>Mechanical devices</h3>' + table(['Type', 'Description', 'Back-pressure', 'Back-siphonage'], D.BF_MECH.map(bfRow)) +
      ul(['Numbers are the highest fluid category each type protects against. X means not acceptable against back-pressure in UK installations.', 'Type DC and DB devices have no valves on their outlet. DC: at least 300 mm above a WC pan spillover (150 mm in Scotland), or 150 mm above a urinal sparge outlet. DB: at least 300 mm above the appliance. Both discharge vertically downwards.', 'DA and DUK1 have no valves on the outlet and sit on a Type A upstand of at least 300 mm.', 'Relief outlets on BA (RPZ) and CA devices must end with a Type AA air gap. Overflows and warning pipes also discharge through an AA air gap.', 'Backflow devices must resist corrosion, for example gunmetal or dezincification-resistant brass (marked CR), and must be accessible.', W + ' Defra published a new Specification on the Prevention of Backflow, dated 6 May 2026, which comes into effect on <b>6 May 2027</b>. It includes a new AUK4 (air gap with an interposed flushing cistern, 3 / 5). Check it for work after that date.']) +
      src('wrukbf', 'defra', 'regs'), 'pl-bf');
  }

  // ---------- 6. Supports and expansion ----------
  function exRes() {
    const m = D.EXPANSION.find((e) => e.id === val('ex_m')) || D.EXPANSION[0]; const l = n('ex_l'), t = n('ex_t');
    if (!Number.isFinite(l) || l <= 0 || !Number.isFinite(t)) return errb('Enter the run length in metres and the temperature change in °C.');
    const dl = L.expansion(m.a, l, t);
    return big([['Change in length', fmt(dl, 1) + ' mm', fmt(m.a, 4) + ' mm/m·°C × ' + fmt(l, 2) + ' m × ' + fmt(t, 0) + ' °C'], ['Per metre', fmt(m.a * t, 2) + ' mm/m', m.note, true]]);
  }
  function supports() {
    return card('Clip spacing', jump([['pl-sup-cu', 'Copper'], ['pl-sup-ss', 'Stainless'], ['pl-sup-pl', 'PEX / PB'], ['pl-sup-pe', 'MDPE'], ['pl-exp', 'Expansion']]) +
      '<h3 id="pl-sup-cu">Copper (maximum intervals, m)</h3>' + table(['OD mm', 'Vertical', 'Horizontal'], D.CLIP_CU) +
      '<p class="note">' + W + ' Lawton\u2019s Fixing Copper Tube data sheet gives slightly different spacings for some sizes from 28 mm up. Its table layout is hard to read, so use the tighter (smaller) figure if in doubt. Brace long runs on hangers at 12 m centres (Lawton).</p>' + src('mcib', 'lawfix') +
      '<h3 id="pl-sup-ss">Stainless steel (maximum bracket spacing, m)</h3>' + table(['OD mm', 'Geberit recommends', 'EN 806-4 value'], D.CLIP_SS) +
      '<p class="note">From Geberit Mapress Stainless, for drinking water. EN 806-4 values are as Geberit quotes them; the standard is paywalled ' + W + '. Sprinkler, fire and gas systems differ.</p>' + src('mapress') +
      '<h3 id="pl-sup-pl">PEX / PB push-fit pipe, surface mounted</h3>' + table(['OD mm', 'Speedfit horizontal', 'Speedfit vertical', 'Hep2O horizontal', 'Hep2O vertical'], D.CLIP_PL.map((r) => [r[0], r[1] + ' mm', r[2] + ' mm', r[3] + ' m', r[4] + ' m'])) +
      ul(['Where the pipe is visible, Hep2O suggests 300 mm between fixings.', 'Hep2O allows fewer clips where the pipe is otherwise supported (for example through suspended timber floors), as long as hot and cold pipes cannot touch, pipe alignment does not affect venting, and there are no sharp surfaces.', 'Speedfit: clips no closer than 60 mm to a fitting.']) + src('sf', 'hep') +
      '<h3 id="pl-sup-pe">MDPE (PE SDR11) above ground, horizontal</h3>' + table(['OD mm', 'Max spacing'], D.CLIP_PE.map((r) => [r[0], fmt(r[1], 1) + ' m'])) +
      '<p class="note">GPS (Aliaxis) says these horizontal figures may be doubled for vertical runs. Use flat, non-abrasive or rubber-lined clips and do not over-tighten. For more on MDPE see <a href="../pipes/">Pipe Reference</a>.</p>' + src('gps'), 'pl-sup') +
    card('Thermal expansion', '<p>Pipes grow when they heat up. Allow for movement on hot runs with offsets, loops, horseshoe bends or expansion joints. Do not clip pipes so tightly that they cannot slide. Lawton puts it simply: copper changes by about 1 mm per metre for a 60 °C change.</p>' +
      table(['Material', 'mm per m per °C', 'Source'], D.EXPANSION.map((e) => [e.name, fmt(e.a, 4), '<a href="#src-' + e.src + '" data-src="' + e.src + '">' + esc(D.SOURCES.find((s) => s.id === e.src).t.split(' — ')[0]) + '</a>'])) +
      '<div class="row3">' + sel('ex_m', 'Material', D.EXPANSION.map((e) => [e.id, e.name])) + inp('ex_l', 'Length (m)', 'Run between fixed points') + inp('ex_t', 'Temperature change (°C)', 'Hot minus installed') + '</div>' +
      '<div id="pl-exr" class="res">' + exRes() + '</div>' +
      '<p class="note">Check: Mueller says 10 m of copper heated through 60 °C grows 10.08 mm. Plastic grows roughly 8–10 times as much as copper, which is why Hep2O pipe undulates when hot.</p>' + src('mcib', 'lawfix', 'mapress', 'wavfaq', 'sf', 'hep'), 'pl-exp');
  }

  // ---------- 7. Pressure testing and flushing ----------
  function testing() {
    return card('What the Regulations require (Sch. 2 para 12)',
      '<p>Every system must withstand at least <b>1.5 × the maximum pressure</b> it is designed to operate at (the test pressure). The Regulations treat that as met when:</p>' +
      wtable(['System', 'Test'], [
        ['No plastic pipe (rigid metal: copper, stainless)', 'Pump up to the test pressure, then isolate. It must hold for <b>1 hour</b> without further pumping, with no visible leakage.'],
        ['Any plastic pipe — Test A', 'Pump up to the test pressure and keep pumping for <b>30 min</b>. Reduce to <b>one third</b> of the test pressure. Over the next <b>90 min</b> it must not drop below one third, with no visible leakage.'],
        ['Any plastic pipe — Test B', 'Pump up to the test pressure and keep pumping for 30 min. Note the pressure, then stop pumping. The drop must be less than <b>0.6 bar after the next 30 min</b> or <b>0.8 bar after 150 min</b>, with no visible leakage.'],
      ]) + src('regs'), 'pl-test') +
    card('BS EN 806-4 (as Essex & Suffolk Water applies it)',
      '<p>Essex & Suffolk Water (part of the Northumbrian Water Group) quotes BS EN 806-4:2010 as asking for a test pressure of <b>1.1 × the maximum design pressure</b>, where the design pressure is 1.5 × the maximum operating pressure. That makes the test <b>1.65 × the maximum operating pressure</b>, a little more than the Regulations\u2019 1.5 ×. Example: 5 bar working gives 7.5 bar under the Regulations and 8.25 bar under EN 806.</p>' +
      ul(['Measure the test pressure at the lowest point of the system.', 'Seal the system and cap off or isolate valves and any parts not rated for the test pressure.', 'Fill with wholesome water and remove all air, ideally 24 hours before the test.', '<b>Rigid metal:</b> pump to test pressure, isolate and leave for 1 hour. The pressure must not fall below the starting test pressure.', '<b>Plastic, Test A:</b> pump to test pressure and keep pumping for 30 min. Reduce carefully to one third of the test pressure and hold for 90 min with no further drop and no visible leak.', '<b>Plastic, Test B:</b> pump to test pressure for 30 min, then stop pumping. Pass if it falls no more than 0.6 bar in the next 30 min and no more than a further 0.2 bar over the following 120 min, with no visible leak.', 'ESW wants tests witnessed unless a WaterSafe plumber does them and sends data-logger results for approval. A disinfection regime with lab testing follows.']) +
      warn(W + ' Sources differ. Hep2O\u2019s guide uses a low-pressure leak test (0.5–1 bar for 45 min), then 1.5 × working pressure for 15 min, then one third of the maximum working pressure held for 45 min. Speedfit says 2 bar for 10 min, then 10 bar for 10 min. Neither matches the Regulations\u2019 timings. Use the Regulations or EN 806-4 test, or your water company\u2019s procedure, and record it.') +
      src('esw', 'regs', 'hep', 'sf'), 'pl-en806') +
    card('Press fittings and testing', ul(['Unpressed press joints are designed to leak during a low-pressure test. >B< Press: 0.1–6.0 bar. Test at low pressure first, press any joint that leaks, then go up to test pressure.', 'Push-fit: a pressure test does not replace checking that every pipe is fully inserted and clean (Speedfit).']) + src('bpress', 'vsh', 'sf'), 'pl-tpress') +
    card('Flushing and disinfection', ul(['Flush every length of pipe to remove debris and excess flux (Southern Water, citing BS EN 806-4 clause 6.2.2).', 'Pipework in a new house occupied by a single family will not normally need disinfecting, unless contamination may have happened. It is normally enough to inspect, flush, and clean out each cistern (Southern Water).', 'New supply pipes, larger systems, and systems where contamination is possible: follow the water company\u2019s disinfection procedure. ESW requires disinfection with analytical testing after its pressure test.', 'Do not use commercial anti-corrosion chemicals on drinking-water systems (Conex).', 'Heating systems: flush to BS 7593 (Speedfit).']) + src('south', 'esw', 'conex', 'sf'), 'pl-flush');
  }

  // ---------- 8. Threads and sealing ----------
  function bspRes() {
    const od = n('bsp_od'); if (!Number.isFinite(od) || od <= 5 || od > 80) return errb('Enter the measured outside diameter of the male thread in mm.');
    const m = L.matchBSP(od); const a = m[0];
    return big([['Nearest BSP size', a.r[0] + '"', 'Major diameter ' + fmt(a.r[2], 2) + ' mm, ' + a.r[1] + ' TPI. You measured ' + (a.d >= 0 ? '+' : '') + fmt(a.d, 2) + ' mm from it.'], ['Next nearest', m[1].r[0] + '"', fmt(m[1].r[2], 2) + ' mm, ' + m[1].r[1] + ' TPI']]) +
      '<p class="note">Check the pitch with a thread gauge as well. On a taper (R) thread the diameter changes along the length, so measure near the large end.</p>';
  }
  function threads() {
    return card('BSP threads: parallel or taper',
      wtable(['Mark', 'Thread', 'How it seals'], [
        ['G (BS EN ISO 228-1)', 'Parallel, male or female', 'Not on the thread. Use a washer, gasket, O-ring or sealing face.'],
        ['R (BS EN 10226)', 'Taper, male', 'On the thread, with a thread sealant. Mates with Rp or Rc.'],
        ['Rp (BS EN 10226-1)', 'Parallel, female', 'Mates with an R taper male. Seals on the thread.'],
        ['Rc (BS EN 10226-2)', 'Taper, female', 'Mates with an R taper male. Seals on the thread.'],
      ]) +
      '<p>"BSP" alone does not say which. BSPP usually means G and BSPT usually means R / Rc. Conex says to use a drinking-water listed sealant or PTFE tape on taper male threads, and a good washer on parallel threads.</p>' +
      table(['Size', 'TPI', 'Major dia mm', 'Major dia in'], D.BSP.map((r) => [r[0] + '"', r[1], fmt(r[2], 3), fmt(r[2] / 25.4, 3)])) +
      '<p class="note">' + W + ' RoyMech prints the ¾" major diameter as 26.411 mm. Newman Tools (used in the Machining app) gives 1.041" (26.44 mm), which matches the pitch diameter RoyMech lists, so 26.441 mm is used here.</p>' +
      '<h3>Identify a male thread</h3>' + inp('bsp_od', 'Measured thread OD (mm)', 'Across the crests') + '<div id="pl-bspr" class="res">' + bspRes() + '</div>' + src('roy', 'newman', 'conex'), 'pl-thr') +
    card('Sealing taper threads', wtable(['Sealant', 'How to use it', 'Notes'], [
      ['PTFE tape', 'Start on the first full thread, not the lead-in chamfer. Wrap the same way as the thread (Fermit: clockwise on a right-hand thread), pulling it into the threads. BFPA says 2–3 full turns; Fermit says a 50% overlap. No tape hanging over the end.', 'Use a drinking-water approved tape. Under EN 751-3, FRp is for fine threads (Fermit: up to DN 10) and GRp for coarser threads. Fermit says the tape is single-use, so re-tape if you back the joint off.'],
      ['Thread sealing cord (e.g. LOCTITE 55)', 'Wind it onto the male thread from the dispenser, following the maker\u2019s instructions.', 'LOCTITE 55 has WRAS (BS 6920) approval for hot and cold drinking water, EN 751-2 ARp, and suits metal and plastic taper threads up to 4". It seals straight away and allows small adjustments.'],
      ['Paste (PTFE or jointing compound)', 'Coat the first 4–5 threads all round and work it into the thread form (BFPA).', W + ' BFPA says to allow 24 hours before full pressure for curing PTFE sealants. That is fluid-power guidance, so check the product data sheet. Use only WRAS-listed pastes on drinking water.'],
    ]) + ul(['Do not use tape or paste on compression olives, push-fit O-rings, or parallel threads that seal on a washer. Compression joints seal metal to metal.', 'Check approval in the WRAS Approvals Directory before using a sealant on drinking water.']) + src('bfpa', 'fermit', 'loc55', 'conex', 'wras'), 'pl-seal');
  }

  // ---------- 9. Plastic pipe ----------
  function plastic() {
    return card('PE-X and polybutylene (PB)',
      '<p>Push-fit plastic systems for hot and cold water and heating use PE-X or PB pipe to BS 7291 Class S. Speedfit barrier pipe (PE-X and PB, 15 × 1.5 mm) is rated 12.5 bar at 20 °C, 4 bar at 82 °C and 3 bar at 92 °C.</p>' +
      ul(['<b>Inserts:</b> always fit the maker\u2019s pipe insert or support sleeve, fully home, including in compression fittings.', '<b>Bend radii:</b> see Bending: Speedfit 175 mm (15 mm, clipped), Hep2O 8 × D.', '<b>UV:</b> keep pipe out of sunlight. Speedfit: lag or paint it outdoors. Hep2O: protect it from direct sunlight at all times; emulsion paint is preferred outdoors (not cellulose paints or thinners).', '<b>Heat:</b> at least 1 m of copper from a boiler. Speedfit should not be used on an uncontrolled heat source; Hep2O not on a solar primary circuit or on continuously recirculating secondary hot water.', '<b>Expansion:</b> PB 0.13 mm/m·°C (Hep2O); PE-X 1% between 20 °C and 82 °C (Speedfit).', '<b>Earthing:</b> if plastic replaces part of a metal system that may have been used for earthing, electrical continuity must be put back (Speedfit).', '<b>Rodents:</b> protect plastic pipe in sealed ducts where rodents may get at it.']) + src('sf', 'hep', 'wavfaq'), 'pl-pex') +
    card('Transitions to and from copper', ul(['<b>Push-fit to copper:</b> Speedfit and Hep2O fittings take BS EN 1057 copper directly. Hep2O: R250, or 10 mm R220 with care.', '<b>Compression to plastic:</b> use a liner in the plastic pipe. Conex: 1½ turns after hand tight for PB and PE-X, 10–28 mm. Hep2O: use copper olives rather than brass; the pipe will not turn in the fitting once tight.', '<b>Soldering near plastic:</b> do the soldering first if you can. Keep flux and hot solder off the plastic, wrap a damp cloth round the copper, and flush out flux residues. Speedfit: at least 450 mm between a solder joint and a Speedfit fitting on the same pipe.', '<b>Chrome or stainless:</b> Hep2O says use a compression fitting, not push-fit.', '<b>Old imperial copper:</b> measure it first. Push-fit can weep on imperial OD.']) + src('sf', 'hep', 'conex'), 'pl-trans') +
    card('MDPE (brief)', '<p>Blue MDPE carries the mains supply underground. Speedfit makes push-fit fittings for 20 mm PN16 and 25 and 32 mm PN12.5 MDPE to BS EN 12201-2, used with its pipe inserts. Above ground, Radius Systems recommends black PE100, because its carbon black resists UV; other colours need UV protection. Support spacing is on the Supports tab.</p>' +
      '<p>For MDPE sizes, SDR, couplings and adaptors see <a href="../pipes/">Pipe Reference</a>.</p>' + src('sf', 'radius'), 'pl-mdpe');
  }

  // ---------- 10. Faults ----------
  function faults() {
    const F = [
      ['Weeping capillary joint', 'Wet joint after filling or on test; green staining later', 'Dirty or poorly fluxed surfaces, not enough heat, or the tube not fully in', 'Drain, clean back to bright metal, re-flux and remake, or cut out and replace. Flush afterwards.', 'wruks mcib'],
      ['Compression joint leak', 'Drip at the capnut', 'Too few turns, scored or oval tube, olive off-centre, or tube not in to the stop; over-tightening damages the olive', 'Nip up a little at a time. If it still leaks, take it apart and inspect. Cut back past any scores and fit a new olive. Soft or plastic pipe needs a liner.', 'conex kuter'],
      ['Push-fit weep or pull-out', 'Weep at the fitting, or the pipe blows out on test', 'Pipe not fully inserted (gripped but not sealed), burrs or a sharp copper end damaging the O-ring, missing insert or sleeve, hacksaw cut, imperial copper', 'Depressurise, demount, check the pipe end, re-cut square with a pipe cutter, fit the insert, push fully home and pull-test.', 'sf hep'],
      ['Push-fit fitting dissolved or split', 'Cracked or eaten-away plastic fitting', 'Acid flux running onto it from nearby soldering; ice in a system with metal pipe', 'Replace it. Keep flux away and protect pipes from frost.', 'sf hep'],
      ['Water hammer (banging when a tap shuts)', 'Bang or thud when a tap or appliance valve closes', 'Water stopping suddenly: quarter-turn taps, appliance solenoid valves, high pressure, waterlogged air chambers', 'Clip loose pipes. Re-charge air chambers: shut the stop valve, drain the taps, then open the stop valve slowly (Scottish Water: a quarter turn every 15 s). Fit a PRV if the pressure is high. WaterSafe also points to fast-closing appliance valves.', 'swn wsb'],
      ['Clunking, rattling or humming pipes', 'Noise as water flows', 'Loose or missing clips, pipes touching walls or joists, faulty float valves, air trapped at the stop tap, worn stop-tap jumper washer', 'Add clips and packers, sleeve pipes through walls, replace the float valve or stop-tap washer.', 'wsb swn'],
      ['Airlock', 'No or spluttering hot water; cold spots on radiators; tapping in the system', 'Air trapped at a high point, often after draining down or refilling', 'Heating: bleed the radiators. Hot water: Vaillant\u2019s guide drains down at the stop valve and refills slowly.', 'vai'],
      ['Frozen pipe', 'No flow, frost on the pipe, gurgling', 'Pipe in an unheated loft, garage or outside wall, not insulated', 'Shut the stop tap and open the tap it feeds. Thaw slowly from the tap end with hot water bottles, warm towels or a hairdryer on low. <b>Never use a blowtorch or naked flame.</b> Check for splits before turning back on.', 'wsf'],
      ['Blue or green water, pitting', 'Blue staining on sanitaryware, pin-holes later', 'Excess or corrosive flux left in the pipe; soft or acidic water on new copper', 'Flush thoroughly after soldering and use flux sparingly. Get advice if it lasts for months.', 'wruks mcib'],
    ];
    return card('Fault finder', '<p>Symptom, likely cause and fix. Summarised in our own words from the sources shown on each fault.</p>' +
      F.map((f) => det(f[0], wtable(['', ''], [['Symptom', f[1]], ['Likely cause', f[2]], ['Fix', f[3]]]) + src(...f[4].split(' ')))).join('') +
      '<p class="note">Scottish Water notes that pipe noise is normally down to the internal plumbing (the owner\u2019s responsibility) unless there has been work or a burst on its network.</p>', 'pl-faults');
  }

  // ---------- 11. Quiz ----------
  const Q = [
    ['Which BS 2871 table name is used for thin-wall hard copper that cannot be bent?', ['Table X', 'Table Y', 'Table Z', 'Table W'], 2, 'Table Z (Red Label) is R290 hard and is for straight runs with fittings at every change of direction.'],
    ['What is the wall thickness of 15 mm Table X copper?', ['0.5 mm', '0.7 mm', '0.9 mm', '1.0 mm'], 1, '15 × 0.7 mm (Wednesbury Black Label). Table Y is 1.0 mm, Table Z 0.5 mm.'],
    ['22 mm Table X copper has a wall of…', ['0.6 mm', '0.9 mm', '1.2 mm', '1.5 mm'], 1, '22 × 0.9 mm. Table Y 22 mm is 1.2 mm.'],
    ['Which temper is annealed (soft) copper?', ['R220', 'R250', 'R290', 'R350'], 0, 'R220 is annealed, R250 half hard and R290 hard.'],
    ['Old imperial ¾" copper has an OD of about…', ['19.05 mm', '21.49 mm', '22.00 mm', '26.44 mm'], 1, '0.846" = 21.49 mm (Stevenson). It is close to 22 mm, but use imperial olives or an adaptor.'],
    ['Which table is normally used for underground copper (plastic coated)?', ['Table X', 'Table Y', 'Table Z', 'Any'], 1, 'Mueller and Wednesbury give Table Y (thicker wall) for underground, with manipulative (Type B) compression fittings if any are used.'],
    ['Conex: how many turns after hand tight for 15 mm half-hard copper?', ['½', '¾', '1', '1¼'], 3, '1¼ turns for 6–18 mm R250 in the Conex table. Other makers differ (Kuterlite says ¾), so check the brand.'],
    ['What must you fit when using compression fittings on PE-X or PB pipe?', ['PTFE tape on the olive', 'A pipe liner (insert)', 'Jointing paste', 'A brass olive only'], 1, 'Plastic and soft R220 copper need a liner, and Conex gives 1½ turns for plastic.'],
    ['What is the purpose of "Leak Before Pressed" on XPress fittings?', ['It lets the joint be remade', 'An unpressed joint leaks on the first test', 'It shows the right jaw size', 'It seals without pressing'], 1, 'An unpressed fitting deliberately leaks during the initial pressure test, so missed joints are found.'],
    ['What is the XPress socket depth for 15 mm?', ['17 mm', '20 mm', '22 mm', '30 mm'], 1, '20 mm (XPress). >B< Press gives 22 mm, so mark the depth for the brand you are using.'],
    ['What is the Speedfit pipe stop depth for 15 mm?', ['20 mm', '30 mm', '35 mm', '44 mm'], 1, '15 mm: 30 mm. 22 mm: 35 mm.'],
    ['Minimum distance between a solder joint and a Speedfit fitting on the same copper pipe?', ['150 mm', '300 mm', '450 mm', '1 m'], 2, 'Speedfit gives 450 mm (18 inches).'],
    ['For an offset with two 45° bends, travel equals the offset multiplied by…', ['1.000', '1.155', '1.414', '2.000'], 2, '1 ÷ sin 45° = 1.414. 30° gives 2.000 and 60° gives 1.155.'],
    ['A 100 mm offset with 30° bends needs a travel of…', ['115 mm', '141 mm', '173 mm', '200 mm'], 3, '100 ÷ sin 30° = 200 mm.'],
    ['Above what size is spring bending normally not used (Wednesbury)?', ['15 mm', '22 mm', '28 mm', '35 mm'], 1, 'Bending springs are normally limited to 22 mm. Above that, use a machine.'],
    ['What is the minimum bend radius for Hep2O pipe?', ['3 × D', '5 × D', '8 × D', '12 × D'], 2, 'Hep2O gives 8 × pipe diameter, for example 120 mm for 15 mm.'],
    ['Which solder is required on pipework carrying drinking water?', ['50/50 lead-tin', 'Lead-free only', 'Any soft solder', 'Silver brazing only'], 1, 'Lead solder is banned on wholesome water systems. Use lead-free, such as tin/copper No. 23.'],
    ['Water Regs UK says flux should be applied to…', ['The fitting only', 'The tube only', 'Both, heavily', 'Neither'], 1, 'Flux the cleaned tube thinly, not the fitting, then wipe off the excess after assembly.'],
    ['How long should a hot-work area be monitored after the work finishes (NFU Mutual)?', ['10 minutes', '30 minutes', 'At least 60 minutes', 'Not needed'], 2, 'At least 60 minutes by a competent person, with further checks recommended.'],
    ['Water containing ethylene glycol (antifreeze) is which fluid category?', ['2', '3', '4', '5'], 1, 'Schedule 1 lists ethylene glycol as category 3 (slight health hazard).'],
    ['A WC pan contents (human waste) are fluid category…', ['3', '4', '5', '2'], 2, 'Faecal material is category 5, a serious health hazard.'],
    ['Which arrangement protects against category 5 for both back-pressure and back-siphonage?', ['Type EA', 'Type DC', 'Type AA', 'Type ED'], 2, 'AA (and AB, AD) air gaps protect to category 5 for both. DC is back-siphonage only.'],
    ['A Type BA device (RPZ valve) protects up to fluid category…', ['2', '3', '4', '5'], 2, 'BA is rated 4 / 4. Installing one for category 4 or 5 needs notification, unless you are an approved contractor.'],
    ['Tap gap (AUK2) for a tap up to G ½ over a domestic basin?', ['10 mm', '20 mm', '25 mm', '70 mm'], 1, '20 mm up to G ½, 25 mm up to G ¾, 70 mm above G ¾.'],
    ['Regulations test for a system with no plastic pipe: pump to 1.5 × working pressure and hold for…', ['10 minutes', '30 minutes', '1 hour', '3 hours'], 2, 'One hour with no further pumping and no visible leakage (Sch. 2 para 12).'],
    ['Under BS EN 806-4 (as ESW applies it), test pressure for 5 bar working is…', ['5 bar', '7.5 bar', '8.25 bar', '10 bar'], 2, '1.1 × (1.5 × 5) = 8.25 bar. The Regulations\u2019 minimum would be 7.5 bar.'],
    ['Plastic pipe Test A: after 30 min pumping, the pressure is reduced to…', ['Half', 'One third', 'Zero', 'Working pressure'], 1, 'One third of the test pressure, held for 90 minutes with no drop.'],
    ['Maximum horizontal clip spacing for 15 mm copper (Mueller)?', ['0.6 m', '1.2 m', '1.8 m', '2.4 m'], 1, '1.2 m horizontal and 1.8 m vertical.'],
    ['Horizontal clip spacing for 15 mm Speedfit or Hep2O pipe?', ['300 mm', '500 mm', '800 mm', '1.2 m'], 0, '300 mm horizontal and 500 mm vertical.'],
    ['How much does 10 m of copper grow when heated by 60 °C?', ['About 1 mm', 'About 10 mm', 'About 78 mm', 'About 100 mm'], 1, '0.0168 × 10 × 60 ≈ 10.1 mm (Mueller gives 10.08 mm).'],
    ['Which thread seals with a washer, not on the thread?', ['R', 'Rc', 'Rp', 'G'], 3, 'G (ISO 228-1) parallel threads do not seal on the thread.'],
    ['How many threads per inch does a ½" BSP thread have?', ['11', '14', '19', '28'], 1, '½" and ¾" are 14 TPI. ¼" and ⅜" are 19, and 1" to 2" are 11.'],
    ['Safe way to thaw a frozen pipe?', ['Blowtorch from the middle', 'Hot-air gun on high', 'Hot water bottle or hairdryer on low, working from the tap end', 'Leave the stop tap open'], 2, 'Shut the stop tap, open the tap and warm it gently from the tap end. Never use a naked flame.'],
  ];
  function quiz() {
    const st = S.quiz || { a: {} }; let score = 0, done = 0;
    const qs = Q.map((q, i) => { const pick = st.a[i]; if (pick !== undefined) { done++; if (pick === q[2]) score++; }
      return '<div class="qq" id="pl-q' + i + '"><p class="qt"><b>' + (i + 1) + '.</b> ' + q[0] + '</p><div class="qa">' + q[1].map((o, j) => { let cls = ''; if (pick !== undefined) { if (j === q[2]) cls = ' ok'; else if (j === pick) cls = ' no'; }
        return '<button type="button" class="qb' + cls + '" data-q="' + i + '" data-o="' + j + '"' + (pick !== undefined ? ' disabled' : '') + '>' + o + '</button>'; }).join('') + '</div>' + (pick !== undefined ? '<p class="qe">' + (pick === q[2] ? '✓ ' : '✗ ') + q[3] + '</p>' : '') + '</div>'; }).join('');
    const best = st.best !== undefined ? st.best : null;
    return card('Quiz (' + Q.length + ' questions)', '<div class="big"><div><div class="k">Score</div><div class="v">' + score + ' / ' + done + '</div><div class="s">' + (Q.length - done) + ' left</div></div><div><div class="k">Best full run</div><div class="v">' + (best === null ? '—' : best + ' / ' + Q.length) + '</div><div class="s">Saved on this phone</div></div></div>' +
      qs + '<button type="button" class="btn" data-quizreset="1">Start again</button>', 'pl-quiz');
  }

  // ---------- 12. Sources ----------
  function sources() {
    return card('Sources', '<ol class="srcs">' + D.SOURCES.map((s) => '<li id="src-' + s.id + '">' + esc(s.t) + '<br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u.replace(/^https?:\/\//, '').slice(0, 70)) + (s.u.length > 78 ? '…' : '') + '</a></li>').join('') + '</ol>', 'pl-src') +
      card(W + ' Check before relying on', ul([
        'BS EN 1057, BS EN 1254 and BS EN 806 are paywalled. Their content here comes from makers\u2019 and water companies\u2019 published summaries and could not be checked against the standards.',
        'Compression tightening turns differ by maker (Conex 1¼ turns for 15 mm half hard; Kuterlite ¾ turn). Use the brand\u2019s own figure.',
        'Copper bend radius: Mueller gives 3 × OD (machine) and also 5 × D (spring or over the knee) to the inside of the bend. These are minimums; a hand bender’s former is usually larger (BPEC: most benders 4 × OD to the centre line).',
        'ROBEND H+W Plus R values (45 mm for 15 mm, 81 mm for 22 mm): Rothenberger does not say whether R is centreline or inside radius. No former radius is published for the GLM, Multibender, Monument or Draper hand benders.',
        'The mark-up rule for each bending machine is maker-specific. The offset calculator gives centreline geometry only.',
        'Test procedures differ: the Regulations (1.5 ×; 1 h, or Test A / B), EN 806-4 via ESW (1.65 × working), Hep2O (45 min stages) and Speedfit (2 bar then 10 bar for 10 min each).',
        'Copper 6–12 mm and Table Z above 54 mm come from old BS 2871 tables via Engineering ToolBox. kg/m marked "calc" is calculated.',
        '42 mm Table X temper: Wednesbury R290, Lawton R250.',
        'Copper clip spacing: Lawton\u2019s data sheet appears to differ from Mueller for 28 mm and up.',
        'Stainless EN 806-4 bracket spacing is as quoted by Geberit.',
        'PE-X expansion is averaged from Speedfit\u2019s 1% between 20 and 82 °C.',
        '¾" BSP major diameter: RoyMech prints 26.411 mm; Newman gives 26.44 mm (used).',
        'PTFE paste 24-hour cure is BFPA fluid-power guidance; check the product sheet.',
        'Defra\u2019s new backflow specification comes into effect on 6 May 2027.',
        '"Crank" is used in slightly different ways by different trainers.',
      ])) +
      card('Not covered', warn('<b>Gas pipework is not covered.</b> Work on gas fittings and pipework must be done by a Gas Safe registered engineer. Some sources here include gas notes (Conex gas jointing, tube rated for gas). They are left out on purpose.') +
        '<p class="note">Reference only. Follow the maker\u2019s instructions, your company procedures and the Water Supply (Water Fittings) Regulations. Built by DJK.</p>');
  }

  // ---------- nav ----------
  const TABS = [['copper', 'Copper', copper], ['fittings', 'Fittings', fittings], ['bending', 'Bending', bending], ['solder', 'Soldering', soldering], ['regs', 'Water Regs', regs], ['supports', 'Supports', supports],
    ['testing', 'Testing', testing], ['threads', 'Threads', threads], ['plastic', 'Plastic', plastic], ['faults', 'Faults', faults], ['quiz', 'Quiz', quiz], ['sources', 'Sources', sources]];
  function current() { return TABS.find((x) => x[0] === S.tab) || TABS[0]; }
  function renderNav() { const c = current(); $('pl-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join(''); }
  function render() { renderNav(); $('pl-main').innerHTML = current()[2](); }
  function recalc() {
    if ($('pl-cum')) $('pl-cum').innerHTML = cuMatch();
    if ($('pl-offr')) $('pl-offr').innerHTML = offRes();
    if ($('pl-bdr')) $('pl-bdr').innerHTML = bendRes();
    if ($('pl-exr')) $('pl-exr').innerHTML = exRes();
    if ($('pl-bspr')) $('pl-bspr').innerHTML = bspRes();
  }
  function go(tab, anchor) { S.tab = tab; save(); render(); const e = anchor && $(anchor); if (e) e.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }
  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('#pl-nav button');
      if (t) { e.preventDefault(); go(t.dataset.tab); return; }
      const to = e.target.closest('[data-to]');
      if (to) { e.preventDefault(); const el = $(to.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const sl = e.target.closest('[data-src]');
      if (sl) { e.preventDefault(); S.tab = 'sources'; save(); render(); const el = $('src-' + sl.dataset.src); if (el) el.scrollIntoView({ block: 'center' }); return; }
      const qb = e.target.closest('[data-q]');
      if (qb) { e.preventDefault(); const st = S.quiz || { a: {} }; const i = +qb.dataset.q; if (st.a[i] !== undefined) return; st.a[i] = +qb.dataset.o;
        if (Object.keys(st.a).length === Q.length) { const sc = Q.reduce((s, q, k) => s + (st.a[k] === q[2] ? 1 : 0), 0); st.best = Math.max(st.best || 0, sc); }
        S.quiz = st; save(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
      if (e.target.closest('[data-quizreset]')) { const st = S.quiz || {}; S.quiz = { a: {}, best: st.best }; save(); render(); window.scrollTo(0, 0); return; }
    });
    document.addEventListener('input', (e) => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; S[k] = e.target.value; if (k === 'bd_r') { const p = $('pl-bd_pre'); if (p) p.value = [...p.options].some((o) => o.value && o.value === e.target.value) ? e.target.value : ''; } save(); recalc(); });
    document.addEventListener('change', (e) => { const el = e.target; if (el.dataset && el.dataset.k) { S[el.dataset.k] = el.value; if (el.dataset.k === 'bd_pre' && el.value) { S.bd_r = el.value; const i = $('pl-bd_r'); if (i) i.value = el.value; } else if (el.dataset.k === 'bd_r') { const p = $('pl-bd_pre'); if (p) p.value = [...p.options].some((o) => o.value && o.value === el.value) ? el.value : ''; } save(); recalc(); } });
    render();
  }
  window.PlUI = { init, diagrams: () => [dCompression(), dSolder(false), dSolder(true), dPress(), dPush(), dBend90(), dMeasure(), dOffset(), dPassover(), dCrank(), dAA(), dAB(), dTapGap()], quizCount: Q.length };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
