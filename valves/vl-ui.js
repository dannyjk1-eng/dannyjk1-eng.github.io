/* vl-ui.js — screens for Valves (global VlUI). Storage key: valves.state */
(function () {
  const D = window.VL_DATA, L = window.VlLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('valves.state', {}) || {};
  const save = () => store.set('valves.state', S);
  const DEF = { se_duty: 'iso', se_med: 'clean', se_dn: '150', se_pn: 'low', kc_kv: '16', kc_cv: '', kl_mode: 'dp', kl_q: '10', kl_qu: 'm3h', kl_dp: '0.5', kl_kv: '16', kl_sg: '1', pk_bore: '', pk_stem: '', ff_s: '0' };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const n = (k) => L.num(val(k));
  const bad = (...xs) => xs.some((x) => !Number.isFinite(x));

  // ---------- builders ----------
  const lh = (k, label, hint) => '<div class="lh"><label for="vl-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="decimal" autocomplete="off" id="vl-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const optList = (k, opts) => opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k)) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>').join('');
  const sel = (k, label, opts, hint) => '<div class="field">' + lh(k, label, hint) + '<select id="vl-' + k + '" data-k="' + k + '">' + optList(k, opts) + '</select></div>';
  const pin = (k, ku, label, units, hint) => '<div class="field">' + lh(k, label, hint) + '<div class="pin"><input type="text" inputmode="decimal" autocomplete="off" id="vl-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"><select id="vl-' + ku + '" data-k="' + ku + '" aria-label="units">' + optList(ku, units) + '</select></div></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const steps = (arr) => '<details class="ref"><summary>Working</summary><div class="body"><ol class="steps">' + arr.map((s) => '<li>' + s + '</li>').join('') + '</ol></div></details>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0]) + '</a>' : id; }).join('; ') + '</div>';
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const table = (head, rows) => '<div class="scroll"><table class="data"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' class="l"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const wtable = (head, rows) => '<div class="scroll"><table class="data how"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const ol = (items) => '<ol class="steps">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ol>';
  const det = (title, body, open) => '<details class="ref"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="body">' + body + '</div></details>';
  const chk = (id, items) => { const st = S['chk_' + id] || {}; return '<div class="chk">' + items.map((t, i) => { const on = !!st[i]; return '<label class="ck"><input type="checkbox" data-chk="' + id + '" data-i="' + i + '"' + (on ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('') + '</div><button type="button" class="btn" data-reset="' + id + '">Clear ticks</button>'; };
  const W = '⚠';

  // ---------- SVG helpers ----------
  const svg = (w, h, label, body, cls) => '<svg class="' + (cls || 'dia') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  const tx = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 12) + '" font-weight="' + (o.w || 600) + '" fill="' + (o.fill || '#1d2733') + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle">' + s + '</text>'; };
  const B = '#0b5cad', K = '#1d2733', AMB = '#e08a00', RUB = '#f6c88a', LB = '#cfe2f7', GR = '#e3e8ee', MID = '#8a97a6', WALL = '#d8d2c4';
  const ln = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) || 2) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + ' stroke-linecap="round"/>';
  const rc = (x, y, w, h, st) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (st && st.rx ? ' rx="' + st.rx + '"' : '') + ' fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const ci = (x, y, r, st) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '"/>';
  const el = (x, y, rx, ry, st) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '"/>';
  const pa = (d, st) => '<path d="' + d + '" fill="' + ((st && st.f) || 'none') + '" stroke="' + ((st && st.c) || K) + '" stroke-width="' + ((st && st.w) === undefined ? 2 : st.w) + '" stroke-linejoin="round"' + (st && st.dash ? ' stroke-dasharray="' + st.dash + '"' : '') + '/>';
  const arrow = (x1, y1, x2, y2, c) => { c = c || B; const a = Math.atan2(y2 - y1, x2 - x1), h = 9, s = 5; const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a); return ln(x1, y1, bx, by, { c, w: 2.5 }) + '<polygon points="' + x2 + ',' + y2 + ' ' + (bx + s * Math.sin(a)).toFixed(1) + ',' + (by - s * Math.cos(a)).toFixed(1) + ' ' + (bx - s * Math.sin(a)).toFixed(1) + ',' + (by + s * Math.cos(a)).toFixed(1) + '" fill="' + c + '"/>'; };
  const spring = (x, y1, y2, wd) => { let d = 'M ' + x + ' ' + y1; const nn = 8, st = (y2 - y1) / nn; for (let i = 1; i <= nn; i++) d += ' L ' + (x + (i % 2 ? wd : -wd)) + ' ' + (y1 + st * (i - 0.5)).toFixed(1) + ' L ' + x + ' ' + (y1 + st * i).toFixed(1); return pa(d, { c: K, w: 1.5 }); };
  const hw = (x, y, r) => el(x, y, r || 34, 7, { f: '#fff', c: K, w: 2.5 }) + ln(x, y - 7, x, y + 7, { w: 2 });
  // labels in a column on the right, leader lines to the part
  // Callouts (revised 16 Dec): labels sit in the right margin and are placed top-to-bottom in order of their target's height,
  // so straight leaders don't cross each other. Leaders carry class "lead" for the layout check.
  const labs = (arr, lx) => { lx = lx || 216; const slots = arr.map((a) => a[1]).sort((p, q) => p - q);
    const order = arr.map((a, i) => i).sort((i, j) => arr[i][3] - arr[j][3] || arr[i][2] - arr[j][2]);
    return order.map((idx, r) => { const a = arr[idx], ly = slots[r]; return '<line class="lead" x1="' + (lx - 4) + '" y1="' + ly + '" x2="' + a[2] + '" y2="' + a[3] + '" stroke="' + MID + '" stroke-width="1" stroke-linecap="round"/>' + ci(a[2], a[3], 2.2, { f: MID, c: MID, w: 0 }) + tx(lx, ly, a[0], { anchor: 'start', size: 12 }); }).join(''); };
  const fig = (label, h, body, lb) => svg(340, h, label, body + labs(lb));
  // standard in-line body: flanges, body block, bore
  const inl = (x1, x2) => { x1 = x1 || 22; x2 = x2 || 186; return rc(10, 100, 12, 100, { f: GR }) + rc(186, 100, 12, 100, { f: GR }) + rc(x1, 110, x2 - x1, 80, { f: GR }) + rc(22, 122, 164, 56, { f: '#fff', w: 0 }) + ln(22, 122, 186, 122, { w: 1.5 }) + ln(22, 178, 186, 178, { w: 1.5 }); };
  // pipe stubs either side of a short body
  const stubs = (a, b) => ln(10, 122, a, 122, { w: 1.5 }) + ln(10, 178, a, 178, { w: 1.5 }) + ln(b, 122, 198, 122, { w: 1.5 }) + ln(b, 178, 198, 178, { w: 1.5 }) + rc(a - 10, 104, 10, 92, { f: GR }) + rc(b, 104, 10, 92, { f: GR });
  const bonnet = () => rc(78, 70, 52, 42, { f: GR });
  const globeSplit = () => pa('M 70 122 L 70 150 L 95 150 M 113 150 L 138 150 L 138 178', { w: 3 }) + rc(91, 147, 6, 6, { f: AMB, c: AMB, w: 0 }) + rc(111, 147, 6, 6, { f: AMB, c: AMB, w: 0 });

  const DRAW = {
    gate_rs: () => fig('Resilient seated gate valve cutaway', 220, inl() + bonnet() + rc(92, 60, 24, 10, { f: B, c: B }) + ln(104, 22, 104, 106, { w: 4, c: MID }) + hw(104, 22) + rc(91, 104, 26, 58, { f: RUB, c: AMB, w: 3, rx: 6 }) + arrow(30, 170, 84, 170) + arrow(124, 170, 178, 170),
      [['Handwheel', 20, 138, 22], ['Stem (spindle)', 42, 104, 44], ['Gland / stem seal', 64, 116, 65], ['Bonnet', 88, 130, 90], ['Rubber-clad wedge', 112, 117, 128], ['Body', 136, 160, 116], ['Smooth bore', 160, 150, 178], ['Flow', 184, 170, 170]]),
    gate_ms: () => fig('Metal seated gate valve cutaway', 220, inl() + rc(88, 176, 32, 18, { f: '#fff', c: K, w: 1.5 }) + bonnet() + rc(92, 60, 24, 10, { f: B, c: B }) + ln(104, 22, 104, 106, { w: 4, c: MID }) + hw(104, 22) + rc(84, 124, 5, 46, { f: AMB, c: AMB, w: 0 }) + rc(119, 124, 5, 46, { f: AMB, c: AMB, w: 0 }) + pa('M 91 104 L 117 104 L 114 164 L 94 164 Z', { f: LB, c: B, w: 2.5 }) + arrow(30, 171, 80, 171) + arrow(128, 171, 178, 171),
      [['Handwheel', 20, 138, 22], ['Stem', 42, 104, 44], ['Gland packing', 64, 116, 65], ['Bonnet', 88, 130, 90], ['Wedge', 112, 112, 130], ['Metal seat rings', 136, 122, 150], ['Sump (cavity)', 160, 112, 186], ['Flow', 184, 172, 171]]),
    sluice: () => fig('UK sluice valve with spindle cap', 220, ln(8, 12, 200, 12, { c: '#7a6a4a', w: 2, dash: '6 4' }) + ln(104, 0, 104, 22, { c: MID, w: 3, dash: '3 3' }) + inl() + bonnet() + rc(92, 60, 24, 10, { f: B, c: B }) + ln(104, 34, 104, 106, { w: 4, c: MID }) + rc(94, 22, 20, 14, { f: K, c: K }) + rc(91, 104, 26, 58, { f: RUB, c: AMB, w: 3, rx: 6 }) + arrow(30, 170, 84, 170) + arrow(124, 170, 178, 170),
      [['Ground level', 12, 190, 12], ['Key (from surface)', 34, 104, 10], ['Spindle cap', 56, 114, 29], ['Non-rising spindle', 78, 104, 80], ['Bonnet', 100, 130, 96], ['Gate (wedge)', 124, 117, 132], ['Body', 148, 160, 116], ['Flow', 176, 170, 170]]),
    globe: () => fig('Globe valve cutaway', 220, inl() + globeSplit() + bonnet() + rc(92, 60, 24, 10, { f: B, c: B }) + ln(104, 22, 104, 132, { w: 4, c: MID }) + hw(104, 22) + rc(90, 130, 28, 10, { f: LB, c: B, rx: 2 }) + arrow(28, 166, 62, 166) + arrow(104, 172, 104, 156) + arrow(146, 136, 180, 136),
      [['Handwheel', 20, 138, 22], ['Stem', 42, 104, 44], ['Gland', 64, 116, 65], ['Bonnet', 88, 130, 90], ['Disc (plug)', 112, 118, 135], ['Seat', 136, 114, 150], ['S-shaped passage', 160, 138, 165], ['Flow in / out', 184, 176, 136]]),
    ball_f: () => fig('Floating ball valve cutaway', 220, inl() + rc(92, 96, 24, 16, { f: GR }) + ln(104, 60, 104, 120, { w: 5, c: MID }) + rc(100, 52, 84, 9, { f: B, c: B, rx: 3 }) + ci(104, 150, 30, { f: LB, c: B, w: 2.5 }) + rc(78, 139, 52, 22, { f: '#fff', w: 0 }) + ln(78, 139, 130, 139, { c: B, w: 1.5 }) + ln(78, 161, 130, 161, { c: B, w: 1.5 }) + rc(68, 128, 6, 44, { f: AMB, c: AMB, w: 0 }) + rc(134, 128, 6, 44, { f: AMB, c: AMB, w: 0 }) + arrow(28, 150, 64, 150) + arrow(144, 150, 180, 150),
      [['Lever', 30, 170, 56], ['Stem', 56, 104, 80], ['Stem seal', 82, 110, 104], ['Ball (floats)', 112, 118, 126], ['Bore through ball', 136, 120, 150], ['Seats (PTFE)', 160, 137, 168], ['Body', 186, 160, 186]]),
    ball_t: () => fig('Trunnion mounted ball valve cutaway', 220, inl() + rc(92, 96, 24, 16, { f: GR }) + ln(104, 60, 104, 120, { w: 5, c: MID }) + rc(84, 40, 40, 20, { f: B, c: B, rx: 3 }) + ci(104, 150, 30, { f: LB, c: B, w: 2.5 }) + rc(78, 139, 52, 22, { f: '#fff', w: 0 }) + ln(78, 139, 130, 139, { c: B, w: 1.5 }) + ln(78, 161, 130, 161, { c: B, w: 1.5 }) + rc(98, 178, 12, 14, { f: MID, c: K, w: 1.5 }) + rc(68, 128, 6, 44, { f: AMB, c: AMB, w: 0 }) + rc(134, 128, 6, 44, { f: AMB, c: AMB, w: 0 }) + spring(62, 130, 170, 3) + spring(146, 130, 170, 3) + arrow(24, 150, 52, 150) + arrow(154, 150, 182, 150),
      [['Gear operator', 30, 124, 50], ['Fixed stem', 56, 104, 80], ['Ball', 82, 118, 126], ['Spring-loaded seat', 108, 146, 136], ['Body cavity', 134, 84, 168], ['Trunnion', 160, 110, 186], ['Body', 186, 170, 186]]),
    bfly_c: () => fig('Concentric butterfly valve section', 220, stubs(80, 128) + rc(80, 104, 48, 92, { f: GR }) + rc(84, 116, 40, 68, { f: RUB, c: AMB, w: 1.5 }) + rc(88, 122, 32, 56, { f: '#fff', w: 0 }) + rc(96, 86, 16, 18, { f: GR }) + rc(84, 58, 40, 28, { f: B, c: B, rx: 3 }) + ln(104, 86, 104, 196, { c: MID, w: 2, dash: '5 3' }) + '<rect x="101" y="124" width="6" height="52" fill="' + LB + '" stroke="' + B + '" stroke-width="2" transform="rotate(35 104 150)"/>' + arrow(24, 150, 70, 150) + arrow(138, 150, 182, 150),
      [['Gearbox / lever', 30, 124, 70], ['Neck', 56, 112, 94], ['Shaft (centred)', 82, 104, 110], ['Disc', 108, 110, 138], ['Rubber liner', 134, 122, 120], ['Body (wafer)', 160, 126, 192], ['Pipe flange', 186, 136, 196]]),
    bfly_d: () => fig('Double offset butterfly valve section', 220, stubs(80, 128) + rc(80, 104, 48, 92, { f: GR }) + rc(84, 122, 40, 56, { f: '#fff', w: 0 }) + rc(92, 116, 6, 8, { f: AMB, c: AMB, w: 0 }) + rc(92, 176, 6, 8, { f: AMB, c: AMB, w: 0 }) + rc(96, 86, 16, 18, { f: GR }) + rc(84, 58, 40, 28, { f: B, c: B, rx: 3 }) + ln(84, 150, 124, 150, { c: MID, w: 1, dash: '4 3' }) + ln(98, 118, 98, 182, { c: MID, w: 1, dash: '4 3' }) + rc(95, 124, 7, 52, { f: LB, c: B }) + ci(110, 157, 5, { f: MID, c: K, w: 1.5 }) + arrow(24, 150, 70, 150) + arrow(138, 150, 182, 150),
      [['Gearbox', 30, 124, 70], ['Shaft behind disc', 56, 112, 154], ['Shaft off centre', 82, 110, 162], ['Seat ring', 108, 98, 120], ['Disc (closed)', 134, 98, 140], ['Body', 160, 126, 192], ['Pipe centreline', 186, 124, 150]]),
    bfly_t: () => fig('Triple offset butterfly valve section', 220, stubs(80, 128) + rc(80, 104, 48, 92, { f: GR }) + rc(84, 122, 40, 56, { f: '#fff', w: 0 }) + pa('M 90 116 L 98 124 M 96 184 L 102 176', { c: AMB, w: 5 }) + rc(96, 86, 16, 18, { f: GR }) + rc(84, 58, 40, 28, { f: B, c: B, rx: 3 }) + pa('M 96 126 L 103 126 L 104 174 L 98 174 Z', { f: LB, c: B }) + ci(112, 157, 5, { f: MID, c: K, w: 1.5 }) + arrow(24, 150, 70, 150) + arrow(138, 150, 182, 150),
      [['Gearbox (torque)', 30, 124, 70], ['Shaft (offset)', 56, 114, 154], ['Inclined cone seat', 82, 94, 119], ['Metal seal ring', 108, 98, 128], ['Disc', 134, 100, 150], ['Body', 160, 126, 192], ['Flow', 186, 176, 150]]),
    plug: () => fig('Eccentric plug valve, open', 220, inl() + rc(76, 92, 56, 30, { f: GR }) + pa('M 82 122 A 22 22 0 0 1 126 122 Z', { f: LB, c: B }) + ci(104, 114, 4, { f: MID, c: K, w: 1.5 }) + ln(104, 40, 104, 92, { w: 5, c: MID }) + rc(84, 30, 40, 18, { f: B, c: B, rx: 3 }) + rc(92, 172, 40, 6, { f: AMB, c: AMB, w: 0 }) + arrow(28, 150, 180, 150),
      [['Gear operator', 30, 124, 40], ['Shaft', 56, 104, 70], ['Bonnet dome', 82, 132, 100], ['Plug (open)', 108, 118, 116], ['Clear flow path', 132, 150, 150], ['Raised seat', 158, 130, 174], ['Body', 184, 166, 186]]),
    diaph: () => fig('Weir diaphragm valve cutaway', 220, inl() + pa('M 64 178 Q 104 128 144 178 Z', { f: GR }) + rc(64, 82, 80, 30, { f: GR }) + ln(104, 22, 104, 102, { w: 4, c: MID }) + hw(104, 22) + rc(90, 100, 28, 12, { f: B, c: B }) + pa('M 64 122 Q 104 108 144 122', { c: AMB, w: 4 }) + arrow(28, 140, 60, 140) + arrow(148, 140, 180, 140),
      [['Handwheel', 20, 138, 22], ['Stem', 44, 104, 60], ['Bonnet', 68, 140, 88], ['Compressor', 92, 118, 106], ['Diaphragm', 116, 136, 119], ['Weir', 140, 120, 160], ['Body (lined)', 164, 170, 186], ['Flow', 188, 176, 140]]),
    knife: () => fig('Knife gate valve cutaway', 220, stubs(86, 122) + rc(86, 104, 36, 92, { f: GR }) + rc(86, 122, 36, 56, { f: '#fff', w: 0 }) + ln(92, 92, 92, 40, { w: 3 }) + ln(116, 92, 116, 40, { w: 3 }) + rc(88, 34, 32, 8, { f: GR }) + ln(104, 20, 104, 62, { w: 4, c: MID }) + hw(104, 20, 30) + rc(92, 92, 24, 12, { f: AMB, c: AMB, w: 1 }) + rc(100, 60, 8, 100, { f: LB, c: B }) + arrow(22, 168, 76, 168) + arrow(132, 168, 186, 168),
      [['Handwheel', 20, 134, 20], ['Yoke top / nut', 44, 120, 38], ['Stem', 66, 104, 52], ['Yoke', 88, 116, 72], ['Packing gland', 110, 116, 98], ['Knife blade', 134, 108, 140], ['Body (wafer)', 158, 122, 192], ['Flow', 182, 180, 168]]),
    penstock: () => fig('Wall-mounted penstock', 220, rc(10, 92, 190, 118, { f: WALL, c: WALL, w: 0 }) + rc(64, 148, 80, 58, { f: '#fff', c: K, w: 1.5 }) + rc(54, 96, 100, 114, { c: K, w: 2.5 }) + ln(54, 96, 54, 210, { w: 4 }) + ln(154, 96, 154, 210, { w: 4 }) + rc(66, 118, 76, 56, { f: LB, c: B }) + pa('M 66 118 L 66 174 L 142 174 L 142 118', { c: AMB, w: 3 }) + ln(104, 30, 104, 118, { w: 4, c: MID }) + rc(84, 26, 40, 20, { f: B, c: B, rx: 3 }) + ln(40, 46, 168, 46, { w: 3 }) + hw(104, 14, 26),
      [['Handwheel', 14, 130, 14], ['Headstock', 36, 124, 34], ['Support beam', 58, 160, 46], ['Spindle', 80, 104, 90], ['Frame / guides', 104, 154, 110], ['Door', 128, 120, 140], ['Seals', 152, 142, 160], ['Wall opening', 176, 132, 196], ['Wall', 198, 180, 200]]),
    chk_swing: () => fig('Swing check valve cutaway', 220, inl() + rc(68, 92, 72, 22, { f: GR }) + rc(64, 86, 80, 8, { f: MID, c: K, w: 1.5 }) + rc(80, 128, 6, 48, { f: AMB, c: AMB, w: 0 }) + ln(84, 126, 124, 160, { c: B, w: 7 }) + ci(84, 124, 4, { f: K }) + arrow(28, 160, 72, 160) + arrow(136, 166, 180, 166),
      [['Cover', 30, 140, 90], ['Body', 56, 150, 124], ['Hinge pin', 82, 86, 122], ['Disc (open)', 108, 110, 150], ['Seat ring', 134, 83, 160], ['Flow', 160, 176, 166]]),
    chk_dual: () => fig('Dual plate check valve, open', 220, stubs(80, 128) + rc(80, 108, 48, 84, { f: GR }) + rc(80, 122, 48, 56, { f: '#fff', w: 0 }) + ln(96, 122, 96, 178, { w: 3 }) + ln(96, 126, 124, 132, { c: B, w: 5 }) + ln(96, 174, 124, 168, { c: B, w: 5 }) + ci(96, 150, 4, { f: K }) + spring(100, 140, 160, 3) + arrow(22, 150, 72, 150) + arrow(134, 150, 186, 150),
      [['Body (wafer)', 30, 120, 112], ['Plate (upper)', 56, 114, 130], ['Hinge pin / stop', 82, 96, 150], ['Spring', 108, 103, 155], ['Plate (lower)', 134, 116, 170], ['Seat (body face)', 160, 96, 178], ['Flow', 186, 160, 158]]),
    chk_ball: () => fig('Ball check valve, open', 220, inl() + rc(70, 82, 74, 40, { f: GR }) + rc(78, 90, 60, 32, { f: '#fff', w: 0 }) + rc(66, 74, 82, 10, { f: MID, c: K, w: 1.5 }) + rc(74, 124, 6, 52, { f: AMB, c: AMB, w: 0 }) + ci(118, 106, 16, { f: RUB, c: AMB, w: 2.5 }) + arrow(28, 156, 180, 156),
      [['Cover', 30, 146, 78], ['Ball (lifted)', 56, 130, 100], ['Side chamber', 82, 88, 110], ['Seat', 108, 78, 140], ['Full bore', 134, 140, 170], ['Flow', 160, 176, 156]]),
    chk_lift: () => fig('Lift check valve, open', 220, inl() + globeSplit() + rc(78, 84, 52, 28, { f: GR }) + rc(74, 78, 60, 8, { f: MID, c: K, w: 1.5 }) + spring(104, 90, 128, 5) + rc(90, 128, 28, 10, { f: LB, c: B, rx: 2 }) + arrow(28, 166, 62, 166) + arrow(146, 136, 180, 136),
      [['Cover', 30, 132, 82], ['Spring', 56, 108, 104], ['Disc (lifted)', 82, 118, 133], ['Seat', 108, 114, 150], ['Body', 134, 160, 186], ['Flow', 160, 176, 136]]),
    prv: () => fig('Direct-acting pressure reducing valve', 220, ln(104, 6, 104, 20, { w: 3 }) + rc(90, 18, 28, 44, { f: GR }) + spring(104, 22, 58, 7) + el(104, 70, 40, 9, { f: GR }) + ln(66, 70, 142, 70, { c: AMB, w: 3 }) + ln(104, 70, 104, 132, { w: 3, c: MID }) + rc(96, 78, 16, 32, { f: GR }) + inl() + globeSplit() + rc(90, 152, 28, 9, { f: LB, c: B, rx: 2 }) + arrow(28, 166, 62, 166) + arrow(146, 136, 180, 136),
      [['Adjusting screw', 10, 106, 10], ['Spring', 34, 108, 40], ['Diaphragm', 58, 136, 70], ['Stem', 82, 104, 96], ['Seat', 106, 114, 150], ['Valve disc', 130, 114, 157], ['High pressure in', 156, 40, 166], ['Low pressure out', 182, 170, 136]]),
    psv: () => fig('Spring-loaded safety valve', 220, rc(66, 112, 80, 48, { f: GR }) + rc(146, 120, 40, 32, { f: GR }) + rc(186, 112, 12, 48, { f: GR }) + ln(80, 160, 80, 204, { w: 2 }) + ln(128, 160, 128, 204, { w: 2 }) + rc(70, 200, 68, 8, { f: GR }) + rc(94, 140, 20, 60, { f: '#fff', w: 0 }) + ln(94, 140, 94, 200, { w: 2 }) + ln(114, 140, 114, 200, { w: 2 }) + rc(88, 132, 32, 8, { f: LB, c: B }) + rc(84, 62, 40, 50, { f: GR }) + spring(104, 66, 106, 10) + ln(104, 30, 104, 132, { w: 3, c: MID }) + rc(94, 40, 20, 22, { f: B, c: B }) + ln(110, 46, 160, 30, { w: 3 }) + arrow(104, 196, 104, 150) + arrow(150, 136, 190, 136),
      [['Easing lever', 22, 150, 33], ['Cap (sealed)', 44, 114, 50], ['Spring', 68, 112, 80], ['Spindle', 92, 104, 118], ['Disc', 116, 120, 136], ['Nozzle', 140, 114, 170], ['Outlet', 164, 186, 150], ['Inlet', 190, 128, 196]]),
    air: () => fig('Double orifice air valve on a main', 220, rc(10, 192, 190, 16, { f: '#fff', c: K, w: 1.5 }) + rc(96, 180, 16, 14, { f: '#fff', c: K, w: 1.5 }) + rc(62, 172, 84, 10, { f: GR }) + rc(70, 60, 68, 114, { f: GR }) + rc(78, 72, 52, 100, { f: '#fff', w: 0 }) + rc(78, 132, 52, 40, { f: LB, w: 0 }) + rc(96, 52, 16, 22, { f: '#fff', c: K, w: 1.5 }) + rc(130, 80, 14, 4, { f: K }) + ci(104, 120, 18, { f: '#fff', c: B, w: 2.5 }) + arrow(104, 70, 104, 30, AMB) + arrow(144, 82, 172, 82, AMB) + arrow(160, 200, 196, 200),
      [['Air out (large)', 20, 108, 34], ['Large orifice', 44, 112, 60], ['Small orifice', 68, 140, 82], ['Float', 94, 120, 116], ['Water level', 120, 128, 132], ['Body', 146, 138, 160], ['Isolating valve', 170, 110, 186], ['Main', 196, 60, 200]]),
    float: () => fig('Float valve in a tank', 220, rc(44, 130, 156, 80, { f: '#e3f0fb', w: 0 }) + ln(44, 130, 200, 130, { c: B, w: 1.5, dash: '6 3' }) + ln(44, 20, 44, 210, { w: 4 }) + ln(10, 46, 44, 46, { w: 2 }) + ln(10, 58, 44, 58, { w: 2 }) + rc(44, 40, 30, 24, { f: GR }) + ln(70, 64, 70, 80, { w: 2 }) + ln(72, 52, 160, 100, { w: 3 }) + ci(168, 110, 16, { f: '#fff', c: B, w: 2.5 }) + arrow(12, 52, 40, 52) + arrow(70, 70, 70, 96, B),
      [['Valve body', 24, 74, 44], ['Lever arm', 48, 120, 78], ['Inlet', 72, 22, 52], ['Float', 96, 180, 104], ['Water level', 120, 196, 130], ['Tank wall', 146, 44, 160], ['Stored water', 170, 120, 180]]),
    pinch: () => fig('Pinch valve, part closed', 220, rc(66, 98, 76, 104, { c: K, w: 2 }) + pa('M 10 122 L 70 122 Q 104 146 138 122 L 198 122', { c: AMB, w: 4 }) + pa('M 10 178 L 70 178 Q 104 154 138 178 L 198 178', { c: AMB, w: 4 }) + rc(94, 124, 20, 10, { f: B, c: B }) + rc(94, 166, 20, 10, { f: B, c: B }) + ln(104, 30, 104, 124, { w: 4, c: MID }) + hw(104, 26, 28) + arrow(20, 150, 70, 150) + arrow(138, 150, 188, 150),
      [['Handwheel', 26, 134, 26], ['Stem', 52, 104, 70], ['Housing', 78, 142, 104], ['Upper pinch bar', 104, 114, 128], ['Rubber sleeve', 130, 160, 122], ['Lower pinch bar', 156, 114, 172], ['Flow', 182, 180, 150]]),
  };

  // ---------- exploded repair drawings (generic) ----------
  const ex = (label, h, body, lb) => svg(340, h, label, ln(100, 8, 100, h - 8, { c: MID, w: 1, dash: '4 4' }) + body + labs(lb));
  const bolts = (x1, x2, y, hgt) => { let s = ''; for (let x = x1; x <= x2; x += (x2 - x1) / 3) s += rc(x - 2, y, 4, hgt, { f: MID, c: K, w: 1 }); return s; };
  const EXPL = {
    gate: () => ex('Gate valve exploded view', 300, hw(100, 16, 30) + rc(92, 32, 16, 10, { f: MID, c: K, w: 1.5 }) + rc(82, 52, 36, 10, { f: B, c: B }) + rc(86, 70, 28, 4, { f: AMB, c: AMB, w: 0 }) + rc(86, 77, 28, 4, { f: AMB, c: AMB, w: 0 }) + rc(86, 84, 28, 4, { f: AMB, c: AMB, w: 0 }) + rc(70, 96, 60, 26, { f: GR }) + bolts(74, 126, 90, 6) + rc(72, 134, 56, 5, { f: AMB, c: AMB, w: 0 }) + ln(164, 150, 164, 206, { w: 4, c: MID }) + rc(158, 196, 12, 8, { f: B, c: B }) + rc(86, 206, 28, 34, { f: RUB, c: AMB, w: 2.5, rx: 5 }) + rc(30, 256, 140, 32, { f: GR }) + rc(80, 248, 40, 10, { f: GR }),
      [['Handwheel', 16, 130, 16], ['Handwheel nut', 38, 108, 37], ['Gland follower', 60, 118, 57], ['Packing rings', 82, 114, 79], ['Bonnet + bolts', 106, 130, 109], ['Bonnet gasket', 130, 128, 136], ['Stem', 154, 164, 170], ['Stem nut', 178, 170, 200], ['Wedge', 214, 114, 222], ['Body', 262, 170, 272]]),
    bfly: () => ex('Butterfly valve exploded view', 300, rc(76, 10, 48, 26, { f: B, c: B, rx: 3 }) + rc(90, 46, 20, 10, { f: MID, c: K, w: 1.5 }) + rc(92, 62, 16, 6, { f: AMB, c: AMB, w: 0 }) + rc(40, 84, 120, 50, { f: GR }) + ci(100, 109, 18, { f: '#fff', c: K, w: 1.5 }) + rc(52, 148, 96, 34, { f: RUB, c: AMB, w: 2 }) + el(100, 206, 40, 12, { f: LB, c: B }) + rc(92, 232, 16, 8, { f: MID, c: K, w: 1.5 }) + rc(90, 252, 20, 10, { f: GR }) + ln(176, 60, 176, 250, { w: 5, c: MID }),
      [['Gearbox / lever', 22, 124, 22], ['Neck bush', 46, 110, 50], ['Shaft seal', 68, 108, 65], ['Body', 96, 160, 100], ['Rubber liner', 154, 148, 160], ['Disc', 200, 140, 206], ['Bottom bush', 228, 108, 236], ['End plug', 252, 110, 257], ['Shaft', 276, 176, 240]]),
    ball: () => ex('Two-piece ball valve exploded view', 300, rc(100, 12, 84, 9, { f: B, c: B, rx: 3 }) + rc(92, 32, 16, 8, { f: MID, c: K, w: 1.5 }) + rc(90, 50, 20, 6, { f: AMB, c: AMB, w: 0 }) + rc(96, 66, 8, 50, { f: MID, c: K, w: 1.5 }) + rc(14, 176, 26, 50, { f: GR }) + rc(50, 186, 8, 30, { f: AMB, c: AMB, w: 0 }) + ci(100, 201, 24, { f: LB, c: B, w: 2.5 }) + rc(142, 186, 8, 30, { f: AMB, c: AMB, w: 0 }) + rc(158, 166, 40, 70, { f: GR }) + ln(10, 201, 200, 201, { c: MID, w: 1, dash: '4 4' }),
      [['Lever', 16, 180, 16], ['Stem nut', 38, 108, 36], ['Stem packing', 60, 110, 53], ['Stem', 84, 104, 90], ['End connector', 150, 30, 176], ['Seat', 174, 54, 186], ['Ball', 198, 118, 188], ['Seat', 222, 146, 216], ['Body', 246, 178, 236]]),
    swing: () => ex('Swing check valve exploded view', 300, bolts(66, 134, 10, 14) + rc(60, 32, 80, 18, { f: GR }) + rc(64, 58, 72, 5, { f: AMB, c: AMB, w: 0 }) + rc(70, 76, 60, 6, { f: MID, c: K, w: 1.5 }) + rc(94, 96, 12, 30, { f: B, c: B }) + el(100, 148, 30, 8, { f: LB, c: B }) + rc(94, 166, 12, 8, { f: MID, c: K, w: 1.5 }) + el(100, 196, 32, 6, { f: AMB, c: AMB, w: 0 }) + rc(30, 222, 140, 54, { f: GR }) + rc(54, 236, 92, 26, { f: '#fff', c: K, w: 1.5 }),
      [['Cover bolts', 16, 134, 16], ['Cover', 40, 140, 40], ['Cover gasket', 62, 136, 60], ['Hinge pin', 84, 130, 79], ['Hinge arm', 110, 106, 110], ['Disc', 136, 128, 146], ['Disc nut', 162, 106, 170], ['Seat ring', 190, 130, 196], ['Body', 244, 170, 236]]),
    knife: () => ex('Knife gate valve exploded view', 300, hw(100, 16, 30) + rc(84, 32, 32, 10, { f: GR }) + ln(160, 50, 160, 100, { w: 4, c: MID }) + pa('M 78 70 L 78 114 L 122 114 L 122 70', { w: 3 }) + rc(80, 126, 40, 10, { f: B, c: B }) + rc(82, 144, 36, 4, { f: AMB, c: AMB, w: 0 }) + rc(82, 151, 36, 4, { f: AMB, c: AMB, w: 0 }) + rc(90, 166, 20, 44, { f: LB, c: B }) + el(100, 226, 30, 6, { f: RUB, c: AMB, w: 1.5 }) + rc(56, 244, 88, 46, { f: GR }) + rc(78, 254, 44, 26, { f: '#fff', c: K, w: 1.5 }),
      [['Handwheel', 16, 130, 16], ['Yoke nut', 38, 116, 37], ['Stem', 62, 160, 70], ['Yoke', 88, 122, 90], ['Gland follower', 114, 120, 131], ['Packing', 138, 118, 150], ['Knife blade', 170, 110, 188], ['Seat / sleeve', 204, 130, 226], ['Body', 252, 144, 260]]),
  };

  // ---------- fitting diagrams ----------
  const bodyTypes = () => svg(340, 170, 'Wafer, lug and double flanged bodies', [0, 113, 226].map((ox, i) => {
    const cx = ox + 56; let s = rc(ox + 6, 40, 16, 90, { f: '#fff' }) + rc(ox + 90, 40, 16, 90, { f: '#fff' });
    if (i === 0) s += rc(cx - 14, 54, 28, 62, { f: GR }) + ln(ox + 8, 46, ox + 104, 46, { c: B, w: 3 }) + ln(ox + 8, 124, ox + 104, 124, { c: B, w: 3 });
    if (i === 1) s += rc(cx - 14, 40, 28, 90, { f: GR }) + ln(ox + 8, 48, cx - 16, 48, { c: B, w: 3 }) + ln(cx + 16, 48, ox + 104, 48, { c: B, w: 3 }) + ln(ox + 8, 122, cx - 16, 122, { c: B, w: 3 }) + ln(cx + 16, 122, ox + 104, 122, { c: B, w: 3 });
    if (i === 2) s += rc(cx - 22, 40, 10, 90, { f: GR }) + rc(cx + 12, 40, 10, 90, { f: GR }) + rc(cx - 12, 56, 24, 58, { f: GR }) + ln(ox + 8, 48, cx - 10, 48, { c: B, w: 3 }) + ln(cx + 10, 48, ox + 104, 48, { c: B, w: 3 }) + ln(ox + 8, 122, cx - 10, 122, { c: B, w: 3 }) + ln(cx + 10, 122, ox + 104, 122, { c: B, w: 3 });
    return s + tx(cx, 150, ['Wafer', 'Lug', 'Double flanged'][i], { size: 13 }) + tx(cx, 20, ['through bolts', 'tapped lugs', 'own flanges'][i], { size: 11, w: 500, fill: '#5d6b7a' });
  }).join(''));
  const dbb = () => svg(340, 170, 'Double block and bleed arrangement', ln(10, 90, 330, 90, { w: 3 }) + [100, 220].map((x) => pa('M ' + (x - 18) + ' 76 L ' + (x + 18) + ' 104 L ' + (x + 18) + ' 76 L ' + (x - 18) + ' 104 Z', { f: '#fff', w: 2.5 }) + ln(x, 90, x, 62, { w: 2 }) + ln(x - 10, 62, x + 10, 62, { w: 3 })).join('') + ln(160, 90, 160, 124, { w: 2 }) + pa('M 150 124 L 170 136 L 170 124 L 150 136 Z', { f: '#fff', w: 2 }) + arrow(160, 138, 160, 158, AMB) + tx(100, 40, 'Block 1', { size: 12 }) + tx(220, 40, 'Block 2', { size: 12 }) + tx(210, 132, 'Bleed (to safe place)', { size: 12, anchor: 'start' }) + tx(40, 112, 'Live side', { size: 12, fill: '#c0392b' }) + tx(292, 112, 'Work side', { size: 12, fill: '#1a8a4a' }));
  const plate = () => svg(340, 170, 'Example valve nameplate (illustration only)', rc(20, 16, 300, 138, { f: '#f4f6f8', c: K, w: 2, rx: 8 }) + ci(34, 30, 4, { f: MID, c: MID, w: 0 }) + ci(306, 30, 4, { f: MID, c: MID, w: 0 }) + ci(34, 140, 4, { f: MID, c: MID, w: 0 }) + ci(306, 140, 4, { f: MID, c: MID, w: 0 }) +
    tx(170, 34, 'MAKER LTD  ·  Fig. 123', { size: 13 }) + tx(52, 62, 'DN 150', { size: 13, anchor: 'start' }) + tx(176, 62, 'PN 16', { size: 13, anchor: 'start' }) + tx(52, 86, 'EN-GJS-500-7', { size: 12, anchor: 'start' }) + tx(176, 86, 'Seat: EPDM', { size: 12, anchor: 'start' }) + tx(52, 110, 'EN 1074-2', { size: 12, anchor: 'start' }) + tx(176, 110, 'Year 2021', { size: 12, anchor: 'start' }) + arrow(110, 134, 230, 134) + tx(260, 134, 'flow', { size: 11, w: 500 }));

  // ======================= TYPES =======================
  function types() {
    const groups = [];
    D.TYPES.forEach((t) => { if (!groups.includes(t.grp)) groups.push(t.grp); });
    let h = card('Valve types and how they work', '<p>Our own simplified cutaways: not to scale, and makers’ designs differ. Tap a type to jump to it. Use the Selector tab to narrow down the choice for a job.</p><div class="jump">' + D.TYPES.map((t) => '<a href="#vl-t-' + t.id + '" data-to="vl-t-' + t.id + '">' + esc(t.name.split(' — ')[0].replace(/ \(.*\)/, '') + (t.name.includes(' — ') ? ' (' + t.name.split(' — ')[1].replace(/ \(.*\)/, '') + ')' : '')) + '</a>').join('') + '</div>');
    for (const t of D.TYPES) {
      h += card(esc(t.name), '<div class="pill">' + esc(t.grp) + '</div>' + (DRAW[t.id] ? DRAW[t.id]() : '') + '<p>' + t.what + '</p>' +
        '<div class="row2 pc"><div><h3>Good for</h3>' + ul(t.pro) + '</div><div><h3>Watch out</h3>' + ul(t.con) + '</div></div>' + (t.note ? '<p class="note">' + t.note + '</p>' : '') + src(...t.src), 'vl-t-' + t.id);
    }
    return h;
  }

  // ======================= SELECTOR =======================
  function selResult() {
    const r = L.select(val('se_duty'), val('se_med'), n('se_dn'), val('se_pn'));
    if (!r.list.length) return errb('No valve type in this app matches that duty.');
    const gl = { 2: ['g-strong', 'Good fit'], 1: ['g-possible', 'With care'], 0: ['g-weak', 'Avoid'] };
    return '<div class="matches">' + r.list.map((m, i) => '<div class="match' + (i === 0 && m.s === 2 ? ' top' : '') + '"><div class="mh"><b>' + esc(m.t.name) + '</b> <span class="grade ' + gl[m.s][0] + '">' + gl[m.s][1] + '</span></div><div class="ms">' + m.why.join(' ') + ' <a href="#vl-t-' + m.t.id + '" data-type="' + m.t.id + '">See type</a></div></div>').join('') + '</div>' + (r.notes.length ? ul(r.notes) : '');
  }
  function selector() {
    return card('Which valve for which job', '<p class="note">Pick the job and the medium. The list ranks the types in this app with reasons. General guidance only ' + W + ': the maker’s data sheet, your site standards and the design engineer have the final say.</p>' +
      '<div class="row2">' + sel('se_duty', 'Job', D.DUTIES) + sel('se_med', 'Medium', D.MEDIA) + '</div>' +
      '<div class="row2">' + inp('se_dn', 'Size (DN, mm)') + sel('se_pn', 'Pressure', [['low', 'Up to PN16'], ['high', 'Above PN16']]) + '</div>' +
      '<div class="res" id="vl-sel">' + selResult() + '</div>' + src('AVKRM', 'EMBF', 'DEZ', 'VALM', 'VALMET', 'ERG', 'SPXPRV', 'WRAS'));
  }

  // ======================= FITTING =======================
  function fitting() {
    let h = card('Flow arrows and orientation', ul([
      'BS EN 19 makes a flow arrow mandatory on check valves (and on any valve that only works one way). Bidirectional valves don’t need one.',
      'Before fitting, find the arrow and check it matches the flow. On double-offset butterfly, eccentric plug and many knife gate valves the arrow shows the preferred pressure direction ' + W + ' (check the maker’s manual).',
      'Check valves: fit only in the positions the maker allows (horizontal, vertical flow-up) ' + W + '. Dual-plate checks in horizontal pipe: keep the hinge pin vertical (Castflow).',
      'Leave room to work the handwheel, read the indicator and get the bonnet off later.',
    ]) + src('EN19', 'CASTF'));
    h += card('Wafer, lug or flanged', bodyTypes() + wtable(['Body', 'How it fits', 'Watch'], [
      ['Wafer', 'Clamped between two pipe flanges with long through-bolts. Lightest and cheapest.', 'Can’t remove one side of the pipe with the other live. Bolts exposed to fire and corrosion.'],
      ['Lug', 'Tapped lugs take bolts from each side separately.', 'Dead-end service only if the maker rates it ' + W + '. Lug threads strip if over-torqued.'],
      ['Double flanged', 'Its own flanges bolt to the pipe flanges.', 'Heaviest. Needs gaskets each side.'],
    ]) + src('EMKEY', 'EN593'));
    h += card('Gaskets and bolt-up', ul([
      'Check the flange drilling and PN match before you start: <a href="../flange/">Flange app</a>.',
      'Many rubber-lined butterfly valves seal on their own liner: do <b>not</b> add separate flange gaskets unless the maker says so (Emerson Keystone) ' + W + '.',
      'Butterfly valves: centre the valve with the disc slightly open but inside the body, then fully open it before final tightening. Cycle it to make sure the disc clears the pipe and flange bore (lined, heavy-wall or reduced-bore pipe can foul it).',
      'Tighten in a cross pattern in stages to the specified torque: <a href="../torque/">Torque app</a>. Use the gasket or valve maker’s figure where given.',
      'WRAS-approved gaskets on potable water.',
    ]) + src('EMKEY', 'WRAS'));
    h += card('Straight pipe and support', ul([
      'Dual-plate check valves: fit at least 5–6 pipe diameters downstream of a pump, bend, reducer or other disturbance, and leave about 2 diameters straight after ' + W + ' (maker guidance varies; some say 6–8D).',
      'Support heavy valves and actuators independently: don’t let the pipe or pump nozzle carry the weight ' + W + ' (general good practice).',
      'Don’t use the valve to pull misaligned pipes together: line up flanges first.',
    ]) + src('CASTF'));
    h += card('Do’s and don’ts', '<div class="row2 pc"><div><h3>Do</h3>' + ul(['Flush the line before fitting; debris wrecks seats', 'Check the nameplate DN/PN against the drawing', 'Store and fit with the right protection caps on until fitting', 'Record the closing direction and turns on the job sheet', 'Exercise new valves through a full stroke']) + '</div><div><h3>Don’t</h3>' + ul(['Weld near a valve with soft seats unless it’s protected', 'Lift by the handwheel, actuator or stem', 'Throttle on a gate valve', 'Paint over the stem, nameplate or arrow', 'Force a stiff valve with a cheater bar beyond what site rules allow']) + '</div></div><p class="note">General good practice in our own words ' + W + '. The maker’s installation instructions come first.</p>');
    return h;
  }

  // ======================= MAINTAIN =======================
  function packResult() {
    const bo = n('pk_bore'), st = n('pk_stem');
    if (bad(bo, st)) return '<p class="muted">Enter the box bore and stem diameter.</p>';
    if (bo <= st) return errb('Bore must be bigger than the stem.');
    const cs = (bo - st) / 2;
    return big([['Packing section', fmt(cs, 1) + ' mm', '(bore − stem) ÷ 2'], ['Ring mean length', fmt(Math.PI * (st + cs), 0) + ' mm', 'π × (stem + section), butt cut ' + W]]) + '<p class="note">Choose the nearest standard section the packing maker lists. Mean length is geometry only: cut on a mandrel and check each ring on the stem.</p>';
  }
  function maint() {
    let h = card('Gland repacking, step by step', warn('Isolate, drain and depressurise first, under your site’s safe system of work. Slacken the gland nuts slowly: trapped pressure under the packing can push the follower up.') + ol([
      'Back off the gland nuts slowly and lift the follower.',
      'Pull out all the old rings with a packing extractor. Keep them: their state tells you why they failed.',
      'Clean the stem and stuffing box. Look for scoring, pitting, corrosion or a bent stem. Replace damaged parts.',
      'Measure and record the stem diameter, box bore and box depth.',
      'Choose packing to suit the duty (WRAS-approved for potable water). Work out the section and number of rings.',
      'Cut rings one at a time on a mandrel or the stem itself, butt or skive cut as the packing maker says. Never wind a spiral into the box.',
      'Fit one ring at a time and tamp each fully home before the next.',
      'Stagger the joints around the stem (commonly 90° apart where there are four or more rings).',
      'Refit the follower and tighten the nuts evenly in stages: first to about 30% of final torque, then cycle the valve and bring to full torque with the valve closed. Repeat the cycle and retighten three or four times.',
      'Check after a few hours in service and nip up if needed. When there’s no adjustment left, repack.',
    ]) + src('FSA'));
    h += card('Packing size helper', '<div class="row2">' + inp('pk_bore', 'Box bore (mm)') + inp('pk_stem', 'Stem diameter (mm)') + '</div><div class="res" id="vl-pack">' + packResult() + '</div>');
    h += card('Exercising valves', ul([
      'AVK advise operating gate valves regularly: <b>every year</b> for water and gas, and <b>every third month</b> for wastewater and industry ' + W + ' (maker advice; follow your company’s programme).',
      'After operating, AVK say leave a gate valve fully open with the stem eased off its stop, or closed at the stated closing torque. Don’t overtorque.',
      'Count the turns each way and record them: a short count means it isn’t fully open or shut, or something is broken inside.',
      'On live networks, operate slowly to avoid surges and discoloured water. NWL requires authorisation, CALM network training and a discolouration risk assessment before operating its network valves.',
    ]) + src('AVKT', 'NWL'));
    h += card('Seat checks and lubrication', ul([
      'Seat tightness: close fully and look for flow or pressure rise downstream via a drain or bleed. A metal-seated gate valve has a permitted small leakage; resilient seated should be drop-tight.',
      'Factory tests under BS EN 12266-1 check the shell at 1.5 × PS and the seat at 1.1 × PS. Site tests should follow the site procedure, not those factory figures.',
      'Lubricate only where the maker shows (rising stem threads, gearboxes, actuator drives). Many buried and resilient-seated valves are greased for life ' + W + '.',
      'Potable water: anything that can touch the water, including lubricants and packing, should be suitable for drinking water (WRAS-listed products) ' + W + '.',
    ]) + src('AVKRM', 'EN12266', 'WRAS'));
    h += card('Routine check list', chk('routine', ['Valve identified, closing direction confirmed', 'Turns counted and recorded', 'Gland not leaking; adjustment left', 'Stem clean, not bent or scored', 'Indicator / position marker reads right', 'Body, bonnet and flange bolts sound, no weeping joints', 'Actuator: no alarms, handwheel disengaged, limit switches OK', 'Surface box / chamber clear, cover sound, marker plate present', 'Record updated']));
    return h;
  }

  // ======================= FAULTS =======================
  function faultResult() {
    const f = D.FAULTS[Math.max(0, Math.min(D.FAULTS.length - 1, parseInt(val('ff_s'), 10) || 0))];
    return '<h3>Likely causes</h3>' + ul(f.c) + '<h3>Checks</h3>' + ul(f.k) + src(...f.src);
  }
  function faults() {
    return card('Fault finder', sel('ff_s', 'Symptom', D.FAULTS.map((f, i) => [String(i), f.s])) + '<div class="res" id="vl-fault">' + faultResult() + '</div>') +
      card('All symptoms', wtable(['Symptom', 'Likely causes', 'Checks'], D.FAULTS.map((f) => [f.s, ul(f.c), ul(f.k)])) + '<p class="note">General fault finding in our own words. Always follow the maker’s manual and treat a valve that won’t prove shut as not an isolation.</p>');
  }

  // ======================= REPAIR =======================
  function repair() {
    let h = card('Manuals', '<p>Maker manuals for site valves and actuators live in the Manuals app: <a href="https://pump-manuals.pages.dev/" target="_blank" rel="noopener">pump-manuals.pages.dev</a>.</p><p class="note">It’s private: you need to sign in (one-time code to your approved email).</p>');
    h += card('Generic exploded drawings', '<p class="note">Our own generic drawings with common part names. Real valves differ: use the maker’s parts list and drawing for spares.</p>');
    const T = [['gate', 'Gate / sluice valve'], ['bfly', 'Butterfly valve'], ['ball', 'Ball valve (two-piece)'], ['swing', 'Swing check valve'], ['knife', 'Knife gate valve']];
    for (const t of T) h += card(t[1], EXPL[t[0]]());
    h += card('Repair tips', ul(['Mark parts and their orientation before you strip (punch marks across the bonnet joint).', 'Fit new gaskets, O-rings and packing every time the valve is opened up.', 'Replace bolts that are necked or corroded with the same grade.', 'After rebuild, cycle fully and pressure test to the site procedure before returning to service.']) + '<p class="note">General good practice ' + W + '.</p>');
    return h;
  }

  // ======================= FIELD ID =======================
  function fieldid() {
    return card('Nameplates and body markings', plate() + '<p class="note">Illustration only: layout varies by maker.</p>' + wtable(['Marking', 'What it tells you'], [
      ['DN (or NPS)', 'Nominal bore. Mandatory under BS EN 19.'],
      ['PN (or Class)', 'Pressure rating. Mandatory. Match it to the flange and the system.'],
      ['Body material', 'Mandatory. e.g. EN-GJS-… = ductile (spheroidal graphite) iron; EN-GJL-… = grey cast iron. NWL specifies ductile iron to BS EN 1563 for valves.'],
      ['Maker / trademark', 'Mandatory. Your route to the manual and spares.'],
      ['Flow arrow', 'Mandatory on check valves and one-way valves.'],
      ['Optional', 'Standard (e.g. EN 1074, EN 593, EN 1171), seat material, year, figure number, cast number. Cast in or on a fixed plate: painted markings don’t count under BS EN 19.'],
    ]) + src('EN19', 'NWL')) +
      card('UK check-first order', ol([
        'What job does it do? Isolating, controlling, non-return or protecting. Look at the line and the P&amp;ID.',
        'Read the plate and the castings: maker, figure number, DN, PN, material, arrow.',
        'Confirm the flange size and drilling with the <a href="../flange/">Flange app</a> if the plate is missing.',
        'Find the closing direction: cap or handwheel marking, then the local area table (Water tab). Don’t assume.',
        'Check the valve record: turns, last operated, known defects.',
        'Potable? Look for WRAS / drinking-water suitability before swapping parts.',
        'Get the manual (Manuals app) before stripping anything.',
      ]) + '<p class="note">Our suggested order ' + W + '; follow your company procedure.</p>');
  }

  // ======================= WATER =======================
  function water() {
    let h = card('Sluice valve closing direction', warn('<b>Closing direction is not standard across the UK.</b> It varies between water companies and even between areas of the same company. Always check the spindle cap marking and local records before turning a valve.') +
      '<h3>Northumbrian Water (official self-lay spec)</h3>' + table(['Area', 'Operating direction'], D.DIR_NWL) +
      '<p class="note">NWL’s table says “Clockwise Open” for Northumberland, Newcastle, Tynedale and Durham (so these close anticlockwise) and “Clockwise Close” for Sunderland, South Tyneside and Teesside. NWL calls it a general guide: old valves may differ ' + W + '.</p>' +
      det('Other companies (examples)', '<p><b>Severn Trent:</b> clockwise to close in ' + D.DIR_STW_CW.join(', ') + '; anticlockwise to close in ' + D.DIR_STW_ACW.join(', ') + '.</p><p><b>Yorkshire Water:</b> anticlockwise to close, except the old York Waterworks area (clockwise). All Yorkshire hydrants close clockwise.</p>') + src('NWL', 'NWLSLP', 'STW', 'YW'));
    h += card('Turns to close', '<p>Turns depend on the make, type and gearing. Count them and compare with the valve record or the maker’s data.</p>' +
      table(['DN', 'Handwheel type ' + W, 'Key &amp; bar type ' + W], D.AVK_TURNS.map((r) => [String(r[0]), r[1], r[2]])) +
      '<p class="note">AVK resilient-seated gate valves, PN16, from AVK’s torque table (rev. 4, 2023). Handwheel = EN 1074-2 Annex A / BS 5163 Type A; key &amp; bar = Annex B / BS 5163 Type B. Values with “/” differ by AVK series. Other makers differ ' + W + '.</p>' +
      warn('The “3 × size in inches + 2 or 3 turns” rule is the AWWA rule quoted by Mueller for US gate valves. It doesn’t match UK BS 5163 Type B valves (AVK DN150: 14 turns, the rule would give about 20). Don’t rely on it in the UK ' + W + '.') + src('AVKT', 'MUEL'));
    h += card('Air valves and washouts', ul([
      'Air valves go at high points and big changes of vertical direction where air can lock the main (NWL). They must meet BS EN 1074-4.',
      'Single small orifice: lets out small air pockets while under pressure. Large orifice (kinetic): lets air out when filling and in when draining. Double orifice: both.',
      'NWL wants air valve chambers accessible, away from spills and surface water, and self-draining: a flooded chamber can let dirty water back in.',
      'Washouts: at the end of each leg, at diameter changes and beside closed district boundary valves (NWL).',
    ]) + src('NWL', 'AVKAIR'));
    h += card('Hydrants (BS 750)', ul([
      'BS 750 covers DN80 underground fire hydrants and their surface box frames and covers.',
      'Surface boxes: Grade A for carriageways, Grade B for footways and occasional traffic. Covers marked “FIRE HYDRANT” or “F.H.”',
      'NWL: hydrants to BS 750, BS EN 1074-6 and BS EN 14339, with an automatic frost valve, fully draining body and fixed jumper. Hydrants on mains over 150 mm are offset and valve-controlled.',
      'Hydrant direction can differ from the mains valves (e.g. Yorkshire: all hydrants clockwise to close) ' + W + '.',
    ]) + src('BS750', 'NWL', 'YW'));
    h += card('Surface boxes, chambers and markers', ul([
      'NWL covers: BS EN 124 D400 in the carriageway, B125 elsewhere. Ductile iron where vehicles can run over them; plastic only in verges and footpaths away from the road.',
      'NWL: hydrant and air valve chambers min. 430 × 280 plastic with composite cover, not in the carriageway. Sluice valve chambers are poly top-and-tube.',
      'Indicator posts and marker plates to CESWI (NWL). Plates follow BS 3251: fire hydrant plates black on yellow; other fittings (sluice valve, air valve, washout) on other colours (Yorkshire spec) ' + W + '.',
    ]) + src('NWL', 'YW'));
    h += card('WRAS approval', ul([
      'WRAS approval shows a fitting has been tested and meets the “appropriate quality and standard” requirement of the Water Supply (Water Fittings) Regulations 1999, when installed to its approval conditions.',
      'WRAS itself is voluntary: the law needs the fitting to comply, and WRAS approval is one accepted way to show it.',
      'Check the WRAS directory for the exact product and any conditions (size, temperature, use).',
    ]) + src('WRAS'));
    return h;
  }

  // ======================= ACTUATORS =======================
  function actuators() {
    let h = card('Electric actuators', ul([
      'Multi-turn units (gate, sluice, globe valves) and quarter-turn units (butterfly, ball, plug). Typical generic features: motor, gearing, torque and limit switching, local controls and a handwheel.',
      'Torque switches stop the motor if the valve jams; limit switches stop it at open and closed. Wrong settings can overtorque seats or leave the valve not fully shut.',
      'Engage the handwheel only with the motor stopped: if it starts, a handwheel that’s engaged can spin and injure (Rotork, AUMA).',
      'Use the hand/auto lever to engage the handwheel. Most units drop back to motor drive automatically when the motor runs ' + W + '.',
      'Never put a bar or wheel key on an actuator handwheel: it can overtorque and damage the valve.',
    ]) + src('ROT'));
    h += card('Pneumatic actuators', wtable(['Type', 'Torque', 'Use'], [
      ['Rack and pinion', 'Roughly constant across the 90° stroke', 'Compact; low to medium torque; modulating duty'],
      ['Scotch yoke', 'High at both ends, lowest at mid-stroke (U-shaped curve)', 'High breakaway and seating torque (large butterfly, ball, plug)'],
    ]) + src('BETTIS'));
    h += card('Spring return (fail-safe)', ul([
      'Springs drive the valve to its safe position (fail-closed or fail-open) when air or power is lost.',
      'Spring torque is highest when the springs are compressed and lowest at the end of their stroke, so the end-of-spring-stroke torque must still seat the valve (Bettis selection).',
      'Springs store energy all the time: never dismantle a spring module unless the maker’s procedure says how. Some are captive, some are not ' + W + '.',
    ]) + src('BETTIS'));
    h += card('Positioners and limit switches', ul([
      'Positioner: closed loop. Compares actual stem position with the signal (e.g. 4–20 mA) and adjusts air until they match. It handles friction and process forces for control valves.',
      'Limit switch box: open/closed signals only, no in-between position. For confirmation, alarms and sequencing in the PLC.',
      'Calibration: stroke and zero/span to the positioner maker’s procedure ' + W + '.',
    ]) + src('CTRL'));
    h += card('Hazards with actuated valves', ul([
      'Remote start: an actuator can move without warning. Isolate the power and air supply, vent the air and lock off before hands-on work.',
      'Stored energy: springs, air receivers, trapped pressure under the piston, and torsion wound up in extension shafts.',
      'Pinch points at couplings, open yokes and rising stems.',
      'Removing an actuator can leave the valve free to move under line pressure (butterfly discs can swing). Secure the valve or isolate the line first ' + W + '.',
    ]) + src('ROT', 'BETTIS', 'HSE'));
    return h;
  }

  // ======================= ISOLATION =======================
  function isolation() {
    let h = card('Isolation safety', warn('Generic guidance only. <b>Your site’s isolation procedure, permit-to-work and risk assessment always come first.</b> HSE HSG253 is the UK guidance on safe isolation of plant.') + '');
    h += card('Levels of isolation', wtable(['Method', 'Notes'], [
      ['Positive isolation', 'Spades or blanks, or a removed spool, with the line proved. HSG253 prefers this for confined-space entry, toxic fluids and long isolations.'],
      ['Double block and bleed', 'Two closed valves with a bleed between them, proved. The highest security of the valved isolations.'],
      ['Single valve (± bleed)', 'Lowest security. One valve can let by. Only where the risk assessment allows it.'],
    ]) + src('HSE'));
    h += card('Double block and bleed', dbb() + ol(['Close block valve 1 (live side) and block valve 2.', 'Open the bleed between them to a safe place: it should go and stay at zero.', 'Prove each valve separately, at the expected pressure and in the expected direction where you can.', 'Lock and tag all three valves in position.', 'Keep checking the bleed during the job for any pressure build-up.']) + src('HSE'));
    h += card('Trapped pressure and stored energy', ul([
      'Pressure trapped between two closed valves, in a ball valve body cavity, or under a gland.',
      'Head of water from tanks, risers or a hill-side main: “isolated” doesn’t mean empty.',
      'Springs in actuators, check valves and PRVs; air in receivers and actuator cylinders.',
      'Gravity: lifted doors on penstocks, raised weights on lever-and-weight checks.',
      'Thermal: trapped liquid can expand when heated.',
    ]) + '<p class="note">Our own list of common sources ' + W + '.</p>');
    h += card('Proving isolation (typical sequence)', ol([
      'Agree the isolation points with the permit issuer.',
      'Close the valves, then lock and tag them (LOTO). Isolate the power and air to actuators too.',
      'Vent and drain to a safe place. Watch the gauge and the bleed.',
      'Prove zero: gauge reads zero, the vent stays open with no flow, and nothing builds up over time.',
      'Crack joints away from you and stand clear. Treat any let-by as a stop-work.',
      'Hand back: remove locks only when the work is complete and people are clear.',
    ]) + '<p class="note">Generic sequence in our own words ' + W + '.</p>' + chk('iso', ['Permit and isolation certificate issued', 'Valves closed and locked/tagged', 'Actuator power and air isolated', 'Vented and drained to a safe place', 'Zero pressure proved and monitored', 'Trapped energy sources checked']));
    return h;
  }

  // ======================= KV / CV =======================
  function kvConv() {
    const kv = n('kc_kv'), cv = n('kc_cv');
    let r = '';
    if (!bad(kv)) r += big([['Cv (US) from Kv ' + fmt(kv), fmt(L.kvToCvUS(kv), 2), 'Kv × 1.156'], ['Cv (UK/Imperial)', fmt(L.kvToCvUK(kv), 2), 'Kv × 0.963']]);
    if (!bad(cv)) r += big([['Kv from Cv (US) ' + fmt(cv), fmt(L.cvUSToKv(cv), 2), 'Cv ÷ 1.156', true]]);
    return r || '<p class="muted">Enter Kv or Cv.</p>';
  }
  function kvLiquid() {
    const mode = val('kl_mode'); const sg = n('kl_sg');
    let q = n('kl_q'); const qu = val('kl_qu'); if (qu === 'lps') q = L.lpsToM3h(q);
    const dp = n('kl_dp'), kv = n('kl_kv');
    if (bad(sg) || sg <= 0) return errb('Enter a specific gravity (water = 1).');
    if (mode === 'kv') { if (bad(q, dp) || dp <= 0) return '<p class="muted">Enter flow and ΔP.</p>'; const r = L.kvFrom(q, dp, sg); return big([['Kv needed', fmt(r), 'm³/h at 1 bar'], ['Cv (US)', fmt(L.kvToCvUS(r)), 'Kv × 1.156']]) + steps(['Q = ' + fmt(q) + ' m³/h' + (qu === 'lps' ? ' (l/s × 3.6)' : ''), 'Kv = Q × √(SG ÷ ΔP) = ' + fmt(q) + ' × √(' + fmt(sg) + ' ÷ ' + fmt(dp) + ') = ' + fmt(r)]); }
    if (mode === 'q') { if (bad(kv, dp) || dp < 0) return '<p class="muted">Enter Kv and ΔP.</p>'; const r = L.qFrom(kv, dp, sg); return big([['Flow', fmt(r) + ' m³/h', fmt(r / 3.6) + ' l/s']]) + steps(['Q = Kv × √(ΔP ÷ SG) = ' + fmt(kv) + ' × √(' + fmt(dp) + ' ÷ ' + fmt(sg) + ') = ' + fmt(r) + ' m³/h']); }
    if (bad(q, kv) || kv <= 0) return '<p class="muted">Enter flow and Kv.</p>';
    const r = L.dpFrom(q, kv, sg);
    return big([['Pressure drop', fmt(r) + ' bar', fmt(r * 100) + ' kPa · ' + fmt(r * 10.197) + ' m head (water) ' + W]]) + steps(['Q = ' + fmt(q) + ' m³/h' + (qu === 'lps' ? ' (l/s × 3.6)' : ''), 'ΔP = SG × (Q ÷ Kv)² = ' + fmt(sg) + ' × (' + fmt(q) + ' ÷ ' + fmt(kv) + ')² = ' + fmt(r) + ' bar']);
  }
  function kv() {
    const m = val('kl_mode');
    return card('Kv ↔ Cv conversion', '<p class="note">Kv: flow of water in m³/h giving a 1 bar pressure drop across the valve (Spirax Sarco). Cv (US): US gallons per minute at 1 psi.</p><div class="row2">' + inp('kc_kv', 'Kv') + inp('kc_cv', 'Cv (US)') + '</div><div class="res" id="vl-kvc">' + kvConv() + '</div><p class="note">Factors from Spirax Sarco: Cv(US) = Kv × 1.156 099; Cv(Imperial) = Kv × 0.962 658.</p>' + src('SPX'), 'vl-kvcard') +
      card('Liquid flow, ΔP and Kv', '<div class="seg" id="vl-klseg">' + [['dp', 'Find ΔP'], ['q', 'Find flow'], ['kv', 'Find Kv']].map((x) => '<button type="button" data-mode="' + x[0] + '"' + (m === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>' +
        '<div class="row2">' + (m !== 'q' ? pin('kl_q', 'kl_qu', 'Flow', [['m3h', 'm³/h'], ['lps', 'l/s']]) : inp('kl_kv', 'Kv')) + (m === 'dp' ? inp('kl_kv', 'Kv') : inp('kl_dp', 'ΔP (bar)')) + '</div>' +
        inp('kl_sg', 'Specific gravity', 'Water = 1') + '<div class="res" id="vl-kvl">' + kvLiquid() + '</div>' +
        '<p class="note">Formula (liquids, turbulent, non-flashing): <span class="code">Kv = Q √(SG / ΔP)</span>, so <span class="code">Q = Kv √(ΔP / SG)</span> and <span class="code">ΔP = SG (Q / Kv)²</span>, with Q in m³/h and ΔP in bar. Spirax example: 10 m³/h through Kv 16 gives about 0.39 bar. Not for steam, gas, cavitating or flashing duties. The m head figure assumes 1 bar ≈ 10.2 m of water ' + W + '.</p>' + src('SPXW', 'KVW'));
  }

  // ======================= SOURCES =======================
  function sources() {
    return card('Sources', '<p class="note">Every figure in this app comes from one of these, in our own wording. ⚠ marks values that vary by maker or water company, are partial, or that we couldn’t confirm.</p><ol class="srcs">' + D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>[' + s.id + ']</b> ' + esc(s.t) + '<br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>').join('') + '</ol>') +
      card('Known gaps', ul([
        'BS EN 1074, 593, 1171, 12266, 19, BS 750 and BS 7775 are paywalled: we used catalogue summaries and preview pages only, not the full text.',
        'Crane valve guides could not be fetched in this pass; Emerson, AVK, Spirax Sarco and others cover the same ground.',
        'Selector suitability ratings are general guidance, not maker limits. No size or pressure limits are given for each type.',
        'Turns-to-close data is one maker (AVK) only. No UK-wide rule was found.',
        'Closing direction: official tables found for Northumbrian, Severn Trent and Yorkshire Water only. Old valves may not follow them.',
        'No torque figures for valve bolting here: use the Torque app and maker data.',
        'Cutaways and exploded drawings are our own generic drawings, not to scale.',
        'Manuals for specific valves are in the private Manuals app.',
      ]));
  }

  // ======================= SHELL =======================
  const TABS = [['types', 'Types', types], ['select', 'Selector', selector], ['fit', 'Fitting', fitting], ['maint', 'Maintain', maint], ['faults', 'Faults', faults], ['repair', 'Repair', repair],
    ['fieldid', 'Field ID', fieldid], ['water', 'Water', water], ['act', 'Actuators', actuators], ['iso', 'Isolation', isolation], ['kv', 'Kv / Cv', kv], ['sources', 'Sources', sources]];
  function current() { return TABS.find((x) => x[0] === S.tab) || TABS[0]; }
  function renderNav() {
    const c = current();
    $('vl-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
  }
  function render() { renderNav(); $('vl-main').innerHTML = current()[2](); }
  function recalc() {
    if ($('vl-sel')) $('vl-sel').innerHTML = selResult();
    if ($('vl-pack')) $('vl-pack').innerHTML = packResult();
    if ($('vl-fault')) $('vl-fault').innerHTML = faultResult();
    if ($('vl-kvc')) $('vl-kvc').innerHTML = kvConv();
    if ($('vl-kvl')) $('vl-kvl').innerHTML = kvLiquid();
  }
  function go(tab, anchor) { S.tab = tab; save(); render(); const e = anchor && $(anchor); if (e) e.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }
  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('#vl-nav button');
      if (t) { e.preventDefault(); go(t.dataset.tab); return; }
      const ty = e.target.closest('[data-type]');
      if (ty) { e.preventDefault(); go('types', 'vl-t-' + ty.dataset.type); return; }
      const to = e.target.closest('[data-to]');
      if (to) { e.preventDefault(); const el = $(to.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const sl = e.target.closest('[data-src]');
      if (sl) { e.preventDefault(); S.tab = 'sources'; save(); render(); const el = $('src-' + sl.dataset.src); if (el) el.scrollIntoView({ block: 'center' }); return; }
      const md = e.target.closest('[data-mode]');
      if (md) { e.preventDefault(); S.kl_mode = md.dataset.mode; save(); render(); const c = $('vl-klseg'); if (c) c.scrollIntoView({ block: 'center' }); return; }
      const rs = e.target.closest('[data-reset]');
      if (rs) { S['chk_' + rs.dataset.reset] = {}; save(); render(); return; }
    });
    document.addEventListener('input', (e) => {
      const k = e.target.dataset && e.target.dataset.k;
      if (!k) return;
      S[k] = e.target.value; save(); recalc();
    });
    document.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset && el.dataset.chk) { const key = 'chk_' + el.dataset.chk; S[key] = S[key] || {}; S[key][el.dataset.i] = el.checked; save(); return; }
      if (el.dataset && el.dataset.k) { S[el.dataset.k] = el.value; save(); recalc(); }
    });
    render();
  }
  window.VlUI = { init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
