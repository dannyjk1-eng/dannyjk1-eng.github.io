/* ww-draw.js — 2D plan and section. South (+Z) is the dry-well side.
 * Benching is concrete fill against the walls: thick at the wall, sloping
 * down to a flat pad under the pump suctions.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch];
    });
  }
  function wellHalfZ(well) { return well.shape === 'rect' ? well.widthM / 2 : well.diameterM / 2; }
  function wellHalfX(well) { return well.shape === 'rect' ? well.lengthM / 2 : well.diameterM / 2; }

  function txt(x, y, s, opt) {
    opt = opt || {};
    return '<text x="' + Number(x).toFixed(1) + '" y="' + Number(y).toFixed(1) + '" text-anchor="' + (opt.anchor || 'start') +
      '" font-size="' + (opt.size || 10) + '" fill="' + (opt.fill || '#0f172a') + '"' +
      (opt.weight ? ' font-weight="' + opt.weight + '"' : '') + '>' + esc(s) + '</text>';
  }

  function bowtie(x, y, vertical, fill, stroke) {
    var a, b;
    if (vertical) {
      a = (x - 6) + ',' + (y - 7) + ' ' + (x + 6) + ',' + (y - 7) + ' ' + x + ',' + y;
      b = (x - 6) + ',' + (y + 7) + ' ' + (x + 6) + ',' + (y + 7) + ' ' + x + ',' + y;
    } else {
      a = (x - 7) + ',' + (y - 6) + ' ' + (x - 7) + ',' + (y + 6) + ' ' + x + ',' + y;
      b = (x + 7) + ',' + (y - 6) + ' ' + (x + 7) + ',' + (y + 6) + ' ' + x + ',' + y;
    }
    return '<polygon points="' + a + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>' +
      '<polygon points="' + b + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>';
  }
  function symGate(x, y, vertical) { return bowtie(x, y, vertical, '#1d4ed8', '#1e3a8a'); }
  function symNrv(x, y, vertical) {
    var flap = vertical
      ? '<path d="M' + (x - 5) + ' ' + (y - 1) + ' L' + x + ' ' + (y + 6) + ' L' + (x + 5) + ' ' + (y - 1) + '" fill="none" stroke="#7c2d12" stroke-width="1.5"/>'
      : '<path d="M' + (x - 1) + ' ' + (y - 5) + ' L' + (x + 6) + ' ' + y + ' L' + (x - 1) + ' ' + (y + 5) + '" fill="none" stroke="#7c2d12" stroke-width="1.5"/>';
    return bowtie(x, y, vertical, '#f59e0b', '#9a3412') + flap;
  }
  function symMeter(x, y, tag) {
    return '<circle cx="' + x + '" cy="' + y + '" r="8.5" fill="#ccfbf1" stroke="#0f766e" stroke-width="1.6"/>' +
      txt(x, y + 3, tag || 'FM', { anchor: 'middle', size: 7, fill: '#115e59', weight: '700' });
  }
  function symPuddle(x, y, vertical) {
    if (vertical) {
      return '<rect x="' + (x - 10) + '" y="' + (y - 3.5) + '" width="20" height="7" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>';
    }
    return '<rect x="' + (x - 3.5) + '" y="' + (y - 10) + '" width="7" height="20" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>';
  }
  function symTee(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#334155"/>';
  }
  function symBauer(x, y, vertical) {
    var bx = vertical ? x + 14 : x;
    var by = vertical ? y : y - 14;
    return '<line x1="' + x + '" y1="' + y + '" x2="' + bx + '" y2="' + by + '" stroke="#6d28d9" stroke-width="2"/>' +
      '<circle cx="' + bx + '" cy="' + by + '" r="4.4" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.4"/>' +
      '<rect x="' + (bx - 3.2) + '" y="' + (by - 2) + '" width="6.4" height="4" fill="#6d28d9"/>';
  }
  function symReturn(x, y, vertical) {
    var bx = vertical ? x - 14 : x;
    var by = vertical ? y : y + 14;
    return '<line x1="' + x + '" y1="' + y + '" x2="' + bx + '" y2="' + by + '" stroke="#0369a1" stroke-width="2"/>' +
      '<circle cx="' + bx + '" cy="' + by + '" r="3.2" fill="#0369a1"/>';
  }
  function symReducer(x, y, vertical) {
    if (vertical) return '<polygon points="' + (x - 6) + ',' + (y - 6) + ' ' + (x + 6) + ',' + (y - 6) + ' ' + (x + 3) + ',' + (y + 6) + ' ' + (x - 3) + ',' + (y + 6) + '" fill="#fff" stroke="#475569"/>';
    return '<polygon points="' + (x - 6) + ',' + (y - 6) + ' ' + (x + 6) + ',' + (y - 3) + ' ' + (x + 6) + ',' + (y + 3) + ' ' + (x - 6) + ',' + (y + 6) + '" fill="#fff" stroke="#475569"/>';
  }
  function fittingSymbol(type, x, y, vertical, tag) {
    if (type === 'gate') return symGate(x, y, vertical);
    if (type === 'nrv') return symNrv(x, y, vertical);
    if (type === 'meter') return symMeter(x, y, tag);
    if (type === 'puddle') return symPuddle(x, y, vertical);
    if (type === 'tee') return symTee(x, y);
    if (type === 'bauer') return symBauer(x, y, vertical);
    if (type === 'returntee') return symReturn(x, y, vertical);
    return '';
  }

  function keyBox(x, y, w) {
    var items = [
      { d: function (sx, sy) { return '<circle cx="' + sx + '" cy="' + sy + '" r="6" fill="#0f766e"/>'; }, n: 'Pump' },
      { d: function (sx, sy) { return '<path d="M' + (sx - 7) + ' ' + (sy + 5) + ' h14 v-4 h-4 v-6 h-6 v6 h-4 z" fill="#64748b"/>'; }, n: 'Pedestal' },
      { d: function (sx, sy) { return '<circle cx="' + (sx - 4) + '" cy="' + sy + '" r="2.3" fill="none" stroke="#57534e" stroke-width="1.3"/><circle cx="' + (sx + 4) + '" cy="' + sy + '" r="2.3" fill="none" stroke="#57534e" stroke-width="1.3"/>'; }, n: 'Guide rails' },
      { d: function (sx, sy) { return '<rect x="' + (sx - 2) + '" y="' + (sy - 7) + '" width="4" height="14" fill="#c2410c"/>'; }, n: 'Riser' },
      { d: function (sx, sy) { return symPuddle(sx, sy, false); }, n: 'Puddle flange' },
      { d: function (sx, sy) { return symMeter(sx, sy, 'FM'); }, n: 'Flow meter' },
      { d: function (sx, sy) { return symNrv(sx, sy, false); }, n: 'NRV' },
      { d: function (sx, sy) { return symGate(sx, sy, false); }, n: 'Gate / IV' },
      { d: function (sx, sy) { return symTee(sx, sy); }, n: 'Tee' },
      { d: function (sx, sy) { return symBauer(sx, sy, false); }, n: 'Bauer + cap' },
      { d: function (sx, sy) { return symReturn(sx, sy, false); }, n: 'Tank return' },
      { d: function (sx, sy) { return symReducer(sx, sy, false); }, n: 'Reducer' },
      { d: function (sx, sy) { return '<rect x="' + (sx - 7) + '" y="' + (sy - 5) + '" width="14" height="10" fill="none" stroke="#334155" stroke-dasharray="3 2"/>'; }, n: 'Access hatch' },
      { d: function (sx, sy) { return '<rect x="' + (sx - 6) + '" y="' + (sy - 3) + '" width="12" height="6" fill="#0369a1"/>'; }, n: 'Inlet' }
    ];
    var cols = 2, rowH = 18;
    var rows = Math.ceil(items.length / cols);
    var h = 18 + rows * rowH + 8;
    var body = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" stroke="#cbd5e1" rx="6"/>';
    body += txt(x + 8, y + 14, 'Key', { size: 10, weight: '700', fill: '#0b5cad' });
    items.forEach(function (it, i) {
      var col = i % cols, row = Math.floor(i / cols);
      var sx = x + 18 + col * (w / 2);
      var sy = y + 30 + row * rowH;
      body += it.d(sx, sy);
      body += txt(sx + 18, sy + 3, it.n, { size: 9, fill: '#334155' });
    });
    return { svg: body, h: h };
  }

  function leader(x1, y1, x2, y2) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#64748b" stroke-width="1"/>';
  }

  function planSvg(result) {
    var s = result.state;
    var well = s.well;
    var dry = well.dryWell;
    var halfZ = wellHalfZ(well);
    var halfX = wellHalfX(well);
    var zSouth = halfZ + (dry ? well.dryWidthM : 0.8);
    if (result.header && result.header.end) zSouth = Math.max(zSouth, result.header.end.z + 0.35);
    var W = 640;
    var cx = 320;
    var scale = 64;
    var cy = 78 + halfZ * scale;
    function X(x) { return cx + x * scale; }
    function Y(z) { return cy + z * scale; }

    var body = '';
    if (well.shape === 'circ') {
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (halfX * scale) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    } else {
      body += '<rect x="' + X(-halfX) + '" y="' + Y(-halfZ) + '" width="' + (halfX * 2 * scale) + '" height="' + (halfZ * 2 * scale) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    }

    if (result.bench && result.bench.on) {
      var padR = result.bench.padR * scale;
      var wallR = halfX * scale;
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + wallR + '" fill="none" stroke="#a8a29e" stroke-width="' + Math.max(8, wallR - padR) + '" opacity="0.35"/>';
      body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + padR + '" fill="#f5f5f4" stroke="#78716c" stroke-width="1.2"/>';
      result.pumps.forEach(function (p) {
        body += '<circle cx="' + X(p.x) + '" cy="' + Y(p.z) + '" r="' + (0.28 * scale) + '" fill="none" stroke="#78716c" stroke-width="1" stroke-dasharray="3 2"/>';
      });
    }

    var wellBottom = Y(halfZ);
    var dryLeft = cx, dryTop = wellBottom + 8, dryW = 0, dryH = 0;
    if (dry) {
      dryW = Math.max(halfX * 2, well.dryLengthM) * scale + 36;
      dryH = well.dryWidthM * scale;
      dryLeft = cx - dryW / 2;
      body += '<rect x="' + dryLeft + '" y="' + dryTop + '" width="' + dryW + '" height="' + dryH + '" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>';
      body += txt(dryLeft + 8, dryTop + dryH - 10, 'Dry well', { size: 11, fill: '#334155', weight: '700' });
    }

    body += '<rect x="' + (cx - 9) + '" y="' + (Y(-halfZ) - 4) + '" width="18" height="9" fill="#0369a1"/>';
    body += txt(cx + 16, Y(-halfZ) - 8, 'Inlet', { size: 10, fill: '#0369a1', weight: '700' });

    if (result.hatch) {
      var hx = cx - result.hatch.w * scale / 2;
      var hy = cy - result.hatch.d * scale / 2;
      body += '<rect x="' + hx + '" y="' + hy + '" width="' + (result.hatch.w * scale) + '" height="' + (result.hatch.d * scale) + '" fill="none" stroke="#334155" stroke-width="1.4" stroke-dasharray="4 3"/>';
      body += leader(cx, hy, cx, hy - 16);
      body += txt(cx + 6, hy - 18, 'Hatch', { size: 10, fill: '#334155', weight: '700' });
    }

    result.pumps.forEach(function (p, i) {
      var px = X(p.x);
      if (s.mount === 'wet') {
        var pumpY = Y(p.z) - 28;
        var clawY = Y(p.z) - 12;
        var railY = Y(p.z) + 2;
        var pedY = Y(p.z) + 16;
        body += '<rect x="' + (px - 9) + '" y="' + (pedY - 7) + '" width="18" height="14" fill="#64748b" stroke="#334155"/>';
        body += '<circle cx="' + (px - 5) + '" cy="' + railY + '" r="2.4" fill="none" stroke="#44403c" stroke-width="1.3"/>';
        body += '<circle cx="' + (px + 5) + '" cy="' + railY + '" r="2.4" fill="none" stroke="#44403c" stroke-width="1.3"/>';
        body += '<rect x="' + (px - 6) + '" y="' + (clawY - 4) + '" width="12" height="8" fill="#2dd4bf" stroke="#0f766e"/>';
        body += '<circle cx="' + (px + 8) + '" cy="' + (pedY + 8) + '" r="3.4" fill="#c2410c"/>';
        body += '<circle cx="' + px + '" cy="' + pumpY + '" r="11" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>';
        body += txt(px, pumpY + 3.5, 'P' + (i + 1), { anchor: 'middle', size: 10, fill: '#fff', weight: '700' });
      } else {
        body += '<circle cx="' + px + '" cy="' + Y(p.z) + '" r="11" fill="#0f766e"/>';
        body += txt(px, Y(p.z) + 3.5, 'P' + (i + 1), { anchor: 'middle', size: 10, fill: '#fff', weight: '700' });
      }
    });

    if (s.mount === 'wet' && result.pumps[0]) {
      var p0 = result.pumps[0];
      var baseY = Y(p0.z);
      var rows = [
        { name: 'P1 pump', fx: X(p0.x) - 12, fy: baseY - 28 },
        { name: 'Claw', fx: X(p0.x) - 8, fy: baseY - 12 },
        { name: 'Rails', fx: X(p0.x) - 7, fy: baseY + 2 },
        { name: 'Pedestal', fx: X(p0.x) - 10, fy: baseY + 16 },
        { name: 'Riser', fx: X(p0.x) + 8, fy: baseY + 32 }
      ];
      rows.forEach(function (r) {
        body += txt(16, r.fy + 3, r.name, { size: 10, fill: '#334155' });
        body += leader(74, r.fy, r.fx, r.fy);
      });
      if (result.pumps[1]) {
        var p1 = result.pumps[1];
        body += leader(X(p1.x) + 12, Y(p1.z) - 28, X(halfX) + 18, Y(p1.z) - 28);
        body += txt(X(halfX) + 22, Y(p1.z) - 25, 'P2 pump', { size: 10, fill: '#134e4a', weight: '700' });
      }
    }

    function drawChain(ch, side) {
      if (!ch) return;
      var d = '';
      ch.nodes.forEach(function (n, i) { d += (i ? 'L' : 'M') + X(n.x).toFixed(1) + ' ' + Y(n.z).toFixed(1) + ' '; });
      body += '<path d="' + d + '" fill="none" stroke="#c2410c" stroke-width="2.4"/>';
      ch.segs.forEach(function (seg) {
        var dx = X(seg.to.x) - X(seg.from.x);
        var dy = Y(seg.to.z) - Y(seg.from.z);
        if (Math.sqrt(dx * dx + dy * dy) < 4) return;
        var mx = X((seg.from.x + seg.to.x) / 2);
        var my = Y((seg.from.z + seg.to.z) / 2);
        var vertical = Math.abs(seg.to.z - seg.from.z) >= Math.abs(seg.to.x - seg.from.x);
        var sym = fittingSymbol(seg.type, mx, my, vertical, seg.tag);
        if (!sym) return;
        body += sym;
        if (!seg.tag) return;
        var lx = side < 0 ? dryLeft - 8 : dryLeft + dryW + 8;
        var anchor = side < 0 ? 'end' : 'start';
        if (!dry) { lx = mx + side * 28; }
        body += leader(mx + side * 10, my, lx, my);
        body += txt(lx + (side < 0 ? -4 : 4), my + 3, seg.tag, { anchor: anchor, size: 10, fill: '#0f172a', weight: '700' });
      });
    }

    (result.manifolds || []).forEach(function (m) {
      body += '<path d="M' + X(m.from.x).toFixed(1) + ' ' + Y(m.from.z).toFixed(1) + ' L' + X(m.to.x).toFixed(1) + ' ' + Y(m.to.z).toFixed(1) + '" fill="none" stroke="#c2410c" stroke-width="2.4"/>';
    });
    result.chains.forEach(function (ch, i) {
      var side = (result.pumps[i] && result.pumps[i].x <= 0) ? -1 : 1;
      if (result.pumps.length === 1) side = -1;
      drawChain(ch, side);
    });
    drawChain(result.header, 1);

    var dimY = (dry ? dryTop + dryH : Y(halfZ)) + 22;
    var dim = well.shape === 'circ' ? 'Ø ' + well.diameterM.toFixed(2) + ' m' : well.lengthM.toFixed(2) + ' × ' + well.widthM.toFixed(2) + ' m';
    body += txt(cx, dimY, dim + ' · DN' + s.dn + (result.bench && result.bench.on ? ' · bench ' + result.bench.angleDeg + '° at the wall' : ''), { anchor: 'middle', size: 10, fill: '#475569' });

    var key = keyBox(16, dimY + 12, W - 32);
    var H = dimY + 12 + key.h + 14;
    var title = dry ? 'Plan · south is the dry well' : 'Plan · discharge to outlet';
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H.toFixed(0) + '" width="100%" role="img" aria-label="Plan view">' +
      '<rect width="' + W + '" height="' + H.toFixed(0) + '" fill="#f8fafc"/>' +
      txt(16, 20, title, { size: 13, fill: '#0b5cad', weight: '700' }) + body + key.svg + '</svg>';
  }

  function callout(labelX, labelY, featureX, featureY, text, anchor) {
    var startX = anchor === 'end' ? labelX - text.length * 5.6 - 6 : labelX + text.length * 5.6 + 6;
    var elbowX = anchor === 'end' ? Math.min(startX - 10, featureX + 18) : Math.max(startX + 8, featureX - 18);
    return '<polyline points="' + startX.toFixed(1) + ',' + (labelY - 3).toFixed(1) + ' ' +
      elbowX.toFixed(1) + ',' + (labelY - 3).toFixed(1) + ' ' +
      elbowX.toFixed(1) + ',' + featureY.toFixed(1) + ' ' +
      featureX.toFixed(1) + ',' + featureY.toFixed(1) + '" fill="none" stroke="#64748b" stroke-width="1"/>' +
      txt(labelX, labelY, text, { anchor: anchor || 'start', size: 10, fill: '#334155', weight: '700' });
  }

  function pumpDetail(result, x, y, w) {
    var s = result.state;
    var h = 340;
    var body = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" stroke="#cbd5e1" rx="6"/>';
    body += txt(x + 12, y + 20, 'Pump connection detail', { size: 13, fill: '#0b5cad', weight: '700' });
    if (s.mount !== 'wet') {
      body += txt(x + 12, y + 48, 'Dry-mounted pumps do not use the claw and pedestal connection.', { size: 11, fill: '#475569' });
      return { svg: body, h: h };
    }
    var floor = y + 300;
    var pumpX = x + 250;
    var pedX = x + 390;
    /* Larger-scale Flygt / Sulzer connection. Sizes are schematic. ⚠ */
    body += '<line x1="' + (x + 40) + '" y1="' + floor + '" x2="' + (x + w - 40) + '" y2="' + floor + '" stroke="#64748b" stroke-width="2"/>';
    body += '<line x1="' + pumpX + '" y1="' + (y + 42) + '" x2="' + pumpX + '" y2="' + (floor - 168) + '" stroke="#a8a29e" stroke-width="2.4"/>';
    body += '<rect x="' + (pumpX - 22) + '" y="' + (floor - 168) + '" width="44" height="58" rx="4" fill="#134e4a"/>';
    body += '<ellipse cx="' + pumpX + '" cy="' + (floor - 78) + '" rx="36" ry="28" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>';
    body += '<rect x="' + (pumpX - 12) + '" y="' + (floor - 48) + '" width="24" height="16" fill="#115e59"/>';
    body += '<rect x="' + (pumpX + 34) + '" y="' + (floor - 92) + '" width="22" height="28" fill="#0f766e" stroke="#134e4a"/>';
    body += '<rect x="' + (pumpX + 56) + '" y="' + (floor - 96) + '" width="8" height="36" fill="#115e59"/>';
    body += '<rect x="' + (pumpX + 66) + '" y="' + (floor - 100) + '" width="28" height="44" fill="#14b8a6" stroke="#115e59"/>';
    body += '<path d="M' + (pumpX + 70) + ' ' + (floor - 100) + ' h20 v-12 h-20 z" fill="#0f766e"/>';
    body += '<rect x="' + (pedX - 28) + '" y="' + (floor - 14) + '" width="16" height="14" fill="#475569"/>';
    body += '<rect x="' + (pedX + 16) + '" y="' + (floor - 14) + '" width="16" height="14" fill="#475569"/>';
    body += '<rect x="' + (pedX - 18) + '" y="' + (floor - 78) + '" width="14" height="64" fill="#64748b"/>';
    body += '<rect x="' + (pedX - 22) + '" y="' + (floor - 92) + '" width="10" height="40" fill="#1e293b"/>';
    body += '<path d="M' + (pedX - 8) + ' ' + (floor - 78) + ' h36 v-28 h-16 v-22 h-20 z" fill="#64748b" stroke="#334155"/>';
    body += '<rect x="' + (pedX - 4) + '" y="' + (floor - 136) + '" width="28" height="8" fill="#1e293b"/>';
    body += '<rect x="' + (pedX + 6) + '" y="' + (y + 48) + '" width="10" height="' + (floor - 136 - (y + 48)) + '" fill="#c2410c"/>';
    body += '<line x1="' + (pedX - 16) + '" y1="' + (y + 56) + '" x2="' + (pedX - 16) + '" y2="' + (floor - 70) + '" stroke="#57534e" stroke-width="3"/>';
    body += '<line x1="' + (pedX + 28) + '" y1="' + (y + 56) + '" x2="' + (pedX + 28) + '" y2="' + (floor - 70) + '" stroke="#78716c" stroke-width="3"/>';
    body += '<rect x="' + (pedX - 22) + '" y="' + (floor - 78) + '" width="10" height="12" fill="#334155"/>';
    body += '<rect x="' + (pedX + 24) + '" y="' + (floor - 78) + '" width="10" height="12" fill="#334155"/>';
    body += '<rect x="' + (pedX - 24) + '" y="' + (y + 48) + '" width="64" height="8" fill="#78716c"/>';

    var leftLabels = [
      { t: 'Lifting chain', fy: y + 78, fx: pumpX },
      { t: 'Motor', fy: floor - 140, fx: pumpX - 22 },
      { t: 'Volute', fy: floor - 78, fx: pumpX - 36 }
    ];
    leftLabels.forEach(function (lb) {
      body += callout(x + 14, lb.fy + 3, lb.fx, lb.fy, lb.t, 'start');
    });
    var rightLabels = [
      { t: 'Rails', fy: y + 120, fx: pedX + 28 },
      { t: 'Top outlet flange', fy: floor - 132, fx: pedX + 24 },
      { t: '90° bend', fy: floor - 108, fx: pedX + 12 },
      { t: 'Discharge flange', fy: floor - 78, fx: pumpX + 60 },
      { t: 'Claw', fy: floor - 78, fx: pumpX + 80 },
      { t: 'Inlet face', fy: floor - 70, fx: pedX - 22 },
      { t: 'Rail spigots', fy: floor - 72, fx: pedX + 29 },
      { t: 'Feet', fy: floor - 6, fx: pedX + 24 }
    ];
    var prev = y + 40;
    rightLabels.forEach(function (lb) {
      var ly = Math.max(lb.fy + 3, prev + 16);
      prev = ly;
      body += callout(x + w - 14, ly, lb.fx, lb.fy, lb.t, 'end');
    });
    body += txt(x + 12, y + h - 12, 'Schematic sizes. Confirm the maker drawing for this pump and pedestal. ⚠', { size: 10, fill: '#92400e' });
    return { svg: body, h: h };
  }

  function sectionSvg(result) {
    var s = result.state;
    var well = s.well;
    var W = 800;
    var depth = result.depthM;
    var left = 168, top = 58, bot = 560;
    var halfZ = wellHalfZ(well);
    var zMin = -halfZ;
    var zMax = halfZ + (well.dryWell ? well.dryWidthM : 0.8);
    if (result.header && result.header.end) zMax = Math.max(zMax, result.header.end.z + 0.25);
    var plotRight = 575;
    var scaleY = (bot - top) / Math.max(depth, 1);
    function yOf(levelM) { return bot - levelM * scaleY; }
    function xOf(z) { return left + (z - zMin) / (zMax - zMin) * (plotRight - left); }
    var wallX = xOf(halfZ);
    var pump = result.pumps[0] || { x: 0, z: 0 };
    var pedZ = pump.z + 0.18;

    var body = '';
    /* Cover slab and hatch. */
    body += '<rect x="' + (left - 8) + '" y="' + (top - 10) + '" width="' + (wallX - left + 16) + '" height="10" fill="#94a3b8" stroke="#334155"/>';
    body += '<rect x="' + (xOf(0) - 22) + '" y="' + (top - 10) + '" width="44" height="10" fill="#f8fafc" stroke="#334155" stroke-dasharray="3 2"/>';
    body += txt(xOf(0), top - 16, 'Hatch', { anchor: 'middle', size: 9, fill: '#334155', weight: '700' });

    body += '<rect x="' + left + '" y="' + top + '" width="' + (wallX - left) + '" height="' + (bot - top) + '" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>';
    var water = Math.min(depth, Math.max(0, s.levels.dutyStartM));
    body += '<rect x="' + (left + 2) + '" y="' + yOf(water) + '" width="' + (wallX - left - 4) + '" height="' + (bot - yOf(water) - 1) + '" fill="#7dd3fc" opacity="0.55"/>';
    body += '<line x1="' + (left + 2) + '" y1="' + yOf(water) + '" x2="' + (wallX - 2) + '" y2="' + yOf(water) + '" stroke="#0369a1" stroke-width="2"/>';
    body += txt(wallX - 8, yOf(water) - 8, 'Water ' + water.toFixed(2) + ' m', { anchor: 'end', size: 9, fill: '#0369a1', weight: '700' });

    if (well.dryWell) {
      body += '<rect x="' + wallX + '" y="' + (top + 28) + '" width="' + (plotRight - wallX) + '" height="' + (bot - top - 28) + '" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>';
      body += '<rect x="' + wallX + '" y="' + (top + 18) + '" width="' + (plotRight - wallX) + '" height="10" fill="#94a3b8" stroke="#334155"/>';
      body += txt(wallX + 8, top + 46, 'Dry well', { size: 10, fill: '#334155', weight: '700' });
    }

    if (result.bench && result.bench.on) {
      var bh = yOf(result.bench.heightM);
      var pad = Math.max(18, result.bench.padR * (wallX - left) / Math.max(halfZ, 0.4) * 0.55);
      var padL = xOf(0) - pad;
      var padR = xOf(0) + pad;
      body += '<polygon points="' + left + ',' + bot + ' ' + left + ',' + bh + ' ' + padL + ',' + bot + '" fill="#a8a29e"/>';
      body += '<polygon points="' + wallX + ',' + bot + ' ' + wallX + ',' + bh + ' ' + padR + ',' + bot + '" fill="#a8a29e"/>';
      body += '<rect x="' + padL + '" y="' + (bot - 4) + '" width="' + (padR - padL) + '" height="4" fill="#d6d3d1"/>';
      body += txt(left + 6, bh - 4, result.bench.angleDeg + '° bench', { size: 9, fill: '#44403c' });
    }

    var inletLevel = Math.min(depth - 0.35, s.levels.dutyStartM - 0.15);
    body += '<rect x="' + (left - 14) + '" y="' + (yOf(inletLevel) - 5) + '" width="20" height="10" fill="#0369a1"/>';

    /* Level sensor at the cover and backup floats. */
    body += '<rect x="' + (left + 16) + '" y="' + (top + 2) + '" width="10" height="8" fill="#0f172a"/>';
    body += '<line x1="' + (left + 21) + '" y1="' + (top + 10) + '" x2="' + (left + 21) + '" y2="' + yOf(water) + '" stroke="#0f172a" stroke-dasharray="2 2"/>';
    body += txt(left + 30, top + 12, s.levels.sensor === 'radar' ? 'Radar' : 'Ultrasonic', { size: 8, fill: '#0f172a' });
    if (s.levels.floats) {
      [s.levels.stopM, s.levels.dutyStartM, s.levels.hlaM].forEach(function (lv) {
        body += '<circle cx="' + (wallX - 16) + '" cy="' + yOf(lv) + '" r="4" fill="#f8fafc" stroke="#0f172a"/>';
      });
      body += txt(wallX - 52, yOf(s.levels.hlaM) - 8, 'Floats', { size: 8, fill: '#0f172a' });
    }

    var railTop = yOf(depth - (s.rails.upperDropM || 0.25));
    var pumpX = xOf(pump.z) - 8;
    var pedX = xOf(pedZ);
    if (s.mount === 'wet') {
      /* Twin rails from pedestal spigots to the upper bracket. */
      body += '<line x1="' + (pedX - 5) + '" y1="' + railTop + '" x2="' + (pedX - 5) + '" y2="' + (bot - 18) + '" stroke="#57534e" stroke-width="2.2"/>';
      body += '<line x1="' + (pedX + 5) + '" y1="' + railTop + '" x2="' + (pedX + 5) + '" y2="' + (bot - 18) + '" stroke="#78716c" stroke-width="2.2"/>';
      body += '<rect x="' + (pedX - 12) + '" y="' + (railTop - 4) + '" width="28" height="6" fill="#78716c"/>';
      body += txt(pedX + 18, railTop + 2, 'Upper bracket', { size: 8, fill: '#44403c' });
      if (s.rails.useIntermediate) {
        var midY = (railTop + bot) / 2;
        body += '<rect x="' + (pedX - 10) + '" y="' + (midY - 3) + '" width="36" height="6" fill="#a8a29e"/>';
      }

      /* Pump: chain, motor, volute, discharge flange, bottom suction. */
      body += '<line x1="' + pumpX + '" y1="' + (top + 2) + '" x2="' + pumpX + '" y2="' + (bot - 62) + '" stroke="#a8a29e" stroke-width="1.6"/>';
      body += '<rect x="' + (pumpX - 8) + '" y="' + (bot - 62) + '" width="16" height="22" rx="2" fill="#134e4a"/>';
      body += '<ellipse cx="' + pumpX + '" cy="' + (bot - 32) + '" rx="14" ry="11" fill="#0f766e" stroke="#134e4a"/>';
      body += '<rect x="' + (pumpX - 5) + '" y="' + (bot - 20) + '" width="10" height="8" fill="#115e59"/>';
      body += '<rect x="' + (pumpX + 12) + '" y="' + (bot - 38) + '" width="8" height="10" fill="#0f766e" stroke="#134e4a"/>';
      body += txt(pumpX, bot - 66, 'P1', { anchor: 'middle', size: 9, fill: '#134e4a', weight: '700' });

      /* Claw on the rails, seated on the pedestal inlet face. */
      body += '<rect x="' + (pumpX + 18) + '" y="' + (bot - 40) + '" width="14" height="16" fill="#14b8a6" stroke="#115e59"/>';
      body += '<path d="M' + (pumpX + 20) + ' ' + (bot - 40) + ' h10 v-6 h-10 z" fill="#0f766e"/>';

      /* Pedestal: feet, vertical inlet face, bend, top outlet. */
      body += '<rect x="' + (pedX - 12) + '" y="' + (bot - 8) + '" width="8" height="8" fill="#475569"/>';
      body += '<rect x="' + (pedX + 6) + '" y="' + (bot - 8) + '" width="8" height="8" fill="#475569"/>';
      body += '<rect x="' + (pedX - 8) + '" y="' + (bot - 28) + '" width="6" height="20" fill="#64748b"/>';
      body += '<path d="M' + (pedX - 8) + ' ' + (bot - 28) + ' h16 v-10 h-8 v-8 h-8 z" fill="#64748b" stroke="#334155"/>';
      body += '<rect x="' + (pedX - 2) + '" y="' + (yOf(0.50) - 3) + '" width="12" height="5" fill="#1e293b"/>';

      /* Riser straight up from the top outlet. */
      body += '<rect x="' + (pedX + 2) + '" y="' + yOf(2.05) + '" width="5" height="' + (yOf(0.50) - yOf(2.05)) + '" fill="#c2410c"/>';
    }

    var notes = [];
    notes.push({ t: 'Inlet', fx: left - 14, fy: yOf(inletLevel) });
    if (s.mount === 'wet') {
      notes.push({ t: 'Rails', fx: pedX - 5, fy: railTop + 36 });
      if (s.rails.useIntermediate) notes.push({ t: 'Intermediate bracket', fx: pedX - 10, fy: (railTop + bot) / 2 });
      notes.push({ t: 'Riser', fx: pedX + 4, fy: yOf(1.4) });
      notes.push({ t: 'Claw', fx: pumpX + 24, fy: bot - 32 });
      notes.push({ t: 'Pump', fx: pumpX - 14, fy: bot - 32 });
      notes.push({ t: 'Pedestal', fx: pedX, fy: bot - 16 });
    }
    notes.sort(function (a, b) { return a.fy - b.fy; });
    var placed = [];
    notes.forEach(function (n) {
      var ly = n.fy + 3;
      placed.forEach(function (py) { if (Math.abs(ly - py) < 16) ly = py + 16; });
      placed.push(ly);
      body += callout(8, ly, n.fx, n.fy, n.t, 'start');
    });

    /* Discharge through the wall into the dry well, fittings spaced on the run. */
    var ch = result.chains[0];
    if (ch) {
      var d = '';
      ch.nodes.forEach(function (n, i) {
        d += (i ? 'L' : 'M') + xOf(n.z).toFixed(1) + ' ' + yOf(n.y).toFixed(1) + ' ';
      });
      body += '<path d="' + d + '" fill="none" stroke="#c2410c" stroke-width="2.4"/>';
      var tagUp = true;
      ch.segs.forEach(function (seg) {
        if (Math.abs(seg.to.z - seg.from.z) < 0.04) return;
        var mx = xOf((seg.from.z + seg.to.z) / 2);
        var my = yOf((seg.from.y + seg.to.y) / 2);
        body += fittingSymbol(seg.type, mx, my, false, seg.tag);
        if (!seg.tag) return;
        var ly = tagUp ? my - 22 : my + 26;
        body += leader(mx, my + (tagUp ? -10 : 10), mx, ly + (tagUp ? 8 : -8));
        body += txt(mx, ly, seg.tag, { anchor: 'middle', size: 9, fill: '#0f172a', weight: '700' });
        tagUp = !tagUp;
      });
    }
    if (result.header) {
      var hd = '';
      result.header.nodes.forEach(function (n, i) {
        hd += (i ? 'L' : 'M') + xOf(n.z).toFixed(1) + ' ' + yOf(n.y).toFixed(1) + ' ';
      });
      body += '<path d="' + hd + '" fill="none" stroke="#c2410c" stroke-width="2.4"/>';
      var up = true;
      result.header.segs.forEach(function (seg) {
        if (Math.abs(seg.to.z - seg.from.z) < 0.04 && Math.abs(seg.to.x - seg.from.x) < 0.04) return;
        var mx = xOf((seg.from.z + seg.to.z) / 2);
        var my = yOf((seg.from.y + seg.to.y) / 2);
        body += fittingSymbol(seg.type, mx, my, false, seg.tag);
        if (!seg.tag) return;
        var ly = up ? my - 22 : my + 26;
        body += leader(mx, my + (up ? -10 : 10), mx, ly + (up ? 8 : -8));
        body += txt(mx, ly, seg.tag, { anchor: 'middle', size: 9, fill: '#0f172a', weight: '700' });
        up = !up;
      });
    }

    var marks = [
      { name: 'Cover', v: depth },
      { name: 'HLA', v: s.levels.hlaM },
      { name: 'Assist', v: s.levels.assistStartM },
      { name: 'Duty', v: s.levels.dutyStartM },
      { name: 'Stop', v: s.levels.stopM },
      { name: 'Low cut', v: s.levels.lowCutM },
      { name: 'Invert', v: 0 }
    ];
    marks.forEach(function (m) { m.y = m.name === 'Cover' ? top : (m.name === 'Invert' ? bot : yOf(m.v)); });
    marks.sort(function (a, b) { return a.y - b.y; });
    var lastY = top - 8;
    marks.forEach(function (m) {
      body += '<line x1="' + left + '" y1="' + m.y + '" x2="' + wallX + '" y2="' + m.y + '" stroke="#64748b" stroke-width="1" stroke-dasharray="5 4"/>';
      body += '<polygon points="' + (wallX + 2) + ',' + m.y + ' ' + (wallX + 12) + ',' + (m.y - 5) + ' ' + (wallX + 12) + ',' + (m.y + 5) + '" fill="#0f172a"/>';
      var ly = m.y;
      if (ly - lastY < 14) ly = lastY + 14;
      lastY = ly;
      body += leader(wallX + 12, m.y, 600, ly);
      body += txt(604, ly + 3, m.name + ' ' + m.v.toFixed(2) + ' m', { size: 10 });
    });

    body += txt(16, bot + 24, 'Section through P1. P2 uses the same pedestal, claw and rails beside P1. ⚠', { size: 9, fill: '#92400e' });
    var key = keyBox(16, bot + 36, W - 32);
    var H = bot + 36 + key.h + 14;
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H.toFixed(0) + '" width="100%" role="img" aria-label="Section view">' +
      '<rect width="' + W + '" height="' + H.toFixed(0) + '" fill="#f8fafc"/>' +
      txt(16, 20, 'Section · south to the right', { size: 13, fill: '#0b5cad', weight: '700' }) +
      body + key.svg + '</svg>';
  }

  function detailSvg(result) {
    var W = 800;
    var detail = pumpDetail(result, 8, 8, W - 16);
    var H = detail.h + 16;
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Pump connection detail">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' + detail.svg + '</svg>';
  }

  function simChart(sim, levels, pumpCount) {
    var W = 400, H = 256;
    var padL = 36, padR = 78, padT = 28, padB = 78;
    var series = sim.series;
    if (!series.length) return '';
    var tMax = series[series.length - 1].t || 1;
    var lMax = 0.5;
    series.forEach(function (p) { if (p.level > lMax) lMax = p.level; });
    if (levels) lMax = Math.max(lMax, levels.hlaM || 0, levels.assistStartM || 0, levels.dutyStartM || 0);
    lMax *= 1.12;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    function X(t) { return padL + (t / tMax) * plotW; }
    function Y(l) { return padT + plotH - (l / lMax) * plotH; }
    var body = '';
    for (var i = 0; i <= 4; i++) {
      var lv = (lMax * i) / 4;
      var y = Y(lv);
      body += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0"/>';
      body += '<text x="4" y="' + (y + 3).toFixed(1) + '" font-size="10" fill="#475569">' + lv.toFixed(1) + '</text>';
    }
    for (var j = 0; j <= 4; j++) {
      var tt = (tMax * j) / 4;
      body += '<text x="' + X(tt).toFixed(1) + '" y="' + (padT + plotH + 14) + '" text-anchor="middle" font-size="10" fill="#475569">' + (tt / 60).toFixed(0) + '</text>';
    }
    body += '<text x="4" y="14" font-size="10" fill="#475569">Level m</text>';
    body += '<text x="' + (W / 2) + '" y="' + (padT + plotH + 28) + '" text-anchor="middle" font-size="10" fill="#475569">Time min</text>';
    if (levels) {
      [{ name: 'Assist', v: levels.assistStartM, col: '#b45309' }, { name: 'Duty', v: levels.dutyStartM, col: '#0b5cad' }, { name: 'Stop', v: levels.stopM, col: '#0f766e' }].forEach(function (m) {
        var y = Y(m.v);
        body += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="' + m.col + '" stroke-dasharray="4 3"/>';
        body += '<text x="' + (W - padR + 4) + '" y="' + (y + 3).toFixed(1) + '" font-size="9" fill="' + m.col + '">' + m.name + ' ' + m.v.toFixed(2) + '</text>';
      });
    }
    var d = '';
    series.forEach(function (p, i) { d += (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.level).toFixed(1) + ' '; });
    body += '<path d="' + d + '" fill="none" stroke="#0f172a" stroke-width="1.8"/>';
    var colours = ['#0f766e', '#0b5cad', '#b45309'];
    var nP = pumpCount || 1;
    var laneTop = padT + plotH + 36;
    for (var p = 0; p < nP; p++) {
      body += '<text x="4" y="' + (laneTop + p * 12 + 8) + '" font-size="10" fill="' + colours[p] + '">P' + (p + 1) + '</text>';
    }
    var legend = '';
    for (var q = 0; q < nP; q++) {
      legend += '<rect x="' + (168 + q * 52) + '" y="6" width="10" height="10" fill="' + colours[q] + '"/>';
      legend += '<text x="' + (182 + q * 52) + '" y="15" font-size="10" fill="#0f172a">P' + (q + 1) + '</text>';
    }
    return '<svg class="draw" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Level simulation">' +
      '<rect width="' + W + '" height="' + H + '" fill="#f8fafc"/>' + legend + body + '</svg>';
  }

  root.WetWellDraw = { planSvg: planSvg, sectionSvg: sectionSvg, detailSvg: detailSvg, simChart: simChart };
})(typeof window !== 'undefined' ? window : global);
