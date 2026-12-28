/* lk-drawing.js — mechanism drawing from Datum A, with pin labels that stay
 * clear of the bars. Screen drawing is sized to read on a phone; the print
 * sheet adds the pin table, cut list and title block.
 */
(function (root) {
  'use strict';

  var Lgc = root.LinkageLogic;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function collectPoints(result) {
    var pts = [];
    function add(p) { if (p) pts.push(p); }
    var pose = result.pose || {};
    add(pose.p1); add(pose.p2); add(pose.p3); add(pose.p4); add(result.C);
    (result.path || []).forEach(add);
    if (result.mech === 'fourbar' && result.lengths) {
      add({ x: result.lengths.crank, y: 0 });
      add({ x: -result.lengths.crank - 90, y: 0 });
      add({ x: 0, y: result.lengths.crank });
      add({ x: 0, y: -result.lengths.crank - 20 });
      add({ x: result.lengths.ground + 20, y: 0 });
    }
    if ((result.mech === 'slider' || result.mech === 'bell') && result.lengths) {
      add({ x: -110, y: 0 });
    }
    if (result.mech === 'slider' && pose.p3) {
      add({ x: pose.p3.x - 30, y: pose.p3.y });
      add({ x: pose.p3.x + 30, y: pose.p3.y });
    }
    if (!pts.length) pts.push({ x: 0, y: 0 }, { x: 100, y: 40 });
    return pts;
  }

  function bounds(pts, pad) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(function (p) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    });
    return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
  }

  function mapper(box, x0, y0, w, h) {
    var sx = w / Math.max(1, box.maxX - box.minX);
    var sy = h / Math.max(1, box.maxY - box.minY);
    var s = Math.min(sx, sy);
    var ox = x0 + (w - (box.maxX - box.minX) * s) / 2 - box.minX * s;
    var oy = y0 + (h + (box.maxY - box.minY) * s) / 2 + box.minY * s;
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
    return '<circle cx="' + map.X(p.x) + '" cy="' + map.Y(p.y) + '" r="7" fill="#fff" stroke="#0f172a" stroke-width="2"/>' +
      '<circle cx="' + map.X(p.x) + '" cy="' + map.Y(p.y) + '" r="2.6" fill="#0f172a"/>';
  }

  function text(x, y, t, size, weight, fill, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="' + (weight || 700) +
      '" fill="' + (fill || '#0f172a') + '" text-anchor="' + (anchor || 'middle') +
      '" font-family="Arial, Helvetica, sans-serif">' + esc(t) + '</text>';
  }

  function labelClear(map, a, b, txt, col, side) {
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var vx = b.x - a.x, vy = b.y - a.y;
    var L = Math.hypot(vx, vy) || 1;
    var nx = -vy / L * side, ny = vx / L * side;
    var dist = 28 / map.s;
    var lx = map.X(mx + nx * dist), ly = map.Y(my + ny * dist);
    return text(lx, ly + 4, txt, 10, 800, col);
  }

  function pinLabel(map, p, name, dx, dy) {
    return text(map.X(p.x) + dx, map.Y(p.y) + dy, name, 13, 800, '#0f172a');
  }

  function datumMark(map) {
    var x = map.X(0), y = map.Y(0);
    var clear = (map.crankR || 36) + 28;
    var boxX = x - clear;
    var boxY = y;
    return '<line x1="' + (boxX + 15) + '" y1="' + boxY + '" x2="' + (x - 11) + '" y2="' + y +
      '" stroke="#111827" stroke-width="1.4"/>' +
      '<path d="M' + (x - 11) + ',' + y + ' L' + (x - 20) + ',' + (y - 4.5) + ' L' + (x - 20) + ',' + (y + 4.5) + ' Z" fill="#111827"/>' +
      '<rect x="' + (boxX - 13) + '" y="' + (boxY - 13) + '" width="26" height="26" fill="#fff" stroke="#111827" stroke-width="1.8"/>' +
      text(boxX, boxY + 5, 'A', 15, 800, '#111827') +
      text(boxX, boxY + 26, 'DATUM A', 9, 800, '#111827') +
      '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 22) + '" y2="' + y + '" stroke="#0d9488" stroke-width="2"/>' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 22) + '" stroke="#0d9488" stroke-width="2"/>' +
      text(x + 30, y + 16, 'X', 10, 800, '#0d9488') +
      text(x - 12, y - 28, 'Y', 10, 800, '#0d9488');
  }

  function angleArc(map, cx, cy, rMm, a0, a1, col, label) {
    var r = rMm * map.s;
    var x0 = map.X(cx) + r * Math.cos(a0 * Math.PI / 180);
    var y0 = map.Y(cy) - r * Math.sin(a0 * Math.PI / 180);
    var x1 = map.X(cx) + r * Math.cos(a1 * Math.PI / 180);
    var y1 = map.Y(cy) - r * Math.sin(a1 * Math.PI / 180);
    var sweep = ((a1 - a0) % 360 + 360) % 360;
    if (sweep > 180) { var tmp = a0; a0 = a1; a1 = tmp; sweep = 360 - sweep;
      x0 = map.X(cx) + r * Math.cos(a0 * Math.PI / 180);
      y0 = map.Y(cy) - r * Math.sin(a0 * Math.PI / 180);
      x1 = map.X(cx) + r * Math.cos(a1 * Math.PI / 180);
      y1 = map.Y(cy) - r * Math.sin(a1 * Math.PI / 180);
    }
    var large = 0;
    var mid = a0 + sweep / 2;
    var lx = map.X(cx) + (r + 16) * Math.cos(mid * Math.PI / 180);
    var ly = map.Y(cy) - (r + 16) * Math.sin(mid * Math.PI / 180);
    return '<path d="M' + x0 + ',' + y0 + ' A' + r + ',' + r + ' 0 ' + large + ' 0 ' + x1 + ',' + y1 +
      '" fill="none" stroke="' + col + '" stroke-width="1.6"/>' +
      text(lx, ly + 4, label, 12, 800, col);
  }

  function pathD(map, pts, close) {
    if (!pts.length) return '';
    var d = 'M' + map.X(pts[0].x) + ',' + map.Y(pts[0].y);
    for (var i = 1; i < pts.length; i++) d += ' L' + map.X(pts[i].x) + ',' + map.Y(pts[i].y);
    return close ? d + ' Z' : d;
  }

  function drawFourBar(result, map, fab) {
    var o = [];
    var pose = result.pose;
    var w = Math.max(10, Math.min(18, fab.width * map.s * 0.7));
    o.push('<circle cx="' + map.X(0) + '" cy="' + map.Y(0) + '" r="' + (result.lengths.crank * map.s) +
      '" fill="none" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="6 4"/>');
    if (result.path && result.path.length) {
      o.push('<path d="' + pathD(map, result.path, result.range.full) +
        '" fill="none" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="7 4"/>');
    }
    var baseY = map.Y(0) + 22;
    o.push('<rect x="' + (map.X(0) - 28) + '" y="' + baseY + '" width="' + (map.X(result.lengths.ground) - map.X(0) + 56) +
      '" height="20" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.4"/>');
    o.push(text((map.X(0) + map.X(result.lengths.ground)) / 2 + 18, baseY + 14, 'GROUND ' + Lgc.fmt(result.lengths.ground, 0), 10, 800, '#1e293b'));
    o.push('<polygon points="' + map.X(pose.p2.x) + ',' + map.Y(pose.p2.y) + ' ' + map.X(pose.p3.x) + ',' + map.Y(pose.p3.y) +
      ' ' + map.X(result.C.x) + ',' + map.Y(result.C.y) + '" fill="#fef3c7" fill-opacity="0.55" stroke="#b45309" stroke-width="1.2"/>');
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p2, pose.p3, '#fde68a', '#b45309', w));
    o.push(bar(map, pose.p3, pose.p4, '#ccfbf1', '#0f766e', w));
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3)); o.push(pin(map, pose.p4));
    o.push('<circle cx="' + map.X(result.C.x) + '" cy="' + map.Y(result.C.y) + '" r="5" fill="#7c3aed" stroke="#fff" stroke-width="1.4"/>');
    o.push(angleArc(map, 0, 0, Math.min(26, result.lengths.crank * 0.42), 0, result.theta, '#1d4ed8', Lgc.fmt(result.theta, 0) + '°'));
    var aBA = Math.atan2(pose.p2.y - pose.p3.y, pose.p2.x - pose.p3.x) * 180 / Math.PI;
    var aBO = Math.atan2(pose.p4.y - pose.p3.y, pose.p4.x - pose.p3.x) * 180 / Math.PI;
    o.push(angleArc(map, pose.p3.x, pose.p3.y, 16, aBA, aBO, '#b45309', 'μ ' + Lgc.fmt(result.mu, 0) + '°'));
    o.push(pinLabel(map, pose.p2, 'P2', -14, -10));
    o.push(pinLabel(map, pose.p3, 'P3', 16, -14));
    o.push(pinLabel(map, pose.p4, 'P4', 16, -12));
    o.push(pinLabel(map, pose.p1, 'P1', -16, 20));
    o.push(text(map.X(result.C.x), map.Y(result.C.y) - 12, 'C', 12, 800, '#6d28d9'));
    o.push(datumMark(map));
    return o.join('');
  }

  function drawSlider(result, map, fab) {
    var o = [];
    var pose = result.pose;
    var w = Math.max(10, Math.min(18, fab.width * map.s * 0.7));
    o.push('<circle cx="' + map.X(0) + '" cy="' + map.Y(0) + '" r="' + (result.lengths.crank * map.s) +
      '" fill="none" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="6 4"/>');
    var yGuide = map.Y(result.lengths.offset);
    o.push('<line x1="' + (map.X(pose.p3.x) - 70) + '" y1="' + yGuide + '" x2="' + (map.X(pose.p3.x) + 70) +
      '" y2="' + yGuide + '" stroke="#64748b" stroke-width="8" stroke-linecap="round"/>');
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p2, pose.p3, '#fde68a', '#b45309', w));
    var sw = 28, sh = 22;
    o.push('<rect x="' + (map.X(pose.p3.x) - sw / 2) + '" y="' + (map.Y(pose.p3.y) - sh / 2) +
      '" width="' + sw + '" height="' + sh + '" rx="3" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>');
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3));
    o.push(angleArc(map, 0, 0, Math.min(22, result.lengths.crank * 0.45), 0, result.theta, '#1d4ed8', Lgc.fmt(result.theta, 0) + '°'));
    o.push(pinLabel(map, pose.p2, 'P2', 12, -12));
    o.push(pinLabel(map, pose.p3, 'P3', 0, -18));
    o.push(pinLabel(map, pose.p1, 'P1', -16, 20));
    o.push(text(map.X(pose.p3.x), map.Y(pose.p3.y) + 26, 'SLIDER', 11, 800, '#334155'));
    o.push(datumMark(map));
    return o.join('');
  }

  function drawBell(result, map, fab) {
    var o = [];
    var pose = result.pose;
    var w = Math.max(10, Math.min(18, fab.width * map.s * 0.7));
    o.push(bar(map, pose.p1, pose.p2, '#dbeafe', '#1d4ed8', w));
    o.push(bar(map, pose.p1, pose.p3, '#ccfbf1', '#0f766e', w));
    o.push(pin(map, pose.p1)); o.push(pin(map, pose.p2)); o.push(pin(map, pose.p3));
    o.push(angleArc(map, 0, 0, 28, result.theta, result.theta + result.lengths.arm, '#b45309', Lgc.fmt(result.lengths.arm, 0) + '°'));
    o.push(pinLabel(map, pose.p2, 'P2', 12, -12));
    o.push(pinLabel(map, pose.p3, 'P3', 14, -12));
    o.push(pinLabel(map, pose.p1, 'P1', -16, 20));
    o.push(datumMark(map));
    return o.join('');
  }

  function legend(x, y) {
    return '<rect x="' + x + '" y="' + y + '" width="168" height="78" rx="8" fill="#fff" stroke="#cbd5e1"/>' +
      '<line x1="' + (x + 10) + '" y1="' + (y + 16) + '" x2="' + (x + 36) + '" y2="' + (y + 16) + '" stroke="#7c3aed" stroke-width="2" stroke-dasharray="7 4"/>' +
      text(x + 42, y + 20, 'Coupler path', 11, 700, '#334155', 'start') +
      '<line x1="' + (x + 10) + '" y1="' + (y + 34) + '" x2="' + (x + 36) + '" y2="' + (y + 34) + '" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="6 4"/>' +
      text(x + 42, y + 38, 'Crank pin circle', 11, 700, '#334155', 'start') +
      '<circle cx="' + (x + 23) + '" cy="' + (y + 54) + '" r="4.5" fill="#7c3aed"/>' +
      text(x + 42, y + 58, 'Coupler point C', 11, 700, '#334155', 'start');
  }

  function render(result, state) {
    var W = 420, H = 460;
    var fab = result.fab;
    var svg = ['<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Linkage drawing">'];
    svg.push('<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" fill="#fff" stroke="#0f172a" stroke-width="1.6"/>');
    svg.push(text(14, 20, result.title, 13, 800, '#0f172a', 'start'));
    var lenNote = result.mech === 'slider'
      ? ('Crank ' + Lgc.fmt(result.lengths.crank, 0) + ' · Rod ' + Lgc.fmt(result.lengths.rod, 0) + ' · Offset ' + Lgc.fmt(result.lengths.offset, 0) + ' mm')
      : result.mech === 'bell'
        ? ('Input arm ' + Lgc.fmt(result.lengths.inArm, 0) + ' · Output arm ' + Lgc.fmt(result.lengths.outArm, 0) + ' mm · ' + Lgc.fmt(result.lengths.arm, 0) + '°')
        : ('Ground ' + Lgc.fmt(result.lengths.ground, 0) + ' · Crank ' + Lgc.fmt(result.lengths.crank, 0) + ' · Coupler ' + Lgc.fmt(result.lengths.coupler, 0) + ' · Rocker ' + Lgc.fmt(result.lengths.rocker, 0) + ' mm');
    svg.push(text(14, 34, 'Input ' + Lgc.fmt(result.theta, 0) + '° · Datum A at P1', 10, 600, '#475569', 'start'));
    svg.push(text(14, 47, lenNote, 10, 600, '#475569', 'start'));
    if (!result.pose || result.pose.ok === false) {
      svg.push(text(W / 2, H / 2, 'Cannot assemble this linkage', 14, 800, '#991b1b'));
      svg.push('</svg>');
      return svg.join('');
    }
    var box = bounds(collectPoints(result), 28);
    var legendH = result.mech === 'fourbar' ? 86 : 8;
    var map = mapper(box, 20, 56, W - 36, H - 88 - legendH);
    map.crankR = result.mech === 'bell' ? 28 : ((result.lengths.crank || 40) * map.s);
    if (result.mech === 'slider') svg.push(drawSlider(result, map, fab));
    else if (result.mech === 'bell') svg.push(drawBell(result, map, fab));
    else {
      svg.push(drawFourBar(result, map, fab));
      svg.push(legend(14, H - 98));
    }
    svg.push(text(14, H - 12, '2D geometry only · no strength check · no friction · DJK', 10, 700, '#475569', 'start'));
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
      var box = bounds(collectPoints(result), 40);
      var map = mapper(box, 40, 70, 620, 340);
      map.crankR = result.mech === 'bell' ? 28 : ((result.lengths.crank || 40) * map.s);
      if (result.mech === 'slider') svg.push(drawSlider(result, map, fab));
      else if (result.mech === 'bell') svg.push(drawBell(result, map, fab));
      else {
        svg.push(drawFourBar(result, map, fab));
        svg.push(legend(670, 78));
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
