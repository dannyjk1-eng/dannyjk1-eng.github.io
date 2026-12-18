/* =====================================================================
 * spool-ui.js — UI state binding, Boss list editor, 3D/2D toggle & PDF
 * ===================================================================== */
import { Spool3DViewer } from './spool-3d.js';

const STORAGE_KEY = 'spool-designer-state-v1';
const LOGIC = window.SPOOL_LOGIC;
const DRAW2D = window.SPOOL_2D;
// pipe-data.js / flange-data.js declare top-level `const`s (global lexical scope, not on window)
const PIPE_DATA_SRC = typeof PIPE_DATA !== 'undefined' ? PIPE_DATA : window.PIPE_DATA;
const FLANGE_TABLES_SRC = typeof FLANGE_TABLES !== 'undefined' ? FLANGE_TABLES : window.FLANGE_TABLES;
const ANGLE_PRESETS = [0, 45, 90, 180, 270, 360];
function angleDirNow() { return state.angleDir === 'CCW' ? 'CCW' : 'CW'; }
function angleNote(dir) {
  return dir === 'CCW'
    ? 'Angles viewed facing FRONT (raised face) of End A flange · 0° = Top · Anticlockwise (90° left, 180° bottom, 270° right).'
    : 'Angles viewed facing FRONT (raised face) of End A flange · 0° = Top · Clockwise (90° right, 180° bottom, 270° left).';
}

let state = loadState();
let computed = null;
let activeView = '3d';
let viewer3d = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Legacy saves (before the datum selector) stored boss X from the front face of End A.
      if (parsed && parsed.bossDatum == null) parsed.bossDatum = 'front';
      return Object.assign(LOGIC.defaultState(), parsed);
    }
  } catch (_) {}
  return LOGIC.defaultState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

const $ = (id) => document.getElementById(id);

function populatePipeSeries() {
  const sel = $('pipe-series');
  const list = LOGIC.getPipeSeries(PIPE_DATA_SRC);
  sel.innerHTML = '';
  const groups = {};
  for (const s of list) {
    if (!groups[s.materialLabel]) {
      const og = document.createElement('optgroup');
      og.label = s.materialLabel;
      groups[s.materialLabel] = og;
      sel.appendChild(og);
    }
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.displayName;
    groups[s.materialLabel].appendChild(opt);
  }
  sel.value = state.pipeSeriesId;
  if (!sel.value && list[0]) {
    state.pipeSeriesId = list[0].id;
    sel.value = list[0].id;
  }
}

function populatePipeDn() {
  const sel = $('pipe-dn');
  const sizes = LOGIC.getPipeSizes(PIPE_DATA_SRC, state.pipeSeriesId);
  sel.innerHTML = '';
  for (const sz of sizes) {
    const opt = document.createElement('option');
    opt.value = String(sz.dn);
    opt.textContent = 'DN' + sz.dn + (sz.nps ? ' (' + sz.nps + ')' : '') + ' — Ø' + sz.od + ' mm';
    sel.appendChild(opt);
  }
  const hasCurrent = sizes.some((s) => s.dn === Number(state.pipeDn));
  if (!hasCurrent && sizes.length > 0) {
    const dn100 = sizes.find((s) => s.dn === 100);
    state.pipeDn = dn100 ? dn100.dn : sizes[0].dn;
  }
  sel.value = String(state.pipeDn);
}

function populateFlangeTables(selectId, currentTableId) {
  const sel = $(selectId);
  const tables = LOGIC.getFlangeTables(FLANGE_TABLES_SRC);
  sel.innerHTML = '';
  for (const t of tables) {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.displayName;
    sel.appendChild(opt);
  }
  sel.value = currentTableId;
  if (!sel.value && tables[0]) sel.value = tables[0].id;
}

function populateFlangeDn(selectId, tableId, currentDn) {
  const sel = $(selectId);
  const sizes = LOGIC.getFlangeSizes(FLANGE_TABLES_SRC, tableId);
  sel.innerHTML = '';
  for (const sz of sizes) {
    const opt = document.createElement('option');
    opt.value = String(sz.dn);
    opt.textContent = 'DN' + sz.dn + (sz.nps ? ' (' + sz.nps + '")' : '');
    sel.appendChild(opt);
  }
  if (sizes.some((s) => s.dn === Number(currentDn))) {
    sel.value = String(currentDn);
  } else if (sizes[0]) {
    sel.value = String(sizes[0].dn);
  }
}

