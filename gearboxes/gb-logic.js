/* gb-logic.js — calculations for Gearboxes (global GbLogic). Pure functions, no DOM. */
(function () {
  const D = window.GB_DATA;
  const num = (s) => { if (s === null || s === undefined) return NaN; const t = String(s).trim().replace(',', '.'); if (!t) return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, dp) => { if (!Number.isFinite(v)) return '—'; const d = dp === undefined ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) : dp; return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const rad = (deg) => deg * Math.PI / 180, deg = (r) => r * 180 / Math.PI;

  // P [kW] = T [Nm] × n [rpm] / 9550  (from P = 2πnT/60, 60000/2π = 9549.3)
  const K = 60000 / (2 * Math.PI);
  const torque = (kW, rpm) => kW * K / rpm;
  const power = (Nm, rpm) => Nm * rpm / K;

  // KHK: d = z·m (spur), d = z·mn / cos β (helical); da = d + 2m; df = d − 2.5m; a = (d1 + d2) / 2
  function gearDims(m, z1, z2, betaDeg) {
    const cb = Math.cos(rad(betaDeg || 0));
    const d1 = z1 * m / cb, d2 = z2 * m / cb;
    return { d1, d2, da1: d1 + 2 * m, da2: d2 + 2 * m, df1: d1 - 2.5 * m, df2: d2 - 2.5 * m, a: (d1 + d2) / 2, h: 2.25 * m, ratio: z2 / z1, pitch: Math.PI * m };
  }
  // spur gear: da = m (z + 2)  → m = da / (z + 2)
  const moduleFromTip = (da, z) => da / (z + 2);
  // JIS B 1701-2017 module values via KHK [KHKMOD]; series I preferred, 6.5 avoided
  const MOD_I = [0.5, 0.6, 0.8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50];
  const MOD_II = [0.55, 0.7, 0.75, 0.9, 1.125, 1.375, 1.75, 2.25, 2.75, 3.5, 4.5, 5.5, 6.5, 7, 9, 11, 14, 18, 22, 28, 36, 45];
  const MODULES = MOD_I.map((v) => [v, 'I']).concat(MOD_II.map((v) => [v, 'II'])).sort((a, b) => a[0] - b[0]);
  const nearestModule = (m) => MODULES.reduce((b, x) => (Math.abs(x[0] - m) < Math.abs(b[0] - m) ? x : b), MODULES[0]);

  // Worm [OND]: tan λ = z1·m / d1 ; vg = d1·n1 / (19098·cos λ) ; ρ = atan μ ; η = tan λ / tan(λ + ρ)
  function muAt(vg) {
    if (!Number.isFinite(vg) || vg < 0) return NaN;
    const v = Math.min(vg, 30);
    let whole = Math.floor(v + 1e-9), tenth = Math.round((v - whole) * 10);
    if (tenth === 10) { whole += 1; tenth = 0; }
    if (whole >= 30) return D.MU[0][30];
    return D.MU[tenth][whole];
  }
  function worm(z1, m, d1, n1, muOverride) {
    const lam = Math.atan(z1 * m / d1);
    const vg = d1 * n1 / (19098 * Math.cos(lam));
    const mu = Number.isFinite(muOverride) ? muOverride : muAt(vg);
    const rho = Math.atan(mu);
    const eta = Math.tan(lam) / Math.tan(lam + rho);
    return { lamDeg: deg(lam), vg, mu, rhoDeg: deg(rho), eta };
  }

  function keyFor(d) { return D.KEYS.find((k) => d > k[0] && d <= k[1]) || (d === 6 ? D.KEYS[0] : null); }
  function keyTol(b) { return D.KEYTOL.find((t) => b >= t[0] && b <= t[1]) || null; }

  function sealsFor(d, D2, b, tol) {
    const t = Number.isFinite(tol) ? tol : 0.3;
    return D.SEALS.filter((s) => (!Number.isFinite(d) || Math.abs(s[0] - d) <= t) && (!Number.isFinite(D2) || Math.abs(s[1] - D2) <= t) && (!Number.isFinite(b) || Math.abs(s[2] - b) <= t));
  }

  function alignRow(rpm) {
    // pick the first Fluke row at or above the speed (stricter side for in-between speeds)
    return D.ALIGN.find((r) => rpm <= r[0]) || D.ALIGN[D.ALIGN.length - 1];
  }

  window.GbLogic = { num, fmt, torque, power, gearDims, moduleFromTip, nearestModule, MODULES, muAt, worm, keyFor, keyTol, sealsFor, alignRow };
})();
