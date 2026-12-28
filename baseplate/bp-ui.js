/* bp-ui.js — state, localStorage, drawing refresh, DXF / print / copy. */
(function () {
  'use strict';

  var Data = window.BaseplateData;
  var Logic = window.BaseplateLogic;
  var Drawing = window.BaseplateDrawing;
  var KEY = 'baseplate-designer-state-v1';

  var DEFAULTS = {
    part: 'flat',
    length: '320',
    width: '220',
    legHeight: '120',
    thickness: '12',
    insideRadius: '12',
    cornerMode: 'radius',
    cornerSize: '15',
    material: 's275',
    datum: 'corner',
    gussetA: '80',
    gussetB: '80',
    gussetT: '8',
    gussetCount: '2',
    gussetHole: '0',
    patterns: [
      { type: 'iec', frame: '132M', holeDia: '12', orient: 'A-length', centreX: '', centreY: '' },
      { type: 'slots', inset: '20', slotW: '14', slotL: '24', count: '4' }
    ]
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
      if (k === 'patterns' && Array.isArray(add.patterns)) base.patterns = add.patterns;
      else if (add[k] != null) base[k] = add[k];
    });
    return base;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function field(id, label, value, unit) {
    return '<label class="field"><span>' + label + '</span><span class="input-wrap">' +
      '<input type="number" inputmode="decimal" step="any" data-field="' + id + '" value="' + esc(value) + '">' +
      (unit ? '<span class="unit">' + unit + '</span>' : '') +
      '</span></label>';
  }

  function renderDims() {
    var html = '';
    html += field('length', 'Length', state.length, 'mm');
    html += field('width', state.part === 'flat' ? 'Width' : 'Base leg', state.width, 'mm');
    if (state.part !== 'flat') html += field('legHeight', 'Leg height', state.legHeight, 'mm');
    html += field('thickness', 'Thickness', state.thickness, 'mm');
    if (state.part !== 'flat') html += field('insideRadius', 'Inside R', state.insideRadius, 'mm');
    html += '<label class="field"><span>Corner</span><select data-field="cornerMode">' +
      '<option value="radius"' + (state.cornerMode === 'radius' ? ' selected' : '') + '>Radius</option>' +
      '<option value="chamfer"' + (state.cornerMode === 'chamfer' ? ' selected' : '') + '>Chamfer</option>' +
      '</select></label>';
    html += field('cornerSize', state.cornerMode === 'chamfer' ? 'Chamfer' : 'Corner R', state.cornerSize, 'mm');
    html += '<label class="field"><span>Material</span><select data-field="material">' +
      Data.MATERIALS.map(function (m) {
        return '<option value="' + m.id + '"' + (state.material === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>';
      }).join('') + '</select></label>';
    if (state.part === 'gusset') {
      html += field('gussetA', 'Gusset A', state.gussetA, 'mm');
      html += field('gussetB', 'Gusset B', state.gussetB, 'mm');
      html += field('gussetT', 'Gusset thk', state.gussetT, 'mm');
      html += field('gussetCount', 'Gussets', state.gussetCount, '');
      html += field('gussetHole', 'Gusset hole', state.gussetHole, 'mm');
    }
    $('dim-fields').innerHTML = html;
    var note = 'Length runs left to right. Datum A is the bottom-left corner or the centreline.';
    if (state.part !== 'flat') {
      note = 'L-bracket DXF is a flat pattern using a nominal inside-radius bend allowance. Base leg and leg height are outside sizes.';
    }
    $('part-note').textContent = note;
  }

  function patternSummary(p, i) {
    if (p.type === 'iec') {
      var fr = Data.frameById(p.frame);
      if (!fr) return 'IEC frame';
      var mark = fr.preferred ? '' : ' ⚠';
      return '4× Ø' + Logic.fmt(Logic.num(p.holeDia, fr.K), 1) + ' mm · A ' + fr.A + ' × B ' + fr.B + ' mm · ' + fr.bolt + mark;
    }
    if (p.type === 'grid') return p.nx + ' × ' + p.ny + ' holes · pitch ' + p.pitchX + ' × ' + p.pitchY + ' mm';
    if (p.type === 'pcd') return p.count + ' holes on Ø' + p.pcd + ' mm PCD';
    if (p.type === 'slots') return p.count + '× ' + p.slotW + ' × ' + p.slotL + ' mm slot · ' + p.inset + ' mm from edges';
    return 'Pattern ' + (i + 1);
  }

  function patternEditor(p, i) {
    var html = '<div class="pattern-card ' + esc(p.type) + '" data-pi="' + i + '">';
    html += '<div class="pattern-top"><strong>P' + (i + 1) + ' · ' + labelType(p.type) + '</strong>';
    html += '<button type="button" class="btn btn-sm" data-del="' + i + '">Remove</button></div>';
    html += '<p class="pattern-sum">' + esc(patternSummary(p, i)) + '</p>';
    html += '<div class="field-grid">';
    html += '<label class="field"><span>Type</span><select data-p="' + i + '" data-k="type">' +
      opt('iec', 'IEC motor foot', p.type) + opt('grid', 'Rectangular grid', p.type) +
      opt('pcd', 'PCD bolt circle', p.type) + opt('slots', 'Slotted hold-downs', p.type) +
      '</select></label>';
    if (p.type === 'iec') {
      html += '<label class="field"><span>Frame</span><select data-p="' + i + '" data-k="frame">' +
        Data.IEC_FRAMES.map(function (f) {
          return '<option value="' + f.id + '"' + (p.frame === f.id ? ' selected' : '') + '>' + f.id + (f.preferred ? '' : ' ⚠') + '</option>';
        }).join('') + '</select></label>';
      html += pField(i, 'holeDia', 'Hole Ø', p.holeDia);
      html += '<label class="field"><span>A along</span><select data-p="' + i + '" data-k="orient">' +
        opt('A-length', 'Length', p.orient) + opt('A-width', 'Width', p.orient) + '</select></label>';
    } else if (p.type === 'grid') {
      html += pField(i, 'nx', 'Holes X', p.nx);
      html += pField(i, 'ny', 'Holes Y', p.ny);
      html += pField(i, 'pitchX', 'Pitch X', p.pitchX);
      html += pField(i, 'pitchY', 'Pitch Y', p.pitchY);
      html += pField(i, 'holeDia', 'Hole Ø', p.holeDia);
    } else if (p.type === 'pcd') {
      html += pField(i, 'count', 'Hole count', p.count);
      html += pField(i, 'pcd', 'PCD', p.pcd);
      html += pField(i, 'holeDia', 'Hole Ø', p.holeDia);
      html += pField(i, 'startAngle', 'Start angle', p.startAngle);
    } else if (p.type === 'slots') {
      html += pField(i, 'count', 'Slot count', p.count);
      html += pField(i, 'slotW', 'Slot width', p.slotW);
      html += pField(i, 'slotL', 'Slot length', p.slotL);
      html += pField(i, 'inset', 'From edges', p.inset);
    }
    if (p.type !== 'slots') {
      html += pField(i, 'centreX', 'Centre X', p.centreX);
      html += pField(i, 'centreY', 'Centre Y', p.centreY);
    }
    html += '</div></div>';
    return html;
  }
  function opt(v, label, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>'; }
  function pField(i, k, label, value) {
    return '<label class="field"><span>' + label + '</span><input type="number" inputmode="decimal" step="any" data-p="' + i + '" data-k="' + k + '" value="' + esc(value == null ? '' : value) + '"></label>';
  }
  function labelType(t) {
    return { iec: 'IEC motor foot', grid: 'Bolt grid', pcd: 'PCD circle', slots: 'Hold-down slots' }[t] || t;
  }

  function defaultPattern(type) {
    if (type === 'grid') return { type: 'grid', nx: '2', ny: '2', pitchX: '60', pitchY: '40', holeDia: '11', centreX: '', centreY: '' };
    if (type === 'pcd') return { type: 'pcd', count: '4', pcd: '100', holeDia: '11', startAngle: '45', centreX: '', centreY: '' };
    if (type === 'slots') return { type: 'slots', inset: '20', slotW: '14', slotL: '24', count: '4' };
    var fr = Data.frameById('132M');
    return { type: 'iec', frame: '132M', holeDia: String(fr.K), orient: 'A-length', centreX: '', centreY: '' };
  }

  function renderPatterns() {
    $('pattern-list').innerHTML = (state.patterns || []).map(patternEditor).join('') || '<p class="note-line">No hole patterns yet.</p>';
  }

  function renderSources() {
    var mat = Data.materialById(state.material);
    var html = '';
    html += '<p>' + esc(Data.IEC_SOURCE.note) + '</p>';
    html += '<p>Foot dimensions: ' + esc(Data.IEC_SOURCE.title) + '. Cross-checked against the ABB / Baldor IEC foot-mount chart for A, B, C and H. Frames marked ⚠ are non-preferred letters in the IEC table.</p>';
    html += '<p>Mass uses ' + mat.density + ' kg/m³ for ' + esc(mat.name) + '. ' + esc(mat.source) + '</p>';
    html += '<p>' + esc(Data.BEND.label) + '</p>';
    html += '<p>Standard text is summarised in our own words. IEC 60072-1 remains the copyright of IEC.</p>';
    $('source-box').innerHTML = html;
  }

  function refresh(rebuildForm) {
    document.querySelectorAll('[data-part]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-part') === state.part); });
    document.querySelectorAll('[data-datum]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-datum') === state.datum); });
    if (rebuildForm) { renderDims(); renderPatterns(); }
    var result = Logic.compute(state);
    $('stat-row').innerHTML =
      '<div class="stat"><span>EST. MASS</span><b>' + Logic.fmt(result.mass.kg, 2) + ' kg</b></div>' +
      '<div class="stat"><span>HOLES</span><b>' + result.holes.length + '</b></div>' +
      '<div class="stat"><span>DATUM A</span><b>' + (state.datum === 'centre' ? 'Centreline (0, 0)' : 'Bottom-left (0, 0)') + '</b></div>';
    var box = $('warn-box');
    if (result.warnings.length) {
      box.hidden = false;
      box.innerHTML = '<strong>Check the layout</strong><ul>' + result.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>';
    } else {
      box.hidden = true;
      box.innerHTML = '';
    }
    $('drawing-host').innerHTML = Drawing.render(state, result);
    var tb = $('coord-table').querySelector('tbody');
    tb.innerHTML = result.coords.map(function (c) {
      return '<tr><td>' + esc(c.id) + '</td><td class="num">' + Logic.fmt(c.x, 2) + '</td><td class="num">' + Logic.fmt(c.y, 2) + '</td><td>' + esc(c.size) + '</td></tr>';
    }).join('');
    renderSources();
    save();
    return result;
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function buildPrint(result) {
    var rows = result.coords.map(function (c) {
      return '<tr><td>' + esc(c.id) + '</td><td>' + Logic.fmt(c.x, 2) + '</td><td>' + Logic.fmt(c.y, 2) + '</td><td>' + esc(c.size) + '</td></tr>';
    }).join('');
    $('print-sheet').innerHTML = Drawing.render(state, result) +
      '<table><thead><tr><th>Hole</th><th>X mm</th><th>Y mm</th><th>Size</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p>DJK · Verify IEC sizes on the motor nameplate or datasheet before drilling. Nominal bend allowance on formed parts.</p>';
  }

  document.addEventListener('click', function (e) {
    var part = e.target.closest('[data-part]');
    if (part) { state.part = part.getAttribute('data-part'); refresh(true); return; }
    var datum = e.target.closest('[data-datum]');
    if (datum) { state.datum = datum.getAttribute('data-datum'); refresh(false); return; }
    var del = e.target.closest('[data-del]');
    if (del) { state.patterns.splice(+del.getAttribute('data-del'), 1); refresh(true); return; }
    if (e.target.id === 'btn-add-pattern') {
      state.patterns.push(defaultPattern('grid'));
      refresh(true);
      return;
    }
    if (e.target.id === 'btn-reset') {
      state = clone(DEFAULTS);
      refresh(true);
      return;
    }
    if (e.target.id === 'btn-dxf') {
      var r = Logic.compute(state);
      download('baseplate-djk.dxf', Logic.buildDxf(state, r), 'application/dxf');
      return;
    }
    if (e.target.id === 'btn-copy') {
      var txt = Logic.coordsText(Logic.compute(state), state);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () { window.prompt('Copy hole coordinates', txt); });
      } else {
        window.prompt('Copy hole coordinates', txt);
      }
      return;
    }
    if (e.target.id === 'btn-print') {
      buildPrint(Logic.compute(state));
      window.print();
    }
  });

  document.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-field');
    if (f) { state[f] = e.target.value; refresh(false); return; }
    var pi = e.target.getAttribute('data-p');
    if (pi != null) {
      var k = e.target.getAttribute('data-k');
      state.patterns[+pi][k] = e.target.value;
      if (k === 'type') {
        state.patterns[+pi] = defaultPattern(e.target.value);
        refresh(true);
      } else if (k === 'frame') {
        var fr = Data.frameById(e.target.value);
        if (fr) state.patterns[+pi].holeDia = String(fr.K);
        refresh(true);
      } else {
        refresh(false);
      }
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-field') === 'cornerMode' || e.target.getAttribute('data-field') === 'material') {
      state[e.target.getAttribute('data-field')] = e.target.value;
      refresh(true);
    }
  });

  refresh(true);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline unsupported */ });
    });
  }
})();
