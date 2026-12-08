/* rig-logic.js — calculations for Rigging & Lifting (global RigLogic). Pure functions, no DOM.
 * Mode factors come from RIG_DATA (sourced tables). Geometry and statics are plain calculation.
 */
(function (root) {
  const D = (typeof module === 'object' && module.exports) ? require('./rig-data.js') : root.RIG_DATA;
  const LB_KG = 0.45359237; // exact
  const rad = (d) => d * Math.PI / 180;
  const deg = (r) => r * 180 / Math.PI;
  const num = (v) => { if (v === null || v === undefined) return NaN; const s = String(v).trim().replace(',', '.'); if (s === '') return NaN; return Number(s); };

  // angle to the vertical → rating band
  function band(beta) {
    if (!isFinite(beta) || beta < 0) return null;
    if (beta <= D.textileVerticalTol.deg) return 'v';
    if (beta <= 45) return 'a';
    if (beta <= 60) return 'b';
    return 'x';
  }
  const bandText = { v: 'vertical / parallel (0–6°)', a: '0°–45° to vertical', b: 'over 45°–60° to vertical', x: 'over 60° to vertical' };

  /* opts: { type: web|round|chain|wire|fibre, hitch: straight|choke|basket|endless, legs: '1'|'2'|'34', beta: deg, ends: 'both'|'back' }
   * returns { ok, M, band, reason, notes[], src[] } */
  function modeFactor(o) {
    const T = D.modes[o.type]; if (!T) return { ok: false, reason: 'Unknown sling type.' };
    const legs = String(o.legs || '1'); const hitch = o.hitch || 'straight';
    const notes = []; let src = T.src.slice();
    const needsAngle = !(legs === '1' && (hitch === 'straight' || hitch === 'choke' || hitch === 'endless'));
    let b = needsAngle ? band(num(o.beta)) : 'v';
    if (needsAngle && !b) return { ok: false, reason: 'Enter the angle of the legs to the vertical (0–60°).' };
    if (b === 'x') return { ok: false, band: b, reason: 'Over 60° to the vertical (120° included) — no rating exists. Never exceed 60°. Use longer slings or a lifting beam.' };
    let key, M;
    if (legs === '1') {
      if (hitch === 'endless') {
        if (o.type !== 'chain' && o.type !== 'wire') return { ok: false, reason: 'The endless-in-choke factor is only tabled here for chain and wire rope. Textile endless slings are rated straight (M = 1) — use “Straight”.' };
        key = 'endless|1|v'; notes.push('Endless sling used in choke hitch, as the tables assume.');
      } else if (hitch === 'basket') {
        if (o.type === 'chain' || o.type === 'wire') {
          key = (o.ends === 'back' ? 'basketBack' : 'basketBoth') + '|1|' + b;
          notes.push(o.ends === 'back' ? 'Hooked back to its own master link: the master link takes the full load, so no increase.' : 'Both ends (master links) on the hook or a suitable shackle.');
        } else key = 'basket|1|' + b;
      } else key = hitch + '|1|v';
    } else {
      if (hitch === 'basket' || hitch === 'endless') return { ok: false, reason: 'Multi-leg slings in basket hitch are not covered here — they depend on the sling’s own marking. Ask a competent person or read the maker’s table.' };
      key = 'straight|' + legs + '|' + (b === 'v' ? 'a' : b);
    }
    M = T.f[key];
    if (M === 'no') return { ok: false, band: b, reason: 'Not permitted: in basket hitch no part of a fibre rope sling may be more than 45° to the vertical (LEEA 18.5.6).', src: ['leea_fr_modes'] };
    if (M === undefined || M === null) return { ok: false, band: b, reason: '⚠ No factor for this case in the sources used for ' + T.name + '. Read the sling’s tag or the maker’s table — do not guess.', src };
    if (legs !== '1' && hitch === 'choke') { M = +(M * D.chokeMulti.factor).toFixed(4); notes.push(D.chokeMulti.note); src = src.concat(D.chokeMulti.src); }
    if (legs === '2' && b === 'b' && (o.type === 'chain' || o.type === 'wire')) notes.push('Two separate single slings used together: LEEA does not recommend more than 45° to the vertical.');
    if (legs === '34') notes.push('Uniform load method: a 4-leg sling is rated as if only 3 legs carry the load. On a rigid load 2 legs may take most of it — if in doubt rate it as 2 legs.');
    if (needsAngle && b === 'b') notes.push('45°–60° band: tension in each leg is up to twice the vertical share. Keep angles down where you can.');
    return { ok: true, M, band: b, key, notes, src: [...new Set(src)] };
  }

  function swl(wll, M) { const w = num(wll); return (isFinite(w) && w > 0 && isFinite(M)) ? w * M : NaN; }

  // ---------- geometry (calculated) ----------
  const tensionFactor = (beta) => 1 / Math.cos(rad(beta));            // leg tension ÷ vertical share
  const legTension = (W, beta, n) => W / (n * Math.cos(rad(beta)));   // symmetric legs
  const includedToVertical = (inc) => inc / 2;
  const verticalToIncluded = (b) => b * 2;
  function angleFromGeometry(spanHalf, height) { return deg(Math.atan2(spanHalf, height)); }

  // Two-leg lift, pick points level, hook directly above CoG.
  // a, b = horizontal distances from CoG to pick points A and B; h = height of hook above the pick points (optional)
  function cog2(W, a, b, h) {
    W = num(W); a = num(a); b = num(b); h = num(h);
    if (!(W > 0) || !(a >= 0) || !(b >= 0) || a + b <= 0) return null;
    const VA = W * b / (a + b), VB = W * a / (a + b);
    const r = { VA, VB, shareA: b / (a + b), shareB: a / (a + b) };
    if (h > 0) {
      r.angA = deg(Math.atan(a / h)); r.angB = deg(Math.atan(b / h));
      r.legA = Math.hypot(a, h); r.legB = Math.hypot(b, h);
      r.TA = VA * r.legA / h; r.TB = VB * r.legB / h;
      r.H = VA * a / h; // horizontal pull, equal and opposite in each leg
    }
    return r;
  }
  // centre of gravity from parts [{w, x}] measured from a datum
  function cogFind(parts) {
    let sw = 0, swx = 0; for (const p of parts) { const w = num(p.w), x = num(p.x); if (!(w > 0) || !isFinite(x)) continue; sw += w; swx += w * x; }
    return sw > 0 ? { W: sw, X: swx / sw } : null;
  }

  // ---------- weights ----------
  const MM3_M3 = 1e-9;
  function volume(shape, d) { // all dims in mm → m³
    const g = (k) => num(d[k]);
    switch (shape) {
      case 'plate': case 'rect': case 'block': { const v = g('L') * g('W') * g('T'); return v > 0 ? v * MM3_M3 : NaN; }
      case 'round': { const D_ = g('D'), L_ = g('L'); return D_ > 0 && L_ > 0 ? Math.PI / 4 * D_ * D_ * L_ * MM3_M3 : NaN; }
      case 'tube': { const od = g('OD'), t = g('t'), L_ = g('L'); if (!(od > 0) || !(t > 0) || !(L_ > 0) || 2 * t > od) return NaN; const id = od - 2 * t; return Math.PI / 4 * (od * od - id * id) * L_ * MM3_M3; }
      default: return NaN;
    }
  }
  function boreWater(boreMm, lenMm) { const b = num(boreMm), L_ = num(lenMm); return b > 0 && L_ > 0 ? Math.PI / 4 * b * b * L_ * MM3_M3 * 1000 : NaN; } // kg, water 1000 kg/m³ (LEEA)
  function density(id) { const m = D.densities.find((x) => x.id === id); return m ? m.rho : NaN; }
  function diPipe(dn) { return D.diPipe.find((r) => r[0] === Number(dn)) || null; }
  const kgToT = (kg) => kg / 1000, kgToLb = (kg) => kg / LB_KG;

  // ---------- accessories ----------
  function eyeboltPair(typeIdx, inc, swlOne) {
    const row = D.eyebolts.pairFactors.rows[typeIdx]; const a = num(inc), s = num(swlOne);
    if (!row) return null; if (!isFinite(a) || a < 0) return { ok: false, reason: 'Enter the included angle between the sling legs.' };
    if (a > 90) return { ok: false, reason: 'Over 90° included angle — no factor in BS 4278. Use a lifting beam.' };
    const i = a <= 30 ? 0 : a <= 60 ? 1 : 2; const f = row[i + 1];
    if (f === null) return { ok: false, reason: 'Dynamo eyebolts are for axial lifting only. In pairs, use a lifting beam so each eyebolt is loaded axially.' };
    // BS 4278 Tables 7–9: max load W for the PAIR = factor × (2 × axial SWL of one eyebolt), e.g. 4 t collar pair at 30–60° → 0.4 × 8 = 3.2 t
    return { ok: true, factor: f, band: D.eyebolts.pairFactors.bands[i], pairSwl: isFinite(s) && s > 0 ? 2 * s : NaN, max: isFinite(s) && s > 0 ? f * 2 * s : NaN };
  }
  function shackleSide(maker, ang) {
    const a = num(ang); if (!isFinite(a) || a < 0 || a > 90) return null;
    if (maker === 'crosby') { const lim = [10, 20, 30, 45, 55, 70, 90]; const i = lim.findIndex((x) => a <= x); const row = D.shackles.sideCrosby.rows[i]; return { pct: row[1], band: row[0] }; }
    const rows = D.shackles.sideGP.rows; const r = rows.find((x) => a <= x[0]); // value at or above the angle (no interpolation, conservative)
    return { pct: r[1], band: (a === r[0] ? r[0] + '°' : 'up to ' + r[0] + '° (tabled value at or above your angle)') };
  }
  const brokenWire = (d) => { const x = num(d); return x > 0 ? { six: 6 * x, thirty: 30 * x } : null; };

  function fmt(x, dp) { if (!isFinite(x)) return '—'; const p = dp == null ? (Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2) : dp; return x.toFixed(p).replace(/\.0+$|(\.\d*?)0+$/, '$1'); }
  function fmtMass(kg) { if (!isFinite(kg)) return '—'; return kg >= 1000 ? fmt(kg / 1000, 2) + ' t' : fmt(kg, kg >= 100 ? 0 : 1) + ' kg'; }

  const L = { LB_KG, num, band, bandText, modeFactor, swl, tensionFactor, legTension, includedToVertical, verticalToIncluded, angleFromGeometry,
    cog2, cogFind, volume, boreWater, density, diPipe, kgToT, kgToLb, eyeboltPair, shackleSide, brokenWire, fmt, fmtMass };
  if (typeof module === 'object' && module.exports) module.exports = L; else root.RigLogic = L;
})(typeof self !== 'undefined' ? self : this);
