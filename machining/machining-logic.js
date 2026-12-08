/* machining-logic.js — formulas and look-ups (no DOM). Global: MachiningLogic (browser) / module.exports (Node).
 *   ISO 286 fits, cutting-speed formulas, unit conversions, machine speed steps, and the three calculators.
 */
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./machining-data.js') : root.MACHINING_DATA;

  /* ================= UNITS (exact definitions) ================= */
  const IN_MM = 25.4;                 // 1 in = 25.4 mm exactly
  const FT_M = 0.3048;                // 1 ft = 0.3048 m exactly
  const LB_KG = 0.45359237;           // 1 lb = 0.45359237 kg exactly
  const G0 = 9.80665;                 // standard gravity, m/s²
  const LBF_N = LB_KG * G0;           // 4.4482216152605 N
  const PSI_PA = LBF_N / Math.pow(IN_MM / 1000, 2); // 6894.757293168… Pa
  const BAR_PA = 1e5;
  const LBFFT_NM = LBF_N * FT_M;      // 1.3558179483314 N·m
  const U = {
    IN_MM, FT_M, LB_KG, G0, LBF_N, PSI_PA, BAR_PA, LBFFT_NM,
    inToMm: (v) => v * IN_MM, mmToIn: (v) => v / IN_MM,
    thouToMm: (v) => v * IN_MM / 1000, mmToThou: (v) => v * 1000 / IN_MM,
    sfmToMmin: (v) => v * FT_M, mminToSfm: (v) => v / FT_M,
    mminToMs: (v) => v / 60, msToMmin: (v) => v * 60,
    ipmToMmmin: (v) => v * IN_MM, mmminToIpm: (v) => v / IN_MM,
    iprToMmrev: (v) => v * IN_MM, mmrevToIpr: (v) => v / IN_MM,
    tpiToPitch: (tpi) => IN_MM / tpi, pitchToTpi: (p) => IN_MM / p,
    psiToBar: (v) => v * PSI_PA / BAR_PA, barToPsi: (v) => v * BAR_PA / PSI_PA,
    lbfftToNm: (v) => v * LBFFT_NM, nmToLbfft: (v) => v / LBFFT_NM,
  };
  /** Parse "3/8", 3/8", "1-3/8", "1 3/8", "0.375", "1.5in" → decimal inches (or NaN). */
  function parseFraction(text) {
    if (text == null) return NaN;
    let s = String(text).trim().replace(/["”″]|in(ch(es)?)?$/gi, '').trim();
    if (!s) return NaN;
    let m = s.match(/^(\d+)\s*[- ]\s*(\d+)\s*\/\s*(\d+)$/);
    if (m) { const den = +m[3]; return den ? +m[1] + (+m[2]) / den : NaN; }
    m = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (m) { const den = +m[2]; return den ? (+m[1]) / den : NaN; }
    if (/^\d*\.?\d+$/.test(s)) return parseFloat(s);
    return NaN;
  }
  // Display unit systems
  const UNIT_DEFAULT = { speed: 'mmin', feed: 'mm', table: 'mmmin', length: 'mm' };
  const UNIT_IMPERIAL = { speed: 'sfm', feed: 'in', table: 'ipm', length: 'in' };
  const UNIT_LABEL = { mmin: 'm/min', ms: 'm/s', sfm: 'ft/min (SFM)', mm: 'mm', in: 'in', mmmin: 'mm/min', ipm: 'in/min (IPM)' };
  function cvSpeed(mmin, u) { return u === 'ms' ? mmin / 60 : u === 'sfm' ? mmin / FT_M : mmin; }
  function cvLen(mm, u) { return u === 'in' ? mm / IN_MM : mm; }
  function toMmLen(v, u) { return u === 'in' ? v * IN_MM : v; }
  function cvTable(mmmin, u) { return u === 'ipm' ? mmmin / IN_MM : mmmin; }

  /* ================= FORMULAS ================= */
  /** Spindle speed n = 1000·Vc / (π·D)  (Vc m/min, D mm) */
  const rpm = (vc, dMm) => (dMm > 0 ? 1000 * vc / (Math.PI * dMm) : NaN);
  /** Cutting speed Vc = π·D·n / 1000 */
  const vcFromRpm = (n, dMm) => Math.PI * dMm * n / 1000;
  /** Table feed vf = fz · z · n */
  const tableFeed = (fz, z, n) => fz * z * n;
  /** Ball nose effective diameter at axial depth ap: De = 2·√(ap·(D − ap)), ap ≤ D/2 */
  const ballEffDia = (dMm, ap) => (ap > 0 && ap < dMm / 2 ? 2 * Math.sqrt(ap * (dMm - ap)) : dMm);
  /** Taper: included angle, compound (half) angle, taper per length, tailstock offset (TC 9-524: offset = L·(D−d)/(2·L1)) */
  function taper(Dl, ds, L1, Ltot) {
    if (!(Dl > 0) || !(ds >= 0) || !(L1 > 0) || Dl <= ds) return null;
    const half = Math.atan((Dl - ds) / (2 * L1)) * 180 / Math.PI;
    const out = { halfDeg: half, includedDeg: 2 * half, taperPerLen: (Dl - ds) / L1, ratio: L1 / (Dl - ds) };
    if (Ltot > 0) out.offset = Ltot * (Dl - ds) / (2 * L1);
    return out;
  }
  function degToDms(deg) {
    let d = Math.floor(deg); let m = Math.round((deg - d) * 60);
    if (m === 60) { d += 1; m = 0; }
    return d + '° ' + String(m).padStart(2, '0') + '′';
  }

  /* ================= ISO 286 ================= */
  const IT_B = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
  const IT = {
    5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
    6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
    7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
    8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
    9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
    10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
    11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400],
  };
  const FD_B = [3, 6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
  // Shaft upper deviation es = −value (c…g); lower deviation ei = +value (k…u). µm.
  const ES_NEG = {
    c: [60, 70, 80, 95, 95, 110, 110, 120, 130, 140, 150, 170, 180, 200, 210, 230, 240, 260, 280, 300, 330, 360, 400, 440, 480],
    d: [20, 30, 40, 50, 50, 65, 65, 80, 80, 100, 100, 120, 120, 145, 145, 145, 170, 170, 170, 190, 190, 210, 210, 230, 230],
    e: [14, 20, 25, 32, 32, 40, 40, 50, 50, 60, 60, 72, 72, 85, 85, 85, 100, 100, 100, 110, 110, 125, 125, 135, 135],
    f: [6, 10, 13, 16, 16, 20, 20, 25, 25, 30, 30, 36, 36, 43, 43, 43, 50, 50, 50, 56, 56, 62, 62, 68, 68],
    g: [2, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 12, 12, 14, 14, 14, 15, 15, 15, 17, 17, 18, 18, 20, 20],
    h: new Array(25).fill(0),
  };
  const EI_POS = {
    k: [0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5], // grades 4–7; 0 above IT7
    m: [2, 4, 6, 7, 7, 8, 8, 9, 9, 11, 11, 13, 13, 15, 15, 15, 17, 17, 17, 20, 20, 21, 21, 23, 23],
    n: [4, 8, 10, 12, 12, 15, 15, 17, 17, 20, 20, 23, 23, 27, 27, 27, 31, 31, 31, 34, 34, 37, 37, 40, 40],
    p: [6, 12, 15, 18, 18, 22, 22, 26, 26, 32, 32, 37, 37, 43, 43, 43, 50, 50, 50, 56, 56, 62, 62, 68, 68],
    r: [10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
    s: [14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252],
    u: [18, 23, 28, 33, 33, 41, 48, 60, 70, 87, 102, 124, 144, 170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540],
  };
  function rangeIdx(size, bounds) {
    if (!(size > 0) || size > bounds[bounds.length - 1]) return -1;
    for (let i = 0; i < bounds.length; i++) if (size <= bounds[i] + 1e-9) return i;
    return -1;
  }
  function itValue(grade, size) { const i = rangeIdx(size, IT_B); return i < 0 || !IT[grade] ? NaN : IT[grade][i]; }
  function rangeLabel(size, bounds) {
    const i = rangeIdx(size, bounds || FD_B); if (i < 0) return '';
    const b = bounds || FD_B; return (i === 0 ? 'up to ' : 'over ' + b[i - 1] + ' to ') + b[i] + ' mm';
  }
  function jsHalf(it, grade) { return (grade >= 7 && grade <= 11 && it % 2 === 1) ? (it - 1) / 2 : it / 2; }
  /** Shaft tolerance class e.g. ('g',6,25) → {es, ei} in µm */
  function shaftDev(letter, grade, size) {
    const it = itValue(grade, size); const i = rangeIdx(size, FD_B);
    if (isNaN(it) || i < 0) return null;
    if (letter === 'js') { const h = jsHalf(it, grade); return { es: h, ei: -h }; }
    if (ES_NEG[letter]) { const es = -ES_NEG[letter][i]; return { es, ei: es - it }; }
    if (EI_POS[letter]) {
      let ei = EI_POS[letter][i];
      if (letter === 'k' && (grade > 7 || grade < 4)) ei = 0;
      return { es: ei + it, ei };
    }
    return null;
  }
  /** Hole tolerance class e.g. ('H',7,25) → {ES, EI} in µm */
  function holeDev(letter, grade, size) {
    const it = itValue(grade, size); const i = rangeIdx(size, FD_B);
    if (isNaN(it) || i < 0) return null;
    const l = letter.toLowerCase();
    if (letter === 'JS') { const h = jsHalf(it, grade); return { ES: h, EI: -h }; }
    if (ES_NEG[l]) { const EI = ES_NEG[l][i]; return { ES: EI + it, EI }; } // A–H: EI = −es
    if (EI_POS[l]) {
      const okGrade = (l === 'k' || l === 'm' || l === 'n') ? grade <= 8 : grade <= 7;
      if (!okGrade) return null;
      const delta = size <= 3 ? 0 : it - itValue(grade - 1, size);
      let base = EI_POS[l][i];
      if (l === 'k' && grade < 4) base = 0;
      const ES = -base + delta;
      return { ES, EI: ES - it };
    }
    return null;
  }
  function parseClass(s) { const m = String(s).match(/^(JS|js|[A-Za-z])(\d+)$/); return m ? { letter: m[1], grade: +m[2] } : null; }
  const FITS = [
    { fit: 'H11/c11', basis: 'hole', name: 'Loose running', use: 'Wide commercial tolerances or allowances on external members.' },
    { fit: 'H9/d9', basis: 'hole', name: 'Free running', use: 'Not for accuracy; large temperature changes, high running speeds or heavy journal pressures.' },
    { fit: 'H8/f7', basis: 'hole', name: 'Close running', use: 'Running on accurate machines and accurate location at moderate speeds and journal pressures.' },
    { fit: 'H7/g6', basis: 'hole', name: 'Sliding', use: 'Not intended to run freely, but to move and turn freely and locate accurately.' },
    { fit: 'H7/h6', basis: 'hole', name: 'Locational clearance', use: 'Snug fit for locating stationary parts; can be freely assembled and dismantled.' },
    { fit: 'H7/js6', basis: 'hole', name: 'Transition (light)', use: 'Close location where a little clearance or interference is acceptable.' },
    { fit: 'H7/k6', basis: 'hole', name: 'Locational transition', use: 'Compromise between clearance and interference, for accurate location.' },
    { fit: 'H7/m6', basis: 'hole', name: 'Transition (firm)', use: 'Firmer location than k6; light press or mallet assembly.' },
    { fit: 'H7/n6', basis: 'hole', name: 'Locational transition (tight)', use: 'More accurate location where greater interference is permissible.' },
    { fit: 'H7/p6', basis: 'hole', name: 'Locational interference', use: 'Rigidity and alignment with prime accuracy of location, no special bore pressure.' },
    { fit: 'H7/r6', basis: 'hole', name: 'Interference (light press)', use: 'Light press fit for ferrous parts, permanent assembly.' },
    { fit: 'H7/s6', basis: 'hole', name: 'Medium drive', use: 'Ordinary steel parts or shrink fits on light sections; tightest fit usable with cast iron.' },
    { fit: 'H7/u6', basis: 'hole', name: 'Force', use: 'Parts that can be highly stressed, or shrink fits where heavy pressing forces are impractical.' },
    { fit: 'H8/h7', basis: 'hole', name: 'Locational clearance (wider)', use: 'As H7/h6 with wider tolerances.' },
    { fit: 'C11/h11', basis: 'shaft', name: 'Loose running (shaft basis)', use: 'As H11/c11, on a standard shaft.' },
    { fit: 'D9/h9', basis: 'shaft', name: 'Free running (shaft basis)', use: 'As H9/d9, on a standard shaft.' },
    { fit: 'F8/h7', basis: 'shaft', name: 'Close running (shaft basis)', use: 'As H8/f7, on a standard shaft.' },
    { fit: 'G7/h6', basis: 'shaft', name: 'Sliding (shaft basis)', use: 'As H7/g6, on a standard shaft.' },
    { fit: 'K7/h6', basis: 'shaft', name: 'Locational transition (shaft basis)', use: 'As H7/k6, on a standard shaft.' },
    { fit: 'N7/h6', basis: 'shaft', name: 'Locational transition (shaft basis)', use: 'As H7/n6, on a standard shaft.' },
    { fit: 'P7/h6', basis: 'shaft', name: 'Locational interference (shaft basis)', use: 'As H7/p6, on a standard shaft.' },
    { fit: 'S7/h6', basis: 'shaft', name: 'Medium drive (shaft basis)', use: 'As H7/s6, on a standard shaft.' },
    { fit: 'U7/h6', basis: 'shaft', name: 'Force (shaft basis)', use: 'As H7/u6, on a standard shaft.' },
  ];
  /** Full fit calculation. size in mm. Returns µm deviations, mm limits, clearance/interference. */
  function fitCalc(size, fitStr) {
    const [hs, ss] = String(fitStr).split('/');
    const hc = parseClass(hs), sc = parseClass(ss);
    if (!hc || !sc) return { error: 'Unknown fit' };
    if (!(size > 0) || size > 500) return { error: 'Size must be over 0 and up to 500 mm' };
    const h = holeDev(hc.letter, hc.grade, size), s = shaftDev(sc.letter, sc.grade, size);
    if (!h || !s) return { error: 'Fit not available at this size' };
    const maxC = h.ES - s.ei, minC = h.EI - s.es; // µm; negative = interference
    const type = minC >= 0 ? 'clearance' : maxC <= 0 ? 'interference' : 'transition';
    const mm = (v) => Math.round((size + v / 1000) * 1e6) / 1e6;
    return { size, fit: fitStr, hole: { cls: hs, ES: h.ES, EI: h.EI, max: mm(h.ES), min: mm(h.EI) },
      shaft: { cls: ss, es: s.es, ei: s.ei, max: mm(s.es), min: mm(s.ei) }, maxClearance: maxC, minClearance: minC, type,
      range: rangeLabel(size, FD_B) };
  }

  /* ================= MACHINE SPEED STEPS ================= */
  /** "210, 360 600;1000" → [210, 360, 600, 1000] (sorted, unique, positive) */
  function parseSteps(text) {
    if (Array.isArray(text)) return [...new Set(text.map(Number).filter((n) => isFinite(n) && n > 0))].sort((a, b) => a - b);
    return [...new Set(String(text || '').split(/[^0-9.]+/).filter(Boolean).map(Number).filter((n) => isFinite(n) && n > 0))].sort((a, b) => a - b);
  }
  /** Nearest available speed at or below target (and the next one above). */
  function nearestBelow(steps, target) {
    const s = parseSteps(steps);
    if (!s.length || !(target > 0)) return { below: null, above: null, lowest: s[0] || null };
    let below = null, above = null;
    for (const v of s) { if (v <= target + 1e-9) below = v; else if (above === null) above = v; }
    return { below, above, lowest: s[0], highest: s[s.length - 1] };
  }
  /** For a machine with one or more ranges: nearest at/below per range and overall. */
  function machineMatch(machine, target) {
    if (!machine || !machine.ranges) return null;
    const per = machine.ranges.map((r) => Object.assign({ label: r.label }, nearestBelow(r.rpm, target)));
    const all = parseSteps([].concat(...machine.ranges.map((r) => r.rpm)));
    const overall = nearestBelow(all, target);
    // which range(s) hold the overall pick
    overall.inRange = overall.below == null ? [] : machine.ranges.filter((r) => parseSteps(r.rpm).includes(overall.below)).map((r) => r.label);
    return { per, overall };
  }
  const STORE_KEY = 'machiningRef.machines';
  function newId() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cleanMachine(m) {
    if (!m || typeof m !== 'object') return null;
    const name = String(m.name || '').trim().slice(0, 60);
    const kind = ['lathe', 'mill', 'drill'].includes(m.kind) ? m.kind : null;
    const ranges = (Array.isArray(m.ranges) ? m.ranges : []).map((r, i) => ({ label: String((r && r.label) || (i ? 'Range ' + (i + 1) : 'Speeds')).trim().slice(0, 30), rpm: parseSteps(r && r.rpm) }))
      .filter((r) => r.rpm.length);
    if (!name || !kind || !ranges.length) return null;
    return { id: typeof m.id === 'string' && m.id ? m.id.slice(0, 40) : newId(), kind, name, ranges };
  }
  function loadMachines(storage) {
    try { const a = JSON.parse((storage && storage.getItem(STORE_KEY)) || '[]'); return Array.isArray(a) ? a.map(cleanMachine).filter(Boolean) : []; } catch (e) { return []; }
  }
  function saveMachines(storage, list) { storage.setItem(STORE_KEY, JSON.stringify(list.map(cleanMachine).filter(Boolean))); }
  function upsertMachine(storage, m) {
    const c = cleanMachine(m); if (!c) return { error: 'Give the machine a name and at least one rpm step.' };
    const list = loadMachines(storage); const i = list.findIndex((x) => x.id === c.id);
    if (i >= 0) list[i] = c; else list.push(c);
    saveMachines(storage, list); return { machine: c, list };
  }
  function deleteMachine(storage, id) { const list = loadMachines(storage).filter((m) => m.id !== id); saveMachines(storage, list); return list; }
  function exportMachines(storage) { return JSON.stringify({ app: 'Machining Reference', version: 1, machines: loadMachines(storage) }, null, 1); }
  /** Import JSON (the export format, or a bare array). Same id → replaced. Returns {added, updated, skipped} */
  function importMachines(storage, text) {
    let obj; try { obj = JSON.parse(text); } catch (e) { return { error: 'That is not valid machine data (JSON).' }; }
    const arr = Array.isArray(obj) ? obj : obj && Array.isArray(obj.machines) ? obj.machines : null;
    if (!arr) return { error: 'No machines found in that text.' };
    const list = loadMachines(storage); let added = 0, updated = 0, skipped = 0;
    for (const raw of arr) {
      const c = cleanMachine(raw); if (!c) { skipped++; continue; }
      const i = list.findIndex((x) => x.id === c.id);
      if (i >= 0) { list[i] = c; updated++; } else { list.push(c); added++; }
    }
    saveMachines(storage, list); return { added, updated, skipped, list };
  }

  /* ================= CALCULATORS ================= */
  const r1 = (v) => Math.round(v * 10) / 10;
  const mat = (id) => D.MATERIALS.find((m) => m.id === id);
  const isPlastic = (id) => id === 'nylon' || id === 'acetal' || id === 'ptfe';
  function speedFromEntry(e) {
    // normalise an entry into {lo, hi, rough, finish} m/min
    if (!e) return null;
    if (e.sfmLo != null) return { lo: U.sfmToMmin(e.sfmLo), hi: U.sfmToMmin(e.sfmHi) };
    if (e.rough != null) return { lo: Math.min(e.rough, e.finish), hi: Math.max(e.rough, e.finish), rough: e.rough, finish: e.finish };
    return { lo: e.lo, hi: e.hi };
  }
  function turnSpeed(m, tool) {
    const t = D.TURN_SPEED[m]; if (!t) return null;
    if (t.both) return Object.assign(speedFromEntry(t.both), { src: t.both.src, row: t.both.row, flag: !!t.both.flag, note: t.both.note });
    const e = t[tool];
    if (tool === 'carbide' && e.rule === 'tc23') {
      const h = t.hss; const s = speedFromEntry(h);
      return { lo: s.lo * 2, hi: s.hi * 3, src: 'tc', row: h.row + ' × 2–3', flag: true, derived: true,
        note: 'No carbide figure in the sources for this material: TC 9-524 says carbide-tipped bits can run 2 to 3 times the HSS speed. Start at the low end.' };
    }
    return Object.assign(speedFromEntry(e), { src: e.src, row: e.row, flag: !!e.flag, note: e.note });
  }
  function drillFeedIn(dIn) {
    const t = D.DRILL_FEED; let best = t[0], bd = Infinity;
    for (const row of t) { const d = Math.abs(row[0] - dIn); if (d < bd) { bd = d; best = row; } }
    const v = best[1]; const lo = Array.isArray(v) ? v[0] : v, hi = Array.isArray(v) ? v[1] : v;
    return { lo, hi, rowDia: best[0], outside: dIn < t[0][0] * 0.75 || dIn > 2.05 };
  }
  function drillData(m, tool, dMm) {
    const e = D.DRILL_SPEED[m]; if (!e) return null;
    const notes = [], flags = [];
    let lo = e.lo, hi = e.hi, src = [e.src];
    if (e.note) notes.push(e.note);
    if (e.flag) flags.push('speed');
    if (tool === 'carbide' && !e.both) {
      lo *= 2; hi *= 3; flags.push('speed');
      notes.push('Carbide drills: TC 9-524 says carbide drill speeds are "200 to 300 percent" of HSS (footnote wording is garbled; read as 2–3× HSS). Check the drill maker\'s data.');
    }
    if (tool === 'cobalt') return { error: 'No cobalt HSS (HSS-Co / HSS-E) drilling figures in the sources used, so none are given. Use the plain HSS figures as a safe start, or the drill maker\'s chart.' };
    let feed;
    if (e.feed) { feed = { lo: e.feed[0], hi: e.feed[1], src: 'ensinger' }; }
    else {
      const f = drillFeedIn(U.mmToIn(dMm));
      feed = { lo: U.iprToMmrev(f.lo), hi: U.iprToMmrev(f.hi), src: 'tc', rowDia: f.rowDia };
      if (f.outside) { flags.push('feed'); notes.push('Drill size is outside TC 9-524 Table 4-4 (1/16 to 2 in); nearest row shown.'); }
      src.push('tc');
    }
    if (e.both) notes.push('Ensinger gives one set of plastics figures for all drill materials.');
    return { vc: { lo, hi, use: lo }, feed, notes, flags, src: [...new Set(src.concat(feed.src))], row: e.row };
  }
  /** Lathe calculator. op: rough | finish | face | part | drill */
  function latheCalc({ material, op, tool, dia, doc }) {
    const out = { notes: [], flags: [], src: [] };
    if (!mat(material)) return { error: 'Pick a material.' };
    if (!(dia > 0)) return { error: 'Enter the diameter.' };
    if (op === 'drill') {
      const d = drillData(material, tool, dia); if (!d || d.error) return d || { error: 'No data' };
      Object.assign(out, { vc: d.vc, feed: Object.assign({ use: d.feed.lo }, d.feed), notes: d.notes, flags: d.flags, src: d.src, row: d.row });
      out.notes.unshift('Drilling on the lathe uses the drilling figures (TC 9-524 Tables 4-2 and 4-4); diameter = drill diameter.');
    } else {
      const s = turnSpeed(material, tool); if (!s) return { error: 'No data' };
      out.src.push(s.src); if (s.flag) out.flags.push('speed'); if (s.note) out.notes.push(s.note);
      const roughV = s.rough != null ? s.rough : s.lo, finV = s.finish != null ? s.finish : s.hi;
      let use = (op === 'finish') ? finV : roughV;
      if (op === 'part') { use = roughV / 2; out.notes.push('Parting: TC 9-524 says speeds for parting should be about half the straight-turning speed.'); }
      if (op === 'face') out.notes.push('Facing: rpm is set for the outside diameter. Cutting speed falls towards the centre; on a stepped-speed lathe you can go up a step or two as the diameter gets smaller.');
      out.vc = { lo: op === 'part' ? s.lo / 2 : s.lo, hi: op === 'part' ? s.hi / 2 : s.hi, use };
      out.row = s.row;
      // feed
      const f = D.TURN_FEED[material];
      if (op === 'part') {
        const p = D.PARTING_FEED.find((r) => dia <= r.maxD) || null;
        if (p) { out.feed = { lo: p.feed, hi: p.feed, use: p.feed, src: 'sandvik' }; out.notes.push('Parting feed is Sandvik Coromant\'s start value for a ' + p.width + ' mm carbide parting insert at this diameter. Reduce the feed by up to 75% about 2 mm before centre, and stop feeding about 0.5 mm before centre.'); }
        else { out.feed = null; out.notes.push('Over 56 mm: beyond Sandvik\'s parting feed table.'); }
        if (tool === 'hss') { out.flags.push('feed'); out.notes.push('HSS parting blade: TC 9-524 gives no figure ("feeds should be light but continuous"); treat the Sandvik insert value as an upper guide.'); }
        out.src.push('sandvik', 'tc');
      } else if (f) {
        if (f.lo != null) out.feed = { lo: f.lo, hi: f.hi, use: f.lo, src: f.src };
        else { const use = (op === 'finish') ? f.finish : f.rough; out.feed = { lo: Math.min(f.rough, f.finish), hi: Math.max(f.rough, f.finish), use, src: f.src, rough: f.rough, finish: f.finish }; }
        if (f.flag) { out.flags.push('feed'); out.notes.push(f.note); }
        out.src.push(f.src);
      }
      if (doc > 0) {
        if (op === 'finish' && doc > 0.5) out.notes.push('Depth of cut: TC 9-524 roughs to within 0.020 in (0.5 mm) of the final size and then takes one light finishing pass. ' + r1(doc) + ' mm is more than that.');
        else if (op === 'rough' || op === 'face') out.notes.push('Depth of cut: TC 9-524 says the roughing cut "should be as heavy as the machine and tool bit can withstand", leaving about 0.5 mm (0.020 in) for one finishing pass. Reduce feed first if it chatters.');
      }
    }
    out.rpm = { lo: rpm(out.vc.lo, dia), hi: rpm(out.vc.hi, dia), use: rpm(out.vc.use, dia) };
    out.notes.push('Light or hobby lathes: start at the lower figures and build up. Worn machines, no coolant and long overhangs all need slower speeds (TC 9-524).');
    out.src = [...new Set(out.src)];
    return out;
  }
  function harveyIpt(row, dIn) {
    const ds = D.HARVEY_D, v = row.ipt;
    if (dIn <= ds[0]) return { ipt: v[0], extrap: dIn < ds[0] * 0.9 };
    if (dIn >= ds[ds.length - 1]) return { ipt: v[v.length - 1], extrap: dIn > ds[ds.length - 1] * 1.1 };
    for (let i = 1; i < ds.length; i++) if (dIn <= ds[i]) { const t = (dIn - ds[i - 1]) / (ds[i] - ds[i - 1]); return { ipt: v[i - 1] + t * (v[i] - v[i - 1]), interp: t > 0 && t < 1 }; }
    return { ipt: v[v.length - 1] };
  }
  /** Milling calculator */
  function millCalc({ material, cutter, tool, dia, teeth, ae, ap, op }) {
    const out = { notes: [], flags: [], src: [] };
    const c = D.CUTTERS.find((x) => x.id === cutter);
    if (!mat(material) || !c) return { error: 'Pick a material and cutter.' };
    if (!(dia > 0)) return { error: 'Enter the cutter diameter.' };
    if (!(teeth >= 1)) return { error: 'Enter the number of teeth.' };
    let vc, fz;
    if (isPlastic(material)) {
      const e = D.MILL_HSS[material];
      vc = { lo: e.lo, hi: e.hi }; out.src.push('ensinger'); out.row = e.row;
      const f = D.PLASTIC_MILL_FZ[material]; fz = { lo: f[0], hi: f[1] };
      out.flags.push('speed'); out.notes.push('Ensinger gives one set of plastics figures for all cutter materials. Its feed column is headed "mm/r" with a note that feed "can be up to 0.5 mm/tooth"; shown here as mm/tooth.');
    } else if (tool === 'hss') {
      const e = D.MILL_HSS[material];
      if (!e) return { error: 'No HSS milling speed for copper in the sources used (TC 9-524, RoyMech, LittleMachineShop), so none is given. Switch to carbide for a sourced figure, or use the cutter maker\'s data.' };
      vc = speedFromEntry(e); out.src.push(e.src); out.row = e.row; if (e.flag) out.flags.push('speed'); if (e.note) out.notes.push(e.note);
      if (e.src === 'rmMill') out.notes.push('RoyMech speeds are for roughing; for finishing it says increase them by 25–50%.');
      // HSS feed per tooth
      if (material === 'alloy') { const tcv = D.TC_FZ[c.tc].hss[4]; fz = { lo: U.inToMm(Math.min(...tcv)), hi: U.inToMm(Math.max(...tcv)) }; out.src.push('tc'); }
      else { const v = D.RM_FZ[D.RM_FZ_MAP[material]][c.rm]; fz = { lo: v, hi: v }; out.src.push('rmMill'); if (material === 'cu') { out.flags.push('feed'); out.notes.push('Copper feed per tooth uses RoyMech\'s brass/bronze row (no copper row).'); } }
      if (c.kind === 'end') out.notes.push('HSS feed per tooth is one figure for all cutter sizes. Small end mills (under about 10 mm) need much less.');
    } else {
      if (c.kind === 'end') {
        const h = D.HARVEY[material]; const dIn = U.mmToIn(dia);
        vc = { lo: U.sfmToMmin(h.sfmLo), hi: U.sfmToMmin(h.sfmHi) };
        const ip = harveyIpt(h, dIn); fz = { lo: U.inToMm(ip.ipt), hi: U.inToMm(ip.ipt) };
        out.src.push('harvey'); out.row = h.row; if (h.flag) out.flags.push('speed'); if (h.note) out.notes.push(h.note);
        if (ip.interp) out.notes.push('Chip load interpolated between Harvey Tool\'s listed cutter sizes.');
        if (ip.extrap) { out.flags.push('feed'); out.notes.push('Cutter is outside Harvey Tool\'s 1/8–1 in table; nearest size used.'); }
      } else {
        const r = D.RM_CERMET[material]; vc = { lo: r.lo, hi: r.hi }; out.src.push('rmMill'); out.row = r.row; if (r.flag) out.flags.push('speed'); if (r.note) out.notes.push(r.note);
        const map = D.TC_FZ_MAP[material]; const tcv = D.TC_FZ[c.tc].carbide[map[0]];
        fz = { lo: U.inToMm(tcv[0]), hi: U.inToMm(tcv[1]) }; out.src.push('tc');
        if (map[1]) { out.flags.push('feed'); out.notes.push('Feed per tooth from TC 9-524 Table 8-3 "' + D.TC_FZ_MATS[map[0]] + '" column (nearest match).'); }
        out.notes.push('Speed from RoyMech\'s cermet (carbide-tipped) table: "the faster speeds and lower feeds for finishing".');
      }
    }
    const finish = op === 'finish';
    let use = finish ? vc.hi : vc.lo;
    if (tool === 'hss' && !isPlastic(material) && out.src[0] === 'rmMill' && finish) use = vc.hi * 1.25;
    out.vc = { lo: vc.lo, hi: vc.hi, use };
    let dEff = dia;
    if (cutter === 'ball' && ap > 0 && ap < dia / 2) { dEff = ballEffDia(dia, ap); out.notes.push('Ball nose at ' + r1(ap) + ' mm deep cuts at an effective diameter of ' + r1(dEff) + ' mm, so the rpm is set on that (De = 2·√(ap·(D − ap))).'); }
    out.dEff = dEff;
    out.rpm = { lo: rpm(vc.lo, dEff), hi: rpm(vc.hi, dEff), use: rpm(use, dEff) };
    out.fz = { lo: fz.lo, hi: fz.hi, use: fz.lo };
    out.vf = { lo: tableFeed(fz.lo, teeth, out.rpm.use), hi: tableFeed(fz.hi, teeth, out.rpm.use), use: tableFeed(fz.lo, teeth, out.rpm.use) };
    // depth of cut guidance (TC 9-524 §8, qualitative)
    out.doc = [];
    out.doc.push('TC 9-524: for roughing use a moderate speed and coarse feed; for finishing, a higher speed and lighter feed.');
    if (cutter === 'slot' || (ae > 0 && ae >= dia * 0.999)) out.doc.push('Full-width slotting loads every tooth: start at the low end of the feed and take the depth in more than one pass on a light mill.');
    if (cutter === 'end' && ae > 0 && ae >= dia * 0.999) out.doc.push('A 3- or 4-flute end mill is not made for plunging/slotting like a 2-flute slot drill; check the cutter.');
    if (ap > 0 && (c.kind === 'end') && ap > dia) out.doc.push('Axial depth is more than the cutter diameter; expect deflection on small cutters.');
    out.notes.push('Light or hobby mills: start at the low end and build up.');
    out.src = [...new Set(out.src)];
    return out;
  }
  function drillCalc({ material, tool, dia }) {
    if (!mat(material)) return { error: 'Pick a material.' };
    if (!(dia > 0)) return { error: 'Enter the drill diameter.' };
    const d = drillData(material, tool, dia); if (!d || d.error) return d || { error: 'No data' };
    const out = Object.assign({}, d);
    out.rpm = { lo: rpm(d.vc.lo, dia), hi: rpm(d.vc.hi, dia), use: rpm(d.vc.lo, dia) };
    out.feed = Object.assign({ use: d.feed.lo }, d.feed);
    out.notes = d.notes.slice();
    out.notes.unshift('TC 9-524: use the slower of the two speeds to start, because of rigidity, machine size and finish.');
    out.notes.push('Hand-fed pillar drill: the feed figure is a guide to the chip you are aiming for. Peck and clear chips when the hole is deeper than 4× the drill diameter (TC 9-524).');
    return out;
  }

  const API = { U, parseFraction, UNIT_DEFAULT, UNIT_IMPERIAL, UNIT_LABEL, cvSpeed, cvLen, toMmLen, cvTable,
    rpm, vcFromRpm, tableFeed, ballEffDia, taper, degToDms,
    IT_B, IT, FD_B, itValue, rangeIdx, rangeLabel, shaftDev, holeDev, parseClass, FITS, fitCalc,
    parseSteps, nearestBelow, machineMatch, STORE_KEY, cleanMachine, loadMachines, saveMachines, upsertMachine, deleteMachine, exportMachines, importMachines,
    turnSpeed, drillFeedIn, latheCalc, millCalc, drillCalc, harveyIpt, isPlastic };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MachiningLogic = API;
})(typeof self !== 'undefined' ? self : this);
