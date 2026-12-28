/* pumps-ui.js — tabs, inputs, results, print sheet, localStorage. */
(function () {
  'use strict';

  var D = window.PumpData;
  var L = window.PumpLogic;
  var STORE_CURVES = 'pumps.customCurves';
  var STORE_SURVEY = 'pumps.survey';

  var state = defaultState();

  function defaultState() {
    return {
      flowUnit: 'ls', q: '20',
      helper: 'direct', velId: '150', vel: '1.2',
      wellShape: 'circ', wellD: '2.0', wellL: '2.5', wellW: '1.8', wellArea: '3.14',
      wellVol: '1.26', volUnit: 'm3', drop: '0.40', timeS: '90', fillS: '',
      staticM: '8', pSuc: '', pDis: '', lengthM: '180', idMm: '150',
      mat: 'rm-high', kCustom: '0.15', sumK: '5.00',
      sg: '1.00', tempC: '15',
      elevM: '50', suctionHead: '1.5', suctionLoss: '0.40', npshr: '',
      fluid: 'sewage',
      curveId: 'sewage',
      speedPct: '100', trimPct: '100',
      fit: { nrv: 1, gate: 2, bend: 4, entry: 1, exit: 1 },
      customName: '', customRpm: '1450', customImp: '',
      shutoff: '', bepQ: '', bepH: '', bepEff: '', bepNpshr: '', runQ: '', runH: '',
      selFluid: 'sewage', selSolids: 'rags', selFlow: 'mid', selHead: 'mid', selLift: 'flooded'
    };
  }

  function $(id) { return document.getElementById(id); }
  function esc(s) { return window.PumpChart.esc(s); }
  function fmt(n, d) { return isFinite(n) ? n.toFixed(d == null ? 2 : d) : '—'; }

  function loadCurves() {
    try { return JSON.parse(localStorage.getItem(STORE_CURVES) || '[]'); } catch (e) { return []; }
  }
  function saveCurves(list) { localStorage.setItem(STORE_CURVES, JSON.stringify(list)); }
  function loadSurvey() {
    try { return JSON.parse(localStorage.getItem(STORE_SURVEY) || '{}'); } catch (e) { return {}; }
  }
  function saveSurvey(map) { localStorage.setItem(STORE_SURVEY, JSON.stringify(map)); }

  function allCurves() {
    return D.PRESETS.concat(loadCurves());
  }
  function currentCurve() {
    var list = allCurves();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.curveId) return list[i];
    return D.PRESETS[0];
  }
  function materialK() {
    if (state.mat === 'custom') return L.num(state.kCustom, 0.15);
    var m = D.MATERIALS.filter(function (x) { return x.id === state.mat; })[0];
    return m && m.k != null ? m.k : 0.15;
  }
  function designFlowLs() {
    var q = L.num(state.q, 0);
    return state.flowUnit === 'm3h' ? L.m3hToLs(q) : q;
  }
  function ratio() {
    return (L.num(state.speedPct, 100) / 100) * (L.num(state.trimPct, 100) / 100);
  }
  function helperWellVolumeM3() {
    if (state.wellShape === 'vol') return L.volumeToM3(state.wellVol, state.volUnit);
    if (state.wellShape === 'area') return L.wellVolumeM3('area', L.num(state.wellArea, 0), 0, L.num(state.drop, 0));
    if (state.wellShape === 'rect') return L.wellVolumeM3('rect', L.num(state.wellL, 0), L.num(state.wellW, 0), L.num(state.drop, 0));
    return L.wellVolumeM3('circ', L.num(state.wellD, 0), 0, L.num(state.drop, 0));
  }
  function helperWellFlows() {
    return L.drawdownFlowsLs(helperWellVolumeM3(), L.num(state.timeS, 0), state.fillS);
  }
  function wellShapeFields() {
    var shape = state.wellShape;
    var html = '';
    if (shape === 'circ') {
      html += '<label class="field"><span>Well diameter (m)</span><input id="in-well-d" type="number" step="any" value="' + esc(state.wellD) + '"></label>';
    } else if (shape === 'rect') {
      html += '<label class="field"><span>Length (m)</span><input id="in-well-l" type="number" step="any" value="' + esc(state.wellL) + '"></label>' +
        '<label class="field"><span>Width (m)</span><input id="in-well-w" type="number" step="any" value="' + esc(state.wellW) + '"></label>';
    } else if (shape === 'area') {
      html += '<label class="field"><span>Plan area (m²)</span><input id="in-well-area" type="number" step="any" value="' + esc(state.wellArea) + '"></label>';
    } else {
      html += '<label class="field"><span>Known volume (' + (state.volUnit === 'l' ? 'L' : 'm³') + ')</span><input id="in-well-vol" type="number" step="any" value="' + esc(state.wellVol) + '"></label>';
    }
    if (shape !== 'vol') {
      html += '<label class="field"><span>Drop (m)</span><input id="in-drop" type="number" step="any" value="' + esc(state.drop) + '"></label>';
    }
    html += '<label class="field"><span>Pump-down time (s)</span><input id="in-time" type="number" step="any" value="' + esc(state.timeS) + '"></label>' +
      '<label class="field' + ((shape === 'rect' || shape === 'vol') ? ' span-2' : '') + '"><span>Fill time (s, pump off)</span><input id="in-fill" type="number" step="any" min="0" placeholder="optional" value="' + esc(state.fillS) + '"></label>';
    return html;
  }

  function sysFrom(qLs) {
    return {
      qLs: qLs,
      staticM: L.num(state.staticM, 0),
      pSucBar: L.num(state.pSuc, 0),
      pDisBar: L.num(state.pDis, 0),
      lengthM: L.num(state.lengthM, 0),
      idMm: L.num(state.idMm, 0),
      kMm: materialK(),
      sumK: L.num(state.sumK, 0),
      tempC: L.num(state.tempC, 15),
      sg: L.num(state.sg, 1)
    };
  }

  function compute() {
    var base = currentCurve();
    var r = ratio();
    var curve = r === 1 ? base : L.scaleCurve(base, r);
    var sys = sysFrom(designFlowLs());
    var duty = (sys.idMm > 0) ? L.dutyPoint(curve, sys) : { ok: false, reason: 'Enter a pipe bore.' };
    var qUse = duty.ok ? duty.qLs : designFlowLs();
    var td = L.tdh(sysFrom(qUse));
    var np = L.npsha({
      tempC: sys.tempC, sg: sys.sg, elevM: L.num(state.elevM, 0),
      suctionHeadM: L.num(state.suctionHead, 0), suctionLossM: L.num(state.suctionLoss, 0)
    });
    var npshr = L.num(state.npshr, NaN);
    if (!isFinite(npshr) && curve.bepNpshr != null) npshr = curve.bepNpshr;
    var hyd = L.hydraulicKw(qUse, duty.ok ? duty.hM : td.tdhM, td.density);
    var eff = curve.bepEff;
    var shaft = (eff && eff > 0) ? hyd / (eff / 100) : NaN;
    var motor = isFinite(shaft) ? L.nextMotorKw(shaft) : L.nextMotorKw(hyd);
    return { base: base, curve: curve, sys: sys, duty: duty, td: td, np: np, npshr: npshr, hyd: hyd, shaft: shaft, motor: motor, qUse: qUse, ratio: r };
  }

  function fittingSum() {
    var s = 0;
    D.FITTINGS.forEach(function (f) { s += (state.fit[f.id] || 0) * f.k; });
    return s;
  }

  function renderSizing() {
    var host = $('view-sizing');
    var mats = D.MATERIALS.map(function (m) {
      return '<option value="' + m.id + '"' + (state.mat === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    }).join('');
    var curves = allCurves().map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (state.curveId === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
    var fits = D.FITTINGS.map(function (f) {
      return '<div class="fit-row"><span>' + esc(f.name) + ' · K=' + f.k + '</span>' +
        '<input type="number" min="0" step="1" data-fit="' + f.id + '" value="' + (state.fit[f.id] || 0) + '">' +
        '<button type="button" class="btn btn-sm" data-addfit="' + f.id + '">+</button></div>';
    }).join('');

    host.innerHTML =
      '<section class="panel"><h2 class="section-title">1. Flow</h2>' +
      '<div class="seg-toggle" role="group" aria-label="Flow unit">' +
      '<button type="button" class="seg-btn' + (state.flowUnit === 'ls' ? ' active' : '') + '" data-unit="ls">L/s</button>' +
      '<button type="button" class="seg-btn' + (state.flowUnit === 'm3h' ? ' active' : '') + '" data-unit="m3h">m³/h</button></div>' +
      '<div class="field-grid" style="margin-top:8px">' +
      '<label class="field"><span>Design flow</span><input id="in-q" type="number" inputmode="decimal" step="any" value="' + esc(state.q) + '"></label>' +
      '<label class="field"><span>Fluid</span><select id="in-fluid">' +
      opt('sewage', 'Raggy / sewage', state.fluid) + opt('clean', 'Clean water', state.fluid) +
      opt('sludge', 'Sludge', state.fluid) + '</select></label></div>' +
      '<p class="note-line">Or fill the design flow from a helper:</p>' +
      '<div class="seg-toggle" style="margin-top:6px">' +
      '<button type="button" class="seg-btn' + (state.helper === 'vel' ? ' active' : '') + '" data-helper="vel">Q = A × v</button>' +
      '<button type="button" class="seg-btn' + (state.helper === 'well' ? ' active' : '') + '" data-helper="well">Drawdown test</button></div>' +
      '<div id="help-vel" class="field-grid" style="margin-top:8px"' + (state.helper === 'vel' ? '' : ' hidden') + '>' +
      '<label class="field"><span>Pipe ID (mm)</span><input id="in-vel-id" type="number" step="any" value="' + esc(state.velId) + '"></label>' +
      '<label class="field"><span>Velocity (m/s)</span><input id="in-vel" type="number" step="any" value="' + esc(state.vel) + '"></label></div>' +
      '<div id="help-well"' + (state.helper === 'well' ? '' : ' hidden') + '>' +
      '<div class="seg-toggle well-shapes" style="margin-top:8px" role="group" aria-label="Well shape">' +
      '<button type="button" class="seg-btn' + (state.wellShape === 'circ' ? ' active' : '') + '" data-well="circ">Circular</button>' +
      '<button type="button" class="seg-btn' + (state.wellShape === 'rect' ? ' active' : '') + '" data-well="rect">Rectangular</button>' +
      '<button type="button" class="seg-btn' + (state.wellShape === 'area' ? ' active' : '') + '" data-well="area">Plan area (m²)</button>' +
      '<button type="button" class="seg-btn' + (state.wellShape === 'vol' ? ' active' : '') + '" data-well="vol">Known volume</button></div>' +
      (state.wellShape === 'vol'
        ? '<div class="seg-toggle" style="margin-top:8px" role="group" aria-label="Volume unit">' +
          '<button type="button" class="seg-btn' + (state.volUnit === 'm3' ? ' active' : '') + '" data-vol-unit="m3">m³</button>' +
          '<button type="button" class="seg-btn' + (state.volUnit === 'l' ? ' active' : '') + '" data-vol-unit="l">L</button></div>'
        : '') +
      '<div class="field-grid" style="margin-top:8px">' + wellShapeFields() + '</div>' +
      '<p class="note-line">Leave fill time blank if inflow was stopped. If the well still fills, time the rise over the same band with the pump off.</p>' +
      '<button type="button" class="helper-guide-link" id="btn-drawdown-guide">How to run a drawdown test →</button></div>' +
      '<div class="btn-row"><button type="button" class="btn btn-sm" id="btn-apply-flow">Use helper flow</button></div>' +
      '<p class="note-line" id="helper-out"></p></section>' +

      '<section class="panel"><h2 class="section-title">2. System &amp; TDH</h2>' +
      '<div class="field-grid">' +
      fld('Static lift (m)', 'in-static', state.staticM) +
      fld('Pipe length (m)', 'in-len', state.lengthM) +
      fld('Pipe ID (mm)', 'in-id', state.idMm) +
      '<label class="field span-2"><span>Pipe material / ks</span><select id="in-mat">' + mats + '</select></label>' +
      fld('Custom ks (mm)', 'in-kcustom', state.kCustom) +
      fld('Suction pressure (bar g)', 'in-psuc', state.pSuc) +
      fld('Discharge pressure (bar g)', 'in-pdis', state.pDis) +
      fld('Specific gravity', 'in-sg', state.sg) +
      fld('Water temp (°C)', 'in-temp', state.tempC) +
      fld('ΣK minor losses', 'in-sumk', state.sumK) +
      '</div>' +
      '<p class="note-line">Fitting presets add into ΣK. Published K values differ between tables. ⚠</p>' +
      fits +
      '<div class="btn-row"><button type="button" class="btn btn-sm" id="btn-sumk">Set ΣK from fittings</button></div></section>' +

      '<section class="panel"><h2 class="section-title">3. NPSHa</h2>' +
      '<div class="field-grid">' +
      fld('Site elevation (m)', 'in-elev', state.elevM) +
      fld('Static suction head (m)', 'in-sh', state.suctionHead) +
      fld('Suction friction loss (m)', 'in-sloss', state.suctionLoss) +
      fld('Pump NPSHr (m)', 'in-npshr', state.npshr) +
      '</div>' +
      '<p class="note-line">Flooded suction is positive. Suction lift is negative. Leave NPSHr blank to use the curve BEP value if one is stored. Vapour pressure is for water. ⚠</p></section>' +

      '<section class="panel"><h2 class="section-title">4. Pump curve &amp; duty</h2>' +
      '<label class="field span-2"><span>Curve</span><select id="in-curve">' + curves + '</select></label>' +
      '<p class="note-line" id="curve-note"></p>' +
      '<div class="slider-row"><span>VFD %</span><input id="in-speed" type="range" min="50" max="100" step="1" value="' + esc(state.speedPct) + '"><span id="speed-val">' + esc(state.speedPct) + '%</span></div>' +
      '<div class="slider-row"><span>Trim %</span><input id="in-trim" type="range" min="70" max="100" step="1" value="' + esc(state.trimPct) + '"><span id="trim-val">' + esc(state.trimPct) + '%</span></div>' +
      '<p class="note-line">Speed uses Q∝N, H∝N², P∝N³. Impeller trim uses the same ratios with diameter and is less accurate. ⚠</p>' +
      '<div id="chart" class="svg-box" style="margin-top:8px"></div>' +
      '<p class="note-line" id="duty-readout"></p></section>' +

      '<div id="warns"></div>' +
      '<section class="panel"><h2 class="section-title">Results</h2><div class="kpi" id="kpi"></div></section>' +

      '<section class="panel"><h2 class="section-title">5. Custom 3-point curve</h2>' +
      '<div class="field-grid">' +
      '<label class="field span-2"><span>Pump name</span><input id="in-cname" type="text" value="' + esc(state.customName) + '"></label>' +
      fld('Rated rpm', 'in-crpm', state.customRpm) +
      fld('Impeller (mm)', 'in-cimp', state.customImp) +
      fld('Shut-off head (m)', 'in-cso', state.shutoff) +
      fld('BEP flow (L/s)', 'in-cbq', state.bepQ) +
      fld('BEP head (m)', 'in-cbh', state.bepH) +
      fld('BEP efficiency (%)', 'in-ceff', state.bepEff) +
      fld('BEP NPSHr (m)', 'in-cnp', state.bepNpshr) +
      fld('Runout flow (L/s)', 'in-crq', state.runQ) +
      fld('Runout head (m)', 'in-crh', state.runH) +
      '</div>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn btn-sm" id="btn-save-curve">Save curve</button>' +
      '<button type="button" class="btn btn-sm" id="btn-export">Export JSON</button>' +
      '<label class="btn btn-sm">Import JSON<input id="in-import" type="file" accept="application/json,.json" hidden></label>' +
      '</div><p class="note-line" id="curve-msg"></p></section>' +

      '<section class="panel sources"><h2 class="section-title">Sources</h2>' +
      '<p>Figures are written in our own words from these references. Generic curves are examples, not maker data. ⚠ marks a range or a job-dependent guide.</p><ol>' +
      D.SOURCES.map(function (s) { return '<li><b>[' + s.id + ']</b> ' + esc(s.t) + ' <a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>'; }).join('') +
      '</ol></section>';

    bindSizing();
    updateResults();
  }

  function opt(v, label, cur) {
    return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>';
  }
  function fld(label, id, val) {
    return '<label class="field"><span>' + label + '</span><input id="' + id + '" type="number" inputmode="decimal" step="any" value="' + esc(val) + '"></label>';
  }

  function bindSizing() {
    function grab() {
      state.q = val('in-q'); state.staticM = val('in-static'); state.lengthM = val('in-len');
      state.idMm = val('in-id'); state.mat = $('in-mat').value; state.kCustom = val('in-kcustom');
      state.pSuc = val('in-psuc'); state.pDis = val('in-pdis'); state.sg = val('in-sg');
      state.tempC = val('in-temp'); state.sumK = val('in-sumk'); state.elevM = val('in-elev');
      state.suctionHead = val('in-sh'); state.suctionLoss = val('in-sloss'); state.npshr = val('in-npshr');
      state.fluid = $('in-fluid').value; state.curveId = $('in-curve').value;
      state.speedPct = $('in-speed').value; state.trimPct = $('in-trim').value;
      if ($('in-vel-id')) { state.velId = val('in-vel-id'); state.vel = val('in-vel'); }
      if ($('in-well-d')) state.wellD = val('in-well-d');
      if ($('in-well-l')) { state.wellL = val('in-well-l'); state.wellW = val('in-well-w'); }
      if ($('in-well-area')) state.wellArea = val('in-well-area');
      if ($('in-well-vol')) state.wellVol = val('in-well-vol');
      if ($('in-drop')) state.drop = val('in-drop');
      if ($('in-time')) state.timeS = val('in-time');
      if ($('in-fill')) state.fillS = val('in-fill');
      state.customName = $('in-cname').value; state.customRpm = val('in-crpm'); state.customImp = val('in-cimp');
      state.shutoff = val('in-cso'); state.bepQ = val('in-cbq'); state.bepH = val('in-cbh');
      state.bepEff = val('in-ceff'); state.bepNpshr = val('in-cnp'); state.runQ = val('in-crq'); state.runH = val('in-crh');
      document.querySelectorAll('[data-fit]').forEach(function (el) { state.fit[el.getAttribute('data-fit')] = L.num(el.value, 0); });
    }
    function val(id) { var el = $(id); return el ? el.value : ''; }

    $('view-sizing').querySelectorAll('input, select').forEach(function (el) {
      el.addEventListener('input', function () { grab(); updateResults(); });
      el.addEventListener('change', function () { grab(); updateResults(); });
    });
    document.querySelectorAll('[data-unit]').forEach(function (b) {
      b.onclick = function () {
        var q = designFlowLs();
        state.flowUnit = b.getAttribute('data-unit');
        state.q = state.flowUnit === 'm3h' ? String(L.lsToM3h(q)) : String(q);
        renderSizing();
      };
    });
    document.querySelectorAll('[data-helper]').forEach(function (b) {
      b.onclick = function () { state.helper = b.getAttribute('data-helper'); renderSizing(); };
    });
    document.querySelectorAll('[data-well]').forEach(function (b) {
      b.onclick = function () { state.wellShape = b.getAttribute('data-well'); renderSizing(); };
    });
    document.querySelectorAll('[data-vol-unit]').forEach(function (b) {
      b.onclick = function () {
        var next = b.getAttribute('data-vol-unit');
        var m3 = L.volumeToM3(state.wellVol, state.volUnit);
        state.volUnit = next;
        if (isFinite(m3)) state.wellVol = next === 'l' ? String(Math.round(m3 * 1000 * 100) / 100) : String(Math.round(m3 * 1000) / 1000);
        renderSizing();
      };
    });
    if ($('btn-drawdown-guide')) {
      $('btn-drawdown-guide').onclick = function () { jumpToDrawdownGuide(); };
    }
    document.querySelectorAll('[data-addfit]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-addfit');
        state.fit[id] = (state.fit[id] || 0) + 1;
        state.sumK = String(Math.round(fittingSum() * 100) / 100);
        renderSizing();
      };
    });
    $('btn-sumk').onclick = function () { state.sumK = String(Math.round(fittingSum() * 100) / 100); renderSizing(); };
    $('btn-apply-flow').onclick = function () {
      var q;
      if (state.helper === 'vel') q = L.flowFromVelocity(L.num(state.velId, 0), L.num(state.vel, 0));
      else q = helperWellFlows().qPumpLs;
      if (isFinite(q)) {
        state.q = state.flowUnit === 'm3h' ? String(Math.round(L.lsToM3h(q) * 100) / 100) : String(Math.round(q * 100) / 100);
        renderSizing();
      }
    };
    $('in-speed').oninput = function () { state.speedPct = this.value; $('speed-val').textContent = this.value + '%'; updateResults(); };
    $('in-trim').oninput = function () { state.trimPct = this.value; $('trim-val').textContent = this.value + '%'; updateResults(); };
    $('btn-save-curve').onclick = saveCustom;
    $('btn-export').onclick = exportJson;
    $('in-import').onchange = importJson;
  }

  function saveCustom() {
    var parsed = L.parseCurve({
      schema: D.SCHEMA, name: state.customName || 'Custom curve', rpm: state.customRpm, impeller_mm: state.customImp,
      shutoff_h_m: state.shutoff, bep_q_ls: state.bepQ, bep_h_m: state.bepH, bep_eff_pct: state.bepEff,
      bep_npshr_m: state.bepNpshr, runout_q_ls: state.runQ, runout_h_m: state.runH
    });
    if (!parsed.ok) { $('curve-msg').textContent = parsed.error; return; }
    var list = loadCurves();
    list.push(parsed.curve);
    saveCurves(list);
    state.curveId = parsed.curve.id;
    renderSizing();
  }
  function exportJson() {
    var c = currentCurve();
    var blob = new Blob([JSON.stringify(L.curveToJson(c), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (c.name || 'pump-curve').replace(/[^\w.-]+/g, '_') + '.json';
    a.click();
  }
  function importJson(ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = L.parseCurve(JSON.parse(reader.result));
        if (!parsed.ok) { $('curve-msg').textContent = parsed.error; return; }
        var list = loadCurves();
        list.push(parsed.curve);
        saveCurves(list);
        state.curveId = parsed.curve.id;
        renderSizing();
      } catch (e) { $('curve-msg').textContent = 'Could not read that JSON file.'; }
    };
    reader.readAsText(file);
  }

  function updateResults() {
    var r = compute();
    var helper = $('helper-out');
    if (helper) {
      if (state.helper === 'vel') helper.textContent = 'Helper: ' + fmt(L.flowFromVelocity(L.num(state.velId, 0), L.num(state.vel, 0)), 2) + ' L/s';
      else if (state.helper === 'well') {
        var flows = helperWellFlows();
        if (flows.corrected) {
          helper.textContent = 'Helper: inflow ' + fmt(flows.qInLs, 2) + ' L/s · true pump flow ' +
            fmt(flows.qPumpLs, 2) + ' L/s (drawdown ' + fmt(flows.qAppLs, 2) + ' L/s plus fill).';
        } else {
          helper.textContent = 'Helper: ' + fmt(flows.qPumpLs, 2) + ' L/s from the drawdown.';
        }
      } else helper.textContent = '';
    }
    var note = $('curve-note');
    if (note) note.textContent = (r.curve.note || '') + (r.curve.generic ? ' Generic example. ⚠' : '');
    var vchk = L.velocityCheck(r.td.v, state.fluid);
    var band = L.bepBand(r.curve);
    var inBand = r.duty.ok && r.duty.qLs >= band.lo && r.duty.qLs <= band.hi;
    var npshr = r.npshr;
    var npOk = isFinite(npshr) ? r.np.npsha > npshr : null;
    var kpi = $('kpi');
    if (kpi) {
      kpi.innerHTML =
        cell('Duty flow', r.duty.ok ? fmt(r.duty.qLs, 2) + ' L/s · ' + fmt(L.lsToM3h(r.duty.qLs), 1) + ' m³/h' : 'No intersection') +
        cell('Duty head', r.duty.ok ? fmt(r.duty.hM, 2) + ' m' : '—') +
        cell('TDH at duty', fmt(r.td.tdhM, 2) + ' m') +
        cell('Static / friction / minor', fmt(r.td.staticM, 2) + ' / ' + fmt(r.td.frictionM, 2) + ' / ' + fmt(r.td.minorM, 2) + ' m') +
        cell('Pipe velocity', fmt(r.td.v, 2) + ' m/s', vchk.status === 'ok' ? 'good' : (vchk.status === 'low' || vchk.status === 'high' ? 'poor' : '')) +
        cell('NPSHa vs NPSHr', fmt(r.np.npsha, 2) + ' / ' + (isFinite(npshr) ? fmt(npshr, 2) : '—') + ' m', npOk === false ? 'poor' : (npOk ? 'good' : '')) +
        cell('Hydraulic power', fmt(r.hyd, 2) + ' kW') +
        cell('Shaft power', isFinite(r.shaft) ? fmt(r.shaft, 2) + ' kW' : 'Need efficiency') +
        cell('Next IEC motor', r.motor != null ? r.motor + ' kW' : '—') +
        cell('BEP band', fmt(band.lo, 1) + '–' + fmt(band.hi, 1) + ' L/s', r.duty.ok ? (inBand ? 'good' : 'fair') : '');
    }
    var warns = [];
    if (!r.duty.ok) warns.push(r.duty.reason);
    if (vchk.status !== 'ok' && vchk.status !== 'info') warns.push(vchk.text);
    else if (vchk.status === 'info') warns.push(vchk.text);
    if (npOk === false) warns.push('NPSHa is below NPSHr — cavitation risk. Raise the wet-well level, shorten the suction, or pick a pump with a lower NPSHr.');
    else if (npOk && isFinite(npshr) && r.np.npsha < npshr * 1.3) warns.push('NPSHa is only a little above NPSHr. HI notes often want a larger margin. ⚠');
    if (r.duty.ok && !inBand) warns.push('Duty is outside the 70–120% BEP band used here as the preferred operating region. ⚠');
    if (r.ratio < 1) warns.push('Curve scaled to ' + Math.round(r.ratio * 100) + '% of rated speed/diameter.');
    var readout = $('duty-readout');
    if (readout) {
      readout.textContent = r.duty.ok
        ? 'Duty point: ' + fmt(r.duty.qLs, 2) + ' L/s · ' + fmt(L.lsToM3h(r.duty.qLs), 1) + ' m³/h · ' + fmt(r.duty.hM, 2) + ' m'
        : 'No duty intersection on this curve.';
    }
    var box = $('warns');
    if (box) box.innerHTML = warns.length ? '<div class="warn-box">' + warns.map(esc).join('<br>') + '</div>' : '<div class="ok-box">Duty point found. Check the maker curve before ordering.</div>';
    window.PumpChart.draw($('chart'), {
      curve: r.curve, sys: r.sys, duty: r.duty,
      overlay: r.ratio === 1 ? null : r.curve
    });
    if (r.ratio !== 1) {
      window.PumpChart.draw($('chart'), { curve: r.base, sys: r.sys, duty: r.duty, overlay: r.curve });
    }
    fillPrint(r, vchk, band);
  }

  function cell(k, v, cls) {
    return '<div><b>' + k + '</b><span class="' + (cls || '') + '">' + v + '</span></div>';
  }

  function fillPrint(r, vchk, band) {
    var sheet = $('print-sheet');
    sheet.innerHTML =
      '<div class="ps-header"><div><div class="ps-title">Pump sizing report</div><div>Guidance only — check the maker curve and the site survey.</div></div><div>DJK</div></div>' +
      '<div class="ps-grid"><div class="ps-card"><h2>Duty</h2>' +
      (r.duty.ok ? fmt(r.duty.qLs, 2) + ' L/s · ' + fmt(L.lsToM3h(r.duty.qLs), 1) + ' m³/h · ' + fmt(r.duty.hM, 2) + ' m' : 'No duty intersection') +
      '</div><div class="ps-card"><h2>Curve</h2>' + esc(r.curve.name) + (r.ratio !== 1 ? ' · scaled ' + Math.round(r.ratio * 100) + '%' : '') + '</div></div>' +
      '<div class="ps-card"><h2>TDH breakdown</h2><table><tr><th>Static</th><th>Friction</th><th>Minor</th><th>Pressure</th><th>TDH</th></tr><tr>' +
      '<td>' + fmt(r.td.staticM, 2) + ' m</td><td>' + fmt(r.td.frictionM, 2) + ' m</td><td>' + fmt(r.td.minorM, 2) + ' m</td><td>' + fmt(r.td.pressureM, 2) + ' m</td><td>' + fmt(r.td.tdhM, 2) + ' m</td></tr></table></div>' +
      '<div class="ps-grid"><div class="ps-card"><h2>Velocity</h2>' + fmt(r.td.v, 2) + ' m/s. ' + esc(vchk.text) + '</div>' +
      '<div class="ps-card"><h2>NPSH</h2>NPSHa ' + fmt(r.np.npsha, 2) + ' m · NPSHr ' + (isFinite(r.npshr) ? fmt(r.npshr, 2) : '—') + ' m</div></div>' +
      '<div class="ps-grid"><div class="ps-card"><h2>Power</h2>Hydraulic ' + fmt(r.hyd, 2) + ' kW · shaft ' + (isFinite(r.shaft) ? fmt(r.shaft, 2) + ' kW' : 'need efficiency') + ' · next IEC ' + (r.motor != null ? r.motor + ' kW' : '—') + '</div>' +
      '<div class="ps-card"><h2>BEP band</h2>' + fmt(band.lo, 1) + '–' + fmt(band.hi, 1) + ' L/s (70–120% of BEP flow) ⚠</div></div>' +
      '<div class="ps-card"><h2>Curves</h2><div id="print-chart"></div></div>' +
      '<div class="ps-foot"><span>Pump Sizing, Curves &amp; Field Guide</span><span>DJK</span></div>';
    window.PumpChart.draw($('print-chart'), { curve: r.ratio === 1 ? r.curve : r.base, sys: r.sys, duty: r.duty, overlay: r.ratio === 1 ? null : r.curve });
  }

  function renderTypes() {
    var host = $('view-types');
    host.innerHTML =
      '<section class="panel"><h2 class="section-title">Type selector</h2>' +
      '<div class="field-grid">' +
      sel('Fluid', 'sel-fluid', state.selFluid, [['clean', 'Clean water'], ['sewage', 'Raggy / unscreened sewage'], ['sludge', 'Sludge / viscous'], ['dose', 'Chemical dosing'], ['slurry', 'Abrasive slurry']]) +
      sel('Solids', 'sel-solids', state.selSolids, [['none', 'None / clean'], ['small', 'Small solids'], ['rags', 'Rags / wipes'], ['grit', 'Grit / abrasive']]) +
      sel('Flow range', 'sel-flow', state.selFlow, [['low', 'Low'], ['mid', 'Medium'], ['high', 'High']]) +
      sel('Head range', 'sel-head', state.selHead, [['low', 'Low'], ['mid', 'Medium'], ['high', 'High']]) +
      sel('Suction', 'sel-lift', state.selLift, [['flooded', 'Flooded / wet well'], ['low', 'Small suction lift'], ['high', 'High suction lift']]) +
      '</div><p class="note-line">A shortlist for the conversation with the supplier. It is not a selection.</p></section>' +
      '<section class="panel" id="type-out"></section>';
    ['sel-fluid', 'sel-solids', 'sel-flow', 'sel-head', 'sel-lift'].forEach(function (id) {
      $(id).onchange = function () {
        state.selFluid = $('sel-fluid').value; state.selSolids = $('sel-solids').value;
        state.selFlow = $('sel-flow').value; state.selHead = $('sel-head').value; state.selLift = $('sel-lift').value;
        showTypes();
      };
    });
    showTypes();
  }
  function sel(label, id, cur, pairs) {
    return '<label class="field"><span>' + label + '</span><select id="' + id + '">' +
      pairs.map(function (p) { return opt(p[0], p[1], cur); }).join('') + '</select></label>';
  }
  function showTypes() {
    var rec = L.recommend({ fluid: state.selFluid, solids: state.selSolids, flow: state.selFlow, head: state.selHead, lift: state.selLift });
    var html = rec.length ? rec.map(function (r) {
      var t = r.type;
      return '<div class="card-type"><h3>' + esc(t.name) + '</h3><p><b>Pros.</b> ' + esc(t.pros) + '</p><p><b>Watch-outs.</b> ' + esc(t.watch) + '</p><p><b>Typical UK use.</b> ' + esc(t.uk) + '</p></div>';
    }).join('') : '<p>No close match. Change the fluid or the suction condition.</p>';
    $('type-out').innerHTML = '<h2 class="section-title">Suggested types</h2>' + html;
  }

  function renderGuide() {
    var ticks = loadSurvey();
    var G = window.PumpGuide;
    $('view-guide').innerHTML =
      '<p class="note-line guide-jump"><a href="#acronyms">Acronyms &amp; Glossary</a> — expansions of TDH, NPSH, BEP and the other shorthand on these tabs.</p>' +
      '<section class="panel"><h2 class="section-title">Operator site-survey checklist</h2>' +
      '<ul class="kit-list">' + D.SURVEY.map(function (item, i) {
        return '<li><label><input type="checkbox" data-sv="' + i + '"' + (ticks[i] ? ' checked' : '') + '><span>' + esc(item) + '</span></label></li>';
      }).join('') + '</ul>' +
      '<div class="btn-row"><button type="button" class="btn btn-sm" id="btn-survey-reset">Reset ticks</button></div></section>' +
      '<section class="panel"><h2 class="section-title">Walkthrough</h2>' +
      '<div class="card-type"><h3>Flow rate and wet-well drawdown</h3><p>Pipe flow is area times velocity. A drawdown test is the volume pumped divided by the time. Stop the inflow if you can, or note that inflow makes the measured flow look smaller than the pump flow.</p><div class="fig">' + G.figFlow() + '</div></div>' +
      '<div class="card-type"><h3>Bernoulli, in plain terms</h3><p>The pump has to cover elevation, any pressure difference, and the head lost in the pipe and fittings. Static head stays put. Friction and minor losses climb as flow climbs — that is the system curve.</p><div class="fig">' + G.figBernoulli() + '</div></div>' +
      '<div class="card-type"><h3>How to read a pump curve</h3><p>Head falls as flow rises. The duty point is where the pump curve meets the system curve. Stay near BEP. Efficiency, power and NPSHr come from the maker sheet. A VFD drops the curve; two pumps in parallel add flow at the same head.</p><div class="fig">' + G.figCurve() + '</div></div>' +
      '<div class="card-type"><h3>Wet-well and pipework essentials</h3><p>Submersibles sit on a duckfoot and lift out on guide rails. Claws and pedestals are maker-specific. On a dry-well suction, an eccentric reducer is fitted flat-on-top so air is not trapped. Put an NRV and an isolation valve on the discharge. Air release or air-vacuum valves go at high points: sewage valves are the long-body type, clean-water valves are shorter.</p><div class="fig">' + G.figWell() + '</div></div></section>' +
      '<section class="panel" id="drawdown-guide"><h2 class="section-title">How to run a wet-well drawdown test</h2>' +
      '<p class="note-line" style="margin-top:0">A short field method for the Drawdown helper on Sizing &amp; Curves. Stay on the surface. A wet well is a confined space.</p>' +
      '<ol class="step-list">' +
      '<li><b>Measure from the surface.</b> Never enter the wet well — confined-space hazard. Use a site drawing, a tape or a laser from the hatch, and pick a test band above any benching or taper where the walls are straight.</li>' +
      '<li><b>Time the fill if inflow cannot be stopped.</b> Turn the pump off and time how long the level rises across your chosen height, from the ultrasonic or radar display or a visible mark. That is the fill time.</li>' +
      '<li><b>Time the pump-down.</b> Start the pump, let it settle for a few seconds, then time the drop across the exact same height.</li>' +
      '<li><b>Enter the numbers and repeat.</b> Put them into the Drawdown helper and run 2–3 repeats to catch fluctuating inflow or partial ragging.</li>' +
      '</ol>' +
      '<p class="note-line">Circular, rectangular, plan area and known volume all work in the helper. Leave fill time blank if the inflow was isolated.</p></section>' +
      '<section class="panel"><h2 class="section-title">Points of failure</h2>' +
      D.FAULTS.map(function (f) { return '<div class="pitfall"><h3>' + esc(f.t) + '</h3><p>' + esc(f.d) + '</p></div>'; }).join('') + '</section>' +
      '<section class="panel sources"><h2 class="section-title">OEM CAD and exploded parts</h2>' +
      '<p>Free OEM 3D downloads are usually the outer layout envelope: overall size, flanges and lifting points. Exploded views and spare-part numbers live in the spare-parts PDF or the service manual, not in the STEP file. Use the official portals below, then open the documents for the exact type and impeller.</p><ol>' +
      D.OEM.map(function (o) { return '<li><a href="' + o.url + '" target="_blank" rel="noopener">' + esc(o.name) + '</a> — ' + esc(o.note) + '</li>'; }).join('') +
      '</ol></section>' +
      '<section class="panel" id="acronyms"><h2 class="section-title">Acronyms &amp; Glossary</h2>' +
      '<p class="note-line">Plain-English expansions of the shorthand used on Sizing &amp; Curves, Type Selector and this Field Guide.</p>' +
      '<dl class="gloss">' + D.GLOSSARY.map(function (g) {
        return '<div class="gloss-row"><dt>' + esc(g.a) + '</dt><dd><span class="gloss-exp">' + esc(g.e) + '.</span> ' + esc(g.d) + '</dd></div>';
      }).join('') + '</dl></section>';
    $('view-guide').querySelectorAll('[data-sv]').forEach(function (el) {
      el.onchange = function () {
        var map = loadSurvey();
        map[el.getAttribute('data-sv')] = el.checked;
        saveSurvey(map);
      };
    });
    $('btn-survey-reset').onclick = function () { saveSurvey({}); renderGuide(); };
  }

  function showTab(name) {
    ['sizing', 'types', 'guide'].forEach(function (t) {
      var view = $('view-' + t);
      view.hidden = t !== name;
    });
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function jumpToDrawdownGuide() {
    showTab('guide');
    var card = $('drawdown-guide');
    if (!card) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  document.querySelectorAll('.tab-btn').forEach(function (b) {
    b.onclick = function () { showTab(b.getAttribute('data-tab')); };
  });
  $('btn-reset').onclick = function () { state = defaultState(); renderSizing(); renderTypes(); };
  $('btn-print').onclick = function () { updateResults(); window.print(); };

  renderSizing();
  renderTypes();
  renderGuide();
  showTab('sizing');

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
