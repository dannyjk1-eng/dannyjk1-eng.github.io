/* ww-ui.js — tabs, save/load, print, PLC handoff, 3D host. */
import { WetWell3D } from './ww-3d.js';

const D = window.WetWellData;
const L = window.WetWellLogic;
const Draw = window.WetWellDraw;
const PD = window.PumpData;
const PL = window.PumpLogic;
const STORE = 'wetwell.station';
const PLC_KEY = 'wetwell.plcHandoff';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const fmt = (v, dp) => (Number.isFinite(v) ? (Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp) : '—');

let state = loadState();
let tab = 'layout';
let result = null;
let simOut = null;
let viewer = null;
let pipePump = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const parsed = L.parseStation(JSON.parse(raw));
      if (parsed.ok) return parsed.state;
    }
  } catch (e) { /* private mode */ }
  return D.defaultState();
}
function saveState() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

function field(label, html, span) {
  return '<label class="field' + (span ? ' span-2' : '') + '"><span>' + label + '</span>' + html + '</label>';
}
function numIn(id, val, step) {
  return '<input type="number" id="' + id + '" step="' + (step || '0.01') + '" value="' + esc(val) + '">';
}

function recompute() {
  L.ensurePipework(state);
  result = L.computeStation(state);
  saveState();
}

function setTab(name) {
  tab = name;
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const on = b.getAttribute('data-tab') === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  render();
}

  function render() {
    recompute();
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const host = $('workspace');
    if (tab === 'layout') host.innerHTML = viewLayout();
    else if (tab === 'rails') host.innerHTML = viewRails();
    else if (tab === 'pipe') host.innerHTML = viewPipe();
    else if (tab === 'views') host.innerHTML = viewViews();
    else if (tab === 'control') host.innerHTML = viewControl();
    else if (tab === 'sim') host.innerHTML = viewSim();
    else if (tab === 'bom') host.innerHTML = viewBom();
    else host.innerHTML = viewNotes();
    bind();
    mount3d();
  }

function viewLayout() {
  const w = state.well;
  const circ = w.shape === 'circ';
  return '<section class="panel"><h2 class="section-title">Station layout</h2>' +
    '<div class="seg-toggle" role="group" aria-label="Well shape">' +
    '<button type="button" class="seg-btn' + (circ ? ' active' : '') + '" data-shape="circ">Circular</button>' +
    '<button type="button" class="seg-btn' + (!circ ? ' active' : '') + '" data-shape="rect">Rectangular</button></div>' +
    '<div class="field-grid" style="margin-top:8px">' +
    (circ ? field('Diameter (m)', numIn('in-dia', w.diameterM)) : field('Length (m)', numIn('in-len', w.lengthM)) + field('Width (m)', numIn('in-wid', w.widthM))) +
    field('Invert RL (m)', numIn('in-inv', w.invertRl)) +
    field('Cover RL (m)', numIn('in-cov', w.coverRl)) +
    field('Pumps', '<select id="in-np"><option' + (state.pumpCount === 1 ? ' selected' : '') + '>1</option><option' + (state.pumpCount === 2 ? ' selected' : '') + '>2</option><option' + (state.pumpCount === 3 ? ' selected' : '') + '>3</option></select>') +
    field('Mounting', '<select id="in-mount"><option value="wet"' + (state.mount === 'wet' ? ' selected' : '') + '>Wet submersible</option><option value="dry"' + (state.mount === 'dry' ? ' selected' : '') + '>Dry mounted</option></select>') +
    field('DN', '<select id="in-dn">' + D.DN_CHOICES.map((d) => '<option' + (d === state.dn ? ' selected' : '') + '>' + d + '</option>').join('') + '</select>') +
    field('Flange rating', '<select id="in-pn"><option' + (state.pn === 10 ? ' selected' : '') + '>10</option><option' + (state.pn === 16 ? ' selected' : '') + '>16</option></select>') +
    '</div>' +
    '<label class="note-line"><input type="checkbox" id="in-dry"' + (w.dryWell ? ' checked' : '') + '> Adjacent dry well / valve chamber, joined by wall puddle flanges</label>' +
    (w.dryWell ? '<div class="field-grid" style="margin-top:8px">' + field('Dry well length (m)', numIn('in-dl', w.dryLengthM)) + field('Dry well width (m)', numIn('in-dw', w.dryWidthM)) + '</div>' : '') +
    '<label class="note-line"><input type="checkbox" id="in-bench"' + (w.benching !== false ? ' checked' : '') + '> Benching: flat pad under each pump inlet, steep sides</label>' +
    '<div class="field-grid" style="margin-top:8px">' + field('Bench finish', '<select id="in-finish"><option value="concrete"' + (w.benchFinish !== 'smooth' ? ' selected' : '') + '>Concrete ≥60°</option><option value="smooth"' + (w.benchFinish === 'smooth' ? ' selected' : '') + '>Smooth / coated ≥45°</option></select>') + '</div>' +
    '<div class="kpi" style="margin-top:10px"><div><div class="k">Depth</div><div class="v">' + fmt(result.depthM, 2) + ' m</div></div>' +
    '<div><div class="k">Plan area</div><div class="v">' + fmt(result.areaM2, 2) + ' m²</div></div>' +
    '<div><div class="k">Storage to cover</div><div class="v">' + fmt(result.volumeM3, 2) + ' m³</div></div>' +
    '<div><div class="k">Bench angle</div><div class="v">' + (result.bench && result.bench.on ? result.bench.angleDeg + '°' : 'off') + '</div></div></div>' +
    '<p class="note-line">Storage uses benching volume, not a plain cylinder. Pad size under the inlet is schematic. ⚠ Inflow is drawn submerged.</p>' +
    (result.overlaps.length ? '<div class="warn-box" style="margin-top:8px">' + result.overlaps.map(esc).join('<br>') + '</div>' : '') +
    '<p class="note-line">Depth is cover RL minus invert RL. Schematic layout only.</p></section>' +
    view3dPanel() +
    '<section class="panel"><h2 class="section-title">Plan</h2><div class="svg-box">' + Draw.planSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Section</h2><div class="svg-box">' + Draw.sectionSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Pump connection detail</h2><div class="svg-box">' + Draw.detailSvg(result) + '</div></section>';
}

