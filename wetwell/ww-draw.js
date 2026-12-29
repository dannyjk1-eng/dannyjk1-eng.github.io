/* ww-draw.js — 2D plan and section SVGs. Labels sit outside the well
 * with leader lines that do not cross. Plan south (+Z) is the dry-well side.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch];
    });
  }

  function wellHalfZ(well) {
    return well.shape === 'rect' ? well.widthM / 2 : well.diameterM / 2;
  }
  function wellHalfX(well) {
    return well.shape === 'rect' ? well.lengthM / 2 : well.diameterM / 2;
  }

  function planSvg(result) {
    var s = result.state;
    var well = s.well;
    var W = 380, H = well.dryWell ? 390 : 300;
    var dry = well.dryWell;
    var halfZ = wellHalfZ(well);
    var halfX = wellHalfX(well);
    var spanZ = halfZ * 2 + (dry ? well.dryWidthM + 0.25 : 0.3);
    var spanX = halfX * 2;
    var scale = Math.min(150 / Math.max(spanX, 0.8), (dry ? 230 : 200) / Math.max(spanZ, 0.8));
    var cx = 128;
    var cy = 36 + halfZ * scale;

    function X(x) { return cx + x * scale; }
    function Y(z) { return cy + z * scale; }

    var body = '';
    var wellBottom = Y(halfZ);
    if (well.shape === 'circ') {
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (halfZ * scale) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    } else {
      body += '<rect x="' + X(-halfX) + '" y="' + Y(-halfZ) + '" width="' + (halfX * 2 * scale) + '" height="' + (halfZ * 2 * scale) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    }

    if (result.bench && result.bench.on) {
      var pad = result.bench.padR * scale;
      result.pumps.forEach(function (p) {
        body += '<circle cx="' + X(p.x) + '" cy="' + Y(p.z) + '" r="' + Math.max(8, pad) + '" fill="none" stroke="#78716c" stroke-width="1.2" stroke-dasharray="3 2"/>';
      });
    }

    if (dry) {
      var dw = Math.max(halfX * 2, well.dryLengthM) * scale;
      var dh = well.dryWidthM * scale;
      body += '<rect x="' + (cx - dw / 2) + '" y="' + (wellBottom + 4) + '" width="' + dw + '" height="' + dh + '" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>';
      body += '<text x="' + cx + '" y="' + (wellBottom + 4 + dh / 2 + 4) + '" text-anchor="middle" font-size="11" fill="#334155">Dry well</text>';
    }

    /* Submerged inflow on the north wall. */
    body += '<rect x="' + (cx - 8) + '" y="' + (Y(-halfZ) - 2) + '" width="16" height="8" fill="#0369a1"/>';
    if (result.hatch) {
      body += '<rect x="' + (cx - result.hatch.w * scale / 2) + '" y="' + (cy - result.hatch.d * scale / 2) + '" width="' + (result.hatch.w * scale) + '" height="' + (result.hatch.d * scale) + '" fill="none" stroke="#334155" stroke-width="1.4" stroke-dasharray="4 3"/>';
    }

    result.pumps.forEach(function (p, i) {
      var px = X(p.x);
      var py = Y(p.z);
      if (s.mount === 'wet') {
        body += '<rect x="' + (px - 8) + '" y="' + (Y(p.z + 0.16) - 7) + '" width="16" height="13" fill="#64748b" stroke="#334155" stroke-width="1"/>';
        body += '<circle cx="' + (px - 5) + '" cy="' + Y(p.z + 0.05) + '" r="2.3" fill="none" stroke="#57534e" stroke-width="1.2"/>';
        body += '<circle cx="' + (px + 5) + '" cy="' + Y(p.z + 0.05) + '" r="2.3" fill="none" stroke="#57534e" stroke-width="1.2"/>';
        body += '<rect x="' + (px - 6) + '" y="' + (Y(p.z - 0.12) - 4) + '" width="12" height="8" fill="#2dd4bf" stroke="#0f766e" stroke-width="1"/>';
        body += '<circle cx="' + px + '" cy="' + Y(p.z - 0.32) + '" r="10" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>';
        body += '<text x="' + px + '" y="' + (Y(p.z - 0.32) + 4) + '" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">P' + (i + 1) + '</text>';
      } else {
        body += '<circle cx="' + px + '" cy="' + py + '" r="11" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>';
        body += '<text x="' + px + '" y="' + (py + 4) + '" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">P' + (i + 1) + '</text>';
      }
    });

    function drawPlanChain(ch) {
      if (!ch) return;
      var d = '';
      ch.nodes.forEach(function (n, i) {
        d += (i ? 'L' : 'M') + X(n.x).toFixed(1) + ' ' + Y(n.z).toFixed(1) + ' ';
      });
      body += '<path d="' + d + '" fill="none" stroke="#b45309" stroke-width="2.2"/>';
      ch.segs.forEach(function (seg) {
        if (seg.type !== 'puddle' && seg.type !== 'nrv' && seg.type !== 'gate' && seg.type !== 'meter' && seg.type !== 'bauer' && seg.type !== 'returntee') return;
        var mx = X((seg.from.x + seg.to.x) / 2);
        var my = Y((seg.from.z + seg.to.z) / 2);
        body += '<rect x="' + (mx - 4) + '" y="' + (my - 4) + '" width="8" height="8" fill="' + (seg.type === 'puddle' ? '#475569' : '#b45309') + '"/>';
      });
    }
    result.chains.forEach(drawPlanChain);
    drawPlanChain(result.header);

    var labels = [];
    if (well.shape === 'circ') labels.push({ t: 'Ø ' + well.diameterM.toFixed(2) + ' m', y: Y(-halfZ) });
    else labels.push({ t: well.lengthM.toFixed(2) + ' × ' + well.widthM.toFixed(2) + ' m', y: Y(-halfZ) });
    labels.push({ t: s.pumpCount + ' pump' + (s.pumpCount > 1 ? 's' : ''), y: cy });
    labels.push({ t: 'DN' + s.dn, y: cy + 22 });
    if (result.bench && result.bench.on) labels.push({ t: 'Bench ' + result.bench.angleDeg + '°', y: cy + 40 });
    labels.forEach(function (lb, i) {
      var ly = 44 + i * 22;
      body += '<polyline points="214,' + lb.y + ' 240,' + lb.y + ' 240,' + ly + ' 248,' + ly + '" fill="none" stroke="#94a3b8" stroke-width="1"/>';
      body += '<text x="254" y="' + (ly + 4) + '" font-size="11" fill="#0f172a">' + esc(lb.t) + '</text>';
    });

    var title = dry ? 'Plan · south is the dry well' : 'Plan · discharge to outlet';
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Plan view">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0b5cad">' + title + '</text>' +
      body + '</svg>';
  }

  function sectionSvg(result) {
    var s = result.state;
    var well = s.well;
    var W = 400, H = 330;
    var depth = result.depthM;
    var left = 28, top = 36, bot = 286;
    var halfZ = wellHalfZ(well);
    var zMin = -halfZ;
    var zMax = halfZ + (well.dryWell ? well.dryWidthM : 0.55);
    var plotRight = well.dryWell ? 286 : 268;
    var scaleY = (bot - top) / Math.max(depth, 1);
    function yOf(levelM) { return bot - levelM * scaleY; }
    function xOf(z) { return left + (z - zMin) / (zMax - zMin) * (plotRight - left); }
    var wallX = xOf(halfZ);

    var body = '';
    body += '<rect x="' + left + '" y="' + top + '" width="' + (wallX - left) + '" height="' + (bot - top) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    var water = Math.min(depth, Math.max(0, s.levels.dutyStartM));
    body += '<rect x="' + (left + 2) + '" y="' + yOf(water) + '" width="' + (wallX - left - 4) + '" height="' + (bot - yOf(water) - 1) + '" fill="#7dd3fc" opacity="0.7"/>';

    if (well.dryWell) {
      body += '<rect x="' + wallX + '" y="' + (top + 40) + '" width="' + (plotRight - wallX) + '" height="' + (bot - top - 40) + '" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>';
      body += '<text x="' + ((wallX + plotRight) / 2) + '" y="' + (top + 56) + '" text-anchor="middle" font-size="10" fill="#334155">Dry well</text>';
    }

    if (result.bench && result.bench.on) {
      var bh = yOf(result.bench.heightM);
      body += '<polygon points="' + left + ',' + bot + ' ' + (left + 28) + ',' + bot + ' ' + left + ',' + bh + '" fill="#a8a29e"/>';
      body += '<polygon points="' + wallX + ',' + bot + ' ' + (wallX - 28) + ',' + bot + ' ' + wallX + ',' + bh + '" fill="#a8a29e"/>';
      body += '<text x="' + (left + 32) + '" y="' + (bot - 8) + '" font-size="9" fill="#44403c">' + result.bench.angleDeg + '°</text>';
    }
    body += '<rect x="' + (left - 2) + '" y="' + (yOf(Math.min(depth - 0.3, s.levels.dutyStartM - 0.1)) - 4) + '" width="10" height="8" fill="#0369a1"/>';

    /* Pumps sit side by side in X, so a Z-section would stack them.
     * Draw each pump as its own glyph and run its pipe from that glyph
     * toward the south wall, still using Z so the main reaches the dry well. */
    var zScale = (plotRight - left) / (zMax - zMin);
    result.pumps.forEach(function (p, i) {
      var px = xOf(p.z) + i * 38;
      p._sx = px;
      if (s.mount === 'wet') {
        var railTop = yOf(depth - (s.rails.upperDropM || 0.25));
        var pumpX = px - 24;
        var clawX = px - 8;
        var railX = px + 3;
        var pedX = px + 12;
        var riserX = px + 22;
        body += '<rect x="' + (pumpX - 10) + '" y="' + (bot - 32) + '" width="20" height="18" rx="3" fill="#0f766e"/>';
        body += '<rect x="' + (pumpX - 5) + '" y="' + (bot - 46) + '" width="10" height="14" fill="#134e4a"/>';
        body += '<line x1="' + pumpX + '" y1="' + (bot - 46) + '" x2="' + pumpX + '" y2="' + (bot - 58) + '" stroke="#a8a29e" stroke-width="1.6"/>';
        body += '<rect x="' + (clawX - 6) + '" y="' + (bot - 30) + '" width="12" height="14" fill="#0d9488" stroke="#115e59" stroke-width="1"/>';
        body += '<rect x="' + (clawX - 5) + '" y="' + (bot - 36) + '" width="11" height="6" fill="#115e59"/>';
        body += '<rect x="' + (pedX - 9) + '" y="' + (bot - 26) + '" width="20" height="18" fill="#64748b"/>';
        body += '<rect x="' + (pedX - 3) + '" y="' + (yOf(0.50)) + '" width="12" height="7" fill="#334155"/>';
        body += '<rect x="' + (riserX - 4) + '" y="' + (yOf(0.52)) + '" width="8" height="' + (bot - 8 - yOf(0.52)) + '" fill="#b45309"/>';
        body += '<line x1="' + railX + '" y1="' + railTop + '" x2="' + railX + '" y2="' + (bot - 14) + '" stroke="#57534e" stroke-width="2"/>';
        body += '<rect x="' + (railX - 8) + '" y="' + (railTop - 3) + '" width="' + (riserX - railX + 14) + '" height="5" fill="#78716c"/>';
        px = pumpX;
      } else {
        var dx = well.dryWell ? wallX + 18 + i * 16 : px;
        body += '<rect x="' + (dx - 8) + '" y="' + (bot - 28) + '" width="16" height="22" fill="#0f766e"/>';
      }
      body += '<text x="' + px + '" y="' + (bot + 16) + '" text-anchor="middle" font-size="9" fill="#0f172a">P' + (i + 1) + '</text>';
    });

    function drawSectionChain(ch, pump) {
      if (!ch || !pump) return;
      var px = pump._sx;
      function xPipe(z) { return px + (z - pump.z) * zScale; }
      var d = '';
      ch.nodes.forEach(function (n, i) {
        d += (i ? 'L' : 'M') + xPipe(n.z).toFixed(1) + ' ' + yOf(n.y).toFixed(1) + ' ';
      });
      body += '<path d="' + d + '" fill="none" stroke="#b45309" stroke-width="2"/>';
      ch.segs.forEach(function (seg) {
        if (seg.type !== 'nrv' && seg.type !== 'gate' && seg.type !== 'puddle' && seg.type !== 'meter') return;
        var mx = xPipe((seg.from.z + seg.to.z) / 2);
        var my = yOf((seg.from.y + seg.to.y) / 2);
        body += '<rect x="' + (mx - 5) + '" y="' + (my - 5) + '" width="10" height="10" fill="' + (seg.type === 'puddle' ? '#334155' : '#9a3412') + '"/>';
      });
    }
    result.chains.forEach(function (ch, ci) { drawSectionChain(ch, result.pumps[ci]); });
    if (result.header && result.pumps[0]) drawSectionChain(result.header, result.pumps[0]);

    var marks = [
      { name: 'Cover', v: depth, y: top },
      { name: 'HLA', v: s.levels.hlaM, y: yOf(s.levels.hlaM) },
      { name: 'Assist', v: s.levels.assistStartM, y: yOf(s.levels.assistStartM) },
      { name: 'Duty', v: s.levels.dutyStartM, y: yOf(s.levels.dutyStartM) },
      { name: 'Stop', v: s.levels.stopM, y: yOf(s.levels.stopM) },
      { name: 'Low cut', v: s.levels.lowCutM, y: yOf(s.levels.lowCutM) },
      { name: 'Invert', v: 0, y: bot }
    ];
    marks.sort(function (a, b) { return a.y - b.y; });
    var lastY = 24;
    var labelX = 318;
    marks.forEach(function (m) {
      var ly = m.y;
      if (ly - lastY < 16) ly = lastY + 16;
      lastY = ly;
      body += '<line x1="' + plotRight + '" y1="' + m.y + '" x2="' + (labelX - 4) + '" y2="' + ly + '" stroke="#94a3b8"/>';
      body += '<text x="' + labelX + '" y="' + (ly + 3) + '" font-size="10" fill="#0f172a">' + esc(m.name) + ' ' + m.v.toFixed(2) + '</text>';
    });

    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Section view">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0b5cad">Section · south to the right</text>' +
      body + '</svg>';
  }

  function simChart(sim, levels, pumpCount) {
    var W = 400, H = 256;
    var padL = 36, padR = 78, padT = 28, padB = 78;
    var series = sim.series;
    if (!series.length) return '';
    var tMax = series[series.length - 1].t || 1;
    var lMax = 0.5;
    series.forEach(function (p) { if (p.level > lMax) lMax = p.level; });
    if (levels) {
      lMax = Math.max(lMax, levels.hlaM || 0, levels.assistStartM || 0, levels.dutyStartM || 0);
    }
    lMax *= 1.12;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    function X(t) { return padL + (t / tMax) * plotW; }
    function Y(l) { return padT + plotH - (l / lMax) * plotH; }

    var body = '';
    var ticks = 4;
    for (var i = 0; i <= ticks; i++) {
      var lv = (lMax * i) / ticks;
      var y = Y(lv);
      body += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0"/>';
      body += '<text x="4" y="' + (y + 3).toFixed(1) + '" font-size="10" fill="#475569">' + lv.toFixed(1) + '</text>';
    }
    var tTicks = 4;
    for (var j = 0; j <= tTicks; j++) {
      var tt = (tMax * j) / tTicks;
      var x = X(tt);
      body += '<text x="' + x.toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="10" fill="#475569">' + (tt / 60).toFixed(0) + '</text>';
    }
    body += '<text x="4" y="14" font-size="10" fill="#475569">Level m</text>';
    body += '<text x="' + (W / 2) + '" y="' + (padT + plotH + 28) + '" text-anchor="middle" font-size="10" fill="#475569">Time min</text>';

    if (levels) {
      var marks = [
        { name: 'Assist', v: levels.assistStartM, col: '#b45309' },
        { name: 'Duty', v: levels.dutyStartM, col: '#0b5cad' },
        { name: 'Stop', v: levels.stopM, col: '#0f766e' }
      ];
      var placed = [];
      marks.forEach(function (m) {
        var y = Y(m.v);
        body += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="' + m.col + '" stroke-width="1" stroke-dasharray="4 3"/>';
        var ly = y + 3;
        placed.forEach(function (py) { if (Math.abs(ly - py) < 12) ly = py + 12; });
        placed.push(ly);
        body += '<text x="' + (W - padR + 4) + '" y="' + ly.toFixed(1) + '" font-size="9" fill="' + m.col + '">' + m.name + ' ' + m.v.toFixed(2) + '</text>';
      });
    }

    var d = '';
    series.forEach(function (p, i) {
      d += (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.level).toFixed(1) + ' ';
    });
    body += '<path d="' + d + '" fill="none" stroke="#0f172a" stroke-width="1.8"/>';

    var colours = ['#0f766e', '#0b5cad', '#b45309'];
    var nP = pumpCount || (series[0].running ? series[0].running.length : 1);
    var laneTop = padT + plotH + 36;
    for (var p = 0; p < nP; p++) {
      var ly = laneTop + p * 12;
      body += '<text x="4" y="' + (ly + 8) + '" font-size="10" fill="' + colours[p] + '">P' + (p + 1) + '</text>';
      series.forEach(function (pt, i) {
        if (!pt.running[p]) return;
        if (i % 2) return;
        body += '<rect x="' + X(pt.t).toFixed(1) + '" y="' + ly + '" width="3" height="8" fill="' + colours[p] + '"/>';
      });
    }

    var legend = '';
    for (var q = 0; q < nP; q++) {
      legend += '<rect x="' + (168 + q * 52) + '" y="6" width="10" height="10" fill="' + colours[q] + '"/>';
      legend += '<text x="' + (182 + q * 52) + '" y="15" font-size="10" fill="#0f172a">P' + (q + 1) + '</text>';
    }

    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Level simulation">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      legend + body + '</svg>';
  }

  root.WetWellDraw = { planSvg: planSvg, sectionSvg: sectionSvg, simChart: simChart };
})(typeof window !== 'undefined' ? window : global);
