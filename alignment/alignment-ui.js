/* alignment-ui.js — interactive state, persistence, live results, report. */
(function () {
  'use strict';
  var L = window.AlignmentLogic, S = window.AlignmentSVG;
  var KEY = 'alignment-calc-state-v1';
  var THOU = L.THOU_PER_MM; // thou per mm

  var DEFAULTS = {
    method: 'rimface', unit: 'mm', plungerInPositive: true,
    D: '140', span: '150', A: '180', B: '240', rpmPreset: '1500', rpm: '1500',
    rim: { t: '0', r: '0.08', b: '0.24', l: '0.16' },
    face: { t: '0', r: '-0.05', b: '-0.14', l: '-0.09' },
    s: { t: '0', r: '0', b: '0', l: '0' },
    m: { t: '0', r: '0', b: '0', l: '0' },
    sagRim: '', sagS: '', sagM: '',
    soft: { fl: '', fr: '', rl: '', rr: '' },
    job: { site: '', plant: '', asset: '', notes: '' },
    asFound: null
  };

  var state = load();
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return merge(clone(DEFAULTS), JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return clone(DEFAULTS);
  }
  function merge(base, add) {
    Object.keys(add || {}).forEach(function (k) {
      if (add[k] && typeof add[k] === 'object' && !Array.isArray(add[k]) && base[k] && typeof base[k] === 'object') merge(base[k], add[k]);
      else base[k] = add[k];
    });
    return base;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var k = function () { return state.unit === 'thou' ? THOU : 1; }; // display units per mm
  var U = function () { return state.unit; };
  function toMm(v, isDim) {
    if (v === '' || v === null || v === undefined) return '';
    var n = parseFloat(String(v).replace(',', '.'));
    if (!isFinite(n)) return '';
    return n / k();
  }
  function fmt(mm, dp) {
    if (mm === null || mm === undefined || !isFinite(mm)) return '—';
    var d = dp !== undefined ? dp : (state.unit === 'thou' ? 1 : 2);
    var v = mm * k();
    if (Math.abs(v) < 0.5 * Math.pow(10, -d)) v = 0;
    return v.toFixed(d);
  }
  function signed(mm) { var s = fmt(mm); return (parseFloat(s) > 0 ? '+' : '') + s; }

  /* ---------- inputs <-> state ---------- */
  var INPUT_MAP = {
    'in-D': ['D'], 'in-span': ['span'], 'in-A': ['A'], 'in-B': ['B'], 'in-rpm': ['rpm'],
    'in-sag': ['sagRim'], 'in-sagS': ['sagS'], 'in-sagM': ['sagM'],
    'rim-t': ['rim', 't'], 'rim-r': ['rim', 'r'], 'rim-b': ['rim', 'b'], 'rim-l': ['rim', 'l'],
    'face-t': ['face', 't'], 'face-r': ['face', 'r'], 'face-b': ['face', 'b'], 'face-l': ['face', 'l'],
    's-t': ['s', 't'], 's-r': ['s', 'r'], 's-b': ['s', 'b'], 's-l': ['s', 'l'],
    'm-t': ['m', 't'], 'm-r': ['m', 'r'], 'm-b': ['m', 'b'], 'm-l': ['m', 'l'],
    'sf-fl': ['soft', 'fl'], 'sf-fr': ['soft', 'fr'], 'sf-rl': ['soft', 'rl'], 'sf-rr': ['soft', 'rr'],
    'job-site': ['job', 'site'], 'job-plant': ['job', 'plant'], 'job-asset': ['job', 'asset'], 'job-notes': ['job', 'notes']
  };
  function getPath(p) { return p.length === 1 ? state[p[0]] : state[p[0]][p[1]]; }
  function setPath(p, v) { if (p.length === 1) state[p[0]] = v; else state[p[0]][p[1]] = v; }

  function syncInputsFromState() {
    Object.keys(INPUT_MAP).forEach(function (id) { $(id).value = getPath(INPUT_MAP[id]); });
    $('in-rpm-preset').value = state.rpmPreset;
    $('fld-rpm-custom').hidden = state.rpmPreset !== 'custom';
    $('sign-flip').checked = !state.plungerInPositive;
    var rev = state.method === 'reverse';
    $('readings-rimface').hidden = rev;
    $('readings-reverse').hidden = !rev;
    $('fld-D').hidden = rev;
    $('fld-span').hidden = !rev;
    $('lbl-A').textContent = (rev ? 'S plane to front feet A' : 'Coupling to front feet A') + ' (mm)';
    $('lbl-D').textContent = 'Face sweep Ø D (mm)';
    $('lbl-span').textContent = 'Span S between dials (mm)';
    $('lbl-sag').textContent = 'Bar sag at 6 o\'clock, rim (' + U() + ', magnitude)';
    $('lbl-sagS').textContent = 'S dial sag at 6 (' + U() + ')';
    $('lbl-sagM').textContent = 'M dial sag at 6 (' + U() + ')';
    document.querySelectorAll('[data-method]').forEach(function (b) { b.classList.toggle('active', b.dataset.method === state.method); });
    document.querySelectorAll('[data-unit]').forEach(function (b) { b.classList.toggle('active', b.dataset.unit === state.unit); });
    $('setup-svg').innerHTML = S.setupDiagram({ method: state.method, plungerInPositive: state.plungerInPositive });
    $('setup-note').textContent = 'Fixed pump LEFT, moveable motor RIGHT. Clock positions viewed looking from motor toward pump. ' +
      (state.plungerInPositive ? 'Dial + = plunger pushed in.' : 'Dial − = plunger pushed in (sign flipped).');
  }

  function buildInput(src, unit) {
    var kk = unit === 'thou' ? THOU : 1;
    function mm(v) { if (v === '' || v == null) return ''; var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n / kk : ''; }
    function set(o) { return { t: mm(o.t), r: mm(o.r), b: mm(o.b), l: mm(o.l) }; }
    var rpm = src.rpmPreset === 'custom' ? src.rpm : src.rpmPreset;
    return {
      method: src.method, plungerInPositive: src.plungerInPositive,
      D: src.D, span: src.span, A: src.A, B: src.B, rpm: rpm, // dimensions always mm
      rim: set(src.rim), face: set(src.face), s: set(src.s), m: set(src.m),
      sagRim: mm(src.sagRim), sagS: mm(src.sagS), sagM: mm(src.sagM),
      softFoot: { fl: mm(src.soft.fl), fr: mm(src.soft.fr), rl: mm(src.soft.rl), rr: mm(src.soft.rr) }
    };
  }

  /* ---------- formatting helpers ---------- */
  function shimLabel(v) {
    if (Math.abs(v) < 0.005) return 'No change';
    return (v > 0 ? 'ADD +' : 'REMOVE ') + fmt(Math.abs(v)) + ' ' + U();
  }
  function moveLabel(v) {
    if (Math.abs(v) < 0.005) return 'No move';
    return 'MOVE ' + fmt(Math.abs(v)) + ' ' + U() + ' ' + (v > 0 ? 'RIGHT' : 'LEFT');
  }
  function packLabel(p) {
    if (p.action === 'none') return 'No change';
    var t = p.shims.map(function (s) { return state.unit === 'thou' ? (s * THOU).toFixed(1) + ' thou' : s.toFixed(2); }).join(' + ');
    if (state.unit === 'mm') t += ' mm';
    if (Math.abs(Math.abs(p.delta) - p.total) > 0.0049) t += ' (' + fmt(p.total * (p.rounded < 0 ? -1 : 1)).replace('-', '') + ' ' + U() + ')';
    return (p.action === 'add' ? 'Add: ' : 'Remove: ') + t;
  }
  var GRADE_TXT = { excellent: 'Excellent', acceptable: 'Acceptable', out: 'Out of tolerance' };
  function gradeCell(g) { return '<span class="g-' + g + '">' + GRADE_TXT[g] + '</span>'; }

  function validityHtml(res, unit) {
    var tol = unit === 'thou' ? '0.8 thou' : '0.02 mm';
    return res.validity.map(function (v) {
      if (!v.complete) return '<div class="v-row v-check">' + esc(v.label) + ': enter all four readings</div>';
      var e = unit === 'thou' ? (v.err * THOU).toFixed(1) : v.err.toFixed(2);
      return '<div class="v-row ' + (v.pass ? 'v-pass' : 'v-check') + '">' + esc(v.label) + ': ' +
        (v.pass ? '✓ Valid' : '⚠ CHECK') + ' — |(12 + 6) − (3 + 9)| = ' + e + ' ' + unit + (v.pass ? ' (≤ ' + tol + ')' : ' (> ' + tol + ') — re-check readings') + '</div>';
    }).join('');
  }
  function softHtml(sf, unit) {
    if (!sf.checked) return '';
    var lim = unit === 'thou' ? '2.0 thou' : '0.05 mm';
    if (!sf.soft) return '<div class="v-row v-pass">✓ No soft foot over ' + lim + '</div>';
    return '<div class="v-row v-soft">⚠ Soft foot detected — shim before aligning: ' + esc(sf.flagged.join(', ')) + ' (&gt; ' + lim + ')</div>';
  }

  function summaryHtml(res) {
    var u = U();
    var t = res.tolerance.checks;
    var rows = [
      ['Vertical offset at coupling (+ up)', signed(res.offsetV) + ' ' + u, gradeCell(t.offsetV)],
      ['Horizontal offset at coupling (+ right)', signed(res.offsetH) + ' ' + u, gradeCell(t.offsetH)],
      ['Vertical angularity (+ rising to rear)', signed(res.angularV) + ' ' + u + '/100 mm', gradeCell(t.angularV)],
      ['Horizontal angularity (+ rear to right)', signed(res.angularH) + ' ' + u + '/100 mm', gradeCell(t.angularH)],
      ['<b>Front feet — vertical</b>', '<b>' + shimLabel(res.front.shim) + '</b>', esc(packLabel(res.front.shimPack))],
      ['<b>Rear feet — vertical</b>', '<b>' + shimLabel(res.rear.shim) + '</b>', esc(packLabel(res.rear.shimPack))],
      ['<b>Front feet — horizontal</b>', '<b>' + moveLabel(res.front.move) + '</b>', ''],
      ['<b>Rear feet — horizontal</b>', '<b>' + moveLabel(res.rear.move) + '</b>', '']
    ];
    return '<table class="data"><thead><tr><th>Item</th><th>Value</th><th>Status / Shim pack</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="note-line">Shim packs use standard sizes 2.00 / 1.00 / 0.50 / 0.25 / 0.10 / 0.05 mm, rounded to 0.05 mm.</p>';
  }

  function compareHtml(af, res) {
    var u = U();
    var a = af.result;
    function row(label, va, vl, f) { return '<tr><td>' + label + '</td><td class="num">' + f(va) + '</td><td class="num">' + f(vl) + '</td></tr>'; }
    var sh = function (v) { return v > 0.005 ? 'ADD ' + fmt(v) : v < -0.005 ? 'REMOVE ' + fmt(-v) : '0'; };
    var mv = function (v) { return Math.abs(v) < 0.005 ? '0' : fmt(Math.abs(v)) + (v > 0 ? ' R' : ' L'); };
    var sg = function (v) { return signed(v); };
    var h = '<table class="data"><thead><tr><th>Item (' + u + ')</th><th>As-Found</th><th>As-Left (current)</th></tr></thead><tbody>';
    h += row('Vertical offset', a.offsetV, res.offsetV, sg);
    h += row('Horizontal offset', a.offsetH, res.offsetH, sg);
    h += row('Vertical angularity (/100 mm)', a.angularV, res.angularV, sg);
    h += row('Horizontal angularity (/100 mm)', a.angularH, res.angularH, sg);
    h += row('Front feet shim required', a.front.shim, res.front.shim, sh);
    h += row('Rear feet shim required', a.rear.shim, res.rear.shim, sh);
    h += row('Front feet horizontal move', a.front.move, res.front.move, mv);
    h += row('Rear feet horizontal move', a.rear.move, res.rear.move, mv);
    h += '<tr><td>Tolerance status</td><td>' + gradeCell(a.tolerance.overall) + '</td><td>' + gradeCell(res.tolerance.overall) + '</td></tr>';
    h += '</tbody></table><p class="note-line">As-Found saved ' + esc(af.savedAt) + (af.unit !== state.unit ? ' (originally in ' + esc(af.unit) + ')' : '') + '. Values shown in ' + u + '.</p>';
    return h;
  }

  function tolTableHtml(res) {
    var lim = res.tolerance.limits, u = U();
    return '<table class="data"><thead><tr><th>Check</th><th>Measured</th><th>Excellent ≤</th><th>Acceptable ≤</th></tr></thead><tbody>' +
      '<tr><td>Offset (worst plane)</td><td class="num">' + fmt(Math.max(Math.abs(res.offsetV), Math.abs(res.offsetH))) + ' ' + u + '</td><td class="num">' + fmt(lim.exOff) + '</td><td class="num">' + fmt(lim.acOff) + '</td></tr>' +
      '<tr><td>Angularity (per 100 mm)</td><td class="num">' + fmt(Math.max(Math.abs(res.angularV), Math.abs(res.angularH))) + ' ' + u + '</td><td class="num">' + fmt(lim.exAng) + '</td><td class="num">' + fmt(lim.acAng) + '</td></tr>' +
      '</tbody></table>';
  }

  /* ---------- render ---------- */
  var lastRes = null;
  function render() {
    var inp = buildInput(state, state.unit);
    var res = L.calculate(inp);
    lastRes = res;
    var errBox = $('errors');
    if (!res.ok) {
      errBox.hidden = false;
      errBox.textContent = res.errors.join(' ');
      $('banner').className = 'banner banner-warn';
      $('banner').textContent = 'Enter the missing values to calculate.';
      $('side-svg').innerHTML = ''; $('top-svg').innerHTML = ''; $('summary').innerHTML = '';
      $('validity').innerHTML = validityHtml(res, U());
      $('compare-card').hidden = true;
      return;
    }
    errBox.hidden = true;
    var ov = res.tolerance.overall;
    var b = $('banner');
    b.className = 'banner banner-' + ov;
    var label = ov === 'excellent' ? '✓ EXCELLENT' : ov === 'acceptable' ? '✓ ACCEPTABLE' : '✗ OUT OF TOLERANCE';
    b.innerHTML = label + '<small>Worst of vertical &amp; horizontal offset and angularity at ' + esc(String(res.tolerance.limits.rpm)) + ' RPM · General industrial guidance — OEM coupling limits take precedence' +
      (res.validityOk ? '' : ' · ⚠ Reading validity check failed') + (res.softFoot.soft ? ' · ⚠ Soft foot detected' : '') + '</small>';

    var o = { unit: state.unit, A: parseFloat(state.A), B: parseFloat(state.B) };
    $('side-svg').innerHTML = S.sideView(res, o);
    $('top-svg').innerHTML = S.topView(res, o);
    $('summary').innerHTML = summaryHtml(res);
    $('validity').innerHTML = validityHtml(res, U());
    $('softfoot-result').innerHTML = softHtml(res.softFoot, U());
    $('tol-rpm').textContent = '· ' + res.tolerance.limits.rpm + ' RPM';
    $('tol-table').innerHTML = tolTableHtml(res);

    if (state.asFound) {
      $('compare-card').hidden = false;
      $('compare').innerHTML = compareHtml(state.asFound, res);
      $('asfound-status').textContent = 'As-Found saved ' + state.asFound.savedAt + '. Current readings are treated as As-Left in the comparison and report.';
    } else {
      $('compare-card').hidden = true;
      $('asfound-status').textContent = 'Take initial readings and tap “Save as As-Found”. After correcting, enter new readings to compare As-Left.';
    }
  }

  /* ---------- print ---------- */
  function readingsTable(src, rev, unit) {
    var h = '<table><thead><tr><th>Dial (' + unit + ')</th><th>12 Top</th><th>3 Right</th><th>6 Bottom</th><th>9 Left</th></tr></thead><tbody>';
    var rows = rev ? [['S dial', src.s], ['M dial', src.m]] : [['Rim', src.rim], ['Face', src.face]];
    rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td>' + esc(r[1].t) + '</td><td>' + esc(r[1].r) + '</td><td>' + esc(r[1].b) + '</td><td>' + esc(r[1].l) + '</td></tr>'; });
    return h + '</tbody></table>';
  }
  function buildPrint() {
    var res = lastRes;
    if (!res || !res.ok) { $('print-sheet').innerHTML = '<p>Incomplete inputs.</p>'; return; }
    var u = U(), rev = state.method === 'reverse';
    var af = state.asFound;
    var o = { unit: state.unit, A: parseFloat(state.A), B: parseFloat(state.B) };
    var rpm = state.rpmPreset === 'custom' ? state.rpm : state.rpmPreset;
    var ov = res.tolerance.overall;
    var h = '<div class="ps-header"><div><div class="ps-title">Shaft Alignment Report</div><div class="ps-sub">' +
      (rev ? 'Reverse Dial method' : 'Rim &amp; Face method') + ' · Units: ' + u + ' · ' + esc(rpm) + ' RPM · Dial sign: ' + (state.plungerInPositive ? '+ = plunger in' : '− = plunger in') + '</div></div>' +
      '<div class="ps-meta">Site: ' + esc(state.job.site || '—') + '<br>Plant: ' + esc(state.job.plant || '—') + '<br>Asset: ' + esc(state.job.asset || '—') + '<br>Date: ' + esc(new Date().toLocaleDateString('en-GB')) + '</div></div>';
    h += '<div class="ps-banner banner-' + ov + '">' + (af ? 'AS-LEFT: ' : '') + (ov === 'out' ? 'OUT OF TOLERANCE' : ov.toUpperCase()) + '</div>';
    h += '<div class="ps-grid2"><div class="ps-card"><div class="ps-card-title">SETUP</div>' + S.setupDiagram({ method: state.method, plungerInPositive: state.plungerInPositive }) +
      '<table><tbody><tr><th>' + (rev ? 'Span S' : 'Face Ø D') + '</th><td>' + esc(rev ? state.span : state.D) + ' mm</td><th>A</th><td>' + esc(state.A) + ' mm</td><th>B</th><td>' + esc(state.B) + ' mm</td></tr></tbody></table></div>';
    h += '<div class="ps-card"><div class="ps-card-title">' + (af ? 'AS-LEFT READINGS (CURRENT)' : 'DIAL READINGS') + '</div>' + readingsTable(state, rev, u);
    if (af) h += '<div class="ps-card-title" style="margin-top:4px">AS-FOUND READINGS</div>' + readingsTable(af.state, af.state.method === 'reverse', af.unit);
    h += '<div style="margin-top:3px">' + validityHtml(res, u).replace(/v-row /g, '') + '</div>';
    h += '<div style="margin-top:3px">' + (res.softFoot.checked ? '<b>Soft foot (' + u + '):</b> ' + res.softFoot.rows.map(function (r) { return esc(r.label) + ' ' + (r.value === null ? '—' : fmt(r.value) + (r.soft ? ' ⚠' : '')); }).join(' · ') + softHtml(res.softFoot, u) : '<b>Soft foot:</b> not recorded') + '</div></div></div>';
    h += '<div class="ps-grid2"><div class="ps-card">' + S.sideView(res, o) + '</div><div class="ps-card">' + S.topView(res, o) + '</div></div>';
    h += '<div class="ps-grid2"><div class="ps-card"><div class="ps-card-title">RESULTS</div>' + summaryHtml(res) + '</div>';
    h += '<div class="ps-card"><div class="ps-card-title">' + (af ? 'AS-FOUND vs AS-LEFT' : 'TOLERANCES') + '</div>' + (af ? compareHtml(af, res) : tolTableHtml(res)) +
      '<p class="note-line">General industrial guidance — OEM coupling limits take precedence.</p>' +
      (state.job.notes ? '<p class="note-line"><b>Notes:</b> ' + esc(state.job.notes) + '</p>' : '') + '</div></div>';
    h += '<div class="ps-foot"><span>Horizontal LEFT / RIGHT viewed looking from motor toward pump. Axis deviation in diagrams exaggerated.</span><span>Technician Tools · DJK</span></div>';
    $('print-sheet').innerHTML = h;
  }

  /* ---------- events ---------- */
  Object.keys(INPUT_MAP).forEach(function (id) {
    $(id).addEventListener('input', function () { setPath(INPUT_MAP[id], $(id).value); save(); render(); });
  });
  $('in-rpm-preset').addEventListener('change', function () { state.rpmPreset = this.value; $('fld-rpm-custom').hidden = this.value !== 'custom'; save(); render(); });
  $('sign-flip').addEventListener('change', function () { state.plungerInPositive = !this.checked; save(); syncInputsFromState(); render(); });
  document.querySelectorAll('[data-method]').forEach(function (b) {
    b.addEventListener('click', function () { state.method = b.dataset.method; save(); syncInputsFromState(); render(); });
  });
  document.querySelectorAll('[data-unit]').forEach(function (b) {
    b.addEventListener('click', function () {
      var nu = b.dataset.unit;
      if (nu === state.unit) return;
      var f = nu === 'thou' ? THOU : 1 / THOU;
      var conv = ['rim', 'face', 's', 'm'];
      function c(v) { if (v === '' || v == null) return v; var n = parseFloat(v); if (!isFinite(n)) return v; var r = n * f; return nu === 'thou' ? String(Math.round(r * 10) / 10) : String(Math.round(r * 1000) / 1000); }
      conv.forEach(function (g) { ['t', 'r', 'b', 'l'].forEach(function (p) { state[g][p] = c(state[g][p]); }); });
      ['sagRim', 'sagS', 'sagM'].forEach(function (g) { state[g] = c(state[g]); });
      ['fl', 'fr', 'rl', 'rr'].forEach(function (g) { state.soft[g] = c(state.soft[g]); });
      state.unit = nu; save(); syncInputsFromState(); render();
    });
  });
  $('btn-asfound').addEventListener('click', function () {
    if (!lastRes || !lastRes.ok) return;
    var st = clone(state); delete st.asFound;
    var r = clone(lastRes);
    state.asFound = { state: st, result: r, unit: state.unit, savedAt: new Date().toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) };
    save(); render();
  });
  $('btn-clear-asfound').addEventListener('click', function () { state.asFound = null; save(); render(); });
  $('btn-reset').addEventListener('click', function () {
    if (!confirm('Reset all inputs and clear the As-Found record?')) return;
    state = clone(DEFAULTS); save(); syncInputsFromState(); render();
  });
  $('btn-print').addEventListener('click', function () { buildPrint(); window.print(); });
  window.addEventListener('beforeprint', buildPrint);

  syncInputsFromState();
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* offline unsupported */ }); });
  }
})();