function syncFormFromState() {
  $('spool-ref').value = state.spoolRef;
  $('spool-material').value = state.material;
  $('spool-notes').value = state.notes;
  $('site-name').value = state.siteName || '';
  $('plant-area').value = state.plantArea || '';
  $('fabricator-notes').value = state.fabricatorNotes || '';
  $('pipe-series').value = state.pipeSeriesId;
  populatePipeDn();
  $('pipe-length').value = String(state.lengthMm);

  for (const side of ['A', 'B']) {
    const key = side === 'A' ? 'endA' : 'endB';
    const p = side.toLowerCase();
    const cfg = state[key];
    $('end-' + p + '-enabled').value = cfg.enabled ? 'flanged' : 'plain';
    $('end-' + p + '-fields').style.display = cfg.enabled ? 'grid' : 'none';
    $('end-' + p + '-table').value = cfg.tableId;
    $('end-' + p + '-conn').value = cfg.connType;
    $('end-' + p + '-sync').checked = cfg.syncDn !== false;
    populateFlangeDn('end-' + p + '-dn', cfg.tableId, cfg.syncDn !== false ? state.pipeDn : cfg.dn);
    $('end-' + p + '-dn').disabled = cfg.syncDn !== false;
  }

  renderDatumControls();
  renderAngleDir();
  renderBossList();
}

// Thickness of End A flange (t1 slip-on / t2 weld-neck) from live flange data, 0 if plain
function endAThicknessNow() {
  if (computed && computed.endAFlanged) return computed.endAThickness || 0;
  return 0;
}

function effectiveDatum() {
  const flanged = state.endA && state.endA.enabled;
  return (state.bossDatum === 'front' || !flanged) ? 'front' : 'back';
}

// Update per-boss X readouts in place (keeps input focus while typing)
function refreshBossReadouts() {
  if (!computed) return;
  document.querySelectorAll('#boss-list .boss-card').forEach((card, idx) => {
    const cb = computed.bosses[idx];
    const el = card.querySelector('.boss-x-readout');
    if (!cb || !el) return;
    el.innerHTML = 'From front face: <b>' + cb.xFromFront + ' mm</b>' +
      (cb.xFromBack != null ? ' · From back of flange: <b>' + cb.xFromBack + ' mm</b>' : '') +
      ' · ' + escHtml(cb.angleLabel || '');
    card.classList.toggle('boss-clash', Boolean(cb.hasClash));
  });
}

function renderDatumControls() {
  const sel = $('boss-datum');
  if (!sel) return;
  const flanged = Boolean(state.endA && state.endA.enabled);
  const backOpt = sel.querySelector('option[value="back"]');
  if (backOpt) backOpt.disabled = !flanged;
  sel.value = effectiveDatum();
  const t = endAThicknessNow();
  $('boss-datum-note').textContent = flanged
    ? 'End A flange thickness t = ' + t + ' mm (live). X from front face = X from back + t.'
    : 'End A is plain, so X is measured from the End A pipe end.';
}