function view3dPanel() {
  return '<section class="panel" id="panel-3d"><h2 class="section-title">3D view</h2>' +
    '<p class="note-line">Change the inputs and the 3D model updates.</p>' +
    '<p class="note-line">Drag to orbit, pinch or wheel to zoom, two-finger or right-drag to pan. Tap a part to identify it.</p>' +
    '<div class="view3d" id="view3d"></div>' +
    '<p class="note-line" id="view3d-pick">Tap a part to identify it.</p>' +
    '<div class="btn-row">' +
    '<button type="button" class="btn btn-sm" id="btn-reset-view">Reset view</button>' +
    '<button type="button" class="btn btn-sm" data-preset="3d">3D</button>' +
    '<button type="button" class="btn btn-sm" data-preset="side">Side</button>' +
    '<button type="button" class="btn btn-sm" data-preset="plan">Plan</button>' +
    '<button type="button" class="btn btn-sm" data-preset="detail">Detail</button>' +
    '<button type="button" class="btn btn-sm" id="btn-seethrough" aria-pressed="true">See-through walls</button>' +
    '<button type="button" class="btn btn-sm" id="btn-explode-3d">Exploded view</button>' +
    '<button type="button" class="btn btn-sm" id="btn-lower-3d">Lower pump</button>' +
    '</div>' +
    '<p class="note-line">The 3D pipe run follows the pipework builder list, joined flange to flange. Pedestal, claw and rails follow Flygt and Sulzer wet-well practice. ⚠ Solids are schematic.</p></section>';
}