/* ---------- Tabs + Field Guide kit checklist ---------- */
(function () {
  'use strict';
  var KIT_KEY = 'alignment-kit-checklist-v1';
  var calcView = document.getElementById('calc-view');
  var guideView = document.getElementById('guide-view');
  if (!calcView || !guideView) return;

  function showTab(name) {
    var guide = name === 'guide';
    calcView.hidden = guide;
    guideView.hidden = !guide;
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      var on = b.dataset.tab === (guide ? 'guide' : 'calc');
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.tab-btn').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.dataset.tab); });
  });
  // Always start on the Calculator after reload. Printing always uses the Calculator report.
  showTab('calc');

  var boxes = Array.prototype.slice.call(document.querySelectorAll('#kit-list input[data-kit]'));
  var kit = [];
  try { kit = JSON.parse(localStorage.getItem(KIT_KEY)) || []; } catch (e) { kit = []; }
  function saveKit() { try { localStorage.setItem(KIT_KEY, JSON.stringify(kit)); } catch (e) { /* ignore */ } }
  function renderKit() {
    var n = 0;
    boxes.forEach(function (b) {
      b.checked = !!kit[+b.dataset.kit];
      if (b.checked) n++;
    });
    document.getElementById('kit-progress').textContent = n + ' / ' + boxes.length + ' packed';
    document.getElementById('kit-bar-fill').style.width = (boxes.length ? (100 * n / boxes.length) : 0) + '%';
  }
  boxes.forEach(function (b) {
    b.addEventListener('change', function () { kit[+b.dataset.kit] = b.checked; saveKit(); renderKit(); });
  });
  document.getElementById('kit-reset').addEventListener('click', function () { kit = []; saveKit(); renderKit(); });
  renderKit();
})();
