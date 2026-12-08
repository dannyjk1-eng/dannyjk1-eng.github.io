/* weld-ui.js — screens for the Welding & Fabrication app. Global WeldUI.
 * Reads WELD_DATA (weld-data.js) and WeldLogic (weld-logic.js). No network use.
 * Storage: localStorage weldRef.state (last choices), weldRef.machines (user welders).
 */
(function () {
  'use strict';
  const D = window.WELD_DATA, L = window.WeldLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY_STATE = 'weldRef.state', KEY_MACH = 'weldRef.machines';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  /* ---------- formatting ---------- */
  function num(x, dp) {
    if (!isFinite(x)) return '—';
    if (dp != null) return (+x.toFixed(dp)).toString();
    const a = Math.abs(x);
    const p = a >= 1000 ? 7 : 5;
    return (+x.toPrecision(p)).toString();
  }
  const rng = (r, dp) => !r ? '—' : (r[0] === r[1] ? num(r[0], dp) : num(r[0], dp) + '–' + num(r[1], dp));
  function srcShort(id) {
    const s = D.sources[id]; if (!s) return esc(id);
    let t = s.t.split(/ — | – |, (?=pp?\.|p\.|table|page)/i)[0].replace(/^TWI Job Knowledge: /, 'TWI: ');
    if (t.length > 70) t = t.slice(0, 67).replace(/\s+\S*$/, '') + '…';
    return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(t) + '</a>';
  }
  function cite(ids) {
    ids = [].concat(ids || []).filter((v, i, a) => v && a.indexOf(v) === i);
    if (!ids.length) return '';
    return '<div class="cite">Source: ' + ids.map(srcShort).join('; ') + '</div>';
  }
  const flagHtml = (txt) => '<div class="flag">' + esc(txt) + '</div>';
  const procName = (id) => (D.processes.find((p) => p.id === id) || {}).name || id;
  const matName = (id) => (D.materials.find((p) => p.id === id) || {}).name || id;
  const posName = (id) => (D.positions.find((p) => p.id === id) || {}).name || id;
  const POSROW = { all: 'All positions', hv: 'Flat, horizontal, vertical', h: 'Flat and horizontal only' };

  /* ---------- state ---------- */
  const S = Object.assign({ mode: 'set', proc: 'mig', mat: 'steel', t: '3', tu: 'mm', joint: 'any', pos: 'flat', mach: '', units: 'metric',
    gProc: 'mig', gMat: 'steel', cGas: '0', cSize: '', cLit: '', cFlow: '15', cFu: 'l/min', cvKind: 'flow', cvVal: '15', cvFrom: 'l/min', guide: 'decoder', dec: 'E6013' }, store.get(KEY_STATE, {}));
  const save = () => store.set(KEY_STATE, S);
  let userMachines = (store.get(KEY_MACH, []) || []).map(L.validateMachine).filter(Boolean);
  const allMachines = () => D.MACHINES.concat(userMachines);
  const saveMachines = () => store.set(KEY_MACH, userMachines);

  function fillSelect(el, opts, val) {
    el.innerHTML = opts.map((o) => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join('');
    if (val != null && opts.some((o) => String(o[0]) === String(val))) el.value = val;
  }

  /* ---------- units for results ---------- */
  const imp = () => S.units === 'imperial';
  const U = {
    t: (r) => imp() ? rng(r.map((x) => x / L.IN_MM), 3) + ' in' : rng(r) + ' mm',
    wfs: (r) => imp() ? rng(r.map((x) => L.convert('wfs', x, 'm/min', 'in/min')), 0) + ' in/min' : rng(r) + ' m/min',
    flow: (r) => imp() ? rng(r.map((x) => L.convert('flow', x, 'l/min', 'CFH')), 1) + ' CFH' : rng(r) + ' l/min',
    travel: (r) => imp() ? rng(r.map((x) => x / L.IN_MM), 1) + ' in/min' : rng(r) + ' mm/min',
    dia: (r) => imp() ? rng(r) + ' mm (' + rng(r.map((x) => x / L.IN_MM), 3) + ' in)' : rng(r) + ' mm',
  };

  /* ---------- thickness input ---------- */
  function thicknessMm() {
    const raw = String(S.t || '').trim().replace(',', '.');
    if (S.tu === 'mm') { const v = parseFloat(raw); return /^\d*\.?\d+$/.test(raw) ? v : NaN; }
    if (S.tu === 'in') { const v = L.parseFraction(raw); return v * L.IN_MM; }
    return L.swgToMm(raw);
  }

  /* ================= SETTINGS ================= */
  function initSettings() {
    fillSelect($('wf-proc'), D.processes.map((p) => [p.id, p.id === 'tig' ? 'TIG (DC or AC)' : p.name]), S.proc);
    fillSelect($('wf-mat'), D.materials.map((m) => [m.id, m.name]), S.mat);
    fillSelect($('wf-pos'), D.positions.map((p) => [p.id, p.name]), S.pos);
    $('wf-t').value = S.t; $('wf-tu').value = S.tu; $('wf-joint').value = S.joint; $('wf-units').value = S.units;
    fillMachineSelect();
    ['wf-proc', 'wf-mat', 'wf-tu', 'wf-joint', 'wf-pos', 'wf-mach', 'wf-units'].forEach((id) => $(id).addEventListener('change', readSettings));
    $('wf-t').addEventListener('input', readSettings);
  }
  function fillMachineSelect() {
    fillSelect($('wf-mach'), [['', 'Generic — any welder']].concat(allMachines().map((m) => [m.id, m.name + (m.preset ? ' (preset)' : '')])), S.mach);
    if (!allMachines().some((m) => m.id === S.mach)) { S.mach = ''; $('wf-mach').value = ''; }
  }
  function readSettings() {
    S.proc = $('wf-proc').value; S.mat = $('wf-mat').value; S.t = $('wf-t').value; S.tu = $('wf-tu').value;
    S.joint = $('wf-joint').value; S.pos = $('wf-pos').value; S.mach = $('wf-mach').value; S.units = $('wf-units').value;
    save(); renderSettings();
  }

  function sumBox(k, v, small) { return '<div class="sum"><div class="k">' + esc(k) + '</div><div class="v">' + v + (small ? ' <small>' + esc(small) + '</small>' : '') + '</div></div>'; }
  function shadeText(amps) {
    if (!amps) return null;
    const key = L.shadeKey(S.proc, S.mat);
    const a = L.shadeFor(key, amps[0]), b = L.shadeFor(key, amps[1]);
    if (a == null && b == null) return null;
    return a === b || b == null ? String(a) : a + '–' + b;
  }

  function renderSettings() {
    const t = thicknessMm();
    const tn = $('wf-tNote');
    const out = $('wf-res'), ref = $('wf-ref');
    $('wf-resTitle').textContent = 'Starting point';
    if (!(t > 0) || t > 100) {
      tn.textContent = S.tu === 'swg' ? 'Enter a gauge number from 7/0 to 30, e.g. 16.' : S.tu === 'in' ? 'Enter inches as a decimal or fraction, e.g. 0.125 or 3/16.' : 'Enter the thickness in millimetres, e.g. 3.';
      out.innerHTML = '<p class="empty">Enter a thickness to see settings.</p>'; ref.innerHTML = ''; return;
    }
    const sw = L.nearestSwg(t); const fr = L.toFraction(t / L.IN_MM, 64);
    tn.textContent = '= ' + num(t, 2) + ' mm = ' + num(t / L.IN_MM, 3) + ' in (≈ ' + fr.text + '). Nearest SWG: ' + sw.gauge + ' (' + num(sw.mm, 2) + ' mm).';
    const q = { process: S.proc, material: S.mat, t, pos: S.pos, joint: S.joint };
    const res = L.lookup(q);
    $('wf-resTitle').textContent = 'Starting point · ' + num(t, 2) + ' mm';
    let h = '<p class="note"><span class="pill">' + esc(procName(S.proc).split(' (')[0]) + '</span><span class="pill">' + esc(matName(S.mat)) + '</span><span class="pill">' + esc(posName(S.pos)) + '</span>' + (S.joint !== 'any' ? '<span class="pill">' + esc(S.joint === 'butt' ? 'Butt' : 'Fillet') + '</span>' : '') + '</p>';
    if (res.hazards && res.hazards.length) {
      h += '<div class="hazard"><b>⚠ Galvanised: zinc fume hazard</b><ul>' + res.hazards.map((x) => '<li>' + esc(x.x) + ' ' + cite(x.s) + '</li>').join('') + '</ul></div>';
    }
    if (res.empty) {
      h += flagHtml(res.empty);
      if (S.mat === 'galv') h += galvTechnique();
      out.innerHTML = h + machineChecks(null, res); ref.innerHTML = renderRefTable(res); return;
    }
    if (S.proc === 'mig') h += renderMig(res);
    else if (S.proc === 'tig') h += renderTig(res);
    else h += renderMma(res);
    h += machineChecks(res.span, res);
    res.notes.forEach((n) => { h += n.flag ? '<div class="flag">' + esc(n.x) + cite(n.s) + '</div>' : '<p class="note">' + esc(n.x) + '</p>' + cite(n.s); });
    if (S.mat === 'galv') h += galvTechnique();
    h += jointPrep();
    h += '<div class="btns"><button type="button" class="btn ghost" data-go="gas">Which gas?</button><button type="button" class="btn ghost" data-go="defects">Fix a defect</button></div>';
    out.innerHTML = h;
    ref.innerHTML = renderRefTable(res);
  }

  function nearestLabel(pick) {
    if (pick.exact.length) return 'Published row' + (pick.exact.length > 1 ? 's' : '') + ' for this thickness (' + pick.exact.length + '). Ranges are starting points; set up on scrap first.';
    const b = pick.below[0], a = pick.above[0];
    return '⚠ No published row at this thickness. Showing the nearest rows either side' + (b ? ' (' + rng(b.t) + ' mm' : ' (') + (b && a ? ' and ' : '') + (a ? rng(a.t) + ' mm' : '') + '); nothing is interpolated.';
  }

  function renderMig(res) {
    const p = res.rows; const use = p.exact.length ? p.exact : p.below.concat(p.above);
    const sp = res.span;
    const flows = use.map((r) => r.flow).filter(Boolean);
    const fl = flows.length ? [Math.min.apply(null, flows), Math.max.apply(null, flows)] : null;
    let h = '<div class="' + (p.exact.length ? 'note' : 'flag') + '">' + esc(nearestLabel(p)) + '</div>';
    const sh = shadeText(sp.amps);
    h += '<div class="sumgrid">' + sumBox('Current', rng(sp.amps) + ' A') + sumBox('Voltage', rng(sp.volts) + ' V') + sumBox('Wire feed', U.wfs(sp.wfs)) + sumBox('Wire size', U.dia(sp.wire)) +
      (fl ? sumBox('Gas flow', U.flow(fl)) : '') + (sh ? sumBox('Filter shade', sh, 'HSE') : '') + '</div>';
    h += '<h3>Published rows</h3>';
    use.forEach((r) => {
      h += '<div class="rowcard"><div class="t">' + esc(r.gas) + '</div><div class="s">' + (r.tr ? '<span class="pill">' + esc(r.tr === 'dip' ? 'Dip (short-arc)' : r.tr === 'spray' ? 'Spray' : r.tr) + '</span>' : '') + '<span class="pill">' + esc(POSROW[r.pos] || 'Position not stated') + '</span></div>' +
        '<table class="spec"><tr><th>Thickness</th><td>' + U.t(r.t) + '</td></tr><tr><th>Wire</th><td>' + U.dia(r.w) + '</td></tr><tr><th>Current</th><td>' + rng(r.a) + ' A</td></tr><tr><th>Voltage</th><td>' + rng(r.v) + ' V</td></tr><tr><th>Wire feed</th><td>' + U.wfs(r.wfs) + '</td></tr>' +
        (r.flow ? '<tr><th>Gas flow</th><td>' + U.flow([r.flow, r.flow]) + '</td></tr>' : '') + (r.travel ? '<tr><th>Travel</th><td>' + U.travel(r.travel) + '</td></tr>' : '') + '</table>' + cite(r.src) + '</div>';
    });
    if (S.mat === 'alu') h += '<p class="note">Aluminium: ' + esc('see the Gas tab for argon vs argon/helium; wire alloys 4043 and 5356 are in Guides → Decoder.') + '</p>';
    return h;
  }

  function renderTig(res) {
    const tab = res.tig, p = res.rows; const use = p.exact.length ? p.exact : p.below.concat(p.above);
    const tung = [...new Set(use.map((r) => r.tung))], fill = [...new Set(use.map((r) => r.fill))];
    const fl = use.length ? [Math.min.apply(null, use.map((r) => r.flow[0])), Math.max.apply(null, use.map((r) => r.flow[1]))] : null;
    let h = '<div class="' + (p.exact.length ? 'note' : 'flag') + '">' + esc(nearestLabel(p)) + '</div>';
    const sh = shadeText(res.span.amps);
    h += '<div class="sumgrid">' + sumBox('Current', rng(res.span.amps) + ' A', tab.current.replace(/ \(.*\)/, '')) + sumBox('Tungsten', tung.join(' / ') + ' mm') + sumBox('Filler rod', fill.join(' / ') + ' mm') +
      (fl ? sumBox('Gas flow', U.flow(fl)) : '') + (sh ? sumBox('Filter shade', sh, 'HSE') : '') + sumBox('Gas', esc(tab.gas.split(' (')[0])) + '</div>';
    h += '<table class="spec"><tr><th>Current type</th><td>' + esc(tab.current) + '</td></tr><tr><th>Shielding gas</th><td>' + esc(tab.gas) + '</td></tr><tr><th>Filler</th><td>' + esc(tab.filler) + '</td></tr></table>';
    h += (/⚠|looks wrong/.test(tab.note) ? flagHtml(tab.note) : '<p class="note">' + esc(tab.note) + '</p>') + cite(tab.src);
    h += '<h3>Published rows</h3>';
    use.forEach((r) => {
      h += '<div class="rowcard"><div class="t">' + esc((r.joint ? (r.joint === 'butt' ? 'Butt' : 'Fillet') : 'General') + (r.prep ? ' · ' + r.prep : '')) + '</div>' +
        '<table class="spec"><tr><th>Thickness</th><td>' + U.t(r.t) + '</td></tr><tr><th>Current</th><td>' + rng(r.a) + ' A</td></tr><tr><th>Tungsten</th><td>' + esc(r.tung) + ' mm</td></tr><tr><th>Filler rod</th><td>' + esc(r.fill) + ' mm</td></tr>' +
        '<tr><th>Gas flow</th><td>' + U.flow(r.flow) + '</td></tr>' +
        (r.speedCm ? '<tr><th>Travel</th><td>' + (imp() ? num(r.speedCm * 10 / L.IN_MM, 1) + ' in/min' : r.speedCm + ' cm/min') + '</td></tr>' : '') +
        (r.speedPrinted ? '<tr><th>Travel</th><td>⚠ ' + r.speedPrinted + ' (printed as “mm/min”)</td></tr>' : '') + '</table>' + cite(tab.src) + '</div>';
    });
    h += '<p class="note">Tungsten type, colour and grinding: Guides → Tungsten.</p>';
    return h;
  }

  function renderMma(res) {
    const m = res.mma; let h = '';
    if (!m.size) return flagHtml('No BOC electrode-size row for this thickness.');
    const first = m.electrodes.find((x) => x.rows.length);
    const sh = shadeText(res.span.amps);
    h += '<div class="sumgrid">' + sumBox('Electrode', num(m.sizes[0]) + ' mm', m.size.printed ? 'printed ' + m.size.printed : '') +
      (first ? sumBox('Current', rng(first.rows[0].adj || first.rows[0].flat) + ' A', first.e.aws.split(' ')[0]) : '') +
      sumBox('Travel', U.travel(D.MMA.travel.mmMin)) + (sh ? sumBox('Filter shade', sh, 'HSE') : '') + '</div>';
    h += '<p class="note">' + (m.size.basis === 'fillet' ? esc('Over 8 mm BOC’s size table stops; its fillet table uses 4.0 mm electrodes for thicker plate, with multi-run welds above an 8 mm leg.') : esc('Electrode size from BOC’s plate-thickness guide' + (m.size.printed ? ' (printed ' + m.size.printed + ' mm).' : '.'))) + '</p>' + cite(m.size.src);
    if ((S.pos === 'vert' || S.pos === 'over')) h += '<p class="note">' + esc(D.MMA.bigElectrode.note) + '</p>' + cite(D.MMA.bigElectrode.src);
    h += '<h3>Current by electrode (maker data)</h3>';
    m.electrodes.forEach((x) => {
      if (!x.rows.length) return;
      const e = x.e; const adj = x.rows.some((r) => r.adj);
      h += '<div class="rowcard"><div class="t">' + esc(e.aws + ' · ' + e.product) + '</div><div class="s">' + esc(e.en) + '</div><div class="s">Current: ' + esc(e.current) + '</div>' +
        '<div class="scroll"><table class="data"><tr><th>Ø mm</th><th>Flat A</th>' + (adj ? '<th>' + esc(posName(S.pos)) + ' A</th>' : '') + '<th>Arc V</th></tr>' +
        x.rows.map((r) => '<tr><td>' + num(r.d) + '</td><td>' + rng(r.flat) + '</td>' + (adj ? '<td>' + rng(r.adj) + '</td>' : '') + '<td>' + r.v + '</td></tr>').join('') + '</table></div>' +
        '<p class="note">' + esc(e.use) + '</p>' + cite(e.src) + '</div>';
    });
    h += '<details><summary>Arc length, travel and run length</summary><p class="note">' + esc(D.MMA.arc.note) + '</p>' + cite(D.MMA.arc.src) +
      '<p class="note">' + esc(D.MMA.travel.note) + '</p>' + cite(D.MMA.travel.src) +
      '<p class="note">' + esc(D.MMA.runLength.note) + '</p><div class="scroll"><table class="data"><tr><th>Ø mm</th><th>Electrode length mm</th><th>Run length mm</th></tr>' +
      D.MMA.runLength.rows.map((r) => '<tr><td>' + num(r.d) + '</td><td>' + r.len + '</td><td>' + rng(r.run) + '</td></tr>').join('') + '</table></div>' + cite(D.MMA.runLength.src) + '</details>';
    return h;
  }

  function galvTechnique() {
    return '<h3>Welding galvanised</h3><ul class="plain">' + D.GALV.technique.map((x) => '<li>' + esc(x.x) + '</li>').join('') + '</ul>' + cite(D.GALV.technique.map((x) => x.s));
  }
  function jointPrep() {
    const J = D.JOINTS; let lists = [];
    if (S.joint !== 'fillet') lists.push(['Butt joints', J.butt]);
    if (S.joint !== 'butt') lists.push(['Fillet, corner and lap joints', J.fillet]);
    return '<details><summary>Joint preparation (BOC)</summary>' + lists.map((l) => '<h3>' + esc(l[0]) + '</h3><ul class="plain">' + l[1].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>').join('') +
      '<p class="note">⚠ BOC’s butt-gap drawings could not be read as text, so gap sizes are not given here.</p>' + cite(J.src) + '</details>';
  }

  function machineChecks(span, res) {
    const m = allMachines().find((x) => x.id === S.mach);
    if (!m) return '<p class="note">Generic settings. Pick your machine above to check them against its ranges.</p>';
    let h = '<h3>' + esc(m.name) + ' check</h3>';
    const sg = { process: S.proc, material: S.mat };
    if (span) { sg.amps = span.amps; sg.volts = span.volts; sg.wfs = span.wfs; sg.wire = span.wire; }
    if (res && res.electrode) sg.electrode = res.electrode;
    const w = L.machineWarnings(m, sg);
    if (!w.length) h += '<p class="note">No ranges stored for this machine to check against.</p>';
    else h += '<ul class="checks">' + w.map((x) => '<li class="' + x.status + '">' + esc(x.text) + '</li>').join('') + '</ul>';
    if (m.preset) h += cite(m.src);
    return h;
  }

  function renderRefTable(res) {
    const tt = $('wf-refTitle');
    const hit = (r) => res.rows && (res.rows.exact.indexOf(r) >= 0 || res.rows.below.indexOf(r) >= 0 || res.rows.above.indexOf(r) >= 0);
    const mat = S.mat === 'galv' ? 'steel' : S.mat;
    if (S.proc === 'mig') {
      tt.textContent = 'All MIG/MAG rows · ' + matName(mat) + (S.mat === 'galv' ? ' (used for galvanised)' : '');
      const rows = D.MIG[mat];
      return '<p class="note">As published (metric). Highlighted rows match your job. Dip = short-arc transfer.</p><div class="scroll"><table class="data"><tr><th class="l">Gas</th><th>mm</th><th class="l">Transfer</th><th class="l">Position</th><th>Wire</th><th>A</th><th>V</th><th>m/min</th><th>l/min</th><th>Travel mm/min</th><th class="l">Source</th></tr>' +
        rows.map((r) => '<tr' + (hit(r) ? ' class="hit"' : '') + '><td class="l">' + esc(r.gas) + '</td><td>' + rng(r.t) + '</td><td class="l">' + esc(r.tr || '—') + '</td><td class="l">' + esc(r.pos === 'all' ? 'all' : r.pos === 'hv' ? 'not overhead' : 'flat/horiz') + '</td><td>' + rng(r.w) + '</td><td>' + rng(r.a) + '</td><td>' + rng(r.v) + '</td><td>' + rng(r.wfs) + '</td><td>' + (r.flow || '—') + '</td><td>' + (r.travel ? rng(r.travel) : '—') + '</td><td class="l">' + esc(r.src.toUpperCase()) + '</td></tr>').join('') +
        '</table></div>' + cite([...new Set(rows.map((r) => r.src))]);
    }
    if (S.proc === 'tig') {
      if (S.mat === 'galv') { tt.textContent = 'Reference table'; return '<p class="empty">No TIG table for galvanised steel.</p>'; }
      const tab = D.TIG[mat]; tt.textContent = 'BOC TIG table · ' + matName(mat);
      return '<p class="note">As published. ' + esc(tab.current) + '.</p><div class="scroll"><table class="data"><tr><th class="l">Joint</th><th>mm</th><th>A</th><th>Tungsten mm</th><th>Filler mm</th><th>l/min</th><th>Travel</th></tr>' +
        tab.rows.map((r) => '<tr' + (hit(r) ? ' class="hit"' : '') + '><td class="l">' + esc((r.joint || 'general') + (r.prep ? ' (' + r.prep + ')' : '')) + '</td><td>' + rng(r.t) + '</td><td>' + rng(r.a) + '</td><td>' + esc(r.tung) + '</td><td>' + esc(r.fill) + '</td><td>' + rng(r.flow) + '</td><td>' + (r.speedCm ? r.speedCm + ' cm/min' : r.speedPrinted ? '⚠ ' + r.speedPrinted : '—') + '</td></tr>').join('') +
        '</table></div>' + cite(tab.src);
    }
    if (S.mat === 'alu') { tt.textContent = 'Reference table'; return '<p class="empty">No MMA data for aluminium.</p>'; }
    tt.textContent = 'MMA electrode size and fillet guide (BOC)';
    const sz = D.MMA.sizeByThickness, fi = D.MMA.fillet;
    return '<div class="scroll"><table class="data"><tr><th class="l">Plate thickness mm</th><th>Electrode Ø mm</th></tr>' +
      sz.rows.map((r) => '<tr' + (res.mma && res.mma.size && res.mma.size.d === r.d && res.mma.size.basis === 'table' ? ' class="hit"' : '') + '><td class="l">' + (r.t[0] ? 'over ' + r.t[0] + ' to ' + r.t[1] : 'up to ' + r.t[1]) + '</td><td>' + (r.printed ? r.printed + ' (' + r.d + ')' : num(r.d)) + '</td></tr>').join('') + '</table></div>' + cite(sz.src) +
      '<h3>Fillet welds, downhand</h3><div class="scroll"><table class="data"><tr><th>Leg mm</th><th>Throat mm</th><th class="l">Plate mm</th><th>Electrode Ø mm</th></tr>' +
      fi.rows.map((r) => '<tr><td>' + r.leg + '</td><td>' + r.throat + '</td><td class="l">' + esc(r.plate) + '</td><td>' + num(r.d) + '</td></tr>').join('') + '</table></div><p class="note">' + esc(fi.note) + '</p>' + cite(fi.src);
  }

  /* ================= GAS ================= */
  function initGas() {
    fillSelect($('wf-gProc'), [['mig', 'MIG/MAG'], ['tig', 'TIG']], S.gProc);
    fillSelect($('wf-gMat'), D.materials.map((m) => [m.id, m.name]), S.gMat);
    fillSelect($('wf-cGas'), D.GAS.cylinders.map((c, i) => [String(i), c.gas]).concat([['custom', 'Other gas — enter litres']]), S.cGas);
    fillSelect($('wf-cFu'), Object.keys(L.UNITS.flow.u).map((k) => [k, k]), S.cFu);
    $('wf-cFlow').value = S.cFlow;
    $('wf-gProc').addEventListener('change', () => { S.gProc = $('wf-gProc').value; save(); renderGas(); });
    $('wf-gMat').addEventListener('change', () => { S.gMat = $('wf-gMat').value; save(); renderGas(); });
    $('wf-cGas').addEventListener('change', () => { S.cGas = $('wf-cGas').value; S.cSize = ''; S.cLit = ''; save(); renderCyl(true); });
    $('wf-cSize').addEventListener('change', () => { S.cSize = $('wf-cSize').value; S.cLit = ''; save(); renderCyl(true); });
    $('wf-cLit').addEventListener('input', () => { S.cLit = $('wf-cLit').value; save(); renderCyl(false); });
    $('wf-cFlow').addEventListener('input', () => { S.cFlow = $('wf-cFlow').value; save(); renderCyl(false); });
    $('wf-cFu').addEventListener('change', () => { S.cFu = $('wf-cFu').value; save(); renderCyl(false); });
  }
  function renderGas() {
    const list = D.GAS[S.gProc][S.gMat] || [];
    let h = '';
    if (S.gMat === 'galv') h += '<div class="hazard"><b>⚠ Zinc fume</b> — see the hazard notes on the Settings tab for galvanised steel. ' + cite('hserisks') + '</div>';
    if (!list.length) h += '<p class="empty">No ' + (S.gProc === 'tig' ? 'TIG' : 'MIG') + ' gas data for ' + esc(matName(S.gMat).toLowerCase()) + ' in the sources.</p>';
    list.forEach((g) => {
      h += '<div class="gascard"><div class="t">' + esc(g.gas) + (g.flag ? ' ⚠' : '') + '</div><div class="m"><span class="pill">' + esc(g.mix) + '</span>' + (g.iso ? '<span class="pill">ISO 14175 ' + esc(g.iso) + '</span>' : '') + (g.range ? '<span class="pill">' + esc(g.range) + '</span>' : '') + '</div><p>' + esc(g.why) + '</p>' + cite(g.s) + '</div>';
    });
    if (S.gProc === 'mig' && (S.gMat === 'steel' || S.gMat === 'galv')) h += '<p class="note">ISO 14175 groups: I = inert gases and mixtures; M1, M2, M3 = oxidising mixtures with oxygen and/or CO₂; C = highly oxidising (e.g. CO₂); R = reducing mixtures.</p>' + cite('iso14175');
    $('wf-gasList').innerHTML = h;
    const fl = D.GAS.flow[S.gProc];
    $('wf-flow').innerHTML = '<ul class="plain">' + fl.map((x) => '<li>' + esc(x.x) + ' ' + cite(x.s) + '</li>').join('') + '</ul>' +
      '<p class="note">Quick conversion: 10 l/min = ' + num(L.convert('flow', 10, 'l/min', 'CFH'), 3) + ' CFH; 15 l/min = ' + num(L.convert('flow', 15, 'l/min', 'CFH'), 3) + ' CFH; 20 CFH = ' + num(L.convert('flow', 20, 'CFH', 'l/min'), 3) + ' l/min. More on the Convert tab.</p>';
    renderCyl(true);
  }
  function renderCyl(resetLit) {
    const isCustom = S.cGas === 'custom'; const c = isCustom ? null : D.GAS.cylinders[+S.cGas];
    const sizeSel = $('wf-cSize');
    if (c) {
      const keys = Object.keys(c.sizes);
      if (!keys.includes(S.cSize)) S.cSize = keys[keys.length > 1 ? 1 : 0];
      fillSelect(sizeSel, keys.map((k) => [k, k + ' — ' + num(c.sizes[k]) + ' m³' + ((c.flagSizes || []).includes(k) ? ' ⚠' : '')]), S.cSize);
      sizeSel.disabled = false;
      if (resetLit || !S.cLit) { S.cLit = String(Math.round(c.sizes[S.cSize] * 1000)); }
    } else {
      fillSelect(sizeSel, [['', 'Custom']], ''); sizeSel.disabled = true;
    }
    $('wf-cLit').value = S.cLit;
    const lit = parseFloat(String(S.cLit).replace(',', '.'));
    const fv = parseFloat(String(S.cFlow).replace(',', '.'));
    const lpm = fv > 0 ? L.convert('flow', fv, S.cFu, 'l/min') : NaN;
    const min = L.cylinderMinutes(lit, lpm);
    let h = '';
    if (isFinite(min)) {
      h += '<div class="big">' + esc(L.fmtDuration(min)) + '</div><p class="note">of gas flow: ' + num(lit) + ' litres at ' + num(lpm, 2) + ' l/min. Arc-on time, from a full cylinder; purging and leaks shorten it.</p>';
    } else h += '<p class="note">Enter the contents in litres and a flow rate.</p>';
    if (c) {
      if ((c.flagSizes || []).includes(S.cSize)) h += flagHtml(c.flagNote);
      const edited = Math.round(c.sizes[S.cSize] * 1000) !== Math.round(lit);
      h += '<p class="note">' + esc(c.gas + ' ' + S.cSize + ': ' + num(c.sizes[S.cSize]) + ' m³ (' + num(c.sizes[S.cSize] * 1000) + ' litres) per BOC.') + (edited ? ' You have changed the litres.' : '') + '</p>' + cite(c.s);
    }
    h += '<p class="note">⚠ BOC sizes are listed only where a BOC chart gives the contents. Pure CO₂ is sold by weight (kg), so it is not included.</p>';
    $('wf-cOut').innerHTML = h;
  }

  /* ================= CONVERT ================= */
  function convUnits(kind) {
    const base = Object.keys(L.UNITS[kind].u).map((k) => [k, k === 'in/min' ? 'in/min (IPM)' : k === 'in' ? 'inch' : k]);
    if (kind === 'thick') base.splice(2, 0, ['frac', 'inch fraction'], ['swg', 'SWG gauge']);
    return base;
  }
  function initConv() {
    $('wf-convKinds').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-kind]'); if (!b) return;
      S.cvKind = b.dataset.kind; S.cvFrom = convUnits(S.cvKind)[0][0];
      S.cvVal = { flow: '15', thick: '3', wfs: '8', pressure: '2' }[S.cvKind];
      $('wf-cvVal').value = S.cvVal; save(); renderConv();
    });
    $('wf-cvVal').value = S.cvVal;
    $('wf-cvVal').addEventListener('input', () => { S.cvVal = $('wf-cvVal').value; save(); renderConv(true); });
    $('wf-cvFrom').addEventListener('change', () => { S.cvFrom = $('wf-cvFrom').value; save(); renderConv(true); });
  }
  function renderConv(keepSelect) {
    [...$('wf-convKinds').children].forEach((b) => b.classList.toggle('on', b.dataset.kind === S.cvKind));
    if (!keepSelect) fillSelect($('wf-cvFrom'), convUnits(S.cvKind), S.cvFrom);
    S.cvFrom = $('wf-cvFrom').value;
    const k = S.cvKind, raw = String(S.cvVal || '').trim().replace(',', '.');
    let v;
    if (S.cvFrom === 'frac') v = L.parseFraction(raw) * L.IN_MM;
    else if (S.cvFrom === 'swg') v = L.swgToMm(raw);
    else v = /^-?\d*\.?\d+(e-?\d+)?$/i.test(raw) ? L.convert(k, parseFloat(raw), S.cvFrom, L.UNITS[k].base === 'Pa' ? 'bar' : L.UNITS[k].base) : NaN;
    const out = $('wf-cvOut');
    if (!isFinite(v)) { out.innerHTML = '<li><span>' + (S.cvFrom === 'swg' ? 'Enter a gauge from 7/0 to 30' : 'Enter a number') + '</span><span></span></li>'; }
    else {
      const baseUnit = k === 'pressure' ? 'bar' : L.UNITS[k].base;
      let rows = Object.keys(L.UNITS[k].u).map((u) => [L.UNITS[k].u[u].n, num(L.convert(k, v, baseUnit, u)) + ' ' + u]);
      if (k === 'thick') {
        const fr = L.toFraction(v / L.IN_MM, 64); const sw = L.nearestSwg(v);
        rows.push(['nearest 1/64 inch', fr.text + ' (' + (fr.errorMm >= 0 ? '+' : '−') + num(Math.abs(fr.errorMm), 2) + ' mm)']);
        rows.push(['nearest SWG', sw.gauge + ' = ' + num(sw.mm, 3) + ' mm (' + num(sw.inches, 3) + ' in)']);
      }
      out.innerHTML = rows.map((r) => '<li><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></li>').join('');
    }
    $('wf-cvFactors').innerHTML = '<ul class="plain">' + {
      flow: ['1 cubic foot = 28.316846592 litres (exact, from 1 ft = 0.3048 m).', '1 l/min = ' + num(L.convert('flow', 1, 'l/min', 'CFH'), 7) + ' CFH; 1 CFH = ' + num(L.convert('flow', 1, 'CFH', 'l/min'), 7) + ' l/min.', '1 m³/h = 1000 l/h = 16.667 l/min.'],
      thick: ['1 inch = 25.4 mm (exact). 1 thou = 0.001 in = 0.0254 mm.', 'SWG (Imperial Standard Wire Gauge) values from the published gauge table.'],
      wfs: ['1 in/min = 0.0254 m/min (exact); 1 m/min = 39.37 in/min.', '1 m/min = 16.667 mm/s.'],
      pressure: ['1 bar = 100 kPa (exact).', '1 psi = 6.894757 kPa (from 1 lbf/in², exact pound and standard gravity); 1 bar = ' + num(L.convert('pressure', 1, 'bar', 'psi'), 6) + ' psi.'],
    }[k].map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' + cite(k === 'thick' ? ['nist', 'swg'] : ['nist']);
  }

  /* ================= GUIDES ================= */
  function initGuides() {
    $('wf-guideChips').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-g]'); if (!b) return;
      S.guide = b.dataset.g; save(); renderGuide();
    });
  }
  function renderGuide() {
    [...$('wf-guideChips').children].forEach((b) => b.classList.toggle('on', b.dataset.g === S.guide));
    const g = GUIDES[S.guide] || GUIDES.decoder;
    $('wf-guide').innerHTML = g.html();
    if (g.bind) g.bind();
  }
  const card = (title, body) => '<div class="card"><h2>' + esc(title) + '</h2>' + body + '</div>';
  const decodeList = (rows) => rows ? '<ul class="decode">' + rows.map((r) => '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>').join('') + '</ul>' : '';

  function decodeAny(code) {
    const c = String(code || '').trim(); if (!c) return null;
    return L.decodeAws51(c) || L.decodeEn2560(c) || L.decodeEn14341(c);
  }
  const GUIDES = {
    decoder: {
      html() {
        const item = D.DECODER.list.find((x) => x.code === S.dec) || D.DECODER.list[0];
        let h = '<div class="chips">' + D.DECODER.list.map((x) => '<button type="button" data-dec="' + esc(x.code) + '" class="' + (x === item ? 'on' : '') + '">' + esc(x.code) + '</button>').join('') + '</div>';
        h += '<div class="rowcard" style="margin-top:8px"><div class="t">' + esc(item.code) + ' · ' + esc(item.type) + '</div><table class="spec"><tr><th>EN ISO equivalent</th><td>' + esc(item.en) + '</td></tr></table><p class="note">' + esc(item.note) + '</p>' + cite(item.s) + '</div>';
        const parts = [];
        const aws = L.decodeAws51(item.code); if (aws) parts.push(['AWS A5.1 ' + item.code, aws]);
        const enTxt = item.en.split(/;|\(| \/ /)[0].trim();
        const en = L.decodeEn2560(enTxt) || L.decodeEn14341(enTxt); if (en) parts.push([enTxt, en]);
        parts.forEach((p) => { h += '<h3>' + esc(p[0]) + '</h3>' + decodeList(p[1]); });
        if (/^ER(3|4|5)/.test(item.code)) h += '<p class="note">' + esc(D.DECODER.note14341) + '</p>';
        h += cite(['twicons', 'hobartcls']);
        h += '<div class="field" style="margin-top:12px"><label for="wf-decIn">Decode another code</label><input id="wf-decIn" autocomplete="off" placeholder="e.g. E7024 or E 42 2 B 32 H5"><div class="hint">AWS A5.1 E60xx/E70xx, EN ISO 2560-A or EN ISO 14341-A codes.</div></div><div id="wf-decOut"></div>';
        h += '<details><summary>EN ISO 2560-A symbol tables (TWI)</summary>' +
          '<h3>Strength</h3><div class="scroll"><table class="data"><tr><th>Symbol</th><th>Min. yield MPa</th><th>Tensile MPa</th><th>Elong. %</th></tr>' + Object.keys(D.DECODER.yield).map((k) => { const y = D.DECODER.yield[k]; return '<tr><td>' + k + '</td><td>' + y[0] + '</td><td>' + y[1] + '</td><td>' + y[2] + '</td></tr>'; }).join('') + '</table></div>' +
          '<h3>Impact (47 J)</h3><div class="scroll"><table class="data"><tr><th>Symbol</th><th class="l">Test temperature</th></tr>' + Object.keys(D.DECODER.impact).map((k) => '<tr><td>' + k + '</td><td class="l">' + esc(D.DECODER.impact[k]) + '</td></tr>').join('') + '</table></div>' +
          '<h3>Covering</h3><div class="scroll"><table class="data"><tr><th>Symbol</th><th class="l">Type</th></tr>' + Object.keys(D.DECODER.coating).map((k) => '<tr><td>' + k + '</td><td class="l">' + esc(D.DECODER.coating[k]) + '</td></tr>').join('') + '</table></div>' +
          '<h3>Position</h3><div class="scroll"><table class="data"><tr><th>Digit</th><th class="l">Positions</th></tr>' + Object.keys(D.DECODER.position).map((k) => '<tr><td>' + k + '</td><td class="wrap">' + esc(D.DECODER.position[k]) + '</td></tr>').join('') + '</table></div>' +
          '<h3>Hydrogen</h3><div class="scroll"><table class="data"><tr><th>Symbol</th><th class="l">Diffusible hydrogen</th></tr>' + Object.keys(D.DECODER.hydrogen).map((k) => '<tr><td>' + k + '</td><td class="l">' + esc(D.DECODER.hydrogen[k]) + '</td></tr>').join('') + '</table></div>' + cite('twicons') + '</details>';
        return card('Electrode and wire decoder', h);
      },
      bind() {
        $('wf-guide').querySelectorAll('button[data-dec]').forEach((b) => b.addEventListener('click', () => { S.dec = b.dataset.dec; save(); renderGuide(); }));
        $('wf-decIn').addEventListener('input', () => {
          const v = $('wf-decIn').value; const r = decodeAny(v);
          $('wf-decOut').innerHTML = !v.trim() ? '' : r ? decodeList(r) : '<p class="note">Not recognised. Try a form like E7018, E 38 0 RC 11 or G 42 4 M21 3Si1.</p>';
        });
      },
    },
    tungsten: {
      html() {
        const T = D.TUNGSTEN;
        let h = '<h3>EN ISO 6848 colour codes</h3><div class="scroll"><table class="data"><tr><th class="l">Colour</th><th class="l">Type</th><th class="l">Oxide</th><th>%</th></tr>' +
          T.iso.map((r) => '<tr><td class="l"><span class="sw" style="background:' + esc(r.rgb) + '"></span> ' + esc(r.colour) + '</td><td class="l">' + esc(r.code) + '</td><td class="l">' + esc(r.oxide) + '</td><td>' + esc(r.pct) + '</td></tr>').join('') + '</table></div>' + cite('iso6848');
        h += '<h3>Which tungsten</h3><ul class="plain">' + T.choose.map((x) => '<li>' + esc(x.x) + ' ' + cite(x.s) + '</li>').join('') + '</ul>';
        h += '<h3>Grinding</h3><ul class="plain">' + T.grind.map((x) => '<li>' + esc(x.x) + ' ' + cite(x.s) + '</li>').join('') + '</ul>';
        h += '<h3>Tip preparation vs current (DC)</h3><div class="scroll"><table class="data"><tr><th>Ø mm</th><th>Flat mm</th><th>Included angle °</th><th>Current A</th></tr>' + T.tip.rows.map((r) => '<tr><td>' + r.d + '</td><td>' + r.flat + '</td><td>' + r.ang + '</td><td>' + rng(r.a) + '</td></tr>').join('') + '</table></div><p class="note">' + esc(T.tip.note) + '</p>' + cite(T.tip.s);
        h += '<h3>Current range by size</h3><div class="scroll"><table class="data"><tr><th class="l">Ø</th><th>DCEN A</th><th>DCEP A</th><th>AC A</th><th>AC balanced A</th></tr>' + T.miller.rows.map((r) => '<tr><td class="l">' + esc(r.inch) + '" (' + r.mm + ' mm)</td><td>' + rng(r.dcen) + '</td><td>' + rng(r.dcep) + '</td><td>' + rng(r.ac) + '</td><td>' + rng(r.acBal) + '</td></tr>').join('') + '</table></div><p class="note">' + esc(T.miller.note) + '</p>' + cite(T.miller.s);
        return card('Tungsten guide', h);
      },
    },
    preheat: {
      html() {
        const P = D.PREHEAT;
        const el = ['C', 'Mn', 'Cr', 'Mo', 'V', 'Ni', 'Cu'];
        let h = '<p class="note">Carbon equivalent (IIW): CE = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15, with element contents in % from the mill certificate.</p>' + cite('twice');
        h += '<div class="row3">' + el.map((e) => '<div class="field"><label for="wf-ce' + e + '">' + e + ' %</label><input id="wf-ce' + e + '" inputmode="decimal" autocomplete="off" value="' + ({ C: '0.18', Mn: '1.2' }[e] || '') + '"></div>').join('') + '</div><div id="wf-ceOut"></div>';
        h += '<h3>Guidance by CE</h3><div class="scroll"><table class="data"><tr><th class="l">Band</th><th class="l">Guidance</th></tr>' + P.bands.map((b) => '<tr><td class="l">' + esc(b.label) + '</td><td class="wrap">' + esc(b.text) + '</td></tr>').join('') + '</table></div>' + cite(['twice', P.s]);
        h += '<h3>Avoiding hydrogen cracking</h3><ul class="plain">' + P.tips.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' + cite(P.s);
        h += flagHtml('⚠ BS EN 1011-2 sets preheat temperatures from CE, combined thickness, heat input and hydrogen scale using its charts. Those charts are not reproduced here: use the standard or your WPS for an actual temperature.');
        return card('Preheat guide', h);
      },
      bind() {
        const el = ['C', 'Mn', 'Cr', 'Mo', 'V', 'Ni', 'Cu'];
        const run = () => {
          const c = {}; let any = false;
          el.forEach((e) => { const v = parseFloat(($('wf-ce' + e).value || '').replace(',', '.')); if (isFinite(v)) { c[e] = v; any = true; } });
          if (!any || !(c.C >= 0)) { $('wf-ceOut').innerHTML = '<p class="note">Enter at least carbon (C).</p>'; return; }
          const ce = L.carbonEquivalent(c); const b = L.preheatBand(ce);
          $('wf-ceOut').innerHTML = '<div class="big">CE = ' + num(ce, 3) + '</div><div class="rowcard"><div class="t">' + esc(b.label) + '</div><p class="note">' + esc(b.text) + '</p></div>';
        };
        el.forEach((e) => $('wf-ce' + e).addEventListener('input', run)); run();
      },
    },
    defects: {
      html() {
        return D.DEFECTS.map((d) => card(d.name, '<p class="note">' + esc(d.what) + '</p><h3>Likely causes</h3><ul class="plain">' + d.causes.map((c) => '<li>' + esc(c[1]) + '</li>').join('') + '</ul><h3>Fixes</h3><ul class="plain">' + d.fixes.map((c) => '<li>' + esc(c[1]) + '</li>').join('') + '</ul>' + cite(d.causes.concat(d.fixes).map((c) => c[0])))).join('');
      },
    },
    shade: {
      html() {
        const R = D.SHADE.rows; const keys = Object.keys(R);
        let h = '<div class="field"><label for="wf-shP">Process</label><select id="wf-shP">' + keys.map((k) => '<option value="' + k + '">' + esc(R[k].name) + '</option>').join('') + '</select></div><div class="field"><label for="wf-shA">Current (A)</label><input id="wf-shA" inputmode="decimal" value="120" autocomplete="off"></div><div id="wf-shOut"></div>';
        h += '<h3>Filter shade numbers by current</h3>';
        keys.forEach((k) => {
          let prev = 0;
          h += '<div class="rowcard"><div class="t">' + esc(R[k].name) + '</div><div class="scroll"><table class="data"><tr><th class="l">Current A</th>' + R[k].bands.map((b) => { const s = '<th>' + (b[0] == null ? 'over ' + prev : (prev ? prev + '–' : 'up to ') + b[0]) + '</th>'; prev = b[0]; return s; }).join('') + '</tr><tr><td class="l">Shade</td>' + R[k].bands.map((b) => '<td>' + b[1] + '</td>').join('') + '</tr></table></div></div>';
        });
        h += cite(D.SHADE.s);
        return card('Filter shade', h);
      },
      bind() {
        const k0 = L.shadeKey(S.proc, S.mat); $('wf-shP').value = k0;
        const run = () => {
          const a = parseFloat($('wf-shA').value); const s = L.shadeFor($('wf-shP').value, a);
          $('wf-shOut').innerHTML = !(a > 0) ? '<p class="note">Enter the welding current.</p>' : s ? '<div class="big">Shade ' + s + '</div>' : '<p class="note">Above the top of HSE’s table for this process.</p>';
        };
        $('wf-shP').addEventListener('change', run); $('wf-shA').addEventListener('input', run); run();
      },
    },
    symbols: {
      html() {
        const svgRef = '<svg viewBox="0 0 340 160" role="img" aria-label="Arrow line, reference line and identification line">' +
          '<line x1="40" y1="130" x2="100" y2="70" stroke="#1d2733" stroke-width="2"/><polygon points="40,130 44,114 54,124" fill="#1d2733"/>' +
          '<line x1="100" y1="70" x2="262" y2="70" stroke="#1d2733" stroke-width="2"/><line x1="100" y1="80" x2="262" y2="80" stroke="#1d2733" stroke-width="2" stroke-dasharray="7 5"/>' +
          '<line x1="262" y1="70" x2="280" y2="55" stroke="#1d2733" stroke-width="2"/><line x1="262" y1="80" x2="280" y2="95" stroke="#1d2733" stroke-width="2"/>' +
          '<text x="286" y="80" font-size="14" fill="#d35400" font-weight="700">135</text><text x="270" y="40" font-size="12" fill="#5d6b7a">tail</text>' +
          '<text x="104" y="58" font-size="12" fill="#5d6b7a">reference line (solid)</text><text x="104" y="102" font-size="12" fill="#5d6b7a">identification line (dashed)</text>' +
          '<text x="62" y="150" font-size="12" fill="#5d6b7a">arrow head touches the joint</text></svg>';
        const svgFil = '<svg viewBox="0 0 340 120" role="img" aria-label="Fillet weld symbol on arrow side and other side">' +
          '<line x1="20" y1="60" x2="320" y2="60" stroke="#1d2733" stroke-width="2"/><line x1="20" y1="68" x2="320" y2="68" stroke="#1d2733" stroke-width="2" stroke-dasharray="7 5"/>' +
          '<polygon points="90,60 90,36 114,60" fill="none" stroke="#d35400" stroke-width="2.5"/><text x="58" y="54" font-size="14" fill="#1d2733">a5</text><text x="122" y="54" font-size="14" fill="#1d2733">300</text>' +
          '<text x="20" y="20" font-size="12" fill="#5d6b7a">on the solid line: weld on the arrow side</text>' +
          '<polygon points="230,68 230,92 254,68" fill="none" stroke="#0b5cad" stroke-width="2.5"/><text x="20" y="112" font-size="12" fill="#5d6b7a">on the dashed line: weld on the other side</text></svg>';
        let h = '<div class="svgbox">' + svgRef + '</div><ul class="plain">' +
          '<li>The arrow line can be at any angle except 180° and its head must touch the joint at the weld; with one prepared part the arrow points to the part to be prepared.</li>' +
          '<li>ISO 2553 / BS EN 22553 add a dashed identification line. A symbol on the solid reference line means the arrow side; a symbol on the dashed line means the other side.</li>' +
          '<li>BS 499 and AWS instead use above the line = other side, below = arrow side, with no dashed line — check which standard the drawing uses.</li>' +
          '<li>The tail carries extra information, such as the ISO 4063 process number (e.g. 135 = MAG).</li></ul>' + cite('twisym');
        h += '<h3>Fillet weld example</h3><div class="svgbox">' + svgFil + '</div><ul class="plain">' +
          '<li>Fillet welds are drawn as a mitre (right-angled triangle); a convex or concave profile can be added over it.</li>' +
          '<li>Numbers to the left of the symbol give the design throat thickness, the leg length, or both; fillets are generally equal-leg.</li>' +
          '<li>Numbers to the right give the length along the weld: for intermittent fillets, the number of welds, weld length and spacing.</li>' +
          '<li>A “Z” through the reference line shows staggered fillets on both sides.</li>' +
          '<li>Butt welds: an S with a number to the left gives the penetration depth; with no dimension, a full-penetration butt weld is normally assumed.</li></ul>' + cite('twisym') +
          flagHtml('⚠ The prefix letters a (throat) and z (leg), as in “a5”, follow the TWI figures; the article text itself only says left-hand numbers give throat or leg. The all-round and site-weld flag symbols are not covered here.');
        h += '<h3>ISO 4063 process numbers</h3><div class="scroll"><table class="data"><tr><th>No.</th><th class="l">Process</th></tr><tr><td>111</td><td class="l">Manual metal arc welding (MMA)</td></tr><tr><td>131</td><td class="l">MIG welding with solid wire electrode</td></tr><tr><td>135</td><td class="l">MAG welding with solid wire electrode</td></tr><tr><td>141</td><td class="l">TIG welding with solid filler material</td></tr></table></div>' + cite('iso4063');
        return card('Weld symbols (ISO 2553 basics)', h);
      },
    },
    fillet: {
      html() {
        let h = '<div class="row2"><div class="field"><label for="wf-fMode">I know the</label><select id="wf-fMode"><option value="z">Leg length z</option><option value="a">Throat a</option></select></div><div class="field"><label for="wf-fVal">Size (mm)</label><input id="wf-fVal" inputmode="decimal" value="6" autocomplete="off"></div></div><div id="wf-fOut"></div>';
        h += '<div class="svgbox"><svg viewBox="0 0 300 200" role="img" aria-label="Equal-leg fillet weld showing leg z and throat a">' +
          '<rect x="40" y="150" width="230" height="22" fill="#dde3ea" stroke="#5d6b7a"/><rect x="40" y="20" width="22" height="130" fill="#dde3ea" stroke="#5d6b7a"/>' +
          '<polygon points="62,150 62,70 142,150" fill="#f6c08a" stroke="#d35400" stroke-width="2"/>' +
          '<line x1="62" y1="150" x2="102" y2="110" stroke="#0b5cad" stroke-width="2.5"/><text x="88" y="140" font-size="15" fill="#0b5cad" font-weight="700">a</text>' +
          '<line x1="62" y1="186" x2="142" y2="186" stroke="#1d2733"/><line x1="62" y1="180" x2="62" y2="192" stroke="#1d2733"/><line x1="142" y1="180" x2="142" y2="192" stroke="#1d2733"/><text x="160" y="191" font-size="14" fill="#1d2733">z (leg)</text>' +
          '<line x1="160" y1="70" x2="160" y2="150" stroke="#1d2733" stroke-dasharray="4 3"/><text x="170" y="114" font-size="14" fill="#1d2733">z</text>' +
          '<text x="190" y="60" font-size="13" fill="#5d6b7a">a = 0.707 × z</text><text x="190" y="80" font-size="13" fill="#5d6b7a">z = 1.414 × a</text></svg></div>';
        h += '<p class="note">For an equal-leg mitre fillet the throat is the height of the right-angled triangle: a = z ÷ √2 ≈ 0.707 z. Drawings may give a convex or concave profile over the mitre shape, so work to the a or z on the drawing.</p>' + cite('twisym');
        h += '<h3>BOC fillet table (MMA, downhand)</h3><div class="scroll"><table class="data"><tr><th>Leg z mm</th><th>Throat a mm</th><th class="l">Plate mm</th><th>Electrode Ø</th></tr>' + D.MMA.fillet.rows.map((r) => '<tr><td>' + r.leg + '</td><td>' + r.throat + '</td><td class="l">' + esc(r.plate) + '</td><td>' + num(r.d) + '</td></tr>').join('') + '</table></div><p class="note">' + esc(D.MMA.fillet.note) + '</p>' + cite(D.MMA.fillet.src);
        return card('Fillet weld size', h);
      },
      bind() {
        const run = () => {
          const mode = $('wf-fMode').value, v = parseFloat(($('wf-fVal').value || '').replace(',', '.'));
          if (!(v > 0)) { $('wf-fOut').innerHTML = '<p class="note">Enter a size.</p>'; return; }
          $('wf-fOut').innerHTML = mode === 'z' ? '<div class="big">a = ' + num(L.throatFromLeg(v), 2) + ' mm</div><p class="note">Throat for a ' + num(v) + ' mm leg.</p>' : '<div class="big">z = ' + num(L.legFromThroat(v), 2) + ' mm</div><p class="note">Leg for a ' + num(v) + ' mm throat.</p>';
        };
        $('wf-fMode').addEventListener('change', run); $('wf-fVal').addEventListener('input', run); run();
      },
    },
    sources: {
      html() {
        return card('Sources', '<p class="note">Every number in the app comes from one of these. Links open the original page or PDF (needs a connection).</p><ol class="srcs">' + Object.keys(D.sources).map((k) => '<li><a href="' + esc(D.sources[k].u) + '" target="_blank" rel="noopener">' + esc(D.sources[k].t) + '</a></li>').join('') + '</ol>');
      },
    },
  };

  /* ================= MACHINES ================= */
  let editing = null;
  const PROC_NAMES = { mma: 'MMA', mig: 'MIG/MAG', tigdc: 'TIG DC', tigac: 'TIG AC' };
  function renderMachines() {
    const specRows = (m) => [['MMA/TIG current', m.amps, 'A'], ['MIG current', m.migAmps, 'A'], ['MIG voltage', m.volts, 'V'], ['Wire feed', m.wfs, 'm/min'], ['Wire size', m.wire, 'mm'], ['Electrode size', m.electrode, 'mm']]
      .filter((r) => r[1]).map((r) => '<tr><th>' + r[0] + '</th><td>' + rng(r[1]) + ' ' + r[2] + '</td></tr>').join('');
    $('wf-machList').innerHTML = allMachines().map((m) => '<div class="mach"><div class="t">' + esc(m.name) + '</div><div><span class="pill ' + (m.preset ? 'good' : '') + '">' + (m.preset ? 'Preset' : 'Yours') + '</span>' + m.processes.map((p) => '<span class="pill">' + PROC_NAMES[p] + '</span>').join('') + '</div>' +
      (specRows(m) ? '<table class="spec">' + specRows(m) + '</table>' : '') +
      (m.notes ? '<ul class="plain">' + m.notes.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + (m.notesText ? '<p class="note">' + esc(m.notesText) + '</p>' : '') +
      (m.preset ? cite(m.src) + '<p class="note">⚠ The ProMIG manual does not give gas settings or flow rates, so none are stored here.</p>' : '') +
      '<div class="btns"><button type="button" class="btn" data-use="' + esc(m.id) + '">Use</button>' + (m.preset ? '' : '<button type="button" class="btn ghost" data-edit="' + esc(m.id) + '">Edit</button><button type="button" class="btn danger" data-del="' + esc(m.id) + '">Delete</button>') +
      '<a class="btn ghost" href="' + esc(L.manualSearchUrl(m.name)) + '" target="_blank" rel="noopener">Find manual</a></div></div>').join('') || '<p class="empty">No machines.</p>';
  }
  function openForm(m) {
    editing = m ? m.id : null;
    $('wf-machFormCard').hidden = false;
    $('wf-mfTitle').textContent = m ? 'Edit ' + m.name : 'Add a welder';
    $('wf-mfName').value = m ? m.name : '';
    $('wf-mfProc').querySelectorAll('input').forEach((c) => { c.checked = !!(m && m.processes.includes(c.value)); });
    const set = (a, b, r) => { $(a).value = r ? r[0] : ''; $(b).value = r ? r[1] : ''; };
    set('wf-mfA1', 'wf-mfA2', m && m.amps); set('wf-mfV1', 'wf-mfV2', m && m.volts); set('wf-mfW1', 'wf-mfW2', m && m.wfs);
    set('wf-mfM1', 'wf-mfM2', m && m.migAmps); set('wf-mfR1', 'wf-mfR2', m && m.wire);
    $('wf-mfNotes').value = m && m.notesText ? m.notesText : '';
    $('wf-mfMsg').textContent = ''; updateFind();
    $('wf-machFormCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function updateFind() { const n = $('wf-mfName').value.trim(); $('wf-mfFind').href = n ? L.manualSearchUrl(n) : '#'; }
  function saveForm() {
    const pr = (a, b) => { const x = $(a).value.trim(), y = $(b).value.trim(); if (!x && !y) return undefined; return [parseFloat(x.replace(',', '.')), parseFloat(y.replace(',', '.'))]; };
    const raw = { id: editing || undefined, name: $('wf-mfName').value, processes: [...$('wf-mfProc').querySelectorAll('input:checked')].map((c) => c.value),
      amps: pr('wf-mfA1', 'wf-mfA2'), volts: pr('wf-mfV1', 'wf-mfV2'), wfs: pr('wf-mfW1', 'wf-mfW2'), migAmps: pr('wf-mfM1', 'wf-mfM2'), wire: pr('wf-mfR1', 'wf-mfR2'), notesText: $('wf-mfNotes').value };
    const bad = ['amps', 'volts', 'wfs', 'migAmps', 'wire'].filter((k) => raw[k] && !(isFinite(raw[k][0]) && isFinite(raw[k][1])));
    if (!raw.name.trim()) { $('wf-mfMsg').textContent = 'Enter the make and model.'; return; }
    if (!raw.processes.length) { $('wf-mfMsg').textContent = 'Tick at least one process.'; return; }
    if (bad.length) { $('wf-mfMsg').textContent = 'Fill in both the min and max for each range you use.'; return; }
    const m = L.validateMachine(raw);
    const i = userMachines.findIndex((x) => x.id === m.id);
    if (i >= 0) userMachines[i] = m; else userMachines.push(m);
    saveMachines(); $('wf-machFormCard').hidden = true; editing = null;
    renderMachines(); fillMachineSelect(); renderSettings();
  }
  function initMachines() {
    $('wf-machAdd').addEventListener('click', () => openForm(null));
    $('wf-mfCancel').addEventListener('click', () => { $('wf-machFormCard').hidden = true; editing = null; });
    $('wf-mfSave').addEventListener('click', saveForm);
    $('wf-mfName').addEventListener('input', updateFind);
    $('wf-mfFind').addEventListener('click', (ev) => { if (!$('wf-mfName').value.trim()) { ev.preventDefault(); $('wf-mfMsg').textContent = 'Enter the make and model first.'; } });
    $('wf-machList').addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.use) { S.mach = b.dataset.use; $('wf-mach').value = S.mach; save(); setMode('set'); renderSettings(); }
      if (b.dataset.edit) openForm(userMachines.find((m) => m.id === b.dataset.edit));
      if (b.dataset.del) {
        const m = userMachines.find((x) => x.id === b.dataset.del);
        if (m && window.confirm('Delete ' + m.name + '?')) { userMachines = userMachines.filter((x) => x !== m); saveMachines(); renderMachines(); fillMachineSelect(); renderSettings(); }
      }
    });
    $('wf-ioExport').addEventListener('click', () => {
      $('wf-io').value = L.exportMachines(userMachines);
      const done = (ok) => { $('wf-ioMsg').textContent = userMachines.length ? (ok ? 'Copied ' : 'Ready to copy: ') + userMachines.length + ' machine' + (userMachines.length === 1 ? '' : 's') + '.' : 'You have not added any machines yet.'; };
      if (navigator.clipboard && userMachines.length) navigator.clipboard.writeText($('wf-io').value).then(() => done(true), () => done(false)); else done(false);
    });
    $('wf-ioImport').addEventListener('click', () => {
      const r = L.importMachines($('wf-io').value);
      if (!r.ok) { $('wf-ioMsg').textContent = r.error; return; }
      let added = 0, updated = 0;
      r.machines.forEach((m) => { if (D.MACHINES.some((p) => p.id === m.id)) m.id = 'u' + m.id; const i = userMachines.findIndex((x) => x.id === m.id); if (i >= 0) { userMachines[i] = m; updated++; } else { userMachines.push(m); added++; } });
      saveMachines(); renderMachines(); fillMachineSelect(); renderSettings();
      $('wf-ioMsg').textContent = 'Imported: ' + added + ' added, ' + updated + ' updated' + (r.skipped ? ', ' + r.skipped + ' skipped (no name)' : '') + '.';
    });
  }

  /* ================= MODES ================= */
  function setMode(m) {
    S.mode = m; save();
    [...$('wf-modes').children].forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== m; });
    window.scrollTo(0, 0);
  }
  function init() {
    initSettings(); initGas(); initConv(); initGuides(); initMachines();
    $('wf-modes').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
    $('wf-res').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-go]'); if (!b) return;
      if (b.dataset.go === 'gas') { S.gProc = S.proc === 'tig' ? 'tig' : 'mig'; S.gMat = S.mat; $('wf-gProc').value = S.gProc; $('wf-gMat').value = S.gMat; renderGas(); setMode('gas'); }
      else { S.guide = 'defects'; renderGuide(); setMode('guide'); }
    });
    renderSettings(); renderGas(); renderConv(); renderGuide(); renderMachines();
    setMode(S.mode);
  }
  window.WeldUI = { setMode, state: S, renderGuide, GUIDES: Object.keys(GUIDES), render() { renderSettings(); renderGas(); renderConv(); renderGuide(); renderMachines(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
