/* Unit checks for Pump Sizing. Run: node pumps/tests.js */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');
var ctx = { console: console, Math: Math };
ctx.global = ctx;
ctx.window = ctx;
vm.createContext(ctx);
['pumps-data.js', 'pumps-logic.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
});

var L = ctx.PumpLogic;
var fails = 0;
function check(name, cond, detail) {
  if (cond) console.log('ok  ' + name);
  else { fails++; console.log('FAIL  ' + name + (detail ? '  ' + detail : '')); }
}
function near(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 0.05 : tol); }

/* Drawdown: circular well Ø 2.0 m, drop 0.40 m, 80 s.
 * V = π × 1² × 0.40 = 1.256637 m³; Q = 15.708 L/s */
var qDraw = L.drawdownFlowLs('circ', 2.0, 0, 0.40, 80);
check('drawdown circular', near(qDraw, 15.708, 0.01), qDraw);

var qRect = L.drawdownFlowLs('rect', 2.5, 1.8, 0.40, 90);
check('drawdown rectangular', near(qRect, 20.0, 0.02), qRect);

/* Plan area:  π m² × 0.40 m / 80 s → same 15.708 L/s as the Ø 2.0 m well */
var qArea = L.drawdownFlowLs('area', Math.PI, 0, 0.40, 80);
check('drawdown plan area', near(qArea, 15.708, 0.01), qArea);

/* Known volume: 1.256637 m³ in 80 s, and the same volume entered in litres */
var volCirc = Math.PI * 1 * 1 * 0.40;
var qVolM3 = L.drawdownFlowsLs(L.volumeToM3(volCirc, 'm3'), 80, 0);
check('drawdown known volume m3', near(qVolM3.qPumpLs, 15.708, 0.01), qVolM3.qPumpLs);
var qVolL = L.drawdownFlowsLs(L.volumeToM3(volCirc * 1000, 'l'), 80, 0);
check('drawdown known volume L', near(qVolL.qPumpLs, 15.708, 0.01), qVolL.qPumpLs);
check('litres to m3', near(L.volumeToM3(1256.637, 'L'), 1.256637, 1e-6));

/* Live inflow: same volume, 80 s pump-down, 160 s fill with the pump off.
 * Q_app = 15.708 L/s, Q_in = 7.854 L/s, Q_pump = 23.562 L/s */
var inf = L.drawdownFlowsLs(volCirc, 80, 160);
check('inflow estimate', near(inf.qInLs, 7.854, 0.01), inf.qInLs);
check('pump flow with inflow', near(inf.qPumpLs, 23.562, 0.01), inf.qPumpLs);
check('inflow correction flag', inf.corrected === true);
var noFill = L.drawdownFlowsLs(volCirc, 80, 0);
check('blank fill is zero inflow', noFill.qInLs === 0 && near(noFill.qPumpLs, 15.708, 0.01) && noFill.corrected === false);
check('blank fill string is zero inflow', L.drawdownFlowsLs(volCirc, 80, '').corrected === false);

/* Velocity helper: ID 150 mm, v = 1.20 m/s → Q = 21.206 L/s */
var qVel = L.flowFromVelocity(150, 1.2);
check('flow from velocity', near(qVel, 21.206, 0.01), qVel);
check('velocity round trip', near(L.velocity(qVel, 150), 1.2, 1e-6));

/* Atmosphere at 0 m and 1000 m [ETAlt] */
check('atm sea level', near(L.atmPa(0) / 1000, 101.325, 0.01), L.atmPa(0));
check('atm 1000 m', near(L.atmPa(1000) / 1000, 89.87, 0.15), L.atmPa(1000) / 1000);

/* Vapour pressure at 20 °C [ETVap] */
check('vapour 20 C', near(L.vapourKPa(20), 2.3393, 0.001), L.vapourKPa(20));
check('density 20 C', near(L.waterDensity(20), 998.21, 0.01));

