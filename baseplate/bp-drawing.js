/* bp-drawing.js — BS 8888-style SVG drawing, dimensioned from Datum A. */
(function (root) {
  'use strict';

  var Lgc = root.BaseplateLogic;
  var Data = root.BaseplateData;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function partTitle(state) {
    if (state.part === 'l') return 'FLAT PATTERN · L-BRACKET';
    if (state.part === 'gusset') return 'FLAT PATTERN · GUSSETED BRACKET';
    return 'PLAN VIEW · FLAT BASEPLATE';
  }

  function bulgePoint(a, b, bulge, t) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var chord = Math.hypot(dx, dy) || 1;
    var ang = 4 * Math.atan(bulge);
    var half = ang / 2;
    var r = Math.abs(chord / (2 * Math.sin(half)));
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var nx = -dy / chord, ny = dx / chord;
    var d = Math.sqrt(Math.max(0, r * r - (chord / 2) * (chord / 2)));
    if (Math.abs(ang) > Math.PI) d = -d;
    if (bulge < 0) d = -d;
    var cx = mx + nx * d, cy = my + ny * d;
    var a0 = Math.atan2(a.y - cy, a.x - cx);
    return { x: cx + r * Math.cos(a0 + ang * t), y: cy + r * Math.sin(a0 + ang * t) };
  }

  function outlinePath(result, map) {
    var pts = result.outline.points;
    if (!pts.length) return '';
    var d = 'M ' + map(pts[0].x, pts[0].y);
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % pts.length];
      if (a.bulge) {
        for (var s = 1; s <= 8; s++) {
          var p = bulgePoint(a, b, a.bulge, s / 8);
          d += ' L ' + map(p.x, p.y);
        }
      } else {
        d += ' L ' + map(b.x, b.y);
      }
    }
    return d + ' Z';
  }

  function slotPath(h, map, scale) {
    var hw = (h.w / 2) * scale, hl = (h.l / 2) * scale;
    var c = map(h.x, h.y).split(' ');
    var cx = +c[0], cy = +c[1];
    if (h.axis === 'y') {
      var yTop = cy - (hl - hw), yBot = cy + (hl - hw);
      return 'M ' + (cx - hw) + ' ' + yBot +
        ' A ' + hw + ' ' + hw + ' 0 0 0 ' + (cx + hw) + ' ' + yBot +
        ' L ' + (cx + hw) + ' ' + yTop +
        ' A ' + hw + ' ' + hw + ' 0 0 0 ' + (cx - hw) + ' ' + yTop + ' Z';
    }
    var xL = cx - (hl - hw), xR = cx + (hl - hw);
    return 'M ' + xL + ' ' + (cy - hw) +
      ' L ' + xR + ' ' + (cy - hw) +
      ' A ' + hw + ' ' + hw + ' 0 0 1 ' + xR + ' ' + (cy + hw) +
      ' L ' + xL + ' ' + (cy + hw) +
      ' A ' + hw + ' ' + hw + ' 0 0 1 ' + xL + ' ' + (cy - hw) + ' Z';
  }

  function dimH(x1, x2, y, text) {
    var mid = (x1 + x2) / 2;
    return '<g class="dim">' +
      '<line x1="' + x1 + '" y1="' + (y - 4) + '" x2="' + x1 + '" y2="' + (y + 4) + '"/>' +
      '<line x1="' + x2 + '" y1="' + (y - 4) + '" x2="' + x2 + '" y2="' + (y + 4) + '"/>' +
      '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '"/>' +
      '<text x="' + mid + '" y="' + (y - 5) + '" text-anchor="middle">' + esc(text) + '</text>' +
      '</g>';
  }
  function dimV(x, y1, y2, text) {
    var mid = (y1 + y2) / 2;
    return '<g class="dim">' +
      '<line x1="' + (x - 4) + '" y1="' + y1 + '" x2="' + (x + 4) + '" y2="' + y1 + '"/>' +
      '<line x1="' + (x - 4) + '" y1="' + y2 + '" x2="' + (x + 4) + '" y2="' + y2 + '"/>' +
      '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '"/>' +
      '<text x="' + (x - 6) + '" y="' + mid + '" text-anchor="middle" transform="rotate(-90 ' + (x - 6) + ' ' + mid + ')">' + esc(text) + '</text>' +
      '</g>';
  }

  function holeCallouts(result) {
    var groups = {};
    var order = [];
    result.holes.forEach(function (h) {
      var key = h.pattern + '|' + (h.kind === 'slot' ? ('slot' + h.w + 'x' + h.l) : ('d' + h.d));
      if (!groups[key]) {
        groups[key] = { pattern: h.pattern, kind: h.kind, d: h.d, w: h.w, l: h.l, n: 0, frame: h.frame };
        order.push(key);
      }
      groups[key].n++;
    });
    return order.map(function (k) { return groups[k]; });
  }

  function render(state, result) {
    result = result || Lgc.compute(state);
    var blank = result.blank;
    var mat = Data.materialById(state.material);
    var datumLabel = state.datum === 'centre' ? 'Centreline (0, 0)' : 'Bottom-left corner (0, 0)';
    var calls = holeCallouts(result);

    var W = 390;
    var planTop = 78;
    var planH = 200;
    var dimBottom = planTop + planH + 52;
    var callTop = dimBottom + 18;
    var callH = Math.max(1, calls.length) * 18;
    var sideTop = callTop + callH + 24;
    var extraH = 48;
    if (state.part !== 'flat') extraH += 112;
    if (result.gusset) extraH += 86;
    var tbY = sideTop + extraH + 16;
    var notesY = tbY + 108;
    var H = notesY + (state.part !== 'flat' ? 96 : 82);

    var box = { x: 78, y: planTop, w: 250, h: planH };
    var scale = Math.min(box.w / blank.length, box.h / blank.developed);
    var drawW = blank.length * scale, drawH = blank.developed * scale;
    var ox = box.x + (box.w - drawW) / 2;
    var oy = box.y + (box.h - drawH) / 2;

    function map(x, y) { return (ox + x * scale) + ' ' + (oy + drawH - y * scale); }
    function mx(x) { return ox + x * scale; }
    function my(y) { return oy + drawH - y * scale; }

    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Dimensioned drawing of the designed part">');
    svg.push('<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" fill="#fff" stroke="#0f172a" stroke-width="1.4"/>');
    svg.push('<text x="14" y="24" class="ttl">' + esc(partTitle(state)) + '</text>');
    svg.push('<text x="14" y="40" class="sub">All dimensions in mm · BS 8888 · Third angle</text>');
    svg.push('<text x="14" y="56" class="sub">Datum A: ' + esc(datumLabel) + '</text>');

    /* Datum A marker sits in the top margin, clear of dimensions. */
    svg.push('<rect x="300" y="14" width="18" height="16" fill="#fff" stroke="#0f172a"/>');
    svg.push('<text x="309" y="26" text-anchor="middle" class="datum">A</text>');
    svg.push('<text x="322" y="26" class="tiny">origin</text>');

    svg.push('<path d="' + outlinePath(result, map) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>');

    if (state.part !== 'flat' && blank.bendY != null) {
      var by = my(blank.bendY);
      svg.push('<line x1="' + mx(0) + '" y1="' + by + '" x2="' + mx(blank.length) + '" y2="' + by + '" stroke="#0b5cad" stroke-width="1.1" stroke-dasharray="6 3"/>');
      svg.push('<text x="' + (mx(blank.length) + 4) + '" y="' + (by + 4) + '" class="tiny">BEND</text>');
    }

    result.holes.forEach(function (h) {
      var stroke = h.offEdge ? '#b91c1c' : '#0f172a';
      if (h.kind === 'slot') {
        svg.push('<path d="' + slotPath(h, map, scale) + '" fill="#fff" stroke="' + stroke + '" stroke-width="1.2"/>');
      } else {
        svg.push('<circle cx="' + mx(h.x) + '" cy="' + my(h.y) + '" r="' + Math.max(1.6, (h.d / 2) * scale) + '" fill="#fff" stroke="' + stroke + '" stroke-width="1.2"/>');
      }
    });

    svg.push('<line x1="' + mx(blank.length / 2) + '" y1="' + (my(blank.developed) - 4) + '" x2="' + mx(blank.length / 2) + '" y2="' + (my(0) + 4) + '" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="6 3 1.5 3"/>');
    svg.push('<line x1="' + (mx(0) - 4) + '" y1="' + my(blank.developed / 2) + '" x2="' + (mx(blank.length) + 4) + '" y2="' + my(blank.developed / 2) + '" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="6 3 1.5 3"/>');

    var d0x = state.datum === 'centre' ? mx(blank.length / 2) : mx(0);
    var d0y = state.datum === 'centre' ? my(blank.developed / 2) : my(0);
    svg.push('<circle cx="' + d0x + '" cy="' + d0y + '" r="3.2" fill="#0f766e"/>');

    var labelX = d0x + 8;
    var labelY = d0y - 8;
    if (state.datum !== 'centre') {
      labelX = d0x + 8;
      labelY = d0y - 8;
    } else {
      labelX = d0x + 8;
      labelY = d0y - 10;
    }
    svg.push('<text x="' + labelX + '" y="' + labelY + '" class="tiny">(0, 0)</text>');

    var xEnd = Math.min(d0x + 26, mx(blank.length) + 2);
    svg.push('<line x1="' + d0x + '" y1="' + d0y + '" x2="' + xEnd + '" y2="' + d0y + '" stroke="#0f766e" stroke-width="1.4"/>');
    svg.push('<text x="' + (xEnd + 3) + '" y="' + (d0y + 11) + '" class="tiny" fill="#0f766e">X</text>');
    svg.push('<line x1="' + d0x + '" y1="' + d0y + '" x2="' + d0x + '" y2="' + (d0y - 22) + '" stroke="#0f766e" stroke-width="1.4"/>');
    svg.push('<text x="' + (d0x - 12) + '" y="' + (d0y - 24) + '" class="tiny" fill="#0f766e">Y</text>');

    /* Dimensions occupy dedicated lanes: pitch nearer the part, overall further out. */
    svg.push(dimV(28, my(blank.developed), my(0), Lgc.fmt(blank.developed, 1)));
    svg.push(dimH(mx(0), mx(blank.length), my(0) + 36, Lgc.fmt(blank.length, 1)));

    var iec = (state.patterns || []).filter(function (p) { return p.type === 'iec'; })[0];
    if (iec) {
      var fr = Data.frameById(iec.frame);
      if (fr) {
        var alongX = iec.orient !== 'A-width';
        var spanX = alongX ? fr.A : fr.B;
        var spanY = alongX ? fr.B : fr.A;
        var cx = iec.centreX === '' || iec.centreX == null ? blank.length / 2 : Lgc.num(iec.centreX, blank.length / 2);
        var cy = iec.centreY === '' || iec.centreY == null ? blank.developed / 2 : Lgc.num(iec.centreY, blank.developed / 2);
        svg.push(dimH(mx(cx - spanX / 2), mx(cx + spanX / 2), my(0) + 18, Lgc.fmt(spanX, 1)));
        svg.push(dimV(52, my(cy + spanY / 2), my(cy - spanY / 2), Lgc.fmt(spanY, 1)));
      }
    }

    if (result.corner > 0.05) {
      var tag = (state.cornerMode === 'chamfer' ? 'C' : 'R') + Lgc.fmt(result.corner, 1) + ' TYP';
      svg.push('<text x="' + mx(blank.length) + '" y="' + (my(blank.developed) - 6) + '" text-anchor="end" class="tiny">' + esc(tag) + '</text>');
    }

    svg.push('<text x="14" y="' + callTop + '" class="lbl">HOLE CALLOUTS</text>');
    calls.forEach(function (g, i) {
      var y = callTop + 18 + i * 18;
      var label = g.kind === 'slot'
        ? (g.pattern + '   ' + g.n + '× ' + Lgc.fmt(g.w, 1) + ' × ' + Lgc.fmt(g.l, 1) + ' SLOT')
        : (g.pattern + '   ' + g.n + '× Ø' + Lgc.fmt(g.d, 1) + ' THRU' + (g.frame ? '   IEC ' + g.frame : ''));
      svg.push('<text x="14" y="' + y + '" class="call">' + esc(label) + '</text>');
    });
    if (!calls.length) svg.push('<text x="14" y="' + (callTop + 18) + '" class="call">No holes</text>');

    svg.push('<text x="14" y="' + sideTop + '" class="lbl">SIDE EDGE</text>');
    var th = Math.max(10, Math.min(20, blank.thickness * 1.1));
    svg.push('<rect x="14" y="' + (sideTop + 8) + '" width="120" height="' + th + '" fill="#e2e8f0" stroke="#0f172a"/>');
    svg.push('<text x="142" y="' + (sideTop + 8 + th / 2 + 4) + '" class="tiny">THK ' + Lgc.fmt(blank.thickness, 1) + ' mm · ' + esc(mat.short) + '</text>');

    var extraY = sideTop + 40;
    if (state.part !== 'flat') {
      svg.push('<text x="14" y="' + extraY + '" class="lbl">FORMED PROFILE · NOMINAL</text>');
      var tpx = Math.max(5, blank.thickness * 0.45);
      var basePx = Math.min(120, blank.width * 0.5);
      var legPx = Math.min(64, blank.legHeight * 0.5);
      var fx = 18, fyb = extraY + 14 + legPx;
      svg.push('<path d="M ' + fx + ' ' + fyb + ' H ' + (fx + basePx) + ' V ' + (fyb - tpx) + ' H ' + (fx + tpx) + ' V ' + (fyb - legPx) + ' H ' + fx + ' Z" fill="#e2e8f0" stroke="#0f172a"/>');
      svg.push('<text x="' + (fx + basePx + 10) + '" y="' + (fyb - 2) + '" class="tiny">BASE ' + Lgc.fmt(blank.width, 1) + '</text>');
      svg.push('<text x="' + (fx + basePx + 10) + '" y="' + (fyb - 16) + '" class="tiny">LEG ' + Lgc.fmt(blank.legHeight, 1) + '</text>');
      svg.push('<text x="14" y="' + (fyb + 16) + '" class="tiny">BA ' + Lgc.fmt(blank.ba, 2) + ' mm nominal · Ri ' + Lgc.fmt(blank.insideR, 1) + ' mm</text>');
      extraY = fyb + 42;
    }

    if (result.gusset) {
      var g = result.gusset;
      var gx = 14, gy = extraY + 8;
      svg.push('<text x="' + gx + '" y="' + extraY + '" class="lbl">GUSSET ×' + g.count + '</text>');
      var gs = Math.min(58 / g.a, 48 / g.b);
      svg.push('<polygon points="' + gx + ',' + (gy + g.b * gs) + ' ' + (gx + g.a * gs) + ',' + (gy + g.b * gs) + ' ' + gx + ',' + gy + '" fill="#e2e8f0" stroke="#0f172a"/>');
      if (g.hole > 0) {
        svg.push('<circle cx="' + (gx + g.a * gs / 3) + '" cy="' + (gy + g.b * gs * 2 / 3) + '" r="' + Math.max(2, g.hole * gs / 2) + '" fill="#fff" stroke="#0f172a"/>');
      }
      svg.push('<text x="' + (gx + g.a * gs + 10) + '" y="' + (gy + g.b * gs) + '" class="tiny">' + Lgc.fmt(g.a, 0) + ' × ' + Lgc.fmt(g.b, 0) + ' × ' + Lgc.fmt(g.t, 1) + ' mm</text>');
    }

    svg.push('<rect x="14" y="' + tbY + '" width="362" height="84" fill="#fff" stroke="#0f172a"/>');
    svg.push('<line x1="14" y1="' + (tbY + 21) + '" x2="376" y2="' + (tbY + 21) + '" stroke="#0f172a"/>');
    svg.push('<line x1="14" y1="' + (tbY + 42) + '" x2="376" y2="' + (tbY + 42) + '" stroke="#0f172a"/>');
    svg.push('<line x1="14" y1="' + (tbY + 63) + '" x2="376" y2="' + (tbY + 63) + '" stroke="#0f172a"/>');
    svg.push('<line x1="128" y1="' + tbY + '" x2="128" y2="' + (tbY + 63) + '" stroke="#0f172a"/>');
    svg.push('<text x="20" y="' + (tbY + 15) + '" class="tiny">MATERIAL</text>');
    svg.push('<text x="136" y="' + (tbY + 15) + '" class="tb">' + esc(mat.name) + '</text>');
    svg.push('<text x="20" y="' + (tbY + 36) + '" class="tiny">THICKNESS</text>');
    svg.push('<text x="136" y="' + (tbY + 36) + '" class="tb">' + Lgc.fmt(blank.thickness, 1) + ' mm</text>');
    svg.push('<text x="20" y="' + (tbY + 57) + '" class="tiny">DATUM A</text>');
    svg.push('<text x="136" y="' + (tbY + 57) + '" class="tb">' + esc(datumLabel) + '</text>');
    svg.push('<text x="20" y="' + (tbY + 78) + '" class="tb">BASEPLATE · DJK</text>');
    svg.push('<text x="300" y="' + (tbY + 78) + '" class="tb">mm</text>');

    svg.push('<text x="14" y="' + notesY + '" class="lbl">NOTES</text>');
    svg.push('<text x="14" y="' + (notesY + 16) + '" class="note">1. Hole X, Y measured from Datum A (0, 0).</text>');
    svg.push('<text x="14" y="' + (notesY + 30) + '" class="note">2. Deburr edges. Break sharp corners 0.5 mm.</text>');
    svg.push('<text x="14" y="' + (notesY + 44) + '" class="note">3. IEC feet from IEC 60072-1. Verify on the motor.</text>');
    svg.push('<text x="14" y="' + (notesY + 58) + '" class="note">4. Est. mass ' + Lgc.fmt(result.mass.kg, 2) + ' kg · ' + result.holes.length + ' holes.</text>');
    if (state.part !== 'flat') {
      svg.push('<text x="14" y="' + (notesY + 72) + '" class="note">5. Nominal bend allowance. Confirm before cutting.</text>');
    }

    svg.push('<style>');
    svg.push('text{font-family:Arial,Helvetica,sans-serif;fill:#0f172a}');
    svg.push('.ttl{font-size:13px;font-weight:700}');
    svg.push('.sub,.note,.tiny{font-size:11px;fill:#334155}');
    svg.push('.lbl{font-size:11px;font-weight:700}');
    svg.push('.call{font-size:11px;font-weight:700}');
    svg.push('.tb{font-size:11px;font-weight:700}');
    svg.push('.datum{font-size:12px;font-weight:700}');
    svg.push('.dim line{stroke:#0f172a;stroke-width:0.9}');
    svg.push('.dim text{font-size:11px;font-weight:700}');
    svg.push('</style>');
    svg.push('</svg>');
    return svg.join('');
  }

  root.BaseplateDrawing = { render: render };
})(typeof window !== 'undefined' ? window : global);
