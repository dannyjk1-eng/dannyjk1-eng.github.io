/* alignment-logic.js — Shaft Alignment & Shim Calculator: pure calculation engine.
 * Works in the browser (window.AlignmentLogic) and in Node (module.exports).
 *
 * COORDINATE SYSTEM & SIGN CONVENTIONS
 *  - Fixed machine (pump) on the LEFT, coupling at x = 0, moveable machine (motor) on the RIGHT.
 *    Front feet at x = A, rear feet at x = A + B (Rim & Face: A measured from the coupling plane;
 *    Reverse Dial: A measured from the S dial plane, which sweeps the moveable hub).
 *  - Clock positions viewed LOOKING FROM THE MOTOR TOWARD THE PUMP: 12 = top, 3 = right, 6 = bottom, 9 = left.
 *  - Shaft position of the MOVEABLE shaft: y positive = UP, z positive = RIGHT (viewed motor -> pump).
 *  - DTI sign (default): "+" = plunger pushed IN. If the gauge reads "-" when pushed in,
 *    every raw reading is negated first (plungerInPositive = false).
 *  - Bar sag: entered as a POSITIVE magnitude (mm). Sag makes the 6 o'clock rim reading more NEGATIVE,
 *    so corrected_6 = raw_6 + sag.
 *
 * RIM & FACE (indicator on fixed shaft, sweeping moveable hub / face), zeroed at 12 o'clock:
 *  - Motor LOW by h  -> bottom of hub closer to indicator at 6 o'clock -> R6 = +2h  -> y_c = -(R6 - R12)/2
 *  - Motor RIGHT by z -> R3 = +z, R9 = -z                              -> z_c = +(R3 - R9)/2
 *  - Motor rear DROOPING (nose up, gap wider at bottom) -> F6 negative  -> slope_v = (F6 - F12)/D
 *  - Motor rear swung RIGHT (gap tighter on right)      -> F3 > F9      -> slope_h = (F3 - F9)/D
 *
 * REVERSE DIAL:
 *  - S: indicator on fixed shaft sweeping moveable hub  -> y_S = -(S6 - S12)/2, z_S = +(S3 - S9)/2
 *  - M: indicator on moveable shaft sweeping fixed hub  -> y_M = +(M6 - M12)/2, z_M = -(M3 - M9)/2
 *  - slope = (value_at_S_plane - value_at_M_plane) / span
 *
 * MOVES: motor position at a foot is negative when low / left, so the correction is the negative of it:
 *  vertical move > 0 = ADD shim; horizontal move > 0 = MOVE RIGHT (viewed motor -> pump).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AlignmentLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var THOU_PER_MM = 1 / 0.0254;
  var VALIDITY_TOL_MM = 0.02;
  var SOFT_FOOT_LIMIT_MM = 0.05;
  var SHIM_SIZES = [2.00, 1.00, 0.50, 0.25, 0.10, 0.05];

  function num(v) {
    if (v === '' || v === null || v === undefined) return NaN;
    var n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
    return isFinite(n) ? n : NaN;
  }

  function round(v, dp) {
    var f = Math.pow(10, dp === undefined ? 6 : dp);
    return Math.round((v + Number.EPSILON * Math.sign(v)) * f) / f;
  }

  /* Validity: |（T + B) - (L + R)| <= 0.02 mm */
  function validity(set, label) {
    var t = num(set && set.t), r = num(set && set.r), b = num(set && set.b), l = num(set && set.l);
    if ([t, r, b, l].some(function (v) { return isNaN(v); })) {
      return { label: label, complete: false, pass: false, err: NaN, signed: NaN };
    }
    var signed = (t + b) - (l + r);
    var err = Math.abs(signed);
    return { label: label, complete: true, pass: err <= VALIDITY_TOL_MM + 1e-9, err: round(err), signed: round(signed) };
  }

  function normalizeSet(set, sign) {
    return {
      t: sign * num(set.t), r: sign * num(set.r), b: sign * num(set.b), l: sign * num(set.l)
    };
  }

  /* Greedy minimal pack from standard sizes (canonical denominations -> greedy is optimal). */
  function shimPack(deltaMm, step) {
    step = step || 0.05;
    var d = num(deltaMm);
    if (isNaN(d)) return { delta: NaN, rounded: NaN, shims: [], total: 0, action: 'none', text: '—' };
    var rounded = round(Math.round(d / step) * step, 3);
    var mag = Math.abs(rounded);
    var action = rounded > 1e-9 ? 'add' : rounded < -1e-9 ? 'remove' : 'none';
    var shims = [];
    var left = Math.round(mag * 100);
    SHIM_SIZES.forEach(function (s) {
      var c = Math.round(s * 100);
      while (left >= c) { shims.push(s); left -= c; }
    });
    var text;
    if (action === 'none') text = 'No change';
    else text = shims.map(function (s) { return s.toFixed(2); }).join(' + ') + ' mm' +
      (Math.abs(Math.abs(d) - mag) > 0.0049 ? ' (' + mag.toFixed(2) + ' mm)' : '');
    return { delta: d, rounded: rounded, shims: shims, total: mag, action: action, text: text };
  }

  /* Tolerance table (general industrial guidance for flexible couplings). Angular in mm per 100 mm. */
  var TOL_TABLE = [
    { rpm: 750, exOff: 0.09, exAng: 0.06, acOff: 0.15, acAng: 0.10 },
    { rpm: 1000, exOff: 0.07, exAng: 0.05, acOff: 0.10, acAng: 0.08 },
    { rpm: 1500, exOff: 0.05, exAng: 0.04, acOff: 0.08, acAng: 0.06 },
    { rpm: 3000, exOff: 0.03, exAng: 0.03, acOff: 0.05, acAng: 0.04 }
  ];

  function tolerances(rpm) {
    var r = num(rpm);
    if (isNaN(r) || r <= 0) r = 1500;
    var T = TOL_TABLE;
    if (r <= T[0].rpm) return Object.assign({ rpm: r }, pick(T[0]));
    if (r >= T[T.length - 1].rpm) return Object.assign({ rpm: r }, pick(T[T.length - 1]));
    for (var i = 0; i < T.length - 1; i++) {
      if (r >= T[i].rpm && r <= T[i + 1].rpm) {
        var f = (r - T[i].rpm) / (T[i + 1].rpm - T[i].rpm);
        var o = { rpm: r };
        ['exOff', 'exAng', 'acOff', 'acAng'].forEach(function (k) {
          o[k] = round(T[i][k] + f * (T[i + 1][k] - T[i][k]), 4);
        });
        return o;
      }
    }
    return Object.assign({ rpm: r }, pick(T[2]));
  }
  function pick(t) { return { exOff: t.exOff, exAng: t.exAng, acOff: t.acOff, acAng: t.acAng }; }

  function grade(value, excellent, acceptable) {
    var v = Math.abs(value);
    if (v <= excellent + 1e-9) return 'excellent';
    if (v <= acceptable + 1e-9) return 'acceptable';
    return 'out';
  }
  var RANK = { excellent: 0, acceptable: 1, out: 2 };

  function softFoot(feet) {
    feet = feet || {};
    var keys = [['fl', 'Front Left'], ['fr', 'Front Right'], ['rl', 'Rear Left'], ['rr', 'Rear Right']];
    var any = false, flagged = [], rows = [];
    keys.forEach(function (k) {
      var v = num(feet[k[0]]);
      var entered = !isNaN(v);
      if (entered) any = true;
      var soft = entered && Math.abs(v) > SOFT_FOOT_LIMIT_MM + 1e-9;
      if (soft) flagged.push(k[1]);
      rows.push({ key: k[0], label: k[1], value: entered ? v : null, soft: soft });
    });
    return { checked: any, rows: rows, flagged: flagged, soft: flagged.length > 0, limit: SOFT_FOOT_LIMIT_MM };
  }

  /* Main calculation. All inputs in mm. */
  function calculate(input) {
    input = input || {};
    var method = input.method === 'reverse' ? 'reverse' : 'rimface';
    var sign = input.plungerInPositive === false ? -1 : 1;
    var A = num(input.A), B = num(input.B);
    var errors = [];
    if (isNaN(A) || A < 0) errors.push('Enter distance A (coupling / S plane to front feet).');
    if (isNaN(B) || B <= 0) errors.push('Enter distance B (front feet to rear feet).');

    var res = { method: method, ok: false, errors: errors, validity: [] };
    var yC, zC, slopeV, slopeH, xRef; // xRef = plane where yC/zC apply, relative to front-feet datum logic below
    var sagV = 0, sagH = 0;

    if (method === 'rimface') {
      var D = num(input.D);
      if (isNaN(D) || D <= 0) errors.push('Enter the face sweep diameter D.');
      var R = input.rim || {}, F = input.face || {};
      res.validity.push(validity(R, 'Rim'));
      res.validity.push(validity(F, 'Face'));
      var Rn = normalizeSet(R, sign), Fn = normalizeSet(F, sign);
      var sag = Math.abs(num(input.sagRim)) || 0;
      Rn.b = Rn.b + sag;
      yC = -(Rn.b - Rn.t) / 2;
      zC = (Rn.r - Rn.l) / 2;
      slopeV = (Fn.b - Fn.t) / D;
      slopeH = (Fn.r - Fn.l) / D;
      // distances from coupling plane x = 0
      res.front = { y: yC + slopeV * A, z: zC + slopeH * A };
      res.rear = { y: yC + slopeV * (A + B), z: zC + slopeH * (A + B) };
      res.coupling = { y: yC, z: zC };
      res.readings = { rim: Rn, face: Fn, sag: sag };
    } else {
      var S = num(input.span);
      if (isNaN(S) || S <= 0) errors.push('Enter the span S between the two dial planes.');
      var Sm = input.s || {}, Mm = input.m || {};
      res.validity.push(validity(Sm, 'S dial (fixed → moveable)'));
      res.validity.push(validity(Mm, 'M dial (moveable → fixed)'));
      var Sn = normalizeSet(Sm, sign), Mn = normalizeSet(Mm, sign);
      var sagS = Math.abs(num(input.sagS)) || 0, sagM = Math.abs(num(input.sagM)) || 0;
      Sn.b += sagS; Mn.b += sagM;
      var yS = -(Sn.b - Sn.t) / 2, yM = (Mn.b - Mn.t) / 2;
      var zS = (Sn.r - Sn.l) / 2, zM = -(Mn.r - Mn.l) / 2;
      slopeV = (yS - yM) / S;
      slopeH = (zS - zM) / S;
      // A measured from S plane
      res.front = { y: yS + slopeV * A, z: zS + slopeH * A };
      res.rear = { y: yS + slopeV * (A + B), z: zS + slopeH * (A + B) };
      res.planes = { yS: yS, yM: yM, zS: zS, zM: zM };
      // offset at coupling: coupling centre assumed midway between dial planes unless couplingOffset given
      var co = num(input.couplingFromM);
      if (isNaN(co)) co = S / 2;
      res.coupling = { y: yM + slopeV * co, z: zM + slopeH * co };
      res.readings = { s: Sn, m: Mn, sagS: sagS, sagM: sagM };
    }

    var incomplete = res.validity.some(function (v) { return !v.complete; });
    if (incomplete) errors.push('Enter all dial readings (12 / 3 / 6 / 9).');
    if (errors.length) return res;

    res.slopeV = slopeV;
    res.slopeH = slopeH;
    res.angularV = slopeV * 100; // mm per 100 mm, + = rising toward rear
    res.angularH = slopeH * 100; // mm per 100 mm, + = rear swung right
    res.offsetV = res.coupling.y; // + = motor up
    res.offsetH = res.coupling.z; // + = motor right

    res.front.shim = -res.front.y;  // + add
    res.rear.shim = -res.rear.y;
    res.front.move = -res.front.z;  // + move right
    res.rear.move = -res.rear.z;
    res.front.shimPack = shimPack(res.front.shim);
    res.rear.shimPack = shimPack(res.rear.shim);

    res.validityOk = res.validity.every(function (v) { return v.pass; });

    var tol = tolerances(input.rpm);
    var checks = {
      offsetV: grade(res.offsetV, tol.exOff, tol.acOff),
      offsetH: grade(res.offsetH, tol.exOff, tol.acOff),
      angularV: grade(res.angularV, tol.exAng, tol.acAng),
      angularH: grade(res.angularH, tol.exAng, tol.acAng)
    };
    var worst = 'excellent';
    Object.keys(checks).forEach(function (k) { if (RANK[checks[k]] > RANK[worst]) worst = checks[k]; });
    res.tolerance = { limits: tol, checks: checks, overall: worst };
    res.softFoot = softFoot(input.softFoot);
    res.ok = true;
    return res;
  }

  return {
    calculate: calculate,
    validity: validity,
    shimPack: shimPack,
    tolerances: tolerances,
    softFoot: softFoot,
    THOU_PER_MM: THOU_PER_MM,
    VALIDITY_TOL_MM: VALIDITY_TOL_MM,
    SHIM_SIZES: SHIM_SIZES,
    TOL_TABLE: TOL_TABLE
  };
});
