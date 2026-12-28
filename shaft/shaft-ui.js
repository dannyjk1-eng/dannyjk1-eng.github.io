/* shaft-ui.js — state, localStorage, live drawing and print. */
(function () {
  'use strict';
  var L = window.ShaftLogic, D = window.SHAFT_DATA, Draw = window.ShaftDrawing;
  var KEY = 'shaft-builder-state-v1';
  var state = load();

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.title === 'Pump Impeller Sleeve') parsed.title = 'Stepped Shaft';
        return Object.assign(L.defaultState(), parsed);
      }
    } catch (e) { /* ignore */ }
    return L.defaultState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  function fillSelect(sel, items, value) {
    sel.innerHTML = items.map(function (it) {
      return '<option value="' + esc(it.v) + '"' + (String(it.v) === String(value) ? ' selected' : '') + '>' + esc(it.t) + '</option>';
    }).join('');
  }

  function bindHeader() {
    $('in-title').value = state.title;
    $('in-drg').value = state.drawingNo;
    $('in-rev').value = state.rev;
    fillSelect($('in-mat'), D.MATERIALS.map(function (m) { return { v: m.id, t: m.name }; }), state.materialId);
    $('in-rho').value = state.customRho;
    $('fld-rho').hidden = state.materialId !== 'custom';
    $('in-face').value = state.facingAllow;
    $('in-bore-on').checked = !!state.boreOn;
    $('in-bore-d').value = state.boreD;
    fillSelect($('in-bore-fit'), [{ v: '', t: 'None' }].concat(D.FIT_CLASSES.filter(function (c) { return c[0] === c[0].toUpperCase(); }).map(function (c) { return { v: c, t: c }; })), state.boreFit);
    $('in-key-on').checked = !!state.keyOn;
    $('in-key-where').value = state.keyWhere;
    $('in-key-len').value = state.keyLen;
    $('in-key-from').value = state.keyFrom;
    $('in-fit-d').value = state.fitDia;
    fillSelect($('in-fit-cls'), D.FIT_CLASSES.map(function (c) { return { v: c, t: c }; }), state.fitCls);
    fillSelect($('in-fit-pair'), D.PREFERRED_FITS.map(function (f) { return { v: f.fit, t: f.fit + ' · ' + f.name }; }), state.fitPair);
    $('bore-fields').hidden = !state.boreOn;
    $('key-fields').hidden = !state.keyOn;
    $('fld-key-step').hidden = state.keyWhere !== 'shaft';
    fillSelect($('in-key-step'), state.steps.map(function (s, i) { return { v: String(i), t: 'S' + (i + 1) + ' · ' + (s.name || 'Step') }; }), String(state.keyStep || 0));
  }

  function stepHtml(s, i) {
    var pitches = L.pitchesFor(L.num(s.threadD || s.dia));
    var pitchOpts = '<option value="">Pitch</option>' + pitches.map(function (p) {
      return '<option value="' + p + '"' + (String(s.threadP) === String(p) ? ' selected' : '') + '>' + p + ' mm</option>';
    }).join('');
    var fitOpts = '<option value="">No fit</option>' + D.FIT_CLASSES.filter(function (c) { return c[0] === c[0].toLowerCase(); }).map(function (c) {
      return '<option value="' + c + '"' + (s.fit === c ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    return '<article class="step-card" data-i="' + i + '">' +
      '<h3>S' + (i + 1) + ' · ' + esc(s.name || 'Step') + '</h3>' +
      '<div class="field-grid">' +
        '<label class="field"><span>Name</span><input type="text" data-k="name" value="' + esc(s.name) + '" maxlength="30"></label>' +
        '<label class="field"><span>Fit (optional)</span><select data-k="fit">' + fitOpts + '</select></label>' +
        '<label class="field"><span>Diameter (mm)</span><input type="number" data-k="dia" inputmode="decimal" step="any" value="' + esc(s.dia) + '"></label>' +
        '<label class="field"><span>Length (mm)</span><input type="number" data-k="len" inputmode="decimal" step="any" value="' + esc(s.len) + '"></label>' +
        '<label class="field"><span>Chamfer left (mm)</span><input type="number" data-k="chamferL" inputmode="decimal" step="any" value="' + esc(s.chamferL) + '"></label>' +
        '<label class="field"><span>Chamfer right (mm)</span><input type="number" data-k="chamferR" inputmode="decimal" step="any" value="' + esc(s.chamferR) + '"></label>' +
        '<label class="field"><span>Fillet left R (mm)</span><input type="number" data-k="filletL" inputmode="decimal" step="any" value="' + esc(s.filletL) + '"></label>' +
        '<label class="field"><span>Fillet right R (mm)</span><input type="number" data-k="filletR" inputmode="decimal" step="any" value="' + esc(s.filletR) + '"></label>' +
      '</div>' +
      '<label class="check-line"><input type="checkbox" data-k="circlip"' + (s.circlip ? ' checked' : '') + '><span>Circlip groove (DIN 471 if listed)</span></label>' +
      '<div class="field-grid three"' + (s.circlip ? '' : ' hidden') + ' data-show="circlip">' +
        '<label class="field"><span>Groove Ø (mm)</span><input type="number" data-k="circlipD2" inputmode="decimal" step="any" value="' + esc(s.circlipD2) + '"></label>' +
        '<label class="field"><span>Width (mm)</span><input type="number" data-k="circlipW" inputmode="decimal" step="any" value="' + esc(s.circlipW) + '"></label>' +
        '<label class="field"><span>From step left (mm)</span><input type="number" data-k="circlipFrom" inputmode="decimal" step="any" value="' + esc(s.circlipFrom) + '"></label>' +
      '</div>' +
      '<label class="check-line"><input type="checkbox" data-k="thread"' + (s.thread ? ' checked' : '') + '><span>Metric thread</span></label>' +
      '<div class="field-grid three"' + (s.thread ? '' : ' hidden') + ' data-show="thread">' +
        '<label class="field"><span>Major Ø (mm)</span><input type="number" data-k="threadD" inputmode="decimal" step="any" value="' + esc(s.threadD) + '"></label>' +
        '<label class="field"><span>Pitch</span><select data-k="threadP">' + pitchOpts + '</select></label>' +
        '<label class="field"><span>Thread length (mm)</span><input type="number" data-k="threadLen" inputmode="decimal" step="any" value="' + esc(s.threadLen) + '"></label>' +
      '</div>' +
      '<label class="check-line"><input type="checkbox" data-k="undercut"' + (s.undercut ? ' checked' : '') + '><span>Thread undercut (user-entered or DIN 76 ⚠)</span></label>' +
      '<div class="field-grid"' + (s.undercut ? '' : ' hidden') + ' data-show="undercut">' +
        '<label class="field"><span>Undercut Ø (mm)</span><input type="number" data-k="underDia" inputmode="decimal" step="any" value="' + esc(s.underDia) + '"></label>' +
        '<label class="field"><span>Width (mm)</span><input type="number" data-k="underW" inputmode="decimal" step="any" value="' + esc(s.underW) + '"></label>' +
      '</div>' +
      '<div class="step-tools">' +
        '<button type="button" class="btn btn-sm" data-act="up"' + (i === 0 ? ' disabled' : '') + '>Move up</button>' +
        '<button type="button" class="btn btn-sm" data-act="down"' + (i === state.steps.length - 1 ? ' disabled' : '') + '>Move down</button>' +
        '<button type="button" class="btn btn-sm" data-act="fill-clip">Fill DIN 471</button>' +
        '<button type="button" class="btn btn-sm" data-act="fill-und">Fill DIN 76 ⚠</button>' +
        '<button type="button" class="btn btn-sm" data-act="del"' + (state.steps.length < 2 ? ' disabled' : '') + '>Remove</button>' +
      '</div></article>';
  }

  function renderSteps() {
    $('step-list').innerHTML = state.steps.map(stepHtml).join('');
  }

  function readHeader() {
    state.title = $('in-title').value;
    state.drawingNo = $('in-drg').value;
    state.rev = $('in-rev').value;
    state.materialId = $('in-mat').value;
    state.customRho = $('in-rho').value;
    state.facingAllow = $('in-face').value;
    state.boreOn = $('in-bore-on').checked;
    state.boreD = $('in-bore-d').value;
    state.boreFit = $('in-bore-fit').value;
    state.keyOn = $('in-key-on').checked;
    state.keyWhere = $('in-key-where').value;
    state.keyStep = Number($('in-key-step').value) || 0;
    state.keyLen = $('in-key-len').value;
    state.keyFrom = $('in-key-from').value;
    state.fitDia = $('in-fit-d').value;
    state.fitCls = $('in-fit-cls').value;
    state.fitPair = $('in-fit-pair').value;
  }

  function renderResults() {
    var model = L.analyse(state);
    $('part-title').textContent = state.title || 'Turned part';
    var box = $('warn-box');
    box.innerHTML = model.errors.map(function (e) { return '<div class="banner banner-err">' + esc(e) + '</div>'; }).join('') +
      model.warnings.map(function (w) { return '<div class="banner banner-warn">' + esc(w) + '</div>'; }).join('');

    var rows = '<thead><tr><th>STEP</th><th>SIZE</th><th>FEATURE</th></tr></thead><tbody>';
    rows += '<tr><td>Material</td><td colspan="2">' + esc(model.mat.name) + (model.mat.flag ? ' ⚠' : '') + '</td></tr>';
    rows += '<tr><td>Through-bore</td><td colspan="2">' + (model.boreOn ? ('Ø' + L.fmt(model.boreD, 2) + (model.boreFit ? ' ' + esc(model.boreFit) : '')) : 'None') + '</td></tr>';
    rows += '<tr><td>Keyway</td><td colspan="2">' + (model.key ? esc(model.key.label) + ' · ' + (model.key.where === 'bore' ? 'in bore' : 'on shaft') : 'None') + '</td></tr>';
    model.steps.forEach(function (s) {
      var size = 'Ø' + L.fmt(s.dia, 2) + (s.fit ? ' ' + s.fit : '') + ' × ' + L.fmt(s.len, 1) + ' mm';
      if (s.thread) size = 'M' + L.fmt(s.threadD, 0) + ' × ' + L.fmt(s.threadP, 2) + ' × ' + L.fmt(s.threadLen || s.len, 1) + ' mm';
      var feat = [];
      if (s.chamferL) feat.push('C' + L.fmt(s.chamferL, 1) + ' left');
      if (s.chamferR) feat.push('C' + L.fmt(s.chamferR, 1) + ' right');
      if (s.filletL) feat.push('R' + L.fmt(s.filletL, 1) + ' fillet');
      if (s.circlip) feat.push('Circlip Ø' + L.fmt(s.circlipD2, 2) + ' × ' + L.fmt(s.circlipW, 2));
      if (s.undercut) feat.push('Undercut');
      if (s.fitLim) feat.push(L.fmtMm(s.fitLim.min) + '–' + L.fmtMm(s.fitLim.max) + ' mm');
      rows += '<tr><td>S' + (s.i + 1) + ' · ' + esc(s.name) + '</td><td>' + esc(size) + '</td><td>' + esc(feat.join(' · ') || '—') + '</td></tr>';
    });
    rows += '</tbody>';
    $('sum-table').innerHTML = rows;
    $('st-len').textContent = L.fmt(model.overall, 1) + ' mm';
    $('st-blank').textContent = (Number.isFinite(model.blankD) ? 'Ø' + L.fmt(model.blankD, 0) + ' × ' + L.fmt(model.blankL, 0) + ' mm' : '—');
    $('st-mass').textContent = Number.isFinite(model.finishedKg) ? L.fmt(model.finishedKg, 2) + ' kg' : '—';
    $('blank-note').textContent = (model.blankNote || '') + (Number.isFinite(model.blankKg) ? ' Blank mass ' + L.fmt(model.blankKg, 2) + ' kg.' : '');
    $('key-note').textContent = model.key ? ('BS 4235 for over ' + model.key.over + ' to ' + model.key.incl + ' mm: b ' + model.key.b + ' × h ' + model.key.h + ', shaft t1 ' + model.key.t1 + ', hub t2 ' + model.key.t2 + ' mm.') : '';

    var fit = L.classLimits(L.num(state.fitDia), state.fitCls);
    var pair = L.fitCalc(L.num(state.fitDia), state.fitPair);
    var live = '';
    if (fit.error) live += '<div><div class="k">CLASS</div><div class="v">' + esc(fit.error) + '</div></div>';
    else live += '<div><div class="k">' + esc(fit.cls) + ' LIMITS</div><div class="v">' + L.fmtMm(fit.min) + ' – ' + L.fmtMm(fit.max) + ' mm</div></div>';
    if (pair.error) live += '<div><div class="k">PAIR</div><div class="v">' + esc(pair.error) + '</div></div>';
    else live += '<div><div class="k">' + esc(pair.fit) + ' · ' + esc(pair.type) + '</div><div class="v">Hole ' + L.fmtMm(pair.hole.min) + '–' + L.fmtMm(pair.hole.max) + '<br>Shaft ' + L.fmtMm(pair.shaft.min) + '–' + L.fmtMm(pair.shaft.max) + '</div></div>';
    $('fit-live').innerHTML = live;

    var svg = Draw.render(model, state);
    $('svg-host').innerHTML = svg;
    $('print-sheet').innerHTML = '<div class="ps-meta"><b>' + esc(state.title) + '</b> · ' + esc(model.mat.name) +
      ' · Overall ' + L.fmt(model.overall, 1) + ' mm · Blank Ø' + L.fmt(model.blankD, 0) + ' × ' + L.fmt(model.blankL, 0) +
      ' mm · Finished ' + L.fmt(model.finishedKg, 2) + ' kg · DJK</div>' + svg;
    return model;
  }

  function refresh(rebuildSteps) {
    bindHeader();
    if (rebuildSteps) renderSteps();
    renderResults();
    save();
  }

  function onHeader() {
    readHeader();
    $('fld-rho').hidden = state.materialId !== 'custom';
    $('bore-fields').hidden = !state.boreOn;
    $('key-fields').hidden = !state.keyOn;
    $('fld-key-step').hidden = state.keyWhere !== 'shaft';
    renderResults();
    save();
  }

  function wire() {
    ['in-title', 'in-drg', 'in-rev', 'in-mat', 'in-rho', 'in-face', 'in-bore-on', 'in-bore-d', 'in-bore-fit',
      'in-key-on', 'in-key-where', 'in-key-step', 'in-key-len', 'in-key-from', 'in-fit-d', 'in-fit-cls', 'in-fit-pair']
      .forEach(function (id) {
        $(id).addEventListener('input', onHeader);
        $(id).addEventListener('change', onHeader);
      });

    $('step-list').addEventListener('input', function (e) {
      var card = e.target.closest('.step-card');
      if (!card) return;
      var i = Number(card.getAttribute('data-i'));
      var k = e.target.getAttribute('data-k');
      if (!k || !state.steps[i]) return;
      if (e.target.type === 'checkbox') state.steps[i][k] = e.target.checked;
      else state.steps[i][k] = e.target.value;
      if (k === 'circlip' && e.target.checked) fillClip(i);
      if (k === 'thread' && e.target.checked) {
        if (!state.steps[i].threadD) state.steps[i].threadD = state.steps[i].dia;
        var ps = L.pitchesFor(L.num(state.steps[i].threadD));
        if (ps.length && !state.steps[i].threadP) state.steps[i].threadP = String(ps[0]);
        if (!state.steps[i].threadLen) state.steps[i].threadLen = state.steps[i].len;
      }
      refresh(true);
    });
    $('step-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var card = btn.closest('.step-card');
      var i = Number(card.getAttribute('data-i'));
      var act = btn.getAttribute('data-act');
      if (act === 'del' && state.steps.length > 1) state.steps.splice(i, 1);
      if (act === 'up' && i > 0) { var t = state.steps[i - 1]; state.steps[i - 1] = state.steps[i]; state.steps[i] = t; }
      if (act === 'down' && i < state.steps.length - 1) { var u = state.steps[i + 1]; state.steps[i + 1] = state.steps[i]; state.steps[i] = u; }
      if (act === 'fill-clip') fillClip(i);
      if (act === 'fill-und') fillUnd(i);
      refresh(true);
    });

    function addStep() { state.steps.push(L.emptyStep()); refresh(true); }
    $('btn-add').addEventListener('click', addStep);
    $('btn-add-2').addEventListener('click', addStep);
    $('btn-reset').addEventListener('click', function () { state = L.defaultState(); refresh(true); });
    function doPrint() { window.print(); }
    $('btn-print').addEventListener('click', doPrint);
    $('btn-print-2').addEventListener('click', doPrint);
    $('btn-fit').addEventListener('click', function () { $('fit-panel').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  function fillClip(i) {
    var s = state.steps[i];
    var row = L.circlipExt(L.num(s.dia));
    s.circlip = true;
    if (row) {
      s.circlipD2 = String(row.d2);
      s.circlipW = String(row.m);
      if (!s.circlipFrom) s.circlipFrom = String(Math.max(row.n, 0));
    }
  }
  function fillUnd(i) {
    var s = state.steps[i];
    var u = L.undercutFor(L.num(s.threadP), L.num(s.threadD || s.dia), 'A');
    s.undercut = true;
    if (u) { s.underDia = String(u.dg); s.underW = String(u.g2); }
  }

  function fillSources() {
    $('src-list').innerHTML = Object.keys(D.SOURCES).map(function (k) {
      var s = D.SOURCES[k];
      var link = s.u ? ' <a href="' + esc(s.u) + '" rel="noopener noreferrer">' + esc(s.u) + '</a>' : '';
      return '<li><b>' + esc(s.t) + '.</b> ' + esc(s.d) + link + '</li>';
    }).join('');
  }

  fillSources();
  wire();
  refresh(true);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
