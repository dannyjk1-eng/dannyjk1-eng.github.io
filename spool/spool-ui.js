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

let selectedIdx = -1;

function angleFieldHtml(b, idx) {
  return '<div class="field angle-field"><span>Angle (° ' + angleDirNow() + ', 0–360)</span>' +
    '<input type="number" min="0" max="360" step="1" inputmode="decimal" value="' + b.angleDeg + '" data-idx="' + idx + '" data-k="angleDeg" aria-label="B' + (idx + 1) + ' angle in degrees">' +
    '<div class="angle-presets" role="group" aria-label="Angle presets">' +
      ANGLE_PRESETS.map((p) => '<button type="button" class="preset-btn' + (Number(b.angleDeg) === p ? ' active' : '') + '" data-idx="' + idx + '" data-preset-angle="' + p + '" aria-pressed="' + (Number(b.angleDeg) === p) + '">' + p + '°</button>').join('') +
    '</div>' +
  '</div>';
}

function kindSwitchHtml(b, idx) {
  const br = b.kind === 'branch';
  return '<span class="kind-switch" role="group" aria-label="Attachment kind">' +
    '<button type="button" class="kind-btn' + (!br ? ' active' : '') + '" data-kind="boss" data-idx="' + idx + '">Boss</button>' +
    '<button type="button" class="kind-btn' + (br ? ' active' : '') + '" data-kind="branch" data-idx="' + idx + '">Flanged Branch</button>' +
  '</span>';
}

function branchOptionsHtml(selected) {
  const opts = LOGIC.branchDnOptions(PIPE_DATA_SRC, state.pipeSeriesId, state.pipeDn);
  return opts.map((s) => '<option value="' + s.dn + '"' + (Number(selected) === s.dn ? ' selected' : '') + '>DN' + s.dn + (s.nps ? ' (' + s.nps + ')' : '') + ' — Ø' + s.od + '</option>').join('');
}

function flangeTableOptionsHtml(selected) {
  return LOGIC.getFlangeTables(FLANGE_TABLES_SRC).map((t) => '<option value="' + t.id + '"' + (t.id === selected ? ' selected' : '') + '>' + escHtml(t.displayName) + '</option>').join('');
}

function defaultBranchTableId() {
  return (state.endA && state.endA.enabled && state.endA.tableId) ? state.endA.tableId : 'EN1092-1_PN16';
}

