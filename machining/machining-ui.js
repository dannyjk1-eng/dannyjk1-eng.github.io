/* machining-ui.js — builds every screen. Global: MachiningUI. Storage keys machiningRef.* */
(function () {
  'use strict';
  const D = window.MACHINING_DATA, L = window.MachiningLogic, U = L.U;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (() => { try { const k = '__mr'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; } catch (e) { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })();
  const get = (k, d) => { try { const v = store.getItem('machiningRef.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => store.setItem('machiningRef.' + k, JSON.stringify(v));
  const FLAG = '<span class="flag" title="Uncertain or derived value — see notes">⚠</span>';

  /* ---------- number formatting ---------- */
  function fmt(v, dp) { if (v == null || !isFinite(v)) return '—'; return Number(v).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  function units() { return Object.assign({}, L.UNIT_DEFAULT, get('units', {})); }
  function fSpeed(mmin) { const u = units().speed; const v = L.cvSpeed(mmin, u); const dp = u === 'ms' ? 2 : (u === 'mmin' && v < 100) ? 1 : 0; return fmt(v, dp) + ' ' + (u === 'ms' ? 'm/s' : u === 'sfm' ? 'ft/min' : 'm/min'); }
  function fSpeedR(lo, hi) { const u = units().speed; const a = L.cvSpeed(lo, u), b = L.cvSpeed(hi, u); const dp = u === 'ms' ? 2 : (u === 'mmin' && b < 100) ? 1 : 0; return (Math.abs(a - b) < 1e-9 ? fmt(a, dp) : fmt(a, dp) + '–' + fmt(b, dp)) + ' ' + (u === 'ms' ? 'm/s' : u === 'sfm' ? 'ft/min' : 'm/min'); }
  function fFeedNum(mm) { const u = units().feed; return u === 'in' ? fmt(mm / U.IN_MM, 4) : fmt(mm, mm < 0.1 ? 3 : 2); }
  function fFeed(mm, per) { return fFeedNum(mm) + ' ' + (units().feed === 'in' ? 'in' : 'mm') + '/' + per; }
  function fFeedR(lo, hi, per) { return (Math.abs(lo - hi) < 1e-12 ? fFeedNum(lo) : fFeedNum(lo) + '–' + fFeedNum(hi)) + ' ' + (units().feed === 'in' ? 'in' : 'mm') + '/' + per; }
  function fTable(mmmin) { const u = units().table; return u === 'ipm' ? fmt(mmmin / U.IN_MM, 1) + ' in/min' : fmt(mmmin, 0) + ' mm/min'; }
  function fLen(mm, dp) { const u = units().length; return u === 'in' ? fmt(mm / U.IN_MM, dp == null ? 3 : dp + 2) + ' in' : fmt(mm, dp == null ? 1 : dp) + ' mm'; }
  const lenUnit = () => (units().length === 'in' ? 'in' : 'mm');
  const rpmTxt = (n) => fmt(Math.round(n), 0) + ' rpm';
  const srcNames = (keys) => keys.filter(Boolean).map((k) => '<a href="#sources" data-go="sources">' + esc((D.SOURCES[k] || { title: k }).title.split(' — ')[0].split(',')[0]) + '</a>').join('; ');
  // short labels so the closed dropdown never cuts text off on a phone (full names are in the reference tables)
  const MAT_SHORT = { mild: 'Mild steel (EN1A, EN3, 1018)', medc: 'Medium carbon steel (EN8, 1045)', highc: 'High carbon / silver steel (EN9)', alloy: 'Alloy steel (EN24, 4140)', ss: 'Stainless 304 / 316', ci: 'Cast iron, grey', al: 'Aluminium alloys', brass: 'Brass (free-cutting)', bronze: 'Bronze, gunmetal / leaded', pbronze: 'Phosphor / HT bronze', cu: 'Copper', nylon: 'Nylon (PA)', acetal: 'Acetal (POM, Delrin)', ptfe: 'PTFE' };
  const matOptions = (sel) => D.MATERIALS.map((m) => '<option value="' + m.id + '"' + (m.id === sel ? ' selected' : '') + '>' + esc(MAT_SHORT[m.id] || m.name) + '</option>').join('');
  const seg = (name, opts, val) => '<div class="seg" data-seg="' + name + '" role="group">' + opts.map(([v, t]) => '<button type="button" data-v="' + v + '"' + (v === val ? ' class="on"' : '') + '>' + t + '</button>').join('') + '</div>';
  const num = (v) => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : NaN; };

  /* ---------- units panel ---------- */
  function unitsPanel() {
    const u = units();
    const sel = (k, opts) => '<select data-unit="' + k + '">' + opts.map(([v, t]) => '<option value="' + v + '"' + (u[k] === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>';
    const sum = (u.speed === 'mmin' ? 'm/min' : u.speed === 'ms' ? 'm/s' : 'SFM') + ' · ' + (u.feed === 'in' ? 'in' : 'mm') + ' feeds · ' + (u.table === 'ipm' ? 'in/min' : 'mm/min') + ' · ' + (u.length === 'in' ? 'inch' : 'mm') + ' sizes';
    return '<details class="units"><summary>Units: ' + sum + '</summary>' +
      '<div class="btns" style="margin:0 0 8px"><button type="button" class="btn" data-uset="metric">All metric</button><button type="button" class="btn" data-uset="imperial">All imperial</button></div>' +
      '<div class="row2"><div class="field"><label>Cutting speed</label>' + sel('speed', [['mmin', 'm/min'], ['ms', 'm/s'], ['sfm', 'ft/min (SFM)']]) + '</div>' +
      '<div class="field"><label>Feed (per rev / tooth)</label>' + sel('feed', [['mm', 'mm'], ['in', 'inch']]) + '</div>' +
      '<div class="field"><label>Table feed</label>' + sel('table', [['mmmin', 'mm/min'], ['ipm', 'in/min (IPM)']]) + '</div>' +
      '<div class="field"><label>Sizes you type</label>' + sel('length', [['mm', 'mm'], ['in', 'inches']]) + '</div></div></details>';
  }

  /* ---------- machine speeds ---------- */
  const KIND_WORD = { lathe: 'lathe', mill: 'mill', drill: 'drill' };
  function machinesFor(kind) { return D.PRESETS.filter((p) => p.kind === kind).concat(L.loadMachines(store).filter((m) => m.kind === kind)); }
  function selectedMachine(kind) { const id = get('sel.' + kind, ''); return machinesFor(kind).find((m) => m.id === id) || null; }
  function machineBlock(kind) {
    const list = machinesFor(kind), cur = selectedMachine(kind);
    const presets = list.filter((m) => m.preset), mine = list.filter((m) => !m.preset);
    const opt = (m) => '<option value="' + esc(m.id) + '"' + (cur && cur.id === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    let html = '<div class="mr-machine" data-mkind="' + kind + '"><div class="field" style="margin-bottom:6px"><label for="mr-msel-' + kind + '">My machine speeds</label>' +
      '<select id="mr-msel-' + kind + '" data-msel="' + kind + '"><option value="">No machine — show exact rpm</option>' +
      (presets.length ? '<optgroup label="Presets">' + presets.map(opt).join('') + '</optgroup>' : '') +
      '<optgroup label="My machines">' + (mine.length ? mine.map(opt).join('') : '<option value="" disabled>None yet — tap Add machine</option>') + '</optgroup></select></div>';
    if (cur) {
      html += '<div class="note">' + cur.ranges.map((r) => '<b>' + esc(r.label) + ':</b> ' + r.rpm.join(', ') + ' rpm').join('<br>') + '</div>';
      if (cur.note) html += '<div class="warnbox">⚠ ' + esc(cur.note) + ' <a href="#sources" data-go="sources">Source</a></div>';
    } else if (kind === 'lathe') {
      html += '<div class="note">Harrison M300: the standard 3-phase machine has 12 speeds, 40–2500 rpm. Add yours from the speed plate with <b>Add machine</b>.</div>';
    }
    html += '<div class="btns"><button type="button" class="btn" data-madd="' + kind + '">Add machine</button>' +
      '<button type="button" class="btn" data-medit="' + kind + '"' + (!cur || cur.preset ? ' disabled' : '') + '>Edit</button>' +
      '<button type="button" class="btn" data-mdel="' + kind + '"' + (!cur || cur.preset ? ' disabled' : '') + '>Delete</button>' +
      '<button type="button" class="btn" data-mbak="' + kind + '">Back up / move</button></div>' +
      '<div data-meditor="' + kind + '"></div></div>';
    return html;
  }
  function editorHtml(kind, m) {
    const r1 = m && m.ranges[0], r2 = m && m.ranges[1];
    return '<div class="mr-editor"><h3>' + (m ? 'Edit machine' : 'Add a ' + KIND_WORD[kind]) + '</h3>' +
      '<input type="hidden" data-f="id" value="' + esc(m ? m.id : '') + '">' +
      '<div class="field"><label>Name</label><input type="text" data-f="name" maxlength="60" placeholder="e.g. Workshop pillar drill" value="' + esc(m ? m.name : '') + '"></div>' +
      '<div class="row2"><div class="field"><label>Range name</label><input type="text" data-f="l1" maxlength="30" value="' + esc(r1 ? r1.label : 'Speeds') + '"></div>' +
      '<div class="field"><label>&nbsp;</label><div class="hint">e.g. Speeds, Low, Back gear</div></div></div>' +
      '<div class="field"><label>rpm steps</label><textarea data-f="s1" rows="2" placeholder="210, 360, 600, 1000, 1650, 2580">' + esc(r1 ? r1.rpm.join(', ') : '') + '</textarea><div class="hint">Type the speeds from the speed plate, separated by commas or spaces.</div></div>' +
      '<label class="note" style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" data-f="two"' + (r2 ? ' checked' : '') + '> Separate high and low range</label>' +
      '<div data-f="r2box"' + (r2 ? '' : ' hidden') + '><div class="field"><label>Second range name</label><input type="text" data-f="l2" maxlength="30" value="' + esc(r2 ? r2.label : 'High') + '"></div>' +
      '<div class="field"><label>Second range rpm steps</label><textarea data-f="s2" rows="2">' + esc(r2 ? r2.rpm.join(', ') : '') + '</textarea></div></div>' +
      '<div class="warnbox" data-f="err" hidden></div>' +
      '<div class="btns"><button type="button" class="btn primary" data-msave="' + kind + '">Save machine</button><button type="button" class="btn" data-mcancel="' + kind + '">Cancel</button></div></div>';
  }
  function backupHtml(kind) {
    return '<div class="mr-editor"><h3>Back up or move your machines</h3><p class="note">Copy this text and keep it (or paste it into this app on another phone). It holds all your lathes, mills and drills.</p>' +
      '<textarea data-bk="out" readonly rows="4">' + esc(L.exportMachines(store)) + '</textarea>' +
      '<div class="btns"><button type="button" class="btn" data-bkcopy="' + kind + '">Copy</button><span data-bk="ok" class="copyok"></span></div>' +
      '<h3>Import</h3><textarea data-bk="in" rows="3" placeholder="Paste backed-up machine text here"></textarea>' +
      '<div class="warnbox" data-bk="msg" hidden></div>' +
      '<div class="btns"><button type="button" class="btn primary" data-bkimp="' + kind + '">Import</button><button type="button" class="btn" data-mcancel="' + kind + '">Close</button></div></div>';
  }
  function machineResult(kind, rpmUse) {
    const m = selectedMachine(kind); if (!m || !(rpmUse > 0)) return '';
    const mm = L.machineMatch(m, rpmUse); const o = mm.overall;
    let html = '<div class="big"><div class="wide"><div class="k">On ' + esc(m.name.replace(/ ⚠$/, '')) + '</div>';
    if (o.below != null) {
      html += '<div class="v">' + rpmTxt(o.below) + '</div><div class="s">nearest available speed at or below ' + rpmTxt(rpmUse) + (o.inRange.length && m.ranges.length > 1 ? ' (' + esc(o.inRange.join(' / ')) + ')' : '') + (o.above != null ? '. Next step up: ' + rpmTxt(o.above) : '') + '</div>';
    } else {
      html += '<div class="v">' + rpmTxt(o.lowest) + ' ⚠</div><div class="s">Your slowest speed is faster than the ' + rpmTxt(rpmUse) + ' worked out. Use it with a lighter cut and feed, and watch the tool.</div>';
    }
    html += '</div></div>';
    if (m.ranges.length > 1) html += '<div class="note">' + mm.per.map((p) => '<b>' + esc(p.label) + ':</b> ' + (p.below != null ? rpmTxt(p.below) : 'all steps above (' + rpmTxt(p.lowest) + ' lowest)')).join(' · ') + '</div>';
    return html;
  }

  /* ---------- notes ---------- */
  function notesHtml(notes, flagged) { if (!notes || !notes.length) return ''; return '<ul class="notes">' + notes.map((n) => '<li>' + (flagged && /⚠|TC 9-524 says carbide|no .* row|stand-in|transposed|garbled|Ensinger does not|nearest|interpolated|outside|upper guide/i.test(n) ? '⚠ ' : '') + esc(n) + '</li>').join('') + '</ul>'; }

  /* ================= SCREENS ================= */
  const state = { tab: get('tab', 'fits'), sub: get('sub', {}) };
  function subSeg(tab, opts) { const v = state.sub[tab] || opts[0][0]; return { v, html: seg('sub-' + tab, opts, v) }; }

  /* ---------- "How to use these tables" panels (Reference views) ----------
   * Every figure is computed from the app's own data with the app's own calculators (fixed example: 50 mm, mild steel),
   * always in the tables' own units (m/min, mm), whatever units are chosen elsewhere. */
  const HW_D = 50, HW_Z = 4;
  const hwN = (v, dp) => fmt(v, dp);
  const hwRpm = (n) => fmt(Math.round(n), 0);
  const hwUm = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  function howTo(tab, cols, rows, steps, foot) {
    return '<details class="howto" data-howto="' + tab + '"><summary>How to use these tables</summary><div class="howto-body">' +
      '<div class="scroll"><table class="data how"><tr>' + cols.map((c) => '<th class="l">' + c + '</th>').join('') + '</tr>' +
      rows.map((r) => '<tr>' + r.map((c) => '<td class="l">' + c + '</td>').join('') + '</tr>').join('') + '</table></div>' +
      '<h3>Worked example: 50 mm mild steel shaft</h3><ol class="steps">' + steps.map((s) => '<li>' + s + '</li>').join('') + '</ol>' +
      (foot ? '<p class="note">' + foot + '</p>' : '') + '</div></details>';
  }
  function howToFits() {
    const r = L.fitCalc(HW_D, 'H7/g6'), info = L.FITS.find((x) => x.fit === 'H7/g6');
    const h = r.hole, s = r.shaft;
    return howTo('fits', ['Table', 'What it shows / which row to use'], [
      ['Clearance, transition and interference', 'Explains the three fit types and how to read a class: the letter sets where the tolerance sits, the number is the IT grade. Capitals = holes, lower case = shafts.'],
      ['Preferred fits', 'Each preferred fit, its type and typical use. Pick the fit by the job (running, sliding, locating, press). The type shown is worked out at the size in the Fits calculator.'],
      ['Deviations at … mm, µm', 'Upper / lower deviation for each hole and shaft class, in the size range of the calculator size. Limit = nominal size + deviation ÷ 1000 (mm).'],
      ['IT tolerance grades, µm', 'Width of the tolerance zone by size range and grade. Find the row whose size range contains your size.'],
    ], [
      'Size range: 50 mm is in <b>' + esc(r.range) + '</b>, so use that row of the IT grades table and the deviations shown for 50 mm (ISO size ranges run from “over” the lower size “to” the upper size).',
      'Hole H7 from the holes row: <b>' + hwUm(h.ES) + ' / ' + hwUm(h.EI) + ' µm</b> → ' + fmt(h.max, 3) + ' / ' + fmt(h.min, 3) + ' mm.',
      'Shaft g6 from the shafts row: <b>' + hwUm(s.es) + ' / ' + hwUm(s.ei) + ' µm</b> → ' + fmt(s.max, 3) + ' / ' + fmt(s.min, 3) + ' mm.',
      'Loosest: largest hole − smallest shaft = ' + fmt(h.max, 3) + ' − ' + fmt(s.min, 3) + ' = <b>' + fmt(r.maxClearance / 1000, 3) + ' mm clearance</b>.',
      'Tightest: smallest hole − largest shaft = ' + fmt(h.min, 3) + ' − ' + fmt(s.max, 3) + ' = <b>' + fmt(r.minClearance / 1000, 3) + ' mm clearance</b>.',
      'There is always a gap, so it is a <b>' + r.type + '</b> fit. Preferred fits lists H7/g6 as "' + esc(info.name) + '".',
    ], 'The deviations tables follow the size typed in the Fits calculator; this example fixes it at 50 mm.');
  }
  function howToLathe() {
    const hr = L.latheCalc({ material: 'mild', op: 'rough', tool: 'hss', dia: HW_D });
    const hf = L.latheCalc({ material: 'mild', op: 'finish', tool: 'hss', dia: HW_D });
    const cr = L.latheCalc({ material: 'mild', op: 'rough', tool: 'carbide', dia: HW_D });
    const cf = L.latheCalc({ material: 'mild', op: 'finish', tool: 'carbide', dia: HW_D });
    const fd = hr.feed;
    return howTo('lathe', ['Table', 'What it shows / which row to use'], [
      ['Turning speeds used by the calculator, m/min', 'Find your material row. HSS: lower end = roughing, higher end = finishing. Carbide: rough – finish.'],
      ['RoyMech turning speeds, m/min (rough / finish)', 'The RoyMech source figures, rough / finish, for HSS and carbide.'],
      ['Feeds, mm/rev', 'Roughing and finishing feed per revolution for the material row (HSS or carbide).'],
      ['Parting off', 'Sandvik start feed for carbide parting inserts, by bar diameter and insert width.'],
      ['Formulas', 'Spindle speed n = 1000 × Vc ÷ (π × D), Vc in m/min, D in mm.'],
    ], [
      'In <b>Turning speeds used by the calculator</b>, mild steel row: HSS <b>' + hwN(hr.vc.lo, 1) + '–' + hwN(hr.vc.hi, 1) + ' m/min</b> (rough–finish); carbide <b>' + hwN(cr.vc.lo, 0) + '–' + hwN(cr.vc.hi, 0) + ' m/min</b>.',
      'In <b>Feeds</b>, mild steel row: roughing <b>' + hwN(fd.rough, 1) + ' mm/rev</b>, finishing <b>' + hwN(fd.finish, 1) + ' mm/rev</b>.',
      'Convert to rpm at Ø50 with n = 1000 × Vc ÷ (π × 50): HSS roughing ' + hwN(hr.vc.lo, 1) + ' → <b>' + hwRpm(hr.rpm.use) + ' rpm</b>; HSS finishing ' + hwN(hf.vc.use, 1) + ' → <b>' + hwRpm(hf.rpm.use) + ' rpm</b>.',
      'Carbide: roughing ' + hwN(cr.vc.lo, 0) + ' → <b>' + hwRpm(cr.rpm.use) + ' rpm</b>; finishing ' + hwN(cf.vc.use, 0) + ' → <b>' + hwRpm(cf.rpm.use) + ' rpm</b>.',
      'Set the lathe to the nearest available speed, at or below the calculated one if in doubt, and use the matching feed: ' + hwN(fd.rough, 1) + ' mm/rev roughing, ' + hwN(fd.finish, 1) + ' mm/rev finishing.',
    ], 'The Speed &amp; feed calculator gives the same results for a Ø50 mild steel job.');
  }
  function howToMill() {
    const h = L.millCalc({ material: 'mild', cutter: 'face', tool: 'hss', dia: HW_D, teeth: HW_Z, op: 'rough' });
    const c = L.millCalc({ material: 'mild', cutter: 'face', tool: 'carbide', dia: HW_D, teeth: HW_Z, op: 'rough' });
    const tc = D.TC_FZ.face.carbide[D.TC_FZ_MAP.mild[0]];
    const soft = D.TC_MILL_SFM.find((r) => r[0] === 'Steel, soft');
    const sfmLo = +soft[1].split('–')[0], sfmHi = +soft[1].split('–')[1];
    const vfAt = (fz, n) => L.tableFeed(fz, HW_Z, n);
    return howTo('mill', ['Table', 'What it shows / which row to use'], [
      ['HSS milling speeds, roughing, m/min (RoyMech)', 'Material row. For finishing, increase by 25–50%.'],
      ['TC 9-524 Table 8-1, ft/min', 'HSS cutters in ft/min, plain or end mill, rough or finish. × 0.3048 = m/min. E.g. "' + soft[0] + '" plain rough ' + soft[1] + ' ft/min = ' + hwN(U.sfmToMmin(sfmLo), 1) + '–' + hwN(U.sfmToMmin(sfmHi), 1) + ' m/min.'],
      ['HSS feed per tooth, mm (RoyMech)', 'Material row, then the cutter-type column (e.g. Face).'],
      ['Carbide end mills (Harvey Tool)', 'End-type cutters only: speed (SFM and m/min) and chip load by cutter diameter.'],
      ['Carbide-tipped (cermet) cutters (RoyMech)', 'Face, side and slitting cutters: speed m/min and feed mm/tooth. The feed printed for "Steel, unalloyed" is ⚠ (as printed), so the calculator takes carbide face-mill feed from TC 9-524 Table 8-3 instead.'],
      ['TC 9-524 Table 8-3, chip per tooth, inches', 'Cutter-type row, then material column and tool (HSS / carbide). × 25.4 = mm/tooth.'],
      ['Formulas', 'n = 1000 × Vc ÷ (π × D); table feed vf = fz × z × n.'],
    ], [
      'HSS speed: <b>HSS milling speeds</b>, Low carbon steel row = <b>' + hwN(h.vc.lo, 0) + '–' + hwN(h.vc.hi, 0) + ' m/min</b> (roughing). At the low end, n = 1000 × ' + hwN(h.vc.lo, 0) + ' ÷ (π × 50) = <b>' + hwRpm(h.rpm.lo) + ' rpm</b>.',
      'HSS feed: <b>HSS feed per tooth</b>, "Steel, low carbon" row, Face column = <b>' + hwN(h.fz.lo, 2) + ' mm/tooth</b>.',
      'Assumption: <b>' + HW_Z + ' inserts (teeth)</b>. Table feed vf = ' + hwN(h.fz.lo, 2) + ' × ' + HW_Z + ' × ' + hwRpm(h.rpm.lo) + ' = <b>' + hwN(h.vf.lo, 0) + ' mm/min</b>.',
      'Carbide speed: <b>Carbide-tipped (cermet)</b>, "Steel, unalloyed" row = <b>' + hwN(c.vc.lo, 0) + '–' + hwN(c.vc.hi, 0) + ' m/min</b>. At the low end: <b>' + hwRpm(c.rpm.lo) + ' rpm</b>.',
      'Carbide feed: <b>TC 9-524 Table 8-3</b>, Face mills row, "Free machining steel" carbide column = ' + tc[0] + '–' + tc[1] + ' in/tooth = <b>' + hwN(c.fz.lo, 3) + '–' + hwN(c.fz.hi, 3) + ' mm/tooth</b> ' + FLAG + ' (nearest match: mild steel has no column of its own).',
      'Table feed with ' + HW_Z + ' inserts at ' + hwRpm(c.rpm.lo) + ' rpm: <b>' + hwN(c.vf.lo, 0) + '–' + hwN(c.vf.hi, 0) + ' mm/min</b>. RoyMech: use the lower feeds for finishing.',
    ], 'Start at the low end and build up, as the calculator advises.');
  }
  function howToDrill() {
    const steps = [10, 20].map((d) => L.drillCalc({ material: 'mild', tool: 'hss', dia: d }));
    const stepTxt = (d, r, label) => label + ' <b>' + d + ' mm</b>: speed is the same ' + hwN(r.vc.lo, 2) + '–' + hwN(r.vc.hi, 2) + ' m/min; n = 1000 × ' + hwN(r.vc.lo, 2) + ' ÷ (π × ' + d + ') = <b>' + hwRpm(r.rpm.lo) + ' rpm</b> (starting speed). Feed: Table 4-4 row for a ' + fracIn(r.feed.rowDia).replace(' in', '') + ' in (' + hwN(r.feed.rowDia * U.IN_MM, 1) + ' mm) drill = <b>' + hwN(r.feed.lo, 3) + ' mm/rev</b>.';
    return howTo('drill', ['Table', 'What it shows / which row to use'], [
      ['HSS drilling speeds used by the calculator, m/min', 'Material row; the "Source row" column names the source line. Start at the lower speed (TC 9-524).'],
      ['RoyMech drilling speeds (HSS), m/min', 'Alternative HSS figures by material, for comparison.'],
      ['Feed per revolution by drill size (TC 9-524 Table 4-4)', 'Pick the row whose drill size is nearest to yours; read the feed in in/rev and mm/rev.'],
    ], [
      '<b>Centre drill</b> the end of the shaft to locate the hole. The app has no centre-drill figures, so none are given.',
      'Speed from <b>HSS drilling speeds</b>, mild steel row ("' + esc(steps[0].row) + '"): <b>' + hwN(steps[0].vc.lo, 2) + '–' + hwN(steps[0].vc.hi, 2) + ' m/min</b>.',
      stepTxt(10, steps[0], 'Pilot drill'),
      stepTxt(20, steps[1], 'Open up to'),
      'Peck and clear chips when the hole is deeper than 4× the drill diameter (TC 9-524).',
    ], 'HSS twist drills. Carbide: TC 9-524 says 200–300% of HSS ' + FLAG + ' (wording garbled); no cobalt HSS figures in the sources used.');
  }

  // ---- FITS ----
  function fitsScreen() {
    const s = subSeg('fits', [['calc', 'Fits calculator'], ['ref', 'Reference']]);
    let h = '<section class="card">' + s.html;
    if (s.v === 'calc') {
      const f = get('fits', { size: '25', fit: 'H7/g6' });
      const groups = [['hole', 'Hole basis (H hole)'], ['shaft', 'Shaft basis (h shaft)']];
      h += '<div class="row2"><div class="field"><label for="mr-fsize">Nominal size (mm)</label><input id="mr-fsize" type="number" inputmode="decimal" min="0" max="500" step="any" value="' + esc(f.size) + '"><div class="hint">Over 0 up to 500 mm</div></div>' +
        '</div><div class="field"><label for="mr-ffit">Fit</label><select id="mr-ffit">' + groups.map(([b, t]) => '<optgroup label="' + t + '">' + L.FITS.filter((x) => x.basis === b).map((x) => '<option value="' + x.fit + '"' + (x.fit === f.fit ? ' selected' : '') + '>' + x.fit + ' — ' + esc(x.name.replace(/ \(shaft basis\)$/, '')) + '</option>').join('') + '</optgroup>').join('') + '</select></div>' +
        '<div id="mr-fres" class="res"></div>';
    } else {
      h += fitsRef();
    }
    return h + '</section>';
  }
  function fitsResult() {
    const size = num($('#mr-fsize').value), fit = $('#mr-ffit').value; set('fits', { size: $('#mr-fsize').value, fit });
    const r = L.fitCalc(size, fit), box = $('#mr-fres');
    if (r.error) { box.innerHTML = '<div class="warnbox">' + esc(r.error) + '</div>'; return; }
    const info = L.FITS.find((x) => x.fit === fit);
    const um = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' µm';
    const mm3 = (v) => fmt(v, 3) + ' mm';
    const inch = units().length === 'in';
    const lim = (v) => mm3(v) + (inch ? ' <span class="note">(' + fmt(v / U.IN_MM, 5) + ' in)</span>' : '');
    const cl = (v) => (v >= 0 ? fmt(v / 1000, 3) + ' mm clearance' : fmt(-v / 1000, 3) + ' mm interference');
    box.innerHTML = '<p style="margin:0 0 8px"><b>' + fmt(size, size % 1 ? 3 : 0) + ' ' + esc(fit) + '</b> &nbsp;<span class="pill ' + r.type + '">' + r.type + ' fit</span></p>' +
      '<table class="kv"><tr><th>Hole ' + esc(r.hole.cls) + '</th><td>' + um(r.hole.ES) + ' / ' + um(r.hole.EI) + '</td></tr>' +
      '<tr><th>Hole upper limit</th><td>' + lim(r.hole.max) + '</td></tr><tr><th>Hole lower limit</th><td>' + lim(r.hole.min) + '</td></tr>' +
      '<tr><th>Shaft ' + esc(r.shaft.cls) + '</th><td>' + um(r.shaft.es) + ' / ' + um(r.shaft.ei) + '</td></tr>' +
      '<tr><th>Shaft upper limit</th><td>' + lim(r.shaft.max) + '</td></tr><tr><th>Shaft lower limit</th><td>' + lim(r.shaft.min) + '</td></tr>' +
      '<tr><th>Loosest (max)</th><td>' + cl(r.maxClearance) + '</td></tr><tr><th>Tightest (min)</th><td>' + cl(r.minClearance) + '</td></tr></table>' +
      '<p class="note">' + esc(info.name) + ': ' + esc(info.use) + '</p><p class="src">Size range ' + esc(r.range) + '. ISO 286-1/-2 values, checked against published tables. ' + srcNames(['iso286']) + '</p>';
  }
  function fitsRef() {
    const size = num(get('fits', { size: '25' }).size) || 25;
    const ok = size > 0 && size <= 500;
    const holes = ['H6', 'H7', 'H8', 'H9', 'H11', 'G7', 'F8', 'D9', 'C11', 'K7', 'N7', 'P7'];
    const shafts = ['c11', 'd9', 'e8', 'f7', 'g6', 'h6', 'h7', 'h9', 'h11', 'js6', 'k6', 'm6', 'n6', 'p6', 'r6', 's6', 'u6'];
    const dev = (cls, hole) => { const c = L.parseClass(cls); const d = hole ? L.holeDev(c.letter, c.grade, size) : L.shaftDev(c.letter, c.grade, size); if (!d) return '—'; const a = hole ? d.ES : d.es, b = hole ? d.EI : d.ei; const s = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); return s(a) + ' / ' + s(b); };
    let h = howToFits() + '<h3>Clearance, transition and interference</h3><ul class="notes" style="font-size:.88rem">' +
      '<li><b>Clearance fit:</b> the smallest hole is still bigger than the largest shaft, so there is always a gap. Parts slide or run (e.g. H7/g6, H8/f7).</li>' +
      '<li><b>Transition fit:</b> depending on the actual sizes, there may be a small gap or a small interference. Used for accurate location; assembled by hand or with a soft mallet (e.g. H7/k6, H7/n6).</li>' +
      '<li><b>Interference fit:</b> the smallest shaft is bigger than the largest hole. Parts are pressed or shrunk together (e.g. H7/p6, H7/s6).</li>' +
      '<li><b>Reading a class:</b> the letter sets where the zone sits (H hole and h shaft start at the nominal size); the number is the IT grade (how wide the zone is). Capitals are holes, lower case are shafts.</li></ul>' +
      '<h3>Preferred fits</h3><div class="scroll"><table class="data"><tr><th class="l">Fit</th><th class="l">Type at ' + fmt(size, 0) + ' mm</th><th class="l">Use</th></tr>' +
      L.FITS.map((f) => { const r = ok ? L.fitCalc(size, f.fit) : null; return '<tr><td class="l"><b>' + f.fit + '</b></td><td class="l">' + (r && !r.error ? '<span class="pill ' + r.type + '">' + r.type + '</span>' : '—') + '</td><td class="l">' + esc(f.name) + '. ' + esc(f.use) + '</td></tr>'; }).join('') + '</table></div>' +
      '<h3>Deviations at ' + (ok ? fmt(size, size % 1 ? 3 : 0) + ' mm (' + esc(L.rangeLabel(size)) + ')' : '— enter a size in the calculator') + ', µm</h3>';
    if (ok) {
      h += '<div class="scroll"><table class="data"><caption>Holes: upper / lower deviation</caption><tr>' + holes.map((c) => '<th>' + c + '</th>').join('') + '</tr><tr>' + holes.map((c) => '<td>' + dev(c, true) + '</td>').join('') + '</tr></table></div>' +
        '<div class="scroll" style="margin-top:8px"><table class="data"><caption>Shafts: upper / lower deviation</caption><tr>' + shafts.map((c) => '<th>' + c + '</th>').join('') + '</tr><tr>' + shafts.map((c) => '<td>' + dev(c, false) + '</td>').join('') + '</tr></table></div>';
    }
    h += '<h3>IT tolerance grades, µm</h3><div class="scroll"><table class="data"><tr><th class="l">Size (mm)</th>' + [5, 6, 7, 8, 9, 10, 11].map((g) => '<th>IT' + g + '</th>').join('') + '</tr>' +
      L.IT_B.map((b, i) => '<tr><td class="l">' + (i ? 'over ' + L.IT_B[i - 1] + ' to ' : 'up to ') + b + '</td>' + [5, 6, 7, 8, 9, 10, 11].map((g) => '<td>' + L.IT[g][i] + '</td>').join('') + '</tr>').join('') + '</table></div>' +
      '<p class="src">' + srcNames(['iso286']) + '. Preferred fit descriptions follow the ISO 286 / BS 4500 preferred-fits list.</p>';
    return h;
  }

  // ---- LATHE ----
  function latheScreen() {
    const s = subSeg('lathe', [['calc', 'Speed & feed'], ['ref', 'Reference']]);
    let h = '<section class="card">' + s.html;
    if (s.v === 'calc') {
      const f = get('lathe', { material: 'mild', op: 'rough', tool: 'hss', dia: '50', doc: '' });
      h += unitsPanel() +
        '<div class="field"><label for="mr-lmat">Material</label><select id="mr-lmat" data-calc="lathe">' + matOptions(f.material) + '</select></div>' +
        '<div class="field"><label for="mr-lop">Operation</label><select id="mr-lop" data-calc="lathe">' + [['rough', 'Turning — roughing'], ['finish', 'Turning — finishing'], ['face', 'Facing'], ['part', 'Parting off'], ['drill', 'Drilling on the lathe']].map(([v, t]) => '<option value="' + v + '"' + (v === f.op ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div>' +
        '<div class="field"><span class="lab">Tooling</span>' + seg('ltool', [['hss', 'HSS'], ['carbide', 'Carbide']], f.tool) + '</div>' +
        '<div class="row2"><div class="field"><label for="mr-ldia" id="mr-ldialab">' + (f.op === 'drill' ? 'Drill diameter' : 'Work diameter') + ' (' + lenUnit() + ')</label><input id="mr-ldia" data-calc="lathe" type="number" inputmode="decimal" min="0" step="any" value="' + esc(f.dia) + '"></div>' +
        '<div class="field"><label for="mr-ldoc">Depth of cut (' + lenUnit() + ')</label><input id="mr-ldoc" data-calc="lathe" type="number" inputmode="decimal" min="0" step="any" placeholder="optional" value="' + esc(f.doc) + '"></div></div>' +
        machineBlock('lathe') + '<div id="mr-lres" class="res"></div>';
    } else h += latheRef();
    return h + '</section>';
  }
  function latheResult() {
    const tool = ($('[data-seg="ltool"] .on') || {}).dataset ? $('[data-seg="ltool"] .on').dataset.v : 'hss';
    const f = { material: $('#mr-lmat').value, op: $('#mr-lop').value, tool, dia: $('#mr-ldia').value, doc: $('#mr-ldoc').value };
    set('lathe', f);
    $('#mr-ldialab').textContent = (f.op === 'drill' ? 'Drill diameter' : 'Work diameter') + ' (' + lenUnit() + ')';
    const u = units().length;
    const r = L.latheCalc({ material: f.material, op: f.op, tool, dia: L.toMmLen(num(f.dia), u), doc: L.toMmLen(num(f.doc), u) });
    const box = $('#mr-lres');
    if (r.error) { box.innerHTML = '<div class="warnbox">' + esc(r.error) + '</div>'; return; }
    const fs = r.flags.includes('speed') ? ' ' + FLAG : '', ff = r.flags.includes('feed') ? ' ' + FLAG : '';
    const feedTxt = r.feed ? fFeed(r.feed.use, 'rev') : '—';
    const feedSub = r.feed ? (r.feed.rough != null ? 'roughing ' + fFeed(r.feed.rough, 'rev') + ', finishing ' + fFeed(r.feed.finish, 'rev') : 'range ' + fFeedR(r.feed.lo, r.feed.hi, 'rev')) : 'no sourced figure';
    box.innerHTML = '<div class="big">' +
      '<div><div class="k">Spindle speed</div><div class="v">' + rpmTxt(r.rpm.use) + fs + '</div><div class="s">range ' + fmt(Math.round(r.rpm.lo), 0) + '–' + fmt(Math.round(r.rpm.hi), 0) + ' rpm</div></div>' +
      '<div><div class="k">Cutting speed</div><div class="v">' + fSpeed(r.vc.use) + fs + '</div><div class="s">range ' + fSpeedR(r.vc.lo, r.vc.hi) + '</div></div>' +
      '<div class="wide"><div class="k">Feed</div><div class="v">' + feedTxt + ff + '</div><div class="s">' + feedSub + '</div></div></div>' +
      machineResult('lathe', r.rpm.use) + notesHtml(r.notes, true) +
      '<p class="src">Data row: ' + esc(r.row || '') + '. Sources: ' + srcNames(r.src) + '. n = 1000 × Vc ÷ (π × D).</p>';
  }
  function latheRef() {
    const m2 = (v) => fmt(v, 1);
    let h = howToLathe() + '<h3>Turning speeds used by the calculator, m/min</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>HSS rough–finish</th><th>Carbide rough–finish</th></tr>' +
      D.MATERIALS.map((m) => { const a = L.turnSpeed(m.id, 'hss'), b = L.turnSpeed(m.id, 'carbide'); const cell = (s) => (s.rough != null ? m2(s.rough) + '–' + m2(s.finish) : m2(s.lo) + '–' + m2(s.hi)) + (s.flag ? ' ⚠' : ''); return '<tr><td class="l">' + esc(m.name) + '</td><td>' + cell(a) + '</td><td>' + cell(b) + '</td></tr>'; }).join('') +
      '</table></div><p class="note">HSS: TC 9-524 Table 7-2 ("lower end for rough cutting, higher end for finish cutting"). Carbide: RoyMech rough / finish figures; ⚠ = TC 9-524 "2 to 3 times HSS" rule, LittleMachineShop (alloy), or Ensinger (plastics, tool not split).</p>' +
      '<h3>RoyMech turning speeds, m/min (rough / finish)</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>HSS</th><th>Carbide</th></tr>' +
      D.RM_TURN_HSS.map((r, i) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + ' / ' + r[2] + '</td><td>' + D.RM_TURN_CARB[i][1] + ' / ' + D.RM_TURN_CARB[i][2] + '</td></tr>').join('') + '</table></div>' +
      '<h3>Feeds, mm/rev (TC 9-524 Table 7-3, HSS or carbide)</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>Roughing</th><th>Finishing</th></tr>' +
      D.MATERIALS.map((m) => { const f = D.TURN_FEED[m.id]; return '<tr><td class="l">' + esc(m.name) + '</td>' + (f.lo != null ? '<td colspan="2">' + f.lo + '–' + f.hi + ' (Ensinger)</td>' : '<td>' + f.rough + (f.flag ? ' ⚠' : '') + '</td><td>' + f.finish + (f.flag ? ' ⚠' : '') + '</td>') + '</tr>'; }).join('') +
      '</table></div><p class="note">⚠ Stainless is printed finishing 0.5 / roughing 0.2 in TC 9-524 (looks transposed). Alloy steel has no row; the medium-carbon row is used. Use less feed on thin, long work (TC 9-524).</p>' +
      '<h3>Parting off: Sandvik start feeds (carbide inserts)</h3><div class="scroll"><table class="data"><tr><th>Bar dia up to (mm)</th><th>Insert width (mm)</th><th>Feed (mm/rev)</th></tr>' +
      D.PARTING_FEED.map((p) => '<tr><td>' + p.maxD + '</td><td>' + p.width + '</td><td>' + p.feed + '</td></tr>').join('') + '</table></div>' +
      '<h3>Formulas</h3><ul class="notes"><li>Spindle speed: n = 1000 × Vc ÷ (π × D), Vc in m/min, D in mm.</li><li>Imperial: rpm = 12 × SFM ÷ (π × D in inches), often rounded to 4 × SFM ÷ D (TC 9-524).</li><li>Metric shortcut in TC 9-524: rpm ≈ Vc × 320 ÷ D.</li></ul>' +
      '<p class="src">Sources: ' + srcNames(['tc', 'rmTurn', 'lms', 'ensinger', 'sandvik']) + '</p>';
    return h;
  }

  // ---- MILLING ----
  function millScreen() {
    const s = subSeg('mill', [['calc', 'Speed & feed'], ['ref', 'Reference']]);
    let h = '<section class="card">' + s.html;
    if (s.v === 'calc') {
      const f = get('mill', { material: 'mild', cutter: 'end', tool: 'hss', op: 'rough', dia: '10', teeth: '4', ae: '', ap: '' });
      h += unitsPanel() +
        '<div class="field"><label for="mr-mmat">Material</label><select id="mr-mmat" data-calc="mill">' + matOptions(f.material) + '</select></div>' +
        '<div class="field"><label for="mr-mcut">Cutter</label><select id="mr-mcut" data-calc="mill">' + D.CUTTERS.map((c) => '<option value="' + c.id + '"' + (c.id === f.cutter ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><span class="lab">Tooling</span>' + seg('mtool', [['hss', 'HSS'], ['carbide', 'Carbide']], f.tool) + '</div>' +
        '<div class="field"><span class="lab">Cut</span>' + seg('mop', [['rough', 'Roughing'], ['finish', 'Finishing']], f.op) + '</div>' +
        '<div class="row2"><div class="field"><label for="mr-mdia">Cutter diameter (' + lenUnit() + ')</label><input id="mr-mdia" data-calc="mill" type="number" inputmode="decimal" min="0" step="any" value="' + esc(f.dia) + '"></div>' +
        '<div class="field"><label for="mr-mz">Teeth (flutes)</label><input id="mr-mz" data-calc="mill" type="number" inputmode="numeric" min="1" step="1" value="' + esc(f.teeth) + '"></div>' +
        '<div class="field"><label for="mr-mae">Radial depth ae (' + lenUnit() + ')</label><input id="mr-mae" data-calc="mill" type="number" inputmode="decimal" min="0" step="any" placeholder="width of cut" value="' + esc(f.ae) + '"></div>' +
        '<div class="field"><label for="mr-map">Axial depth ap (' + lenUnit() + ')</label><input id="mr-map" data-calc="mill" type="number" inputmode="decimal" min="0" step="any" placeholder="depth of cut" value="' + esc(f.ap) + '"></div></div>' +
        machineBlock('mill') + '<div id="mr-mres" class="res"></div>';
    } else h += millRef();
    return h + '</section>';
  }
  function millResult() {
    const tool = $('[data-seg="mtool"] .on').dataset.v, op = $('[data-seg="mop"] .on').dataset.v;
    const f = { material: $('#mr-mmat').value, cutter: $('#mr-mcut').value, tool, op, dia: $('#mr-mdia').value, teeth: $('#mr-mz').value, ae: $('#mr-mae').value, ap: $('#mr-map').value };
    set('mill', f);
    const u = units().length;
    const r = L.millCalc({ material: f.material, cutter: f.cutter, tool, op, dia: L.toMmLen(num(f.dia), u), teeth: Math.round(num(f.teeth)), ae: L.toMmLen(num(f.ae), u), ap: L.toMmLen(num(f.ap), u) });
    const box = $('#mr-mres');
    if (r.error) { box.innerHTML = '<div class="warnbox">' + esc(r.error) + '</div>'; return; }
    const fs = r.flags.includes('speed') ? ' ' + FLAG : '', ff = r.flags.includes('feed') ? ' ' + FLAG : '';
    const z = Math.round(num(f.teeth));
    box.innerHTML = '<div class="big">' +
      '<div><div class="k">Spindle speed</div><div class="v">' + rpmTxt(r.rpm.use) + fs + '</div><div class="s">range ' + fmt(Math.round(r.rpm.lo), 0) + '–' + fmt(Math.round(r.rpm.hi), 0) + ' rpm</div></div>' +
      '<div><div class="k">Cutting speed</div><div class="v">' + fSpeed(r.vc.use) + fs + '</div><div class="s">range ' + fSpeedR(r.vc.lo, r.vc.hi) + '</div></div>' +
      '<div><div class="k">Feed per tooth</div><div class="v">' + fFeed(r.fz.use, 'tooth') + ff + '</div><div class="s">' + (r.fz.hi > r.fz.lo ? 'range ' + fFeedR(r.fz.lo, r.fz.hi, 'tooth') : 'per rev: ' + fFeed(r.fz.use * z, 'rev')) + '</div></div>' +
      '<div><div class="k">Table feed</div><div class="v">' + fTable(r.vf.use) + ff + '</div><div class="s">' + (r.vf.hi > r.vf.lo ? 'up to ' + fTable(r.vf.hi) : 'vf = fz × z × n') + '</div></div></div>' +
      machineResult('mill', r.rpm.use) +
      (machineMatchRpm('mill', r.rpm.use) ? '<p class="note">At ' + rpmTxt(machineMatchRpm('mill', r.rpm.use)) + ' the table feed is ' + fTable(L.tableFeed(r.fz.use, z, machineMatchRpm('mill', r.rpm.use))) + '.</p>' : '') +
      '<h3>Depth of cut</h3>' + notesHtml(r.doc) + notesHtml(r.notes, true) +
      '<p class="src">Data row: ' + esc(r.row || '') + '. Sources: ' + srcNames(r.src) + '. n = 1000 × Vc ÷ (π × D); vf = fz × z × n.</p>';
  }
  function machineMatchRpm(kind, n) { const m = selectedMachine(kind); if (!m) return null; const o = L.machineMatch(m, n).overall; return o.below != null ? o.below : o.lowest; }
  function millRef() {
    const ipt = (v) => fmt(v, 4).replace(/^0/, '');
    let h = howToMill() + '<h3>HSS milling speeds, roughing, m/min (RoyMech)</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>m/min</th></tr>' +
      [['Low carbon steel', '24–30'], ['Med. carbon steel annealed', '23–30'], ['High carbon steel annealed', '18–25'], ['Tool steel annealed', '18–25'], ['Stainless steel annealed', '18–25'], ['Grey cast iron', '18–25'], ['Malleable iron', '25–30'], ['Brass', '60–90'], ['Bronze', '30–60'], ['Aluminium / alloys', '120–300']].map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') +
      '</table></div><p class="note">Finishing: increase by 25–50% (RoyMech).</p>' +
      '<h3>TC 9-524 Table 8-1: HSS milling cutters, ft/min</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>Plain rough</th><th>Plain finish</th><th>End rough</th><th>End finish</th></tr>' +
      D.TC_MILL_SFM.map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r.slice(1).join('</td><td>') + '</td></tr>').join('') + '</table></div><p class="note">Carbon steel cutters: halve these. Carbide-tipped: double them (TC 9-524).</p>' +
      '<h3>HSS feed per tooth, mm (RoyMech)</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th>' + D.RM_FZ_COLS.map((c) => '<th>' + c + '</th>').join('') + '</tr>' +
      Object.entries(D.RM_FZ).map(([k, v]) => '<tr><td class="l">' + k + '</td><td>' + v.join('</td><td>') + '</td></tr>').join('') + '</table></div>' +
      '<h3>Carbide end mills (Harvey Tool): speed and chip load, in/tooth</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>SFM</th><th>m/min</th>' + D.HARVEY_D.map((d) => '<th>' + ({ 0.125: '1/8"', 0.1875: '3/16"', 0.25: '1/4"', 0.375: '3/8"', 0.5: '1/2"', 0.625: '5/8"', 0.75: '3/4"', 1: '1"' }[d]) + '</th>').join('') + '</tr>' +
      Object.entries(D.HARVEY).map(([k, v]) => '<tr><td class="l">' + esc(v.row) + '</td><td>' + v.sfmLo + '–' + v.sfmHi + '</td><td>' + fmt(U.sfmToMmin(v.sfmLo), 0) + '–' + fmt(U.sfmToMmin(v.sfmHi), 0) + '</td><td>' + v.ipt.map(ipt).join('</td><td>') + '</td></tr>').join('') + '</table></div>' +
      '<h3>Carbide-tipped (cermet) cutters (RoyMech)</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>m/min</th><th>mm/tooth</th></tr>' +
      D.RM_CERMET_TABLE.map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</table></div><p class="note">"The faster speeds and lower feeds for finishing; the lower speeds and higher feeds for roughing" (RoyMech).</p>' +
      '<h3>TC 9-524 Table 8-3: chip per tooth, inches</h3><div class="scroll"><table class="data"><tr><th class="l">Cutter</th>' + D.TC_FZ_MATS.map((m) => '<th>' + m + ' HSS</th><th>' + m + ' carbide</th>').join('') + '</tr>' +
      [['face', 'Face mills'], ['helical', 'Helical mills'], ['side', 'Side cutting mills'], ['end', 'End mills'], ['form', 'Form relieved'], ['saw', 'Circular saws']].map(([k, t]) => '<tr><td class="l">' + t + '</td>' + D.TC_FZ_MATS.map((m, i) => '<td>' + D.TC_FZ[k].hss[i].map(ipt).join('–') + '</td><td>' + D.TC_FZ[k].carbide[i].map(ipt).join('–') + '</td>').join('') + '</tr>').join('') + '</table></div>' +
      '<h3>Formulas</h3><ul class="notes"><li>n = 1000 × Vc ÷ (π × D)</li><li>Table feed vf = fz × z × n (mm/min)</li><li>Ball nose effective diameter at depth ap: De = 2 × √(ap × (D − ap))</li></ul>' +
      '<p class="src">Sources: ' + srcNames(['rmMill', 'tc', 'harvey', 'lms', 'ensinger']) + '</p>';
    return h;
  }

  // ---- DRILLING ----
  function drillScreen() {
    const s = subSeg('drill', [['calc', 'Speed & feed'], ['ref', 'Reference']]);
    let h = '<section class="card">' + s.html;
    if (s.v === 'calc') {
      const f = get('drill', { material: 'mild', tool: 'hss', dia: '10' });
      h += unitsPanel() + '<div class="field"><label for="mr-dmat">Material</label><select id="mr-dmat" data-calc="drill">' + matOptions(f.material) + '</select></div>' +
        '<div class="field"><span class="lab">Drill</span>' + seg('dtool', [['hss', 'HSS'], ['cobalt', 'Cobalt HSS'], ['carbide', 'Carbide']], f.tool) + '</div>' +
        '<div class="field"><label for="mr-ddia">Drill diameter (' + lenUnit() + ')</label><input id="mr-ddia" data-calc="drill" type="number" inputmode="decimal" min="0" step="any" value="' + esc(f.dia) + '"></div>' +
        machineBlock('drill') + '<div id="mr-dres" class="res"></div>';
    } else h += drillRef();
    return h + '</section>';
  }
  function drillResult() {
    const tool = $('[data-seg="dtool"] .on').dataset.v;
    const f = { material: $('#mr-dmat').value, tool, dia: $('#mr-ddia').value }; set('drill', f);
    const r = L.drillCalc({ material: f.material, tool, dia: L.toMmLen(num(f.dia), units().length) });
    const box = $('#mr-dres');
    if (r.error) { box.innerHTML = '<div class="warnbox">' + esc(r.error) + '</div>'; return; }
    const fs = r.flags.includes('speed') ? ' ' + FLAG : '', ff = r.flags.includes('feed') ? ' ' + FLAG : '';
    box.innerHTML = '<div class="big">' +
      '<div><div class="k">Spindle speed</div><div class="v">' + rpmTxt(r.rpm.use) + fs + '</div><div class="s">range ' + fmt(Math.round(r.rpm.lo), 0) + '–' + fmt(Math.round(r.rpm.hi), 0) + ' rpm</div></div>' +
      '<div><div class="k">Cutting speed</div><div class="v">' + fSpeed(r.vc.use) + fs + '</div><div class="s">range ' + fSpeedR(r.vc.lo, r.vc.hi) + '</div></div>' +
      '<div class="wide"><div class="k">Feed</div><div class="v">' + fFeedR(r.feed.lo, r.feed.hi, 'rev') + ff + '</div><div class="s">' + (r.feed.rowDia ? 'TC 9-524 Table 4-4 row for a ' + fracIn(r.feed.rowDia) + ' (' + fmt(r.feed.rowDia * U.IN_MM, 1) + ' mm) drill' : 'Ensinger plastics figure') + '</div></div></div>' +
      machineResult('drill', r.rpm.use) + notesHtml(r.notes, true) +
      '<p class="src">Data row: ' + esc(r.row || '') + '. Sources: ' + srcNames(r.src) + '. n = 1000 × Vc ÷ (π × D).</p>';
  }
  function fracIn(x) { for (const den of [2, 4, 8, 16]) { const n = Math.round(x * den); if (Math.abs(n / den - x) < 1e-6) { const w = Math.floor(n / den), r = n % den; return (w ? w + (r ? '-' : '') : '') + (r ? (r / gcd(r, den)) + '/' + (den / gcd(r, den)) : '') + ' in'; } } return fmt(x, 3) + ' in'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function drillRef() {
    let h = howToDrill() + '<h3>HSS drilling speeds used by the calculator, m/min</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>m/min</th><th class="l">Source row</th></tr>' +
      D.MATERIALS.map((m) => { const e = D.DRILL_SPEED[m.id]; return '<tr><td class="l">' + esc(m.name) + '</td><td>' + fmt(e.lo, e.lo % 1 ? 2 : 0) + '–' + fmt(e.hi, e.hi % 1 ? 2 : 0) + (e.flag ? ' ⚠' : '') + '</td><td class="l">' + esc(e.row) + ' (' + esc(D.SOURCES[e.src].title.split(' — ')[0].split(',')[0]) + ')</td></tr>'; }).join('') +
      '</table></div><p class="note">Carbide twist drills: TC 9-524 says 200–300% of HSS (⚠ wording garbled). No cobalt HSS figures in the sources used.</p>' +
      '<h3>RoyMech drilling speeds (HSS), m/min</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>m/min</th></tr>' + D.RM_DRILL.map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table></div>' +
      '<h3>Feed per revolution by drill size (TC 9-524 Table 4-4)</h3><div class="scroll"><table class="data"><tr><th>Drill (in)</th><th>Drill (mm)</th><th>Feed (in/rev)</th><th>Feed (mm/rev)</th></tr>' +
      D.DRILL_FEED.map(([d, f]) => { const lo = Array.isArray(f) ? f[0] : f, hi = Array.isArray(f) ? f[1] : f; return '<tr><td>' + fracIn(d).replace(' in', '') + '</td><td>' + fmt(d * U.IN_MM, 1) + '</td><td>' + (lo === hi ? lo : lo + '–' + hi) + '</td><td>' + (lo === hi ? fmt(lo * U.IN_MM, 3) : fmt(lo * U.IN_MM, 3) + '–' + fmt(hi * U.IN_MM, 3)) + '</td></tr>'; }).join('') + '</table></div>' +
      '<p class="note">RoyMech: drilling feeds range from about 0.03 to 0.5 mm/rev, rising with drill size from about 1 mm to 60 mm.</p>' +
      '<p class="src">Sources: ' + srcNames(['tc', 'rmDrill', 'ensinger']) + '</p>';
    return h;
  }

  // ---- THREADS ----
  function threadsScreen() {
    const s = subSeg('threads', [['mc', 'Metric'], ['mf', 'Metric fine'], ['un', 'UNC / UNF'], ['bs', 'BSW / BSF'], ['bsp', 'BSP']]);
    let h = '<section class="card">' + s.html;
    const td = (v) => '<td>' + v + '</td>';
    if (s.v === 'mc') {
      h += '<h3>ISO metric coarse</h3><div class="scroll"><table class="data"><tr><th class="l">Size</th><th>Pitch</th><th>Tap drill</th><th>Clear close</th><th>Clear med</th><th>Clear free</th></tr>' +
        D.METRIC_COARSE.map((r) => '<tr><td class="l"><b>' + r[0] + '</b></td>' + td(r[1]) + td(r[2]) + (r[3] ? r[3].map((v) => td(v)).join('') : td('—') + td('—') + td('—')) + '</tr>').join('') +
        '</table></div><p class="note">All sizes in mm. Tap drill ≈ diameter minus pitch (about 75% thread). Clearance holes (close H12 / medium H13 / free H14) to BS 4186 from RoyMech; "—" where not listed.</p><p class="src">Sources: ' + srcNames(['newman', 'rmDrill']) + '</p>';
    } else if (s.v === 'mf') {
      h += '<h3>ISO metric fine</h3><div class="scroll"><table class="data"><tr><th class="l">Size × pitch</th><th>Tap drill (mm)</th></tr>' +
        D.METRIC_FINE.map((r) => '<tr><td class="l"><b>' + r[0] + '</b> × ' + r[1] + '</td>' + td(r[2]) + '</tr>').join('') + '</table></div><p class="src">Source: ' + srcNames(['newman']) + '</p>';
    } else if (s.v === 'un') {
      const row = (r) => { const tpi = +r[0].split('-').pop(); const dec = D.DRILL_DEC[r[1]] != null ? D.DRILL_DEC[r[1]] : L.parseFraction(r[1]); return '<tr><td class="l"><b>' + r[0] + '</b></td>' + td(fmt(U.tpiToPitch(tpi), 3)) + td(r[1]) + td(fmt(dec, 4)) + td(fmt(dec * U.IN_MM, 2)) + '</tr>'; };
      const tbl = (t, rows) => '<h3>' + t + '</h3><div class="scroll"><table class="data"><tr><th class="l">Size-TPI</th><th>Pitch (mm)</th><th>Tap drill</th><th>Drill (in)</th><th>Drill (mm)</th></tr>' + rows.map(row).join('') + '</table></div>';
      h += tbl('UNC (Unified coarse)', D.UNC) + tbl('UNF (Unified fine)', D.UNF) + '<p class="note">Tap drills for about 75% thread. Number and letter drill sizes from TC 9-524 Table 4-1; pitch = 25.4 ÷ TPI.</p><p class="src">Sources: ' + srcNames(['newman', 'tc']) + '</p>';
    } else if (s.v === 'bs') {
      const tbl = (t, rows) => '<h3>' + t + '</h3><div class="scroll"><table class="data"><tr><th class="l">Size (in)</th><th>TPI</th><th>Pitch (mm)</th><th>Tap drill (mm)</th></tr>' + rows.map((r) => '<tr><td class="l"><b>' + r[0] + '</b></td>' + td(r[1]) + td(fmt(U.tpiToPitch(r[1]), 3)) + td(r[2]) + '</tr>').join('') + '</table></div>';
      h += tbl('BSW (British Standard Whitworth)', D.BSW) + tbl('BSF (British Standard Fine)', D.BSF) + '<p class="note">55° Whitworth form.</p><p class="src">Source: ' + srcNames(['newman']) + '</p>';
    } else {
      h += '<h3>BSP pipe threads</h3><div class="scroll"><table class="data"><tr><th class="l">Size</th><th>TPI</th><th>Pitch (mm)</th><th>Major dia (mm)</th><th>G / BSPP drill</th><th>Rc / BSPT drill</th></tr>' +
        D.BSP.map((r) => '<tr><td class="l"><b>' + r[0] + '</b></td>' + td(r[1]) + td(fmt(U.tpiToPitch(r[1]), 3)) + td(fmt(r[2] * U.IN_MM, 2)) + td(r[3]) + td(r[4]) + '</tr>').join('') +
        '</table></div><p class="note">G (BSPP, ISO 228-1) is parallel and seals on a washer or O-ring. R / Rc (BSPT, ISO 7-1) is taper (1 in 16 on diameter) and seals on the thread. Drill sizes in mm.</p><p class="src">Source: ' + srcNames(['newman']) + '</p>';
    }
    return h + '</section>';
  }

  // ---- SHOP CHARTS ----
  function shopScreen() {
    const s = subSeg('shop', [['taper', 'Taper'], ['ream', 'Reaming'], ['ra', 'Surface Ra'], ['tips', 'Knurl & part']]);
    let h = '<section class="card">' + s.html;
    if (s.v === 'taper') {
      const f = get('taper', { D: '25', d: '20', L1: '50', L: '150' });
      h += unitsPanel() + '<p class="note">Turn a taper with the compound (top) slide or by setting the tailstock over.</p>' +
        '<div class="row2"><div class="field"><label for="mr-tD">Large diameter D (' + lenUnit() + ')</label><input id="mr-tD" data-calc="taper" type="number" inputmode="decimal" step="any" value="' + esc(f.D) + '"></div>' +
        '<div class="field"><label for="mr-td">Small diameter d (' + lenUnit() + ')</label><input id="mr-td" data-calc="taper" type="number" inputmode="decimal" step="any" value="' + esc(f.d) + '"></div>' +
        '<div class="field"><label for="mr-tL1">Taper length (' + lenUnit() + ')</label><input id="mr-tL1" data-calc="taper" type="number" inputmode="decimal" step="any" value="' + esc(f.L1) + '"></div>' +
        '<div class="field"><label for="mr-tL">Work length between centres (' + lenUnit() + ')</label><input id="mr-tL" data-calc="taper" type="number" inputmode="decimal" step="any" placeholder="for set-over" value="' + esc(f.L) + '"></div></div>' +
        '<div id="mr-tres" class="res"></div>';
    } else if (s.v === 'ream') {
      h += '<h3>Stock to leave for reaming, mm on diameter (Gühring)</h3><div class="scroll"><table class="data"><tr><th class="l">Reamer Ø</th><th>All materials</th><th>Hardened ≤ 48 HRC</th><th>Hardened ≤ 63 HRC</th></tr>' +
        D.REAM_STOCK.map((r, i) => '<tr><td class="l">' + (r[0] === Infinity || r[0] == null ? 'over 40 mm' : (i ? 'over ' + D.REAM_STOCK[i - 1][0] + ' ' : '') + 'up to ' + r[0] + ' mm') + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>').join('') + '</table></div>' +
        '<p class="note">Example: for a 10 mm H7 reamer, drill 9.8 mm. Drills cut slightly oversize, so check the first hole. Too little stock makes the reamer rub and wear; too much packs chips and can break it.</p>' +
        '<h3>Reaming speeds (LittleMachineShop), ft/min</h3><div class="scroll"><table class="data"><tr><th class="l">Material</th><th>Drilling</th><th>Reaming</th></tr>' +
        D.LMS_REAM.map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') + '</table></div>' +
        '<h3>Good practice (TC 9-524)</h3><ul class="notes"><li>Ream at a slower speed than you drilled; keep the feed steady and use cutting fluid.</li><li>Never turn a reamer backwards; it chips the cutting edges.</li><li>Hand reamers have a slight taper lead of about 0.001–0.003 in to start them straight.</li><li>Counterboring feeds are generally 0.002–0.005 in/rev (0.05–0.13 mm/rev).</li></ul>' +
        '<p class="src">Sources: ' + srcNames(['guhring', 'lms', 'tc']) + '</p>';
    } else if (s.v === 'ra') {
      h += '<h3>Surface roughness by process, Ra µm</h3><div class="scroll"><table class="data"><tr><th class="l">Process</th><th>Average application</th><th>Less frequent</th></tr>' +
        D.RA_PROCESS.map((r) => '<tr><td class="l">' + r[0] + '</td><td>' + r[1][0] + ' – ' + r[1][1] + '</td><td>' + r[2][0] + ' – ' + r[2][1] + '</td></tr>').join('') + '</table></div>' +
        '<p class="note">Read from the Machinery\'s Handbook chart; higher or lower values are possible under special conditions. Lower Ra = smoother.</p>' +
        '<h3>Roughness grade numbers (ISO 1302)</h3><div class="scroll"><table class="data"><tr><th>N</th><th>Ra µm</th><th>Ra µin</th></tr>' +
        D.N_GRADES.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + fmt(r[1] / 0.0254, r[1] < 0.1 ? 1 : 0) + '</td></tr>').join('') + '</table></div>' +
        '<p class="note">µin = µm ÷ 0.0254 (exact). On older drawings, µin was called "microinch" or "CLA".</p><p class="src">Sources: ' + srcNames(['mh', 'iso1302', 'units']) + '</p>';
    } else {
      h += '<div class="tip"><h3>Knurling (TC 9-524)</h3><ul>' +
        '<li>Slow speed, medium feed: commonly 60–80 rpm, feed 0.015–0.030 in/rev (0.38–0.76 mm/rev).</li>' +
        '<li>Hold the work in a chuck (with the tailstock centre) or between centres, never in a collet. Use a steady for long knurls.</li>' +
        '<li>Set the knurl axis at centre height with the wheels square to the work. Start with about half the wheel face on the work.</li>' +
        '<li>Force the wheels in about 0.010 in (0.25 mm), engage the feed, and check after a few turns that it is not "double tracking".</li>' +
        '<li>Then go in to about 1/64 in (0.4 mm) and traverse; reverse the feed and deepen until the pattern is fully formed. Keep it well oiled; stop once the diamonds are sharp.</li>' +
        '<li>Pitches: coarse for large diameters, medium (most used), fine for small work. Straight knurls are also used to raise a diameter for a press fit.</li></ul>' +
        '<h3>Parting off</h3><ul>' +
        '<li>Hold the work rigidly in a chuck or collet, parting as close to the jaws as you can. Never part off between centres (TC 9-524).</li>' +
        '<li>Speed about half the turning speed; feed light but continuous. If it chatters, cut feed and speed and check for looseness. Lock the carriage (TC 9-524).</li>' +
        '<li>Tool at centre height (just above for work over 1 in thick); blade out only a little more than the radius. Plenty of coolant (cast iron dry) (TC 9-524).</li>' +
        '<li>Carbide inserts: start feeds 0.05 mm/rev under 8 mm up to 0.20 mm/rev at 48–56 mm. Reduce feed by up to 75% about 2 mm before centre and stop about 0.5 mm before centre (Sandvik).</li>' +
        '<li>Use the narrowest insert that suits the diameter; keep overhang short; set centre height within ±0.1 mm (Sandvik).</li>' +
        '<li>Never catch the cut-off part by hand; it is hot (TC 9-524).</li></ul></div>' +
        '<p class="src">Sources: ' + srcNames(['tc', 'sandvik']) + '</p>';
    }
    return h + '</section>';
  }
  function taperResult() {
    const f = { D: $('#mr-tD').value, d: $('#mr-td').value, L1: $('#mr-tL1').value, L: $('#mr-tL').value }; set('taper', f);
    const u = units().length, c = (v) => L.toMmLen(num(v), u);
    const r = L.taper(c(f.D), c(f.d), c(f.L1), c(f.L)); const box = $('#mr-tres');
    if (!r) { box.innerHTML = '<div class="warnbox">Enter the large diameter, a smaller small diameter and the taper length.</div>'; return; }
    box.innerHTML = '<div class="big"><div><div class="k">Compound slide</div><div class="v">' + fmt(r.halfDeg, 3) + '°</div><div class="s">' + L.degToDms(r.halfDeg) + ' (half the included angle)</div></div>' +
      '<div><div class="k">Included angle</div><div class="v">' + fmt(r.includedDeg, 3) + '°</div><div class="s">' + L.degToDms(r.includedDeg) + '</div></div>' +
      '<div><div class="k">Tailstock set-over</div><div class="v">' + (r.offset != null ? fLen(r.offset, 2) : '—') + '</div><div class="s">offset = L × (D − d) ÷ (2 × taper length)</div></div>' +
      '<div><div class="k">Taper</div><div class="v">1 : ' + fmt(r.ratio, 2) + '</div><div class="s">' + (u === 'in' ? fmt(r.taperPerLen * 12, 4) + ' in per foot' : fmt(r.taperPerLen * 100, 2) + ' mm per 100 mm') + ' on diameter</div></div></div>' +
      '<ul class="notes"><li>Compound angle = atan((D − d) ÷ (2 × taper length)), set from the lathe axis.</li><li>Set-over only suits gradual, external tapers between centres; set too far, the centre holes wear (TC 9-524).</li></ul><p class="src">Source: ' + srcNames(['tc']) + '</p>';
  }

  // ---- UNITS ----
  const CONV = [
    ['Inch ⇄ millimetre', 'in', 'mm', U.inToMm, U.mmToIn],
    ['Thou (0.001 in) ⇄ millimetre', 'thou', 'mm', U.thouToMm, U.mmToThou],
    ['Surface speed: SFM ⇄ m/min', 'ft/min (SFM)', 'm/min', U.sfmToMmin, U.mminToSfm],
    ['Cutting speed: m/min ⇄ m/s', 'm/min', 'm/s', U.mminToMs, U.msToMmin],
    ['Table feed: IPM ⇄ mm/min', 'in/min (IPM)', 'mm/min', U.ipmToMmmin, U.mmminToIpm],
    ['Feed: IPR ⇄ mm/rev (also per tooth)', 'in/rev', 'mm/rev', U.iprToMmrev, U.mmrevToIpr],
    ['Threads: TPI ⇄ pitch', 'TPI', 'pitch (mm)', U.tpiToPitch, U.pitchToTpi],
    ['Pressure: psi ⇄ bar', 'psi', 'bar', U.psiToBar, U.barToPsi],
    ['Torque: lbf·ft ⇄ N·m', 'lbf·ft', 'N·m', U.lbfftToNm, U.nmToLbfft],
  ];
  function unitsScreen() {
    let h = '<section class="card"><h2>Unit converter</h2><p class="note">Type in either box.</p>' +
      '<div class="field"><label for="mr-frac">Fractional inch (e.g. 3/8, 1-5/16)</label><input id="mr-frac" type="text" inputmode="text" value="3/8" autocomplete="off"><div id="mr-fracout" class="note"></div></div>' +
      CONV.map((c, i) => '<div class="field" style="margin-bottom:2px"><span class="lab">' + c[0] + '</span></div><div class="conv"><div><label for="mr-ca' + i + '">' + c[1] + '</label><input id="mr-ca' + i + '" data-conv="' + i + '" data-side="a" type="number" inputmode="decimal" step="any"></div><div class="eq">=</div><div><label for="mr-cb' + i + '">' + c[2] + '</label><input id="mr-cb' + i + '" data-conv="' + i + '" data-side="b" type="number" inputmode="decimal" step="any"></div></div>').join('') +
      '<p class="note">Exact definitions: 1 in = 25.4 mm; 1 ft = 0.3048 m; 1 lb = 0.45359237 kg; g = 9.80665 m/s², so 1 lbf = 4.4482216 N, 1 psi = 6894.757 Pa = 0.0689476 bar, 1 lbf·ft = 1.3558179 N·m. Pitch = 25.4 ÷ TPI.</p><p class="src">Source: ' + srcNames(['units']) + '</p></section>';
    return h;
  }
  function convOut(v) { if (!isFinite(v)) return ''; const a = Math.abs(v); const s = a >= 1000 ? v.toFixed(2) : a >= 1 ? v.toFixed(4) : v.toPrecision(5); return String(parseFloat(s)); }
  function fracResult() {
    const v = L.parseFraction($('#mr-frac').value); const o = $('#mr-fracout');
    o.innerHTML = isFinite(v) ? '<b>' + convOut(v) + ' in</b> = <b>' + convOut(v * U.IN_MM) + ' mm</b>' : 'Type a fraction like 3/8 or 1-5/16, or a decimal.';
  }

  // ---- SOURCES ----
  function sourcesScreen() {
    return '<section class="card"><h2>Sources</h2><ol class="srcs">' + Object.entries(D.SOURCES).map(([k, s]) => '<li id="src-' + k + '"><b>' + esc(s.title) + '</b><br>' + esc(s.detail) + '<br><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url.replace(/^https?:\/\//, '').slice(0, 70)) + (s.url.length > 78 ? '…' : '') + '</a></li>').join('') + '</ol>' +
      '<h3>What ⚠ means</h3><p class="note">The value is from a rule of thumb (e.g. carbide = 2–3 × HSS), a near-match row, a source that does not split HSS and carbide, or looks odd in the source. Treat it as a cautious starting point.</p>' +
      '<h3>Not included (no published figure found)</h3><ul class="notes"><li>HSS milling speed for copper.</li><li>Cobalt HSS (HSS-Co/HSS-E) drilling speeds.</li><li>A feed figure for HSS parting blades (TC 9-524 says "light but continuous").</li><li>Every speed step of the standard 3-phase Harrison M300 (only its range, 40–2500 rpm in 12 steps, is published); the single-phase version\'s full list is included.</li><li>Alloy steel lathe feed (medium-carbon row used, flagged).</li></ul></section>';
  }

  /* ================= WIRING ================= */
  const SCREENS = { fits: fitsScreen, lathe: latheScreen, mill: millScreen, drill: drillScreen, threads: threadsScreen, shop: shopScreen, units: unitsScreen, sources: sourcesScreen };
  function compute() {
    if ($('#mr-fres')) fitsResult();
    if ($('#mr-lres')) latheResult();
    if ($('#mr-mres')) millResult();
    if ($('#mr-dres')) drillResult();
    if ($('#mr-tres')) taperResult();
    if ($('#mr-frac')) fracResult();
  }
  function render() {
    if (!SCREENS[state.tab]) state.tab = 'fits';
    $$('#mr-nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === state.tab));
    const openUnits = !!$('details.units[open]');
    const openHow = $$('details.howto[open]').map((d) => d.dataset.howto);
    $('#mr-main').innerHTML = SCREENS[state.tab]();
    if (openUnits && $('details.units')) $('details.units').open = true;
    openHow.forEach((k) => { const d = $('details.howto[data-howto="' + k + '"]'); if (d) d.open = true; });
    compute();
  }
  function go(tab) { state.tab = tab; set('tab', tab); render(); window.scrollTo(0, 0); }
  function rerenderKeepScroll() { const y = window.scrollY; render(); window.scrollTo(0, y); }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.tab) { go(t.dataset.tab); return; }
    if (t.dataset.go) { e.preventDefault(); go(t.dataset.go); return; }
    const sg = t.closest('[data-seg]');
    if (sg && t.dataset.v) {
      const name = sg.dataset.seg;
      if (name.startsWith('sub-')) { state.sub[name.slice(4)] = t.dataset.v; set('sub', state.sub); rerenderKeepScroll(); return; }
      $$('button', sg).forEach((b) => b.classList.toggle('on', b === t)); compute(); return;
    }
    if (t.dataset.uset) { const nu = t.dataset.uset === 'imperial' ? L.UNIT_IMPERIAL : L.UNIT_DEFAULT; if (units().length !== nu.length) rescaleSaved(units().length, nu.length); set('units', Object.assign({}, nu)); rerenderKeepScroll(); return; }
    const kind = t.dataset.madd || t.dataset.medit || t.dataset.mdel || t.dataset.mbak || t.dataset.msave || t.dataset.mcancel || t.dataset.bkcopy || t.dataset.bkimp;
    if (!kind) return;
    const ed = $('[data-meditor="' + kind + '"]');
    if (t.dataset.madd) { ed.innerHTML = editorHtml(kind, null); $('[data-f="name"]', ed).focus(); }
    else if (t.dataset.medit) { const m = selectedMachine(kind); if (m && !m.preset) ed.innerHTML = editorHtml(kind, m); }
    else if (t.dataset.mdel) { const m = selectedMachine(kind); if (m && !m.preset && confirm('Delete "' + m.name + '"?')) { L.deleteMachine(store, m.id); set('sel.' + kind, ''); rerenderKeepScroll(); } }
    else if (t.dataset.mbak) { ed.innerHTML = backupHtml(kind); }
    else if (t.dataset.mcancel) { ed.innerHTML = ''; }
    else if (t.dataset.msave) {
      const v = (k) => $('[data-f="' + k + '"]', ed);
      const ranges = [{ label: v('l1').value || 'Speeds', rpm: L.parseSteps(v('s1').value) }];
      if (v('two').checked) ranges.push({ label: v('l2').value || 'High', rpm: L.parseSteps(v('s2').value) });
      const res = L.upsertMachine(store, { id: v('id').value || undefined, kind, name: v('name').value, ranges });
      if (res.error) { v('err').hidden = false; v('err').textContent = res.error; return; }
      set('sel.' + kind, res.machine.id); rerenderKeepScroll();
    } else if (t.dataset.bkcopy) {
      const ta = $('[data-bk="out"]', ed); ta.select();
      const ok = () => { $('[data-bk="ok"]', ed).textContent = 'Copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, () => { try { document.execCommand('copy'); ok(); } catch (x) { /* select is enough */ } });
      else { try { document.execCommand('copy'); ok(); } catch (x) { /* ignore */ } }
    } else if (t.dataset.bkimp) {
      const res = L.importMachines(store, $('[data-bk="in"]', ed).value); const msg = $('[data-bk="msg"]', ed);
      msg.hidden = false;
      if (res.error) { msg.textContent = res.error; return; }
      msg.textContent = 'Imported: ' + res.added + ' added, ' + res.updated + ' updated' + (res.skipped ? ', ' + res.skipped + ' skipped' : '') + '.';
      setTimeout(rerenderKeepScroll, 900);
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.unit) {
      const u = units(); const was = u.length; u[t.dataset.unit] = t.value; set('units', u);
      if (t.dataset.unit === 'length' && was !== t.value) rescaleSaved(was, t.value);
      rerenderKeepScroll(); return;
    }
    if (t.dataset.msel) { set('sel.' + t.dataset.msel, t.value); rerenderKeepScroll(); return; }
    if (t.dataset.f === 'two') { const box = t.closest('.mr-editor').querySelector('[data-f="r2box"]'); box.hidden = !t.checked; return; }
    if (t.id === 'mr-ffit' || t.id === 'mr-fsize') { fitsResult(); return; }
    if (t.dataset.calc) compute();
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.conv != null) {
      const c = CONV[+t.dataset.conv]; const other = $('#mr-c' + (t.dataset.side === 'a' ? 'b' : 'a') + t.dataset.conv); const v = num(t.value);
      other.value = isFinite(v) ? convOut(t.dataset.side === 'a' ? c[3](v) : c[4](v)) : ''; return;
    }
    if (t.id === 'mr-frac') { fracResult(); return; }
    if (t.id === 'mr-fsize') { fitsResult(); return; }
    if (t.dataset.calc) compute();
  });
  // Keep typed sizes meaning the same physical size when the length unit changes
  function rescaleSaved(from, to) {
    const k = from === 'mm' && to === 'in' ? 1 / U.IN_MM : from === 'in' && to === 'mm' ? U.IN_MM : 1; if (k === 1) return;
    const sc = (v) => { const x = num(v); return isFinite(x) ? String(parseFloat((x * k).toFixed(to === 'in' ? 4 : 2))) : v; };
    const lt = get('lathe', null); if (lt) { lt.dia = sc(lt.dia); lt.doc = sc(lt.doc); set('lathe', lt); }
    const ml = get('mill', null); if (ml) { ml.dia = sc(ml.dia); ml.ae = sc(ml.ae); ml.ap = sc(ml.ap); set('mill', ml); }
    const dr = get('drill', null); if (dr) { dr.dia = sc(dr.dia); set('drill', dr); }
    const tp = get('taper', null); if (tp) { ['D', 'd', 'L1', 'L'].forEach((x) => { tp[x] = sc(tp[x]); }); set('taper', tp); }
  }
  if (location.hash && location.hash.length > 1 && SCREENS[location.hash.slice(1)]) state.tab = location.hash.slice(1);
  render();
  window.MachiningUI = { render, go, state };
})();
