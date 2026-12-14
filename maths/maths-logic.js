/* maths-logic.js — Field Maths calculations (global MathsLogic). Pure functions, no DOM.
 * Angles in degrees unless a name ends in Rad. Lengths are unitless: the caller keeps one unit.
 */
(function (root) {
  const PI = Math.PI, R = PI / 180;
  const sin = (d) => Math.sin(d * R), cos = (d) => Math.cos(d * R), tan = (d) => Math.tan(d * R);
  const asin = (x) => Math.asin(Math.max(-1, Math.min(1, x))) / R, acos = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / R, atan = (x) => Math.atan(x) / R;
  const EPS = 1e-9;

  // Parse a user entry: accepts "12.5", "12,5", blanks -> null, junk -> NaN
  function num(v) {
    if (v === null || v === undefined) return null;
    const s = String(v).trim().replace(',', '.');
    if (s === '') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }
  // Format with sensible significant figures, trimming zeros; thin-space thousands.
  function fmt(x, sig) {
    if (x === null || x === undefined || !Number.isFinite(x)) return '—';
    if (Math.abs(x) < 1e-12) return '0';
    const ax = Math.abs(x);
    const dp = ax >= 1000 ? 2 : ax >= 100 ? 2 : ax >= 1 ? 3 : ax >= 0.01 ? 4 : 6;
    let s = x.toFixed(dp);
    if (Number(s) === 0) s = x.toPrecision(3);
    s = s.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    if (s.includes('e')) s = Number(s).toFixed(8).replace(/0+$/, '').replace(/\.$/, '');
    const [i, f] = s.split('.');
    const neg = i.startsWith('-');
    const ip = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
    return (neg ? '−' : '') + ip + (f ? '.' + f : '');
  }
  const f2 = (x) => fmt(x, 4); // angles etc.

  // ======================= TRIANGLES =======================
  // sides a,b,c opposite angles A,B,C. Returns { ok, solutions:[{a,b,c,A,B,C,area,perim,steps}], errors, warnings, method }
  const SIDE = ['a', 'b', 'c'], ANG = ['A', 'B', 'C'];
  function finish(t, steps) {
    t.area = 0.5 * t.b * t.c * sin(t.A);
    t.perim = t.a + t.b + t.c;
    t.steps = steps;
    return t;
  }
  function fromSSS(a, b, c, steps) {
    const A = acos((b * b + c * c - a * a) / (2 * b * c));
    const B = acos((a * a + c * c - b * b) / (2 * a * c));
    steps.push({ f: 'Cosine rule: cos A = (b² + c² − a²) / 2bc', w: 'cos A = (' + fmt(b) + '² + ' + fmt(c) + '² − ' + fmt(a) + '²) / (2 × ' + fmt(b) + ' × ' + fmt(c) + ') → A = ' + fmt(A, 4) + '°' });
    steps.push({ f: 'Cosine rule: cos B = (a² + c² − b²) / 2ac', w: 'B = ' + fmt(B, 4) + '°' });
    const C = 180 - A - B;
    steps.push({ f: 'Angle sum: C = 180° − A − B', w: 'C = 180° − ' + fmt(A, 4) + '° − ' + fmt(B, 4) + '° = ' + fmt(C, 4) + '°' });
    return finish({ a, b, c, A, B, C }, steps);
  }
  // rotate names so index 0 is the chosen one
  function solveTriangle(inp, rightMode) {
    const v = {}; const errs = [], warns = [];
    for (const k of SIDE.concat(ANG)) { const n = num(inp[k]); if (Number.isNaN(n)) errs.push(k + ' is not a number.'); else v[k] = n; }
    if (errs.length) return { ok: false, errors: errs };
    if (rightMode) {
      if (v.C !== null && Math.abs(v.C - 90) > 1e-6) return { ok: false, errors: ['Right-angled mode takes the right angle at C, so angle C must be 90° or left blank.'] };
      v.C = 90;
    }
    for (const k of SIDE) if (v[k] !== null && v[k] <= 0) errs.push('Side ' + k + ' must be more than 0.');
    for (const k of ANG) if (v[k] !== null && (v[k] <= 0 || v[k] >= 180)) errs.push('Angle ' + k + ' must be between 0° and 180°.');
    if (errs.length) return { ok: false, errors: errs };
    const userCount = SIDE.concat(ANG).filter((k) => v[k] !== null).length - (rightMode && num(inp.C) === null ? 1 : 0);
    const nS = SIDE.filter((k) => v[k] !== null).length;
    const need = rightMode ? 2 : 3;
    if (userCount < need) return { ok: false, errors: ['Enter ' + need + ' values' + (rightMode ? ' besides the right angle' : '') + ' (' + (need - userCount) + ' more needed).'] };
    if (nS === 0) return { ok: false, errors: ['At least one side is needed; three angles fix the shape but not the size.'] };
    const known = ANG.filter((k) => v[k] !== null);
    if (known.length >= 2) {
      const sum = known.reduce((s, k) => s + v[k], 0);
      if (known.length === 2 && sum >= 180 - 1e-9) return { ok: false, errors: ['Angles ' + known.join(' and ') + ' add up to ' + fmt(sum, 5) + '°, which is 180° or more, so no triangle.'] };
      if (known.length === 3 && Math.abs(sum - 180) > 0.01) return { ok: false, errors: ['Angles A, B and C add up to ' + fmt(sum, 5) + '°, not 180°, so no triangle.'] };
    }
    // fill third angle if two known
    const k = Object.assign({}, v);
    const steps0 = [];
    if (rightMode && num(inp.C) === null) steps0.push({ f: 'Right-angled at C', w: 'C = 90°' });
    let angKnown = ANG.filter((x) => k[x] !== null);
    if (angKnown.length === 2) {
      const miss = ANG.find((x) => k[x] === null);
      k[miss] = 180 - k[angKnown[0]] - k[angKnown[1]];
      steps0.push({ f: 'Angle sum: ' + miss + ' = 180° − ' + angKnown.join(' − '), w: miss + ' = ' + fmt(k[miss], 4) + '°' });
      angKnown = ANG.slice();
    }
    const sols = []; let method = '';
    const sKnown = SIDE.filter((x) => k[x] !== null);
    if (angKnown.length === 3) {
      // one or more sides + all angles: sine rule
      method = rightMode ? 'SOH-CAH-TOA / sine rule' : 'Sine rule';
      const s0 = sKnown[0], i0 = SIDE.indexOf(s0);
      const ratio = k[s0] / sin(k[ANG[i0]]);
      const t = {};
      for (let i = 0; i < 3; i++) { t[SIDE[i]] = ratio * sin(k[ANG[i]]); t[ANG[i]] = k[ANG[i]]; }
      const st = steps0.slice();
      for (let i = 0; i < 3; i++) if (i !== i0) st.push({ f: 'Sine rule: ' + SIDE[i] + ' = ' + s0 + ' × sin ' + ANG[i] + ' / sin ' + ANG[i0], w: SIDE[i] + ' = ' + fmt(k[s0]) + ' × sin ' + fmt(k[ANG[i]], 4) + '° / sin ' + fmt(k[ANG[i0]], 4) + '° = ' + fmt(t[SIDE[i]]) });
      sols.push(finish(t, st));
    } else if (sKnown.length === 3) {
      method = 'Cosine rule';
      const a = k.a, b = k.b, c = k.c;
      if (a + b <= c + EPS || a + c <= b + EPS || b + c <= a + EPS) return { ok: false, errors: ['Triangle inequality: each side must be shorter than the other two added together, so these sides make no triangle.'] };
      sols.push(fromSSS(a, b, c, steps0.slice()));
    } else if (sKnown.length === 2 && angKnown.length === 1) {
      const missSide = SIDE.find((x) => k[x] === null); // side between? the included angle is opposite the missing side
      const ang = angKnown[0], ai = ANG.indexOf(ang);
      const i1 = SIDE.indexOf(sKnown[0]), i2 = SIDE.indexOf(sKnown[1]);
      if (SIDE.indexOf(missSide) === ai) {
        // SAS: included angle
        method = 'Cosine rule';
        const p = sKnown[0], q = sKnown[1];
        const r = Math.sqrt(k[p] * k[p] + k[q] * k[q] - 2 * k[p] * k[q] * cos(k[ang]));
        const st = steps0.slice();
        if (Math.abs(k[ang] - 90) < 1e-9) { method = 'Pythagoras'; st.push({ f: 'Pythagoras: ' + missSide + '² = ' + p + '² + ' + q + '²', w: missSide + ' = √(' + fmt(k[p]) + '² + ' + fmt(k[q]) + '²) = ' + fmt(r) }); }
        else st.push({ f: 'Cosine rule: ' + missSide + '² = ' + p + '² + ' + q + '² − 2·' + p + '·' + q + '·cos ' + ang, w: missSide + ' = √(' + fmt(k[p]) + '² + ' + fmt(k[q]) + '² − 2 × ' + fmt(k[p]) + ' × ' + fmt(k[q]) + ' × cos ' + fmt(k[ang], 4) + '°) = ' + fmt(r) });
        const t = { a: k.a, b: k.b, c: k.c }; t[missSide] = r;
        sols.push(fromSSS(t.a, t.b, t.c, st));
      } else {
        // SSA ambiguous case
        method = 'Sine rule (SSA)';
        const oi = SIDE.indexOf(sKnown.find((s) => SIDE.indexOf(s) === ai)); // known side opposite known angle
        if (oi < 0) return { ok: false, errors: ['Could not classify the inputs.'] };
        const oppS = SIDE[oi], adjS = sKnown.find((s) => s !== oppS), adjA = ANG[SIDE.indexOf(adjS)];
        const thirdS = missSide, thirdA = ANG[SIDE.indexOf(thirdS)];
        const so = k[oppS], sa = k[adjS], Ao = k[ang];
        const sinAdj = sa * sin(Ao) / so;
        const st = steps0.slice();
        st.push({ f: 'Sine rule: sin ' + adjA + ' = ' + adjS + ' × sin ' + ang + ' / ' + oppS, w: 'sin ' + adjA + ' = ' + fmt(sa) + ' × sin ' + fmt(Ao, 4) + '° / ' + fmt(so) + ' = ' + fmt(sinAdj, 5) });
        if (sinAdj > 1 + 1e-12) return { ok: false, errors: ['sin ' + adjA + ' would be ' + fmt(sinAdj, 5) + ', more than 1, so no triangle fits these values.'] };
        const B1 = asin(sinAdj), B2 = 180 - B1;
        const cands = [B1];
        if (Math.abs(B2 - B1) > 1e-7 && Ao + B2 < 180 - 1e-9) cands.push(B2);
        for (const Bx of cands) {
          if (Ao + Bx >= 180 - 1e-9) continue;
          const Cx = 180 - Ao - Bx;
          const t = {}; t[oppS] = so; t[adjS] = sa; t[ang] = Ao; t[adjA] = Bx; t[thirdA] = Cx;
          t[thirdS] = so * sin(Cx) / sin(Ao);
          const s2 = st.slice();
          if (cands.length > 1) s2.push({ f: 'Ambiguous case: ' + adjA + ' can be ' + fmt(B1, 4) + '° or 180° − ' + fmt(B1, 4) + '° = ' + fmt(B2, 4) + '°', w: 'Taking ' + adjA + ' = ' + fmt(Bx, 4) + '°' });
          else s2.push({ f: adjA + ' = arcsin(...)', w: adjA + ' = ' + fmt(Bx, 4) + '°' });
          s2.push({ f: 'Angle sum: ' + thirdA + ' = 180° − ' + ang + ' − ' + adjA, w: thirdA + ' = ' + fmt(Cx, 4) + '°' });
          s2.push({ f: 'Sine rule: ' + thirdS + ' = ' + oppS + ' × sin ' + thirdA + ' / sin ' + ang, w: thirdS + ' = ' + fmt(t[thirdS]) });
          sols.push(finish(t, s2));
        }
        if (!sols.length) return { ok: false, errors: ['No triangle fits these values.'] };
        if (sols.length === 2) warns.push('Ambiguous case (SSA): two different triangles fit these values. Both are shown.');
      }
    } else if (sKnown.length === 1 && angKnown.length === 1) {
      return { ok: false, errors: ['Not enough information: one side and one angle do not fix a triangle unless it is right-angled (use right-angled mode).'] };
    } else if (sKnown.length === 2 && angKnown.length === 0) {
      if (rightMode) {
        method = 'Pythagoras';
        const t = { A: null, B: null, C: 90, a: k.a, b: k.b, c: k.c };
        const st = steps0.slice();
        if (t.c === null) { t.c = Math.sqrt(t.a * t.a + t.b * t.b); st.push({ f: 'Pythagoras: c² = a² + b²', w: 'c = √(' + fmt(t.a) + '² + ' + fmt(t.b) + '²) = ' + fmt(t.c) }); }
        else { const leg = t.a === null ? 'a' : 'b', oth = t.a === null ? 'b' : 'a'; if (t.c <= t[oth]) return { ok: false, errors: ['The hypotenuse c must be longer than leg ' + oth + '.'] }; t[leg] = Math.sqrt(t.c * t.c - t[oth] * t[oth]); st.push({ f: 'Pythagoras: ' + leg + '² = c² − ' + oth + '²', w: leg + ' = √(' + fmt(t.c) + '² − ' + fmt(t[oth]) + '²) = ' + fmt(t[leg]) }); }
        t.A = atan(t.a / t.b); t.B = 90 - t.A;
        st.push({ f: 'SOH-CAH-TOA: tan A = a / b', w: 'A = arctan(' + fmt(t.a) + ' / ' + fmt(t.b) + ') = ' + fmt(t.A, 4) + '°' });
        st.push({ f: 'Angle sum: B = 90° − A', w: 'B = ' + fmt(t.B, 4) + '°' });
        sols.push(finish(t, st));
      } else return { ok: false, errors: ['Not enough information.'] };
    } else {
      return { ok: false, errors: ['Not enough information.'] };
    }
    // check against any extra values the user entered
    for (const s of sols) {
      for (const key of SIDE.concat(ANG)) {
        if (v[key] === null) continue;
        const tol = SIDE.includes(key) ? Math.abs(v[key]) * 1e-4 + 1e-9 : 0.02;
        if (Math.abs(s[key] - v[key]) > tol) { s.conflict = true; warns.push('The values entered do not agree: ' + key + ' was entered as ' + fmt(v[key]) + (ANG.includes(key) ? '°' : '') + ' but the other values give ' + fmt(s[key]) + (ANG.includes(key) ? '°' : '') + '.'); }
      }
      s.steps.push({ f: 'Area = ½ × b × c × sin A', w: 'Area = ' + fmt(s.area) });
      s.steps.push({ f: 'Perimeter = a + b + c', w: 'Perimeter = ' + fmt(s.perim) });
    }
    if (sols.some((s) => s.conflict)) return { ok: false, errors: [...new Set(warns)], solutions: sols };
    for (const s of sols) { s.pts = trianglePoints(s); }
    return { ok: true, solutions: sols, warnings: [...new Set(warns)], method };
  }
  // vertices: B left, C right on the base (side a), A on top. Returns {A:[x,y],B,C} with y up.
  function trianglePoints(t) {
    const x = (t.c * t.c + t.a * t.a - t.b * t.b) / (2 * t.a);
    const y = Math.sqrt(Math.max(0, t.c * t.c - x * x));
    return { B: [0, 0], C: [t.a, 0], A: [x, y] };
  }

  // ======================= CIRCLES =======================
  function circleFrom(key, val) {
    let r;
    if (key === 'r') r = val; else if (key === 'd') r = val / 2; else if (key === 'c') r = val / (2 * PI); else if (key === 'A') r = Math.sqrt(val / PI);
    return { r, d: 2 * r, c: 2 * PI * r, A: PI * r * r };
  }
  // sector/segment from r and central angle (deg) and/or chord, and/or sagitta
  function circleParts(r, o) {
    const out = { steps: [], errors: [] };
    let theta = o.theta, chord = o.chord, h = o.h;
    if ((r === null || r === undefined) && chord > 0 && h > 0) {
      r = chord * chord / (8 * h) + h / 2;
      out.steps.push({ f: 'r = c² / (8h) + h / 2', w: 'r = ' + fmt(chord) + '² / (8 × ' + fmt(h) + ') + ' + fmt(h) + ' / 2 = ' + fmt(r) });
      out.fromChordH = true;
    }
    if (!(r > 0)) { out.errors.push('Enter a radius (or chord and sagitta).'); return out; }
    out.r = r;
    if (h > 0 && !(chord > 0) && !(theta > 0)) {
      if (h > 2 * r) { out.errors.push('Sagitta cannot be more than the diameter.'); return out; }
      theta = 2 * acos((r - h) / r); chord = 2 * Math.sqrt(Math.max(0, 2 * r * h - h * h));
      out.steps.push({ f: 'cos(θ/2) = (r − h) / r', w: 'θ = ' + fmt(theta, 4) + '°' });
    }
    if (chord > 0) {
      if (chord > 2 * r + 1e-9) { out.errors.push('Chord cannot be longer than the diameter (' + fmt(2 * r) + ').'); return out; }
      const t2 = 2 * asin(chord / (2 * r));
      if (theta > 0 && Math.abs(theta - t2) > 0.02 && Math.abs(theta - (360 - t2)) > 0.02) out.errors.push('The chord and angle do not agree for this radius (chord ' + fmt(chord) + ' gives θ = ' + fmt(t2, 4) + '°).');
      if (!(theta > 0)) {
        theta = h > 0 && h > r ? 360 - t2 : t2;
        out.steps.push({ f: 'Chord: c = 2r·sin(θ/2), so θ = 2·arcsin(c / 2r)' + (h > r ? ' (sagitta over r, so the major segment: θ = 360° − that)' : ''), w: 'θ = ' + fmt(theta, 4) + '°' });
      }
    }
    if (!(theta > 0)) { out.errors.push('Enter a central angle, a chord, or a sagitta.'); return out; }
    if (theta >= 360) { out.errors.push('Central angle must be less than 360°.'); return out; }
    const minor = theta <= 180;
    const c = 2 * r * sin(theta / 2);
    const arc = r * theta * R;
    const sag = r * (1 - cos(theta / 2));
    const sector = 0.5 * r * r * theta * R;
    const segment = 0.5 * r * r * (theta * R - Math.sin(theta * R));
    Object.assign(out, { theta, chord: c, arc, h: sag, sector, segment, minor });
    out.steps.push({ f: 'Chord c = 2r·sin(θ/2)', w: 'c = 2 × ' + fmt(r) + ' × sin ' + fmt(theta / 2, 4) + '° = ' + fmt(c) });
    out.steps.push({ f: 'Arc L = r·θ (θ in radians) = π·r·θ / 180', w: 'L = ' + fmt(arc) });
    out.steps.push({ f: 'Sagitta h = r·(1 − cos(θ/2))', w: 'h = ' + fmt(sag) });
    out.steps.push({ f: 'Sector area = ½·r²·θ (rad) = π·r²·θ / 360', w: 'Sector = ' + fmt(sector) });
    out.steps.push({ f: 'Segment area = ½·r²·(θ − sin θ) (θ in rad)', w: 'Segment = ' + fmt(segment) });
    return out;
  }

  // ======================= DENSITY / MASS / VOLUME =======================
  // dims in mm. volume mm³. hex: across flats.
  const SHAPES = {
    plate: { name: 'Plate / block', dims: [['L', 'Length'], ['W', 'Width'], ['T', 'Thickness']], vol: (d) => d.L * d.W * d.T, solveLen: 'T' },
    round: { name: 'Round bar', dims: [['D', 'Diameter'], ['L', 'Length']], vol: (d) => PI * d.D * d.D / 4 * d.L, solveLen: 'L' },
    tube: { name: 'Tube / pipe', dims: [['D', 'Outside diameter'], ['t', 'Wall thickness'], ['L', 'Length']], vol: (d) => PI / 4 * (d.D * d.D - (d.D - 2 * d.t) * (d.D - 2 * d.t)) * d.L, solveLen: 'L' },
    hex: { name: 'Hex bar', dims: [['F', 'Across flats'], ['L', 'Length']], vol: (d) => Math.sqrt(3) / 2 * d.F * d.F * d.L, solveLen: 'L' },
    sphere: { name: 'Sphere', dims: [['D', 'Diameter']], vol: (d) => PI * d.D ** 3 / 6, solveLen: 'D' },
    recttank: { name: 'Rectangular tank (internal)', dims: [['L', 'Length'], ['W', 'Width'], ['H', 'Height']], vol: (d) => d.L * d.W * d.H, solveLen: 'H' },
    cyltank: { name: 'Cylindrical tank (internal)', dims: [['D', 'Diameter'], ['H', 'Height']], vol: (d) => PI * d.D * d.D / 4 * d.H, solveLen: 'H' },
  };
  function shapeCheck(shape, d) {
    const s = SHAPES[shape]; const e = [];
    for (const [k, lab] of s.dims) if (d[k] !== undefined && d[k] !== null && !(d[k] > 0)) e.push(lab + ' must be more than 0.');
    if (shape === 'tube' && d.D > 0 && d.t > 0 && 2 * d.t >= d.D) e.push('Wall thickness must be less than half the outside diameter.');
    return e;
  }
  // mass kg from dims mm and rho kg/m³
  function massFromDims(shape, d, rho) {
    const vmm3 = SHAPES[shape].vol(d);
    const m3 = vmm3 / 1e9;
    return { volMm3: vmm3, m3, litres: m3 * 1000, kg: m3 * rho };
  }
  // reverse: mass kg -> the missing dimension (mm). others given.
  function dimFromMass(shape, d, rho, massKg, key) {
    const volMm3 = massKg / rho * 1e9;
    const s = SHAPES[shape];
    // compute by dividing volume by the product of the other factors
    const unit = Object.assign({}, d); unit[key] = 1;
    // handle powers: sphere D^3, round D^2 etc. Use numeric exponent detection.
    const base = s.vol(unit); // volume when key = 1 (with powers)
    if (!(base > 0)) return NaN;
    const ratio = volMm3 / base;
    const test2 = Object.assign({}, d); test2[key] = 2;
    const p = Math.log(s.vol(test2) / base) / Math.log(2);
    return Math.pow(ratio, 1 / p);
  }

  // ======================= PCD =======================
  function pcd(D, n, start) {
    const R0 = D / 2, holes = [];
    for (let i = 0; i < n; i++) {
      const ang = start + i * 360 / n;
      holes.push({ i: i + 1, ang: ((ang % 360) + 360) % 360, x: R0 * cos(ang), y: R0 * sin(ang) });
    }
    return { holes, chord: D * sin(180 / n), spacing: PI * D / n };
  }

  // ======================= PIPE & TANKS =======================
  const litresPerM = (bore) => PI * bore * bore / 4 / 1000; // bore mm
  const cylLitres = (d, h) => PI * d * d / 4 * h / 1e6; // mm
  function horizTank(D, L, h) {
    const r = D / 2;
    if (h <= 0) return { litres: 0, frac: 0, area: 0 };
    if (h >= D) { const a = PI * r * r; return { litres: a * L / 1e6, frac: 1, area: a, full: true }; }
    const area = r * r * Math.acos((r - h) / r) - (r - h) * Math.sqrt(2 * r * h - h * h);
    return { litres: area * L / 1e6, frac: area / (PI * r * r), area, theta: 2 * acos((r - h) / r) };
  }
  const vertTank = (D, h) => cylLitres(D, h);
  const rectTank = (L, W, h) => L * W * h / 1e6;

  // ======================= OFFSETS & MITRES =======================
  function offset(O, Rn) {
    const travel = Math.sqrt(O * O + Rn * Rn);
    return { travel, angle: atan(O / Rn), angleFromOffset: 90 - atan(O / Rn), mult45: Math.SQRT2 };
  }
  function lobster(theta, n) {
    const joints = n - 1;
    const deflect = theta / joints;
    return { joints, deflect, cut: deflect / 2, pieces: n, midLen: null };
  }
  const mitre = (turn) => turn / 2;
  const brace = (rise, run) => ({ len: Math.sqrt(rise * rise + run * run), angle: atan(rise / run) });

  // ======================= SLOPES =======================
  function slope(kind, v) {
    let g; // rise/run
    if (kind === 'pct') g = v / 100; else if (kind === 'oneInX') g = 1 / v; else if (kind === 'deg') g = tan(v); else if (kind === 'ratio') g = v;
    return { g, pct: g * 100, oneInX: g === 0 ? Infinity : 1 / g, deg: atan(g) };
  }
  const fall = (g, horizLen) => g * horizLen;

  const X = { num, fmt, sin, cos, tan, asin, acos, atan, solveTriangle, trianglePoints, circleFrom, circleParts, SHAPES, shapeCheck, massFromDims, dimFromMass, pcd, litresPerM, cylLitres, horizTank, vertTank, rectTank, offset, lobster, mitre, brace, slope, fall };
  if (typeof module === 'object' && module.exports) module.exports = X; else root.MathsLogic = X;
})(typeof self !== 'undefined' ? self : this);
