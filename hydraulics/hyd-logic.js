/* hyd-logic.js — calculations and the fitting identifier (global HydLogic). No DOM here. */
(function () {
  const D = window.HYD_DATA;
  const num = (s) => { if (s === null || s === undefined) return NaN; const t = String(s).trim().replace(',', '.'); if (t === '') return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (x, dp) => {
    if (!Number.isFinite(x)) return '—';
    const a = Math.abs(x);
    const d = dp !== undefined ? dp : (a >= 1000 ? 0 : a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 ? 2 : 3);
    return x.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: d });
  };
  // pressure: to/from bar
  const toBar = (v, u) => (u === 'psi' ? v / D.PSI_PER_BAR : u === 'MPa' ? v * 10 : v);
  const fromBar = (b, u) => (u === 'psi' ? b * D.PSI_PER_BAR : u === 'MPa' ? b / 10 : b);
  const area = (dmm) => Math.PI * dmm * dmm / 4; // mm²

  // ---------- hydraulics ----------
  function cylForce(bore, rod, pBar) { // N = bar × mm² × 0.1
    const A1 = area(bore), A2 = area(bore) - area(rod);
    return { A1, A2, push: pBar * A1 * 0.1, pull: pBar * A2 * 0.1 };
  }
  function cylSpeed(bore, rod, q, stroke) { // q L/min -> m/s : (q/60000) / (A m²)
    const A1 = area(bore) / 1e6, A2 = (area(bore) - area(rod)) / 1e6;
    const vOut = q / 60000 / A1, vIn = q / 60000 / A2;
    return { vOut, vIn, tOut: stroke ? (stroke / 1000) / vOut : NaN, tIn: stroke ? (stroke / 1000) / vIn : NaN, ratio: A1 / A2 };
  }
  const pumpFlow = (cc, rpm, effPct) => cc * rpm / 1000 * (effPct / 100); // L/min
  const hydPower = (pBar, q) => pBar * q / 600; // kW
  const boreFor = (q, v) => 4.61 * Math.sqrt(q / v); // mm, Parker 4300 formula
  const velIn = (q, idmm) => (q / 60000) / (area(idmm) / 1e6); // m/s
  function motor(cc, dpBar, q, effV, effHM) {
    const torque = cc * dpBar / (20 * Math.PI) * (effHM / 100); // N·m
    const rpm = q * 1000 / cc * (effV / 100);
    return { torque, rpm, kW: torque * rpm * 2 * Math.PI / 60000 };
  }
  // accumulator: pressures gauge in bar -> absolute; n = 1 (isothermal) or 1.4 (adiabatic)
  function accum(p0g, p1g, p2g, dV, n) {
    const a = D.ATM, p0 = p0g + a, p1 = p1g + a, p2 = p2g + a;
    const k = 1 / n;
    const V0 = dV / (Math.pow(p0 / p1, k) - Math.pow(p0 / p2, k));
    return { V0, V1: V0 * Math.pow(p0 / p1, k), V2: V0 * Math.pow(p0 / p2, k) };
  }

  // ---------- pneumatics ----------
  // SMC: q = (A1·L [+ A2·L]) × (P + 0.1)/0.1 with P in MPa; litres ANR per cycle
  function airCyl(bore, rod, stroke, pBar, cpm, double, nCyl) {
    const A1 = area(bore), A2 = area(bore) - area(rod), P = pBar / 10;
    const swept = (A1 * stroke + (double ? A2 * stroke : 0)) / 1e6; // litres
    const perCycle = swept * (P + 0.1) / 0.1;
    return { perCycle, lpm: perCycle * cpm * nCyl };
  }
  // Atlas Copco receiver: V = 0.25 qc p1 T0 / (fmax (pU − pL) T1)
  const receiver = (qc, p1, T0c, T1c, fmaxPerS, dp) => 0.25 * qc * p1 * (T0c + 273) / (fmaxPerS * dp * (T1c + 273));
  // Atlas Copco pressure drop: Δp = 450 qc^1.85 l / (d^5 p)
  const pDrop = (qc, l, d, pAbs) => 450 * Math.pow(qc, 1.85) * l / (Math.pow(d, 5) * pAbs);
  const dFor = (qc, l, dp, pAbs) => Math.pow(450 * Math.pow(qc, 1.85) * l / (dp * pAbs), 0.2);
  // Leak at 7 bar(e): log–log interpolation of the Atlas Copco table, then scaled by absolute pressure ⚠
  function leak(dmm, pBarG) {
    const T = D.LEAK7;
    let ls;
    const lg = Math.log;
    if (dmm <= T[0][0]) ls = T[0][1] * Math.pow(dmm / T[0][0], 2);
    else if (dmm >= T[T.length - 1][0]) ls = T[T.length - 1][1] * Math.pow(dmm / T[T.length - 1][0], 2);
    else for (let i = 0; i < T.length - 1; i++) if (dmm >= T[i][0] && dmm <= T[i + 1][0]) {
      const t = (lg(dmm) - lg(T[i][0])) / (lg(T[i + 1][0]) - lg(T[i][0]));
      ls = Math.exp(lg(T[i][1]) + t * (lg(T[i + 1][1]) - lg(T[i][1])));
    }
    const scale = (pBarG + D.ATM) / (7 + D.ATM);
    const kwPerLs = T.reduce((s, r) => s + r[2] / r[1], 0) / T.length; // mean of table
    const lsP = ls * scale;
    return { ls7: ls, ls: lsP, kW: lsP * kwPerLs, kwPerLs, extrap: dmm < T[0][0] || dmm > T[T.length - 1][0] };
  }

  // ---------- fittings ----------
  // input: { form: 'any'|'parallel'|'tapered', od: mm, gender: 'male'|'female', pitch: number, punit: 'mm'|'tpi'|'none', seal }
  function identify(inp) {
    const out = [];
    const pmm = inp.punit === 'tpi' ? 25.4 / inp.pitch : inp.punit === 'mm' ? inp.pitch : NaN;
    D.FITS.forEach((F) => {
      if (inp.form !== 'any' && F.form !== inp.form) return;
      if (inp.seal !== 'any' && F.seals.indexOf(inp.seal) < 0) return;
      F.rows.forEach((r) => {
        const ref = inp.gender === 'female' ? r.f : r.m;
        if (ref == null || !Number.isFinite(inp.od)) return;
        const dd = Math.abs(inp.od - ref);
        const tol = F.form === 'tapered' ? 0.9 : 0.6; // looser on tapers
        if (dd > tol * 2.5) return;
        let pr = NaN, pScore = 0.6;
        if (Number.isFinite(pmm)) { pr = Math.abs(pmm - r.pitch) / r.pitch; if (pr > 0.06) return; pScore = pr <= 0.015 ? 1 : pr <= 0.035 ? 0.75 : 0.45; }
        const dScore = Math.exp(-Math.pow(dd / tol, 2));
        const score = dScore * pScore;
        const grade = (dd <= tol && (pr <= 0.015 || !Number.isFinite(pr))) ? (Number.isFinite(pr) ? 'Strong' : 'Possible') : 'Weak';
        out.push({ F, r, ref, dd, pr, score, grade });
      });
    });
    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 8);
  }
  // pairs of sizes across families whose male OD is within 0.8 mm and pitch within 6 %
  function confusions() {
    const all = [];
    D.FITS.forEach((F) => F.rows.forEach((r) => all.push({ F, r })));
    const res = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      if (a.F.id === b.F.id) continue;
      const same = (x, y) => (x === 'bspp' && y === 'bspt') || (x === 'bspt' && y === 'bspp') || (x === 'm24L' && y === 'm24S') || (x === 'm24S' && y === 'm24L') || ((x === 'jic' || x === 'orb') && (y === 'jic' || y === 'orb'));
      if (same(a.F.id, b.F.id)) continue;
      if (a.F.id === 'mport' || b.F.id === 'mport') { if (a.F.pitchMM && b.F.pitchMM) continue; }
      const dd = Math.abs(a.r.m - b.r.m), pr = Math.abs(a.r.pitch - b.r.pitch) / Math.min(a.r.pitch, b.r.pitch);
      if (dd < 0.15 && pr < 0.005) continue; // same thread, different seal — not a thread confusion
      if (dd <= 0.8 && pr <= 0.06) res.push({ a, b, dd, pr });
    }
    res.sort((x, y) => x.dd - y.dd);
    return res;
  }
  window.HydLogic = { num, fmt, toBar, fromBar, area, cylForce, cylSpeed, pumpFlow, hydPower, boreFor, velIn, motor, accum, airCyl, receiver, pDrop, dFor, leak, identify, confusions };
})();