function viewRails() {
  if (state.mount !== 'wet') {
    return '<section class="panel"><h2 class="section-title">Guide rails</h2><p class="note-line">Guide rails and duckfoot pedestals apply to wet-mounted submersible pumps. Switch mounting on the Layout tab.</p></section>';
  }
  const r = state.rails;
  const b = result.rails;
  return '<section class="panel"><h2 class="section-title">Snap-on guide rail system</h2>' +
    '<p class="note-line">Geometry follows Flygt and Sulzer wet-well drawings. The discharge connection or pedestal is floor-bolted: vertical inlet face toward the pump, 90° bend, flanged outlet facing up. Twin guide bars seat in the lower support on that casting. The sliding bracket, or claw, bolts to the pump discharge, rides the rails, and hooks onto the inlet face. The upper holder caps both rails and ties them to the riser. Smaller Sulzer ABS AS pumps can use a single 1¼″ rail; this DN150 model uses the twin-rail arrangement. ⚠</p>' +
    '<div class="field-grid">' +
    field('Rail size', '<select id="in-rsize">' + D.RAIL_SIZES.map((s) => '<option value="' + s.id + '"' + (s.id === r.size ? ' selected' : '') + '>' + s.name + ' nominal</option>').join('') + '</select>') +
    field('Material', '<select id="in-rmat">' + D.RAIL_MATS.map((m) => '<option value="' + m.id + '"' + (m.id === r.material ? ' selected' : '') + '>' + m.name + '</option>').join('') + '</select>') +
    field('Upper bracket below cover (m) ⚠', numIn('in-drop', r.upperDropM)) +
    field('Intermediate spacing (m) ⚠', numIn('in-spc', r.interSpacingM)) +
    '</div>' +
    '<label class="note-line"><input type="checkbox" id="in-inter"' + (r.useIntermediate ? ' checked' : '') + '> Intermediate brackets clamped to the rising main, plus extension pieces on deep wells</label>' +
    '<div class="warn-box" style="margin-top:8px">⚠ Intermediate spacing is user-set. No published maximum spacing was found on the sources used. Confirm with the maker for this pump and well depth.</div>' +
    '<div class="kpi" style="margin-top:10px">' +
    '<div><div class="k">Cut length</div><div class="v">' + fmt(b.cutM, 2) + ' m</div></div>' +
    '<div><div class="k">Twin rails</div><div class="v">' + b.rails + '</div></div>' +
    '<div><div class="k">3 m stock bars</div><div class="v">' + b.bars3 + '</div></div>' +
    '<div><div class="k">6 m stock bars</div><div class="v">' + b.bars6 + '</div></div>' +
    '<div><div class="k">Upper brackets</div><div class="v">' + b.upper + '</div></div>' +
    '<div><div class="k">Intermediate brackets</div><div class="v">' + b.intermediate + '</div></div>' +
    '</div>' +
    '<div class="btn-row"><button type="button" class="btn btn-teal" id="btn-lower">Animate pump lowering</button></div>' +
    '<p class="note-line">BOM includes the face seal, sliding bracket and upper guide holder. Flygt bar sizes are nominal; rail OD is not published on the Issue 7 sheet. Sulzer XFP twin-rail sheets call up 2″ EN 10255-M guide tube. ⚠</p></section>' +
    '<section class="panel"><h2 class="section-title">Section</h2><div class="svg-box">' + Draw.sectionSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Pump connection detail</h2><div class="svg-box">' + Draw.detailSvg(result) + '</div></section>';
}

function viewPipe() {
  const headerMode = pipePump === 'header';
  const chain = headerMode ? (state.header || []) : (state.pipework[pipePump] || []);
  const rows = chain.map((p, i) => {
    const meta = L.partMeta(p.type);
    return '<div class="part-row" data-i="' + i + '">' +
      '<label class="field"><span>Part</span><select data-k="type">' + D.PARTS.map((x) => '<option value="' + x.id + '"' + (x.id === p.type ? ' selected' : '') + '>' + x.name + '</option>').join('') + '</select></label>' +
      '<label class="field"><span>Length m</span><input type="number" data-k="lengthM" step="0.05" value="' + (p.lengthM || '') + '"' + (p.type === 'pipe' ? '' : ' disabled') + '></label>' +
      '<label class="field"><span>Outlet</span><select data-k="dir">' + dirOptions(p) + '</select></label>' +
      '<button type="button" class="btn btn-sm" data-del="' + i + '">✕</button></div>';
  }).join('');
  return '<section class="panel"><h2 class="section-title">Pipework builder</h2>' +
    '<p class="note-line">Each pedestal flange takes a straight vertical riser, then a straight run through the wall. Connected parts inherit DN' + state.dn + '. Flange adaptors are a future addition.</p>' +
    '<div class="seg-toggle">' + Array.from({ length: state.pumpCount }, (_, i) => '<button type="button" class="seg-btn' + (pipePump === i ? ' active' : '') + '" data-pump="' + i + '">Pump ' + (i + 1) + '</button>').join('') +
    '<button type="button" class="seg-btn' + (headerMode ? ' active' : '') + '" data-pump="header">Header</button></div>' +
    '<label class="note-line"><input type="checkbox" id="in-return"' + (state.returnOpen ? ' checked' : '') + '> Tank return open — include the return branch in the duty-point curve</label>' +
    '<div class="btn-row">' + D.PARTS.map((p) => '<button type="button" class="btn btn-sm" data-add="' + p.id + '">+ ' + p.name + '</button>').join('') + '</div>' +
    '<div style="margin-top:10px">' + rows + '</div>' +
    '<div class="kpi" style="margin-top:8px"><div><div class="k">Chain length</div><div class="v">' + fmt(L.chainLengthM(chain), 2) + ' m</div></div>' +
    '<div><div class="k">ΣK incl. entry/exit</div><div class="v">' + fmt(L.chainSumK(chain), 2) + '</div></div></div></section>' +
    '<section class="panel"><h2 class="section-title">Plan of pipework</h2><div class="svg-box">' + Draw.planSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Pipework section</h2><div class="svg-box">' + Draw.sectionSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Pump connection detail</h2><div class="svg-box">' + Draw.detailSvg(result) + '</div></section>';
}

