/* Unit checks for Wet-Well & Pumping Station Builder. Run: node wetwell/tests.js */
'use strict';

var fs = require('fs');
var path = require('path');
var vm = require('vm');
var ctx = { console: console, Math: Math };
ctx.global = ctx;
ctx.window = ctx;
vm.createContext(ctx);
ctx.FLANGE_TABLES = require('./vendor/flange-data.js').FLANGE_TABLES;
[
  'vendor/pumps-data.js',
  'vendor/pumps-logic.js',
  'ww-data.js',
  'ww-logic.js',
  'ww-draw.js'
].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx);
});

var L = ctx.WetWellLogic;
var D = ctx.WetWellData;
var Draw = ctx.WetWellDraw;
var P = ctx.PumpLogic;
var fails = 0;
function check(name, cond, detail) {
  if (cond) console.log('ok  ' + name);
  else { fails++; console.log('FAIL  ' + name + (detail ? '  ' + detail : '')); }
}
function near(a, b, tol) { return Math.abs(a - b) <= (tol == null ? 0.05 : tol); }

var state = D.defaultState();
var depth = L.wellDepthM(state.well);
check('default depth 4.5 m', near(depth, 4.5, 1e-9), depth);

var areaC = L.planAreaM2({ shape: 'circ', diameterM: 2.0 });
check('circular area Ø2', near(areaC, Math.PI, 1e-9), areaC);
var areaR = L.planAreaM2({ shape: 'rect', lengthM: 2.5, widthM: 1.8 });
check('rect area', near(areaR, 4.5, 1e-9), areaR);
check('volume at 0.40 m', near(L.wellVolumeM3({ shape: 'circ', diameterM: 2.0 }, 0.40), Math.PI * 0.40, 1e-9));

var fl = L.flangeRow(100, 16);
check('EN 1092-1 PN16 DN100 loaded', !!fl);
check('DN100 PN16 bolts 8 × M16', fl && fl.n === 8 && fl.bolt === 'M16', fl && (fl.n + ' ' + fl.bolt));
check('DN100 PN16 PCD 180', fl && fl.pcd === 180, fl && fl.pcd);

var parsed = P.parseCurve({
  schema: 'pump-curve-v1', name: 'Job curve', rpm: 1450, impeller_mm: 220,
  shutoff_h_m: 18, bep_q_ls: 25, bep_h_m: 12, bep_eff_pct: 62, bep_npshr_m: 4.5,
  runout_q_ls: 40, runout_h_m: 6
});
check('pump-curve-v1 import', parsed.ok, parsed.error);

var cut = L.railCutLengthM(state);
check('rail cut positive', cut > 3 && cut < 4.5, cut);
var pack = L.packStock(4.0, 4);
check('4 m cut uses 6 m bars', pack.bars6 === 4 && pack.bars3 === 0, JSON.stringify(pack));
var pack2 = L.packStock(2.4, 2);
check('2.4 m cut uses 3 m bars', pack2.bars3 === 2 && pack2.bars6 === 0, JSON.stringify(pack2));
var pack3 = L.packStock(7.2, 2);
check('7.2 m needs extension', pack3.extensions === 2 && pack3.bars6 >= 2, JSON.stringify(pack3));

var rails = L.railsBom(state);
check('two pumps → four rails', rails.rails === 4, rails.rails);
check('two pedestals and seals', rails.pedestals === 2 && rails.seals === 2);

state.rails.useIntermediate = true;
state.rails.interSpacingM = 3.0;
var inter = L.intermediateCount(rails.cutM, 3.0, true);
check('intermediate count is integer', inter === Math.floor(inter) && inter >= 0, inter);

var sys = L.systemFromPipework(state, 0);
check('system length from pipework', sys.lengthM > 2, sys.lengthM);
check('system K includes NRV and gate', sys.sumK > 2, sys.sumK);
check('bore taken as DN', sys.idMm === 150);
check('default DN is 150', state.dn === 150);
check('default well is circular', state.well.shape === 'circ');
var placed = L.pumpPositions(state);
var halfR = state.well.diameterM / 2;
check('two pumps fit inside the circle', placed.every(function (p) { return Math.sqrt(p.x * p.x + p.z * p.z) + 0.28 < halfR; }));
check('pumps share the hatch centreline', placed.every(function (p) { return p.z === 0; }));
var line = L.railLine(state, placed[0]);
check('rails run from pedestal to upper bracket', line.y0 < 0.3 && line.y1 > 4.0 && line.x === placed[0].x && line.z === placed[0].z);

