/* rig-ui.js — screens for Rigging & Lifting (global RigUI). Storage keys: rigRef.state, rigRef.plan. */
(function () {
  const D = window.RIG_DATA, L = window.RigLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = L.fmt;
  const SHORT = { en1492_1: 'EN 1492-1', en13414_1: 'EN 13414-1', certex_wr: 'CERTEX wire rope manual', durham_g8: 'Durham Lifting G8 guide', rht_chain: 'RHT/XONA chain info',
    jdt_chain: 'JDT G8/G10 manual', greenpin_sh: 'Green Pin shackles', crosby_sh: 'Crosby shackles', gp_swivel: 'Green Pin swivels', eyebolt_leea: 'LiftingSafety (LEEA factors)',
    eyebolt_furley: 'LEEA pocket guide (via Furley)', bs4278: 'BS 4278', ssr1996: 'Safety Signs and Signals Regs 1996', loler9: 'LOLER reg 9', l113: 'HSE L113', indg290: 'HSE INDG290',
    pulo: 'PULO Compliance', wolff: 'WOLFF Onsite', mennens: 'Mennens', mesteel: 'MESteel', pam: 'Saint-Gobain PAM UK', en1991: 'EN 1991-1-1' };
  const short = (id) => { if (SHORT[id]) return SHORT[id]; const s = D.sources[id]; if (!s) return id; const m = s.t.match(/COPSULE[^,]*?,?\s*(?:ed\. 10, )?(\d+(?:\.[\dA-Z]+)+)/); return m ? 'LEEA ' + m[1] : s.t.split(/[,—]/)[0]; };
  const cite = (ids) => { const a = [...new Set([].concat(ids || []))].filter((i) => D.sources[i]); if (!a.length) return ''; return '<p class="cite">Source: ' + a.map((i) => '<a href="' + esc(D.sources[i].u) + '" target="_blank" rel="noopener">' + esc(short(i)) + '</a>').join(' · ') + '</p>'; };
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  // reflow table: on phones each row becomes a card with labelled cells
  function rtable(head, rows, cls) {
    return '<table class="rf ' + (cls || '') + '"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr>' + r.map((c, i) => '<td data-label="' + esc(String(head[i]).replace(/<[^>]+>/g, '')) + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  const ul = (items, cls) => '<ul class="' + (cls || 'plain') + '">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';

  // ---------- navigation ----------
  const SUBS = { calc: [['swl', 'SWL'], ['ang', 'Angles'], ['cog', 'Centre of gravity'], ['wt', 'Weight']], slings: [['types', 'Types'], ['col', 'Colour codes'], ['insp', 'Inspect & discard']],
    gear: [['shk', 'Shackles'], ['eye', 'Eyebolts'], ['kit', 'Other kit']], sig: [], loler: [['law', 'LOLER & tags'], ['plan', 'Lift plan'], ['src', 'Sources']] };
  let state = Object.assign({ mode: 'calc', sub: { calc: 'swl', slings: 'types', gear: 'shk', loler: 'law' } }, store.get('rigRef.state', {}));
  function saveState() { store.set('rigRef.state', state); }
  function setMode(m, sub) {
    if (!SUBS[m]) m = 'calc'; state.mode = m; if (sub) state.sub[m] = sub;
    document.querySelectorAll('#rg-modes button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    const chips = $('rg-subs'); const list = SUBS[m];
    chips.hidden = !list.length;
    chips.innerHTML = list.map(([k, t]) => '<button type="button" data-sub="' + k + '" class="' + (state.sub[m] === k ? 'on' : '') + '">' + t + '</button>').join('');
    const panel = list.length ? state.sub[m] : m;
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== panel; });
    saveState(); window.scrollTo(0, 0);
  }

  // ---------- SWL calculator ----------
  const TYPES = [['web', 'Flat webbing sling (EN 1492-1)'], ['round', 'Roundsling (EN 1492-2)'], ['chain', 'Chain sling, grade 8 / 10'], ['wire', 'Wire rope sling (EN 13414-1)'], ['fibre', 'Fibre rope sling (EN 1492-4)']];
  function initCalc() {
    $('rg-type').innerHTML = TYPES.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('');
    $('rg-chainSize').innerHTML = '<option value="">Pick a size…</option>' + D.chainG8.map((r) => '<option value="' + r.wll + '">' + r.d + ' mm — ' + fmt(r.wll) + ' t</option>').join('');
    const wopt = (arr) => arr.map((r) => '<option value="' + r[1] + '">' + r[0] + ' mm — ' + fmt(r[1]) + ' t</option>').join('');
    $('rg-wireSize').innerHTML = '<option value="">Pick a size…</option><optgroup label="Fibre core (Table 3)">' + wopt(D.wireFC) + '</optgroup><optgroup label="Steel core (Table 4)">' + wopt(D.wireSC) + '</optgroup>';
    $('rg-colPick').innerHTML = D.colours.map((c) => '<button type="button" data-wll="' + c.wll + '"><span class="sw" style="background:' + c.hex + '"></span>' + c.name + ' ' + c.wll + ' t</button>').join('');
    const c = Object.assign({ type: 'web', hitch: 'straight', legs: '1', ends: 'both', angMode: 'v', ang: '30', wll: '2', load: '' }, state.calc || {});
    ['type', 'hitch', 'legs', 'ends', 'angMode', 'ang', 'wll', 'load'].forEach((k) => { $('rg-' + k).value = c[k]; });
    ['type', 'hitch', 'legs', 'ends', 'angMode'].forEach((k) => $('rg-' + k).addEventListener('change', calc));
    ['ang', 'wll', 'load'].forEach((k) => $('rg-' + k).addEventListener('input', calc));
    $('rg-chainSize').addEventListener('change', (e) => { if (e.target.value) { $('rg-wll').value = e.target.value; calc(); } });
    $('rg-wireSize').addEventListener('change', (e) => { if (e.target.value) { $('rg-wll').value = e.target.value; calc(); } });
    $('rg-colPick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('rg-wll').value = b.dataset.wll; calc(); });
    calc();
  }
  function calc() {
    const o = { type: $('rg-type').value, hitch: $('rg-hitch').value, legs: $('rg-legs').value, ends: $('rg-ends').value, angMode: $('rg-angMode').value };
    const angRaw = L.num($('rg-ang').value); const beta = o.angMode === 'i' ? angRaw / 2 : angRaw;
    state.calc = Object.assign(o, { ang: $('rg-ang').value, wll: $('rg-wll').value, load: $('rg-load').value }); saveState();
    const needsAngle = !(o.legs === '1' && o.hitch !== 'basket');
    $('rg-angRow').hidden = !needsAngle;
    $('rg-endsRow').hidden = !(o.hitch === 'basket' && o.legs === '1' && (o.type === 'chain' || o.type === 'wire'));
    $('rg-colPick').hidden = !(o.type === 'web' || o.type === 'round');
    $('rg-chainSize').parentElement.hidden = o.type !== 'chain';
    $('rg-wireSize').parentElement.hidden = o.type !== 'wire';
    const legHint = { web: 'WLL on the label of ONE sling (or one leg). Multi-leg: all legs identical.', round: 'WLL of ONE roundsling (its cover colour). Multi-leg: each leg is colour coded for its own WLL, not the assembly.',
      chain: 'Single-leg (1-leg) WLL for the chain size. A multi-leg chain sling’s tag already shows the assembly SWL for 0–45° — read that instead if you have it.', wire: 'Single-leg WLL for the rope size. A multi-leg wire sling’s tag already shows the assembly SWL — read that instead if you have it.',
      fibre: 'Marked SWL of one sling or leg.' };
    $('rg-wllHint').textContent = legHint[o.type];
    const r = L.modeFactor(Object.assign({}, o, { beta }));
    const wll = L.num($('rg-wll').value), load = L.num($('rg-load').value);
    let html = '';
    if (!r.ok) {
      html = '<div class="hazard"><b>No rating.</b> ' + esc(r.reason) + '</div>' + cite(r.src || D.modes[o.type].src);
    } else {
      const s = L.swl(wll, r.M);
      html += '<div class="sumgrid"><div class="sum"><div class="k">Safe working load</div><div class="v big" id="rg-swlOut">' + (isFinite(s) ? fmt(s) + ' t' : '—') + '</div></div>' +
        '<div class="sum"><div class="k">Mode factor M</div><div class="v">' + fmt(r.M, 2) + ' <small>× ' + (isFinite(wll) ? fmt(wll) + ' t' : 'WLL') + '</small></div></div></div>';
      if (needsAngle) html += '<p class="note">Angle band: <b>' + esc(L.bandText[r.band]) + '</b>' + (o.angMode === 'i' ? ' (' + fmt(angRaw, 1) + '° included = ' + fmt(beta, 1) + '° to vertical)' : '') + '.</p>';
      if (isFinite(load) && load > 0 && isFinite(s)) {
        const u = load / s * 100;
        html += u > 100 ? '<div class="hazard"><b>Overload.</b> ' + fmt(load) + ' t is ' + fmt(u, 0) + ' % of the ' + fmt(s) + ' t SWL. Do not lift — choose a bigger sling, more legs, a smaller angle or a different hitch.</div>'
          : '<p><span class="pill ' + (u > 90 ? 'warn' : 'good') + '">' + fmt(u, 0) + ' % of SWL</span> ' + fmt(load) + ' t load.</p>';
      }
      if (r.notes.length) html += ul(r.notes.map(esc), 'checks notes');
      html += cite(r.src);
    }
    const tmp = D.temps[o.type];
    html += '<details><summary>Temperature limits for this sling type</summary><p class="note">' + esc(tmp.text) + '</p>' + (tmp.rows ? rtable(['Temperature', 'Rating'], tmp.rows.map((x) => [esc(x[0]), esc(x[1])])) : '') + cite(tmp.src) + '</details>';
    $('rg-res').innerHTML = html;
    $('rg-diag').innerHTML = slingDiagram(o.legs, o.hitch, needsAngle ? beta : 0, r.ok ? r.band : 'x');
  }
  function slingDiagram(legs, hitch, beta, bnd) {
    const col = { v: '#1a8a4a', a: '#1a8a4a', b: '#c98a00', x: '#c0392b' }[bnd] || '#5d6b7a';
    const W = 320, H = 214, hx = 160, hy = 34, len = 120;
    const b = Math.max(0, Math.min(isFinite(beta) ? beta : 0, 80));
    const rr = (d) => d * Math.PI / 180;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sling angle diagram">';
    s += '<path d="M' + hx + ' 6 v12 a8 8 0 1 1 -8 8" fill="none" stroke="#1d2733" stroke-width="3"/>';
    const n = legs === '1' ? (hitch === 'basket' ? 2 : 1) : 2;
    if (n === 1) {
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + hx + '" y2="' + (hy + len) + '" stroke="' + col + '" stroke-width="4"/>';
      s += '<rect x="' + (hx - 50) + '" y="' + (hy + len) + '" width="100" height="34" rx="3" fill="#dde3ea" stroke="#5d6b7a"/>';
      s += '<text x="' + hx + '" y="' + (hy + len + 22) + '" text-anchor="middle" font-size="12" fill="#1d2733">' + (hitch === 'choke' ? 'choke hitch' : hitch === 'endless' ? 'endless, choked' : 'straight pull') + '</text>';
    } else {
      const dx = len * Math.sin(rr(b)), dy = len * Math.cos(rr(b));
      const x1 = hx - dx, x2 = hx + dx, y = hy + dy;
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + hx + '" y2="' + (hy + len) + '" stroke="#8a97a6" stroke-dasharray="4 4"/>';
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + x1.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + col + '" stroke-width="4"/>';
      s += '<line x1="' + hx + '" y1="' + hy + '" x2="' + x2.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + col + '" stroke-width="4"/>';
      const bw = Math.max(70, 2 * dx + 30);
      s += '<rect x="' + (hx - bw / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="26" rx="3" fill="#dde3ea" stroke="#5d6b7a"/>';
      if (b > 2) {
        const ar = 46; const ax = hx + ar * Math.sin(rr(b)), ay = hy + ar * Math.cos(rr(b));
        s += '<path d="M' + hx + ' ' + (hy + ar) + ' A' + ar + ' ' + ar + ' 0 0 0 ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + '" fill="none" stroke="#0b5cad" stroke-width="2"/>';
        // angle labels sit in the top corners, clear of the legs at any angle
        s += '<text x="' + (W - 8) + '" y="18" font-size="13" text-anchor="end" fill="#0b5cad">β = ' + fmt(b, 1) + '°</text>';
        s += '<text x="8" y="18" font-size="12" fill="#5d6b7a">' + fmt(2 * b, 1) + '° incl.</text>';
      }
    }
    const msg = bnd === 'x' ? 'Over 60° — never lift' : bnd === 'b' ? '45°–60°: reduced rating' : 'Within 0°–45°';
    s += '<text x="' + hx + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + col + '">' + msg + '</text>';
    return s + '</svg>';
  }

  // ---------- Angles ----------
  function initAngles() {
    const betas = [0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
    $('rg-angTable').innerHTML = rtable(['Angle to vertical β', 'Included angle', 'Tension factor 1/cos β', 'Per leg, 2 legs, 1 t load'],
      betas.map((b) => [b + '°', 2 * b + '°', fmt(L.tensionFactor(b), 3), fmt(L.legTension(1, b, 2), 3) + ' t'])) + '<p class="note">Calculated geometry: leg tension = load ÷ (number of legs × cos β). These are not ratings — the uniform load method mode factors are on the SWL tab.</p>';
    ['rg-aW', 'rg-aB', 'rg-aMode', 'rg-aN'].forEach((id) => $(id).addEventListener(id === 'rg-aMode' || id === 'rg-aN' ? 'change' : 'input', angles));
    angles();
  }
  function angles() {
    const W = L.num($('rg-aW').value), raw = L.num($('rg-aB').value), n = Number($('rg-aN').value);
    const b = $('rg-aMode').value === 'i' ? raw / 2 : raw;
    let h = '';
    if (!(W > 0) || !isFinite(b) || b < 0 || b >= 90) h = '<p class="empty">Enter a load and an angle below 90°.</p>';
    else {
      const T = L.legTension(W, b, n);
      h = '<div class="sumgrid"><div class="sum"><div class="k">Tension in each leg</div><div class="v big">' + fmt(T) + ' t</div></div><div class="sum"><div class="k">Angle to vertical / included</div><div class="v">' + fmt(b, 1) + '° / ' + fmt(2 * b, 1) + '°</div></div></div>' +
        '<p class="note">Each leg pulls ' + fmt(L.tensionFactor(b), 3) + ' × its vertical share of ' + fmt(W / n) + ' t. Horizontal pull on each pick point: ' + fmt(W / n * Math.tan(b * Math.PI / 180)) + ' t (inward, towards the other legs).</p>';
      if (b > 60) h += '<div class="hazard"><b>Over 60° to the vertical.</b> No sling rating covers this. Never exceed 60°.</div>';
      else if (b > 45) h += '<div class="flag">45°–60°: legs now carry up to twice their share. Ratings drop to the 45°–60° band.</div>';
      if (n === 4) h += '<p class="note">With four legs the uniform load method assumes only three share the load; on a rigid load two may take most of it.</p>';
    }
    $('rg-aRes').innerHTML = h + '<p class="cite">Calculated geometry. 60° limit: ' + cite(D.angleRule.src).replace('<p class="cite">Source: ', '').replace('</p>', '') + '</p>';
  }

  // ---------- Centre of gravity ----------
  function initCog() {
    ['rg-cW', 'rg-cA', 'rg-cB', 'rg-cH', 'rg-cWll'].forEach((id) => $(id).addEventListener('input', cog));
    $('rg-cfRows').innerHTML = [1, 2, 3, 4].map((i) => '<div class="row2"><div class="field"><label for="rg-cfW' + i + '">Part ' + i + ' weight (kg)</label><input id="rg-cfW' + i + '" inputmode="decimal" autocomplete="off"></div><div class="field"><label for="rg-cfX' + i + '">Its CoG from datum (m)</label><input id="rg-cfX' + i + '" inputmode="decimal" autocomplete="off"></div></div>').join('');
    [1, 2, 3, 4].forEach((i) => { $('rg-cfW' + i).addEventListener('input', cogFind); $('rg-cfX' + i).addEventListener('input', cogFind); });
    cog(); cogFind();
  }
  function cog() {
    const W = L.num($('rg-cW').value), a = L.num($('rg-cA').value), b = L.num($('rg-cB').value), hh = L.num($('rg-cH').value), wll = L.num($('rg-cWll').value);
    const r = L.cog2(W, a, b, hh);
    if (!r) { $('rg-cRes').innerHTML = '<p class="empty">Enter the load and both distances.</p>'; $('rg-cDiag').innerHTML = ''; return; }
    let h = '<div class="sumgrid"><div class="sum"><div class="k">Leg A (nearer CoG)</div><div class="v">' + fmt(r.VA) + ' kg <small>vertical, ' + fmt(r.shareA * 100, 0) + ' %</small></div></div>' +
      '<div class="sum"><div class="k">Leg B</div><div class="v">' + fmt(r.VB) + ' kg <small>vertical, ' + fmt(r.shareB * 100, 0) + ' %</small></div></div></div>';
    const warn = [];
    if (r.TA !== undefined) {
      h += rtable(['Leg', 'Angle to vertical', 'Leg length', 'Tension'], [['A', fmt(r.angA, 1) + '°', fmt(r.legA, 2) + ' m', '<b>' + fmt(r.TA) + ' kg</b>'], ['B', fmt(r.angB, 1) + '°', fmt(r.legB, 2) + ' m', '<b>' + fmt(r.TB) + ' kg</b>']]);
      h += '<p class="note">Horizontal pull in each leg: ' + fmt(r.H) + ' kg (equal and opposite). Legs of different length are needed to keep the load level.</p>';
      if (Math.max(r.angA, r.angB) > 60) warn.push('A leg is over 60° to the vertical — no rating exists. Raise the hook or move the pick points.');
      else if (Math.max(r.angA, r.angB) > 45) warn.push('A leg is over 45° to the vertical — use the 45°–60° rating.');
      if (Math.abs(r.angA - r.angB) > 15) warn.push('Leg angles differ by more than 15°: RHT treat this as an asymmetric load — have a competent person rate it; in doubt rate the sling as a single leg.');
    } else h += '<p class="note">Add the hook height above the pick points to get leg angles and tensions.</p>';
    if (wll > 0) {
      const worst = r.TA !== undefined ? Math.max(r.TA, r.TB) : Math.max(r.VA, r.VB);
      if (worst > wll) warn.unshift('<b>Overload:</b> the most loaded leg carries ' + fmt(worst) + ' kg' + (r.TA !== undefined ? '' : ' (vertical share only — tension will be higher)') + ', more than its ' + fmt(wll) + ' kg rating. Do not lift.');
      else h += '<p><span class="pill good">Most loaded leg ' + fmt(worst / wll * 100, 0) + ' % of ' + fmt(wll) + ' kg</span></p>';
    }
    if (warn.length) h += '<div class="hazard">' + ul(warn) + '</div>';
    h += '<p class="note">Assumes pick points at the same level and the hook directly above the CoG. The leg nearer the CoG always carries more.</p>';
    h += '<p class="cite">Calculated statics (moments). Asymmetric loads: ' + cite(['rht_chain', 'jdt_chain', 'leea_fewer']).replace('<p class="cite">Source: ', '').replace('</p>', '') + '</p>';
    $('rg-cRes').innerHTML = h;
    $('rg-cDiag').innerHTML = cogDiagram(a, b, hh > 0 ? hh : NaN);
  }
  function cogDiagram(a, b, hh) {
    const W = 320, H = 190, span = a + b; const sc = 240 / span; const xA = 40, xB = 40 + span * sc, xG = 40 + a * sc, yP = 130;
    const hk = isFinite(hh) ? Math.max(30, Math.min(110, hh * sc)) : 70; const yH = yP - hk;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Centre of gravity diagram">';
    s += '<rect x="24" y="' + yP + '" width="' + (xB - xA + 32) + '" height="22" rx="3" fill="#dde3ea" stroke="#5d6b7a"/>';
    s += '<line x1="' + xG + '" y1="' + yH + '" x2="' + xG + '" y2="' + (yP + 22) + '" stroke="#8a97a6" stroke-dasharray="4 4"/>';
    s += '<line x1="' + xG + '" y1="' + yH + '" x2="' + xA + '" y2="' + yP + '" stroke="#0b5cad" stroke-width="3"/><line x1="' + xG + '" y1="' + yH + '" x2="' + xB + '" y2="' + yP + '" stroke="#0b5cad" stroke-width="3"/>';
    s += '<circle cx="' + xG + '" cy="' + (yP + 11) + '" r="6" fill="#fff" stroke="#c0392b" stroke-width="2"/><path d="M' + (xG - 6) + ' ' + (yP + 11) + 'h12M' + xG + ' ' + (yP + 5) + 'v12" stroke="#c0392b" stroke-width="2"/>';
    s += '<text x="' + (xA - 9) + '" y="' + (yP - 6) + '" font-size="13" text-anchor="end" fill="#1d2733">A</text><text x="' + (xB + 9) + '" y="' + (yP - 6) + '" font-size="13" fill="#1d2733">B</text>';
    s += '<text x="' + ((xA + xG) / 2) + '" y="' + (yP + 40) + '" font-size="12" text-anchor="middle" fill="#5d6b7a">a = ' + fmt(a, 2) + ' m</text>';
    s += '<text x="' + ((xG + xB) / 2) + '" y="' + (yP + 56) + '" font-size="12" text-anchor="middle" fill="#5d6b7a">b = ' + fmt(b, 2) + ' m</text>';
    // 'hook' label centred above the apex, clear of both legs and the dashed CoG line
    s += '<text x="' + xG.toFixed(1) + '" y="' + Math.max(12, yH - 10) + '" font-size="12" text-anchor="middle" fill="#1d2733">hook</text>';
    return s + '</svg>';
  }
  function cogFind() {
    const parts = [1, 2, 3, 4].map((i) => ({ w: $('rg-cfW' + i).value, x: $('rg-cfX' + i).value }));
    const r = L.cogFind(parts);
    $('rg-cfRes').innerHTML = r ? '<p>Total <b>' + fmt(r.W) + ' kg</b>, centre of gravity <b>' + fmt(r.X, 3) + ' m</b> from the datum. Mark it on the load (chalk or tape).</p>' : '<p class="empty">Enter at least one part.</p>';
  }

  // ---------- Weight ----------
  const SHAPES = { plate: ['Plate / sheet', [['L', 'Length (mm)'], ['W', 'Width (mm)'], ['T', 'Thickness (mm)']]], rect: ['Flat or square bar', [['L', 'Length (mm)'], ['W', 'Width (mm)'], ['T', 'Thickness (mm)']]],
    round: ['Round bar / solid cylinder', [['D', 'Diameter (mm)'], ['L', 'Length (mm)']]], tube: ['Tube or pipe (OD and wall)', [['OD', 'Outside diameter (mm)'], ['t', 'Wall thickness (mm)'], ['L', 'Length (mm)']]],
    block: ['Block / slab (e.g. concrete)', [['L', 'Length (mm)'], ['W', 'Width (mm)'], ['T', 'Height (mm)']]], di: ['Ductile iron pipe (PAM UK, kg/m)', [['L', 'Length (mm)']]] };
  function initWeight() {
    $('rg-wShape').innerHTML = Object.entries(SHAPES).map(([k, v]) => '<option value="' + k + '">' + v[0] + '</option>').join('');
    $('rg-wMat').innerHTML = D.densities.map((d) => '<option value="' + d.id + '">' + esc(d.name) + ' — ' + d.rho + ' kg/m³</option>').join('');
    $('rg-wDn').innerHTML = D.diPipe.map((r) => '<option value="' + r[0] + '">DN' + r[0] + ' — ' + fmt(r[3], 1) + ' kg/m</option>').join('');
    const w = Object.assign({ shape: 'plate', mat: 'steel' }, state.wt || {});
    $('rg-wShape').value = w.shape; $('rg-wMat').value = w.mat;
    ['rg-wShape', 'rg-wMat', 'rg-wDn', 'rg-wFill'].forEach((id) => $(id).addEventListener('change', () => { if (id === 'rg-wShape') buildDims(); weight(); }));
    ['rg-wQty', 'rg-wBore'].forEach((id) => $(id).addEventListener('input', weight));
    $('rg-dens').innerHTML = rtable(['Material', 'kg/m³', 'Source'], D.densities.map((d) => [esc(d.name) + (d.note ? '<div class="s">' + esc(d.note) + '</div>' : ''), String(d.rho), esc(short(d.src))])) + '<p class="note">' + esc(D.densityNote) + '</p>' + cite(['leea_weight', 'mesteel', 'en1991']);
    $('rg-diTable').innerHTML = rtable(['DN', 'Spigot OD (mm)', 'Class', 'kg/m'], D.diPipe.map((r) => ['DN' + r[0], String(r[1]), r[2], fmt(r[3], 1)])) + '<p class="note">⚠ ' + esc(D.diNote) + '</p>' + cite(['pam']);
    buildDims(); weight();
  }
  function buildDims() {
    const s = $('rg-wShape').value; const dims = SHAPES[s][1]; const old = (state.wt && state.wt.d) || {};
    $('rg-wDims').innerHTML = '<div class="row2">' + dims.map(([k, t]) => '<div class="field"><label for="rg-wd' + k + '">' + t + '</label><input id="rg-wd' + k + '" inputmode="decimal" autocomplete="off" value="' + esc(old[k] || '') + '"></div>').join('') + '</div>';
    dims.forEach(([k]) => $('rg-wd' + k).addEventListener('input', weight));
    $('rg-wMatRow').hidden = s === 'di'; $('rg-wDnRow').hidden = s !== 'di'; $('rg-wFillRow').hidden = !(s === 'tube' || s === 'di');
  }
  function weight() {
    const s = $('rg-wShape').value; const dims = SHAPES[s][1]; const d = {}; dims.forEach(([k]) => { d[k] = $('rg-wd' + k).value; });
    const qty = Math.max(1, Math.round(L.num($('rg-wQty').value) || 1));
    state.wt = { shape: s, mat: $('rg-wMat').value, d }; saveState();
    let kg = NaN, how = '', srcs = [];
    if (s === 'di') { const r = L.diPipe($('rg-wDn').value); const len = L.num(d.L); if (r && len > 0) { kg = r[3] * len / 1000; how = 'DN' + r[0] + ': ' + fmt(r[3], 1) + ' kg/m × ' + fmt(len / 1000, 3) + ' m'; } srcs = ['pam']; }
    else { const v = L.volume(s, d); const m = D.densities.find((x) => x.id === $('rg-wMat').value); if (isFinite(v)) { kg = v * m.rho; how = fmt(v, 4) + ' m³ × ' + m.rho + ' kg/m³ (' + esc(m.name) + ')'; } srcs = [m.src]; }
    let water = 0; const fill = $('rg-wFill').checked && (s === 'tube' || s === 'di');
    $('rg-wBoreRow').hidden = !fill;
    if (fill) {
      let bore = L.num($('rg-wBore').value);
      if (!(bore > 0) && s === 'tube') { const od = L.num(d.OD), t = L.num(d.t); if (od > 0 && t > 0) bore = od - 2 * t; }
      const w = L.boreWater(bore, d.L); if (isFinite(w)) { water = w; how += ' + water ' + fmt(w) + ' kg (bore ' + fmt(bore, 1) + ' mm)'; } srcs.push('leea_weight');
    }
    let h;
    if (!isFinite(kg)) h = '<p class="empty">Enter all the sizes.</p>';
    else {
      const tot = (kg + water) * qty;
      h = '<div class="sumgrid"><div class="sum"><div class="k">Estimated weight' + (qty > 1 ? ' (× ' + qty + ')' : '') + '</div><div class="v big">' + L.fmtMass(tot) + '</div></div><div class="sum"><div class="k">Also</div><div class="v">' + fmt(tot) + ' kg <small>· ' + fmt(L.kgToLb(tot), 0) + ' lb</small></div></div></div>' +
        '<p class="note">' + how + (qty > 1 ? ', × ' + qty : '') + '.</p>' +
        (s === 'di' && fill && !(L.num($('rg-wBore').value) > 0) ? '<div class="flag">⚠ Enter the pipe bore to add water — the PAM table gives outside diameter, not bore.</div>' : '') +
        '<p class="note">An estimate only. Use the marked weight or a weighbridge where you can, and add the weight of slings, beams and other accessories to the hook load.</p>';
    }
    $('rg-wRes').innerHTML = h + '<p class="cite">Calculated volume × density. Density ' + cite(srcs).replace('<p class="cite">Source: ', '').replace('</p>', '') + '</p>';
  }

  // ---------- Slings ----------
  function initSlings() {
    $('rg-types').innerHTML = D.slingTypes.map((t) => '<div class="card"><h2>' + esc(t.name) + ' <span class="pill">' + esc(t.std) + '</span></h2>' +
      '<h3>Construction</h3><p>' + esc(t.build) + '</p><div class="row2c"><div><h3>Pros</h3>' + ul(t.pros.map(esc), 'checks good') + '</div><div><h3>Cons</h3>' + ul(t.cons.map(esc), 'checks bad') + '</div></div>' +
      '<h3>Typical uses</h3><p>' + esc(t.uses) + '</p><h3>Edges, handling and heat</h3><p>' + esc(t.care) + '</p><h3>Temperature</h3><p>' + esc(D.temps[t.id].text) + '</p>' +
      (D.temps[t.id].rows ? rtable(['Temperature', 'Rating'], D.temps[t.id].rows.map((x) => [esc(x[0]), esc(x[1])])) : '') + '<h3>Chemicals</h3><p>' + esc(t.chem) + '</p>' + cite(t.src.concat(D.temps[t.id].src)) + '</div>').join('');
    // colours
    $('rg-colTable').innerHTML = rtable(['Colour', 'WLL straight', 'Choke ×0.8', 'Basket parallel ×2', 'Basket 0–45° ×1.4', '2-leg 0–45° ×1.4', '4-leg 0–45° ×2.1'],
      D.colours.map((c) => ['<span class="sw" style="background:' + c.hex + '"></span> ' + c.name, c.wll + ' t', fmt(c.wll * 0.8) + ' t', fmt(c.wll * 2) + ' t', fmt(c.wll * 1.4) + ' t', fmt(c.wll * 1.4) + ' t', fmt(c.wll * 2.1) + ' t'])) +
      '<p class="note">' + esc(D.coloursNote) + ' Multi-leg roundsling assemblies: each sling is colour coded for its own WLL, not the assembly.</p>' + cite(['en1492_1', 'leea_web_modes', 'leea_rs_modes']);
    $('rg-labelTable').innerHTML = rtable(['Material', 'Label colour'], D.labelColours.map((x) => [esc(x.mat), '<span class="sw" style="background:' + x.hex + '"></span> ' + x.label])) + '<p class="note">The label colour shows the fibre; the webbing (or roundsling cover) colour shows the WLL.</p>' + cite(['en1492_1']);
    $('rg-site').innerHTML = '<div class="flag"><b>Site-specific — not a standard.</b> ' + esc(D.siteSchemes.text) + '</div>' + rtable(['Period', 'Example tag colour'], D.siteSchemes.example.map((x) => [x[0], '<span class="sw" style="background:' + x[2] + '"></span> ' + x[1]])) +
      '<p class="note">' + esc(D.siteSchemes.exampleNote) + '</p><p class="note">HSE L113: where the SWL cannot be marked on an item, a coding system such as colour coding or a label may be used — allowing for colour blindness and dirt.</p>' + cite(D.siteSchemes.src);
    // inspection
    const sel = $('rg-iType'); sel.innerHTML = Object.entries(D.inspect).map(([k, v]) => '<option value="' + k + '">' + esc(v.title) + '</option>').join('');
    sel.value = state.insp || 'web'; sel.addEventListener('change', insp); $('rg-bwD').addEventListener('input', bw); insp(); bw();
  }
  function insp() {
    const k = $('rg-iType').value; state.insp = k; saveState(); const v = D.inspect[k];
    let h = '<h3>Withdraw from service if you find</h3>' + ul(v.items.map(esc), 'checks bad');
    if (v.limits) h += '<h3>Measured discard limits</h3>' + rtable(['Check', 'Discard when', 'Source'], v.limits.map((l) => [esc(l[0]), esc(l[1]), esc(short(l[2]))]));
    if (v.discard) h += '<p class="note">' + esc(v.discard) + '</p>';
    h += '<p class="note">If in doubt, take it out of service and refer it to a competent person. Never repair lifting gear yourself.</p>' + cite(v.src);
    $('rg-iRes').innerHTML = h; $('rg-bwCard').hidden = k !== 'wire';
  }
  function bw() { const r = L.brokenWire($('rg-bwD').value); $('rg-bwRes').innerHTML = r ? '<p>Discard at <b>6 broken outer wires in ' + fmt(r.six, 0) + ' mm</b> of rope, or <b>14 in ' + fmt(r.thirty, 0) + ' mm</b>, or 3 adjacent broken wires in one strand. Wear limit: diameter below <b>' + fmt(L.num($('rg-bwD').value) * 0.9, 2) + ' mm</b> (−10 %).</p>' + cite(['certex_wr']) : '<p class="empty">Enter the rope diameter.</p>'; }

  // ---------- Gear ----------
  function initGear() {
    const S = D.shackles;
    $('rg-shTypes').innerHTML = S.types.map((t) => '<div class="rowcard"><div class="t">' + esc(t.t) + '</div><p class="m">' + esc(t.d) + '</p>' + cite(t.src) + '</div>').join('') + '<h3>Using shackles</h3>' + ul(S.tips.map(esc)) + cite(S.tipsSrc);
    $('rg-shTables').innerHTML = '<div class="flag">' + esc(S.leeaSide) + '</div>' + cite(['leea_sh_use']) + '<h3>Green Pin</h3>' + rtable(['Side-load angle', 'WLL remaining'], S.sideGP.rows.map((r) => [r[0] + '°', r[1] + ' %'])) + '<p class="note">' + esc(S.sideGP.note) + '</p>' + cite([S.sideGP.src]) +
      '<h3>Crosby</h3>' + rtable(['Side-load angle', 'WLL remaining'], S.sideCrosby.rows.map((r) => [r[0], r[1] + ' %'])) + '<p class="note">' + esc(S.sideCrosby.note) + '</p>' + cite([S.sideCrosby.src]);
    ['rg-shMaker', 'rg-shAng', 'rg-shWll'].forEach((id) => $(id).addEventListener(id === 'rg-shMaker' ? 'change' : 'input', shk)); shk();
    const E = D.eyebolts;
    $('rg-ebTypes').innerHTML = E.types.map((t) => '<div class="rowcard"><div class="t">' + esc(t.t) + '</div><p class="m">' + esc(t.d) + '</p>' + cite(t.src) + '</div>').join('');
    $('rg-ebTable').innerHTML = rtable(['Eyebolt (pair)', 'Included 0°–30°', 'Over 30°–60°', 'Over 60°–90°'], E.pairFactors.rows.map((r) => [r[0]].concat(r.slice(1).map((x) => x === null ? 'Axial only' : String(x))))) +
      '<p class="note">Max load for a PAIR = factor × SWL of the pair (2 × the axial SWL marked on one eyebolt). Example: two 4 t collar eyebolts at 45° included → 0.4 × 8 t = 3.2 t (BS 4278 Table 7).</p>' + ul(E.rules.map(esc)) + cite(E.pairFactors.src.concat(E.rulesSrc));
    $('rg-ebType').innerHTML = E.pairFactors.rows.map((r, i) => '<option value="' + i + '">' + r[0] + '</option>').join('');
    $('rg-ebType').value = '1';
    ['rg-ebType', 'rg-ebAng', 'rg-ebSwl'].forEach((id) => $(id).addEventListener(id === 'rg-ebType' ? 'change' : 'input', eye)); eye();
    $('rg-kit').innerHTML = D.accessories.map((a) => '<div class="card"><h2>' + esc(a.t) + '</h2><p>' + esc(a.d) + '</p>' + cite(a.src) + '</div>').join('');
  }
  function shk() {
    const r = L.shackleSide($('rg-shMaker').value, $('rg-shAng').value); const w = L.num($('rg-shWll').value);
    $('rg-shRes').innerHTML = r ? '<div class="sumgrid"><div class="sum"><div class="k">WLL remaining</div><div class="v big">' + r.pct + ' %</div></div><div class="sum"><div class="k">Reduced WLL</div><div class="v">' + (w > 0 ? fmt(w * r.pct / 100) + ' t' : '—') + '</div></div></div><p class="note">Band: ' + esc(String(r.band)) + '. Only if the maker allows side loading; never side load a round pin shackle.</p>' : '<p class="empty">Enter an angle from 0° to 90°.</p>';
  }
  function eye() {
    const r = L.eyeboltPair(Number($('rg-ebType').value), $('rg-ebAng').value, $('rg-ebSwl').value);
    $('rg-ebRes').innerHTML = !r ? '' : !r.ok ? '<div class="hazard">' + esc(r.reason) + '</div>' :
      '<div class="sumgrid"><div class="sum"><div class="k">Max load for the pair</div><div class="v big">' + (isFinite(r.max) ? fmt(r.max) + ' t' : '—') + '</div></div><div class="sum"><div class="k">Factor</div><div class="v">' + r.factor + ' <small>(' + r.band + ' included)</small></div></div></div>' +
      (isFinite(r.pairSwl) ? '<p class="note">' + r.factor + ' × ' + fmt(r.pairSwl) + ' t (2 × ' + fmt(r.pairSwl / 2) + ' t). Eye planes must line up with the legs (±5°).</p>' : '');
  }

  // ---------- Signals ----------
  function fig(id) {
    const st = 'stroke="#1d2733" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    const hand = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#0b5cad"/>';
    const arr = (d) => '<path d="' + d + '" stroke="#d35400" stroke-width="2.5" fill="none" marker-end="url(#ah-' + id + ')"/>';
    const arm = (pts) => '<polyline points="' + pts + '" ' + st + '/>';
    const sideR = arm('50,48 44,70 42,92'), sideL = arm('70,48 76,70 78,92');
    let a = '';
    switch (id) {
      case 'start': a = arm('50,48 12,48') + arm('70,48 108,48') + hand(10, 48) + hand(110, 48); break;
      case 'stop': a = arm('50,48 46,26 44,8') + hand(44, 7) + sideL; break;
      case 'end': a = arm('50,48 42,64 56,64') + arm('70,48 78,64 64,64') + '<rect x="53" y="58" width="14" height="12" rx="5" fill="#0b5cad"/>'; break;
      case 'raise': a = arm('50,48 46,30 44,16') + hand(44, 15) + sideL + arr('M30 18 A14 14 0 1 1 44 30'); break;
      case 'lower': a = arm('50,48 44,70 38,96') + hand(37, 98) + sideL + arr('M24 100 A14 14 0 1 0 38 86'); break;
      case 'vdist': a = arm('50,48 36,30 30,18') + '<line x1="18" y1="14" x2="42" y2="14" stroke="#0b5cad" stroke-width="5" stroke-linecap="round"/>' + arm('70,48 84,68 88,82') + '<line x1="78" y1="86" x2="102" y2="86" stroke="#0b5cad" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M44 14 H112 M104 86 H112" stroke="#8a97a6" stroke-dasharray="3 3"/>' + arr('M110 46 V18') + arr('M110 54 V82'); break;
      case 'hdist': a = arm('50,48 34,58 26,60') + arm('70,48 86,58 94,60') + '<line x1="22" y1="50" x2="22" y2="70" stroke="#0b5cad" stroke-width="5" stroke-linecap="round"/><line x1="98" y1="50" x2="98" y2="70" stroke="#0b5cad" stroke-width="5" stroke-linecap="round"/>' + arr('M52 80 H30') + arr('M68 80 H90'); break;
      case 'fwd': a = arm('50,48 44,72 26,66') + arm('70,48 76,72 94,66') + '<path d="M18 62 q8 8 16 0" stroke="#0b5cad" stroke-width="4" fill="none"/><path d="M86 62 q8 8 16 0" stroke="#0b5cad" stroke-width="4" fill="none"/>' + arr('M14 50 H34') + arr('M106 50 H86'); break;
      case 'back': a = arm('50,48 44,72 26,66') + arm('70,48 76,72 94,66') + '<path d="M18 68 q8 -8 16 0" stroke="#0b5cad" stroke-width="4" fill="none"/><path d="M86 68 q8 -8 16 0" stroke="#0b5cad" stroke-width="4" fill="none"/>' + arr('M34 50 H14') + arr('M86 50 H106'); break;
      case 'right': a = arm('50,48 14,48') + '<line x1="6" y1="48" x2="20" y2="48" stroke="#0b5cad" stroke-width="6" stroke-linecap="round"/>' + sideL + arr('M26 34 H8'); break;
      case 'left': a = arm('70,48 106,48') + '<line x1="100" y1="48" x2="114" y2="48" stroke="#0b5cad" stroke-width="6" stroke-linecap="round"/>' + sideR + arr('M94 34 H112'); break;
      case 'danger': a = arm('50,48 44,28 40,8') + arm('70,48 76,28 80,8') + hand(40, 7) + hand(80, 7); break;
      default: a = sideR + sideL;
    }
    return '<svg viewBox="0 0 120 150" role="img" aria-label="' + id + ' signal"><defs><marker id="ah-' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#d35400"/></marker></defs>' +
      '<circle cx="60" cy="28" r="11" fill="#f3f5f8" stroke="#1d2733" stroke-width="4"/><line x1="60" y1="40" x2="60" y2="96" ' + st + '/><polyline points="48,140 60,96 72,140" ' + st + '/><line x1="50" y1="48" x2="70" y2="48" ' + st + '/>' + a + '</svg>';
  }
  function initSignals() {
    let g = ''; let html = '';
    D.signals.forEach((s) => {
      if (s.g !== g) { if (g) html += '</div>'; g = s.g; html += '<h3 class="sigh">' + esc(g) + '</h3><div class="siggrid">'; }
      html += '<div class="sig" id="rg-sig-' + s.id + '">' + (s.nofig ? '<div class="nofig">⚠ No figure drawn — the Regulations’ text gives no arm position</div>' : '<div class="svgbox">' + fig(s.id) + '</div>') + '<div class="t">' + esc(s.name) + '</div>' + (s.alt ? '<div class="s">' + esc(s.alt) + '</div>' : '') + '<p class="m">' + esc(s.desc) + '</p></div>';
    });
    html += '</div>';
    $('rg-sigs').innerHTML = html;
    $('rg-sigRules').innerHTML = ul(D.signalRules.map(esc)) + cite(['ssr1996']);
    $('rg-voice').innerHTML = rtable(['Code word', 'Meaning'], D.voiceWords.map((w) => ['<b>' + esc(w[0]) + '</b>', esc(w[1])])) + ul(D.voiceRules.map(esc)) + '<p class="note">LEEA: hand signals are preferred to voice where noise may interfere.</p>' + cite(['ssr1996', 'leea_general']);
  }

  // ---------- LOLER, plan, sources ----------
  function initLoler() {
    const Lr = D.loler;
    $('rg-lInt').innerHTML = rtable(['Equipment', 'Thorough examination'], Lr.intervals.map((r) => [esc(r[0]), esc(r[1])])) + '<p class="note">Regulation 9(3) applies to equipment exposed to conditions causing deterioration liable to result in danger — in practice, nearly all site lifting gear.</p>' + cite(Lr.intervalsSrc);
    $('rg-lMark').innerHTML = ul(Lr.marking.map(esc)) + cite(Lr.markingSrc);
    $('rg-lTags').innerHTML = rtable(['Mark', 'What it means', 'Source'], Lr.tags.map((t) => ['<b>' + esc(t[0]) + '</b>', esc(t[1]), esc(short(t[2]))])) + '<p class="note">' + esc(Lr.report) + '</p>' + cite(Lr.reportSrc.concat(['wolff']));
    $('rg-lSite').innerHTML = $('rg-site').innerHTML;
    // plan
    const ticks = store.get('rigRef.plan', {});
    let h = ''; let n = 0;
    D.plan.forEach((g, gi) => { h += '<h3>' + esc(g.g) + '</h3><ul class="plan">'; g.items.forEach((it, ii) => { const k = gi + '.' + ii; n++; h += '<li><label><input type="checkbox" data-k="' + k + '"' + (ticks[k] ? ' checked' : '') + '><span>' + esc(it[0]) + ' <span class="cite">(' + esc(short(it[1])) + ')</span></span></label></li>'; }); h += '</ul>'; });
    $('rg-plan').innerHTML = h;
    const prog = () => { const t = store.get('rigRef.plan', {}); const c = Object.values(t).filter(Boolean).length; $('rg-planProg').textContent = c + ' of ' + n + ' ticked'; };
    $('rg-plan').addEventListener('change', (e) => { const k = e.target.dataset.k; if (!k) return; const t = store.get('rigRef.plan', {}); t[k] = e.target.checked; store.set('rigRef.plan', t); prog(); });
    $('rg-planReset').addEventListener('click', () => { store.set('rigRef.plan', {}); $('rg-plan').querySelectorAll('input').forEach((i) => { i.checked = false; }); prog(); });
    prog();
    $('rg-srcList').innerHTML = '<ol class="srcs">' + Object.entries(D.sources).map(([k, s]) => '<li><b>' + esc(short(k)) + '</b> — ' + esc(s.t) + '. <a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.u.replace(/^https?:\/\//, '').slice(0, 60)) + (s.u.length > 68 ? '…' : '') + '</a></li>').join('') + '</ol>';
  }

  function init() {
    document.querySelectorAll('.rg-disc').forEach((e) => { e.textContent = D.disclaimer; });
    $('rg-modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setMode(b.dataset.mode); });
    $('rg-subs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setMode(state.mode, b.dataset.sub); });
    initCalc(); initAngles(); initCog(); initWeight(); initSlings(); initGear(); initSignals(); initLoler();
    setMode(state.mode);
  }
  window.RigUI = { setMode, calc, fig, init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
