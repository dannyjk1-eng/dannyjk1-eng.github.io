/* weld-logic.js — pure functions: unit conversion, look-ups, machine range checks.
 * No DOM. Global WeldLogic (also module.exports for Node tests).
 */
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./weld-data.js') : root.WELD_DATA;

  /* ---------- exact unit factors (NIST SP 811 definitions) ---------- */
  const IN_MM = 25.4;                                   // exact
  const FT3_L = 28.316846592;                          // 0.3048³ m³ in litres, exact
  const PSI_PA = 0.45359237 * 9.80665 / (0.0254 * 0.0254); // 6894.757293168361 Pa
  const BAR_PA = 100000;

  // each unit -> factor to the base unit
  const UNITS = {
    flow: { base: 'l/min', u: {
      'l/min': { f: 1, n: 'litres per minute (l/min)' },
      'l/s': { f: 60, n: 'litres per second (l/s)' },
      'l/h': { f: 1 / 60, n: 'litres per hour (l/h)' },
      'm³/h': { f: 1000 / 60, n: 'cubic metres per hour (m³/h)' },
      'CFH': { f: FT3_L / 60, n: 'cubic feet per hour (CFH)' },
    } },
    thick: { base: 'mm', u: {
      'mm': { f: 1, n: 'millimetres (mm)' },
      'in': { f: IN_MM, n: 'inches (in)' },
      'thou': { f: IN_MM / 1000, n: 'thou (0.001 in)' },
    } },
    wfs: { base: 'm/min', u: {
      'm/min': { f: 1, n: 'metres per minute (m/min)' },
      'in/min': { f: IN_MM / 1000, n: 'inches per minute (IPM)' },
      'mm/s': { f: 0.06, n: 'millimetres per second (mm/s)' },
    } },
    pressure: { base: 'Pa', u: {
      'bar': { f: BAR_PA, n: 'bar' },
      'psi': { f: PSI_PA, n: 'pounds per square inch (psi)' },
      'kPa': { f: 1000, n: 'kilopascals (kPa)' },
      'MPa': { f: 1e6, n: 'megapascals (MPa)' },
    } },
  };

  function convert(kind, value, from, to) {
    const k = UNITS[kind]; if (!k) throw new Error('unknown kind ' + kind);
    const a = k.u[from], b = k.u[to];
    if (!a || !b) throw new Error('unknown unit ' + from + ' / ' + to);
    return value * a.f / b.f;
  }

  /* ---------- fractions, SWG ---------- */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function toFraction(inches, den) {
    den = den || 64;
    const neg = inches < 0; const x = Math.abs(inches);
    let whole = Math.floor(x); let num = Math.round((x - whole) * den);
    if (num === den) { whole += 1; num = 0; }
    let d = den; if (num) { const g = gcd(num, d); num /= g; d /= g; }
    const approx = whole + (num ? num / d : 0);
    const text = (neg ? '−' : '') + (whole ? String(whole) : '') + (num ? (whole ? ' ' : '') + num + '/' + d : (whole ? '' : '0')) + '"';
    return { whole, num, den: num ? d : 1, inches: neg ? -approx : approx, errorMm: (approx - x) * IN_MM * (neg ? -1 : 1), text };
  }
  function parseFraction(s) {
    if (s == null) return NaN;
    const t = String(s).trim().replace(/["”″]|in(ch(es)?)?$/gi, '').trim();
    let m = t.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[1] + (+m[2]) / (+m[3]);
    m = t.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (m) return (+m[1]) / (+m[2]);
    m = t.match(/^(\d+(?:\.\d+)?)$/);
    if (m) return +m[1];
    return NaN;
  }
  function swgToMm(g) { const r = D.swg.find((x) => x[0] === String(g)); return r ? r[1] * IN_MM : NaN; }
  function nearestSwg(mm) {
    let best = null;
    for (const [g, inch] of D.swg) {
      const d = Math.abs(inch * IN_MM - mm);
      if (!best || d < best.diff) best = { gauge: g, inches: inch, mm: inch * IN_MM, diff: d };
    }
    return best;
  }

  /* ---------- calculators ---------- */
  function cylinderMinutes(litres, lpm) {
    if (!(litres > 0) || !(lpm > 0)) return NaN;
    return litres / lpm;
  }
  function fmtDuration(min) {
    if (!isFinite(min)) return '—';
    const h = Math.floor(min / 60); const m = Math.round(min - h * 60);
    if (m === 60) return (h + 1) + ' h 0 min';
    return h ? h + ' h ' + m + ' min' : m + ' min';
  }
  const SQRT1_2 = Math.SQRT1_2;
  function throatFromLeg(z) { return z * SQRT1_2; }   // a = z / √2 ≈ 0.707 z (equal-leg mitre fillet)
  function legFromThroat(a) { return a * Math.SQRT2; } // z = a × √2 ≈ 1.414 a

  function carbonEquivalent(c) {
    const g = (k) => (+c[k] || 0);
    return g('C') + g('Mn') / 6 + (g('Cr') + g('Mo') + g('V')) / 5 + (g('Ni') + g('Cu')) / 15;
  }
  function preheatBand(ce) { return D.PREHEAT.bands.find((b) => ce < b.max) || D.PREHEAT.bands[D.PREHEAT.bands.length - 1]; }

  function shadeKey(process, material) {
    if (process === 'mma') return 'mma';
    if (process === 'tig') return 'tig';
    if (material === 'alu') return 'migLight';
    return 'mag'; // steel, stainless, galvanised with Ar/CO2 or Ar/O2 mixes are active-gas (MAG)
  }
  function shadeFor(key, amps) {
    const row = D.SHADE.rows[key]; if (!row || !(amps > 0)) return null;
    for (const [max, sh] of row.bands) if (amps <= max) return sh;
    return null; // beyond the table (TIG above 400 A)
  }

  /* ---------- range checks ---------- */
  // range: [lo, hi] suggested; lim: [min, max] machine. Returns {status, text}
  function checkRange(range, lim, unit, label) {
    if (!range || !lim) return null;
    const [lo, hi] = range; const [mn, mx] = lim;
    if (lo >= mn && hi <= mx) return { status: 'ok', text: label + ' ' + fmtR(range, unit) + ' is within the machine range ' + fmtR(lim, unit) + '.' };
    if (hi < mn || lo > mx) return { status: 'outside', text: label + ' ' + fmtR(range, unit) + ' is outside the machine range ' + fmtR(lim, unit) + '.' };
    const bits = [];
    if (hi > mx) bits.push('the top of the range is above the machine maximum ' + mx + ' ' + unit);
    if (lo < mn) bits.push('the bottom of the range is below the machine minimum ' + mn + ' ' + unit);
    return { status: 'partial', text: label + ' ' + fmtR(range, unit) + ' is partly outside the machine range: ' + bits.join(' and ') + '.' };
  }
  function fmtN(n) { return (Math.round(n * 100) / 100).toString(); }
  function fmtR(r, unit) {
    if (!r) return '—';
    const s = r[0] === r[1] ? fmtN(r[0]) : fmtN(r[0]) + '–' + fmtN(r[1]);
    return unit ? s + ' ' + unit : s;
  }

  // suggestion: {process, material, amps:[..], volts:[..], wfs:[..], wire:[..], electrode:number}
  function machineWarnings(m, sg) {
    const out = [];
    if (!m || !sg) return out;
    const procKey = sg.process === 'tig' ? (sg.material === 'alu' ? 'tigac' : 'tigdc') : sg.process;
    if (m.processes && m.processes.length && m.processes.indexOf(procKey) < 0) {
      const names = { mma: 'MMA', mig: 'MIG/MAG', tigdc: 'DC TIG', tigac: 'AC TIG' };
      out.push({ status: 'outside', text: m.name + ' is not set up for ' + names[procKey] + (procKey === 'tigac' ? ' (aluminium TIG needs an AC output)' : '') + '.' });
    }
    if (sg.amps && m.amps && (sg.process === 'mma' || sg.process === 'tig')) { const r = checkRange(sg.amps, m.amps, 'A', 'Current'); if (r) out.push(r); }
    if (sg.amps && m.migAmps && sg.process === 'mig') { const r = checkRange(sg.amps, m.migAmps, 'A', 'Current'); if (r) out.push(r); }
    if (sg.volts && m.volts && sg.process === 'mig') { const r = checkRange(sg.volts, m.volts, 'V', 'Voltage'); if (r) out.push(r); }
    if (sg.wfs && m.wfs && sg.process === 'mig') { const r = checkRange(sg.wfs, m.wfs, 'm/min', 'Wire feed'); if (r) out.push(r); }
    if (sg.wire && m.wire && sg.process === 'mig') { const r = checkRange(sg.wire, m.wire, 'mm', 'Wire size'); if (r) out.push(r); }
    if (sg.electrode && m.electrode && sg.process === 'mma') { const r = checkRange([sg.electrode, sg.electrode], m.electrode, 'mm', 'Electrode'); if (r) out.push(r); }
    if (m.dutyFullA && sg.amps && (sg.process !== 'mig') && sg.amps[1] > m.dutyFullA) {
      out.push({ status: 'note', text: 'Above ' + m.dutyFullA + ' A the ' + m.name + ' duty cycle is below 100%; check the duty-cycle figures before long runs.' });
    }
    return out;
  }

  /* ---------- settings look-up ---------- */
  const EPS = 1e-9;
  function inRow(t, row) { return t >= row.t[0] - EPS && t <= row.t[1] + EPS; }
  function posOk(pos, rowPos) {
    if (!rowPos || rowPos === 'all') return true;
    if (rowPos === 'hv') return pos !== 'over';
    if (rowPos === 'h') return pos === 'flat' || pos === 'horiz';
    return true;
  }
  // pick rows covering t; if none, the nearest thinner and thicker rows. Returns {exact:[...], below:[...], above:[...]}
  function pickRows(rows, t, filter) {
    const pool = rows.filter(filter || (() => true));
    const exact = pool.filter((r) => inRow(t, r));
    if (exact.length) return { exact, below: [], above: [] };
    let lo = -Infinity, hi = Infinity;
    pool.forEach((r) => { if (r.t[1] < t && r.t[1] > lo) lo = r.t[1]; if (r.t[0] > t && r.t[0] < hi) hi = r.t[0]; });
    return { exact: [], below: pool.filter((r) => r.t[1] === lo), above: pool.filter((r) => r.t[0] === hi) };
  }
  function span(list, key) {
    const v = list.map((r) => r[key]).filter(Boolean);
    if (!v.length) return null;
    return [Math.min.apply(null, v.map((x) => x[0])), Math.max.apply(null, v.map((x) => x[1]))];
  }
  function mmaSize(t) {
    const rows = D.MMA.sizeByThickness.rows;
    for (const r of rows) if (t > r.t[0] - EPS && t <= r.t[1] + EPS) return { d: r.d, printed: r.printed, src: 'boc425', basis: 'table' };
    if (t > 8) return { d: 4.0, src: 'boctig', basis: 'fillet' };
    return null;
  }
  function posFactor(pos) { return (pos === 'vert' || pos === 'over') ? [1 - D.MMA.positionRule.pct[1] / 100, 1 - D.MMA.positionRule.pct[0] / 100] : null; }
  function adjustRange(r, pos) {
    const f = posFactor(pos); if (!f || !r) return null;
    return [Math.round(r[0] * f[0]), Math.round(r[1] * f[1])];
  }

  function lookup(q) {
    // q: {process, material, t (mm), pos, joint}
    const res = { q, rows: null, notes: [], hazards: [], empty: null };
    const mat = q.material === 'galv' ? 'steel' : q.material;
    if (q.material === 'galv') res.hazards = D.GALV.hazard;
    if (q.process === 'mig') {
      const rows = D.MIG[mat];
      const pick = pickRows(rows, q.t, (r) => posOk(q.pos, r.pos));
      res.rows = pick;
      const use = pick.exact.length ? pick.exact : pick.below.concat(pick.above);
      res.span = { amps: span(use, 'a'), volts: span(use, 'v'), wfs: span(use, 'wfs'), wire: span(use, 'w') };
      if (q.pos === 'vert' || q.pos === 'over') res.notes.push({ s: 'boc425', x: 'Only rows the maker marks for all positions' + (q.pos === 'vert' ? ' or horizontal/vertical' : '') + ' are shown. ⚠ No maker gives a percentage reduction for MIG out of position.', flag: true });
      if (!use.length) res.empty = 'No published row for this position and thickness.';
      return res;
    }
    if (q.process === 'tig') {
      const tab = D.TIG[mat];
      if (q.material === 'galv') { res.empty = 'Not covered: no maker TIG data for galvanised steel was found. HSE advises removing coatings before welding.'; return res; }
      const jf = (r) => !q.joint || q.joint === 'any' || !r.joint || r.joint === q.joint;
      let pick = pickRows(tab.rows, q.t, jf);
      if (!pick.exact.length && !pick.below.length && !pick.above.length) pick = pickRows(tab.rows, q.t);
      res.rows = pick; res.tig = tab;
      const use = pick.exact.length ? pick.exact : pick.below.concat(pick.above);
      res.span = { amps: span(use, 'a') };
      if (q.pos !== 'flat') res.notes.push({ s: 'boctig', x: '⚠ BOC’s TIG tables are for the downhand position only, and no position adjustment was found in the sources.', flag: true });
      return res;
    }
    if (q.process === 'mma') {
      if (q.material === 'alu') { res.empty = 'Not covered: no maker data for aluminium MMA electrodes was found. Use MIG or AC TIG for aluminium.'; return res; }
      const size = mmaSize(q.t);
      const els = D.MMA.electrodes.filter((e) => e.mats.indexOf(q.material) >= 0);
      const sizes = [];
      if (size) {
        let d = size.d;
        if ((q.pos === 'vert' || q.pos === 'over') && d > 4.0) d = 4.0;
        sizes.push(d);
        const smaller = { 4.0: 3.2, 3.2: 2.5, 2.5: 2.0, 2.0: 1.6 }[d]; if (smaller) sizes.push(smaller);
      }
      res.mma = { size, sizes, electrodes: els.map((e) => ({ e, rows: sizes.filter((d) => e.sizes[d]).map((d) => ({ d, flat: [e.sizes[d][0], e.sizes[d][1]], v: e.sizes[d][2], adj: adjustRange([e.sizes[d][0], e.sizes[d][1]], q.pos) })) })) };
      const first = res.mma.electrodes.find((x) => x.rows.length);
      res.span = first ? { amps: first.rows[0].adj || first.rows[0].flat } : {};
      res.electrode = sizes[0] || null;
      if (q.pos === 'vert' || q.pos === 'over') res.notes.push({ s: 'hobart7018', x: D.MMA.positionRule.note + ' The adjusted range is the flat range reduced by 15% at the bottom and 10% at the top.' });
      return res;
    }
    return res;
  }

  /* ---------- decoders ---------- */
  function decodeEn2560(code) {
    const t = String(code || '').toUpperCase().replace(/\s+/g, ' ').trim();
    const m = t.replace(/^EN ISO 2560-A:?\s*/, '').match(/^E\s*(\d{2})\s*([Z0A2-6])\s*(MNMO|MN1NI|MN2NI|1NIMO|1NI|2NI|3NI|MO)?\s*(RR|RC|RA|RB|A|C|R|B)\s*([1-8])?\s*([1-5])?\s*(H5|H10|H15)?$/);
    if (!m) return null;
    const dec = D.DECODER; const out = [];
    const y = dec.yield[m[1]];
    out.push(['E', 'covered electrode for MMA']);
    out.push([m[1], y ? 'min. yield ' + y[0] + ' MPa, tensile ' + y[1] + ' MPa, elongation ≥' + y[2] + '%' : 'strength symbol not in the TWI table']);
    out.push([m[2], 'average 47 J impact at ' + (dec.impact[m[2]] || '?')]);
    if (m[3]) { const key = Object.keys(dec.alloy).find((k) => k.toUpperCase() === m[3]); out.push([key, 'alloy: ' + dec.alloy[key]]); }
    out.push([m[4], (dec.coating[m[4]] || '?') + ' covering']);
    if (m[5]) out.push([m[5], 'weld-metal recovery ' + dec.recovery[m[5]][0] + ', ' + dec.recovery[m[5]][1]]);
    if (m[6]) out.push([m[6], dec.position[m[6]]]);
    if (m[7]) out.push([m[7], 'diffusible hydrogen ' + dec.hydrogen[m[7]]]);
    return out;
  }
  function decodeAws51(code) {
    const m = String(code || '').toUpperCase().replace(/\s+/g, '').match(/^E(60|70)(\d)(\d)(.*)$/);
    if (!m) return null;
    const a = D.DECODER.aws; const last2 = m[2] + m[3]; const out = [];
    out.push(['E', 'covered electrode for MMA']);
    out.push([m[1], a.strength[m[1]]]);
    out.push([m[2], m[2] === '1' ? 'all positions' : 'position digit — see AWS A5.1 for digits other than 1']);
    let grp = a.cellulosic.indexOf(last2) >= 0 ? 'cellulosic coating' : a.rutile.indexOf(last2) >= 0 ? 'rutile coating' : a.basic.indexOf(last2) >= 0 ? 'basic low-hydrogen coating' : 'coating type — see AWS A5.1';
    if (a.ironPowder.indexOf(last2) >= 0) grp += ' with iron powder (high recovery)';
    out.push([last2, 'last two digits together: ' + grp]);
    if (m[4]) out.push([m[4], 'optional suffix — see AWS A5.1']);
    return out;
  }
  function decodeEn14341(code) {
    const t = String(code || '').toUpperCase().replace(/\s+/g, ' ').trim().replace(/^EN ISO 14341-A:?\s*/, '');
    const m = t.match(/^G\s*(\d{2})\s*([Z0A2-6])\s*([MCI]\d{1,2})\s*(\S+)$/);
    if (!m) return null;
    const dec = D.DECODER; const y = dec.yield[m[1]];
    const gas = { I1: 'Ar 100%', I3: 'Ar + 0.5–95% He', M12: 'Ar + 0.5–5% CO₂', M13: 'Ar + 0.5–3% O₂', M14: 'Ar + 0.5–5% CO₂ + 0.5–3% O₂', M20: 'Ar + 5–15% CO₂', M21: 'Ar + 15–25% CO₂', M24: 'Ar + 5–15% CO₂ + 0.5–3% O₂', M26: 'Ar + 15–25% CO₂ + 0.5–3% O₂', C1: '100% CO₂' };
    return [
      ['G', 'wire / weld metal for gas-shielded MIG/MAG'],
      [m[1], y ? 'min. yield ' + y[0] + ' MPa, tensile ' + y[1] + ' MPa, elongation ≥' + y[2] + '%' : 'strength symbol not in the table'],
      [m[2], 'average 47 J impact at ' + (dec.impact[m[2]] || '?')],
      [m[3], 'classified with ISO 14175 ' + m[3] + (gas[m[3]] ? ' (' + gas[m[3]] + ')' : '') + ' shielding gas'],
      [m[4].replace(/SI/g, 'Si'), 'wire chemical composition symbol' + (m[4] === '3SI1' ? ' (medium Mn and Si)' : '')],
    ];
  }

  /* ---------- user machines ---------- */
  function cleanRange(r) {
    if (!Array.isArray(r) || r.length !== 2) return null;
    const a = +r[0], b = +r[1];
    if (!isFinite(a) || !isFinite(b)) return null;
    return a <= b ? [a, b] : [b, a];
  }
  function validateMachine(m) {
    if (!m || typeof m !== 'object') return null;
    const name = String(m.name || '').trim().slice(0, 60);
    if (!name) return null;
    const ok = ['mma', 'tigdc', 'tigac', 'mig'];
    const out = { id: String(m.id || ('u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))), name,
      processes: (Array.isArray(m.processes) ? m.processes : []).filter((p) => ok.indexOf(p) >= 0) };
    ['amps', 'volts', 'wfs', 'migAmps', 'wire', 'electrode'].forEach((k) => { const r = cleanRange(m[k]); if (r) out[k] = r; });
    if (m.notes) out.notesText = String(m.notes).slice(0, 500);
    if (m.notesText) out.notesText = String(m.notesText).slice(0, 500);
    return out;
  }
  function importMachines(text) {
    let j; try { j = JSON.parse(text); } catch (e) { return { ok: false, error: 'That is not valid JSON.' }; }
    const arr = Array.isArray(j) ? j : (j && Array.isArray(j.machines) ? j.machines : null);
    if (!arr) return { ok: false, error: 'Expected a list of machines.' };
    const list = arr.map(validateMachine).filter(Boolean);
    return { ok: true, machines: list, skipped: arr.length - list.length };
  }
  function exportMachines(list) { return JSON.stringify({ app: 'welding-ref', version: 1, machines: list }, null, 2); }
  function manualSearchUrl(model) {
    return 'https://www.google.com/search?q=' + encodeURIComponent(String(model || '').trim() + ' welding settings chart manual pdf');
  }

  const API = { UNITS, convert, toFraction, parseFraction, swgToMm, nearestSwg, cylinderMinutes, fmtDuration,
    throatFromLeg, legFromThroat, carbonEquivalent, preheatBand, shadeKey, shadeFor, checkRange, machineWarnings,
    lookup, pickRows, mmaSize, adjustRange, decodeEn2560, decodeAws51, decodeEn14341, validateMachine, importMachines,
    exportMachines, manualSearchUrl, fmtR, fmtN, IN_MM, FT3_L, PSI_PA };
  root.WeldLogic = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