var duty = L.dutyAtLevel(state, 1.5, 0);
check('duty point found', duty.ok, duty.reason);
if (duty.ok) {
  check('duty flow positive', duty.qLs > 1, duty.qLs);
  var hs = P.systemHeadAt(duty.qLs, duty.sys);
  check('duty heads match', near(duty.hM, hs, 0.05), duty.hM + ' vs ' + hs);
  check('default velocity in DCG band', duty.v >= 0.75 && duty.v <= 1.8, duty.v);
}
check('velocity below 0.7 is red', L.velocityCheck(0.55).tone === 'err');
check('velocity above 1.8 is red', L.velocityCheck(2.1).tone === 'err');
check('velocity 1.2 is ok', L.velocityCheck(1.2).status === 'ok');

check('level order default', L.levelOrderOk(state.levels));
check('level order rejects swap', !L.levelOrderOk({ lowCutM: 0.5, stopM: 2.2, dutyStartM: 0.8, assistStartM: 2.6, hlaM: 3 }));

var sim = L.simulate(state);
check('sim series', sim.series.length > 10, sim.series.length);
check('sim starts counted', sim.starts.reduce(function (a, b) { return a + b; }, 0) >= 1, sim.starts);
check('area used in sim', near(sim.areaM2, L.planAreaM2(state.well), 1e-9));
check('benching storage below cylinder', L.storageVolumeM3(state, 4.5) < L.wellVolumeM3(state.well, 4.5));
check('concrete bench 60 deg', L.benchGeom(state).angleDeg === 60);
state.well.benchFinish = 'smooth';
check('smooth bench 45 deg', L.benchGeom(state).angleDeg === 45);
state.well.benchFinish = 'concrete';

var bom = L.collectBom(state);
check('BOM has items', bom.items.length > 5, bom.items.length);
check('BOM has bolts', bom.items.some(function (it) { return it.key === 'bolts'; }));
check('BOM has pedestal seal', bom.items.some(function (it) { return it.key === 'seal'; }));
check('BOM upper holder cites Flygt', bom.items.some(function (it) { return it.key === 'upper' && it.note.indexOf('Flygt') >= 0; }));
check('DN150 pedestal note cites Sulzer example drawing', bom.items.some(function (it) { return it.key === 'pedestal' && it.note.indexOf('310101564') >= 0; }));
check('pedestal note does not invent a mass', bom.items.every(function (it) { return it.key !== 'pedestal' || it.note.indexOf('kg') < 0; }));
check('sources cite Xylem UK Flygt discharge connection', D.SOURCES.some(function (s) { return s.id === 'FLYGT-UK' && s.u.indexOf('xylem.com/en-uk') >= 0; }));
check('sources cite Flygt C-pump CP installation sheet', D.SOURCES.some(function (s) { return s.id === 'FLYGT-CP' && s.u.indexOf('flygt-c-pumps.pdf') >= 0; }));
check('sources cite Sulzer XFP twin-rail drawing', D.SOURCES.some(function (s) { return s.id === 'SULZER-XFP-TWIN' && s.u.indexOf('310101564') >= 0; }));
check('sources cite Sulzer AS pedestal installation', D.SOURCES.some(function (s) { return s.id === 'SULZER-AS-IOM' && s.u.indexOf('as_operating_and_installation_instructions.pdf') >= 0; }));
check('T-T source is marked as a general reference', D.SOURCES.some(function (s) { return s.id === 'TT-V100' && s.t.indexOf('General reference') >= 0; }));
check('BOM has flow meter', bom.items.some(function (it) { return it.key === 'meter'; }));
check('BOM has Bauer male', bom.items.some(function (it) { return it.key === 'bauerfit'; }));
check('BOM has Bauer cap', bom.items.some(function (it) { return it.key === 'bauercap'; }));
check('BOM has tank return tee', bom.items.some(function (it) { return it.key === 'returntee'; }));
check('BOM has benching', bom.items.some(function (it) { return it.key === 'bench'; }));
check('meter K is zero', L.partMeta('meter').k === 0);
var kClosed = L.systemFromPipework(state, 0).sumK;
state.returnOpen = true;
var kOpen = L.systemFromPipework(state, 0).sumK;
check('open return adds K', kOpen > kClosed, kClosed + ' -> ' + kOpen);
state.returnOpen = false;

var hand = L.plcHandoff(state);
check('PLC schema', hand.schema === 'wetwell-plc-handoff-v1');
check('PLC has stop and duty start', hand.stopM === 0.8 && hand.dutyStartM === 2.2);
check('PLC is settings only', hand.note.indexOf('ladder') >= 0);

var bad = L.parseStation({ schema: 'nope' });
check('reject wrong schema', !bad.ok);
var round = L.parseStation(JSON.parse(JSON.stringify(state)));
check('station JSON round trip', round.ok && round.state.dn === 150);

