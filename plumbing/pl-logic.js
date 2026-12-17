/* pl-logic.js — calculations for Plumbing (global PlLogic). Pure geometry and arithmetic; data from PL_DATA. */
(function () {
  const D = window.PL_DATA;
  const num = (s) => { if (s === null || s === undefined) return NaN; const t = String(s).trim().replace(',', '.'); if (!t) return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, dp) => { if (!Number.isFinite(v)) return '—'; const d = dp === undefined ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : Math.abs(v) >= 1 ? 2 : 3) : dp; return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const rad = (deg) => deg * Math.PI / 180;
  // Offset (set) with two equal bends of angle θ: travel = O / sin θ, advance = O / tan θ, take-up = travel − advance
  function offset(deg, o) { const t = rad(deg); const travel = o / Math.sin(t), advance = o / Math.tan(t); return { travel, advance, takeUp: travel - advance, mult: 1 / Math.sin(t) }; }
  // Bend of angle θ on centreline radius R: tangent length (setback from the intersection) = R tan(θ/2); arc = R θ; gain = 2 R tan(θ/2) − R θ
  function bend(r, deg) { const t = rad(deg); const tan = r * Math.tan(t / 2), arc = r * t; return { tan, arc, gain: 2 * tan - arc }; }
  // Linear expansion: ΔL (mm) = α (mm/m·°C) × L (m) × ΔT (°C)
  const expansion = (a, l, dt) => a * l * dt;
  // Theoretical copper tube mass, kg/m = π (D − t) t ρ / 1000
  const cuMass = (d, t) => Math.PI * (d - t) * t * D.CU_DENSITY / 1000;
  // Nearest sizes to a measured outside diameter
  function matchOD(od) {
    const metric = D.COPPER.map((r) => ({ od: r.od, d: od - r.od })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d))[0];
    const imp = D.IMPERIAL.map((r) => ({ r, d: od - r[2] })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d))[0];
    const tolRow = D.OD_TOL.find((t) => metric.od > t[0] && metric.od <= t[1]) || D.OD_TOL[0];
    return { metric, imp, tol: tolRow[2] };
  }
  function matchBSP(od) { return D.BSP.map((r) => ({ r, d: od - r[2] })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d)); }
  window.PlLogic = { num, fmt, offset, bend, expansion, cuMass, matchOD, matchBSP };
})();
