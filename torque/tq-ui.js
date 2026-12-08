/* tq-ui.js — screens for the Bolt Tightening app. Global TQUI.
 * Reads TQ_DATA (tq-data.js) and TQLogic (tq-logic.js). No network use.
 * Storage: localStorage torqueRef.state (last choices).
 */
(function () {
  'use strict';
  const D = window.TQ_DATA, L = window.TQLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'torqueRef.state';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  /* ---------- state ---------- */
  const S = Object.assign({ mode: 'flange', unit: 'N·m', fSet: 'klinger', fPn: 16, fOpt: 'k88', fDn: 100,
    bGrade: '8.8', bFric: 'lube', bK: '0.16', bPct: '75', sMethod: 'legacy', sN: 16, sTnm: 0, sP: 0, sS: -1, cVal: '100', cFrom: 'N·m' }, store.get(KEY, {}));
  const save = () => store.set(KEY, S);
  const OTHER = () => (S.unit === 'N·m' ? 'ft·lb' : 'N·m');

  /* ---------- helpers ---------- */
  function fillSelect(el, opts, val) {
    el.innerHTML = opts.map((o) => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join('');
    if (val != null && opts.some((o) => String(o[0]) === String(val))) el.value = val; else if (opts.length) el.value = opts[0][0];
  }
  function srcLink(id) {
    const s = D.sources[id]; if (!s) return esc(id);
    let t = s.t.split(/:| \(/)[0]; if (t.length > 74) t = t.slice(0, 71).replace(/\s+\S*$/, '') + '…';
    return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>';
  }
  const cite = (ids) => { ids = [].concat(ids || []).filter((v, i, a) => v && a.indexOf(v) === i); return ids.length ? '<div class="cite">Source: ' + ids.map(srcLink).join('; ') + '</div>' : ''; };
  const flagHtml = (t) => '<div class="flag">' + esc(t) + '</div>';
  const sumBox = (k, v, sm, cls) => '<div class="sum' + (cls ? ' ' + cls : '') + '"><div class="k">' + esc(k) + '</div><div class="v">' + v + (sm ? ' <small>' + esc(sm) + '</small>' : '') + '</div></div>';
  const T = (nm, u) => L.torqueText(nm, u || S.unit);
  const R = (r, u) => L.rangeText(r, u || S.unit);
  const fmtBolts = (b) => b ? b.n + ' × M' + b.m : '⚠ not given';
  const hasFlag = (rec) => rec && rec.f && /⚠/.test(rec.f);

  /* ================= FLANGE ================= */
  const fSet = () => L.getSet(S.fSet);
  function fixFlangeState() {
    if (!L.getSet(S.fSet)) S.fSet = 'klinger';
    const set = fSet(); const pns = L.pnsFor(set);
    if (!pns.includes(+S.fPn)) S.fPn = pns.includes(16) ? 16 : pns[0];
    S.fPn = +S.fPn;
    const opts = L.optionsFor(set, S.fPn);
    if (!opts.some((o) => o.id === S.fOpt)) S.fOpt = opts.length ? (opts.find((o) => /88|p16/.test(o.id)) || opts[0]).id : '';
    const dns = L.dnsFor(set, S.fPn, S.fOpt);
    if (!dns.includes(+S.fDn)) S.fDn = dns.includes(100) ? 100 : dns[0];
    S.fDn = +S.fDn;
  }
  function renderFlangeControls() {
    fixFlangeState();
    const set = fSet();
    fillSelect($('tq-fSet'), L.sets().map((s) => [s.id, s.short]), S.fSet);
    fillSelect($('tq-fPn'), L.pnsFor(set).map((p) => [p, 'PN' + p]), S.fPn);
    $('tq-fOptLbl').textContent = set.optLabel;
    fillSelect($('tq-fOpt'), L.optionsFor(set, S.fPn).map((o) => [o.id, o.label]), S.fOpt);
    fillSelect($('tq-fDn'), L.dnsFor(set, S.fPn, S.fOpt).map((d) => [d, 'DN' + d]), S.fDn);
    $('tq-fSetHint').textContent = set.flange;
  }
  function renderFlangeResult() {
    const f = L.find(S.fSet, S.fPn, S.fDn, S.fOpt); const out = $('tq-fRes');
    if (!f) { out.innerHTML = '<div class="empty">No published value for this combination.</div>'; return; }
    const { set, rec, option, bolts, af } = f; const u2 = OTHER();
    const tval = '<span id="tq-fVal">' + R(f.torque) + ' ' + S.unit + '</span>';
    let h = '<h2>DN' + rec.dn + ' PN' + rec.pn + ' · ' + esc(set.short) + '</h2>';
    h += '<div class="sumgrid">' + sumBox(set.valueLabel, tval, f.torque[0] === f.torque[1] ? '' : 'min to max', 'main') +
      sumBox('Also in ' + u2, R(f.torque, u2) + ' ' + u2) + sumBox('Bolts', fmtBolts(bolts), bolts && bolts.via !== 'set' ? 'EN 1092-1' : '') +
      sumBox('Spanner (nut AF)', af && af.iso ? af.iso + ' mm' : '⚠ not sourced', af && af.din ? 'old DIN nut: ' + af.din + ' mm' : '') + '</div>';
    if (rec.f) h += flagHtml(rec.f);
    h += '<table class="spec"><tr><th>Gasket</th><td>' + esc(set.name) + '</td></tr><tr><th>Flange</th><td>' + esc(set.flange) + '</td></tr><tr><th>' + esc(set.optLabel) + '</th><td>' + esc(option ? option.label : '') + '</td></tr>';
    if (rec.y) h += '<tr><th>Bolt yield used</th><td>' + rec.y[0] + (rec.y[1] !== rec.y[0] ? '–' + rec.y[1] : '') + ' % <span class="note">(Klinger: 30 % minimum, 80 % maximum)</span></td></tr>';
    if (rec.g) h += '<tr><th>Gasket load</th><td>' + rec.g[0] + (rec.g[1] !== rec.g[0] ? '–' + rec.g[1] : '') + ' MPa <span class="note">(EPDM/NBR range 0.5–40 MPa)</span></td></tr>';
    if (rec.len) h += '<tr><th>Bolt length</th><td>' + esc(rec.len) + ' mm (approximate)</td></tr>';
    h += '</table>';
    h += '<h3>Assumptions behind this value</h3><ul class="plain">' + (option ? option.assume : []).map((a) => '<li>' + esc(a) + '</li>').join('') + '</ul>';
    if (!bolts) h += '<p class="note warn">⚠ None of the sources gives the bolt number and size for this PN and DN, so none is shown and the spanner size is blank. Count and measure the bolts on the actual flange.</p>';
    if (bolts && bolts.via !== 'set') h += '<p class="note">Bolt number and size for this table come from the EN 1092-1 bolting listed in Klinger’s booklet; this maker does not print them.</p>';
    (set.notes || []).forEach((n) => { h += /⚠/.test(n) ? flagHtml(n) : '<p class="note">' + esc(n) + '</p>'; });
    h += cite(f.sources.concat(bolts && bolts.via === 'klinger' ? ['klinger'] : []).concat(['iso4032']));
    h += '<div class="btns">';
    if (bolts && L.SEQ_SIZES.includes(bolts.n)) {
      if (f.torque[0] === f.torque[1]) h += '<button type="button" class="btn" data-seq="' + bolts.n + '" data-nm="' + f.torque[0] + '">Tightening sequence, ' + bolts.n + ' bolts</button>';
      else h += '<button type="button" class="btn" data-seq="' + bolts.n + '" data-nm="' + f.torque[0] + '">Sequence at minimum</button><button type="button" class="btn ghost" data-seq="' + bolts.n + '" data-nm="' + f.torque[1] + '">at maximum</button>';
    }
    h += '</div>';
    out.innerHTML = h;
  }
  function renderFlangeAll() {
    const set = fSet(); const rows = L.tableFor(S.fSet, S.fPn, S.fOpt); const klin = rows.some((r) => r.rec.y);
    $('tq-fAllTitle').textContent = 'All sizes · ' + set.short + ' · PN' + S.fPn;
    let h = '<table class="rt" id="tq-fTable"><thead><tr><th class="l">DN</th><th>Bolts</th><th>AF mm</th><th>' + esc(set.valueLabel.split(' (')[0]) + ' (' + S.unit + ')</th>' + (klin ? '<th>Bolt yield %</th><th>Gasket MPa</th>' : '') + '</tr></thead><tbody>';
    rows.forEach((f) => {
      const hit = f.rec.dn === S.fDn;
      h += '<tr' + (hit ? ' class="hit"' : '') + ' data-dn="' + f.rec.dn + '"><td class="l ttl" data-l="DN">DN' + f.rec.dn + '</td><td data-l="Bolts">' + fmtBolts(f.bolts) + '</td><td data-l="Spanner AF (mm)">' + (f.af && f.af.iso ? f.af.iso : '⚠') + '</td><td data-l="' + esc(set.valueLabel.split(' (')[0]) + '">' + R(f.torque) + (hasFlag(f.rec) ? ' ⚠' : '') + '</td>' +
        (klin ? '<td data-l="Bolt yield (%)">' + f.rec.y[0] + (f.rec.y[1] !== f.rec.y[0] ? '–' + f.rec.y[1] : '') + '</td><td data-l="Gasket load (MPa)">' + f.rec.g[0] + (f.rec.g[1] !== f.rec.g[0] ? '–' + f.rec.g[1] : '') + '</td>' : '') + '</tr>';
    });
    h += '</tbody></table><p class="note">Tap a row to select it. ⚠ marks a value with a caution: select it to read why.</p>';
    $('tq-fAll').innerHTML = h;
  }
  function renderPE() {
    let h = '<p class="note">Pipe outside diameter (mm), torque in ' + S.unit + ' per bolt. Gasket, bolt size and lubrication are not stated by the maker, so treat as ⚠ indicative.</p><table class="rt"><thead><tr><th class="l">PE OD</th><th>SDR 17.6</th><th>SDR 11</th></tr></thead><tbody>';
    D.flange.pe.forEach((r) => { h += '<tr><td class="l ttl" data-l="OD">' + r.od + ' mm</td><td data-l="SDR 17.6">' + (r.sdr176 ? R(r.sdr176) : '—') + '</td><td data-l="SDR 11">' + R(r.sdr11) + '</td></tr>'; });
    $('tq-pe').innerHTML = h + '</tbody></table>' + cite(['ftd']);
  }
  function renderFlange() { renderFlangeControls(); renderFlangeResult(); renderFlangeAll(); renderPE(); save(); }
  function initFlange() {
    $('tq-fSet').addEventListener('change', () => { S.fSet = $('tq-fSet').value; renderFlange(); });
    $('tq-fPn').addEventListener('change', () => { S.fPn = +$('tq-fPn').value; renderFlange(); });
    $('tq-fOpt').addEventListener('change', () => { S.fOpt = $('tq-fOpt').value; renderFlange(); });
    $('tq-fDn').addEventListener('change', () => { S.fDn = +$('tq-fDn').value; renderFlange(); });
    $('tq-fAll').addEventListener('click', (ev) => { const tr = ev.target.closest('tr[data-dn]'); if (tr) { S.fDn = +tr.dataset.dn; renderFlange(); $('tq-fRes').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
    $('tq-fRes').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-seq]'); if (!b) return;
      S.sN = +b.dataset.seq; S.sTnm = +b.dataset.nm; S.sP = 0; S.sS = -1; setMode('seq'); renderSeq();
    });
  }

  /* ================= BOLTS ================= */
  function renderBolts() {
    const g = L.GRADES.find((x) => x.id === S.bGrade) || L.GRADES[2];
    const fr = L.FRICTION.find((x) => x.id === S.bFric) || L.FRICTION[0];
    $('tq-bPctLbl').textContent = 'Preload (% of ' + g.basis + ')';
    $('tq-bKWrap').hidden = fr.id !== 'custom';
    $('tq-bFricNote').textContent = fr.note;
    const k = fr.id === 'custom' ? L.parseNum(S.bK) : fr.k; const pct = L.parseNum(S.bPct);
    const out = $('tq-bOut');
    $('tq-bFormula').innerHTML = 'Calculated, not a published torque: <b>T = K × F × d</b>. F = ' + (isFinite(pct) ? pct : '?') + ' % of the ' + (g.kind === 'steel' ? 'ISO 898-1 proof load' : 'Rp0.2 × stress area (ISO 3506-1, ' + g.rp + ' MPa)') + '; K = ' + (isFinite(k) ? k : '?') + '; d = nominal diameter.';
    if (!isFinite(k) || k < 0.05 || k > 0.5) { out.innerHTML = flagHtml('Enter a K between 0.05 and 0.5.'); return; }
    if (!isFinite(pct) || pct < 10 || pct > 100) { out.innerHTML = flagHtml('Enter a preload between 10 and 100 %.'); return; }
    const rows = L.boltRows(g.id, pct, k);
    $('tq-bTitle').textContent = 'Torque by size · ' + g.label + ' · ' + pct + ' %';
    let h = '';
    if (pct > 90) h += flagHtml('⚠ Above 90 % of proof load there is little margin: the torque scatter from friction alone can take the bolt past proof.');
    h += '<table class="rt" id="tq-bTable"><thead><tr><th class="l">Size</th><th>Spanner AF</th><th>Stress area mm²</th><th>Preload kN</th><th>Torque ' + S.unit + '</th></tr></thead><tbody>';
    rows.forEach((r) => {
      h += '<tr><td class="l ttl" data-l="Size">M' + r.m + '</td><td data-l="Spanner AF (mm)">' + (r.af.iso ? r.af.iso + ' mm' + (r.af.din ? ' (DIN ' + r.af.din + ')' : '') : '⚠ not sourced') + '</td><td data-l="Stress area (mm²)">' + r.as + '</td><td data-l="Preload (kN)">' + (+(r.F / 1000).toFixed(1)) + '</td><td data-l="Torque ' + S.unit + '"><b>' + T(r.T) + '</b>' + (r.note ? ' ⚠' : '') + '</td></tr>';
    });
    h += '</tbody></table>';
    const notes = rows.filter((r) => r.note).map((r) => 'M' + r.m + ': ' + r.note);
    if (notes.length) h += flagHtml(notes.join(' '));
    h += '<ul class="plain"><li>Proof loads and stress areas are ISO 898-1:2013 Table 5 (ISO metric coarse thread).</li>' +
      (g.kind === 'ss' ? '<li>⚠ Stainless: ISO 3506-1 gives yield (Rp0.2), not a proof load, so the % here is of the yield load. This table stops at M30; above that Klinger uses A2-50, so check the class you actually have.</li>' : '') +
      '<li>⚠ Hot-dip galvanised bolts: ISO 898-1 footnote c says reduced proof loads (ISO 10684 Annex A) apply for galvanised M8–M16 threads, and no K for zinc is sourced here. Use the Custom K option with your supplier’s figure.</li>' +
      '<li>The same bolt torque does not suit a gasketed flange: use the Flange tab, where the gasket sets the limit.</li></ul>' +
      cite(['iso898'].concat(g.kind === 'ss' ? ['iso3506'] : []).concat(['pcc1', 'iso4032', 'din934']));
    out.innerHTML = h;
  }
  function initBolts() {
    fillSelect($('tq-bGrade'), L.GRADES.map((g) => [g.id, g.label]), S.bGrade);
    fillSelect($('tq-bFric'), L.FRICTION.map((f) => [f.id, f.label]), S.bFric);
    $('tq-bK').value = S.bK; $('tq-bPct').value = S.bPct;
    $('tq-bGrade').addEventListener('change', () => { S.bGrade = $('tq-bGrade').value; renderBolts(); save(); });
    $('tq-bFric').addEventListener('change', () => { S.bFric = $('tq-bFric').value; renderBolts(); save(); });
    $('tq-bK').addEventListener('input', () => { S.bK = $('tq-bK').value; renderBolts(); save(); });
    $('tq-bPct').addEventListener('input', () => { S.bPct = $('tq-bPct').value; renderBolts(); save(); });
  }

  /* ================= SEQUENCE ================= */
  let cachePasses = [];
  function fixSeqState() {
    if (!L.SEQ_SIZES.includes(+S.sN)) S.sN = 16; S.sN = +S.sN;
    if (!L.METHODS.some((m) => m.id === S.sMethod)) S.sMethod = 'legacy';
    if (!L.methodOk(S.sMethod, S.sN)) { S.sMethod = 'legacy'; }
    cachePasses = L.passes(S.sMethod, S.sN);
    if (!(S.sP >= 0 && S.sP < cachePasses.length)) { S.sP = 0; S.sS = -1; }
    const p = cachePasses[S.sP]; const len = p.bolts ? p.bolts.length : 0;
    if (!(S.sS >= -1 && S.sS < Math.max(len, 1))) S.sS = -1;
  }
  const UI_SIZES = L.SEQ_SIZES;
  function pctText(p) { return !p ? '' : p[0] === p[1] ? p[0] + ' %' : p[0] + '–' + p[1] + ' %'; }
  function passTorqueText(pass) {
    if (!(S.sTnm > 0) || !pass.pct) return '';
    const r = L.passTorque(S.sTnm, pass.pct);
    return R(r) + ' ' + S.unit;
  }
  function diagramSvg(n, pass, step) {
    const cx = 170, cy = 170, dense = n > 40, rb = dense ? 116 : 105, outer = dense ? 128 : 132, bore = 64;
    const big = n <= 24, rBolt = big ? 14 : n <= 32 ? 11 : dense ? (n <= 52 ? 5.5 : 4.5) : 6.5; const outside = n > 32;
    const inPass = new Set(pass.bolts || []); const cur = step >= 0 && pass.bolts ? pass.bolts[step] : null;
    const done = new Set(step >= 0 && pass.bolts ? pass.bolts.slice(0, step) : []);
    let s = '<svg viewBox="0 0 340 340" id="tq-svg" role="img" aria-label="Flange with ' + n + ' bolts, numbered clockwise from the top">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + outer + '" fill="#e9eef4" stroke="#9aa7b6" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="' + bore + '" fill="#fff" stroke="#9aa7b6" stroke-width="2"/>';
    s += '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#5d6b7a">' + n + ' bolts</text><text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" font-size="11" fill="#5d6b7a">' + esc(pass.name) + '</text>';
    for (let i = 1; i <= n; i++) {
      const p = L.boltPos(i, n, rb, cx, cy);
      const cls = 'bolt' + (i === cur ? ' cur' : done.has(i) ? ' done' : inPass.has(i) ? ' inpass' : (pass.bolts ? ' dim' : '')) + (outside ? ' out' : '');
      s += '<g class="' + cls + '" data-b="' + i + '"><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (i === cur ? rBolt + 2 : rBolt) + '"/>';
      if (!outside) s += '<text x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" font-size="' + (big ? 13 : 11) + '">' + i + '</text>';
      else { const q = L.boltPos(i, n, dense ? rb + (i % 2 ? 36 : 21) : rb + 28, cx, cy); if (dense) { const e = L.boltPos(i, n, rb + (i % 2 ? 29 : 14), cx, cy); s += '<line class="lead" x1="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" x2="' + e.x.toFixed(1) + '" y2="' + e.y.toFixed(1) + '"/>'; } s += '<text x="' + q.x.toFixed(1) + '" y="' + q.y.toFixed(1) + '" font-size="' + (n > 40 ? 9 : 10) + '">' + i + '</text>'; }
      s += '</g>';
    }
    return s + '</svg>';
  }
  function orderHtml(pass, step) {
    if (!pass.bolts) return '<p class="note">No bolt order: all bolts together.</p>';
    let idx = 0; const mk = (b) => { const k = idx++; return '<span class="n' + (k === step ? ' cur' : k < step ? ' done' : '') + '">' + b + '</span>'; };
    if (pass.circ) {
      const all = pass.bolts.map(mk).join('<span class="ar">–</span>');
      return '<div>' + all + '</div><p class="note">Go round once, clockwise, and repeat until no nut turns.</p>';
    }
    const rows = pass.rows || null;
    if (rows) return rows.map((g) => '<div><span class="grp">' + g.map(mk).join('<span class="ar">–</span>') + '</span></div>').join('');
    return pass.bolts.map(mk).join('<span class="ar"> → </span>');
  }
  function stepBoxHtml(pass) {
    const s = S.sS; const len = pass.bolts ? pass.bolts.length : 0;
    const tq = passTorqueText(pass);
    if (s < 0 || !pass.bolts) {
      let h = '<div class="big">' + esc(pass.name) + (pass.pct ? ' · ' + pctText(pass.pct) : '') + '</div>';
      if (pass.id === 'install') {
        const sn = L.snugRange(S.sTnm);
        h += '<div class="sm">Snug: ' + R(sn, 'N·m') + ' N·m (' + R(sn, 'ft·lb') + ' ft·lb)</div>';
      } else if (tq) h += '<div class="sm">' + esc(tq) + ' per bolt</div>';
      h += '<div class="sm">' + esc(pass.note) + '</div>';
      if (pass.bolts) h += '<div class="sm"><b>' + len + (pass.circ ? ' bolts in a circle' : ' bolt' + (len === 1 ? '' : 's') + ' in this pass') + '.</b> Press Next to start.</div>';
      return h;
    }
    const b = pass.bolts[s]; const last = s === len - 1;
    let h = '<div class="big" id="tq-curBolt">Bolt ' + b + '</div><div class="sm">Step ' + (s + 1) + ' of ' + len + ' · ' + esc(pass.name) + ' · ' + pctText(pass.pct) + (tq ? ' · ' + esc(tq) : '') + '</div>';
    if (last) h += '<div class="sm"><b>Last bolt of this pass.</b> ' + (pass.circ ? 'Repeat the lap until no nut turns.' : S.sP < cachePasses.length - 1 ? 'Next: ' + esc(cachePasses[S.sP + 1].name) + '.' : 'Pass complete.') + '</div>';
    return h;
  }
  function renderSeq() {
    fixSeqState();
    const m = L.METHODS.find((x) => x.id === S.sMethod);
    fillSelect($('tq-sMethod'), L.METHODS.filter((x) => L.methodOk(x.id, S.sN)).map((x) => [x.id, x.label]), S.sMethod);
    fillSelect($('tq-sN'), UI_SIZES.map((n) => [n, n + ' bolts']), S.sN);
    $('tq-sTLbl').textContent = 'Target torque (' + S.unit + ')';
    if (document.activeElement !== $('tq-sT')) $('tq-sT').value = S.sTnm > 0 ? T(S.sTnm) : '';
    $('tq-sTHint').textContent = 'Fills in the pass torques.';
    $('tq-sMethodNote').textContent = S.sMethod === 'legacy' ? 'PCC-1’s standard pattern. Bolts numbered clockwise; tighten in the order shown, then go round.' : S.sMethod === 'alt1' ? 'Same order as Legacy but the torque rises faster, so fewer passes. PCC-1 says use only within its stated limits.' : 'Four bolts 90° apart are taken to full torque first, then circular passes. PCC-1 says it has been applied with harder gaskets in refining; it does not recommend it for soft gaskets.';
    const pass = cachePasses[S.sP];
    $('tq-sSvg').innerHTML = diagramSvg(S.sN, pass, S.sS);
    $('tq-sBox').innerHTML = stepBoxHtml(pass);
    $('tq-sPasses').innerHTML = cachePasses.map((p, i) => '<button type="button" data-p="' + i + '"' + (i === S.sP ? ' class="on"' : '') + '>' + esc(p.name) + '</button>').join('');
    const tq = passTorqueText(pass);
    $('tq-sPassInfo').innerHTML = '<p class="note"><b>' + esc(pass.name) + '</b>' + (pass.pct ? ' · ' + pctText(pass.pct) + ' of target torque' : '') + (tq ? ' = ' + esc(tq) : '') + '. ' + esc(pass.note) + '</p>';
    $('tq-sOrder').innerHTML = orderHtml(pass, S.sS);
    let h = '<table class="rt" id="tq-sPassTable"><thead><tr><th class="l">Pass</th><th>Torque</th><th>Bolts</th></tr></thead><tbody>';
    cachePasses.forEach((p, i) => {
      h += '<tr' + (i === S.sP ? ' class="hit"' : '') + '><td class="l ttl" data-l="Pass">' + esc(p.name) + (p.optional ? ' (optional)' : '') + '</td><td data-l="Torque">' + (p.pct ? pctText(p.pct) + (S.sTnm > 0 ? ' = ' + esc(passTorqueText(p)) : '') : (i === 0 ? 'snug ' + R(L.snugRange(S.sTnm), 'N·m') + ' N·m' : '—')) + '</td><td data-l="Bolts">' + (p.bolts ? (p.circ ? 'all, circular' : p.bolts.length + (p.bolts.length === 1 ? ' bolt' : ' bolts')) : 'all') + '</td></tr>';
    });
    $('tq-sTable').innerHTML = h + '</tbody></table>';
    $('tq-sBack').disabled = S.sP === 0 && S.sS < 0;
    $('tq-sNext').disabled = S.sP === cachePasses.length - 1 && (!pass.bolts || S.sS >= pass.bolts.length - 1);
    save();
  }
  function seqNext() {
    fixSeqState(); const p = cachePasses[S.sP]; const len = p.bolts ? p.bolts.length : 0;
    if (p.bolts && S.sS < len - 1) S.sS++;
    else if (S.sP < cachePasses.length - 1) { S.sP++; S.sS = -1; }
    renderSeq();
  }
  function seqBack() {
    fixSeqState();
    if (S.sS >= 0) S.sS--;
    else if (S.sP > 0) { S.sP--; const p = cachePasses[S.sP]; S.sS = p.bolts ? p.bolts.length - 1 : -1; }
    renderSeq();
  }
  function renderSeqNotes() {
    $('tq-gap').innerHTML = [
      'Measure the gap between the flange faces at eight or more equally spaced places round the circumference, with a gauge that lets you compare the readings (PCC-1 §11.3).',
      'Do it after the snug pass and after each round. Once the flanges are parallel you do not need to keep measuring.',
      'Loosen the bolts near the smallest gaps until the gap is even to within 0.25 mm. If you have to, tighten at the largest gaps.',
      'If the torque difference needed to keep the gap even is more than 50 %, take the joint apart and find the cause (PCC-1 §11.3).',
      'Good alignment: parallel to within about 0.8 mm at the sealing-surface OD, using no more than 10 % of the maximum bolt load; centre-line offset no more than 1.5 mm (PCC-1 Appendix E).',
    ].map((x) => '<li>' + esc(x) + '</li>').join('') + '<li class="cite">Source: ' + srcLink('pcc1') + '</li>';
    $('tq-lube').innerHTML = [
      'Lubrication lowers friction, so less torque gives the same bolt load, and it makes the load more even from bolt to bolt (PCC-1 §7). Torque tables assume the friction in their footnotes: a different lubricant changes the real bolt load.',
      'Nuts must run freely by hand past the place where they will stop before you lubricate. If they do not, find out why.',
      'Lubricate the nut faces and the threads on both ends of the bolts, after the bolts are in the holes. Never get lubricant on the gasket or the gasket-contact faces.',
      'Reused bolts, or patchy lubricant, change the friction (“nut factor”), so adjust the torque.',
      'Use a lubricant compatible with the bolt, nut and washer materials. For potable water, G-S-S names WRAS-approved Interflon HT1200 as the lubricant its µ 0.12 figures assume.',
    ].map((x) => '<li>' + esc(x) + '</li>').join('') + '<li class="cite">Source: ' + srcLink('pcc1') + '; ' + srcLink('gss') + '</li>';
    $('tq-mk').innerHTML = [
      'Gore (PTFE): finger-tight, then a star pattern in three steps of 30 %, 60 % and 100 %, then a circular check of every bolt, re-torquing where needed.',
      'Klinger (KLINGERSIL C-4400): finger-tight, at least three complete diagonal sequences at 30 %, 60 % and 100 %, then one final clockwise pass. Klinger gives no torque table for this material (“contact Klinger”).',
      'Coestan (spiral wound): about 50 % of final torque in the star sequence, then repeat at 75 % and 100 %.',
      'PCC-1’s own Legacy rounds are 20–30 %, 50–70 % and 100 %, then circular passes. Follow your gasket maker if it differs.',
    ].map((x) => '<li>' + esc(x) + '</li>').join('') + '<li class="cite">Source: ' + srcLink('gore') + '; ' + srcLink('klingersil') + '; ' + srcLink('coestan') + '; ' + srcLink('pcc1') + '</li>';
    $('tq-why').innerHTML = [
      'The cross pattern and several rounds counter elastic interaction: tightening one bolt relaxes its neighbours (PCC-1 §11.1).',
      'Legacy is PCC-1’s standard best practice for all gasket styles and flange types. The alternatives were developed in refining and are “limited applications”: PCC-1 warns of local over-compression, flange distortion and non-parallel flanges, and says to check their limits first.',
      'For 36 bolts and more, PCC-1 groups consecutive bolts (three or four together) and tightens each group as one. The order here lists them in that order.',
      'Alternative 2 (quadrant), 4 and 5 (several tools at once) are not shown: they need a tool layout or a worked example for a single size only.',
      'Soft gaskets need at least two pattern passes and hard gaskets at least one when using Alternative 1 (PCC-1 App. F).',
    ].map((x) => '<li>' + esc(x) + '</li>').join('') + '<li class="cite">Source: ' + srcLink('pcc1') + '</li>';
  }
  function initSeq() {
    $('tq-sMethod').addEventListener('change', () => { S.sMethod = $('tq-sMethod').value; S.sP = 0; S.sS = -1; renderSeq(); });
    $('tq-sN').addEventListener('change', () => { S.sN = +$('tq-sN').value; S.sP = 0; S.sS = -1; renderSeq(); });
    $('tq-sT').addEventListener('input', () => { const v = L.parseNum($('tq-sT').value); S.sTnm = isFinite(v) ? L.convertTorque(v, S.unit, 'N·m') : 0; renderSeq(); });
    $('tq-sNext').addEventListener('click', seqNext);
    $('tq-sBack').addEventListener('click', seqBack);
    $('tq-sReset').addEventListener('click', () => { S.sP = 0; S.sS = -1; renderSeq(); });
    $('tq-sSvg').addEventListener('click', seqNext);
    $('tq-sPasses').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-p]'); if (b) { S.sP = +b.dataset.p; S.sS = -1; renderSeq(); } });
    renderSeqNotes();
  }

  /* ================= CONVERT ================= */
  function renderConv() {
    const v = L.parseNum($('tq-cVal').value); const out = $('tq-cOut');
    if (!isFinite(v)) { out.innerHTML = '<li><span>Enter a number</span><span>—</span></li>'; return; }
    out.innerHTML = L.UNIT_ORDER.map((u) => '<li><span>' + esc(u) + '</span><span>' + String(+(u === S.cFrom ? v : L.convertTorque(v, S.cFrom, u)).toPrecision(6)) + '</span></li>').join('');
  }
  function initConv() {
    fillSelect($('tq-cFrom'), L.UNIT_ORDER.map((u) => [u, u]), S.cFrom); $('tq-cVal').value = S.cVal;
    $('tq-cVal').addEventListener('input', () => { S.cVal = $('tq-cVal').value; renderConv(); save(); });
    $('tq-cFrom').addEventListener('change', () => { S.cFrom = $('tq-cFrom').value; renderConv(); save(); });
    renderConv();
  }

  /* ================= SOURCES ================= */
  const USES = { pcc1: 'Sequences, pass percentages, gap checks, lubrication, nut factor (K ≈ µ + 0.04)', klinger: 'Klinger flange torque windows and EN 1092-1 bolt counts and sizes', gss: 'G-S-S steel/EPDM maximum target torque', canplast: 'Same table, plus the formula note above DN500',
    roykon: '4 pipes RSG-TW-V torque', gore: 'Gore PTFE gasket torque', ftd: 'Ductile iron torque to seal at 10–40 bar; PE stub flanges', wj157: 'Ductile iron torque, DN50, bolt sizes, spanner sizes, bolt grade',
    iso898: 'Proof loads and stress areas for the Bolts tab', iso3506: 'Stainless Rp0.2: 450 MPa (A2-70/A4-70), 600 MPa (A4-80)', iso4032: 'Nut across-flats sizes', din934: 'Old DIN nut sizes that differ (M10, M12, M14, M22)', klingersil: 'Pass percentages only', coestan: 'Pass percentages only' };
  function renderSources() {
    $('tq-srcList').innerHTML = Object.keys(D.sources).map((id) => '<li><a href="' + esc(D.sources[id].u) + '" target="_blank" rel="noopener">' + esc(D.sources[id].t) + '</a><br><span class="note">Used for: ' + esc(USES[id] || '') + '</span></li>').join('');
    $('tq-gaps').innerHTML = [
      '⚠ Compressed fibre (for example KLINGERSIL C-4400) and spiral wound gaskets on EN 1092 flanges: no torque table was found in the documents read for this app. Klinger says to ask them; Flexitallic’s public chart is ASME class only. Passes are given (Sequence tab), torque is not.',
      '⚠ BS 10 Table D/E (legacy) flanges: no torque or drilling table found, so none is shown. Check the flange drilling on site.',
      '⚠ Ductile iron tables (FT Ductile, William Johnston) cover PN16 and PN25 only. No PN10 value is given, and from DN250 up a PN10 flange has smaller bolts.',
      '⚠ Klinger PN6 DN300 and DN350 print 12 × M16, but the torque matches M20 bolts and William Johnston lists 12 × M20: M20 is shown with a ⚠. PN10 DN65: Klinger says 8 × M16, William Johnston 4 × M16 (⚠ on every result for that size). Three Klinger rows have a printed torque window that does not match their yield percentages (8.8 PN6 DN32, 8.8 PN10 DN200, A2 PN10 DN20): printed as given, flagged.',
      '⚠ Klinger lists A2 stainless only (A2-70 to M30, A2-50 above). A4-70 shares A2-70’s ISO 3506-1 strength, but Klinger does not list it.',
      '⚠ G-S-S torque above DN500 is formula-derived per Canplast’s note, and the DN600 values do not follow the formula.',
      '⚠ Klinger rows whose printed gasket load is above the 40 MPa EPDM/NBR limit are flagged on the result.',
      '⚠ Roykon (4 pipes) DN15 PN10 (30 Nm) is higher than DN15 PN16 (20 Nm) as printed. 4 pipes values above DN1000 are left out.',
      '⚠ The G-S-S table does not state the bolt grade. Roykon and Gore say 5.6 or better; William Johnston’s bolt sets are grade 4.6.',
      '⚠ Gore’s PTFE sheet says industrial use only (not food/drug). Check suitability for drinking water. Gore’s printed ft·lb values are coarsely rounded; this app converts the Nm value.',
      '⚠ Spanner sizes for M39 and larger are not sourced and are left blank. M10, M12, M14 and M22 differ between old DIN 934 nuts and ISO 4032 nuts: both are shown.',
      '⚠ Bolts tab: a calculation, not a table. Hot-dip galvanised bolts need a supplier’s K; no K for zinc is sourced. Stainless stops at M30.',
      '⚠ The 75 % starting preload on the Bolts tab is a common working figure, not a number any fetched standard gives. It is your choice; see the ranges below.',
      'Not covered: ASME/ANSI class flanges, flange or gasket calculations to EN 1591-1, tensioner or hydraulic tools, PCC-1 Alternatives 2, 4 and 5, and sequences above 68 bolts (PCC-1 Table 3 stops at 68).',
    ].map((x) => '<li>' + esc(x) + '</li>').join('');
    $('tq-ranges').innerHTML = [
      'Klinger (EPDM/NBR gaskets): bolt yield 30 % minimum, 80 % maximum.',
      'Gore: about 70 % of bolt yield is targeted.',
      'ASME PCC-1: for flanges designed to ASME VIII App. 2, target bolt prestress is often 40–70 % of the specified minimum yield of the bolt.',
      'ASME PCC-1 Appendix K: K is about µ + 0.04; µ 0.16 and 0.12 correspond to K 0.20 and 0.16, and typical K for SA-193 bolts at ambient is 0.16–0.23.',
    ].map((x) => '<li>' + esc(x) + '</li>').join('');
  }

  /* ================= global ================= */
  function setMode(m) {
    S.mode = m;
    document.querySelectorAll('#tq-modes button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.dataset.panel !== m; });
    document.querySelector('.unitbar').hidden = m === 'conv' || m === 'src';
    save();
    if (m === 'seq') renderSeq();
  }
  function renderAll() { renderFlange(); renderBolts(); renderSeq(); renderConv(); }
  function setUnit(u) {
    S.unit = u;
    document.querySelectorAll('#tq-units button').forEach((b) => b.classList.toggle('on', b.dataset.unit === u));
    renderAll();
  }
  function init() {
    if (!['flange', 'bolt', 'seq', 'conv', 'src'].includes(S.mode)) S.mode = 'flange';
    if (!['N·m', 'ft·lb'].includes(S.unit)) S.unit = 'N·m';
    $('tq-modes').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
    $('tq-units').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-unit]'); if (b) setUnit(b.dataset.unit); });
    initFlange(); initBolts(); initSeq(); initConv(); renderSources();
    document.querySelectorAll('#tq-units button').forEach((b) => b.classList.toggle('on', b.dataset.unit === S.unit));
    renderAll(); setMode(S.mode);
  }
  window.TQUI = { S, init, setMode, setUnit, renderAll, renderSeq, seqNext, seqBack };
  init();
})();