function dirOptions(p) {
  const dirs = p.type === 'elbow45' ? ['+z', '+z+x', '+x', '+x-z', '-z', '-x', '+y', '+y+z'] : ['+z', '+x', '-z', '-x', '+y', '-y'];
  const cur = p.dir || '+z';
  return dirs.map((d) => '<option' + (d === cur ? ' selected' : '') + '>' + d + '</option>').join('');
}

function viewViews() {
  return view3dPanel() +
    '<section class="panel"><h2 class="section-title">Plan</h2><div class="svg-box">' + Draw.planSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Section</h2><div class="svg-box">' + Draw.sectionSvg(result) + '</div></section>' +
    '<section class="panel"><h2 class="section-title">Pump connection detail</h2><div class="svg-box">' + Draw.detailSvg(result) + '</div></section>';
}

function viewControl() {
  const lv = state.levels;
  const c = state.control;
  return '<section class="panel"><h2 class="section-title">Levels and control</h2>' +
    '<div class="field-grid">' +
    field('Level sensor', '<select id="in-sens"><option value="ultrasonic"' + (lv.sensor === 'ultrasonic' ? ' selected' : '') + '>Ultrasonic</option><option value="radar"' + (lv.sensor === 'radar' ? ' selected' : '') + '>Radar</option></select>') +
    field('Duty rotation', '<select id="in-rot"><option value="cycle"' + (c.rotate === 'cycle' ? ' selected' : '') + '>Per cycle</option><option value="start"' + (c.rotate === 'start' ? ' selected' : '') + '>Per start</option><option value="timed"' + (c.rotate === 'timed' ? ' selected' : '') + '>Timed</option></select>') +
    field('Stop (m above invert)', numIn('in-stop', lv.stopM)) +
    field('Duty start (m)', numIn('in-duty', lv.dutyStartM)) +
    field('Assist start (m)', numIn('in-asst', lv.assistStartM)) +
    field('High-level alarm (m)', numIn('in-hla', lv.hlaM)) +
    field('Low-level cut-out (m)', numIn('in-low', lv.lowCutM)) +
    field('Timed rotation (h)', numIn('in-rh', c.rotateHours, '0.5')) +
    field('Starts/hour limit ⚠', numIn('in-lim', c.startLimit, '1')) +
    '</div>' +
    '<label class="note-line"><input type="checkbox" id="in-floats"' + (lv.floats ? ' checked' : '') + '> Backup floats</label>' +
    (result.levelsOk ? '<div class="ok-box" style="margin-top:8px">Level order is low cut &lt; stop &lt; duty start ≤ assist start &lt; high alarm.</div>' : '<div class="err-box" style="margin-top:8px">Check level order: low cut, stop, duty start, assist start, high alarm.</div>') +
    '<p class="note-line">⚠ Starts-per-hour limit: check manufacturer data. Duty / standby / assist uses the next available pump.</p>' +
    '<div class="btn-row"><button type="button" class="btn btn-teal" id="btn-plc">Handoff settings to PLC Basics</button>' +
    '<button type="button" class="btn btn-sm" id="btn-plc-json">Download PLC JSON</button></div>' +
    '<p class="note-line" id="plc-msg">Writes settings only (not ladder) to localStorage key wetwell.plcHandoff, which PLC Basics can read.</p></section>';
}