function renderBossList() {
  const host = $('boss-list');
  host.innerHTML = '';
  if (!state.bosses || state.bosses.length === 0) {
    host.innerHTML = '<div class="empty-boss">No bosses or branches added. Use the buttons above to add a weld-on boss or a flanged branch.</div>';
    renderDial();
    return;
  }

  state.bosses.forEach((b, idx) => {
    const card = document.createElement('div');
    const compBoss = computed && computed.bosses[idx];
    const isBranch = b.kind === 'branch';
    card.className = 'boss-card' + (isBranch ? ' branch-card' : '') + (compBoss && compBoss.hasClash ? ' boss-clash' : '') + (idx === selectedIdx ? ' card-selected' : '');
    card.setAttribute('data-card', String(idx));

    const xField = '<label class="field"><span>X from ' + (effectiveDatum() === 'back' ? 'back of flange' : 'front face') + ' (mm)</span><input type="number" min="0" max="6000" step="5" value="' + b.xMm + '" data-idx="' + idx + '" data-k="xMm"></label>';
    let body = '';
    let title = '';
    if (isBranch) {
      const cb = compBoss && compBoss.branch;
      const dnSel = cb ? cb.dn : b.branchDn;
      const tableSel = b.branchTableId || defaultBranchTableId();
      const projVal = cb ? cb.projectionMm : (b.projectionMm || '');
      title = 'B' + (idx + 1) + ' · DN' + (dnSel || '') + ' Flanged Branch';
      body =
        '<label class="field"><span>Branch DN (live from Pipes)</span><select data-idx="' + idx + '" data-k="branchDn">' + branchOptionsHtml(dnSel) + '</select></label>' +
        xField +
        '<label class="field span-2"><span>Branch flange standard &amp; rating</span><select data-idx="' + idx + '" data-k="branchTableId">' + flangeTableOptionsHtml(tableSel) + '</select></label>' +
        '<label class="field"><span>Branch flange type</span><select data-idx="' + idx + '" data-k="branchConn">' +
          '<option value="SO"' + (b.branchConn !== 'WN' ? ' selected' : '') + '>Slip-On (SO)</option>' +
          '<option value="WN"' + (b.branchConn === 'WN' ? ' selected' : '') + '>Weld-Neck (WN)</option>' +
        '</select></label>' +
        '<label class="field"><span>Projection, CL to flange face (mm)</span><input type="number" min="0" max="3000" step="5" value="' + projVal + '" data-idx="' + idx + '" data-k="projectionMm"></label>' +
        angleFieldHtml(b, idx);
    } else {
      const presetOpts = LOGIC.BOSS_PRESETS.map((p) =>
        '<option value="' + p.id + '"' + (p.id === b.preset ? ' selected' : '') + '>' + p.label + '</option>'
      ).join('');
      const style = (b.style === 'NPT' || b.style === 'PLAIN') ? b.style : 'BSP';
      title = 'B' + (idx + 1) + ' · ' + (compBoss ? compBoss.thread : b.sizeLabel + ' Boss');
      body =
        '<label class="field"><span>Size</span><select data-idx="' + idx + '" data-k="preset">' + presetOpts + '</select></label>' +
        xField +
        '<label class="field span-2"><span>Boss style</span><select data-idx="' + idx + '" data-k="style">' +
          LOGIC.BOSS_STYLES.map((st) => '<option value="' + st.id + '"' + (st.id === style ? ' selected' : '') + '>' + st.label + '</option>').join('') +
        '</select></label>' +
        angleFieldHtml(b, idx);
    }

    let readout = '';
    if (compBoss) {
      readout = '<div class="boss-x-readout">From front face: <b>' + compBoss.xFromFront + ' mm</b>' +
        (compBoss.xFromBack != null ? ' · From back of flange: <b>' + compBoss.xFromBack + ' mm</b>' : '') +
        ' · ' + escHtml(compBoss.angleLabel || '') + '</div>';
      if (isBranch && compBoss.branch) {
        const br = compBoss.branch;
        const f = br.flange;
        readout += '<div class="branch-readout">Branch pipe ' + (br.pipe ? 'Ø' + br.pipe.od + ' × ' + br.pipe.wall + ' mm' : '—') +
          ' · Flange OD Ø' + f.od + ', PCD Ø' + f.pcd + ', ' + f.n + '×Ø' + f.hole + ', t ' + f.thickness + ' mm' +
          ' · Projection <b>' + br.projectionMm + ' mm</b> (min ' + br.minProjection + ') · Branch cut ≈ <b>' + br.cutLength + ' mm</b></div>';
      }
    }

    card.innerHTML =
      '<div class="boss-card-head">' +
        '<span class="boss-tag">' + escHtml(title) + '</span>' +
        kindSwitchHtml(b, idx) +
        '<button type="button" class="btn-icon-del" data-del="' + idx + '" aria-label="Remove B' + (idx + 1) + '">Remove</button>' +
      '</div>' +
      '<div class="boss-grid">' + body + '</div>' +
      readout;
    host.appendChild(card);
  });
  renderDial();
}

function nextXGuess() {
  const count = state.bosses.length;
  return Math.round(Math.max(180, Math.min(state.lengthMm - 180, state.lengthMm * (0.35 + (count % 3) * 0.22))));
}

function addBranch() {
  const count = state.bosses.length;
  state.bosses.push({
    id: 'r' + Date.now() + '_' + count,
    kind: 'branch',
    branchConn: 'SO',
    branchTableId: defaultBranchTableId(),
    xMm: nextXGuess(),
    angleDeg: count % 2 === 0 ? 0 : 90,
  });
  selectedIdx = state.bosses.length - 1;
  recomputeAndRender(false);
  renderBossList();
}

