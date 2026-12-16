/* vl-logic.js — calculations and selector for Valves (global VlLogic). Pure functions, no DOM. */
(function () {
  const D = window.VL_DATA;
  const num = (s) => { if (s === null || s === undefined) return NaN; const t = String(s).trim().replace(',', '.'); if (!t) return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, dp) => { if (!Number.isFinite(v)) return '—'; const d = dp === undefined ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : Math.abs(v) >= 1 ? 2 : 3) : dp; return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };

  // Spirax Sarco [SPX]: Cv(US) = Kv × 1.156099; Cv(Imperial) = Kv × 0.962658
  const kvToCvUS = (kv) => kv * D.KV_TO_CV_US;
  const cvUSToKv = (cv) => cv / D.KV_TO_CV_US;
  const kvToCvUK = (kv) => kv * D.KV_TO_CV_UK;
  // Liquids [SPXW, KVW]: Kv = Q √(SG / ΔP), Q in m³/h, ΔP in bar, SG relative to water (1.0)
  const kvFrom = (q, dp, sg) => q * Math.sqrt(sg / dp);
  const qFrom = (kv, dp, sg) => kv * Math.sqrt(dp / sg);
  const dpFrom = (q, kv, sg) => sg * Math.pow(q / kv, 2);
  const lpsToM3h = (l) => l * 3.6;

  // Selector: rank types for duty + medium. Size/pressure only add notes (general guidance, no maker limits invented).
  function select(duty, medium, dn, pn) {
    const out = [];
    for (const t of D.TYPES) {
      if (!t.duty.includes(duty)) continue;
      const s = t.suit[medium];
      const primary = t.duty[0] === duty;
      const why = [];
      if (s === 2) why.push('Suits ' + D.MEDIA.find((m) => m[0] === medium)[1].toLowerCase() + '.');
      else if (s === 1) why.push('Possible with care on ' + D.MEDIA.find((m) => m[0] === medium)[1].toLowerCase() + ': check the maker’s materials and limits.');
      else why.push('Generally avoid on ' + D.MEDIA.find((m) => m[0] === medium)[1].toLowerCase() + '.');
      if (!primary) why.push('Can do this duty, but it is not its main job.');
      out.push({ t, s, score: s * 2 + (primary ? 1 : 0), why });
    }
    out.sort((a, b) => b.score - a.score);
    const notes = [];
    if (Number.isFinite(dn)) {
      if (dn >= 300 && (duty === 'iso' || duty === 'reg')) notes.push('Large bore: quarter-turn butterfly valves are lighter and shorter than gate valves; gate valves need many turns (AVK DN300 handwheel gate: 44 turns) ⚠.');
      if (dn <= 50 && duty === 'iso') notes.push('Small bore: ball valves are the usual compact choice on clean duties.');
    }
    if (pn === 'high') notes.push('Above PN16: confirm the valve’s PN/Class and the flange rating match the line (see the Flange app). Triple-offset butterfly and trunnion ball valves are built for higher pressures.');
    if (medium === 'clean') notes.push('Potable water: anything in contact with drinking water needs to meet the Water Fittings Regulations (WRAS approval is one way to show it).');
    if (duty === 'pc') notes.push('A PRV does not protect against overpressure: pair it with a relief/safety valve where the downstream rating could be exceeded.');
    return { list: out, notes };
  }

  window.VlLogic = { num, fmt, kvToCvUS, cvUSToKv, kvToCvUK, kvFrom, qFrom, dpFrom, lpsToM3h, select };
})();
