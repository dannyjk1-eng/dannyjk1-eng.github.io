/* lk-drawing.js — mechanism drawing from Datum A. Labels stay off the bars,
 * circles and axes. Screen drawing is sized to read on a 412 px phone.
 */
(function (root) {
  'use strict';

  var Lgc = root.LinkageLogic;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var LABEL = 16;

  function text(x, y, t, size, weight, fill, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="' + (weight || 700) +
      '" fill="' + (fill || '#0f172a') + '" text-anchor="' + (anchor || 'middle') +
      '" font-family="Arial, Helvetica, sans-serif">' + esc(t) + '</text>';
  }

  function bounds(pts, pad) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(function (p) {
      if (!p) return;
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    });
    if (!isFinite(minX)) return { minX: -20, minY: -20, maxX: 120, maxY: 80 };
    return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
  }

  function mapper(box, x0, y0, w, h, align) {
    var sx = w / Math.max(1, box.maxX - box.minX);
    var sy = h / Math.max(1, box.maxY - box.minY);
    var s = Math.min(sx, sy);
    var ox = x0 + (w - (box.maxX - box.minX) * s) / 2 - box.minX * s;
    var oy = align === 'top'
      ? y0 + box.maxY * s
      : y0 + (h + (box.maxY - box.minY) * s) / 2 + box.minY * s;
    return {
      s: s,
      X: function (mm) { return ox + mm * s; },
      Y: function (mm) { return oy - mm * s; }
    };
  }

  function bar(map, a, b, fill, stroke, w) {
    return '<line x1="' + map.X(a.x) + '" y1="' + map.Y(a.y) + '" x2="' + map.X(b.x) + '" y2="' + map.Y(b.y) +
      '" stroke="' + stroke + '" stroke-width="' + (w + 3) + '" stroke-linecap="round"/>' +
      '<line x1="' + map.X(a.x) + '" y1="' + map.Y(a.y) + '" x2="' + map.X(b.x) + '" y2="' + map.Y(b.y) +
      '" stroke="' + fill + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }

  function pin(map, p) {
    return '<circle cx="' + map.X(p.x) + '" cy="' + map.Y(p.y) + '" r="6.5" fill="#fff" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="' + map.X(p.x) + '" cy="' + map.Y(p.y) + '" r="2.4" fill="#0f172a"/>';
  }

  function pinLabel(map, p, name, dx, dy) {
    return text(map.X(p.x) + dx, map.Y(p.y) + dy, name, LABEL, 800, '#0f172a');
  }

  function pathD(map, pts, close) {
    if (!pts.length) return '';
    var d = 'M' + map.X(pts[0].x) + ',' + map.Y(pts[0].y);
    for (var i = 1; i < pts.length; i++) d += ' L' + map.X(pts[i].x) + ',' + map.Y(pts[i].y);
    return close ? d + ' Z' : d;
  }

  function angleArcPx(map, cx, cy, rPx, a0, a1, col, label, labelR) {
    var x0 = map.X(cx) + rPx * Math.cos(a0 * Math.PI / 180);
    var y0 = map.Y(cy) - rPx * Math.sin(a0 * Math.PI / 180);
    var x1 = map.X(cx) + rPx * Math.cos(a1 * Math.PI / 180);
    var y1 = map.Y(cy) - rPx * Math.sin(a1 * Math.PI / 180);
    var sweep = ((a1 - a0) % 360 + 360) % 360;
    if (sweep > 180) {
      var tmp = a0; a0 = a1; a1 = tmp; sweep = 360 - sweep;
      x0 = map.X(cx) + rPx * Math.cos(a0 * Math.PI / 180);
      y0 = map.Y(cy) - rPx * Math.sin(a0 * Math.PI / 180);
      x1 = map.X(cx) + rPx * Math.cos(a1 * Math.PI / 180);
      y1 = map.Y(cy) - rPx * Math.sin(a1 * Math.PI / 180);
    }
    var mid = a0 + sweep / 2;
    var lr = labelR == null ? rPx + 14 : labelR;
    var lx = map.X(cx) + lr * Math.cos(mid * Math.PI / 180);
    var ly = map.Y(cy) - lr * Math.sin(mid * Math.PI / 180);
    return '<path d="M' + x0 + ',' + y0 + ' A' + rPx + ',' + rPx + ' 0 0 0 ' + x1 + ',' + y1 +
      '" fill="none" stroke="' + col + '" stroke-width="1.6"/>' +
      (label ? text(lx, ly + 4, label, LABEL, 800, col) : '');
  }

  function screenAngle(map, from, to) {
    return Math.atan2(map.Y(to.y) - map.Y(from.y), map.X(to.x) - map.X(from.x));
  }

  function angleDelta(a0, a1) {
    var d = a1 - a0;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function distToSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function labelSamples(c, hw, hh) {
    var cy = c.y - 4;
    return [
      [c.x, cy],
      [c.x - hw, cy], [c.x + hw, cy],
      [c.x, cy - hh], [c.x, cy + hh],
      [c.x - hw * 0.7, cy - hh * 0.7], [c.x + hw * 0.7, cy - hh * 0.7],
      [c.x - hw * 0.7, cy + hh * 0.7], [c.x + hw * 0.7, cy + hh * 0.7]
    ];
  }

  function pickLabel(cands, bars, circles, frame, occupied, opt) {
    var best = cands[0], bestScore = -Infinity;
    occupied = occupied || [];
    opt = opt || {};
    var hw = opt.hw || 16;
    var hh = opt.hh || 8;
    var barClear = opt.barClear || 10;
    cands.forEach(function (c) {
      var score = 0;
      var samples = labelSamples(c, hw, hh);
      if (c.x - hw < frame.l || c.x + hw > frame.r || c.y - hh < frame.t || c.y > frame.b) score -= 120;
      bars.forEach(function (b) {
        var nearest = Infinity;
        samples.forEach(function (s) {
          var d = distToSeg(s[0], s[1], b[0], b[1], b[2], b[3]);
          if (d < nearest) nearest = d;
        });
        if (nearest < barClear) score -= 70 + (barClear - nearest) * 3;
      });
      circles.forEach(function (cir) {
        samples.forEach(function (s) {
          var d = Math.hypot(s[0] - cir.x, s[1] - cir.y);
          if (Math.abs(d - cir.r) < 12) score -= 28;
          if (cir.outside && d < cir.r + 10) score -= 22;
        });
      });
      occupied.forEach(function (p) {
        var d = Math.hypot(c.x - p.x, (c.y - 4) - (p.y - 4));
        var need = (p.r || 26);
        if (d < need) score -= 55 + (need - d);
      });
      score -= Math.hypot(c.x - c.ox, c.y - c.oy) * 0.04;
      if (score > bestScore) { bestScore = score; best = c; }
    });
    return best;
  }

  function ringCands(cx, cy, dists, steps, startAng) {
    var out = [];
    dists.forEach(function (dist) {
      for (var k = 0; k < steps; k++) {
        var ang = (startAng || 0) + k * (Math.PI * 2 / steps);
        out.push({
          x: cx + dist * Math.cos(ang),
          y: cy - dist * Math.sin(ang) + 4,
          ox: cx, oy: cy
        });
      }
    });
    return out;
  }

  function nearestBar(lab, bars) {
    var best = Infinity, hit = null;
    bars.forEach(function (b) {
      var d = distToSeg(lab.x, lab.y - 4, b[0], b[1], b[2], b[3]);
      if (d < best) { best = d; hit = b; }
    });
    return { d: best, bar: hit };
  }

  function nudgeOffBars(lab, bars, minD, frame) {
    var near = nearestBar(lab, bars);
    if (!near.bar || near.d >= minD) return lab;
    var b = near.bar;
    var mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
    var dx = lab.x - mx, dy = (lab.y - 4) - my;
    var len = Math.hypot(dx, dy) || 1;
    var moved = {
      x: lab.x + (minD - near.d + 6) * dx / len,
      y: lab.y + (minD - near.d + 6) * dy / len,
      ox: lab.ox, oy: lab.oy
    };
    if (frame) {
      moved.x = Math.max(frame.l + 12, Math.min(frame.r - 12, moved.x));
      moved.y = Math.max(frame.t + 10, Math.min(frame.b, moved.y));
    }
    return moved;
  }

  function datumMark(map, targetX, targetY) {
    var x = targetX, y = targetY;
    var boxX = 34;
    return '<line x1="' + (boxX + 14) + '" y1="' + y + '" x2="' + (x - 10) + '" y2="' + y +
      '" stroke="#111827" stroke-width="1.4"/>' +
      '<path d="M' + (x - 10) + ',' + y + ' L' + (x - 19) + ',' + (y - 4.5) + ' L' + (x - 19) + ',' + (y + 4.5) + ' Z" fill="#111827"/>' +
      '<rect x="' + (boxX - 13) + '" y="' + (y - 13) + '" width="26" height="26" fill="#fff" stroke="#111827" stroke-width="1.8"/>' +
      text(boxX, y + 5, 'A', LABEL, 800, '#111827') +
      text(8, y + 28, 'DATUM A', LABEL, 800, '#111827', 'start');
  }

  function axes(map, ox, oy, clearR, opt) {
    opt = opt || {};
    var x = map.X(ox), y = map.Y(oy);
    var r = Math.max(28, clearR || 28);
    var xLabX = opt.xLabX != null ? opt.xLabX : x + r + 10;
    var xLabY = opt.xLabY != null ? opt.xLabY : y + 18;
    var yLabX = opt.yLabX != null ? opt.yLabX : x - 14;
    var yLabY = opt.yLabY != null ? opt.yLabY : y - r - 12;
    return '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 18) + '" y2="' + y + '" stroke="#0d9488" stroke-width="2"/>' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 18) + '" stroke="#0d9488" stroke-width="2"/>' +
      text(xLabX, xLabY, 'X', LABEL, 800, '#0d9488') +
      text(yLabX, yLabY, 'Y', LABEL, 800, '#0d9488');
  }

  function pivotFoot(cx, top, baseTop) {
    return '<path d="M' + cx + ',' + top + ' L' + (cx - 11) + ',' + baseTop + ' L' + (cx + 11) + ',' + baseTop +
      ' Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4"/>';
  }

  function rockerLimits(result, state) {
    var L = result.lengths;
    var branch = state && state.flip === 'crossed' ? -1 : 1;
    var minA = Infinity, maxA = -Infinity, minP = null, maxP = null;
    var start = result.range && !result.range.full ? result.range.min : 0;
    var end = result.range && !result.range.full ? result.range.max : 360;
    var prev = null;
    for (var th = start; th <= end + 1e-9; th += 2) {
      var pose = Lgc.fourBarPose(L.ground, L.crank, L.coupler, L.rocker, th, branch);
      if (!pose.ok) continue;
      var ang = Math.atan2(pose.p3.y - pose.p4.y, pose.p3.x - pose.p4.x) * 180 / Math.PI;
      if (prev != null) {
        while (ang - prev > 180) ang -= 360;
        while (prev - ang > 180) ang += 360;
      }
      prev = ang;
      if (ang < minA) { minA = ang; minP = pose.p3; }
      if (ang > maxA) { maxA = ang; maxP = pose.p3; }
    }
    return { minA: minA, maxA: maxA, minP: minP, maxP: maxP };
  }

  function sliderExtents(result, state) {
    var L = result.lengths;
    var branch = state && state.csFlip === 'crossed' ? -1 : 1;
    var xs = [];
    var start = result.range && !result.range.full ? result.range.min : 0;
    var end = result.range && !result.range.full ? result.range.max : 360;
    for (var th = start; th <= end + 1e-9; th += 2) {
      var pose = Lgc.sliderPose(L.crank, L.rod, L.offset, th, branch);
      if (pose.ok) xs.push(pose.p3.x);
    }
    if (!xs.length) return { min: result.pose.p3.x - 20, max: result.pose.p3.x + 20 };
    return { min: Math.min.apply(null, xs), max: Math.max.apply(null, xs) };
  }

  function fourBarPoints(result, state) {
    var pts = [];
    var pose = result.pose;
    var L = result.lengths;
    pts.push(pose.p1, pose.p2, pose.p3, pose.p4, result.C);
    (result.path || []).forEach(function (p) { pts.push(p); });
    pts.push({ x: L.crank + 36, y: 0 }, { x: -L.crank - 36, y: 0 });
    pts.push({ x: 0, y: L.crank + 28 }, { x: 0, y: -L.crank - 36 });
    if (result.C) pts.push({ x: result.C.x, y: result.C.y + 18 });
    pts.push({ x: L.ground + 52, y: 0 }, { x: L.ground + 36, y: -L.crank - 10 });
    pts.push({ x: -L.crank - 22, y: 18 }, { x: 36, y: 18 });
    pts.push({ x: 0, y: -L.crank - 10 }, { x: L.ground + 20, y: -28 });
    var lim = rockerLimits(result, state);
    if (lim.minP) pts.push(lim.minP);
    if (lim.maxP) pts.push(lim.maxP);
    return pts;
  }

  function sliderPoints(result, state) {
    var pts = [];
    var pose = result.pose;
    var L = result.lengths;
    var ext = sliderExtents(result, state);
    pts.push(pose.p1, pose.p2, pose.p3);
    pts.push({ x: L.crank + 22, y: 0 }, { x: -L.crank - 22, y: 0 }, { x: 0, y: L.crank + 28 }, { x: 0, y: -L.crank - 16 });
    pts.push({ x: -L.crank - 18, y: 14 }, { x: 28, y: 14 });
    pts.push({ x: ext.min, y: L.offset }, { x: ext.max, y: L.offset });
    pts.push({ x: ext.min - 8, y: L.offset - 28 }, { x: ext.max + 22, y: L.offset + 32 });
    return pts;
  }

  function bellPoints(result) {
    var pts = [];
    var pose = result.pose;
    var L = result.lengths;
    var swing = result.swing || 0;
    var t0 = result.theta || 0;
    pts.push(pose.p1, pose.p2, pose.p3);
    pts.push({ x: pose.p3.x, y: pose.p3.y + 8 }, { x: pose.p2.x + 28, y: pose.p2.y });
    pts.push({ x: 0, y: 0 }, { x: -16, y: 0 }, { x: 0, y: -22 }, { x: L.inArm + 36, y: -22 });
    [t0, t0 + swing].forEach(function (ang) {
      var t = ang * Math.PI / 180;
      var arm = L.arm * Math.PI / 180;
      pts.push({ x: L.inArm * Math.cos(t), y: L.inArm * Math.sin(t) });
      pts.push({ x: L.outArm * Math.cos(t + arm), y: L.outArm * Math.sin(t + arm) });
    });
    return pts;
  }

  function drawFourBar(result, map, fab, state, view) {
    view = view || { l: 16, r: 384, t: 56, b: 340, W: 400, H: 376 };
    var o = [];
    var pose = result.pose;
    var w = Math.max(9, Math.min(16, fab.width * map.s * 0.65));
    var baseTop = map.Y(0) + 18;
    var baseBot = baseTop + 20;
    o.push('<circle cx="' + map.X(0) + '" cy="' + map.Y(0) + '" r="' + (result.lengths.crank * map.s) +
      '" fill="none" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="6 4"/>');
    if (result.path && result.path.length) {
      o.push('<path d="' + pathD(map, result.path, result.range.full) +
        '" fill="none" stroke="#7c3aed" stroke-width="1.7" stroke-dasharray="7 4"/>');
    }
    var lim = rockerLimits(result, state);
    if (lim.minP && lim.maxP && isFinite(lim.minA) && isFinite(lim.maxA)) {
      o.push('<line x1="' + map.X(pose.p4.x) + '" y1="' + map.Y(pose.p4.y) + '" x2="' + map.X(lim.minP.x) +
        '" y2="' + map.Y(lim.minP.y) + '" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="4 3"/>');
      o.push('<line x1="' + map.X(pose.p4.x) + '" y1="' + map.Y(pose.p4.y) + '" x2="' + map.X(lim.maxP.x) +
        '" y2="' + map.Y(lim.maxP.y) + '" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="4 3"/>');
      var arcR = result.lengths.rocker * map.s + 10;
      var a1 = lim.minA, a2 = lim.maxA;
      var xA = map.X(pose.p4.x) + arcR * Math.cos(a1 * Math.PI / 180);
      var yA = map.Y(pose.p4.y) - arcR * Math.sin(a1 * Math.PI / 180);
      var xB = map.X(pose.p4.x) + arcR * Math.cos(a2 * Math.PI / 180);
      var yB = map.Y(pose.p4.y) - arcR * Math.sin(a2 * Math.PI / 180);
      var sweep = ((a2 - a1) % 360 + 360) % 360;
      o.push('<path d="M' + xA + ',' + yA + ' A' + arcR + ',' + arcR + ' 0 ' + (sweep > 180 ? 1 : 0) +
        ' 0 ' + xB + ',' + yB + '" fill="none" stroke="#0f766e" stroke-width="1.3" stroke-dasharray="5 3"/>');
    }
    o.push('<rect x="' + (map.X(0) - 22) + '" y="' + baseTop + '" width="' + (map.X(result.lengths.ground) - map.X(0) + 44) +
      '" height="20" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.4"/>');
    o.push(text((map.X(0) + map.X(result.lengths.ground)) / 2 + 10, baseTop + 15, 'GROUND ' + Lgc.fmt(result.lengths.ground, 0), LABEL, 800, '#1e293b'));
    o.push(pivotFoot(map.X(0), map.Y(0) + 7, baseTop));
    o.push(pivotFoot(map.X(result.lengths.ground), map.Y(0) + 7, baseTop));
    o.push('<polygon points="' + map.X(pose.p2.x) + ',' + map.Y(pose.p2.y) + ' ' + map.X(pose.p3.x) + ',' + map.Y(pose.p3.y) +
      ' ' + map.X(result.C.x) + ',' + map.Y(result.C.y) + '" fill="#fef3c7" fill-opacity="0.55" stroke="#b45309" stroke-width="1.2"/>');
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p2, pose.p3, '#fde68a', '#b45309', w));
    o.push(bar(map, pose.p3, pose.p4, '#ccfbf1', '#0f766e', w));
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3)); o.push(pin(map, pose.p4));
    o.push('<circle cx="' + map.X(result.C.x) + '" cy="' + map.Y(result.C.y) + '" r="4.5" fill="#7c3aed" stroke="#fff" stroke-width="1.4"/>');
    var crankPxNow = result.lengths.crank * map.s;
    var crankR = Math.min(22, crankPxNow * 0.38);
    o.push(angleArcPx(map, 0, 0, crankR, 0, result.theta, '#1d4ed8', '', crankR));
    var th = ((result.theta % 360) + 360) % 360;
    var crankLeft = th > 140 && th < 220;
    var nearTop = th > 65 && th < 115;
    var nearBottom = th > 245 && th < 295;
    var angLab;
    if (crankLeft) {
      angLab = { x: map.X(0) + crankPxNow + 28, y: map.Y(0) - 18 };
      o.push(text(angLab.x, angLab.y, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'start'));
    } else if (nearTop) {
      angLab = { x: map.X(0) - crankPxNow - 22, y: map.Y(0) - 28 };
      o.push(text(angLab.x, angLab.y, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'end'));
    } else if (nearBottom) {
      angLab = { x: map.X(0) - crankPxNow - 8, y: map.Y(0) - 26 };
      o.push(text(angLab.x, angLab.y, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'end'));
    } else {
      var labA = (th < 35 ? 125 : 78) * Math.PI / 180;
      var labR = crankPxNow + 26;
      angLab = { x: map.X(0) + labR * Math.cos(labA), y: map.Y(0) - labR * Math.sin(labA) + 4 };
      o.push(text(angLab.x, angLab.y, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8'));
    }
    var aBA = Math.atan2(pose.p2.y - pose.p3.y, pose.p2.x - pose.p3.x) * 180 / Math.PI;
    var aBO = Math.atan2(pose.p4.y - pose.p3.y, pose.p4.x - pose.p3.x) * 180 / Math.PI;
    var muR = 15;
    o.push(angleArcPx(map, pose.p3.x, pose.p3.y, muR, aBA, aBO, '#b45309', '', muR));
    var p3x = map.X(pose.p3.x), p3y = map.Y(pose.p3.y);
    var aCoupler = screenAngle(map, pose.p3, pose.p2);
    var aRocker = screenAngle(map, pose.p3, pose.p4);
    var muMid = aCoupler + angleDelta(aCoupler, aRocker) / 2;
    var bars = [
      [map.X(pose.p1.x), map.Y(pose.p1.y), map.X(pose.p2.x), map.Y(pose.p2.y)],
      [map.X(pose.p2.x), map.Y(pose.p2.y), map.X(pose.p3.x), map.Y(pose.p3.y)],
      [map.X(pose.p3.x), map.Y(pose.p3.y), map.X(pose.p4.x), map.Y(pose.p4.y)],
      [map.X(pose.p2.x), map.Y(pose.p2.y), map.X(result.C.x), map.Y(result.C.y)],
      [map.X(0) - 22, baseTop, map.X(result.lengths.ground) + 22, baseTop],
      [map.X(0) - 22, baseBot, map.X(result.lengths.ground) + 22, baseBot],
      [map.X(0) - 22, baseTop + 10, map.X(result.lengths.ground) + 22, baseTop + 10]
    ];
    if (lim.minP && lim.maxP) {
      bars.push([map.X(pose.p4.x), map.Y(pose.p4.y), map.X(lim.minP.x), map.Y(lim.minP.y)]);
      bars.push([map.X(pose.p4.x), map.Y(pose.p4.y), map.X(lim.maxP.x), map.Y(lim.maxP.y)]);
    }
    var circles = [{ x: map.X(0), y: map.Y(0), r: crankPxNow, outside: true }];
    var frame = { l: 18, r: 386, t: 58, b: baseBot + 36 };
    var muCands = [];
    [34, 46, 58, 70].forEach(function (dist) {
      muCands.push({ x: p3x + dist * Math.cos(muMid), y: p3y + dist * Math.sin(muMid) + 4, ox: p3x, oy: p3y });
      muCands.push({ x: p3x + dist * Math.cos(muMid + Math.PI), y: p3y + dist * Math.sin(muMid + Math.PI) + 4, ox: p3x, oy: p3y });
      muCands.push({ x: p3x + dist * Math.cos(muMid + 0.45), y: p3y + dist * Math.sin(muMid + 0.45) + 4, ox: p3x, oy: p3y });
      muCands.push({ x: p3x + dist * Math.cos(muMid - 0.45), y: p3y + dist * Math.sin(muMid - 0.45) + 4, ox: p3x, oy: p3y });
    });
    var muFrame = { l: view.l + 8, r: view.r - 8, t: view.t + 4, b: Math.min(view.b, baseBot + 8) };
    var muLab = pickLabel(muCands, bars, circles, muFrame, [
      { x: p3x + 18, y: p3y - 14, r: 28 }
    ], { hw: 30, hh: 9, barClear: 22 });
    muLab = nudgeOffBars(muLab, bars, 34, muFrame);
    if (nearestBar(muLab, bars).d < 30 || muLab.y < view.t + 14) {
      muLab = pickLabel(muCands.concat([
        { x: p3x - 46, y: p3y + 28, ox: p3x, oy: p3y },
        { x: p3x - 58, y: p3y + 8, ox: p3x, oy: p3y },
        { x: (map.X(pose.p2.x) + p3x) / 2, y: (map.Y(pose.p2.y) + p3y) / 2 + 26, ox: p3x, oy: p3y }
      ]), bars, circles, muFrame, [
        { x: p3x + 18, y: p3y - 14, r: 28 }
      ], { hw: 30, hh: 9, barClear: 20 });
      muLab = nudgeOffBars(muLab, bars, 30, muFrame);
    }
    var couplerBar = bars[1];
    var rockerBar = bars[2];
    var couplerTop = [map.X(result.C.x), map.Y(result.C.y), p3x, p3y];
    var couplerSide = bars[3];
    function muClear(lab) {
      var samples = labelSamples(lab, 28, 9);
      var dC = Infinity, dR = Infinity, dT = Infinity, dS = Infinity, dK = Infinity, dG = Infinity;
      samples.forEach(function (s) {
        dC = Math.min(dC, distToSeg(s[0], s[1], couplerBar[0], couplerBar[1], couplerBar[2], couplerBar[3]));
        dR = Math.min(dR, distToSeg(s[0], s[1], rockerBar[0], rockerBar[1], rockerBar[2], rockerBar[3]));
        dT = Math.min(dT, distToSeg(s[0], s[1], couplerTop[0], couplerTop[1], couplerTop[2], couplerTop[3]));
        dS = Math.min(dS, distToSeg(s[0], s[1], couplerSide[0], couplerSide[1], couplerSide[2], couplerSide[3]));
        dK = Math.min(dK, distToSeg(s[0], s[1], bars[0][0], bars[0][1], bars[0][2], bars[0][3]));
        dG = Math.min(dG, distToSeg(s[0], s[1], bars[6][0], bars[6][1], bars[6][2], bars[6][3]));
      });
      var dP = Math.hypot(lab.x - p3x, (lab.y - 4) - p3y);
      var dCpt = Math.hypot(lab.x - map.X(result.C.x), (lab.y - 4) - map.Y(result.C.y));
      var dLim = Infinity;
      if (lim.minP && lim.maxP) {
        samples.forEach(function (s) {
          dLim = Math.min(dLim, distToSeg(s[0], s[1], map.X(pose.p4.x), map.Y(pose.p4.y), map.X(lim.minP.x), map.Y(lim.minP.y)));
          dLim = Math.min(dLim, distToSeg(s[0], s[1], map.X(pose.p4.x), map.Y(pose.p4.y), map.X(lim.maxP.x), map.Y(lim.maxP.y)));
        });
      }
      var dPath = Infinity;
      if (result.path && result.path.length > 1) {
        samples.forEach(function (s) {
          for (var pi = 1; pi < result.path.length; pi++) {
            dPath = Math.min(dPath, distToSeg(
              s[0], s[1],
              map.X(result.path[pi - 1].x), map.Y(result.path[pi - 1].y),
              map.X(result.path[pi].x), map.Y(result.path[pi].y)
            ));
          }
        });
      }
      var inFrame = lab.x > muFrame.l + 28 && lab.x < muFrame.r - 28 && lab.y > muFrame.t + 12 && lab.y < muFrame.b;
      var dP1 = Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0));
      var dCircle = Infinity;
      samples.forEach(function (s) {
        dCircle = Math.min(dCircle, Math.abs(Math.hypot(s[0] - map.X(0), s[1] - map.Y(0)) - crankPxNow));
      });
      var dAng = Math.hypot(lab.x - angLab.x, lab.y - angLab.y);
      var dP3lab = Math.hypot(lab.x - (p3x + 18), lab.y - (p3y - 14));
      return inFrame && dC >= 16 && dR >= 14 && dT >= 14 && dS >= 14 && dK >= 16 && dG >= 16 && dLim >= 14 && dPath >= 12 && dP >= 42 && dP1 >= 36 && dCpt >= 28 && dCircle >= 16 && dAng >= 36 && dP3lab >= 28;
    }
    if (!muClear(muLab)) {
      var muTry = [];
      var cNx = -Math.sin(aCoupler), cNy = Math.cos(aCoupler);
      var midCx = (map.X(pose.p2.x) + p3x) / 2, midCy = (map.Y(pose.p2.y) + p3y) / 2;
      [36, 48, 60].forEach(function (dist) {
        muTry.push({ x: p3x + dist * Math.cos(muMid), y: p3y + dist * Math.sin(muMid) + 4 });
        muTry.push({ x: p3x + dist * Math.cos(muMid + Math.PI), y: p3y + dist * Math.sin(muMid + Math.PI) + 4 });
        muTry.push({ x: midCx + dist * cNx, y: midCy + dist * cNy + 4 });
        muTry.push({ x: midCx - dist * cNx, y: midCy - dist * cNy + 4 });
        muTry.push({ x: p3x - dist, y: p3y + 18 });
        muTry.push({ x: p3x - dist, y: p3y - 18 });
        muTry.push({ x: p3x + dist, y: p3y + 22 });
        muTry.push({ x: midCx, y: midCy + dist + 4 });
        muTry.push({ x: midCx, y: midCy - dist + 4 });
        muTry.push({ x: (map.X(result.C.x) + p3x) / 2, y: (map.Y(result.C.y) + p3y) / 2 + dist + 4 });
        muTry.push({ x: (map.X(result.C.x) + p3x) / 2, y: (map.Y(result.C.y) + p3y) / 2 - dist + 4 });
      });
      var found = muTry.find(muClear);
      if (found) muLab = found;
      else {
        var bestMu = null, bestMuScore = -Infinity;
        for (var mx = muFrame.l + 32; mx <= muFrame.r - 32; mx += 8) {
          for (var my = muFrame.t + 16; my <= muFrame.b - 8; my += 8) {
            var trialMu = { x: mx, y: my };
            if (!muClear(trialMu)) continue;
            var muScore = -Math.hypot(mx - p3x, my - p3y);
            if (muScore > bestMuScore) { bestMuScore = muScore; bestMu = trialMu; }
          }
        }
        if (bestMu) muLab = bestMu;
        else {
          var looseMu = null, looseScore = -Infinity;
          for (var lx = muFrame.l + 32; lx <= muFrame.r - 32; lx += 8) {
            for (var ly = muFrame.t + 16; ly <= muFrame.b - 8; ly += 8) {
              var loose = { x: lx, y: ly };
              var looseSamples = labelSamples(loose, 28, 9);
              var looseC = Infinity, looseP = Math.hypot(lx - p3x, (ly - 4) - p3y);
              looseSamples.forEach(function (s) {
                looseC = Math.min(looseC, distToSeg(s[0], s[1], couplerBar[0], couplerBar[1], couplerBar[2], couplerBar[3]));
              });
              if (looseC < 16 || looseP < 36) continue;
              var looseScoreNow = looseC + looseP * 0.2 - Math.hypot(lx - p3x, ly - p3y) * 0.05;
              if (looseScoreNow > looseScore) { looseScore = looseScoreNow; looseMu = loose; }
            }
          }
          if (looseMu) muLab = looseMu;
        }
      }
    }
    o.push(text(muLab.x, muLab.y, 'μ ' + Lgc.fmt(result.mu, 0) + '°', LABEL, 800, '#92400e'));
    var p2ang = Math.atan2(pose.p2.y - pose.p1.y, pose.p2.x - pose.p1.x);
    var p2sx = map.X(pose.p2.x), p2sy = map.Y(pose.p2.y);
    var p1Lab = {
      x: Math.max(48, map.X(0) - 10),
      y: map.Y(0) + crankPxNow + 20
    };
    if (th > 230 && th < 310) {
      p1Lab = { x: map.X(0) + 34, y: baseBot + 18 };
    }
    var p2Frame = { l: view.l + 40, r: view.r - 8, t: view.t, b: Math.min(view.b + 8, baseBot + 34) };
    var p2Circles = [{ x: map.X(0), y: map.Y(0), r: crankPxNow + 10, outside: true }];
    var p2Lab = pickLabel(
      ringCands(p2sx, p2sy, [30, 38, 46], 16, p2ang),
      bars,
      p2Circles,
      p2Frame,
      [angLab, p1Lab, { x: p2sx, y: p2sy, r: 24 }, { x: muLab.x, y: muLab.y, r: 34 }, { x: map.X(result.C.x), y: map.Y(result.C.y) - 12, r: 22 }],
      { hw: 13, hh: 8, barClear: 22 }
    );
    if (Math.hypot(p2Lab.x - angLab.x, p2Lab.y - angLab.y) < 30 || Math.hypot(p2Lab.x - p1Lab.x, p2Lab.y - p1Lab.y) < 28) {
      p2Lab = { x: p2sx + 30, y: p2sy + 22, ox: p2sx, oy: p2sy };
      p2Lab = nudgeOffBars(p2Lab, bars, 24, p2Frame);
    }
    if (Math.hypot(p2Lab.x - p2sx, (p2Lab.y - 4) - p2sy) < 22) {
      p2Lab = { x: p2sx + 32, y: p2sy + 16, ox: p2sx, oy: p2sy };
      p2Lab = nudgeOffBars(p2Lab, bars, 22, p2Frame);
    }
    if (p2Lab.x < 58 || Math.hypot(p2Lab.x - 28, p2Lab.y - map.Y(0)) < 28) {
      p2Lab = { x: p2sx + 8, y: p2sy - 22, ox: p2sx, oy: p2sy };
      p2Lab = nudgeOffBars(p2Lab, bars, 20, p2Frame);
    }
    if (Math.hypot(p2Lab.x - p2sx, (p2Lab.y - 4) - p2sy) < 26) {
      p2Lab = { x: p2sx + 34, y: p2sy + 12, ox: p2sx, oy: p2sy };
    }
    if (th > 150 && th < 210) {
      p2Lab = { x: p2sx - 6, y: p2sy - 26, ox: p2sx, oy: p2sy };
    }
    if (th > 240 && th < 300) {
      p2Lab = { x: p2sx - 38, y: p2sy + 2, ox: p2sx, oy: p2sy };
      p1Lab = { x: 64, y: map.Y(0) + 50 };
    }
    function p2Outside(lab) {
      var dx = lab.x - map.X(0), dy = (lab.y - 4) - map.Y(0);
      var dist = Math.hypot(dx, dy) || 1;
      if (dist < crankPxNow + 22) {
        lab = {
          x: map.X(0) + (crankPxNow + 26) * dx / dist,
          y: map.Y(0) + (crankPxNow + 26) * dy / dist + 4,
          ox: p2sx, oy: p2sy
        };
      }
      lab.x = Math.max(22, Math.min(p2Frame.r - 12, lab.x));
      lab.y = Math.max(p2Frame.t + 10, Math.min(Math.min(p2Frame.b, view.H - 42), lab.y));
      return lab;
    }
    p2Lab = p2Outside(p2Lab);
    if (Math.hypot(p2Lab.x - map.X(0), (p2Lab.y - 4) - map.Y(0)) < crankPxNow + 18 ||
        Math.hypot(p2Lab.x - 34, (p2Lab.y - 4) - map.Y(0)) < 28 ||
        nearestBar(p2Lab, bars).d < 16) {
      var p2Try = [
        { x: p2sx, y: p2sy - 32 },
        { x: p2sx - 28, y: p2sy - 24 },
        { x: p2sx + 28, y: p2sy - 24 },
        { x: p2sx - 34, y: p2sy + 6 },
        { x: p2sx + 34, y: p2sy + 10 },
        { x: p2sx, y: p2sy + 30 }
      ].map(p2Outside);
      p2Lab = p2Try.find(function (lab) {
        return Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0)) >= crankPxNow + 18 &&
          Math.hypot(lab.x - 34, (lab.y - 4) - map.Y(0)) >= 26 &&
          nearestBar(lab, bars).d >= 14 &&
          Math.hypot(lab.x - angLab.x, lab.y - angLab.y) >= 24;
      }) || p2Lab;
    }
    if (Math.hypot(p2Lab.x - muLab.x, p2Lab.y - muLab.y) < 46) {
      var p2ClearMu = [
        { x: p2sx - 8, y: p2sy - 30 },
        { x: p2sx + 8, y: p2sy + 32 },
        { x: p2sx - 32, y: p2sy + 18 },
        { x: p2sx + 36, y: p2sy - 8 },
        { x: p2sx, y: p2sy + 36 }
      ].map(p2Outside).find(function (lab) {
        return Math.hypot(lab.x - muLab.x, lab.y - muLab.y) >= 46 &&
          Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0)) >= crankPxNow + 16 &&
          nearestBar(lab, bars).d >= 14 &&
          Math.hypot(lab.x - angLab.x, lab.y - angLab.y) >= 24 &&
          lab.y < baseTop - 4;
      });
      if (p2ClearMu) p2Lab = p2ClearMu;
      else p2Lab = { x: p2sx - 6, y: p2sy - 30 };
    }
    o.push(text(p2Lab.x, p2Lab.y, 'P2', LABEL, 800, '#0f172a'));
    var p3Lab = pickLabel(
      ringCands(p3x, p3y, [26, 34, 42], 16, -Math.PI / 2),
      bars,
      circles,
      { l: view.l + 8, r: view.r - 8, t: view.t, b: view.b },
      [
        { x: muLab.x, y: muLab.y, r: 36 },
        { x: p3x, y: p3y, r: 22 },
        { x: p2Lab.x, y: p2Lab.y, r: 24 },
        { x: map.X(pose.p4.x) + 18, y: map.Y(pose.p4.y) - 12, r: 22 }
      ],
      { hw: 14, hh: 8, barClear: 16 }
    );
    if (Math.hypot(p3Lab.x - muLab.x, p3Lab.y - muLab.y) < 42) {
      var p3Away = [
        { x: p3x + 8, y: p3y - 24 },
        { x: p3x + 26, y: p3y - 16 },
        { x: p3x + 24, y: p3y + 8 },
        { x: p3x - 24, y: p3y - 18 },
        { x: p3x, y: p3y - 28 }
      ].find(function (lab) {
        return Math.hypot(lab.x - muLab.x, lab.y - muLab.y) >= 42 &&
          nearestBar(lab, bars).d >= 12 &&
          lab.x > view.l + 12 && lab.x < view.r - 12 && lab.y > view.t + 10;
      });
      if (p3Away) p3Lab = p3Away;
    }
    o.push(text(p3Lab.x, p3Lab.y, 'P3', LABEL, 800, '#0f172a'));
    o.push(pinLabel(map, pose.p4, 'P4', 20, -12));
    o.push(text(p1Lab.x, p1Lab.y, 'P1', LABEL, 800, '#0f172a'));
    var cX = map.X(result.C.x), cY = map.Y(result.C.y);
    var cLab = { x: cX, y: cY - 14 };
    var cCands = [
      { x: cX, y: cY - 16 },
      { x: cX + 18, y: cY - 16 },
      { x: cX - 18, y: cY - 16 },
      { x: cX + 20, y: cY + 6 },
      { x: cX - 20, y: cY + 6 },
      { x: cX, y: cY + 22 },
      { x: cX + 16, y: cY - 26 },
      { x: cX - 16, y: cY - 26 }
    ];
    function cPathDist(lab) {
      var best = Infinity;
      if (!result.path || result.path.length < 2) return best;
      labelSamples(lab, 8, 8).forEach(function (s) {
        for (var ci = 1; ci < result.path.length; ci++) {
          best = Math.min(best, distToSeg(s[0], s[1], map.X(result.path[ci - 1].x), map.Y(result.path[ci - 1].y), map.X(result.path[ci].x), map.Y(result.path[ci].y)));
        }
      });
      return best;
    }
    function cClear(lab) {
      if (lab.x < view.l + 10 || lab.x > view.r - 10 || lab.y < view.t + 8) return false;
      if (Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0)) < crankPxNow + 22) return false;
      if (nearestBar(lab, bars).d < 20) return false;
      if (Math.hypot(lab.x - cX, (lab.y - 4) - cY) < 18) return false;
      if (Math.hypot(lab.x - p2Lab.x, lab.y - p2Lab.y) < 24) return false;
      if (Math.hypot(lab.x - p3Lab.x, lab.y - p3Lab.y) < 24) return false;
      if (Math.hypot(lab.x - muLab.x, lab.y - muLab.y) < 28) return false;
      if (cPathDist(lab) < 16) return false;
      return true;
    }
    cCands = [
      { x: cX - 24, y: cY - 8 },
      { x: cX - 22, y: cY + 10 },
      { x: cX - 8, y: cY - 26 },
      { x: cX + 8, y: cY - 26 },
      { x: cX - 26, y: cY - 20 },
      { x: cX + 24, y: cY - 18 },
      { x: cX, y: cY + 26 },
      { x: cX + 26, y: cY + 8 },
      { x: cX - 28, y: cY + 16 }
    ].concat(cCands);
    cLab = cCands.find(cClear);
    if (!cLab) {
      var cBest = null, cBestScore = -Infinity;
      for (var cxScan = cX - 36; cxScan <= cX + 36; cxScan += 6) {
        for (var cyScan = cY - 36; cyScan <= cY + 30; cyScan += 6) {
          var cTrial = { x: cxScan, y: cyScan };
          var cBar = nearestBar(cTrial, bars).d;
          var cPath = Infinity;
          if (result.path && result.path.length > 1) {
            for (var cj = 1; cj < result.path.length; cj++) {
              cPath = Math.min(cPath, distToSeg(cxScan, cyScan - 4, map.X(result.path[cj - 1].x), map.Y(result.path[cj - 1].y), map.X(result.path[cj].x), map.Y(result.path[cj].y)));
            }
          }
          var cCirc = Math.hypot(cxScan - map.X(0), (cyScan - 4) - map.Y(0)) - crankPxNow;
          var cNear = Math.hypot(cxScan - cX, (cyScan - 4) - cY);
          if (cNear < 16 || cNear > 40 || cxScan < view.l + 10 || cxScan > view.r - 10 || cyScan < view.t + 8) continue;
          var cScore = Math.min(cBar, cPath, Math.max(0, cCirc)) - cNear * 0.15;
          if (cScore > cBestScore) { cBestScore = cScore; cBest = cTrial; }
        }
      }
      cLab = cBest || { x: cX - 18, y: cY - 22 };
    }
    o.push(text(cLab.x, cLab.y, 'C', LABEL, 800, '#6d28d9'));
    var crankPx = result.lengths.crank * map.s;
    var yLab = { x: 26, y: map.Y(0) + 50, ox: map.X(0), oy: map.Y(0) };
    if (Math.hypot(yLab.x - p1Lab.x, yLab.y - p1Lab.y) < 26) {
      yLab = { x: 26, y: Math.min(p1Lab.y + 2, map.Y(0) + 50), ox: map.X(0), oy: map.Y(0) };
    }
    var xLabPos = { x: map.X(0) + crankPx + 28, y: baseBot + 30 };
    if (Math.hypot(xLabPos.x - p1Lab.x, xLabPos.y - p1Lab.y) < 28) {
      xLabPos = { x: map.X(0) + crankPx + 54, y: baseBot + 32 };
    }
    o.push(axes(map, 0, 0, crankPx, {
      xLabX: xLabPos.x,
      xLabY: xLabPos.y,
      yLabX: yLab.x,
      yLabY: yLab.y
    }));
    o.push(datumMark(map, map.X(0), map.Y(0)));
    return o.join('');
  }

  function drawSlider(result, map, fab, state, view) {
    view = view || { l: 16, r: 384, t: 56, b: 198, W: 400, H: 220 };
    var o = [];
    var pose = result.pose;
    var w = Math.max(9, Math.min(16, fab.width * map.s * 0.65));
    var ext = sliderExtents(result, state);
    var yGuide = map.Y(result.lengths.offset);
    o.push('<circle cx="' + map.X(0) + '" cy="' + map.Y(0) + '" r="' + (result.lengths.crank * map.s) +
      '" fill="none" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="6 4"/>');
    o.push('<line x1="' + map.X(ext.min) + '" y1="' + yGuide + '" x2="' + map.X(ext.max) +
      '" y2="' + yGuide + '" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>');
    o.push('<line x1="' + map.X(ext.min) + '" y1="' + (yGuide - 10) + '" x2="' + map.X(ext.min) + '" y2="' + (yGuide + 10) +
      '" stroke="#0f172a" stroke-width="1.4"/>');
    o.push('<line x1="' + map.X(ext.max) + '" y1="' + (yGuide - 10) + '" x2="' + map.X(ext.max) + '" y2="' + (yGuide + 10) +
      '" stroke="#0f172a" stroke-width="1.4"/>');
    var strokeY = Math.min(view.b - 18, yGuide + 36);
    o.push(text((map.X(ext.min) + map.X(ext.max)) / 2, strokeY, 'STROKE ' + Lgc.fmt(result.stroke, 1) + ' mm', LABEL, 800, '#334155'));
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p2, pose.p3, '#fde68a', '#b45309', w));
    var sw = 26, sh = 20;
    o.push('<rect x="' + (map.X(pose.p3.x) - sw / 2) + '" y="' + (map.Y(pose.p3.y) - sh / 2) +
      '" width="' + sw + '" height="' + sh + '" rx="3" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>');
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3));
    var crankPx = result.lengths.crank * map.s;
    var crankR = Math.min(18, crankPx * 0.36);
    o.push(angleArcPx(map, 0, 0, crankR, 0, result.theta, '#1d4ed8', '', crankR));
    var sliderTh = ((result.theta % 360) + 360) % 360;
    if (sliderTh > 150 && sliderTh < 210) {
      o.push(text(map.X(0) + 14, map.Y(0) - crankPx - 14, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'start'));
    } else if (sliderTh > 70 && sliderTh < 120) {
      o.push(text(map.X(0) - 12, map.Y(0) - crankPx - 16, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'end'));
    } else {
      o.push(text(map.X(0) + 10, map.Y(0) - crankPx - 14, Lgc.fmt(result.theta, 0) + '°', LABEL, 800, '#1d4ed8', 'start'));
    }
    var p2ang = Math.atan2(pose.p2.y, pose.p2.x);
    var sliderBars = [
      [map.X(pose.p1.x), map.Y(pose.p1.y), map.X(pose.p2.x), map.Y(pose.p2.y)],
      [map.X(pose.p2.x), map.Y(pose.p2.y), map.X(pose.p3.x), map.Y(pose.p3.y)],
      [map.X(ext.min), yGuide, map.X(ext.max), yGuide]
    ];
    var sliderCircles = [{ x: map.X(0), y: map.Y(0), r: crankPx, outside: true }];
    var angLab = sliderTh > 150 && sliderTh < 210
      ? { x: map.X(0) + 14, y: map.Y(0) - crankPx - 14 }
      : sliderTh > 70 && sliderTh < 120
        ? { x: map.X(0) - 12, y: map.Y(0) - crankPx - 16 }
        : { x: map.X(0) + 10, y: map.Y(0) - crankPx - 14 };
    var p2Lab = pickLabel(
      ringCands(map.X(pose.p2.x), map.Y(pose.p2.y), [26, 34, 42], 16, p2ang),
      sliderBars,
      sliderCircles,
      { l: view.l + 40, r: view.r - 8, t: view.t, b: view.b },
      [angLab, { x: map.X(pose.p3.x), y: map.Y(pose.p3.y) - 18, r: 24 }],
      { hw: 12, hh: 8, barClear: 16 }
    );
    var p2sx = map.X(pose.p2.x), p2sy = map.Y(pose.p2.y);
    if (Math.hypot(p2Lab.x - map.X(0), (p2Lab.y - 4) - map.Y(0)) < crankPx + 18 ||
        Math.hypot(p2Lab.x - 34, (p2Lab.y - 4) - map.Y(0)) < 30) {
      var sliderP2 = [
        { x: p2sx, y: p2sy - 28 },
        { x: p2sx - 26, y: p2sy - 22 },
        { x: p2sx + 26, y: p2sy - 22 },
        { x: p2sx - 30, y: p2sy + 16 },
        { x: p2sx + 30, y: p2sy + 16 }
      ].find(function (lab) {
        return Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0)) >= crankPx + 16 &&
          lab.x > 58 && lab.x < view.r - 12 && lab.y > view.t + 8 &&
          nearestBar(lab, sliderBars).d >= 14;
      });
      if (sliderP2) p2Lab = sliderP2;
    }
    if (nearestBar(p2Lab, sliderBars).d < 28 || p2Lab.x < 74 ||
        (p2Lab.x < map.X(0) + 8 && Math.abs((p2Lab.y - 4) - map.Y(pose.p2.y)) < 22)) {
      var sliderP2b = [
        { x: p2sx + 6, y: p2sy - 30 },
        { x: p2sx + 24, y: p2sy - 28 },
        { x: p2sx - 4, y: p2sy - 30 },
        { x: p2sx + 30, y: p2sy - 18 },
        { x: p2sx + 28, y: p2sy + 24 }
      ].find(function (lab) {
        return Math.hypot(lab.x - map.X(0), (lab.y - 4) - map.Y(0)) >= crankPx + 14 &&
          lab.x > 74 && lab.x < view.r - 12 && lab.y > view.t + 8 &&
          nearestBar(lab, sliderBars).d >= 26 &&
          Math.hypot(lab.x - angLab.x, lab.y - angLab.y) >= 22;
      });
      if (sliderP2b) p2Lab = sliderP2b;
    }
    if (sliderTh > 150 && sliderTh < 210) {
      p2Lab = { x: map.X(pose.p2.x) + 4, y: map.Y(pose.p2.y) - 24 };
    } else if (sliderTh > 240 && sliderTh < 300) {
      p2Lab = { x: map.X(pose.p2.x) - 34, y: map.Y(pose.p2.y) + 4 };
    } else if (sliderTh > 20 && sliderTh < 65) {
      p2Lab = { x: map.X(pose.p2.x) + 28, y: map.Y(pose.p2.y) - 10 };
    }
    o.push(text(p2Lab.x, p2Lab.y, 'P2', LABEL, 800, '#0f172a'));
    o.push(pinLabel(map, pose.p3, 'P3', 0, -18));
    o.push(text(map.X(0) + (sliderTh > 240 && sliderTh < 300 ? 28 : 0), map.Y(0) + crankPx + 18, 'P1', LABEL, 800, '#0f172a'));
    o.push(text((map.X(ext.min) + map.X(ext.max)) / 2, Math.min(view.b, strokeY + 16), 'SLIDER', LABEL, 800, '#334155'));
    var xLab = pickLabel(
      [
        { x: map.X(0) + crankPx + 18, y: map.Y(0) + 16, ox: map.X(0), oy: map.Y(0) },
        { x: map.X(0) + crankPx + 18, y: map.Y(0) + crankPx + 16, ox: map.X(0), oy: map.Y(0) },
        { x: map.X(0) + 16, y: map.Y(0) + crankPx + 16, ox: map.X(0), oy: map.Y(0) }
      ],
      sliderBars,
      sliderCircles,
      { l: view.l + 40, r: Math.min(view.r - 80, map.X(0) + crankPx + 80), t: view.t, b: view.b },
      [p2Lab, { x: map.X(0), y: map.Y(0) + crankPx + 16, r: 22 }],
      { hw: 8, hh: 8, barClear: 10 }
    );
    var yLab = pickLabel(
      [
        { x: 28, y: map.Y(0) - crankPx - 6, ox: map.X(0), oy: map.Y(0) },
        { x: Math.max(24, map.X(0) - crankPx - 18), y: map.Y(0) + 4, ox: map.X(0), oy: map.Y(0) },
        { x: 28, y: map.Y(0) + crankPx + 30, ox: map.X(0), oy: map.Y(0) },
        { x: map.X(0) + 6, y: map.Y(0) - crankPx - 30, ox: map.X(0), oy: map.Y(0) },
        { x: map.X(0) + crankPx + 26, y: map.Y(0) - crankPx - 4, ox: map.X(0), oy: map.Y(0) }
      ],
      sliderBars.concat([[28, map.Y(0), map.X(0) - 10, map.Y(0)]]),
      sliderCircles,
      { l: view.l, r: view.r, t: view.t, b: view.b },
      [
        { x: 36, y: map.Y(0) + 28, r: 42 },
        { x: 34, y: map.Y(0), r: 28 },
        angLab, p2Lab, xLab,
        { x: map.X(0), y: map.Y(0) + crankPx + 16, r: 22 }
      ],
      { hw: 8, hh: 8, barClear: 18 }
    );
    var yClear = Math.hypot(yLab.x - map.X(0), (yLab.y - 4) - map.Y(0)) >= crankPx + 16 &&
      nearestBar(yLab, sliderBars).d >= 16 &&
      yLab.x < map.X(0) - 10;
    if (!yClear) {
      yLab = { x: 28, y: Math.max(view.t + 16, map.Y(0) - crankPx - 18) };
    }
    o.push(axes(map, 0, 0, crankPx, {
      xLabX: xLab.x,
      xLabY: xLab.y,
      yLabX: yLab.x,
      yLabY: yLab.y
    }));
    o.push(datumMark(map, map.X(0), map.Y(0)));
    return o.join('');
  }

  function drawBell(result, map, fab, frame) {
    frame = frame || { ax: 22, ay: 230, l: 16, r: 384, t: 56, b: 230 };
    var o = [];
    var pose = result.pose;
    var L = result.lengths;
    var w = Math.max(9, Math.min(16, fab.width * map.s * 0.65));
    var swing = result.swing || 0;
    var t0 = result.theta || 0;
    var t1 = t0 + swing;
    function armPoint(len, ang) {
      var t = ang * Math.PI / 180;
      return { x: len * Math.cos(t), y: len * Math.sin(t) };
    }
    var in0 = armPoint(L.inArm, t0), in1 = armPoint(L.inArm, t1);
    var out0 = armPoint(L.outArm, t0 + L.arm), out1 = armPoint(L.outArm, t1 + L.arm);
    o.push('<line x1="' + map.X(0) + '" y1="' + map.Y(0) + '" x2="' + map.X(in0.x) + '" y2="' + map.Y(in0.y) +
      '" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="4 3"/>');
    o.push('<line x1="' + map.X(0) + '" y1="' + map.Y(0) + '" x2="' + map.X(in1.x) + '" y2="' + map.Y(in1.y) +
      '" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="4 3"/>');
    o.push('<line x1="' + map.X(0) + '" y1="' + map.Y(0) + '" x2="' + map.X(out0.x) + '" y2="' + map.Y(out0.y) +
      '" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="4 3"/>');
    o.push('<line x1="' + map.X(0) + '" y1="' + map.Y(0) + '" x2="' + map.X(out1.x) + '" y2="' + map.Y(out1.y) +
      '" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="4 3"/>');
    o.push(angleArcPx(map, 0, 0, L.inArm * map.s + 8, t0, t1, '#1d4ed8', 'SWING ' + Lgc.fmt(swing, 0) + '°', L.inArm * map.s + 20));
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p1, pose.p3, '#ccfbf1', '#0f766e', w));
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3));
    o.push(angleArcPx(map, 0, 0, 22, result.theta, result.theta + L.arm, '#b45309', Lgc.fmt(L.arm, 0) + '°', 34));
    var inMid = { x: (pose.p1.x + pose.p2.x) / 2, y: (pose.p1.y + pose.p2.y) / 2 };
    var outMid = { x: (pose.p1.x + pose.p3.x) / 2, y: (pose.p1.y + pose.p3.y) / 2 };
    var outBars = [
      [map.X(pose.p1.x), map.Y(pose.p1.y), map.X(pose.p2.x), map.Y(pose.p2.y)],
      [map.X(pose.p1.x), map.Y(pose.p1.y), map.X(pose.p3.x), map.Y(pose.p3.y)],
      [map.X(0), map.Y(0), map.X(in0.x), map.Y(in0.y)],
      [map.X(0), map.Y(0), map.X(in1.x), map.Y(in1.y)],
      [map.X(0), map.Y(0), map.X(out0.x), map.Y(out0.y)],
      [map.X(0), map.Y(0), map.X(out1.x), map.Y(out1.y)]
    ];
    var outMx = map.X(outMid.x), outMy = map.Y(outMid.y);
    var outAng = screenAngle(map, pose.p1, pose.p3);
    var outCands = ringCands(outMx, outMy, [40, 52, 64], 16, outAng + Math.PI / 2);
    var outNx = -Math.sin(outAng), outNy = Math.cos(outAng);
    var away = ((pose.p2.x - pose.p3.x) * Math.cos(outAng) + (pose.p2.y - pose.p3.y) * Math.sin(outAng)) > 0 ? -1 : 1;
    outCands.unshift({
      x: outMx + away * 52 * outNx,
      y: outMy + away * 52 * outNy + 4,
      ox: outMx, oy: outMy
    });
    var bellFrame = { l: 78, r: (frame.r || 384) - 16, t: frame.t || 62, b: frame.b || 200 };
    var outLab = pickLabel(outCands, outBars, [], bellFrame, [
      { x: map.X(pose.p3.x) + 18, y: map.Y(pose.p3.y), r: 56 },
      { x: map.X(pose.p3.x), y: map.Y(pose.p3.y) - 12, r: 36 },
      { x: map.X(pose.p3.x), y: map.Y(pose.p3.y), r: 44 },
      { x: map.X(pose.p1.x) - 16, y: map.Y(pose.p1.y) + 16, r: 52 },
      { x: map.X(pose.p1.x), y: map.Y(pose.p1.y), r: 40 },
      { x: map.X(pose.p2.x) + 16, y: map.Y(pose.p2.y) - 12, r: 28 },
      { x: 28, y: map.Y(0) + 28, r: 36 }
    ], { hw: 40, hh: 9, barClear: 16 });
    var p3sx = map.X(pose.p3.x), p3sy = map.Y(pose.p3.y);
    function bellLabelClear(lab, hw) {
      if (lab.x < 74 || lab.x > (frame.r || 384) - 40 || lab.y < (frame.t || 62) + 8) return false;
      if (lab.y > (frame.b || 280) - 6) return false;
      for (var x = lab.x - hw; x <= lab.x + hw; x += 6) {
        for (var y = lab.y - 13; y <= lab.y + 3; y += 5) {
          for (var bi = 0; bi < outBars.length; bi++) {
            var b = outBars[bi];
            if (distToSeg(x, y, b[0], b[1], b[2], b[3]) < 12) return false;
          }
        }
      }
      return true;
    }
    if (Math.hypot(outLab.x - p3sx, outLab.y - p3sy) < 86 || Math.hypot(outLab.x - (p3sx + 20), outLab.y - (p3sy + 4)) < 70 || !bellLabelClear(outLab, 36)) {
      var prefer = { x: outMx + away * 64 * outNx, y: outMy + away * 64 * outNy };
      var bestOut = null, bestOutScore = -Infinity;
      for (var gx = 78; gx <= (frame.r || 384) - 44; gx += 8) {
        for (var gy = (frame.t || 62) + 18; gy <= Math.min((frame.b || 280) - 28, map.Y(0) - 10); gy += 8) {
          var trial = { x: gx, y: gy };
          if (!bellLabelClear(trial, 36)) continue;
          if (Math.hypot(gx - p3sx, gy - p3sy) < 78) continue;
          if (Math.hypot(gx - (p3sx + 20), gy - (p3sy + 4)) < 70) continue;
          if (Math.hypot(gx - map.X(pose.p1.x), gy - map.Y(pose.p1.y)) < 38) continue;
          if (Math.hypot(gx - map.X(pose.p2.x), gy - map.Y(pose.p2.y)) < 34) continue;
          var score = -Math.hypot(gx - prefer.x, gy - prefer.y);
          if (score > bestOutScore) { bestOutScore = score; bestOut = trial; }
        }
      }
      if (bestOut) outLab = bestOut;
    }
    o.push(text(outLab.x, outLab.y, 'OUTPUT ' + Lgc.fmt(L.outArm, 0), LABEL, 800, '#0f766e'));
    var inMx = map.X(inMid.x), inMy = map.Y(inMid.y);
    var inAng = screenAngle(map, pose.p1, pose.p2);
    var inNx = -Math.sin(inAng), inNy = Math.cos(inAng);
    var inCands = [];
    [30, 40, 50].forEach(function (dist) {
      inCands.push({ x: inMx + dist * inNx, y: inMy + dist * inNy + 4, ox: inMx, oy: inMy });
      inCands.push({ x: inMx - dist * inNx, y: inMy - dist * inNy + 4, ox: inMx, oy: inMy });
    });
    var inLab = pickLabel(inCands, outBars, [], bellFrame, [
      { x: outLab.x, y: outLab.y, r: 46 },
      { x: map.X(pose.p1.x), y: map.Y(pose.p1.y), r: 28 },
      { x: map.X(pose.p2.x), y: map.Y(pose.p2.y), r: 24 },
      { x: map.X(pose.p3.x), y: map.Y(pose.p3.y), r: 24 }
    ], { hw: 40, hh: 9, barClear: 16 });
    inLab = nudgeOffBars(inLab, outBars, 22, bellFrame);
    if (!bellLabelClear(inLab, 40)) {
      var inTry = [
        { x: inMx, y: inMy + 36 },
        { x: inMx, y: inMy - 28 },
        { x: inMx + 28 * inNx, y: inMy + 28 * inNy + 4 },
        { x: inMx - 28 * inNx, y: inMy - 28 * inNy + 4 }
      ].find(function (lab) { return bellLabelClear(lab, 40); });
      if (inTry) inLab = inTry;
    }
    o.push(text(inLab.x, inLab.y, 'INPUT ' + Lgc.fmt(L.inArm, 0), LABEL, 800, '#1d4ed8'));
    o.push(pinLabel(map, pose.p2, 'P2', 18, -14));
    o.push(pinLabel(map, pose.p3, 'P3', 20, 4));
    var p1sx = map.X(pose.p1.x), p1sy = map.Y(pose.p1.y);
    var p1Lab = [
      { x: p1sx - 20, y: p1sy + 26 },
      { x: p1sx - 22, y: p1sy + 8 },
      { x: p1sx + 4, y: p1sy + 28 },
      { x: p1sx - 8, y: p1sy - 22 }
    ].find(function (lab) {
      return lab.x > 70 && lab.y < (frame.b || 280) - 8 && bellLabelClear(lab, 12) &&
        Math.hypot(lab.x - inLab.x, lab.y - inLab.y) > 36 &&
        Math.hypot(lab.x - outLab.x, lab.y - outLab.y) > 36;
    }) || { x: p1sx - 20, y: p1sy + 26 };
    o.push(text(p1Lab.x, p1Lab.y, 'P1', LABEL, 800, '#0f172a'));
    var ax = frame && frame.ax != null ? frame.ax : 24;
    var ay = frame && frame.ay != null ? frame.ay : 286;
    var datumTextY = map.Y(0) + 28;
    if (Math.abs(ay - 26 - datumTextY) < 22 || Math.abs(ay - datumTextY) < 20) {
      ay = Math.min((frame.b || ay + 12), Math.max(ay, datumTextY + 28));
    }
    if (ax < 70) ax = 78;
    o.push('<line x1="' + ax + '" y1="' + ay + '" x2="' + (ax + 26) + '" y2="' + ay + '" stroke="#0d9488" stroke-width="2"/>');
    o.push('<line x1="' + ax + '" y1="' + ay + '" x2="' + ax + '" y2="' + (ay - 26) + '" stroke="#0d9488" stroke-width="2"/>');
    o.push(text(ax + 36, ay + 5, 'X', LABEL, 800, '#0d9488'));
    o.push(text(ax - 12, ay - 8, 'Y', LABEL, 800, '#0d9488'));
    o.push(datumMark(map, map.X(0), map.Y(0)));
    return o.join('');
  }

  function legend(x, y) {
    return text(x, y, 'Coupler path · crank circle · rocker limits · point C', LABEL, 700, '#334155', 'start');
  }

  function fitHeight(box, mapTop, mapW, bottomPad, minH) {
    var s = mapW / Math.max(1, box.maxX - box.minX);
    var mappedH = (box.maxY - box.minY) * s;
    return Math.max(minH, Math.ceil(mapTop + mappedH + bottomPad));
  }

  function render(result, state) {
    var W = 400;
    var fab = result.fab;
    var mapTop = result.mech === 'bell' ? 70 : result.mech === 'slider' ? 72 : 74;
    var mapX = 46;
    var mapW = W - 58;
    var bottomPad = result.mech === 'fourbar' ? 54 : result.mech === 'bell' ? 58 : 56;
    var minH = result.mech === 'fourbar' ? 280 : result.mech === 'slider' ? 190 : 220;
    var pts = result.pose && result.pose.ok !== false
      ? (result.mech === 'slider' ? sliderPoints(result, state)
        : result.mech === 'bell' ? bellPoints(result)
          : fourBarPoints(result, state))
      : [];
    var box = bounds(pts, result.mech === 'bell' ? 8 : 6);
    var H = fitHeight(box, mapTop, mapW, bottomPad, minH);
    var svg = ['<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linkage drawing">'];
    svg.push('<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>');
    svg.push(text(12, 20, result.title, 16, 800, '#0f172a', 'start'));
    var lenNote = result.mech === 'slider'
      ? ('Crank ' + Lgc.fmt(result.lengths.crank, 0) + ' · Rod ' + Lgc.fmt(result.lengths.rod, 0) + ' · Offset ' + Lgc.fmt(result.lengths.offset, 0) + ' mm')
      : result.mech === 'bell'
        ? ('Input arm ' + Lgc.fmt(result.lengths.inArm, 0) + ' · Output arm ' + Lgc.fmt(result.lengths.outArm, 0) + ' mm · ' + Lgc.fmt(result.lengths.arm, 0) + '°')
        : ('Ground ' + Lgc.fmt(result.lengths.ground, 0) + ' · Crank ' + Lgc.fmt(result.lengths.crank, 0) + ' · Coupler ' + Lgc.fmt(result.lengths.coupler, 0) + ' · Rocker ' + Lgc.fmt(result.lengths.rocker, 0) + ' mm');
    svg.push(text(12, 38, 'Input ' + Lgc.fmt(result.theta, 0) + '° · Datum A at P1', 15, 600, '#475569', 'start'));
    svg.push(text(12, 54, lenNote, 15, 600, '#475569', 'start'));
    if (!result.pose || result.pose.ok === false) {
      svg.push(text(W / 2, H / 2, 'Cannot assemble this linkage', LABEL, 800, '#991b1b'));
      svg.push('</svg>');
      return svg.join('');
    }
    var mapH = Math.max(H - mapTop - bottomPad + (result.mech === 'fourbar' ? 8 : 4), 1200);
    var map = mapper(box, mapX, mapTop, mapW, mapH, 'top');
    var view = {
      W: W, H: H, l: 16, r: W - 16, t: mapTop,
      b: H - (result.mech === 'fourbar' ? 56 : 28)
    };
    if (result.mech === 'slider') {
      var sliderLow = Math.max(
        map.Y(0) + result.lengths.crank * map.s + 28,
        map.Y(result.lengths.offset) + 58
      );
      H = Math.ceil(sliderLow + 26);
      view.H = H;
      view.b = H - 24;
      svg[0] = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linkage drawing">';
      svg[1] = '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>';
      svg.push(drawSlider(result, map, fab, state, view));
    } else if (result.mech === 'bell') {
      var bellAy = map.Y(0) + 54;
      H = Math.ceil(bellAy + 32);
      svg[0] = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linkage drawing">';
      svg[1] = '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>';
      svg.push(drawBell(result, map, fab, { ax: 78, ay: bellAy, l: 16, r: W - 16, t: mapTop, b: H - 16 }));
    } else {
      svg.push(drawFourBar(result, map, fab, state, view));
      var baseBot = map.Y(0) + 38;
      var legendY = Math.max(baseBot + 52, map.Y(0) + result.lengths.crank * map.s + 46);
      H = Math.ceil(legendY + 28);
      svg[0] = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linkage drawing">';
      svg[1] = '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>';
      svg.push(legend(12, legendY));
    }
    svg.push(text(12, H - 10, '2D geometry only · no strength check · no friction · DJK', 13, 700, '#475569', 'start'));
    svg.push('</svg>');
    return svg.join('');
  }

  function tableSvg(x, y, cols, rows, title, colw) {
    var o = [text(x, y - 8, title, 12, 800, '#075985', 'start')];
    var rh = 18, hh = 18;
    var w = colw.reduce(function (a, b) { return a + b; }, 0);
    var h = hh + rh * rows.length;
    o.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" stroke="#0f172a"/>');
    o.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="#f0f9ff" stroke="#0f172a"/>');
    var cx = x;
    cols.forEach(function (c, i) {
      o.push(text(i === 0 ? cx + 6 : cx + colw[i] / 2, y + 13, c, 10, 800, '#075985', i === 0 ? 'start' : 'middle'));
      cx += colw[i];
    });
    rows.forEach(function (row, ri) {
      var yy = y + hh + ri * rh;
      o.push('<line x1="' + x + '" y1="' + yy + '" x2="' + (x + w) + '" y2="' + yy + '" stroke="#cbd5e1"/>');
      var px = x;
      row.forEach(function (val, i) {
        o.push(text(i === 0 ? px + 6 : px + colw[i] / 2, yy + 13, val, 10, 700, '#0f172a', i === 0 ? 'start' : 'middle'));
        px += colw[i];
      });
    });
    return { svg: o.join(''), h: h, w: w };
  }

  function renderSheet(result, state) {
    var W = 864, H = 720;
    var fab = result.fab;
    var mat = fab.material;
    var svg = ['<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">'];
    svg.push('<rect x="8" y="8" width="' + (W - 16) + '" height="' + (H - 16) + '" fill="#fff" stroke="#0f172a" stroke-width="2"/>');
    svg.push(text(24, 36, result.title, 18, 800, '#0f172a', 'start'));
    svg.push(text(24, 54, 'Input angle ' + Lgc.fmt(result.theta, 0) + '° · All dimensions in mm, pin centre to pin centre · Datum A at P1', 12, 600, '#475569', 'start'));
    if (result.pose && result.pose.ok !== false) {
      var pts = result.mech === 'slider' ? sliderPoints(result, state)
        : result.mech === 'bell' ? bellPoints(result)
          : fourBarPoints(result, state);
      var box = bounds(pts, 16);
      var map = mapper(box, 70, 68, 600, 350);
      var printView = { W: W, H: H, l: 60, r: 680, t: 64, b: 430 };
      if (result.mech === 'slider') svg.push(drawSlider(result, map, fab, state, printView));
      else if (result.mech === 'bell') svg.push(drawBell(result, map, fab, { ax: 28, ay: 430, l: 60, r: 680, t: 64, b: 420 }));
      else {
        svg.push(drawFourBar(result, map, fab, state, printView));
        svg.push(legend(668, 78));
      }
    }
    var pinRows = (result.pins || []).map(function (p) {
      return [p.id, p.desc, Lgc.fmt(p.x, 1), Lgc.fmt(p.y, 1)];
    });
    var cutRows = (result.cuts || []).map(function (c) {
      return [c.item, c.link, c.centres, Lgc.fmt(c.cc, 0), String(c.qty)];
    });
    var t1 = tableSvg(24, 450, ['PIN', 'DESCRIPTION', 'X', 'Y'], pinRows, 'PIN POSITIONS FROM DATUM A (mm)', [46, 250, 70, 70]);
    var t2 = tableSvg(480, 450, ['ITEM', 'LINK', 'CENTRES', 'C–C', 'QTY'], cutRows, 'CUT LIST · LINK LENGTHS (mm)', [42, 130, 90, 54, 46]);
    svg.push(t1.svg); svg.push(t2.svg);
    var ny = 450 + Math.max(t1.h, t2.h) + 22;
    svg.push(text(24, ny, 'NOTES: 1. Pin X, Y from Datum A (0, 0) at P1.  2. Angles in degrees, anticlockwise from +X.  3. Fit Ø' + Lgc.fmt(fab.pin, 0) + ' mm pins.  4. 2D geometry only.', 11, 600, '#334155', 'start'));
    var tbx = 548, tby = ny + 10, tbw = 292, tbh = 96;
    svg.push('<rect x="' + tbx + '" y="' + tby + '" width="' + tbw + '" height="' + tbh + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>');
    [['MATERIAL', mat.name], ['PINS', 'Ø' + Lgc.fmt(fab.pin, 0) + ' mm'], ['DATUM A', 'Input pivot P1 (0, 0)']].forEach(function (row, i) {
      var yy = tby + 18 * (i + 1);
      svg.push('<line x1="' + tbx + '" y1="' + yy + '" x2="' + (tbx + tbw) + '" y2="' + yy + '" stroke="#0f172a" stroke-width="0.8"/>');
      svg.push(text(tbx + 8, yy - 5, row[0], 11, 700, '#475569', 'start'));
      svg.push(text(tbx + 92, yy - 5, row[1], 12, 700, '#0f172a', 'start'));
    });
    svg.push(text(tbx + 8, tby + 72, result.mech === 'slider' ? 'LINKAGE · CRANK-SLIDER' : result.mech === 'bell' ? 'LINKAGE · BELL CRANK' : 'LINKAGE · FOUR-BAR', 13, 800, '#0f172a', 'start'));
    svg.push(text(tbx + 8, tby + 90, 'LK-001 · REV A', 11, 700, '#0f172a', 'start'));
    svg.push(text(tbx + tbw - 8, tby + 90, 'mm · DJK', 12, 800, '#0f172a', 'end'));
    svg.push('</svg>');
    return svg.join('');
  }

  root.LinkageDrawing = { render: render, renderSheet: renderSheet };
})(typeof window !== 'undefined' ? window : global);
