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

var fullMotion = L.animMotion(r);
check('default four-bar play is limited by the base plate', fullMotion.canPlay && !fullMotion.full, JSON.stringify(fullMotion));
check('default pose at 60 deg stays above the base plate', r.groundHit === false && r.pose.p2.y > 0, r.pose.p2.y);
var hitPose = L.fourBarPose(250, 80, 220, 180, 270, 1);
check('crank at 270 deg goes below the ground line', hitPose.ok && L.fourBarHitsGround(hitPose, 0.45, 100));
var hitState = L.defaults();
hitState.angle = '270';
var hitR = L.compute(hitState);
check('dragging below the base plate clamps at contact', hitR.pose.ok && hitR.pose.p2.y >= -1e-6 && hitR.theta <= 180 + 1e-6 && hitR.theta >= 0, hitR.theta + ' y=' + (hitR.pose.p2 && hitR.pose.p2.y));
check('clamp warns with the hit angle and usable range', hitR.warns.some(function (w) { return /Hits base plate at 270/.test(w); }) && hitR.warns.some(function (w) { return /Usable range/.test(w); }), hitR.warns.join(' | '));
check('usable range stays inside the upper half', hitR.range && !hitR.range.full && hitR.range.min >= 0 && hitR.range.max <= 180, JSON.stringify(hitR.range));
var looped = L.stepAnim(fullMotion.max, 1, 0.2, 1, fullMotion);
check('ground-limited play reverses at the contact angle', looped.dir === -1 && looped.theta <= fullMotion.max + 1e-6, JSON.stringify(looped));
var freeTurn = { canPlay: true, full: true, min: 0, max: 360, wrap: false };
var wrapped = L.stepAnim(350, 1, 0.5, 1, freeTurn);
check('full-turn loop wraps past 360', wrapped.theta < 30 && wrapped.theta > 10, wrapped.theta);
var slHit = L.defaults();
slHit.mech = 'slider';
slHit.csAngle = '270';
var slR = L.compute(slHit);
check('slider crank below ground clamps', slR.pose.ok && slR.pose.p2.y >= -1e-6 && slR.theta !== 270, slR.theta);
var bellHit = L.defaults();
bellHit.mech = 'bell';
bellHit.bcAngle = '-20';
var bellR = L.compute(bellHit);
check('bell crank below ground clamps', bellR.pose.p2.y >= -1e-6 && bellR.theta > -20, bellR.theta + ' y=' + bellR.pose.p2.y);
var rockMotion = L.animMotion(rr);
check('rocker input is limited swing', rockMotion.canPlay && !rockMotion.full, JSON.stringify(rockMotion));
var atEnd = L.stepAnim(rockMotion.max, 1, 0.2, 1, rockMotion);
check('ping-pong reverses at max', atEnd.dir === -1 && atEnd.theta < rockMotion.max && atEnd.theta >= rockMotion.min, JSON.stringify(atEnd));
var atMin = L.stepAnim(rockMotion.min, -1, 0.2, 1, rockMotion);
check('ping-pong reverses at min', atMin.dir === 1 && atMin.theta > rockMotion.min && atMin.theta <= rockMotion.max, JSON.stringify(atMin));
var stalled = L.stepAnim(40, 1, 0.2, 1, { canPlay: false });
check('step stops when motion cannot play', stalled.stopped);
var bellMotion = L.animMotion(rb);
check('bell sweeps its input swing', bellMotion.canPlay && !bellMotion.full && near(bellMotion.max, 30, 1e-6), JSON.stringify(bellMotion));
var bellStep = L.stepAnim(0, 1, 0.25, 2, bellMotion);
check('bell step advances with speed', bellStep.theta > 20 && bellStep.theta <= 30, bellStep.theta);
var zeroBell = L.defaults();
zeroBell.mech = 'bell';
zeroBell.bcSwing = '0';
check('zero bell swing cannot play', !L.animMotion(L.compute(zeroBell)).canPlay);
var broken = L.defaults();
broken.coupler = '20';
broken.rocker = '20';
check('unassemblable four-bar cannot play', !L.animMotion(L.compute(broken)).canPlay);
var zeroCrank = L.defaults();
zeroCrank.crank = '0';
check('zero crank cannot play', !L.animMotion(L.compute(zeroCrank)).canPlay);

if (fails) {
  console.log(fails + ' check(s) failed');
  process.exit(1);
}
console.log('all checks passed');