var walked = L.walkChain(state.pipework[0], { x: 0, y: 0.58, z: 0.16 });
check('default riser is vertical then +z', walked.nodes[1].y > 1.5 && walked.end.z > 1.2, JSON.stringify(walked.end));
check('default has meter then nrv then gate', state.pipework[0].some(function (p) { return p.type === 'meter'; }) && state.pipework[0].some(function (p) { return p.type === 'nrv'; }));
check('header has Bauer and return', state.header.some(function (p) { return p.type === 'bauer'; }) && state.header.some(function (p) { return p.type === 'returntee'; }));
var noDry = D.defaultPipework(150, 4.5, false, state.well);
var walkedUp = L.walkChain(noDry, { x: 0, y: 0.58, z: 0.16 });
check('no dry well rises then goes +z', walkedUp.end.y > 1 && walkedUp.end.y < 4.4 && walkedUp.end.z > 0.8, JSON.stringify(walkedUp.end));

var st = L.computeStation(state);
check('computeStation modules hook', typeof L.registerModule === 'function' && st.depthM === 4.5);
check('known curve presets exist', ctx.PumpData.PRESETS.length >= 3);

var half = D.wallHalfM(state.well);
var padR = L.benchGeom(state).padR;
var hWall = L.benchSurfaceHeightM(state, half);
var hMid = L.benchSurfaceHeightM(state, (half + padR) / 2);
var hPad = L.benchSurfaceHeightM(state, padR);
check('bench height falls from wall to pad', hWall > hMid && hMid > hPad && hPad === 0, hWall + ' ' + hMid + ' ' + hPad);
check('bench is highest at the wall', hWall === L.benchGeom(state).heightM, hWall);

var run = st.pipeRun;
check('pipe run count matches builder list', run.parts.length === run.builderCount, run.parts.length + ' vs ' + run.builderCount);
function nearPt(a, b) {
  return Math.abs(a.x - b.x) < 0.02 && Math.abs(a.y - b.y) < 0.02 && Math.abs(a.z - b.z) < 0.02;
}
var chainOk = true;
st.chains.forEach(function (ch) {
  for (var i = 1; i < ch.segs.length; i++) {
    if (!nearPt(ch.segs[i - 1].to, ch.segs[i].from)) chainOk = false;
  }
});
for (var hi = 1; hi < st.header.segs.length; hi++) {
  if (!nearPt(st.header.segs[hi - 1].to, st.header.segs[hi].from)) chainOk = false;
}
check('3D pipework node chain is continuous', chainOk);
check('riser starts at pedestal outlet', nearPt(st.chains[0].segs[0].from, { x: st.pumps[0].x, y: L.PEDESTAL.outletY, z: st.pumps[0].z + L.PEDESTAL.outletZ }));
check('manifolds join pump outlets to the header', st.manifolds.length === st.pumps.length && nearPt(st.manifolds[0].to, st.header.segs[0].from));

var plan = Draw.planSvg(st);
var section = Draw.sectionSvg(st);
check('plan labels pumps valves hatch inlet', ['P1', 'P2', 'FM1', 'NRV1', 'IV1', 'Hatch', 'Inlet', 'Dry well', 'Pedestal', 'Rails', 'Riser'].every(function (t) { return plan.indexOf(t) >= 0; }));
check('section labels levels with units', ['Cover 4.50 m', 'HLA 3.00 m', 'Duty 2.20 m', 'Invert 0.00 m', 'Water'].every(function (t) { return section.indexOf(t) >= 0; }));
check('section uses valve tags', section.indexOf('NRV1') >= 0 && section.indexOf('IV1') >= 0 && section.indexOf('FM1') >= 0);
check('drawings include P&ID key', plan.indexOf('Gate / IV') >= 0 && section.indexOf('Bauer + cap') >= 0);
var sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
check('cache bumped to v9', sw.indexOf('wetwell-builder-v9') >= 0);
var detail = Draw.detailSvg(st);
check('section has pump connection detail', detail.indexOf('Pump connection detail') >= 0 && detail.indexOf('Discharge flange') >= 0 && detail.indexOf('Rail spigots') >= 0 && detail.indexOf('Lifting chain') >= 0 && detail.indexOf('Inlet face') >= 0);
var ui = fs.readFileSync(path.join(__dirname, 'ww-ui.js'), 'utf8');
check('3D panel is on the layout results', ui.indexOf('Change the inputs and the 3D model updates.') >= 0 && ui.indexOf('view3dPanel') >= 0);
var src3d = fs.readFileSync(path.join(__dirname, 'ww-3d.js'), 'utf8');
check('3D benching is a hopper wide at the wall', src3d.indexOf('CylinderGeometry(half - 0.02, b.padR') >= 0);
check('3D draws builder pipe parts', src3d.indexOf('result.pipeRun') >= 0 && src3d.indexOf('drawPart') >= 0);

if (fails) {
  console.log('\n' + fails + ' failed');
  process.exit(1);
}
console.log('\nall passed');