function velocityCard(duty) {
  const chk = duty.velocity || L.velocityCheck(duty.v);
  const cls = chk.tone === 'err' ? 'err-box' : (chk.tone === 'ok' ? 'ok-box' : 'warn-box');
  return '<div class="' + cls + '" style="margin-top:8px">' + esc(chk.text) + ' Sources: DCG / SfA8 rising main 0.75–1.8 m/s; EN 752 self-cleansing 0.7 m/s.</div>';
}

function viewSim() {
  const sm = state.sim;
  const presets = (PD && PD.PRESETS) || [];
  if (!simOut) simOut = L.simulate(state);
  const duty = result.duty;
  return '<section class="panel"><h2 class="section-title">Simulation</h2>' +
    '<div class="field-grid">' +
    field('Inflow (L/s)', numIn('in-qin', sm.inflowLs, '0.1')) +
    field('Duration (min)', numIn('in-dur', sm.durationMin, '5')) +
    field('Discharge RL (m)', numIn('in-drl', sm.dischargeRl)) +
    field('ks (mm) ⚠', numIn('in-ks', sm.ksMm, '0.01')) +
    field('Pump curve', '<select id="in-curve">' + presets.map((p) => '<option value="' + p.id + '"' + (sm.curveId === p.id && !sm.customCurve ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('') +
      (sm.customCurve ? '<option value="custom" selected>' + esc(sm.customCurve.name) + '</option>' : '') + '</select>', true) +
    '</div>' +
    '<div class="btn-row"><button type="button" class="btn btn-teal" id="btn-run">Run simulation</button>' +
    '<label class="btn btn-sm">Import Pump Sizing JSON<input id="in-curve-file" type="file" accept="application/json,.json" hidden></label></div>' +
    (duty.ok ? '<div class="kpi" style="margin-top:10px"><div><div class="k">Duty flow</div><div class="v">' + fmt(duty.qLs, 2) + ' L/s</div></div>' +
      '<div><div class="k">Duty head</div><div class="v">' + fmt(duty.hM, 2) + ' m</div></div>' +
      '<div><div class="k">Static at mid level</div><div class="v">' + fmt(duty.staticM, 2) + ' m</div></div>' +
      '<div><div class="k">Velocity ⚠</div><div class="v">' + fmt(duty.v, 2) + ' m/s</div></div></div>' +
      velocityCard(duty)
      : '<div class="warn-box" style="margin-top:8px">' + esc(duty.reason || 'No duty point') + '</div>') +
    '<p class="note-line">System curve uses built pipework length, DN as bore ⚠, fitting K and static lift from water level to discharge RL. Tank return is excluded unless opened. Generic curves are examples, not OEM data. ⚠</p>' +
    '<p class="note-line">Level simulation uses benching storage: less volume than a plain cylinder while the benches are wet. ⚠</p></section>' +
    '<section class="panel"><h2 class="section-title">Level and pumps</h2><div class="svg-box">' + Draw.simChart(simOut, state.levels, state.pumpCount) + '</div>' +
    '<div class="kpi" style="margin-top:8px">' + simOut.runTimeS.map((t, i) => '<div><div class="k">Pump ' + (i + 1) + ' run</div><div class="v">' + fmt(t / 60, 1) + ' min · ' + simOut.starts[i] + ' starts</div></div>').join('') +
    '<div><div class="k">Max starts / hour</div><div class="v">' + simOut.maxStartsHour + '</div></div></div>' +
    (simOut.startWarn ? '<div class="warn-box" style="margin-top:8px">⚠ Starts/hour ' + simOut.maxStartsHour + ' exceed the user limit of ' + simOut.startLimit + '. Check manufacturer data.</div>' : '<div class="ok-box" style="margin-top:8px">Starts/hour stayed within the user limit of ' + simOut.startLimit + '. ⚠ Confirm with the maker.</div>') +
    '</section>';
}

function viewBom() {
  const rows = result.bom.items.map((it) => '<tr><td>' + esc(it.name) + '</td><td>' + (it.unit === 'm' ? fmt(it.qty, 2) : it.qty) + ' ' + esc(it.unit) + '</td><td>' + esc(it.note) + '</td></tr>').join('');
  const fl = result.flange;
  return '<section class="panel"><h2 class="section-title">Bill of materials</h2>' +
    (fl ? '<p class="note-line">Flange DN' + fl.dn + ' ' + fl.family + ' ' + fl.rating + ': OD ' + fl.od + ' mm, PCD ' + fl.pcd + ' mm, ' + fl.n + ' × ' + fl.bolt + '.</p>' : '<p class="note-line">Flange table not loaded. ⚠</p>') +
    '<div style="overflow-x:auto"><table class="bom"><thead><tr><th>Item</th><th>Qty</th><th>Note</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="btn-row"><button type="button" class="btn btn-sm" id="btn-save">Save JSON</button>' +
    '<label class="btn btn-sm">Load JSON<input id="in-load" type="file" accept="application/json,.json" hidden></label></div></section>';
}

function viewNotes() {
  return '<section class="panel"><h2 class="section-title">Known gaps</h2><ul>' + D.GAPS.map((g) => '<li>' + esc(g) + '</li>').join('') + '</ul></section>' +
    '<section class="panel"><h2 class="section-title">Safety notes</h2>' +
    '<p>A wet well can be a confined space: enclosed, with a foreseeable risk of drowning, loss of consciousness or harmful gas. Avoid entry where the job can be done from the top. If entry is unavoidable, isolate incoming flow and the pumps, test the atmosphere, ventilate, and have a rescue plan that does not rely only on the emergency services.</p>' +
    '<p>Sewage can cause gastroenteritis, Weil’s disease and hepatitis. Keep dirty kit away from eating areas, wear suitable PPE, and wash before eating, drinking or smoking.</p>' +
    '<p class="note-line">Sources: HSE confined-space introduction, HSE L101, Water UK confined-space note, HSE INDG198. Planning aid only.</p></section>' +
    '<section class="panel sources"><h2 class="section-title">Sources</h2><ol>' +
    D.SOURCES.map((s) => '<li><b>' + esc(s.t) + '</b><br><a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.u) + '</a></li>').join('') +
    '</ol></section>';
}

function mount3d() {
  const host = $('view3d');
  if (!host) return;
  if (!viewer) viewer = new WetWell3D(host);
  else if (viewer.host !== host) {
    host.appendChild(viewer.renderer.domElement);
    viewer.host = host;
    viewer.controls.domElement = viewer.renderer.domElement;
  }
  viewer.onPick = (name) => {
    const el = $('view3d-pick');
    if (el) el.textContent = name;
  };
  viewer.build(result);
  viewer.resize();
  const see = $('btn-seethrough');
  if (see) see.setAttribute('aria-pressed', viewer.seeThrough ? 'true' : 'false');
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'explode') viewer.setExploded(true);
  if (shot === 'seethrough') viewer.setSeeThrough(true);
  if (shot === 'side' || shot === 'planview' || shot === 'detail') viewer.setPreset(shot === 'planview' ? 'plan' : shot);
}

function bind() {
  const on = (id, ev, fn) => { const el = $(id); if (el) el[ev] = fn; };
  document.querySelectorAll('[data-shape]').forEach((b) => { b.onclick = () => { state.well.shape = b.getAttribute('data-shape'); render(); }; });
  on('in-dia', 'onchange', (e) => { state.well.diameterM = L.num(e.target.value, 2.4); render(); });
  on('in-len', 'onchange', (e) => { state.well.lengthM = L.num(e.target.value, 3); render(); });
  on('in-wid', 'onchange', (e) => { state.well.widthM = L.num(e.target.value, 2.2); render(); });
  on('in-inv', 'onchange', (e) => { state.well.invertRl = L.num(e.target.value, 10); render(); });
  on('in-cov', 'onchange', (e) => { state.well.coverRl = L.num(e.target.value, 14.5); render(); });
  on('in-np', 'onchange', (e) => { state.pumpCount = parseInt(e.target.value, 10); render(); });
  on('in-mount', 'onchange', (e) => { state.mount = e.target.value; render(); });
  on('in-dn', 'onchange', (e) => { state.dn = parseInt(e.target.value, 10); L.ensurePipework(state); render(); });
  on('in-pn', 'onchange', (e) => { state.pn = parseInt(e.target.value, 10); render(); });
  on('in-dry', 'onchange', (e) => {
    state.well.dryWell = e.target.checked;
    const depth = L.wellDepthM(state.well);
    state.pipework = [0, 1, 2].map(() => D.defaultPipework(state.dn, depth, state.well.dryWell, state.well));
    render();
  });
  on('in-dl', 'onchange', (e) => { state.well.dryLengthM = L.num(e.target.value, 2.6); render(); });
  on('in-dw', 'onchange', (e) => { state.well.dryWidthM = L.num(e.target.value, 3.6); render(); });
  on('in-rsize', 'onchange', (e) => { state.rails.size = e.target.value; render(); });
  on('in-rmat', 'onchange', (e) => { state.rails.material = e.target.value; render(); });
  on('in-drop', 'onchange', (e) => { state.rails.upperDropM = L.num(e.target.value, 0.25); render(); });
  on('in-spc', 'onchange', (e) => { state.rails.interSpacingM = L.num(e.target.value, 3); render(); });
  on('in-inter', 'onchange', (e) => { state.rails.useIntermediate = e.target.checked; render(); });
  on('btn-lower', 'onclick', () => { setTab('views'); setTimeout(() => viewer && viewer.playLower(), 50); });
  on('btn-lower-3d', 'onclick', () => viewer && viewer.playLower());
  on('btn-explode-3d', 'onclick', () => viewer && viewer.setExploded(!viewer.exploded));
  on('btn-reset-view', 'onclick', () => viewer && viewer.resetView());
  on('btn-seethrough', 'onclick', () => {
    if (!viewer) return;
    viewer.setSeeThrough(!viewer.seeThrough);
    const see = $('btn-seethrough');
    if (see) see.setAttribute('aria-pressed', viewer.seeThrough ? 'true' : 'false');
  });
  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.onclick = () => viewer && viewer.setPreset(b.getAttribute('data-preset'));
  });
  document.querySelectorAll('[data-pump]').forEach((b) => { b.onclick = () => { const v = b.getAttribute('data-pump'); pipePump = v === 'header' ? 'header' : parseInt(v, 10); render(); }; });
  on('in-return', 'onchange', (e) => { state.returnOpen = e.target.checked; simOut = null; render(); });
  on('in-bench', 'onchange', (e) => { state.well.benching = e.target.checked; simOut = null; render(); });
  on('in-finish', 'onchange', (e) => { state.well.benchFinish = e.target.value; simOut = null; render(); });
  document.querySelectorAll('[data-add]').forEach((b) => {
    b.onclick = () => {
      const type = b.getAttribute('data-add');
      const part = { type: type, dn: state.dn, dir: '+z' };
      if (type === 'pipe') part.lengthM = 0.5;
      if (type === 'elbow90') part.dir = '+y';
      const target = pipePump === 'header' ? state.header : state.pipework[pipePump];
      target.push(part);
      render();
    };
  });
  document.querySelectorAll('.part-row').forEach((row) => {
    const i = parseInt(row.getAttribute('data-i'), 10);
    row.querySelectorAll('[data-k]').forEach((inp) => {
      inp.onchange = () => {
        const k = inp.getAttribute('data-k');
        const target = pipePump === 'header' ? state.header : state.pipework[pipePump];
        if (k === 'lengthM') target[i].lengthM = L.num(inp.value, 0.5);
        else target[i][k] = inp.value;
        if (k === 'type' && inp.value === 'pipe' && !target[i].lengthM) target[i].lengthM = 0.5;
        target[i].dn = state.dn;
        render();
      };
    });
  });
  document.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => {
      const target = pipePump === 'header' ? state.header : state.pipework[pipePump];
      target.splice(parseInt(b.getAttribute('data-del'), 10), 1);
      render();
    };
  });
  on('in-sens', 'onchange', (e) => { state.levels.sensor = e.target.value; render(); });
  on('in-rot', 'onchange', (e) => { state.control.rotate = e.target.value; render(); });
  on('in-stop', 'onchange', (e) => { state.levels.stopM = L.num(e.target.value, 0.8); render(); });
  on('in-duty', 'onchange', (e) => { state.levels.dutyStartM = L.num(e.target.value, 2.2); render(); });
  on('in-asst', 'onchange', (e) => { state.levels.assistStartM = L.num(e.target.value, 2.6); render(); });
  on('in-hla', 'onchange', (e) => { state.levels.hlaM = L.num(e.target.value, 3); render(); });
  on('in-low', 'onchange', (e) => { state.levels.lowCutM = L.num(e.target.value, 0.5); render(); });
  on('in-rh', 'onchange', (e) => { state.control.rotateHours = L.num(e.target.value, 24); render(); });
  on('in-lim', 'onchange', (e) => { state.control.startLimit = L.num(e.target.value, 10); render(); });
  on('in-floats', 'onchange', (e) => { state.levels.floats = e.target.checked; render(); });
  on('btn-plc', 'onclick', () => {
    const h = L.plcHandoff(state);
    try { localStorage.setItem(PLC_KEY, JSON.stringify(h)); } catch (e) { /* ignore */ }
    const m = $('plc-msg'); if (m) m.textContent = 'Settings written. Open PLC Basics — the Water tab shows the imported wet-well summary.';
  });
  on('btn-plc-json', 'onclick', () => download('wetwell-plc-handoff.json', L.plcHandoff(state)));
  on('in-qin', 'onchange', (e) => { state.sim.inflowLs = L.num(e.target.value, 8); simOut = null; render(); });
  on('in-dur', 'onchange', (e) => { state.sim.durationMin = L.num(e.target.value, 90); simOut = null; render(); });
  on('in-drl', 'onchange', (e) => { state.sim.dischargeRl = L.num(e.target.value, 15.5); simOut = null; render(); });
  on('in-ks', 'onchange', (e) => { state.sim.ksMm = L.num(e.target.value, 0.15); simOut = null; render(); });
  on('in-curve', 'onchange', (e) => { state.sim.curveId = e.target.value; if (e.target.value !== 'custom') state.sim.customCurve = null; simOut = null; render(); });
  on('btn-run', 'onclick', () => { simOut = L.simulate(state); render(); });
  on('in-curve-file', 'onchange', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = PL.parseCurve(JSON.parse(reader.result));
        if (!parsed.ok) { alert(parsed.error); return; }
        state.sim.customCurve = parsed.curve;
        state.sim.curveId = 'custom';
        simOut = null;
        render();
      } catch (err) { alert('Could not read that JSON file.'); }
    };
    reader.readAsText(file);
  });
  on('btn-save', 'onclick', () => download('wetwell-station.json', state));
  on('in-load', 'onchange', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = L.parseStation(JSON.parse(reader.result));
        if (!parsed.ok) { alert(parsed.error); return; }
        state = parsed.state; simOut = null; render();
      } catch (err) { alert('Could not read that station file.'); }
    };
    reader.readAsText(file);
  });
}

