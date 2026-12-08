/* tq-logic.js — pure functions: torque units, flange look-ups, calculated bolt torque,
 * tightening-sequence passes. No DOM. Global TQLogic (also module.exports for Node tests).
 */
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./tq-data.js') : root.TQ_DATA;

  /* ---------- torque units (exact definitions: lbf = 0.45359237 kgf; g = 9.80665 m/s²; ft = 0.3048 m) ---------- */
  const NM_PER = {
    'N·m': 1,
    'ft·lb': 0.45359237 * 9.80665 * 0.3048,          // 1.3558179483314004
    'in·lb': 0.45359237 * 9.80665 * 0.0254,          // 0.1129848290276167
    'kgf·m': 9.80665,
  };
  const UNIT_ORDER = ['N·m', 'ft·lb', 'in·lb', 'kgf·m'];
  function convertTorque(v, from, to) {
    if (!(from in NM_PER) || !(to in NM_PER)) throw new Error('unknown torque unit ' + from + ' / ' + to);
    return v * NM_PER[from] / NM_PER[to];
  }
  /* sensible digits: whole numbers from 100 up, one decimal 10–100, two decimals below 10 (kgf·m, ft·lb on small values) */
  function fmt(x, unit) {
    if (!isFinite(x)) return '—';
    const a = Math.abs(x);
    let dp = a >= 100 ? 0 : a >= 10 ? 1 : 2;
    if (unit === 'N·m') dp = a >= 10 ? 0 : 1;
    return String(+x.toFixed(dp));
  }
  function torqueText(nm, unit) { return fmt(convertTorque(nm, 'N·m', unit), unit); }
  function rangeText(r, unit) {
    if (!r) return '—';
    return r[0] === r[1] ? torqueText(r[0], unit) : torqueText(r[0], unit) + '–' + torqueText(r[1], unit);
  }
  function parseNum(s) {
    if (s == null) return NaN;
    const t = String(s).trim().replace(',', '.');
    return /^\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN;
  }

  /* ---------- nut across-flats ---------- */
  function across(m) {
    const iso = D.af.iso[String(m)] || null;
    const din = D.af.din[String(m)] || null;
    return { iso, din: din && din !== iso ? din : null };
  }
  function afText(m) {
    const a = across(m);
    if (!a.iso) return '⚠ not sourced';
    return a.iso + ' mm' + (a.din ? ' (old DIN 934: ' + a.din + ')' : '');
  }

  /* ---------- flange look-ups ---------- */
  const sets = () => D.flange.sets;
  const getSet = (id) => D.flange.sets.find((s) => s.id === id);
  function optionsFor(set, pn) {
    return set.options.filter((o) => (!o.pns || o.pns.includes(pn)) && set.rows.some((r) => r.pn === pn && r.opt === o.id));
  }
  function pnsFor(set) { return [...new Set(set.rows.map((r) => r.pn))].sort((a, b) => a - b); }
  function dnsFor(set, pn, opt) {
    return set.rows.filter((r) => r.pn === pn && r.opt === opt).map((r) => r.dn).sort((a, b) => a - b);
  }
  function boltsFor(set, rec) {
    if (rec.n && rec.m) return { n: rec.n, m: rec.m, via: 'set' };
    const b = (D.flange.bolts[String(rec.pn)] || {})[String(rec.dn)];
    if (b && set.bsrc) return { n: b[0], m: b[1], via: set.bsrc };
    return null;
  }
  function find(setId, pn, dn, opt) {
    const set = getSet(setId); if (!set) return null;
    const rec = set.rows.find((r) => r.pn === pn && r.dn === dn && r.opt === opt);
    if (!rec) return null;
    const b = boltsFor(set, rec);
    const sources = set.id === 'ductile' ? [rec.s || 'ftd'] : set.src;
    return { set, rec, option: set.options.find((o) => o.id === opt), bolts: b, af: b ? across(b.m) : null, sources, torque: rec.t.slice() };
  }
  function tableFor(setId, pn, opt) {
    const set = getSet(setId);
    return dnsFor(set, pn, opt).map((dn) => find(setId, pn, dn, opt));
  }

  /* ---------- calculated bolt torque: T = K · F · d ---------- */
  const GRADES = [
    { id: '4.6', label: '4.6', kind: 'steel', basis: 'proof load' },
    { id: '5.6', label: '5.6', kind: 'steel', basis: 'proof load' },
    { id: '8.8', label: '8.8', kind: 'steel', basis: 'proof load' },
    { id: '10.9', label: '10.9', kind: 'steel', basis: 'proof load' },
    { id: '12.9', label: '12.9', kind: 'steel', basis: 'proof load' },
    { id: 'A2-70', label: 'A2-70 / A4-70 stainless', kind: 'ss', rp: 450, basis: 'Rp0.2 yield load' },
    { id: 'A4-80', label: 'A4-80 stainless', kind: 'ss', rp: 600, basis: 'Rp0.2 yield load' },
  ];
  const FRICTION = [
    { id: 'lube', label: 'Lubricated, µ 0.12 → K 0.16', mu: 0.12, k: 0.16, note: 'ASME PCC-1 Appendix K: µ 0.12 corresponds to K 0.16. Gore quotes K 0.15 for µ 0.12.' },
    { id: 'mid', label: 'Light lubrication / plain with washers, µ 0.14 → K 0.18', mu: 0.14, k: 0.18, note: '⚠ K derived from µ 0.14 using the PCC-1 rule of thumb K ≈ µ + 0.04. Klinger uses µ 0.14 for plain carbon bolts with washers.' },
    { id: 'dry', label: 'Higher friction, µ 0.16 → K 0.20', mu: 0.16, k: 0.20, note: 'ASME PCC-1 Appendix K: µ 0.16 corresponds to K 0.20. ⚠ Whether your threads are “dry” at this level is a judgement.' },
    { id: 'coat', label: 'Low-friction coating, µ 0.07 → K 0.11', mu: 0.07, k: 0.11, note: '⚠ K derived from µ 0.07 (Klinger’s coated-screw case) using K ≈ µ + 0.04. Only for a coating that is really that slippery.' },
    { id: 'custom', label: 'Custom K (enter below)', mu: null, k: null, note: 'Use a K from your bolt or lubricant maker.' },
  ];
  const SIZES = Object.keys(D.iso898.rows).map(Number).sort((a, b) => a - b);

  function loadN(grade, m, pct) {
    const row = D.iso898.rows[String(m)]; if (!row) return NaN;
    const g = GRADES.find((x) => x.id === grade); if (!g) return NaN;
    const base = g.kind === 'steel' ? row.fp[g.id] : row.as_ * g.rp;
    return base * pct / 100;
  }
  function boltTorque(grade, m, pct, k) {
    const F = loadN(grade, m, pct);
    return { F, T: k * F * (m / 1000) };
  }
  const STEEL_NOTES = {
    '8.8': { 12: 'For structural (HV) bolting the ISO proof load is 50.7 kN, not 48.9 kN.', 14: 'For structural (HV) bolting the ISO proof load is 68.8 kN, not 66.7 kN.', 16: 'For structural (HV) bolting the ISO proof load is 94.5 kN, not 91.0 kN.' },
  };
  function boltRows(grade, pct, k) {
    const g = GRADES.find((x) => x.id === grade);
    return SIZES.filter((m) => g.kind === 'steel' || m <= 30).map((m) => {
      const r = boltTorque(grade, m, pct, k);
      return { m, as: D.iso898.rows[String(m)].as_, F: r.F, T: r.T, af: across(m), note: (STEEL_NOTES[grade] || {})[m] || '' };
    });
  }

  /* ---------- tightening sequences ---------- */
  const SEQ_SIZES = Object.keys(D.seq).map(Number).sort((a, b) => a - b);
  const flat = (n) => [].concat.apply([], D.seq[String(n)]);
  const legacyRows = (n) => D.seq[String(n)];
  function circular(n) { const a = []; for (let i = 1; i <= n; i++) a.push(i); return a; }
  /* Appendix F-1.3: four bolts 90° apart, tightened in star order */
  function fourBolts(n) { return [1, 1 + n / 2, 1 + n / 4, 1 + 3 * n / 4]; }
  /* Appendix F-1.1: “first four bolts” and “next four bolts” of the Legacy pattern (single-bolt sequences, up to 32 bolts) */
  function firstFour(n) { return flat(n).slice(0, 4); }
  function nextFour(n) { return flat(n).slice(4, 8); }

  const METHODS = [
    { id: 'legacy', label: 'Legacy cross pattern', min: 4, max: 68 },
    { id: 'alt1', label: 'Alt 1: modified Legacy', min: 8, max: 32 },
    { id: 'alt3', label: 'Alt 3: four-bolt start', min: 8, max: 68 },
  ];
  const methodOk = (id, n) => { const m = METHODS.find((x) => x.id === id); return !!m && n >= m.min && n <= m.max && D.seq[String(n)] !== undefined; };

  /* a pass: { id, name, pct:[lo,hi]|null, bolts:[...]|null (null = all bolts, no order), note, circ } */
  function passes(method, n) {
    if (!methodOk(method, n)) return [];
    const L = flat(n), C = circular(n), R = legacyRows(n);
    const install = { id: 'install', name: 'Install', pct: null, bolts: null,
      note: 'Hand-tighten every nut (marked ends facing out), then snug up to 15–30 N·m (10–20 ft·lb), not more than 20 % of the target torque. Check the flange gap is even all round; if not, adjust by selective tightening before you go on.' };
    if (method === 'legacy') {
      return [install,
        { id: 'r1', name: 'Round 1', pct: [20, 30], bolts: L, rows: R, note: 'Tighten to 20–30 % of target torque in the cross pattern. Check the gap is even; adjust by selective tightening or loosening.' },
        { id: 'r2', name: 'Round 2', pct: [50, 70], bolts: L, rows: R, note: 'Tighten to 50–70 % of target torque in the same pattern. Check the gap.' },
        { id: 'r3', name: 'Round 3', pct: [100, 100], bolts: L, rows: R, note: 'Tighten to 100 % of target torque in the same pattern. Check the gap.' },
        { id: 'r4', name: 'Round 4', pct: [100, 100], bolts: C, circ: true, note: 'Go round clockwise at 100 % until no nut turns any more.' },
        { id: 'r5', name: 'Round 5 (optional)', pct: [100, 100], bolts: C, circ: true, optional: true, note: 'If time allows, wait at least 4 hours and repeat Round 4. This recovers short-term creep and embedment loss. Repeat it after any test pressure above the flange rating.' }];
    }
    if (method === 'alt1') {
      const f4 = firstFour(n), n4 = nextFour(n), rest = L.slice(8);
      return [install,
        { id: 'p1a', name: 'Pass 1a', pct: [20, 30], bolts: f4, note: 'First four bolts of the Legacy pattern at 20–30 % of target torque.' },
        { id: 'p1b', name: 'Pass 1b', pct: [50, 70], bolts: n4, note: 'Next four bolts at 50–70 %.' },
        { id: 'p1c', name: 'Pass 1c', pct: [100, 100], bolts: rest, note: rest.length ? 'All remaining bolts at 100 %, in Legacy order.' : 'No bolts left at this flange size: carry on to Pass 2.' },
        { id: 'p2', name: 'Pass 2', pct: [100, 100], bolts: L, rows: R, note: 'Whole Legacy pattern again at 100 %. PCC-1: soft gaskets need at least two pattern passes, hard gaskets at least one; add another for a problem joint.' },
        { id: 'p3', name: 'Pass 3 on', pct: [100, 100], bolts: C, circ: true, note: 'Circular passes at 100 % until the nuts no longer turn.' }];
    }
    const q = fourBolts(n);
    return [install,
      { id: 'p1a', name: 'Pass 1a', pct: [20, 30], bolts: q, note: 'Four bolts 90° apart at 20–30 % of target torque. Check alignment and gap.' },
      { id: 'p1b', name: 'Pass 1b', pct: [50, 70], bolts: q, note: 'The same four bolts at 50–70 %.' },
      { id: 'p1c', name: 'Pass 1c', pct: [100, 100], bolts: q, note: 'The same four bolts at 100 %.' },
      { id: 'p1d', name: 'Pass 1d on', pct: [100, 100], bolts: C, circ: true, note: 'Circular passes at 100 % until the nuts no longer turn.' }];
  }
  /* torque of a pass given the target (N·m) */
  function passTorque(targetNm, pct) {
    if (!(targetNm > 0) || !pct) return null;
    return [targetNm * pct[0] / 100, targetNm * pct[1] / 100];
  }
  /* PCC-1 snug limit: 15–30 N·m but not above 20 % of target */
  function snugRange(targetNm) {
    if (!(targetNm > 0)) return [15, 30];
    return [Math.min(15, 0.2 * targetNm), Math.min(30, 0.2 * targetNm)];
  }
  /* bolt position (x, y) on the ring, bolt 1 at the top, clockwise */
  function boltPos(i, n, r, cx, cy) {
    const a = ((i - 1) / n) * 2 * Math.PI;
    return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
  }

  const api = { NM_PER, UNIT_ORDER, convertTorque, fmt, torqueText, rangeText, parseNum, across, afText,
    sets, getSet, optionsFor, pnsFor, dnsFor, boltsFor, find, tableFor,
    GRADES, FRICTION, SIZES, loadN, boltTorque, boltRows,
    SEQ_SIZES, flat, legacyRows, circular, fourBolts, firstFour, nextFour, METHODS, methodOk, passes, passTorque, snugRange, boltPos, data: D };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TQLogic = api;
})(typeof self !== 'undefined' ? self : this);
