/* shaft-logic.js — fits, lookups, geometry checks, mass. No DOM.
 * Global: ShaftLogic (browser) / module.exports (Node).
 */
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./shaft-data.js') : root.SHAFT_DATA;

  const FIT_MIN = 3;
  const FIT_MAX = 180;

  function num(s) {
    if (s === null || s === undefined) return NaN;
    const t = String(s).trim().replace(',', '.');
    if (!t) return NaN;
    const v = Number(t);
    return Number.isFinite(v) ? v : NaN;
  }
  function fmt(v, dp) {
    if (!Number.isFinite(v)) return '—';
    const d = dp == null ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) : dp;
    const n = Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
    return n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function fmtMm(v, dp) { return fmt(v, dp == null ? 3 : dp); }

  function rangeIdx(size, bounds) {
    if (!(size > 0) || size > bounds[bounds.length - 1]) return -1;
    for (let i = 0; i < bounds.length; i++) if (size <= bounds[i] + 1e-9) return i;
    return -1;
  }
  function itValue(grade, size) {
    const i = rangeIdx(size, D.IT_B);
    return i < 0 || !D.IT[grade] ? NaN : D.IT[grade][i];
  }
  function rangeLabel(size, bounds) {
    const b = bounds || D.FD_B;
    const i = rangeIdx(size, b);
    if (i < 0) return '';
    return (i === 0 ? 'up to ' : 'over ' + b[i - 1] + ' to ') + b[i] + ' mm';
  }
  function jsHalf(it, grade) { return (grade >= 7 && grade <= 11 && it % 2 === 1) ? (it - 1) / 2 : it / 2; }

  function shaftDev(letter, grade, size) {
    const it = itValue(grade, size);
    const i = rangeIdx(size, D.FD_B);
    if (isNaN(it) || i < 0) return null;
    if (letter === 'js') { const h = jsHalf(it, grade); return { es: h, ei: -h }; }
    if (D.ES_NEG[letter]) { const es = -D.ES_NEG[letter][i]; return { es, ei: es - it }; }
    if (D.EI_POS[letter]) {
      let ei = D.EI_POS[letter][i];
      if (letter === 'k' && (grade > 7 || grade < 4)) ei = 0;
      return { es: ei + it, ei };
    }
    return null;
  }
  function holeDev(letter, grade, size) {
    const it = itValue(grade, size);
    const i = rangeIdx(size, D.FD_B);
    if (isNaN(it) || i < 0) return null;
    const l = letter.toLowerCase();
    if (letter === 'JS') { const h = jsHalf(it, grade); return { ES: h, EI: -h }; }
    if (D.ES_NEG[l]) { const EI = D.ES_NEG[l][i]; return { ES: EI + it, EI }; }
    if (D.EI_POS[l]) {
      const okGrade = (l === 'k' || l === 'm' || l === 'n') ? grade <= 8 : grade <= 7;
      if (!okGrade) return null;
      const delta = size <= 3 ? 0 : it - itValue(grade - 1, size);
      let base = D.EI_POS[l][i];
      if (l === 'k' && grade < 4) base = 0;
      const ES = -base + delta;
      return { ES, EI: ES - it };
    }
    return null;
  }
  function parseClass(s) {
    const m = String(s || '').match(/^(JS|js|[A-Za-z])(\d+)$/);
    return m ? { letter: m[1], grade: +m[2] } : null;
  }
  function limitsFromDev(size, hiUm, loUm) {
    const mm = (v) => Math.round((size + v / 1000) * 1e6) / 1e6;
    return { max: mm(hiUm), min: mm(loUm) };
  }

  /** Single class limits. size 3–180 mm for this app. */
  function classLimits(size, cls) {
    const c = parseClass(cls);
    if (!c) return { error: 'Unknown tolerance class' };
    if (!(size >= FIT_MIN) || size > FIT_MAX) return { error: 'Fit lookup covers 3–180 mm' };
    const hole = c.letter === c.letter.toUpperCase() && c.letter !== 'js';
    if (hole) {
      const h = holeDev(c.letter, c.grade, size);
      if (!h) return { error: 'Class not available at this size' };
      const lim = limitsFromDev(size, h.ES, h.EI);
      return { size, cls, kind: 'hole', hiUm: h.ES, loUm: h.EI, max: lim.max, min: lim.min, range: rangeLabel(size) };
    }
    const s = shaftDev(c.letter, c.grade, size);
    if (!s) return { error: 'Class not available at this size' };
    const lim = limitsFromDev(size, s.es, s.ei);
    return { size, cls, kind: 'shaft', hiUm: s.es, loUm: s.ei, max: lim.max, min: lim.min, range: rangeLabel(size) };
  }

  function fitCalc(size, fitStr) {
    const parts = String(fitStr).split('/');
    if (parts.length !== 2) return { error: 'Unknown fit' };
    if (!(size >= FIT_MIN) || size > FIT_MAX) return { error: 'Fit lookup covers 3–180 mm' };
    const hole = classLimits(size, parts[0]);
    const shaft = classLimits(size, parts[1]);
    if (hole.error) return hole;
    if (shaft.error) return shaft;
    const maxC = hole.hiUm - shaft.loUm;
    const minC = hole.loUm - shaft.hiUm;
    const type = minC >= 0 ? 'clearance' : maxC <= 0 ? 'interference' : 'transition';
    return { size, fit: fitStr, hole, shaft, maxClearance: maxC, minClearance: minC, type, range: rangeLabel(size) };
  }

  function keyFor(d) {
    return D.KEYS.find((k) => d > k[0] && d <= k[1]) || (d === 6 ? D.KEYS[0] : null);
  }
  function keyLookup(d, where) {
    const k = keyFor(d);
    if (!k) return null;
    const hub = where === 'bore';
    return {
      over: k[0], incl: k[1], b: k[2], h: k[3], t1: k[4], t2: k[5],
      rMax: k[6], rMin: k[7], lenFrom: k[8], lenTo: k[9],
      depth: hub ? k[5] : k[4],
      label: k[2] + ' × ' + (hub ? k[5] : k[4]) + ' mm (BS 4235)'
    };
  }

  function circlipExt(d1) {
    const row = D.CIRCLIP_EXT.find((r) => Math.abs(r[0] - d1) < 1e-9);
    if (!row) return null;
    return { d1: row[0], d2: row[1], m: row[2], t: row[3], n: row[4], kind: 'ext' };
  }
  function circlipInt(d1) {
    const row = D.CIRCLIP_INT.find((r) => Math.abs(r[0] - d1) < 1e-9);
    if (!row) return null;
    return { d1: row[0], d2: row[1], m: row[2], t: row[3], n: row[4], kind: 'int' };
  }

  function threadByDia(d) {
    return D.THREADS.find((t) => Math.abs(t.d - d) < 1e-9) || null;
  }
  function pitchesFor(d) {
    const t = threadByDia(d);
    if (!t) return [];
    return [t.coarse].concat(t.fine);
  }
  function undercutFor(pitch, major, form) {
    const row = D.UNDERCUT.find((r) => Math.abs(r[0] - pitch) < 1e-9);
    if (!row || !(major > 0)) return null;
    const short = form === 'B';
    return {
      pitch: row[0], dg: Math.round((major - row[1]) * 1000) / 1000,
      g1: short ? row[3] : row[2], g2: short ? row[5] : row[4], r: row[6],
      form: short ? 'B' : 'A', flag: true
    };
  }

  function materialOf(id, customRho) {
    const m = D.MATERIALS.find((x) => x.id === id) || D.MATERIALS[0];
    if (m.id === 'custom') {
      const rho = num(customRho);
      return { id: 'custom', name: 'Custom density', rho: rho > 0 ? rho : NaN, flag: !(rho > 0) };
    }
    return m;
  }

  function blankDia(maxOd) {
    if (!(maxOd > 0)) return { d: NaN, note: 'No finished diameter' };
    const next = D.BAR_D.find((d) => d > maxOd + 1e-9);
    if (next) return { d: next, note: 'Next ISO 1035-1 diameter above the largest finished OD, so the OD can be turned.' };
    const eq = D.BAR_D.find((d) => Math.abs(d - maxOd) < 1e-9);
    if (eq) return { d: eq, flag: true, note: '⚠ Largest listed ISO 1035-1 size equals the finished OD. Check mill tolerance before using bar of this size.' };
    return { d: maxOd, flag: true, note: '⚠ Finished OD is above the ISO 1035-1 list used here (to 220 mm). Blank diameter is the finished OD only.' };
  }

  function cylVol(d, L) { return Math.PI * 0.25 * d * d * L; }

  function defaultState() {
    return {
      title: 'Pump Impeller Sleeve',
      drawingNo: 'SH-001',
      rev: 'A',
      materialId: 'ss316',
      customRho: '',
      facingAllow: '0',
      boreOn: true,
      boreD: '28',
      boreFit: 'H7',
      keyOn: true,
      keyWhere: 'bore',
      keyStep: 0,
      keyLen: '40',
      keyFrom: '0',
      fitDia: '28',
      fitCls: 'H7',
      fitPair: 'H7/g6',
      steps: [
        { name: 'Journal', dia: '42', len: '55', fit: 'g6', chamferL: '1.5', chamferR: '', filletL: '', filletR: '',
          circlip: false, circlipD2: '', circlipW: '', circlipFrom: '',
          thread: false, threadD: '', threadP: '', threadLen: '',
          undercut: false, underDia: '', underW: '' },
        { name: 'Bearing Seat', dia: '50', len: '40', fit: 'k6', chamferL: '', chamferR: '', filletL: '', filletR: '',
          circlip: true, circlipD2: '47', circlipW: '2.15', circlipFrom: '33.35',
          thread: false, threadD: '', threadP: '', threadLen: '',
          undercut: false, underDia: '', underW: '' },
        { name: 'Shoulder', dia: '65', len: '25', fit: '', chamferL: '', chamferR: '', filletL: '2', filletR: '',
          circlip: false, circlipD2: '', circlipW: '', circlipFrom: '',
          thread: false, threadD: '', threadP: '', threadLen: '',
          undercut: false, underDia: '', underW: '' },
        { name: 'Thread End', dia: '36', len: '30', fit: '', chamferL: '', chamferR: '1.5', filletL: '', filletR: '',
          circlip: false, circlipD2: '', circlipW: '', circlipFrom: '',
          thread: true, threadD: '36', threadP: '4', threadLen: '30',
          undercut: true, underDia: '30.3', underW: '14' }
      ]
    };
  }

  function emptyStep() {
    return { name: 'Step', dia: '30', len: '20', fit: '', chamferL: '', chamferR: '', filletL: '', filletR: '',
      circlip: false, circlipD2: '', circlipW: '', circlipFrom: '',
      thread: false, threadD: '', threadP: '', threadLen: '',
      undercut: false, underDia: '', underW: '' };
  }

  function analyse(state) {
    const warnings = [];
    const errors = [];
    const mat = materialOf(state.materialId, state.customRho);
    const steps = (state.steps || []).map((s, i) => {
      const dia = num(s.dia), len = num(s.len);
      return {
        i, raw: s, name: String(s.name || ('S' + (i + 1))).slice(0, 40),
        dia, len, fit: String(s.fit || '').trim(),
        chamferL: num(s.chamferL), chamferR: num(s.chamferR),
        filletL: num(s.filletL), filletR: num(s.filletR),
        circlip: !!s.circlip, circlipD2: num(s.circlipD2), circlipW: num(s.circlipW), circlipFrom: num(s.circlipFrom),
        thread: !!s.thread, threadD: num(s.threadD), threadP: num(s.threadP), threadLen: num(s.threadLen),
        undercut: !!s.undercut, underDia: num(s.underDia), underW: num(s.underW)
      };
    });

    if (!steps.length) errors.push('Add at least one turned step.');
    steps.forEach((s) => {
      if (!(s.dia > 0)) errors.push('S' + (s.i + 1) + ' needs a diameter greater than 0.');
      if (!(s.len > 0)) errors.push('S' + (s.i + 1) + ' needs a length greater than 0.');
      if (s.dia > 220) warnings.push('S' + (s.i + 1) + ' is above 220 mm; bar-stock list stops at 220 mm.');
      if (s.fit) {
        const lim = classLimits(s.dia, s.fit);
        if (lim.error) warnings.push('S' + (s.i + 1) + ' fit ' + s.fit + ': ' + lim.error + '.');
        else s.fitLim = lim;
      }
      ['chamferL', 'chamferR'].forEach((k) => {
        if (s[k] > 0 && s[k] * 2 >= s.dia) errors.push('S' + (s.i + 1) + ' chamfer is too large for the diameter.');
        if (s[k] > 0 && s[k] >= s.len) errors.push('S' + (s.i + 1) + ' chamfer is longer than the step.');
      });
      ['filletL', 'filletR'].forEach((k) => {
        if (s[k] > 0 && s[k] >= s.len) errors.push('S' + (s.i + 1) + ' fillet is longer than the step.');
      });
      if (s.circlip) {
        if (!(s.circlipD2 > 0) || !(s.circlipW > 0)) errors.push('S' + (s.i + 1) + ' circlip groove needs a diameter and width.');
        else if (s.circlipD2 >= s.dia) errors.push('S' + (s.i + 1) + ' circlip groove diameter must be smaller than the step.');
        if (s.circlipW > 0 && s.circlipW >= s.len) errors.push('S' + (s.i + 1) + ' circlip groove is wider than the step.');
        const tab = circlipExt(s.dia);
        if (!tab) warnings.push('S' + (s.i + 1) + ' Ø' + fmt(s.dia, 1) + ' is not a listed DIN 471 size. Groove sizes must be user-entered and checked.');
        else {
          if (Math.abs(s.circlipD2 - tab.d2) > 0.05 || Math.abs(s.circlipW - tab.m) > 0.05) {
            warnings.push('S' + (s.i + 1) + ' circlip groove differs from DIN 471 Ø' + tab.d2 + ' × ' + tab.m + ' mm. Confirm the maker’s groove.');
          }
          const from = Number.isFinite(s.circlipFrom) ? s.circlipFrom : 0;
          if (from < tab.n - 1e-9) warnings.push('S' + (s.i + 1) + ' groove is closer than DIN 471 edge distance n = ' + tab.n + ' mm.');
        }
        if (Number.isFinite(s.circlipFrom) && (s.circlipFrom < 0 || s.circlipFrom + s.circlipW > s.len + 1e-9)) {
          errors.push('S' + (s.i + 1) + ' circlip groove does not sit inside the step.');
        }
      }
      if (s.thread) {
        if (!(s.threadD > 0) || !(s.threadP > 0)) errors.push('S' + (s.i + 1) + ' thread needs a diameter and pitch.');
        else {
          const allowed = pitchesFor(s.threadD);
          if (!allowed.length) warnings.push('S' + (s.i + 1) + ' M' + s.threadD + ' is not in the ISO 261 list used here. Confirm the pitch.');
          else if (!allowed.some((p) => Math.abs(p - s.threadP) < 1e-9)) {
            warnings.push('S' + (s.i + 1) + ' pitch ' + s.threadP + ' mm is not an ISO 261 pitch for M' + s.threadD + '.');
          }
          if (Math.abs(s.threadD - s.dia) > 0.05) warnings.push('S' + (s.i + 1) + ' thread major Ø should match the step diameter.');
        }
        if (s.threadLen > 0 && s.threadLen > s.len + 1e-9) errors.push('S' + (s.i + 1) + ' thread is longer than the step.');
      }
      if (s.undercut) {
        if (!(s.underDia > 0) || !(s.underW > 0)) errors.push('S' + (s.i + 1) + ' undercut needs a diameter and width.');
        else if (s.underDia >= s.dia) errors.push('S' + (s.i + 1) + ' undercut diameter must be smaller than the step.');
        if (s.underW > 0 && s.underW >= s.len) errors.push('S' + (s.i + 1) + ' undercut is wider than the step.');
        if (s.thread && s.threadP > 0) {
          const u = undercutFor(s.threadP, s.threadD || s.dia, 'A');
          if (u && (Math.abs(s.underDia - u.dg) > 0.15 || Math.abs(s.underW - u.g2) > 0.2)) {
            warnings.push('S' + (s.i + 1) + ' undercut differs from the ⚠ DIN 76-1 Form A row for this pitch (Ø' + u.dg + ' × ' + u.g2 + ' mm).');
          }
        }
      }
    });

    const overall = steps.reduce((a, s) => a + (s.len > 0 ? s.len : 0), 0);
    const maxOd = steps.reduce((a, s) => Math.max(a, s.dia > 0 ? s.dia : 0), 0);
    const minOd = steps.reduce((a, s) => (s.dia > 0 ? Math.min(a, s.dia) : a), Infinity);

    const boreOn = !!state.boreOn;
    const boreD = num(state.boreD);
    const boreFit = String(state.boreFit || '').trim();
    let boreLim = null;
    if (boreOn) {
      if (!(boreD > 0)) errors.push('Through-bore needs a diameter greater than 0.');
      else {
        steps.forEach((s) => {
          if (s.dia > 0 && boreD >= s.dia) errors.push('Bore Ø' + fmt(boreD, 2) + ' is not smaller than S' + (s.i + 1) + ' Ø' + fmt(s.dia, 2) + '.');
          else if (s.dia > 0 && (s.dia - boreD) / 2 < 1) warnings.push('S' + (s.i + 1) + ' wall is under 1 mm. Check the section.');
        });
        if (boreFit) {
          boreLim = classLimits(boreD, boreFit);
          if (boreLim.error) warnings.push('Bore fit ' + boreFit + ': ' + boreLim.error + '.');
        }
      }
    }

    const keyOn = !!state.keyOn;
    let key = null;
    if (keyOn) {
      const where = state.keyWhere === 'shaft' ? 'shaft' : 'bore';
      let lookupD = NaN;
      if (where === 'bore') {
        if (!boreOn) errors.push('A bore keyway needs the through-bore switched on.');
        lookupD = boreD;
      } else {
        const idx = Math.max(0, Math.min(steps.length - 1, Number(state.keyStep) || 0));
        lookupD = steps[idx] ? steps[idx].dia : NaN;
      }
      key = keyLookup(lookupD, where);
      if (!key) errors.push('No BS 4235 key for Ø' + fmt(lookupD, 2) + ' mm (table covers over 6 mm to 200 mm).');
      else {
        const kLen = num(state.keyLen);
        const kFrom = num(state.keyFrom);
        key.len = kLen;
        key.from = Number.isFinite(kFrom) ? kFrom : 0;
        key.where = where;
        if (!(kLen > 0)) errors.push('Keyway needs a length greater than 0.');
        else if (key.from < 0 || key.from + kLen > overall + 1e-9) errors.push('Keyway does not sit inside the overall length.');
        if (where === 'bore' && boreOn && minOd < Infinity) {
          const wall = (minOd - boreD) / 2;
          if (key.depth >= wall) errors.push('Hub keyway depth ' + key.t2 + ' mm is not less than the thinnest wall.');
        }
        if (where === 'shaft') {
          const idx = Math.max(0, Math.min(steps.length - 1, Number(state.keyStep) || 0));
          const st = steps[idx];
          if (st && key.t1 * 2 >= st.dia) errors.push('Shaft keyway is too deep for S' + (idx + 1) + '.');
        }
      }
    }

    const blank = blankDia(maxOd);
    const facing = Math.max(0, num(state.facingAllow) || 0);
    const blankL = overall + facing;
    const rho = mat.rho;
    let blankKg = NaN, finishedKg = NaN, blankVol = NaN, finishedVol = NaN;
    if (blank.d > 0 && blankL > 0) {
      blankVol = cylVol(blank.d, blankL);
      if (rho > 0) blankKg = blankVol / 1e9 * rho;
    }
    if (steps.every((s) => s.dia > 0 && s.len > 0)) {
      finishedVol = steps.reduce((a, s) => a + cylVol(s.dia, s.len), 0);
      if (boreOn && boreD > 0) finishedVol -= cylVol(boreD, overall);
      steps.forEach((s) => {
        if (s.circlip && s.circlipD2 > 0 && s.circlipW > 0 && s.circlipD2 < s.dia) {
          finishedVol -= Math.PI * 0.25 * (s.dia * s.dia - s.circlipD2 * s.circlipD2) * s.circlipW;
        }
        if (s.undercut && s.underDia > 0 && s.underW > 0 && s.underDia < s.dia) {
          finishedVol -= Math.PI * 0.25 * (s.dia * s.dia - s.underDia * s.underDia) * s.underW;
        }
      });
      if (key && key.b > 0 && key.depth > 0 && key.len > 0) finishedVol -= key.b * key.depth * key.len;
      if (finishedVol < 0) finishedVol = 0;
      if (rho > 0) finishedKg = finishedVol / 1e9 * rho;
    }

    let x = 0;
    steps.forEach((s) => { s.x0 = x; x += s.len > 0 ? s.len : 0; s.x1 = x; });

    return {
      mat, steps, overall, maxOd, minOd: minOd === Infinity ? NaN : minOd,
      boreOn, boreD, boreFit, boreLim, keyOn, key,
      blankD: blank.d, blankL, blankNote: blank.note, blankFlag: !!blank.flag,
      blankKg, finishedKg, blankVol, finishedVol, facing,
      warnings, errors, ok: errors.length === 0
    };
  }

  const API = {
    FIT_MIN, FIT_MAX, num, fmt, fmtMm, classLimits, fitCalc, parseClass,
    keyFor, keyLookup, circlipExt, circlipInt, threadByDia, pitchesFor, undercutFor,
    materialOf, blankDia, defaultState, emptyStep, analyse, rangeLabel
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.ShaftLogic = API;
})(typeof self !== 'undefined' ? self : this);