function renderBossList() {
  const host = $('boss-list');
  host.innerHTML = '';
  if (!state.bosses || state.bosses.length === 0) {
    host.innerHTML = '<div class="empty-boss">No welded bosses added. Use the quick buttons above to add a 1" or 2" boss.</div>';
    return;
  }

  state.bosses.forEach((b, idx) => {
    const card = document.createElement('div');
    const compBoss = computed && computed.bosses[idx];
    card.className = 'boss-card' + (compBoss && compBoss.hasClash ? ' boss-clash' : '');

    const presetOpts = LOGIC.BOSS_PRESETS.map((p) =>
      '<option value="' + p.id + '"' + (p.id === b.preset ? ' selected' : '') + '>' + p.label + ' (' + p.thread + ')</option>'
    ).join('');

    card.innerHTML =
      '<div class="boss-card-head">' +
        '<span class="boss-tag">B' + (idx + 1) + ' · ' + b.sizeLabel + ' Boss</span>' +
        '<button type="button" class="btn-icon-del" data-del="' + idx + '" aria-label="Remove boss B' + (idx + 1) + '">Remove</button>' +
      '</div>' +
      '<div class="boss-grid">' +
        '<label class="field"><span>Size</span><select data-idx="' + idx + '" data-k="preset">' + presetOpts + '</select></label>' +
        '<label class="field"><span>X from ' + (effectiveDatum() === 'back' ? 'back of flange' : 'front face') + ' (mm)</span><input type="number" min="0" max="6000" step="5" value="' + b.xMm + '" data-idx="' + idx + '" data-k="xMm"></label>' +
        '<div class="field angle-field"><span>Angle (° ' + angleDirNow() + ', 0–360)</span>' +
          '<input type="number" min="0" max="360" step="1" inputmode="decimal" value="' + b.angleDeg + '" data-idx="' + idx + '" data-k="angleDeg" aria-label="Boss B' + (idx + 1) + ' angle in degrees">' +
          '<div class="angle-presets" role="group" aria-label="Angle presets">' +
            ANGLE_PRESETS.map((p) => '<button type="button" class="preset-btn' + (Number(b.angleDeg) === p ? ' active' : '') + '" data-idx="' + idx + '" data-preset-angle="' + p + '" aria-pressed="' + (Number(b.angleDeg) === p) + '">' + p + '°</button>').join('') +
          '</div>' +
        '</div>' +
        '<label class="field"><span>Thread / Spec</span><input type="text" value="' + b.thread.replace(/"/g, '&quot;') + '" data-idx="' + idx + '" data-k="thread"></label>' +
      '</div>' +
      (compBoss
        ? '<div class="boss-x-readout">From front face: <b>' + compBoss.xFromFront + ' mm</b>' +
          (compBoss.xFromBack != null ? ' · From back of flange: <b>' + compBoss.xFromBack + ' mm</b>' : '') +
          ' · ' + escHtml(compBoss.angleLabel || '') + '</div>'
        : '');

    host.appendChild(card);
  });
}

function escHtml(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function refreshPresetHighlight(idx) {
  const b = state.bosses[idx];
  if (!b) return;
  document.querySelectorAll('#boss-list [data-preset-angle][data-idx="' + idx + '"]').forEach((btn) => {
    const on = Number(b.angleDeg) === Number(btn.getAttribute('data-preset-angle'));
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

function setAngleDir(dir) {
  state.angleDir = dir === 'CCW' ? 'CCW' : 'CW';
  // Entered degree values are kept as entered; geometry flips to the CW/CCW position.
  recomputeAndRender(false);
  renderBossList();
}

function renderAngleDir() {
  const dir = angleDirNow();
  const cw = $('dir-cw'), ccw = $('dir-ccw');
  if (cw && ccw) {
    cw.classList.toggle('active', dir === 'CW');
    ccw.classList.toggle('active', dir === 'CCW');
    cw.setAttribute('aria-pressed', String(dir === 'CW'));
    ccw.setAttribute('aria-pressed', String(dir === 'CCW'));
  }
  if ($('angle-note')) $('angle-note').textContent = angleNote(dir);
  if ($('angle-hint-3d')) $('angle-hint-3d').textContent = angleNote(dir);
}

function addBossPreset(presetId) {
  const p = LOGIC.BOSS_PRESETS.find((x) => x.id === presetId) || LOGIC.BOSS_PRESETS[2];
  // Space new boss neatly along the pipe away from existing bosses
  const count = state.bosses.length;
  const xGuess = Math.round(Math.max(180, Math.min(state.lengthMm - 180, state.lengthMm * (0.35 + (count % 3) * 0.22))));
  const angGuess = count === 0 ? 0 : (count % 2 === 1 ? 90 : 0);
  state.bosses.push({
    id: 'b' + Date.now() + '_' + count,
    preset: p.id,
    sizeLabel: p.label,
    thread: p.thread,
    xMm: xGuess,
    angleDeg: angGuess,
    bossOd: p.od,
    bossHeight: p.height,
    bossBore: p.bore,
  });
  recomputeAndRender(false);
  renderBossList();
}

function recomputeAndRender(resetView = false) {
  computed = LOGIC.computeSpool(state, PIPE_DATA_SRC, FLANGE_TABLES_SRC);
  saveState();

  // Live pipe readout
  $('pipe-readout').innerHTML =
    '<span>OD <b>Ø' + computed.pipe.od + ' mm</b></span>' +
    '<span>Wall <b>' + computed.pipe.wall + ' mm</b></span>' +
    '<span>Bore <b>Ø' + computed.pipe.id + ' mm</b></span>' +
    '<span>Pipe cut <b>' + computed.pipeCutLength + ' mm</b></span>' +
    '<span>Est. mass <b>' + computed.approxMassKg + ' kg</b></span>';

  // Live flange readouts
  for (const side of ['A', 'B']) {
    const end = side === 'A' ? computed.endA : computed.endB;
    const el = $('end-' + side.toLowerCase() + '-readout');
    if (!end.enabled || !end.spec) {
      el.innerHTML = '<span>Plain 37.5° bevelled weld end · 0 mm flange allowance</span>';
    } else {
      const f = end.spec;
      el.innerHTML =
        '<span>OD <b>Ø' + f.od + '</b></span>' +
        '<span>PCD <b>Ø' + f.pcd + '</b></span>' +
        '<span>Holes <b>' + f.n + '×Ø' + f.hole + '</b>' + (f.bolt ? ' (' + f.bolt + ')' : '') + '</span>' +
        '<span>Thk <b>' + f.thickness + ' mm</b></span>' +
        '<span>RF <b>Ø' + f.rf + '</b></span>';
    }
  }

  // Warnings banner
  const warnBox = $('warnings-box');
  if (computed.warnings.length === 0) {
    warnBox.style.display = 'none';
    warnBox.innerHTML = '';
  } else {
    warnBox.style.display = 'block';
    warnBox.innerHTML = computed.warnings
      .map((w) => '<div class="warn-item warn-' + w.level + '">' + w.text + '</div>')
      .join('');
  }

  renderDatumControls();
  renderAngleDir();

  // Update 2D SVG
  $('svg-host').innerHTML = DRAW2D.renderSVG(computed);

  // Update 3D scene
  if (viewer3d) {
    viewer3d.update(computed, resetView);
  }
}

function setActiveView(view) {
  activeView = view;
  const is3d = view === '3d';
  $('tab-3d').classList.toggle('active', is3d);
  $('tab-2d').classList.toggle('active', !is3d);
  $('tab-3d').setAttribute('aria-selected', String(is3d));
  $('tab-2d').setAttribute('aria-selected', String(!is3d));
  $('view-3d').classList.toggle('hidden', !is3d);
  $('view-2d').classList.toggle('hidden', is3d);
  if (is3d && viewer3d) {
    requestAnimationFrame(() => viewer3d.resize());
  }
}

function buildPrintSheet() {
  const s = computed;
  const snapUrl = viewer3d ? viewer3d.captureSnapshot(1000, 560) : null;
  const svgHtml = DRAW2D.renderSVG(s);

  const flRow = (label, end) => {
    if (!end.enabled || !end.spec) {
      return '<tr><td>' + label + '</td><td>Plain / Bevelled (37.5°)</td><td>—</td><td>—</td><td>1</td></tr>';
    }
    const f = end.spec;
    const conn = end.connType === 'WN' ? 'Weld-Neck (WN)' : 'Slip-On (SO)';
    return '<tr><td>' + label + '</td><td>' + f.shortName + ' DN' + f.dn + ' · ' + conn + '</td><td>OD Ø' + f.od + ', PCD Ø' + f.pcd + ', Thk ' + f.thickness + ' mm, RF Ø' + f.rf + '</td><td>' + f.n + '×Ø' + f.hole + (f.bolt ? ' (' + f.bolt + ')' : '') + '</td><td>1</td></tr>';
  };

  const bossRows = s.bosses.length === 0
    ? '<tr><td colspan="5">No welded bosses specified.</td></tr>'
    : s.bosses.map((b) =>
        '<tr><td>' + b.tag + ' Boss</td><td>' + b.thread + ' (' + b.sizeLabel + ')</td><td>OD Ø' + b.bossOd + ' × H ' + b.bossHeight + ' mm · Bore Ø' + b.bossBore + ' mm</td><td>X = ' + b.xFromFront + ' mm from front face' + (b.xFromBack != null ? ' (' + b.xFromBack + ' mm from back of flange)' : '') + ' · ' + escHtml(b.angleLabel || '') + '</td><td>1</td></tr>'
      ).join('');

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  $('print-sheet').innerHTML =
    '<div class="ps-header">' +
      '<div>' +
        '<div class="ps-title">FABRICATED PIPE SPOOL — MANUFACTURING SHEET</div>' +
        '<div class="ps-sub">Spool Ref: <b>' + escHtml(s.spoolRef) + '</b> · Material: <b>' + escHtml(s.material) + '</b> · Overall Length: <b>' + s.lengthMm + ' mm</b> · Est. Mass: <b>' + s.approxMassKg + ' kg</b></div>' +
        ((s.siteName || s.plantArea)
          ? '<div class="ps-sub ps-site">' + (s.siteName ? 'Site: <b>' + escHtml(s.siteName) + '</b>' : '') + (s.siteName && s.plantArea ? ' · ' : '') + (s.plantArea ? 'Plant / Area: <b>' + escHtml(s.plantArea) + '</b>' : '') + '</div>'
          : '') +
      '</div>' +
      '<div class="ps-meta">Drawn: DJK<br>Date: ' + today + '<br>Units: mm (3rd Angle)</div>' +
    '</div>' +
    '<div class="ps-grid">' +
      '<div class="ps-card ps-2d-card">' +
        '<div class="ps-card-title">2D ORTHOGRAPHIC ENGINEERING DRAWING</div>' +
        '<div class="ps-svg-wrap">' + svgHtml + '</div>' +
      '</div>' +
      '<div class="ps-side">' +
        '<div class="ps-card ps-3d-card">' +
          '<div class="ps-card-title">3D SHADED ISOMETRIC VIEW</div>' +
          (snapUrl
            ? '<img class="ps-3d-img" src="' + snapUrl + '" alt="3D Isometric render of ' + s.spoolRef + '">'
            : '<div class="ps-no-3d">3D preview unavailable</div>') +
        '</div>' +
        '<div class="ps-card ps-bom-card">' +
          '<div class="ps-card-title">BILL OF MATERIALS &amp; FABRICATION SPEC</div>' +
          '<table class="ps-table">' +
            '<thead><tr><th>Item</th><th>Specification</th><th>Dimensions</th><th>Drilling / Pos</th><th>Qty</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>Pipe</td><td>' + (s.series ? s.series.standard + ' ' + s.series.label : '') + ' DN' + s.pipe.dn + '</td><td>OD Ø' + s.pipe.od + ' × ' + s.pipe.wall + ' mm (ID Ø' + s.pipe.id + ')</td><td>Cut L = ' + s.pipeCutLength + ' mm</td><td>1</td></tr>' +
              flRow('End A', s.endA) +
              flRow('End B', s.endB) +
              bossRows +
            '</tbody>' +
          '</table>' +
          (s.notes ? '<div class="ps-notes"><b>Notes:</b> ' + escHtml(s.notes) + '</div>' : '') +
          (s.fabricatorNotes ? '<div class="ps-notes"><b>Fabricator notes:</b> ' + escHtml(s.fabricatorNotes).replace(/\n/g, '<br>') + '</div>' : '') +
          '<div class="ps-notes"><b>Boss datum:</b> X measured from ' + (s.bossDatum === 'back' ? 'back of End A flange (t = ' + s.endAThickness + ' mm)' : 'front face of End A') + '. ' + escHtml(angleNote(s.angleDir === 'CCW' ? 'CCW' : 'CW')) + '</div>' +
          '<div class="ps-disclaimer">Reference fabrication sheet — verify all dimensions, weld procedures (WPS), and pressure ratings against OEM/project standards before manufacture.</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function wireEvents() {
  $('tab-3d').addEventListener('click', () => setActiveView('3d'));
  $('tab-2d').addEventListener('click', () => setActiveView('2d'));

  $('btn-reset-iso').addEventListener('click', () => viewer3d && viewer3d.resetIso());
  $('btn-toggle-tags').addEventListener('click', () => {
    if (!viewer3d) return;
    const next = !viewer3d.showTags;
    viewer3d.setShowTags(next);
    $('btn-toggle-tags').textContent = next ? 'Tags: On' : 'Tags: Off';
  });

  $('btn-print-pdf').addEventListener('click', () => {
    buildPrintSheet();
    setTimeout(() => window.print(), 80);
  });

  $('btn-reset-all').addEventListener('click', () => {
    state = LOGIC.defaultState();
    syncFormFromState();
    recomputeAndRender(true);
    renderBossList();
  });

  // Title block fields
  $('spool-ref').addEventListener('input', (e) => { state.spoolRef = e.target.value; recomputeAndRender(false); });
  $('spool-material').addEventListener('input', (e) => { state.material = e.target.value; recomputeAndRender(false); });
  $('spool-notes').addEventListener('input', (e) => { state.notes = e.target.value; recomputeAndRender(false); });

  // Pipe controls
  $('pipe-series').addEventListener('change', (e) => {
    state.pipeSeriesId = e.target.value;
    populatePipeDn();
    state.pipeDn = Number($('pipe-dn').value);
    syncSyncedFlangeDns();
    recomputeAndRender(false);
  });

  $('pipe-dn').addEventListener('change', (e) => {
    state.pipeDn = Number(e.target.value);
    syncSyncedFlangeDns();
    recomputeAndRender(false);
  });

  $('pipe-length').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    if (Number.isFinite(v) && v >= 150 && v <= 6000) {
      state.lengthMm = Math.round(v);
      recomputeAndRender(false);
    }
  });

  // Flange End A & B controls
  for (const side of ['A', 'B']) {
    const key = side === 'A' ? 'endA' : 'endB';
    const p = side.toLowerCase();

    $('end-' + p + '-enabled').addEventListener('change', (e) => {
      const tBefore = side === 'A' ? endAThicknessNow() : 0;
      const wasBack = side === 'A' && effectiveDatum() === 'back';
      state[key].enabled = e.target.value === 'flanged';
      // End A made plain while X was measured from the back of the flange: keep positions, switch datum to front face
      if (side === 'A' && !state[key].enabled && wasBack) {
        state.bosses.forEach((b) => { b.xMm = Math.round((Number(b.xMm) || 0) + tBefore); });
        state.bossDatum = 'front';
      }
      $('end-' + p + '-fields').style.display = state[key].enabled ? 'grid' : 'none';
      recomputeAndRender(false);
    });

    $('end-' + p + '-table').addEventListener('change', (e) => {
      state[key].tableId = e.target.value;
      populateFlangeDn('end-' + p + '-dn', state[key].tableId, state[key].syncDn ? state.pipeDn : state[key].dn);
      if (!state[key].syncDn) state[key].dn = Number($('end-' + p + '-dn').value);
      recomputeAndRender(false);
    });

    $('end-' + p + '-conn').addEventListener('change', (e) => {
      state[key].connType = e.target.value;
      recomputeAndRender(false);
    });

    $('end-' + p + '-sync').addEventListener('change', (e) => {
      state[key].syncDn = e.target.checked;
      $('end-' + p + '-dn').disabled = state[key].syncDn;
      if (state[key].syncDn) {
        state[key].dn = state.pipeDn;
        populateFlangeDn('end-' + p + '-dn', state[key].tableId, state.pipeDn);
      }
      recomputeAndRender(false);
    });

    $('end-' + p + '-dn').addEventListener('change', (e) => {
      state[key].dn = Number(e.target.value);
      recomputeAndRender(false);
    });
  }

  // Boss axial datum selector: convert stored X values so bosses stay physically in place
  $('boss-datum').addEventListener('change', (e) => {
    const next = e.target.value === 'front' ? 'front' : 'back';
    const prev = effectiveDatum();
    const t = endAThicknessNow();
    if (next !== prev && t) {
      const shift = next === 'front' ? t : -t;
      state.bosses.forEach((b) => { b.xMm = Math.round((Number(b.xMm) || 0) + shift); });
    }
    state.bossDatum = next;
    recomputeAndRender(false);
    renderBossList();
  });

  $('dir-cw').addEventListener('click', () => setAngleDir('CW'));
  $('dir-ccw').addEventListener('click', () => setAngleDir('CCW'));

  // Custom drawing labels
  $('site-name').addEventListener('input', (e) => { state.siteName = e.target.value; recomputeAndRender(false); });
  $('plant-area').addEventListener('input', (e) => { state.plantArea = e.target.value; recomputeAndRender(false); });
  $('fabricator-notes').addEventListener('input', (e) => { state.fabricatorNotes = e.target.value; recomputeAndRender(false); });

  // Boss quick add buttons
  $('btn-add-boss-1').addEventListener('click', () => addBossPreset('1'));
  $('btn-add-boss-2').addEventListener('click', () => addBossPreset('2'));
  $('btn-add-boss-half').addEventListener('click', () => addBossPreset('1/2'));

  // Boss list event delegation
  $('boss-list').addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del]');
    if (delBtn) {
      const idx = Number(delBtn.getAttribute('data-del'));
      state.bosses.splice(idx, 1);
      recomputeAndRender(false);
      renderBossList();
    }
  });

  $('boss-list').addEventListener('change', (e) => {
    const el = e.target;
    const idx = Number(el.getAttribute('data-idx'));
    const k = el.getAttribute('data-k');
    if (!Number.isFinite(idx) || !k || !state.bosses[idx]) return;
    const b = state.bosses[idx];

    if (k === 'preset') {
      const p = LOGIC.BOSS_PRESETS.find((x) => x.id === el.value) || LOGIC.BOSS_PRESETS[2];
      b.preset = p.id;
      b.sizeLabel = p.label;
      b.thread = p.thread;
      b.bossOd = p.od;
      b.bossHeight = p.height;
      b.bossBore = p.bore;
      recomputeAndRender(false);
      renderBossList();
    }
  });

  $('boss-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset-angle]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-idx'));
    if (!state.bosses[idx]) return;
    state.bosses[idx].angleDeg = Number(btn.getAttribute('data-preset-angle'));
    recomputeAndRender(false);
    renderBossList();
  });

  $('boss-list').addEventListener('input', (e) => {
    const el = e.target;
    const idx = Number(el.getAttribute('data-idx'));
    const k = el.getAttribute('data-k');
    if (!Number.isFinite(idx) || !k || !state.bosses[idx]) return;
    const b = state.bosses[idx];
    if (k === 'xMm') {
      const v = Number(el.value);
      if (Number.isFinite(v)) { b.xMm = Math.round(v); recomputeAndRender(false); refreshBossReadouts(); }
    } else if (k === 'angleDeg') {
      const v = Number(el.value);
      if (Number.isFinite(v)) {
        b.angleDeg = Math.max(0, Math.min(360, v));
        recomputeAndRender(false);
        refreshBossReadouts();
        refreshPresetHighlight(idx);
      }
    } else if (k === 'thread') {
      b.thread = el.value;
      recomputeAndRender(false);
    }
  });
}

function syncSyncedFlangeDns() {
  for (const side of ['A', 'B']) {
    const key = side === 'A' ? 'endA' : 'endB';
    const p = side.toLowerCase();
    if (state[key].syncDn !== false) {
      state[key].dn = state.pipeDn;
      populateFlangeDn('end-' + p + '-dn', state[key].tableId, state.pipeDn);
    }
  }
}

function init() {
  populatePipeSeries();
  populateFlangeTables('end-a-table', state.endA.tableId);
  populateFlangeTables('end-b-table', state.endB.tableId);
  syncFormFromState();
  viewer3d = new Spool3DViewer($('canvas-3d'), $('tags-3d'));
  wireEvents();
  recomputeAndRender(true);
  renderBossList();
  setActiveView('3d');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
