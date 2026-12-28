/* pumps-chart.js — H–Q chart: pump curve, system curve, BEP band, duty point. */
(function (root) {
  'use strict';

  var L = root.PumpLogic;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function niceMax(v) {
    if (!(v > 0)) return 1;
    if (v <= 10) return Math.ceil(v);
    if (v <= 25) return Math.ceil(v / 2) * 2;
    if (v <= 60) return Math.ceil(v / 5) * 5;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    return Math.ceil(v / p) * p;
  }

  function draw(host, state) {
    if (!host) return;
    var curve = state.curve;
    var sys = state.sys;
    var duty = state.duty;
    var overlay = state.overlay;
    var W = 400, H = 268;
    var padL = 44, padR = 14, padT = 22, padB = 40;
    var plotW = W - padL - padR, plotH = H - padT - padB;

    var qMax = Math.max(curve.runQ * 1.08, overlay ? overlay.runQ * 1.08 : 0, duty && duty.ok ? duty.qLs * 1.12 : 0, 1);
    qMax = niceMax(qMax);
    var hMax = Math.max(curve.shutoff * 1.15, overlay ? overlay.shutoff * 1.15 : 0, 1);
    for (var qs = 0; qs <= qMax; qs += qMax / 16) {
      hMax = Math.max(hMax, L.systemHeadAt(qs, sys) * 1.08);
    }
    hMax = niceMax(hMax);

    function xOf(q) { return padL + (q / qMax) * plotW; }
    function yOf(h) { return padT + plotH - (h / hMax) * plotH; }

    var band = L.bepBand(curve);
    var svg = [];
    svg.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Pump and system curves">');
    svg.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#f8fafc"/>');
    svg.push('<rect x="' + xOf(band.lo) + '" y="' + padT + '" width="' + Math.max(0, xOf(band.hi) - xOf(band.lo)) + '" height="' + plotH + '" fill="#bbf7d0" opacity="0.55"/>');

    function ticks(max, n) {
      var step = niceMax(max / n);
      var out = [];
      for (var v = 0; v <= max + 1e-9; v += step) out.push(v);
      return out;
    }
    ticks(qMax, 4).forEach(function (q) {
      var x = xOf(q);
      svg.push('<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0"/>');
      svg.push('<text x="' + x + '" y="' + (H - 18) + '" text-anchor="middle" font-size="10" fill="#334155">' + (Math.round(q * 10) / 10) + '</text>');
    });
    ticks(hMax, 4).forEach(function (h) {
      var y = yOf(h);
      svg.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (padL + plotW) + '" y2="' + y + '" stroke="#e2e8f0"/>');
      svg.push('<text x="' + (padL - 6) + '" y="' + (y + 3) + '" text-anchor="end" font-size="10" fill="#334155">' + (Math.round(h * 10) / 10) + '</text>');
    });

    svg.push('<text x="' + (padL + plotW / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Flow (L/s)</text>');
    svg.push('<text x="12" y="' + (padT + plotH / 2) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a" transform="rotate(-90 12 ' + (padT + plotH / 2) + ')">Head (m)</text>');

    function pathPump(c, color, dash) {
      var f = L.fitCurve(c);
      var d = '';
      var n = 48;
      for (var i = 0; i <= n; i++) {
        var q = (c.runQ * 1.05) * i / n;
        var h = L.curveHead(f, q);
        if (h < 0) h = 0;
        d += (i ? 'L' : 'M') + xOf(q).toFixed(1) + ' ' + yOf(h).toFixed(1);
      }
      svg.push('<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.2"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>');
    }
    function pathSys() {
      var d = '';
      var n = 48;
      for (var i = 0; i <= n; i++) {
        var q = qMax * i / n;
        var h = L.systemHeadAt(q, sys);
        d += (i ? 'L' : 'M') + xOf(q).toFixed(1) + ' ' + yOf(Math.min(h, hMax)).toFixed(1);
      }
      svg.push('<path d="' + d + '" fill="none" stroke="#0f766e" stroke-width="2.2"/>');
    }

    pathSys();
    pathPump(curve, '#0b5cad', false);
    if (overlay) pathPump(overlay, '#b45309', true);

    if (duty && duty.ok) {
      var dx = xOf(duty.qLs), dy = yOf(duty.hM);
      svg.push('<circle cx="' + dx + '" cy="' + dy + '" r="5.5" fill="#be123c" stroke="#fff" stroke-width="1.5"/>');
      var label = 'Duty ' + duty.qLs.toFixed(1) + ' L/s';
      var lx = dx + 8, ly = dy - 12;
      if (lx > W - 88) lx = dx - 86;
      if (ly < 28) ly = dy + 18;
      svg.push('<rect x="' + (lx - 2) + '" y="' + (ly - 10) + '" width="78" height="13" rx="2" fill="#fff" opacity="0.92"/>');
      svg.push('<text x="' + lx + '" y="' + ly + '" font-size="10" font-weight="700" fill="#9f1239">' + label + '</text>');
    }

    svg.push('<text x="' + (padL + 4) + '" y="14" font-size="10" fill="#0b5cad" font-weight="700">Pump</text>');
    svg.push('<text x="' + (padL + 42) + '" y="14" font-size="10" fill="#0f766e" font-weight="700">System</text>');
    svg.push('<text x="' + (padL + 92) + '" y="14" font-size="10" fill="#166534" font-weight="700">BEP band</text>');
    if (overlay) svg.push('<text x="' + (padL + 158) + '" y="14" font-size="10" fill="#b45309" font-weight="700">Scaled</text>');
    svg.push('</svg>');
    host.innerHTML = svg.join('');
  }

  root.PumpChart = { draw: draw, esc: esc };
})(typeof window !== 'undefined' ? window : global);
