/* Small maths checks for Linkage Designer. Run: node linkage/tests.js */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');
var ctx = { console: console, Math: Math };
ctx.global = ctx;
ctx.window = ctx;
vm.createContext(ctx);
['lk-data.js', 'lk-logic.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
});

var L = ctx.LinkageLogic;
var fails = 0;
function check(name, cond, detail) {
  if (cond) console.log('ok  ' + name);
  else { fails++; console.log('FAIL  ' + name + (detail ? '  ' + detail : '')); }
}
function near(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 0.15 : tol); }

var pose = L.fourBarPose(250, 80, 220, 180, 60, 1);
check('default four-bar assembles', pose.ok);
check('P2 x', near(pose.p2.x, 40.0, 0.05), pose.p2.x);
check('P2 y', near(pose.p2.y, 69.282, 0.05), pose.p2.y);
check('P3 x', near(pose.p3.x, 230.7, 0.15), pose.p3.x);
check('P3 y', near(pose.p3.y, 179.0, 0.15), pose.p3.y);
var mu = L.transmissionAngle(pose.p2, pose.p3, pose.p4);
check('mu at 60 deg', near(mu, 66.25, 0.1), mu);

var klass = L.classifyFourBar(250, 80, 220, 180);
check('default is crank-rocker', klass.type === 'Crank-rocker' && klass.inputFull);

var state = L.defaults();
var r = L.compute(state);
check('default computes', r.ok);
check('output swing', near(r.swing, 53.67, 0.2), r.swing);
check('C x', near(r.C.x, 76.0, 0.2), r.C.x);
check('C y', near(r.C.y, 205.3, 0.2), r.C.y);
check('worst mu min', near(r.muMin, 49.06, 0.2), r.muMin);
check('worst mu max', near(r.muMax, 110.78, 0.2), r.muMax);

/* METU OCW example 4.1: crank 4, coupler 8, rocker 6, ground 7 */
var metu = L.defaults();
metu.ground = '7'; metu.crank = '4'; metu.coupler = '8'; metu.rocker = '6';
var rm = L.compute(metu);
check('METU swing', near(rm.swing, 99.85, 0.3), rm.swing);
check('METU mu min', near(rm.muMin, 18.57, 0.2), rm.muMin);
check('METU mu max', near(rm.muMax, 102.64, 0.2), rm.muMax);

var inline = L.sliderStroke(50, 200, 0);
check('inline stroke = 2r', inline.ok && near(inline.stroke, 100, 1e-6), inline.stroke);
var sl = L.sliderPose(50, 200, 0, 0, 1);
check('inline x at 0', sl.ok && near(sl.p3.x, 250, 1e-6), sl.p3 && sl.p3.x);
var off = L.sliderStroke(40, 120, 20);
check('offset stroke', off.ok && near(off.stroke, 81.2854, 0.01), off.stroke);

var bell = L.defaults();
bell.mech = 'bell';
var rb = L.compute(bell);
check('bell output force', near(rb.outForce, 100 * 120 / 80, 1e-6), rb.outForce);
check('bell output travel', near(rb.outTravel, 80 * 30 * Math.PI / 180, 0.05), rb.outTravel);

var bad = L.defaults();
bad.pinDia = '22';
bad.linkWidth = '20';
var rbad = L.compute(bad);
check('reject pin that does not fit', !rbad.ok && rbad.errors.some(function (e) { return /does not fit/.test(e); }));

var rock = L.defaults();
rock.ground = '250'; rock.crank = '200'; rock.coupler = '80'; rock.rocker = '90';
var rr = L.compute(rock);
check('rocker input limited', rr.klass && !rr.klass.inputFull && !rr.range.full, rr.klass && rr.klass.type);
check('default clash clear', r.clash === 'Clear', r.clash + ' ' + JSON.stringify(r.clashHits[0] || {}));

if (fails) {
  console.log(fails + ' check(s) failed');
  process.exit(1);
}
console.log('all checks passed');