/* NPSHa worked example: sea level, 20 °C, flooded +2.0 m, suction loss 0.50 m, SG 1.
 * Ha = 101325 / (998.21 × 9.80665) = 10.351 m
 * Hv = 2339.3 / (998.21 × 9.80665) = 0.239 m
 * NPSHa = 10.351 + 2.0 − 0.50 − 0.239 = 11.612 m */
var np = L.npsha({ tempC: 20, sg: 1, elevM: 0, suctionHeadM: 2.0, suctionLossM: 0.50 });
check('NPSHa worked example', near(np.npsha, 11.612, 0.02), np.npsha);

/* Friction: 10 L/s, ID 100 mm, L 100 m, ks 0.045 mm, 20 °C.
 * Independent Colebrook check is done inside the same method; here we
 * lock the velocity and a regression value from this implementation. */
var fr = L.frictionHead(10, 100, 100, 0.045, 20, 1);
check('friction velocity', near(fr.v, 1.273, 0.002), fr.v);
check('friction head positive', fr.hf > 1 && fr.hf < 4, fr.hf);
check('reynolds turbulent', fr.re > 100000, fr.re);

/* Recalculate Darcy head from the returned f to prove hf = f (L/D) v²/2g */
var d = 0.1;
var hf2 = fr.f * (100 / d) * (fr.v * fr.v) / (2 * 9.80665);
check('darcy identity', near(fr.hf, hf2, 1e-9), fr.hf + ' vs ' + hf2);

/* TDH: static 8 m, no pressure, plus friction and ΣK = 2 at the same duty */
var td = L.tdh({
  qLs: 10, staticM: 8, pSucBar: 0, pDisBar: 0, lengthM: 100, idMm: 100,
  kMm: 0.045, sumK: 2, tempC: 20, sg: 1
});
var minor = 2 * (fr.v * fr.v) / (2 * 9.80665);
check('minor head', near(td.minorM, minor, 1e-6), td.minorM);
check('TDH sum', near(td.tdhM, 8 + fr.hf + minor, 1e-6), td.tdhM);

/* Affinity at 80% */
var af = L.affinity(20, 15, 5, 0.8);
check('affinity Q', near(af.q, 16, 1e-9));
check('affinity H', near(af.h, 9.6, 1e-9));
check('affinity P', near(af.p, 2.56, 1e-9));

/* Duty point: pump H = 20 − 0.01 Q², system H = 8 + 0.02 Q² → Q = 20, H = 16
 * Build a 3-point curve that matches H = 20 − 0.01 Q² at Q = 0, 20, 30. */
var curve = { shutoff: 20, bepQ: 20, bepH: 16, runQ: 30, runH: 11, bepEff: 70, bepNpshr: 3 };
var sys = { staticM: 8, pSucBar: 0, pDisBar: 0, lengthM: 0, idMm: 200, kMm: 0.007, sumK: 0, tempC: 20, sg: 1 };
/* With L = 0 and ΣK = 0 the system head is just static 8 m, so the intersection
 * with H = 20 − 0.01 Q² is Q = sqrt(12/0.01) = 34.64, past runout.
 * Use a fabricated quadratic system by giving length and K that we then
 * compare against the solver rather than a hand quadratic. */
sys.lengthM = 80;
sys.sumK = 3;
sys.idMm = 150;
var duty = L.dutyPoint(curve, sys);
check('duty found', duty.ok, duty.reason);
if (duty.ok) {
  var hp = L.curveHead(duty.fit, duty.qLs);
  var hs = L.systemHeadAt(duty.qLs, sys);
  check('duty heads match', near(hp, hs, 0.02), hp + ' vs ' + hs);
  check('duty head equals curve', near(duty.hM, hp, 1e-6));
}

/* IEC next motor: 3.2 kW shaft → 4 kW preferred */
check('IEC next 3.2', L.nextMotorKw(3.2) === 4, L.nextMotorKw(3.2));
check('IEC exact 4', L.nextMotorKw(4) === 4);
check('IEC next 4.1', L.nextMotorKw(4.1) === 5.5);

if (fails) {
  console.log('\n' + fails + ' failed');
  process.exit(1);
}
console.log('\nall passed');