function setKind(idx, kind) {
  const b = state.bosses[idx];
  if (!b) return;
  if (kind === 'branch') {
    b.kind = 'branch';
    if (!b.branchConn) b.branchConn = 'SO';
    if (!b.branchTableId) b.branchTableId = defaultBranchTableId();
  } else {
    b.kind = 'boss';
    if (!b.preset) b.preset = '1';
  }
  recomputeAndRender(false);
  renderBossList();
}

// ---------------- Live end-on angle dial ----------------
const DIAL = { size: 320, cx: 160, cy: 160 };

function dialAngleFromPointer(svg, ev) {
  const pt = svg.createSVGPoint();
  pt.x = ev.clientX; pt.y = ev.clientY;
  const m = svg.getScreenCTM();
  if (!m) return null;
  const p = pt.matrixTransform(m.inverse());
  const dx = p.x - DIAL.cx;
  const dy = p.y - DIAL.cy;
  if (Math.hypot(dx, dy) < 4) return null;
  // CW degrees from top: right = +90 CW
  let cw = (Math.atan2(dx, -dy) * 180) / Math.PI;
  cw = (cw + 360) % 360;
  return cw;
}

function snapAngle(deg) {
  const snaps = [0, 45, 90, 180, 270, 360];
  for (const s of snaps) {
    if (Math.abs(deg - s) <= 3) return s % 360 === 0 && s === 360 ? 360 : s;
  }
  return Math.round(deg) % 360;
}

function selectCard(idx) {
  selectedIdx = idx;
  document.querySelectorAll('#boss-list .boss-card').forEach((c) => {
    c.classList.toggle('card-selected', Number(c.getAttribute('data-card')) === idx);
  });
  renderDial();
}

