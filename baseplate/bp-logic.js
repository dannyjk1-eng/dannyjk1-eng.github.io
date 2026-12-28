/* bp-logic.js — plate geometry, hole patterns, mass, warnings and DXF. */
(function (root) {
  'use strict';

  var D = root.BaseplateData;
  var EPS = 1e-6;

  function num(v, fallback) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : fallback;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function round(n, dp) {
    var p = Math.pow(10, dp == null ? 2 : dp);
    return Math.round((n + Number.EPSILON) * p) / p;
  }
  function fmt(n, dp) {
    if (!isFinite(n)) return '—';
    var s = round(n, dp == null ? 1 : dp).toFixed(dp == null ? 1 : dp);
    return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  }

  function bendAllowance(insideR, thickness) {
    var k = D.BEND.kFactor;
    return (Math.PI / 180) * D.BEND.angleDeg * (insideR + k * thickness);
  }

  function blankSize(state) {
    var L = Math.max(1, num(state.length, 320));
    var W = Math.max(1, num(state.width, 220));
    var T = Math.max(0.5, num(state.thickness, 12));
    var leg = Math.max(1, num(state.legHeight, 120));
    var Ri = Math.max(0, num(state.insideRadius, T));
    if (state.part === 'flat') {
      return { length: L, width: W, thickness: T, developed: W, baseFlat: W, legFlat: 0, ba: 0, setback: 0, insideR: 0, bendY: null };
    }
    var ba = bendAllowance(Ri, T);
    var setback = Ri + T;
    var baseFlat = W - setback;
    var legFlat = leg - setback;
    var developed = baseFlat + ba + legFlat;
    return {
      length: L, width: W, thickness: T, legHeight: leg, insideR: Ri,
      ba: ba, setback: setback, baseFlat: baseFlat, legFlat: legFlat,
      developed: developed, bendY: baseFlat + ba / 2
    };
  }

  function cornerLimit(blank, state) {
    var size = Math.max(0, num(state.cornerSize, 0));
    var maxC = Math.min(blank.length, blank.developed) / 2 - 0.2;
    return clamp(size, 0, Math.max(0, maxC));
  }

  function outlinePoints(blank, state) {
    var L = blank.length, W = blank.developed;
    var c = cornerLimit(blank, state);
    var mode = state.cornerMode === 'chamfer' ? 'chamfer' : 'radius';
    var pts = [];
    function add(x, y, bulge) { pts.push({ x: x, y: y, bulge: bulge || 0 }); }
    if (c < 0.05) {
      add(0, 0); add(L, 0); add(L, W); add(0, W);
      return { points: pts, closed: true, corner: 0, mode: mode };
    }
    var b = mode === 'radius' ? Math.tan(Math.PI / 8) : 0; // 90° arc bulge
    if (mode === 'chamfer') {
      add(c, 0); add(L - c, 0); add(L, c); add(L, W - c); add(L - c, W); add(c, W); add(0, W - c); add(0, c);
    } else {
      add(c, 0, 0); add(L - c, 0, b); add(L, c, 0); add(L, W - c, b); add(L - c, W, 0); add(c, W, b); add(0, W - c, 0); add(0, c, b);
    }
    return { points: pts, closed: true, corner: c, mode: mode };
  }

  function pointInOutline(x, y, blank, state) {
    var L = blank.length, W = blank.developed;
    var c = cornerLimit(blank, state);
    if (x < -EPS || y < -EPS || x > L + EPS || y > W + EPS) return false;
    if (c < 0.05) return true;
    var mode = state.cornerMode === 'chamfer' ? 'chamfer' : 'radius';
    function inCorner(cx, cy, px, py) {
      if (mode === 'chamfer') {
        var dx = Math.abs(px - cx), dy = Math.abs(py - cy);
        return dx + dy <= c + EPS;
      }
      var dxr = px - cx, dyr = py - cy;
      return dxr * dxr + dyr * dyr <= c * c + 1e-4;
    }
    if (x < c && y < c) return inCorner(c, c, x, y);
    if (x > L - c && y < c) return inCorner(L - c, c, x, y);
    if (x > L - c && y > W - c) return inCorner(L - c, W - c, x, y);
    if (x < c && y > W - c) return inCorner(c, W - c, x, y);
    return true;
  }

  function circleInside(cx, cy, r, blank, state) {
    var n = 24;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      if (!pointInOutline(cx + r * Math.cos(a), cy + r * Math.sin(a), blank, state)) return false;
    }
    return pointInOutline(cx, cy, blank, state);
  }

  function slotBoundary(slot) {
    var pts = [];
    var hw = slot.w / 2, hl = slot.l / 2;
    var alongX = slot.axis !== 'y';
    var n = 10;
    var i, a;
    if (alongX) {
      for (i = 0; i <= n; i++) {
        a = -Math.PI / 2 + (i / n) * Math.PI;
        pts.push({ x: slot.x + (hl - hw) + hw * Math.cos(a), y: slot.y + hw * Math.sin(a) });
      }
      for (i = 0; i <= n; i++) {
        a = Math.PI / 2 + (i / n) * Math.PI;
        pts.push({ x: slot.x - (hl - hw) + hw * Math.cos(a), y: slot.y + hw * Math.sin(a) });
      }
    } else {
      for (i = 0; i <= n; i++) {
        a = 0 + (i / n) * Math.PI;
        pts.push({ x: slot.x + hw * Math.cos(a), y: slot.y + (hl - hw) + hw * Math.sin(a) });
      }
      for (i = 0; i <= n; i++) {
        a = Math.PI + (i / n) * Math.PI;
        pts.push({ x: slot.x + hw * Math.cos(a), y: slot.y - (hl - hw) + hw * Math.sin(a) });
      }
    }
    return pts;
  }

  function slotInside(slot, blank, state) {
    if (slot.l + EPS < slot.w) return false;
    var pts = slotBoundary(slot);
    for (var i = 0; i < pts.length; i++) {
      if (!pointInOutline(pts[i].x, pts[i].y, blank, state)) return false;
    }
    return pointInOutline(slot.x, slot.y, blank, state);
  }

  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

  function closestOnSegment(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = len2 < EPS ? 0 : clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
    return { x: ax + t * dx, y: ay + t * dy };
  }

  function slotSpine(slot) {
    var hw = slot.w / 2, hl = slot.l / 2;
    if (slot.axis === 'y') return { ax: slot.x, ay: slot.y - (hl - hw), bx: slot.x, by: slot.y + (hl - hw), r: hw };
    return { ax: slot.x - (hl - hw), ay: slot.y, bx: slot.x + (hl - hw), by: slot.y, r: hw };
  }

  function holesOverlap(a, b) {
    if (a.kind === 'circle' && b.kind === 'circle') {
      return dist(a.x, a.y, b.x, b.y) < a.d / 2 + b.d / 2 - 0.05;
    }
    if (a.kind === 'circle' && b.kind === 'slot') return circleSlotOverlap(a, b);
    if (a.kind === 'slot' && b.kind === 'circle') return circleSlotOverlap(b, a);
    var sa = slotSpine(a), sb = slotSpine(b);
    var samples = 12;
    var i, t, px, py, q;
    for (i = 0; i <= samples; i++) {
      t = i / samples;
      px = sa.ax + (sa.bx - sa.ax) * t;
      py = sa.ay + (sa.by - sa.ay) * t;
      q = closestOnSegment(px, py, sb.ax, sb.ay, sb.bx, sb.by);
      if (dist(px, py, q.x, q.y) < sa.r + sb.r - 0.05) return true;
    }
    return false;
  }

  function circleSlotOverlap(circle, slot) {
    var sp = slotSpine(slot);
    var q = closestOnSegment(circle.x, circle.y, sp.ax, sp.ay, sp.bx, sp.by);
    return dist(circle.x, circle.y, q.x, q.y) < circle.d / 2 + sp.r - 0.05;
  }

  function holeArea(h) {
    if (h.kind === 'slot') {
      var r = h.w / 2;
      var straight = Math.max(0, h.l - h.w);
      return straight * h.w + Math.PI * r * r;
    }
    var rr = h.d / 2;
    return Math.PI * rr * rr;
  }

  function outlineArea(blank, state) {
    var L = blank.length, W = blank.developed;
    var c = cornerLimit(blank, state);
    var area = L * W;
    if (c >= 0.05) {
      if (state.cornerMode === 'chamfer') area -= 2 * c * c;
      else area -= (4 - Math.PI) * c * c;
    }
    return area;
  }

  function patternCentre(p, blank) {
    var cx = p.centreX === '' || p.centreX == null ? blank.length / 2 : num(p.centreX, blank.length / 2);
    var cy = p.centreY === '' || p.centreY == null ? blank.developed / 2 : num(p.centreY, blank.developed / 2);
    return { x: cx, y: cy };
  }

  function makeHoles(state, blank) {
    var holes = [];
    var patterns = state.patterns || [];
    patterns.forEach(function (p, pi) {
      var tag = 'P' + (pi + 1);
      var c = patternCentre(p, blank);
      if (p.type === 'iec') {
        var fr = D.frameById(p.frame) || D.IEC_FRAMES[0];
        var dia = num(p.holeDia, fr.K);
        var alongX = p.orient !== 'A-width';
        var spanX = alongX ? fr.A : fr.B;
        var spanY = alongX ? fr.B : fr.A;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s, i) {
          holes.push({
            kind: 'circle', x: c.x + s[0] * spanX / 2, y: c.y + s[1] * spanY / 2,
            d: dia, pattern: tag, index: i + 1, role: 'iec',
            frame: fr.id, warnFrame: !fr.preferred
          });
        });
      } else if (p.type === 'grid') {
        var nx = Math.max(1, Math.round(num(p.nx, 2)));
        var ny = Math.max(1, Math.round(num(p.ny, 2)));
        var px = num(p.pitchX, 50), py = num(p.pitchY, 50);
        var diaG = Math.max(0.5, num(p.holeDia, 12));
        var i, j, n = 0;
        for (j = 0; j < ny; j++) {
          for (i = 0; i < nx; i++) {
            n++;
            holes.push({
              kind: 'circle',
              x: c.x + (i - (nx - 1) / 2) * px,
              y: c.y + (j - (ny - 1) / 2) * py,
              d: diaG, pattern: tag, index: n, role: 'grid'
            });
          }
        }
      } else if (p.type === 'pcd') {
        var nH = Math.max(1, Math.round(num(p.count, 4)));
        var pcd = Math.max(1, num(p.pcd, 100));
        var diaP = Math.max(0.5, num(p.holeDia, 12));
        var start = num(p.startAngle, 45) * Math.PI / 180;
        for (var k = 0; k < nH; k++) {
          var ang = start + (k / nH) * Math.PI * 2;
          holes.push({
            kind: 'circle',
            x: c.x + (pcd / 2) * Math.cos(ang),
            y: c.y + (pcd / 2) * Math.sin(ang),
            d: diaP, pattern: tag, index: k + 1, role: 'pcd'
          });
        }
      } else if (p.type === 'slots') {
        var inset = Math.max(0, num(p.inset, 20));
        var sw = Math.max(1, num(p.slotW, 14));
        var sl = Math.max(sw, num(p.slotL, 24));
        var count = Math.round(num(p.count, 4));
        var positions = [];
        if (count === 2) {
          positions = [
            { x: inset, y: blank.developed / 2, axis: 'y' },
            { x: blank.length - inset, y: blank.developed / 2, axis: 'y' }
          ];
        } else {
          positions = [
            { x: inset, y: blank.developed / 2, axis: 'y' },
            { x: blank.length - inset, y: blank.developed / 2, axis: 'y' },
            { x: blank.length / 2, y: inset, axis: 'x' },
            { x: blank.length / 2, y: blank.developed - inset, axis: 'x' }
          ];
        }
        positions.forEach(function (pos, i) {
          holes.push({
            kind: 'slot', x: pos.x, y: pos.y, w: sw, l: sl, axis: pos.axis,
            pattern: tag, index: i + 1, role: 'slot'
          });
        });
      }
    });
    return holes;
  }

  function gussetSpec(state) {
    if (state.part !== 'gusset') return null;
    var a = Math.max(5, num(state.gussetA, 80));
    var b = Math.max(5, num(state.gussetB, 80));
    var t = Math.max(0.5, num(state.gussetT, num(state.thickness, 12)));
    var n = Math.max(1, Math.round(num(state.gussetCount, 2)));
    var hole = Math.max(0, num(state.gussetHole, 0));
    return { a: a, b: b, t: t, count: n, hole: hole };
  }

  function gussetArea(g) {
    var area = 0.5 * g.a * g.b;
    if (g.hole > 0) area -= Math.PI * (g.hole / 2) * (g.hole / 2);
    return Math.max(0, area);
  }

  function datumOffset(state, blank) {
    if (state.datum === 'centre') return { x: blank.length / 2, y: blank.developed / 2 };
    return { x: 0, y: 0 };
  }

  function holeCoords(holes, state, blank) {
    var o = datumOffset(state, blank);
    return holes.map(function (h, i) {
      return {
        id: h.pattern + '-' + h.index,
        kind: h.kind,
        x: round(h.x - o.x, 2),
        y: round(h.y - o.y, 2),
        size: h.kind === 'slot' ? (fmt(h.w, 1) + ' × ' + fmt(h.l, 1) + ' slot') : ('Ø' + fmt(h.d, 1)),
        pattern: h.pattern
      };
    });
  }

  function warningsFor(state, blank, holes) {
    var warns = [];
    if (state.part !== 'flat') {
      if (blank.baseFlat < 2) warns.push('Base leg is too short for the inside bend radius and thickness.');
      if (blank.legFlat < 2) warns.push('Upright leg is too short for the inside bend radius and thickness.');
      if (blank.developed < 10) warns.push('Developed blank is too small to cut.');
    }
    var c = cornerLimit(blank, state);
    if (num(state.cornerSize, 0) > c + 0.05) warns.push('Corner size was limited so it fits the blank.');

    holes.forEach(function (h) {
      var inside = h.kind === 'slot' ? slotInside(h, blank, state) : circleInside(h.x, h.y, h.d / 2, blank, state);
      h.offEdge = !inside;
      if (!inside) warns.push(h.pattern + ' hole ' + h.index + ' runs off the plate edge.');
      if (h.warnFrame) warns.push('⚠ IEC frame ' + h.frame + ' is listed as non-preferred for AC induction machines. Verify the motor drawing.');
    });

    for (var i = 0; i < holes.length; i++) {
      for (var j = i + 1; j < holes.length; j++) {
        if (holesOverlap(holes[i], holes[j])) {
          warns.push(holes[i].pattern + '-' + holes[i].index + ' overlaps ' + holes[j].pattern + '-' + holes[j].index + '.');
        }
      }
    }

    if (state.part !== 'flat' && blank.bendY != null) {
      var half = blank.ba / 2 + blank.thickness;
      holes.forEach(function (h) {
        var reach = h.kind === 'slot' ? (h.axis === 'y' ? h.l / 2 : h.w / 2) : h.d / 2;
        if (Math.abs(h.y - blank.bendY) < half + reach) {
          warns.push(h.pattern + ' hole ' + h.index + ' lies in the bend zone. Keep holes clear of the bend.');
        }
      });
    }

    var g = gussetSpec(state);
    if (g && g.hole > 0) {
      var maxHole = Math.min(g.a, g.b) * 0.45;
      if (g.hole > maxHole) warns.push('Gusset hole is large for the gusset legs and may break out.');
    }

    var seen = {};
    return warns.filter(function (w) {
      if (seen[w]) return false;
      seen[w] = true;
      return true;
    });
  }

  function massKg(state, blank, holes) {
    var mat = D.materialById(state.material);
    var area = outlineArea(blank, state);
    holes.forEach(function (h) { area -= holeArea(h); });
    var vol = Math.max(0, area) * blank.thickness;
    var g = gussetSpec(state);
    if (g) vol += gussetArea(g) * g.t * g.count;
    return { kg: vol * mat.density / 1e9, density: mat.density, material: mat, volumeMm3: vol };
  }

  function compute(state) {
    var blank = blankSize(state);
    var outline = outlinePoints(blank, state);
    var holes = makeHoles(state, blank);
    var warns = warningsFor(state, blank, holes);
    var mass = massKg(state, blank, holes);
    var coords = holeCoords(holes, state, blank);
    return {
      blank: blank,
      outline: outline,
      holes: holes,
      warnings: warns,
      mass: mass,
      coords: coords,
      gusset: gussetSpec(state),
      datum: datumOffset(state, blank),
      corner: cornerLimit(blank, state)
    };
  }

  function dxfNum(n) { return (Math.round(n * 1000) / 1000).toString(); }

  function dxfHeader() {
    return '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n';
  }
  function dxfTables() {
    var layers = [
      ['CUT', 7], ['HOLES', 1], ['BEND', 4], ['NOTES', 3], ['GUSSET', 5]
    ];
    var s = '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n' + layers.length + '\n';
    layers.forEach(function (L) {
      s += '0\nLAYER\n2\n' + L[0] + '\n70\n0\n62\n' + L[1] + '\n6\nCONTINUOUS\n';
    });
    s += '0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';
    return s;
  }
  function dxfLine(x1, y1, x2, y2, layer) {
    return '0\nLINE\n8\n' + layer + '\n10\n' + dxfNum(x1) + '\n20\n' + dxfNum(y1) + '\n11\n' + dxfNum(x2) + '\n21\n' + dxfNum(y2) + '\n';
  }
  function dxfCircle(x, y, r, layer) {
    return '0\nCIRCLE\n8\n' + layer + '\n10\n' + dxfNum(x) + '\n20\n' + dxfNum(y) + '\n40\n' + dxfNum(r) + '\n';
  }
  function dxfText(x, y, h, text, layer) {
    return '0\nTEXT\n8\n' + layer + '\n10\n' + dxfNum(x) + '\n20\n' + dxfNum(y) + '\n40\n' + dxfNum(h) + '\n1\n' + String(text).replace(/\n/g, ' ') + '\n';
  }
  function dxfPolyline(points, layer, closed) {
    var s = '0\nPOLYLINE\n8\n' + layer + '\n66\n1\n70\n' + (closed ? 1 : 0) + '\n';
    points.forEach(function (p) {
      s += '0\nVERTEX\n8\n' + layer + '\n10\n' + dxfNum(p.x) + '\n20\n' + dxfNum(p.y) + '\n';
      if (p.bulge) s += '42\n' + dxfNum(p.bulge) + '\n';
    });
    s += '0\nSEQEND\n';
    return s;
  }

  function slotPolyline(slot) {
    var pts = [];
    var hw = slot.w / 2, hl = slot.l / 2;
    var b = Math.tan(Math.PI / 8);
    if (slot.axis !== 'y') {
      pts.push({ x: slot.x - (hl - hw), y: slot.y - hw, bulge: 0 });
      pts.push({ x: slot.x + (hl - hw), y: slot.y - hw, bulge: b });
      pts.push({ x: slot.x + (hl - hw), y: slot.y + hw, bulge: 0 });
      pts.push({ x: slot.x - (hl - hw), y: slot.y + hw, bulge: b });
    } else {
      pts.push({ x: slot.x + hw, y: slot.y - (hl - hw), bulge: 0 });
      pts.push({ x: slot.x + hw, y: slot.y + (hl - hw), bulge: b });
      pts.push({ x: slot.x - hw, y: slot.y + (hl - hw), bulge: 0 });
      pts.push({ x: slot.x - hw, y: slot.y - (hl - hw), bulge: b });
    }
    return pts;
  }

  function buildDxf(state, result) {
    result = result || compute(state);
    var blank = result.blank;
    var s = dxfHeader() + dxfTables();
    s += dxfPolyline(result.outline.points, 'CUT', true);
    result.holes.forEach(function (h) {
      if (h.kind === 'slot') s += dxfPolyline(slotPolyline(h), 'HOLES', true);
      else s += dxfCircle(h.x, h.y, h.d / 2, 'HOLES');
    });
    if (state.part !== 'flat' && blank.bendY != null) {
      s += dxfLine(0, blank.bendY, blank.length, blank.bendY, 'BEND');
      s += dxfText(2, blank.developed + 8, 4, 'NOMINAL FLAT PATTERN — VERIFY BEND ALLOWANCE BEFORE CUTTING', 'NOTES');
      s += dxfText(2, blank.developed + 14, 3.5, 'BA ' + fmt(blank.ba, 2) + ' mm, k=' + D.BEND.kFactor + ', Ri ' + fmt(blank.insideR, 1) + ' mm, t ' + fmt(blank.thickness, 1) + ' mm', 'NOTES');
    }
    if (result.gusset) {
      var g = result.gusset;
      var gap = 20;
      var ox = blank.length + gap;
      for (var i = 0; i < g.count; i++) {
        var oy = i * (g.b + gap);
        s += dxfPolyline([
          { x: ox, y: oy },
          { x: ox + g.a, y: oy },
          { x: ox, y: oy + g.b }
        ], 'GUSSET', true);
        if (g.hole > 0) {
          s += dxfCircle(ox + g.a / 3, oy + g.b / 3, g.hole / 2, 'HOLES');
        }
        s += dxfText(ox, oy - 6, 3.5, 'GUSSET ' + (i + 1) + '  ' + fmt(g.a, 1) + ' x ' + fmt(g.b, 1) + ' x ' + fmt(g.t, 1) + ' mm', 'NOTES');
      }
    }
    s += dxfText(0, -10, 3.5, 'BASEPLATE DXF  mm  DJK  VERIFY BEFORE CUTTING', 'NOTES');
    s += '0\nENDSEC\n0\nEOF\n';
    return s;
  }

  function coordsText(result, state) {
    var datum = state.datum === 'centre' ? 'centreline' : 'bottom-left corner';
    var lines = ['Hole coordinates relative to Datum A (' + datum + '), mm'];
    result.coords.forEach(function (c) {
      lines.push(c.id + '\t' + fmt(c.x, 2) + '\t' + fmt(c.y, 2) + '\t' + c.size);
    });
    return lines.join('\n');
  }

  root.BaseplateLogic = {
    num: num,
    fmt: fmt,
    round: round,
    bendAllowance: bendAllowance,
    blankSize: blankSize,
    compute: compute,
    buildDxf: buildDxf,
    coordsText: coordsText,
    outlineArea: outlineArea,
    holeArea: holeArea,
    pointInOutline: pointInOutline
  };
})(typeof window !== 'undefined' ? window : global);
