/* ww-draw.js — 2D plan and section SVGs. Labels sit outside the well
 * with leader lines that do not cross.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch];
    });
  }

  function planSvg(result) {
    var s = result.state;
    var well = s.well;
    var W = 380, H = 340;
    var cx = 128, cy = 118;
    var dry = well.dryWell;
    var scale;
    if (well.shape === 'rect') {
      scale = Math.min(150 / Math.max(well.lengthM, 0.8), 150 / Math.max(well.widthM, 0.8));
    } else {
      scale = 150 / Math.max(well.diameterM, 0.8);
    }

    function X(x) { return cx + x * scale; }
    function Y(z) { return cy + z * scale; }

    var body = '';
    var wellBottom;
    if (well.shape === 'circ') {
      var r = (well.diameterM / 2) * scale;
      wellBottom = cy + r;
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    } else {
      var rw = well.lengthM * scale, rh = well.widthM * scale;
      wellBottom = cy + rh / 2;
      body += '<rect x="' + (cx - rw / 2) + '" y="' + (cy - rh / 2) + '" width="' + rw + '" height="' + rh + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    }

    if (dry) {
      var dw = (well.shape === 'rect' ? well.lengthM : well.diameterM) * scale;
      var dh = well.dryWidthM * scale;
      body += '<rect x="' + (cx - dw / 2) + '" y="' + (wellBottom + 6) + '" width="' + dw + '" height="' + dh + '" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>';
      body += '<text x="' + cx + '" y="' + (wellBottom + 6 + dh / 2 + 4) + '" text-anchor="middle" font-size="11" fill="#334155">Dry well</text>';
    }

    result.pumps.forEach(function (p, i) {
      var px = X(p.x);
      var py = Y(p.z);
      body += '<circle cx="' + px + '" cy="' + py + '" r="11" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>';
      body += '<text x="' + px + '" y="' + (py + 4) + '" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">P' + (i + 1) + '</text>';
      if (s.mount === 'wet') {
        body += '<circle cx="' + (px - 7) + '" cy="' + (py + 14) + '" r="2.2" fill="#64748b"/>';
        body += '<circle cx="' + (px + 7) + '" cy="' + (py + 14) + '" r="2.2" fill="#64748b"/>';
      }
    });

    result.chains.forEach(function (ch) {
      var d = '';
      ch.nodes.forEach(function (n, i) {
        d += (i ? 'L' : 'M') + X(n.x).toFixed(1) + ' ' + Y(n.z).toFixed(1) + ' ';
      });
      body += '<path d="' + d + '" fill="none" stroke="#b45309" stroke-width="2.2"/>';
    });

    /* Labels stacked on the right. Leaders stay horizontal so they cannot cross. */
    var labels = [];
    if (well.shape === 'circ') labels.push({ t: 'Ø ' + well.diameterM.toFixed(2) + ' m', y: cy - (well.diameterM / 2) * scale });
    else labels.push({ t: well.lengthM.toFixed(2) + ' × ' + well.widthM.toFixed(2) + ' m', y: cy - (well.widthM / 2) * scale });
    labels.push({ t: s.pumpCount + ' pump' + (s.pumpCount > 1 ? 's' : ''), y: cy });
    labels.push({ t: 'DN' + s.dn, y: cy + 22 });
    labels.forEach(function (lb, i) {
      var ly = 44 + i * 22;
      body += '<polyline points="214,' + lb.y + ' 240,' + lb.y + ' 240,' + ly + ' 248,' + ly + '" fill="none" stroke="#94a3b8" stroke-width="1"/>';
      body += '<text x="254" y="' + (ly + 4) + '" font-size="11" fill="#0f172a">' + esc(lb.t) + '</text>';
    });

    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Plan view">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0b5cad">Plan · discharge toward dry well</text>' +
      body + '</svg>';
  }

  function sectionSvg(result) {
    var s = result.state;
    var well = s.well;
    var W = 400, H = 320;
    var depth = result.depthM;
    var left = 36, right = 228, top = 36, bot = 280;
    var scale = (bot - top) / Math.max(depth, 1);
    function yOf(levelM) { return bot - levelM * scale; }

    var body = '';
    body += '<rect x="' + left + '" y="' + top + '" width="' + (right - left) + '" height="' + (bot - top) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    var water = Math.min(depth, Math.max(0, s.levels.dutyStartM));
    body += '<rect x="' + (left + 2) + '" y="' + yOf(water) + '" width="' + (right - left - 4) + '" height="' + (bot - yOf(water) - 1) + '" fill="#7dd3fc" opacity="0.7"/>';

    if (well.dryWell) {
      body += '<rect x="' + right + '" y="' + (top + 40) + '" width="46" height="' + (bot - top - 40) + '" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>';
    }

    result.pumps.forEach(function (p, i) {
      var px = left + 28 + i * 36;
      if (s.mount === 'wet') {
        body += '<rect x="' + (px - 8) + '" y="' + (bot - 22) + '" width="16" height="18" fill="#0f766e"/>';
        body += '<rect x="' + (px - 10) + '" y="' + (bot - 10) + '" width="20" height="8" fill="#334155"/>';
        body += '<line x1="' + (px - 6) + '" y1="' + (top + 8) + '" x2="' + (px - 6) + '" y2="' + (bot - 10) + '" stroke="#64748b" stroke-width="1.6"/>';
        body += '<line x1="' + (px + 6) + '" y1="' + (top + 8) + '" x2="' + (px + 6) + '" y2="' + (bot - 10) + '" stroke="#64748b" stroke-width="1.6"/>';
      } else {
        var dx = well.dryWell ? right + 16 : px;
        body += '<rect x="' + (dx - 8) + '" y="' + (bot - 28) + '" width="16" height="22" fill="#0f766e"/>';
      }
      body += '<text x="' + px + '" y="' + (bot + 14) + '" text-anchor="middle" font-size="10" fill="#0f172a">P' + (i + 1) + '</text>';
    });

    result.chains.forEach(function (ch, ci) {
      var d = '';
      ch.nodes.forEach(function (n, i) {
        var x = left + 28 + ci * 36 + n.z * 18;
        var y = yOf(n.y);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      });
      body += '<path d="' + d + '" fill="none" stroke="#b45309" stroke-width="2"/>';
    });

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
    var labelX = well.dryWell ? 318 : 248;
    marks.forEach(function (m) {
      var ly = m.y;
      if (ly - lastY < 16) ly = lastY + 16;
      lastY = ly;
      body += '<line x1="' + (well.dryWell ? 292 : right) + '" y1="' + m.y + '" x2="' + (labelX - 4) + '" y2="' + ly + '" stroke="#94a3b8"/>';
      body += '<text x="' + labelX + '" y="' + (ly + 3) + '" font-size="10" fill="#0f172a">' + esc(m.name) + ' ' + m.v.toFixed(2) + '</text>';
    });

    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Section view">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0b5cad">Section · levels above invert</text>' +
      body + '</svg>';
  }

  function simChart(sim) {
    var W = 380, H = 180, pad = 28;
    var series = sim.series;
    if (!series.length) return '';
    var tMax = series[series.length - 1].t || 1;
    var lMax = 0.5;
    series.forEach(function (p) { if (p.level > lMax) lMax = p.level; });
    lMax *= 1.1;
    function X(t) { return pad + (t / tMax) * (W - pad - 8); }
    function Y(l) { return H - pad - (l / lMax) * (H - pad - 10); }
    var d = '';
    series.forEach(function (p, i) {
      d += (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.level).toFixed(1) + ' ';
    });
    var bars = '';
    series.forEach(function (p, i) {
      if (i % 8) return;
      var on = p.running.filter(Boolean).length;
      if (!on) return;
      bars += '<rect x="' + X(p.t).toFixed(1) + '" y="' + (H - pad + 4) + '" width="3" height="' + (on * 4) + '" fill="#0f766e"/>';
    });
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Level simulation">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' +
      '<text x="8" y="14" font-size="11" fill="#475569">Level m</text>' +
      '<path d="' + d + '" fill="none" stroke="#0b5cad" stroke-width="2"/>' +
      bars +
      '<text x="' + (W - 70) + '" y="' + (H - 8) + '" font-size="11" fill="#475569">Time</text>' +
      '</svg>';
  }

  root.WetWellDraw = { planSvg: planSvg, sectionSvg: sectionSvg, simChart: simChart };
})(typeof window !== 'undefined' ? window : global);