function renderDial() {
  const host = $('angle-dial');
  if (!host) return;
  const dir = angleDirNow();
  const cap = $('dial-caption');
  if (cap) cap.textContent = 'Drag any handle around the pipe · 0° = Top · ' + dir + ' from front';
  const c = computed;
  if (!c) { host.innerHTML = ''; return; }
  const { size, cx, cy } = DIAL;
  const flA = c.endA.enabled && c.endA.spec ? c.endA.spec : null;
  const maxFeat = c.bosses.reduce((m, b) => Math.max(m, b.kind === 'branch' && b.branch ? b.branch.flange.od : 0), 0);
  const outerMm = Math.max(flA ? flA.od : c.pipe.od * 1.6, c.pipe.od * 1.6, maxFeat * 0.9);
  const R = 108; // px radius for outerMm/2
  const k = R / (outerMm / 2);
  const pipeR = (c.pipe.od / 2) * k;
  const boreR = Math.max(3, (c.pipe.id / 2) * k);
  const out = [];
  out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="End-on dial looking at the front of End A">');
  out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 34) + '" fill="#f8fafc" stroke="#e2e8f0"/>');
  if (flA) {
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (flA.od / 2 * k).toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="1.4"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (flA.rf / 2 * k).toFixed(1) + '" fill="#f1f5f9" stroke="#94a3b8"/>');
    const pcdR = flA.pcd / 2 * k;
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + pcdR.toFixed(1) + '" fill="none" stroke="#0369a1" stroke-width="0.8" stroke-dasharray="5,3"/>');
    for (let i = 0; i < flA.n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / flA.n - Math.PI / 2;
      out.push('<circle cx="' + (cx + Math.cos(a) * pcdR).toFixed(1) + '" cy="' + (cy + Math.sin(a) * pcdR).toFixed(1) + '" r="' + Math.max(2, flA.hole / 2 * k).toFixed(1) + '" fill="#ffffff" stroke="#0f172a" stroke-width="0.9"/>');
    }
  }
  out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + pipeR.toFixed(1) + '" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.4"/>');
  out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + boreR.toFixed(1) + '" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>');
  // 45° tick marks
  for (let a = 0; a < 360; a += 45) {
    const r0 = R + 4, r1 = a % 90 === 0 ? R + 12 : R + 9;
    const rad = (a * Math.PI) / 180;
    out.push('<line x1="' + (cx + Math.sin(rad) * r0).toFixed(1) + '" y1="' + (cy - Math.cos(rad) * r0).toFixed(1) + '" x2="' + (cx + Math.sin(rad) * r1).toFixed(1) + '" y2="' + (cy - Math.cos(rad) * r1).toFixed(1) + '" stroke="#94a3b8" stroke-width="1.2"/>');
  }
  const lab = (txt, x, y, anchor) => '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '" font-size="12" font-weight="700" fill="#475569">' + txt + '</text>';
  out.push(lab('0°', cx, cy - R - 18, 'middle'));
  out.push(lab('180°', cx, cy + R + 28, 'middle'));
  out.push(lab(dir === 'CCW' ? '270°' : '90°', cx + R + 16, cy + 4, 'start'));
  out.push(lab(dir === 'CCW' ? '90°' : '270°', cx - R - 16, cy + 4, 'end'));

  const handleR = R + 2;
  c.bosses.forEach((b, idx) => {
    const rad = ((b.cwDeg || 0) * Math.PI) / 180;
    const ux = Math.sin(rad), uy = -Math.cos(rad);
    const isBranch = b.kind === 'branch';
    const col = b.hasClash ? '#dc2626' : (isBranch ? '#4338ca' : '#0f766e');
    const stubW = isBranch && b.branch && b.branch.pipe ? Math.max(8, b.branch.pipe.od * k) : Math.max(7, b.bossOd * k);
    const tipR = Math.min(handleR - 16, pipeR + (isBranch ? 46 : 30));
    // stub
    out.push('<line x1="' + (cx + ux * pipeR * 0.8).toFixed(1) + '" y1="' + (cy + uy * pipeR * 0.8).toFixed(1) + '" x2="' + (cx + ux * tipR).toFixed(1) + '" y2="' + (cy + uy * tipR).toFixed(1) + '" stroke="' + col + '" stroke-width="' + stubW.toFixed(1) + '" stroke-linecap="butt" opacity="0.85"/>');
    if (isBranch && b.branch) {
      const flW = Math.max(stubW + 10, b.branch.flange.od * k * 0.55);
      const px = -uy, py = ux;
      const fx = cx + ux * tipR, fy = cy + uy * tipR;
      out.push('<line x1="' + (fx - px * flW / 2).toFixed(1) + '" y1="' + (fy - py * flW / 2).toFixed(1) + '" x2="' + (fx + px * flW / 2).toFixed(1) + '" y2="' + (fy + py * flW / 2).toFixed(1) + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>');
    }
    const hx = cx + ux * handleR, hy = cy + uy * handleR;
    const sel = idx === selectedIdx;
    out.push('<g class="dial-handle" data-dial-idx="' + idx + '">' +
      '<circle cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="16" fill="' + col + '" stroke="' + (sel ? '#f59e0b' : '#ffffff') + '" stroke-width="' + (sel ? 3.5 : 2) + '"/>' +
      '<text x="' + hx.toFixed(1) + '" y="' + (hy + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff" pointer-events="none">' + b.tag + '</text>' +
      '<title>' + b.tag + ' · ' + (b.angleLabel || '') + '</title>' +
    '</g>');
  });
  out.push('</svg>');
  host.innerHTML = out.join('');
}

function wireDial() {
  const host = $('angle-dial');
  if (!host) return;
  let dragIdx = -1;
  host.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-dial-idx]');
    if (!g) return;
    dragIdx = Number(g.getAttribute('data-dial-idx'));
    selectCard(dragIdx);
    try { host.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  host.addEventListener('pointermove', (e) => {
    if (dragIdx < 0 || !state.bosses[dragIdx]) return;
    const svg = host.querySelector('svg');
    if (!svg) return;
    const cw = dialAngleFromPointer(svg, e);
    if (cw == null) return;
    let entered = angleDirNow() === 'CCW' ? (360 - cw) % 360 : cw;
    entered = snapAngle(entered);
    const b = state.bosses[dragIdx];
    if (Number(b.angleDeg) === entered) return;
    b.angleDeg = entered;
    recomputeAndRender(false);
    const inp = document.querySelector('#boss-list [data-idx="' + dragIdx + '"][data-k="angleDeg"]');
    if (inp) inp.value = String(entered);
    refreshPresetHighlight(dragIdx);
    refreshBossReadouts();
    e.preventDefault();
  });
  const end = (e) => {
    if (dragIdx < 0) return;
    dragIdx = -1;
    try { host.releasePointerCapture(e.pointerId); } catch (_) {}
    renderBossList();
  };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);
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
    kind: 'boss',
    style: 'BSP',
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
  renderDial();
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
    ? '<tr><td colspan="5">No bosses or branches specified.</td></tr>'
    : s.bosses.map((b) => (b.kind === 'branch' && b.branch)
        ? '<tr><td>' + b.tag + ' Flanged Branch</td><td>' + escHtml(b.thread) + '</td><td>Branch pipe ' + (b.branch.pipe ? 'Ø' + b.branch.pipe.od + ' × ' + b.branch.pipe.wall + ' mm' : '—') + ' · Flange OD Ø' + b.branch.flange.od + ', PCD Ø' + b.branch.flange.pcd + ', ' + b.branch.flange.n + '×Ø' + b.branch.flange.hole + ' · Cut ≈ ' + b.branch.cutLength + ' mm</td><td>P = ' + b.branch.projectionMm + ' mm from CL · X = ' + b.xFromFront + ' mm from front face' + (b.xFromBack != null ? ' (' + b.xFromBack + ' mm from back of flange)' : '') + ' · ' + escHtml(b.angleLabel || '') + '</td><td>1</td></tr>'
        : '<tr><td>' + b.tag + ' Boss</td><td>' + b.thread + ' (' + b.sizeLabel + ')</td><td>OD Ø' + b.bossOd + ' × H ' + b.bossHeight + ' mm · Bore Ø' + b.bossBore + ' mm</td><td>X = ' + b.xFromFront + ' mm from front face' + (b.xFromBack != null ? ' (' + b.xFromBack + ' mm from back of flange)' : '') + ' · ' + escHtml(b.angleLabel || '') + '</td><td>1</td></tr>'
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
  $('btn-add-boss').addEventListener('click', () => addBossPreset('1'));
  $('btn-add-branch').addEventListener('click', () => addBranch());
  wireDial();

  // Boss list event delegation
  $('boss-list').addEventListener('click', (e) => {
    const kb = e.target.closest('[data-kind]');
    if (kb) {
      setKind(Number(kb.getAttribute('data-idx')), kb.getAttribute('data-kind'));
      return;
    }
    const cardEl = e.target.closest('.boss-card');
    if (cardEl && !e.target.closest('input,select,button')) selectCard(Number(cardEl.getAttribute('data-card')));
  });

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
      const p = LOGIC.BOSS_PRESETS.find((x) => x.id === el.value) || LOGIC.BOSS_PRESETS[4];
      b.preset = p.id;
      b.sizeLabel = p.label;
      b.thread = LOGIC.bossStyleThread(p, b.style || 'BSP');
      b.bossOd = p.od;
      b.bossHeight = p.height;
      b.bossBore = p.bore;
      recomputeAndRender(false);
      renderBossList();
    } else if (k === 'style') {
      b.style = el.value;
      const p = LOGIC.BOSS_PRESETS.find((x) => x.id === b.preset) || LOGIC.BOSS_PRESETS[4];
      b.thread = LOGIC.bossStyleThread(p, b.style);
      recomputeAndRender(false);
      renderBossList();
    } else if (k === 'branchDn') {
      b.branchDn = Number(el.value);
      recomputeAndRender(false);
      renderBossList();
    } else if (k === 'branchTableId') {
      b.branchTableId = el.value;
      recomputeAndRender(false);
      renderBossList();
    } else if (k === 'branchConn') {
      b.branchConn = el.value === 'WN' ? 'WN' : 'SO';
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
    } else if (k === 'projectionMm') {
      const v = Number(el.value);
      if (Number.isFinite(v) && v > 0) { b.projectionMm = Math.round(v); recomputeAndRender(false); }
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
