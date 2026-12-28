/* pumps-logic.js — flow, TDH, Darcy–Weisbach friction, NPSHa, affinity
 * laws, 3-point pump curves and duty-point intersection.
 */
(function (root) {
  'use strict';

  var D = root.PumpData;
  var G = D.G;

  function num(v, fallback) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : fallback;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function lerpTable(table, t, col) {
    if (t <= table[0][0]) return table[0][col];
    var last = table[table.length - 1];
    if (t >= last[0]) return last[col];
    for (var i = 1; i < table.length; i++) {
      if (t <= table[i][0]) {
        var a = table[i - 1], b = table[i];
        var f = (t - a[0]) / (b[0] - a[0]);
        return a[col] + f * (b[col] - a[col]);
      }
    }
    return last[col];
  }

  function vapourKPa(tempC) { return lerpTable(D.VAPOUR, tempC, 1); }
  function waterDensity(tempC) { return lerpTable(D.WATER, tempC, 1); }
  function waterNu(tempC) { return lerpTable(D.WATER, tempC, 2) * 1e-6; }

  function atmPa(elevM) {
    var h = num(elevM, 0);
    var x = 1 - 2.25577e-5 * h;
    if (x <= 0) return 0;
    return 101325 * Math.pow(x, 5.25588);
  }

  function lsToM3s(q) { return q / 1000; }
  function m3sToLs(q) { return q * 1000; }
  function lsToM3h(q) { return q * 3.6; }
  function m3hToLs(q) { return q / 3.6; }

  function pipeArea(idMm) {
    var d = idMm / 1000;
    return Math.PI * d * d / 4;
  }
  function velocity(qLs, idMm) {
    var a = pipeArea(idMm);
    if (a <= 0) return NaN;
    return lsToM3s(qLs) / a;
  }
  function flowFromVelocity(idMm, v) {
    return m3sToLs(pipeArea(idMm) * v);
  }

  /* Well sizes and drop are entered in metres. Known volume is already in m³. */
  function wellVolumeM3(shape, dim1m, dim2m, dropM, knownVolM3) {
    if (shape === 'vol') return knownVolM3 > 0 ? knownVolM3 : NaN;
    if (!(dropM > 0)) return NaN;
    if (shape === 'rect') {
      if (!(dim1m > 0) || !(dim2m > 0)) return NaN;
      return dim1m * dim2m * dropM;
    }
    if (shape === 'area') {
      if (!(dim1m > 0)) return NaN;
      return dim1m * dropM;
    }
    if (!(dim1m > 0)) return NaN;
    return Math.PI * (dim1m / 2) * (dim1m / 2) * dropM;
  }
  function volumeToM3(value, unit) {
    var v = num(value, NaN);
    if (!(v > 0)) return NaN;
    return (unit === 'l' || unit === 'L') ? v / 1000 : v;
  }
  function drawdownFlowLs(shape, dim1m, dim2m, dropM, timeS, knownVolM3) {
    if (!(timeS > 0)) return NaN;
    var vol = wellVolumeM3(shape, dim1m, dim2m, dropM, knownVolM3);
    if (!(vol > 0)) return NaN;
    return m3sToLs(vol / timeS);
  }
  /* Pump-down measures Q_pump − Q_in. A fill with the pump off measures Q_in.
   * Q_pump = V / t_down + V / t_fill. Blank or non-positive fill time → zero inflow. */
  function drawdownFlowsLs(volM3, tDownS, tFillS) {
    if (!(volM3 > 0) || !(tDownS > 0)) {
      return { volM3: NaN, qAppLs: NaN, qInLs: NaN, qPumpLs: NaN, corrected: false };
    }
    var qApp = m3sToLs(volM3 / tDownS);
    var fill = num(tFillS, 0);
    var corrected = fill > 0;
    var qIn = corrected ? m3sToLs(volM3 / fill) : 0;
    return { volM3: volM3, qAppLs: qApp, qInLs: qIn, qPumpLs: qApp + qIn, corrected: corrected };
  }

  function colebrookF(re, relRough) {
    if (!(re > 0)) return NaN;
    if (re < 2300) return 64 / re;
    var f = 0.02;
    for (var i = 0; i < 40; i++) {
      var rhs = -2 * Math.log10(relRough / 3.7 + 2.51 / (re * Math.sqrt(f)));
      var next = 1 / (rhs * rhs);
      if (Math.abs(next - f) < 1e-8) return next;
      f = next;
    }
    return f;
  }

  function frictionHead(qLs, idMm, lengthM, kMm, tempC, sg) {
    var d = idMm / 1000;
    if (!(d > 0) || !(lengthM >= 0) || !(qLs >= 0)) return { hf: NaN, v: NaN, re: NaN, f: NaN };
    var v = velocity(qLs, idMm);
    if (qLs === 0) return { hf: 0, v: 0, re: 0, f: 0 };
    var nu = waterNu(tempC) / (sg > 0 ? 1 : 1); /* viscosity treated as water; SG used for density only ⚠ */
    var re = v * d / nu;
    var f = colebrookF(re, (kMm / 1000) / d);
    var hf = f * (lengthM / d) * (v * v) / (2 * G);
    return { hf: hf, v: v, re: re, f: f };
  }

  function minorHead(qLs, idMm, sumK) {
    var v = velocity(qLs, idMm);
    if (!isFinite(v)) return NaN;
    return sumK * (v * v) / (2 * G);
  }

  function pressureHeadM(bar, density) {
    if (!isFinite(bar) || bar === 0) return 0;
    return (bar * 1e5) / (density * G);
  }

  function tdh(opts) {
    var q = num(opts.qLs, 0);
    var dens = waterDensity(opts.tempC) * num(opts.sg, 1);
    var fr = frictionHead(q, opts.idMm, opts.lengthM, opts.kMm, opts.tempC, opts.sg);
    var hm = minorHead(q, opts.idMm, num(opts.sumK, 0));
    var hp = pressureHeadM(num(opts.pDisBar, 0) - num(opts.pSucBar, 0), dens);
    var hs = num(opts.staticM, 0);
    return {
      staticM: hs,
      frictionM: fr.hf,
      minorM: hm,
      pressureM: hp,
      tdhM: hs + fr.hf + hm + hp,
      v: fr.v,
      re: fr.re,
      f: fr.f,
      density: dens
    };
  }

  function npsha(opts) {
    var dens = waterDensity(opts.tempC) * num(opts.sg, 1);
    var patm = atmPa(opts.elevM);
    var pv = vapourKPa(opts.tempC) * 1000;
    var hatm = patm / (dens * G);
    var hv = pv / (dens * G);
    var hs = num(opts.suctionHeadM, 0); /* + flooded, − lift */
    var hf = num(opts.suctionLossM, 0);
    return {
      hatm: hatm,
      hv: hv,
      hs: hs,
      hf: hf,
      npsha: hatm + hs - hf - hv,
      patmKPa: patm / 1000,
      pvKPa: pv / 1000,
      density: dens
    };
  }

  function nextMotorKw(shaftKw) {
    if (!(shaftKw > 0)) return null;
    for (var i = 0; i < D.IEC_KW.length; i++) {
      if (D.IEC_KW[i] + 1e-9 >= shaftKw) return D.IEC_KW[i];
    }
    return null;
  }

  function hydraulicKw(qLs, hM, density) {
    return (density * G * lsToM3s(qLs) * hM) / 1000;
  }

  /* Quadratic through shut-off (0, Hs), BEP (Qb, Hb) and runout (Qr, Hr). */
  function fitCurve(c) {
    var q1 = 0, h1 = c.shutoff;
    var q2 = c.bepQ, h2 = c.bepH;
    var q3 = c.runQ, h3 = c.runH;
    var d12 = (h1 - h2) / (q1 - q2);
    var d23 = (h2 - h3) / (q2 - q3);
    var a = (d12 - d23) / (q1 - q3);
    var b = d12 - a * (q1 + q2);
    var cc = h1 - a * q1 * q1 - b * q1;
    return { a: a, b: b, c: cc, qMax: q3, shutoff: h1 };
  }

  function curveHead(fit, q) {
    if (q < 0) return NaN;
    return fit.a * q * q + fit.b * q + fit.c;
  }

  function scaleCurve(c, ratio) {
    var r = num(ratio, 1);
    return {
      id: c.id, name: c.name, generic: c.generic, rpm: c.rpm ? c.rpm * r : c.rpm,
      impeller: c.impeller, note: c.note,
      shutoff: c.shutoff * r * r,
      bepQ: c.bepQ * r, bepH: c.bepH * r * r,
      bepEff: c.bepEff, bepNpshr: c.bepNpshr != null ? c.bepNpshr * r * r : null,
      runQ: c.runQ * r, runH: c.runH * r * r
    };
  }

  function affinity(q, h, p, ratio) {
    return { q: q * ratio, h: h * ratio * ratio, p: p * ratio * ratio * ratio };
  }

  function systemHeadAt(qLs, sys) {
    return tdh({
      qLs: qLs, staticM: sys.staticM, pSucBar: sys.pSucBar, pDisBar: sys.pDisBar,
      lengthM: sys.lengthM, idMm: sys.idMm, kMm: sys.kMm, sumK: sys.sumK,
      tempC: sys.tempC, sg: sys.sg
    }).tdhM;
  }

  function dutyPoint(curve, sys) {
    var fit = fitCurve(curve);
    var qLo = 0.05;
    var qHi = curve.runQ * 1.15;
    var fLo = curveHead(fit, qLo) - systemHeadAt(qLo, sys);
    var fHi = curveHead(fit, qHi) - systemHeadAt(qHi, sys);
    if (!isFinite(fLo) || !isFinite(fHi)) return { ok: false, reason: 'Cannot evaluate the curves.' };
    if (fLo < 0) return { ok: false, reason: 'System head at low flow is already above the pump curve.' };
    if (fHi > 0) {
      /* try a bit further if the quadratic still has head */
      qHi = curve.runQ * 1.4;
      fHi = curveHead(fit, qHi) - systemHeadAt(qHi, sys);
      if (fHi > 0) return { ok: false, reason: 'Pump curve stays above the system curve past runout.' };
    }
    for (var i = 0; i < 60; i++) {
      var mid = 0.5 * (qLo + qHi);
      var fm = curveHead(fit, mid) - systemHeadAt(mid, sys);
      if (fm > 0) qLo = mid; else qHi = mid;
    }
    var q = 0.5 * (qLo + qHi);
    var h = curveHead(fit, q);
    return { ok: true, qLs: q, hM: h, fit: fit };
  }

  function bepBand(curve) {
    return { lo: curve.bepQ * D.POR_LO, hi: curve.bepQ * D.POR_HI };
  }

  function velocityCheck(v, fluid) {
    if (!isFinite(v)) return { status: 'na', text: 'Enter a flow and a pipe bore.' };
    if (fluid === 'sewage' || fluid === 'sludge') {
      if (v < D.V_MIN_RM) return { status: 'low', text: 'Below 0.75 m/s — DCG rising-main minimum for self-cleansing when the pump is running. ⚠' };
      if (v > D.V_MAX_RM) return { status: 'high', text: 'Above 1.8 m/s — DCG rising-main upper band. Check surge and wear. ⚠' };
      return { status: 'ok', text: 'Inside the DCG rising-main band 0.75–1.8 m/s.' };
    }
    return { status: 'info', text: 'Clean-water velocity is a job choice. Rising-main 0.75–1.8 m/s is a sewage figure. ⚠' };
  }

  function parseCurve(obj) {
    if (!obj || obj.schema !== D.SCHEMA) return { ok: false, error: 'JSON needs schema "pump-curve-v1".' };
    var c = {
      id: 'custom-' + Date.now(),
      name: String(obj.name || 'Imported curve'),
      generic: false,
      rpm: num(obj.rpm, null),
      impeller: num(obj.impeller_mm, null),
      shutoff: num(obj.shutoff_h_m, NaN),
      bepQ: num(obj.bep_q_ls, NaN),
      bepH: num(obj.bep_h_m, NaN),
      bepEff: obj.bep_eff_pct == null || obj.bep_eff_pct === '' ? null : num(obj.bep_eff_pct, null),
      bepNpshr: obj.bep_npshr_m == null || obj.bep_npshr_m === '' ? null : num(obj.bep_npshr_m, null),
      runQ: num(obj.runout_q_ls, NaN),
      runH: num(obj.runout_h_m, NaN),
      note: 'Imported or saved custom curve.'
    };
    if (!(c.shutoff > 0) || !(c.bepQ > 0) || !(c.bepH > 0) || !(c.runQ > c.bepQ) || !(c.runH >= 0) || !(c.shutoff > c.bepH) || !(c.bepH > c.runH)) {
      return { ok: false, error: 'Need shut-off head > BEP head > runout head, and runout flow > BEP flow.' };
    }
    return { ok: true, curve: c };
  }

  function curveToJson(c) {
    return {
      schema: D.SCHEMA,
      name: c.name,
      rpm: c.rpm,
      impeller_mm: c.impeller,
      shutoff_h_m: c.shutoff,
      bep_q_ls: c.bepQ,
      bep_h_m: c.bepH,
      bep_eff_pct: c.bepEff,
      bep_npshr_m: c.bepNpshr,
      runout_q_ls: c.runQ,
      runout_h_m: c.runH
    };
  }

  function recommend(sel) {
    var out = [];
    D.TYPES.forEach(function (t) {
      var score = 0;
      if (t.fluids.indexOf(sel.fluid) >= 0) score += 3;
      if (t.solids.indexOf(sel.solids) >= 0) score += 2;
      if (t.lift.indexOf(sel.lift) >= 0) score += 2;
      if (sel.fluid === 'clean' && (t.id === 'endsuction' || t.id === 'multi' || t.id === 'channel')) score += 1;
      if (sel.fluid === 'sewage' && (t.id === 'vortex' || t.id === 'channel' || t.id === 'chopper')) score += 1;
      if (sel.fluid === 'sludge' && t.id === 'pc') score += 2;
      if (sel.fluid === 'dose' && t.id === 'dose') score += 3;
      if (sel.fluid === 'slurry' && (t.id === 'pc' || t.id === 'vortex')) score += 1;
      if (sel.head === 'high' && t.id === 'multi') score += 2;
      if (sel.head === 'high' && t.id === 'pc') score += 1;
      if (sel.lift === 'high' && t.lift.indexOf('high') < 0 && t.id !== 'dose') score -= 2;
      if (score >= 4) out.push({ type: t, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 4);
  }

  root.PumpLogic = {
    num: num, clamp: clamp,
    vapourKPa: vapourKPa, waterDensity: waterDensity, waterNu: waterNu, atmPa: atmPa,
    lsToM3h: lsToM3h, m3hToLs: m3hToLs, pipeArea: pipeArea, velocity: velocity,
    flowFromVelocity: flowFromVelocity, wellVolumeM3: wellVolumeM3, volumeToM3: volumeToM3,
    drawdownFlowLs: drawdownFlowLs, drawdownFlowsLs: drawdownFlowsLs,
    colebrookF: colebrookF, frictionHead: frictionHead, minorHead: minorHead,
    tdh: tdh, npsha: npsha, nextMotorKw: nextMotorKw, hydraulicKw: hydraulicKw,
    fitCurve: fitCurve, curveHead: curveHead, scaleCurve: scaleCurve, affinity: affinity,
    dutyPoint: dutyPoint, bepBand: bepBand, velocityCheck: velocityCheck,
    parseCurve: parseCurve, curveToJson: curveToJson, recommend: recommend,
    systemHeadAt: systemHeadAt
  };
})(typeof window !== 'undefined' ? window : global);
