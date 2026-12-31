/* ww-logic.js — station geometry, guide rails, pipework, BOM, duty and
 * time-stepped wet-well simulation. Uses PumpLogic and FLANGE_TABLES when
 * those suite files are loaded. Future treatment-plant modules can call
 * computeStation() and read the same result object.
 */
(function (root) {
  'use strict';

  var D = root.WetWellData;
  var P = root.PumpLogic;
  var PD = root.PumpData;

  function num(v, fallback) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : fallback;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function wellDepthM(well) {
    return Math.max(0.5, num(well.coverRl, 0) - num(well.invertRl, 0));
  }

  function planAreaM2(well) {
    if (well.shape === 'rect') {
      var L = num(well.lengthM, 0), W = num(well.widthM, 0);
      return L > 0 && W > 0 ? L * W : NaN;
    }
    var d = num(well.diameterM, 0);
    return d > 0 ? Math.PI * (d / 2) * (d / 2) : NaN;
  }

  function wellVolumeM3(well, levelM) {
    var a = planAreaM2(well);
    if (!(a > 0) || !(levelM >= 0)) return NaN;
    return a * levelM;
  }

  /* Benching: flat pad under each pump inlet; other floor surfaces slope up
   * to the wall. Angle is 60° concrete or 45° smooth/coated [FLYGT-SUMP].
   * Pad radius is schematic — maker inlet diameter was not published here. ⚠ */
  function benchAngleDeg(well) {
    return well && well.benchFinish === 'smooth' ? 45 : 60;
  }
  /* Schematic pedestal outlet, used by the pipe origin, the drawings and 3D. ⚠ */
  var PEDESTAL = { outletY: 0.50, outletZ: 0.18, inletY: 0.26 };

  function benchPadRadiusM(state) {
    var pumps = pumpPositions(state);
    var padR = 0.38; /* schematic pad under the inlet ⚠ */
    pumps.forEach(function (p) {
      padR = Math.max(padR, Math.sqrt(p.x * p.x + p.z * p.z) + 0.30);
    });
    return Math.min(D.wallHalfM(state.well) - 0.18, padR);
  }

  /* Bench surface: 0 on the flat pad, rising to bench height at the wall.
   * radiusM is distance from the well centre. */
  function benchSurfaceHeightM(state, radiusM) {
    var b = benchGeom(state);
    if (!b.on) return 0;
    var half = D.wallHalfM(state.well);
    var padR = b.padR;
    var r = Math.max(0, radiusM);
    if (r <= padR) return 0;
    if (r >= half) return b.heightM;
    return b.heightM * (r - padR) / Math.max(0.05, half - padR);
  }

  function benchGeom(state) {
    var well = state.well;
    var half = D.wallHalfM(well);
    var padR = benchPadRadiusM(state);
    var angle = benchAngleDeg(well) * Math.PI / 180;
    var run = Math.max(0.15, half - padR);
    var height = Math.min(wellDepthM(well) * 0.55, run * Math.tan(angle));
    var area = planAreaM2(well);
    var padArea = Math.min(area * 0.45, state.pumpCount * Math.PI * padR * padR);
    /* Solid benching volume approximated as a triangular ring. ⚠ */
    var ringArea = Math.max(0, area - padArea);
    var solidM3 = 0.5 * ringArea * height;
    return {
      on: well.benching !== false,
      angleDeg: benchAngleDeg(well),
      finish: well.benchFinish === 'smooth' ? 'smooth' : 'concrete',
      padR: padR,
      heightM: height,
      padAreaM2: padArea,
      solidM3: solidM3,
      inletNote: 'Suction clearance under 0.5 inlet diameters needs the maker inlet size. ⚠'
    };
  }
  function surfaceAreaM2(state, levelM) {
    var full = planAreaM2(state.well);
    var b = benchGeom(state);
    if (!b.on || !(levelM >= 0)) return full;
    if (levelM >= b.heightM) return full;
    var f = b.heightM > 0 ? levelM / b.heightM : 1;
    return b.padAreaM2 + f * (full - b.padAreaM2);
  }
  function storageVolumeM3(state, levelM) {
    var full = wellVolumeM3(state.well, levelM);
    var b = benchGeom(state);
    if (!b.on || !(levelM > 0)) return full;
    if (levelM >= b.heightM) return Math.max(0, full - b.solidM3);
    var f = levelM / b.heightM;
    return Math.max(0, full - b.solidM3 * f * f);
  }

  function pumpPositions(state) {
    var n = clamp(Math.round(num(state.pumpCount, 1)), 1, 3);
    var well = state.well;
    var half = well.shape === 'rect' ? Math.min(num(well.lengthM, 3), num(well.widthM, 2.2)) / 2 : num(well.diameterM, 2.4) / 2;
    /* Keep both pumps, rails and risers inside the circle and under the hatch. */
    var pitch = Math.min(0.72, Math.max(0.52, half * 0.58));
    var out = [];
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0 : (i / (n - 1) - 0.5);
      out.push({ i: i, x: t * pitch * (n - 1), z: 0 });
    }
    return out;
  }

  function hatchSize(state) {
    var well = state.well;
    var pumps = pumpPositions(state);
    var spanX = 0.7;
    pumps.forEach(function (p) { spanX = Math.max(spanX, Math.abs(p.x) + 0.38); });
    var w = Math.min((well.shape === 'rect' ? well.lengthM : well.diameterM) - 0.25, spanX * 2);
    var d = Math.min((well.shape === 'rect' ? well.widthM : well.diameterM) - 0.25, 1.15);
    return { w: w, d: d };
  }

  function railLine(state, pump) {
    var depth = wellDepthM(state.well);
    var top = depth - clamp(num(state.rails.upperDropM, 0.25), 0.05, Math.max(0.1, depth - 0.4));
    return { x: pump.x, z: pump.z, y0: 0.16, y1: top };
  }

  function flangeRow(dn, pn) {
    var tables = root.FLANGE_TABLES;
    if (!tables && typeof FLANGE_TABLES !== 'undefined') tables = FLANGE_TABLES;
    if (!tables) return null;
    var id = 'EN1092-1_PN' + (pn || 16);
    var table = null;
    for (var i = 0; i < tables.length; i++) {
      if (tables[i].id === id) { table = tables[i]; break; }
    }
    if (!table) {
      for (var j = 0; j < tables.length; j++) {
        if (tables[j].id === 'EN1092-1_PN16') { table = tables[j]; break; }
      }
    }
    if (!table) return null;
    var cols = table.columns;
    for (var r = 0; r < table.rows.length; r++) {
      var row = table.rows[r];
      if (row[0] === dn) {
        var o = { dn: dn, rating: table.rating, family: table.family };
        for (var c = 0; c < cols.length; c++) o[cols[c]] = row[c];
        o.n = row[cols.indexOf('n')];
        o.bolt = row[cols.indexOf('bolt')];
        o.pcd = row[cols.indexOf('pcd')];
        o.od = row[cols.indexOf('od')];
        o.hole = row[cols.indexOf('hole')];
        return o;
      }
    }
    return null;
  }

  function partMeta(type) {
    for (var i = 0; i < D.PARTS.length; i++) if (D.PARTS[i].id === type) return D.PARTS[i];
    return D.PARTS[0];
  }

  var DIRS = {
    '+x': { x: 1, y: 0, z: 0 }, '-x': { x: -1, y: 0, z: 0 },
    '+y': { x: 0, y: 1, z: 0 }, '-y': { x: 0, y: -1, z: 0 },
    '+z': { x: 0, y: 0, z: 1 }, '-z': { x: 0, y: 0, z: -1 }
  };
  var DIR_CYCLE_90 = ['+z', '+x', '-z', '-x', '+y', '-y'];
  var DIR_CYCLE_45 = ['+z', '+z+x', '+x', '+x-z', '-z', '-z-x', '-x', '-x+z', '+y', '+y+z'];

  function norm(h) {
    var L = Math.sqrt(h.x * h.x + h.y * h.y + h.z * h.z) || 1;
    return { x: h.x / L, y: h.y / L, z: h.z / L };
  }

  function headingFromDir(dir, fallback) {
    if (!dir) return norm(fallback || DIRS['+z']);
    if (DIRS[dir]) return DIRS[dir];
    var h = { x: 0, y: 0, z: 0 };
    if (dir.indexOf('+x') >= 0) h.x += 1;
    if (dir.indexOf('-x') >= 0) h.x -= 1;
    if (dir.indexOf('+y') >= 0) h.y += 1;
    if (dir.indexOf('-y') >= 0) h.y -= 1;
    if (dir.indexOf('+z') >= 0) h.z += 1;
    if (dir.indexOf('-z') >= 0) h.z -= 1;
    if (h.x === 0 && h.y === 0 && h.z === 0) return norm(fallback || DIRS['+z']);
    return norm(h);
  }

  function nextDir(part) {
    var cycle = part.type === 'elbow45' ? DIR_CYCLE_45 : DIR_CYCLE_90;
    var cur = part.dir || '+z';
    var i = cycle.indexOf(cur);
    return cycle[(i + 1) % cycle.length];
  }

  function rotateHeading(h, turn, angleDeg) {
    return headingFromDir(turn, h);
  }

  function fittingLengthM(type, dn) {
    var d = (dn || 100) / 1000;
    if (type === 'pipe') return 0;
    if (type === 'elbow90') return Math.max(0.18, d * 1.5);
    if (type === 'elbow45') return Math.max(0.12, d * 1.0);
    if (type === 'tee') return Math.max(0.22, d * 2.0);
    if (type === 'nrv') return Math.max(0.25, d * 2.4);
    if (type === 'gate') return Math.max(0.22, d * 2.2);
    if (type === 'puddle') return 0.30;
    if (type === 'meter') return Math.max(0.28, d * 2.2);
    if (type === 'bauer' || type === 'returntee') return Math.max(0.24, d * 2.0);
    if (type === 'bauerfit' || type === 'bauercap') return 0.12;
    return 0.15;
  }

  function walkChain(chain, origin) {
    var pos = { x: origin.x, y: origin.y, z: origin.z };
    var heading = { x: 0, y: 0, z: 1 };
    var nodes = [{ x: pos.x, y: pos.y, z: pos.z, heading: heading, kind: 'start' }];
    var segs = [];
    (chain || []).forEach(function (part, idx) {
      var meta = partMeta(part.type);
      var dn = part.dn || 100;
      var turn = part.dir || part.turn || 'ahead';
      if (part.dir) heading = headingFromDir(part.dir, heading);
      else if (part.type === 'elbow90' || part.type === 'elbow45') heading = headingFromDir('+y', heading);
      var len = part.type === 'pipe' ? Math.max(0.05, num(part.lengthM, 0.3)) : fittingLengthM(part.type, dn);
      var next = { x: pos.x + heading.x * len, y: pos.y + heading.y * len, z: pos.z + heading.z * len };
      segs.push({
        i: idx, type: part.type, dn: dn, lengthM: len, turn: turn,
        from: { x: pos.x, y: pos.y, z: pos.z },
        to: { x: next.x, y: next.y, z: next.z },
        heading: { x: heading.x, y: heading.y, z: heading.z },
        k: meta.k || 0
      });
      pos = next;
      nodes.push({ x: pos.x, y: pos.y, z: pos.z, heading: heading, kind: part.type });
    });
    return { segs: segs, nodes: nodes, end: pos, heading: heading };
  }

  function chainLengthM(chain) {
    var L = 0;
    (chain || []).forEach(function (p) {
      if (p.type === 'pipe') L += Math.max(0, num(p.lengthM, 0));
      else L += fittingLengthM(p.type, p.dn);
    });
    return L;
  }

  /* P&ID tags used on the plan, section and 3D identify. Numbered in flow order. */
  function tagFittings(chains, header) {
    var n = { meter: 0, nrv: 0, gate: 0, puddle: 0, tee: 0, bauer: 0, returntee: 0 };
    function tagSegs(segs) {
      (segs || []).forEach(function (seg) {
        if (seg.type === 'meter') { n.meter += 1; seg.tag = 'FM' + n.meter; }
        else if (seg.type === 'nrv') { n.nrv += 1; seg.tag = 'NRV' + n.nrv; }
        else if (seg.type === 'gate') { n.gate += 1; seg.tag = 'IV' + n.gate; }
        else if (seg.type === 'puddle') { n.puddle += 1; seg.tag = 'PF' + n.puddle; }
        else if (seg.type === 'tee') { n.tee += 1; seg.tag = 'Tee' + n.tee; }
        else if (seg.type === 'bauer') { n.bauer += 1; seg.tag = 'Bauer'; }
        else if (seg.type === 'returntee') { n.returntee += 1; seg.tag = 'Return'; }
        else seg.tag = '';
      });
    }
    (chains || []).forEach(function (ch) { tagSegs(ch.segs); });
    if (header) tagSegs(header.segs);
  }

  function chainSumK(chain, returnOpen) {
    var k = 0.5; /* square entry at pump / duckfoot — EPANET ⚠ */
    (chain || []).forEach(function (p) {
      if (p.type === 'returntee') k += returnOpen ? 1.0 : 0.2;
      else if (p.type === 'bauer') k += 0; /* capped drawoff, not on the duty path */
      else k += partMeta(p.type).k || 0;
    });
    k += 1.0; /* exit */
    return k;
  }

  function ensurePipework(state) {
    var n = clamp(Math.round(num(state.pumpCount, 1)), 1, 3);
    var depth = wellDepthM(state.well);
    if (!state.pipework) state.pipework = [];
    for (var i = 0; i < 3; i++) {
      if (!state.pipework[i] || !state.pipework[i].length) {
        state.pipework[i] = D.defaultPipework(state.dn, depth, state.well.dryWell, state.well);
      }
      state.pipework[i].forEach(function (p) { p.dn = state.dn; });
    }
    if (!state.header || !state.header.length) state.header = D.defaultHeader(state.dn, n);
    state.header.forEach(function (p) { p.dn = state.dn; });
    if (state.returnOpen == null) state.returnOpen = false;
    if (!state.well.benchFinish) state.well.benchFinish = 'concrete';
    if (state.well.benching == null) state.well.benching = true;
    state.pumpCount = n;
    return state;
  }

  /* Cut length: pedestal lower support up to the upper bracket below the cover. */
  function railCutLengthM(state) {
    var depth = wellDepthM(state.well);
    var drop = clamp(num(state.rails.upperDropM, 0.25), 0.05, Math.max(0.1, depth - 0.4));
    var pedestalH = 0.28; /* schematic pedestal height ⚠ */
    return Math.max(0.4, depth - drop - pedestalH);
  }

  function packStock(cutM, rails) {
    var bars3 = 0, bars6 = 0, extensions = 0;
    var cuts = [];
    for (var i = 0; i < rails; i++) {
      var left = cutM;
      var used = [];
      while (left > 6 + 1e-9) {
        bars6 += 1; used.push(6); left -= 6; extensions += 1;
      }
      if (left > 3 + 1e-9) { bars6 += 1; used.push(6); }
      else if (left > 1e-9) { bars3 += 1; used.push(3); }
      cuts.push({ rail: i + 1, cutM: cutM, stock: used });
    }
    return { bars3: bars3, bars6: bars6, extensions: extensions, cuts: cuts };
  }

  function intermediateCount(cutM, spacingM, enabled) {
    if (!enabled) return 0;
    var s = num(spacingM, 0);
    if (!(s > 0.3) || !(cutM > s)) return 0;
    return Math.max(0, Math.floor((cutM - 0.15) / s));
  }

  function railsBom(state) {
    if (state.mount !== 'wet') {
      return { used: false, cutM: 0, rails: 0, bars3: 0, bars6: 0, extensions: 0, upper: 0, intermediate: 0, pedestals: 0, seals: 0, claws: 0 };
    }
    var n = state.pumpCount;
    var rails = n * 2;
    var cutM = railCutLengthM(state);
    var pack = packStock(cutM, rails);
    var interEach = intermediateCount(cutM, state.rails.interSpacingM, state.rails.useIntermediate);
    return {
      used: true,
      cutM: cutM,
      rails: rails,
      bars3: pack.bars3,
      bars6: pack.bars6,
      extensions: pack.extensions,
      upper: n,
      intermediate: interEach * n,
      interEach: interEach,
      pedestals: n,
      seals: n,
      claws: n,
      size: state.rails.size,
      material: state.rails.material,
      spacingWarn: true
    };
  }

  function collectBom(state) {
    ensurePipework(state);
    var flange = flangeRow(state.dn, state.pn);
    var items = [];
    function add(key, name, qty, unit, note) {
      if (!(qty > 0)) return;
      items.push({ key: key, name: name, qty: qty, unit: unit || 'nr', note: note || '' });
    }
    var rails = railsBom(state);
    if (rails.used) {
      var mat = state.rails.material === '316' ? '316 stainless' : 'galvanised';
      var sz = (D.RAIL_SIZES.filter(function (s) { return s.id === state.rails.size; })[0] || {}).name || state.rails.size;
      var pedNote = 'Flygt discharge connection: cast iron, vertical inlet face, flanged outlet up, integrated lower guide-bar support. Sulzer HD pedestal DN100–800: same wet-well order, guide piece on the casting. Mass and envelope are model-specific. ⚠';
      if (state.dn === 150) pedNote += ' Sulzer drawing 310101564 is an XFP 155G-CB2 DN150 twin-rail example, not a generic pedestal size.';
      add('pedestal', 'Discharge connection / pedestal: vertical inlet face, 90° bend, top outlet flange', rails.pedestals, 'nr', pedNote);
      add('seal', 'Pedestal face seal', rails.seals, 'nr', 'Sulzer XFP: O-ring or seal, coupling by seal and pump weight. Flygt: metal-to-metal flange contact. Confirm the maker for this pump. ⚠');
      add('claw', 'Sliding bracket / claw', rails.claws, 'nr', 'Bolts to the pump discharge flange. Guide piece rides the twin rails. Hook seats on the top of the pedestal inlet face. Flygt calls this the sliding bracket; Sulzer calls it the pedestal bracket. ⚠');
      add('upper', 'Upper guide-bar holder, capping both rails and tying them to the riser', rails.upper, 'nr', 'Flygt guide system Issue 7: upper guide holder. Intermediate holders clamp to the discharge pipe. ⚠');
      add('inter', 'Intermediate guide-bar holder (clamped to rising main)', rails.intermediate, 'nr', 'Flygt lists holders by discharge DN, including DN150. Spacing is user-set. No published maximum spacing was found. ⚠');
      add('ext', 'Guide-rail extension piece / bracket', rails.extensions, 'nr', 'Needed when cut length exceeds 6 m stock. ⚠');
      add('bar3', sz + ' guide rail, ' + mat + ', 3 m stock bar', rails.bars3, 'nr', 'Cut to ' + rails.cutM.toFixed(2) + ' m. Twin rails per pump.');
      add('bar6', sz + ' guide rail, ' + mat + ', 6 m stock bar', rails.bars6, 'nr', 'Cut to ' + rails.cutM.toFixed(2) + ' m. Twin rails per pump.');
    } else {
      add('drypump', 'Dry-mounted pump (schematic)', state.pumpCount, 'nr', 'Suction through the dividing wall. ⚠');
    }

    var pipeLen = {};
    var counts = {};
    var joints = 0;
    for (var p = 0; p < state.pumpCount; p++) {
      var chain = state.pipework[p] || [];
      joints += 1; /* pedestal outlet flange */
      chain.forEach(function (part) {
        if (part.type === 'pipe') {
          var k = 'DN' + part.dn;
          pipeLen[k] = (pipeLen[k] || 0) + num(part.lengthM, 0);
        } else {
          counts[part.type] = (counts[part.type] || 0) + 1;
        }
        joints += 1;
      });
    }
    (state.header || []).forEach(function (part) {
      if (part.type === 'pipe') {
        pipeLen['DN' + part.dn] = (pipeLen['DN' + part.dn] || 0) + num(part.lengthM, 0);
      } else {
        counts[part.type] = (counts[part.type] || 0) + 1;
      }
      joints += 1;
    });
    if (counts.bauer) {
      counts.tee = (counts.tee || 0) + counts.bauer;
      counts.gate = (counts.gate || 0) + counts.bauer;
      counts.bauerfit = (counts.bauerfit || 0) + counts.bauer;
      counts.bauercap = (counts.bauercap || 0) + counts.bauer;
      joints += counts.bauer * 2;
    }
    if (counts.returntee) {
      counts.gate = (counts.gate || 0) + counts.returntee;
      counts.puddle = (counts.puddle || 0) + counts.returntee;
      pipeLen['DN' + state.dn] = (pipeLen['DN' + state.dn] || 0) + counts.returntee * 1.2;
      joints += counts.returntee * 3;
    }
    Object.keys(pipeLen).sort().forEach(function (k) {
      add('pipe-' + k, 'Straight pipe ' + k + ', flanged', pipeLen[k], 'm', 'Cut lengths as built. Flange adaptors not included. ⚠');
    });
    D.PARTS.forEach(function (meta) {
      if (meta.id === 'pipe') return;
      add(meta.id, meta.name + ' DN' + state.dn, counts[meta.id] || 0, 'nr', meta.note || '');
    });
    if (state.well.dryWell && state.mount === 'dry') {
      add('puddle-suc', 'Wall puddle flange (suction, dry-mount)', state.pumpCount, 'nr', '');
      joints += state.pumpCount * 2;
    }
    if (flange) {
      add('gasket', 'Flange gasket DN' + state.dn + ' ' + flange.rating, joints, 'nr', 'One per flanged joint. Face type job-dependent. ⚠');
      add('bolts', 'Bolts ' + flange.bolt + ' × ' + flange.n + ' per joint, PCD ' + flange.pcd + ' mm', joints * flange.n, 'nr', flange.family + ' ' + flange.rating + ' DN' + state.dn + '.');
    } else {
      add('gasket', 'Flange gasket DN' + state.dn, joints, 'nr', 'Flange table not loaded. ⚠');
    }
    add('sensor', (state.levels.sensor === 'radar' ? 'Radar' : 'Ultrasonic') + ' level sensor', 1, 'nr', '');
    if (state.levels.floats) add('floats', 'Backup float switches (low, high as used)', 1, 'set', 'Count of floats is job-dependent. ⚠');
    if (state.well.benching !== false) {
      var bg = benchGeom(state);
      add('bench', 'Benching, ' + bg.angleDeg + '° to horizontal, ' + (bg.finish === 'smooth' ? 'smooth / coated' : 'concrete'), 1, 'lot', 'Flat pad under each pump inlet only. Pedestal pocket infilled. Schematic volume. ⚠');
    }
    return { items: items, joints: joints, flange: flange, rails: rails };
  }

  function systemFromPipework(state, pumpIndex) {
    ensurePipework(state);
    var chain = (state.pipework[pumpIndex || 0] || []).concat(state.header || []);
    var lengthM = chainLengthM(chain);
    if (state.returnOpen) lengthM += 1.2; /* return branch schematic length ⚠ */
    var sumK = chainSumK(chain, !!state.returnOpen);
    var idMm = state.dn; /* ⚠ bore taken as DN */
    return {
      lengthM: lengthM,
      sumK: sumK,
      idMm: idMm,
      kMm: num(state.sim.ksMm, 0.15),
      tempC: num(state.sim.tempC, 15),
      sg: 1,
      pSucBar: 0,
      pDisBar: 0
    };
  }

  function staticLiftM(state, levelM) {
    var waterRl = num(state.well.invertRl, 0) + num(levelM, 0);
    return num(state.sim.dischargeRl, 0) - waterRl;
  }

  function curveById(state) {
    if (state.sim.customCurve) return state.sim.customCurve;
    var presets = (PD && PD.PRESETS) || [];
    for (var i = 0; i < presets.length; i++) if (presets[i].id === state.sim.curveId) return presets[i];
    return presets[0] || { shutoff: 18, bepQ: 25, bepH: 12, runQ: 40, runH: 6, name: 'Generic example' };
  }

  function velocityCheck(v) {
    if (!isFinite(v)) return { status: 'na', tone: 'warn', text: 'Enter a flow and a pipe bore.' };
    if (v < D.V_SELF_CLEAN) {
      return { status: 'self', tone: 'err', text: 'Below 0.7 m/s — EN 752 self-cleansing figure for drains and sewers under DN 300. DCG rising-main minimum is 0.75 m/s. ⚠' };
    }
    if (v < D.V_MIN_RM) {
      return { status: 'low', tone: 'warn', text: 'Below 0.75 m/s — DCG rising-main minimum for self-cleansing when the pump is running. ⚠' };
    }
    if (v > D.V_MAX_RM) {
      return { status: 'high', tone: 'err', text: 'Above 1.8 m/s — DCG rising-main upper band. Check surge and wear. ⚠' };
    }
    return { status: 'ok', tone: 'ok', text: 'Inside the DCG rising-main band 0.75–1.8 m/s.' };
  }

  function dutyAtLevel(state, levelM, pumpIndex) {
    if (!P) return { ok: false, reason: 'Pump maths not loaded.' };
    var sys = systemFromPipework(state, pumpIndex);
    sys.staticM = staticLiftM(state, levelM);
    var curve = curveById(state);
    var duty = P.dutyPoint(curve, sys);
    duty.sys = sys;
    duty.curve = curve;
    duty.staticM = sys.staticM;
    if (duty.ok) {
      duty.v = P.velocity(duty.qLs, sys.idMm);
      duty.velocity = velocityCheck(duty.v);
      duty.tdh = P.tdh({
        qLs: duty.qLs, staticM: sys.staticM, pSucBar: 0, pDisBar: 0,
        lengthM: sys.lengthM, idMm: sys.idMm, kMm: sys.kMm, sumK: sys.sumK,
        tempC: sys.tempC, sg: 1
      });
    }
    return duty;
  }

  function levelOrderOk(lv) {
    return lv.lowCutM < lv.stopM && lv.stopM < lv.dutyStartM && lv.dutyStartM <= lv.assistStartM && lv.assistStartM < lv.hlaM;
  }

  function pickDutyIndex(state, cycle, startCount, elapsedH, lastDuty) {
    var n = state.pumpCount;
    if (n <= 1) return 0;
    var rot = state.control.rotate;
    if (rot === 'start') return startCount % n;
    if (rot === 'timed') {
      var h = Math.max(0.25, num(state.control.rotateHours, 24));
      return Math.floor(elapsedH / h) % n;
    }
    return cycle % n;
  }

  function simulate(state) {
    ensurePipework(state);
    var depth = wellDepthM(state.well);
    var lv = state.levels;
    var dt = clamp(num(state.sim.dtS, 2), 0.5, 10);
    var durationS = clamp(num(state.sim.durationMin, 60), 5, 360) * 60;
    var qIn = Math.max(0, num(state.sim.inflowLs, 0)) / 1000; /* m³/s */
    var level = clamp(lv.stopM + 0.05, 0.05, depth - 0.05);
    var running = [];
    var i;
    for (i = 0; i < state.pumpCount; i++) running.push(false);
    var runTime = [];
    var starts = [];
    for (i = 0; i < state.pumpCount; i++) { runTime.push(0); starts.push(0); }
    var cycle = 0;
    var startEvents = 0;
    var lastDuty = 0;
    var t = 0;
    var series = [];
    var startTimes = [];
    var maxStartsHour = 0;
    var alarm = false;
    var lowTrip = false;
    var dutyCache = {};

    function qPumpAt(levelNow, idx) {
      var key = idx + ':' + levelNow.toFixed(2);
      if (!dutyCache[key]) dutyCache[key] = dutyAtLevel(state, levelNow, idx);
      var d = dutyCache[key];
      return d.ok ? d.qLs / 1000 : 0;
    }

    function startsInLastHour(now) {
      var n = 0;
      for (var s = 0; s < startTimes.length; s++) if (now - startTimes[s] <= 3600) n++;
      return n;
    }

    while (t <= durationS + 1e-9) {
      if (level <= lv.lowCutM) {
        lowTrip = true;
        for (i = 0; i < running.length; i++) running[i] = false;
      } else {
        lowTrip = false;
      }
      alarm = level >= lv.hlaM;

      var anyRun = running.some(Boolean);
      if (!lowTrip) {
        if (!anyRun && level >= lv.dutyStartM) {
          lastDuty = pickDutyIndex(state, cycle, startEvents, t / 3600, lastDuty);
          running[lastDuty] = true;
          starts[lastDuty] += 1;
          startEvents += 1;
          startTimes.push(t);
        }
        if (state.pumpCount > 1 && level >= lv.assistStartM) {
          var assist = (lastDuty + 1) % state.pumpCount;
          if (!running[assist]) {
            running[assist] = true;
            starts[assist] += 1;
            startEvents += 1;
            startTimes.push(t);
          }
        }
        if (anyRun && level <= lv.stopM) {
          for (i = 0; i < running.length; i++) running[i] = false;
          cycle += 1;
        }
      }

      var qOut = 0;
      var runFlags = [];
      for (i = 0; i < running.length; i++) {
        runFlags.push(running[i]);
        if (running[i]) {
          qOut += qPumpAt(level, i);
          runTime[i] += dt;
        }
      }
      series.push({ t: t, level: level, running: runFlags.slice(), qOutLs: qOut * 1000, alarm: alarm, lowTrip: lowTrip });
      var sph = startsInLastHour(t);
      if (sph > maxStartsHour) maxStartsHour = sph;

      var dV = (qIn - qOut) * dt;
      var areaNow = surfaceAreaM2(state, level);
      if (areaNow > 0) level = clamp(level + dV / areaNow, 0, depth);
      t += dt;
    }

    var limit = num(state.control.startLimit, 10);
    return {
      series: series,
      runTimeS: runTime,
      starts: starts,
      maxStartsHour: maxStartsHour,
      startLimit: limit,
      startWarn: maxStartsHour > limit,
      areaM2: planAreaM2(state.well),
      storageNote: 'Simulation uses benching storage: flat pad under the inlets, sloping benching elsewhere. Above the bench crest the plan area is the full well. ⚠',
      durationS: durationS,
      dtS: dt
    };
  }

  function overlapWarnings(state) {
    var warns = [];
    var pos = pumpPositions(state);
    var well = state.well;
    var half = well.shape === 'rect' ? Math.min(num(well.lengthM, 3), num(well.widthM, 2)) / 2 : num(well.diameterM, 2.4) / 2;
    pos.forEach(function (p) {
      var r = Math.sqrt(p.x * p.x + p.z * p.z);
      if (r > half - 0.25) warns.push('Pump ' + (p.i + 1) + ' is close to the well wall (schematic). ⚠');
    });
    for (var i = 0; i < pos.length; i++) {
      for (var j = i + 1; j < pos.length; j++) {
        var dx = pos[i].x - pos[j].x, dz = pos[i].z - pos[j].z;
        if (Math.sqrt(dx * dx + dz * dz) < 0.55) warns.push('Pumps ' + (i + 1) + ' and ' + (j + 1) + ' schematic bodies overlap. ⚠');
      }
    }
    return warns;
  }

  function plcHandoff(state) {
    var lv = state.levels;
    return {
      schema: D.PLC_SCHEMA,
      source: 'wetwell',
      note: 'Settings only — not ladder logic. Import into PLC Basics as a level and control summary.',
      sensor: lv.sensor,
      backupFloats: !!lv.floats,
      units: 'm above invert',
      invertRl: state.well.invertRl,
      coverRl: state.well.coverRl,
      stopM: lv.stopM,
      dutyStartM: lv.dutyStartM,
      assistStartM: lv.assistStartM,
      highLevelAlarmM: lv.hlaM,
      lowLevelCutOutM: lv.lowCutM,
      pumpCount: state.pumpCount,
      rotation: state.control.rotate,
      rotationHours: state.control.rotateHours,
      startsPerHourLimit: state.control.startLimit,
      startsLimitNote: '⚠ Check manufacturer data for starts per hour.'
    };
  }

  function parseStation(obj) {
    if (!obj || obj.schema !== D.SCHEMA) return { ok: false, error: 'JSON needs schema "wetwell-station-v1".' };
    var s = D.defaultState();
    try {
      if (obj.well) Object.keys(s.well).forEach(function (k) { if (obj.well[k] != null) s.well[k] = obj.well[k]; });
      if (obj.mount) s.mount = obj.mount === 'dry' ? 'dry' : 'wet';
      if (obj.pumpCount) s.pumpCount = clamp(Math.round(obj.pumpCount), 1, 3);
      if (obj.dn) s.dn = obj.dn;
      if (obj.pn) s.pn = obj.pn;
      if (obj.rails) Object.keys(s.rails).forEach(function (k) { if (obj.rails[k] != null) s.rails[k] = obj.rails[k]; });
      if (obj.pipework) s.pipework = obj.pipework;
      if (obj.levels) Object.keys(s.levels).forEach(function (k) { if (obj.levels[k] != null) s.levels[k] = obj.levels[k]; });
      if (obj.control) Object.keys(s.control).forEach(function (k) { if (obj.control[k] != null) s.control[k] = obj.control[k]; });
      if (obj.sim) Object.keys(s.sim).forEach(function (k) { if (obj.sim[k] != null) s.sim[k] = obj.sim[k]; });
      if (obj.header) s.header = obj.header;
      if (obj.returnOpen != null) s.returnOpen = !!obj.returnOpen;
    } catch (e) {
      return { ok: false, error: 'Could not read that station file.' };
    }
    ensurePipework(s);
    return { ok: true, state: s };
  }

  function computeStation(state) {
    var s = clone(state);
    ensurePipework(s);
    s.pumpCount = clamp(Math.round(num(s.pumpCount, 1)), 1, 3);
    var depth = wellDepthM(s.well);
    var area = planAreaM2(s.well);
    var pumps = pumpPositions(s);
    var chains = [];
    for (var i = 0; i < s.pumpCount; i++) {
      var origin = {
        x: pumps[i].x,
        y: s.mount === 'wet' ? PEDESTAL.outletY : 0.45,
        z: pumps[i].z + (s.mount === 'wet' ? PEDESTAL.outletZ : 0)
      };
      if (s.mount === 'dry' && s.well.dryWell) {
        origin.z = (s.well.shape === 'rect' ? num(s.well.widthM, 2.2) / 2 : num(s.well.diameterM, 2.4) / 2) + 0.4;
      }
      chains.push(walkChain(s.pipework[i], origin));
    }
    var midLevel = (s.levels.stopM + s.levels.dutyStartM) / 2;
    var headerOrigin = { x: 0, y: 0.62 + 1.55 + 0.25, z: D.wallHalfM(s.well) + (s.well.dryWell ? 0.9 : 0.4) };
    if (chains.length) {
      var last = chains[0].end;
      headerOrigin = { x: 0, y: last.y, z: last.z };
    }
    var header = walkChain(s.header || [], headerOrigin);
    tagFittings(chains, header);
    var manifolds = [];
    chains.forEach(function (ch) {
      if (Math.abs(ch.end.x - headerOrigin.x) > 0.02 || Math.abs(ch.end.z - headerOrigin.z) > 0.02) {
        manifolds.push({
          from: { x: ch.end.x, y: ch.end.y, z: ch.end.z },
          to: { x: headerOrigin.x, y: ch.end.y, z: headerOrigin.z }
        });
      }
    });
    var bench = benchGeom(s);
    var pipeRun = stationPipeRun(s, chains, header, manifolds);
    return {
      state: s,
      depthM: depth,
      areaM2: area,
      volumeM3: storageVolumeM3(s, depth),
      cylinderM3: wellVolumeM3(s.well, depth),
      bench: bench,
      pumps: pumps,
      hatch: hatchSize(s),
      railLines: pumps.map(function (p) { return railLine(s, p); }),
      chains: chains,
      header: header,
      manifolds: manifolds,
      pipeRun: pipeRun,
      rails: railsBom(s),
      bom: collectBom(s),
      duty: dutyAtLevel(s, midLevel, 0),
      overlaps: overlapWarnings(s),
      levelsOk: levelOrderOk(s.levels),
      plc: plcHandoff(s),
      flange: flangeRow(s.dn, s.pn)
    };
  }

  /* Ordered builder parts with inlet/outlet. 3D draws this list end to end. */
  function stationPipeRun(state, chains, header, manifolds) {
    var parts = [];
    function pushSeg(seg, group, index) {
      parts.push({
        group: group,
        index: index,
        type: seg.type,
        tag: seg.tag || '',
        dn: seg.dn,
        inlet: { x: seg.from.x, y: seg.from.y, z: seg.from.z },
        outlet: { x: seg.to.x, y: seg.to.y, z: seg.to.z }
      });
    }
    (chains || []).forEach(function (ch, ci) {
      (ch.segs || []).forEach(function (seg, si) { pushSeg(seg, 'pump' + (ci + 1), si); });
    });
    (header && header.segs || []).forEach(function (seg, si) { pushSeg(seg, 'header', si); });
    return {
      parts: parts,
      manifolds: manifolds || [],
      builderCount: (state.pipework || []).slice(0, state.pumpCount).reduce(function (n, ch) {
        return n + ((ch && ch.length) || 0);
      }, 0) + ((state.header && state.header.length) || 0)
    };
  }

  /* Plug-in point for a later treatment-plant expansion. */
  function registerModule(name, fn) {
    root.WetWellModules = root.WetWellModules || {};
    root.WetWellModules[name] = fn;
  }

  root.WetWellLogic = {
    num: num, clamp: clamp, clone: clone,
    wellDepthM: wellDepthM, planAreaM2: planAreaM2, wellVolumeM3: wellVolumeM3,
    benchGeom: benchGeom, benchPadRadiusM: benchPadRadiusM, benchSurfaceHeightM: benchSurfaceHeightM, surfaceAreaM2: surfaceAreaM2, storageVolumeM3: storageVolumeM3,
    PEDESTAL: PEDESTAL, stationPipeRun: stationPipeRun,
    pumpPositions: pumpPositions, hatchSize: hatchSize, railLine: railLine, flangeRow: flangeRow, partMeta: partMeta,
    walkChain: walkChain, chainLengthM: chainLengthM, chainSumK: chainSumK, tagFittings: tagFittings,
    ensurePipework: ensurePipework, railCutLengthM: railCutLengthM, packStock: packStock,
    intermediateCount: intermediateCount, railsBom: railsBom, collectBom: collectBom,
    systemFromPipework: systemFromPipework, staticLiftM: staticLiftM, curveById: curveById,
    dutyAtLevel: dutyAtLevel, velocityCheck: velocityCheck, levelOrderOk: levelOrderOk, simulate: simulate,
    plcHandoff: plcHandoff, parseStation: parseStation, computeStation: computeStation,
    registerModule: registerModule, rotateHeading: rotateHeading,
    headingFromDir: headingFromDir, nextDir: nextDir, DIR_CYCLE_90: DIR_CYCLE_90
  };
})(typeof window !== 'undefined' ? window : global);