function download(name, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

function printSheet() {
  recompute();
  if (!simOut) simOut = L.simulate(state);
  $('print-sheet').innerHTML = '<h1>Wet-Well &amp; Pumping Station Builder</h1><p>DJK · planning aid only</p>' +
    Draw.planSvg(result) + Draw.sectionSvg(result) + Draw.detailSvg(result) + viewBom() +
    '<p>Duty ' + (result.duty.ok ? fmt(result.duty.qLs, 2) + ' L/s at ' + fmt(result.duty.hM, 2) + ' m' : 'not found') + '</p>';
  window.print();
}

function applyShot() {
  const params = new URLSearchParams(location.search);
  if (params.get('fresh') === '1') {
    try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
    state = D.defaultState();
  }
  const q = params.get('shot');
  if (q === '3d' || q === 'explode') tab = 'views';
  else if (q === 'rails') tab = 'rails';
  else if (q === 'sim') tab = 'sim';
  else if (q === 'bom') tab = 'bom';
  else if (q === 'pipe') tab = 'pipe';
  else if (q === 'notes') tab = 'notes';
}

document.querySelectorAll('.tab-btn').forEach((b) => { b.onclick = () => setTab(b.getAttribute('data-tab')); });
$('btn-reset').onclick = () => { state = D.defaultState(); simOut = null; render(); };
$('btn-print').onclick = printSheet;
applyShot();
render();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
