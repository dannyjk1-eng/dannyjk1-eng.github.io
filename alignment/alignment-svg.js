/* alignment-svg.js — inline SVG diagrams for Shaft Alignment & Shim Calculator. */
(function (root) {
  'use strict';

  var INK = '#0f172a', MUTED = '#475569', LINE = '#94a3b8';
  var AMBER = '#d97706', RED = '#dc2626', GREEN = '#16a34a', TEAL = '#0f766e', BLUE = '#0b5cad';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 13) + '" fill="' + (o.fill || INK) +
      '" text-anchor="' + (o.anchor || 'middle') + '" font-weight="' + (o.weight || 500) + '"' +
      (o.italic ? ' font-style="italic"' : '') + '>' + esc(s) + '</text>';
  }
  function open(w, h, label) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' +
      esc(label) + '" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif">';
  }
  function defs() {
    return '<defs>' +
      '<marker id="al-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + INK + '"/></marker>' +
      '<marker id="al-arr-m" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + MUTED + '"/></marker>' +
      '<linearGradient id="al-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>' +
      '<linearGradient id="al-pump" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#99f6e4"/><stop offset="1" stop-color="#5eead4"/></linearGradient>' +
      '<linearGradient id="al-motor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdbfe"/><stop offset="1" stop-color="#93c5fd"/></linearGradient>' +
      '</defs>';
  }
  function dimLine(x1, x2, y, label, color) {
    color = color || INK;
    return '<line x1="' + x1 + '" y1="' + (y - 6) + '" x2="' + x1 + '" y2="' + (y + 6) + '" stroke="' + color + '" stroke-width="1"/>' +
      '<line x1="' + x2 + '" y1="' + (y - 6) + '" x2="' + x2 + '" y2="' + (y + 6) + '" stroke="' + color + '" stroke-width="1"/>' +
      '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + color + '" stroke-width="1.2" marker-start="url(#al-arr)" marker-end="url(#al-arr)"/>' +
      txt((x1 + x2) / 2, y - 6, label, { size: 13, weight: 700, fill: color });
  }

  /* ---------- 1. Setup & sign convention ---------- */
  function setupDiagram(o) {
    o = o || {};
    var rev = o.method === 'reverse';
    var W = 640, H = 330;
    var s = open(W, H, 'Setup and sign convention diagram') + defs();
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>';
    // machines
    var baseY = 196;
    s += '<rect x="20" y="96" width="150" height="100" rx="8" fill="url(#al-pump)" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += txt(95, 140, 'FIXED', { size: 15, weight: 800, fill: '#134e4a' });
    s += txt(95, 160, 'PUMP', { size: 15, weight: 800, fill: '#134e4a' });
    s += '<rect x="330" y="90" width="210" height="106" rx="10" fill="url(#al-motor)" stroke="' + BLUE + '" stroke-width="1.5"/>';
    s += txt(435, 136, 'MOVEABLE', { size: 15, weight: 800, fill: '#1e3a8a' });
    s += txt(435, 156, 'MOTOR', { size: 15, weight: 800, fill: '#1e3a8a' });
    // shafts + coupling
    s += '<rect x="170" y="126" width="60" height="22" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="258" y="126" width="72" height="22" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="222" y="112" width="16" height="50" fill="#cbd5e1" stroke="' + INK + '"/>';
    s += '<rect x="240" y="112" width="16" height="50" fill="#e2e8f0" stroke="' + INK + '"/>';
    s += '<rect x="256" y="112" width="2" height="50" fill="' + INK + '"/>';
    s += txt(300, 118, 'Coupling', { size: 11, fill: MUTED });
    // feet
    [[352, 392], [500, 540]].forEach(function (f) {
      s += '<rect x="' + f[0] + '" y="' + baseY + '" width="' + (f[1] - f[0]) + '" height="14" fill="#64748b"/>';
      s += '<rect x="' + (f[0] - 6) + '" y="' + (baseY + 14) + '" width="' + (f[1] - f[0] + 12) + '" height="5" fill="#f59e0b" stroke="#b45309" stroke-width="0.8"/>';
    });
    s += '<line x1="10" y1="' + (baseY + 19) + '" x2="630" y2="' + (baseY + 19) + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += txt(372, baseY + 40, 'Front feet', { size: 11, fill: MUTED });
    s += txt(520, baseY + 40, 'Rear feet', { size: 11, fill: MUTED });

    // dial indicators
    if (!rev) {
      // bracket from pump shaft over coupling, dial on rim + face
      s += '<path d="M196 126 L196 62 L262 62 L262 80" fill="none" stroke="#334155" stroke-width="3"/>';
      s += '<circle cx="262" cy="88" r="9" fill="#ffffff" stroke="' + INK + '" stroke-width="1.5"/>';
      s += '<line x1="262" y1="97" x2="262" y2="112" stroke="' + INK + '" stroke-width="1.5"/>';
      s += txt(262, 52, 'Rim DTI', { size: 11, weight: 700 });
      s += '<path d="M206 148 L206 180 L214 180" fill="none" stroke="#334155" stroke-width="3"/>';
      s += '<circle cx="200" cy="180" r="8" fill="#ffffff" stroke="' + INK + '" stroke-width="1.5"/>';
      s += '<line x1="208" y1="180" x2="222" y2="180" stroke="' + INK + '" stroke-width="1.5"/>';
      s += txt(196, 196, 'Face DTI', { size: 11, weight: 700, anchor: 'end' });
    } else {
      s += '<path d="M196 126 L196 62 L262 62 L262 80" fill="none" stroke="#334155" stroke-width="3"/>';
      s += '<circle cx="262" cy="88" r="9" fill="#ffffff" stroke="' + INK + '" stroke-width="1.5"/>';
      s += '<line x1="262" y1="97" x2="262" y2="112" stroke="' + INK + '" stroke-width="1.5"/>';
      s += txt(262, 52, 'S dial', { size: 11, weight: 700 });
      s += '<path d="M312 126 L312 70 L214 70 L214 96" fill="none" stroke="#7c3aed" stroke-width="3"/>';
      s += '<circle cx="214" cy="104" r="9" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5"/>';
      s += '<line x1="214" y1="113" x2="214" y2="126" stroke="#7c3aed" stroke-width="1.5"/>';
      s += txt(150, 70, 'M dial', { size: 11, weight: 700, fill: '#7c3aed' });
    }

    // dimensions
    var cpl = 248, sPlane = rev ? 262 : 248, mPlane = 214;
    var front = 372, rear = 520;
    if (rev) {
      s += '<line x1="' + mPlane + '" y1="196" x2="' + mPlane + '" y2="290" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
      s += '<line x1="' + sPlane + '" y1="160" x2="' + sPlane + '" y2="290" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
      s += dimLine(mPlane, sPlane, 284, 'S', '#7c3aed');
    } else {
      s += '<line x1="' + cpl + '" y1="162" x2="' + cpl + '" y2="290" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    }
    s += '<line x1="' + front + '" y1="' + (baseY + 19) + '" x2="' + front + '" y2="290" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + rear + '" y1="' + (baseY + 19) + '" x2="' + rear + '" y2="290" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += dimLine(sPlane, front, 284, 'A');
    s += dimLine(front, rear, 284, 'B');
    if (!rev) s += txt(12, 300, 'D = face sweep diameter (across coupling face)', { size: 11, fill: MUTED, anchor: 'start' });
    else s += txt(12, 300, 'S = span between dial planes · A from S plane', { size: 11, fill: MUTED, anchor: 'start' });

    // clock face (viewed from motor toward pump)
    var cx = 588, cy = 60, r = 34;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f8fafc" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + INK + '"/>';
    s += txt(cx, cy - r - 4, '12', { size: 11, weight: 700 });
    s += txt(cx + r + 9, cy + 4, '3', { size: 11, weight: 700 });
    s += txt(cx, cy + r + 13, '6', { size: 11, weight: 700 });
    s += txt(cx - r - 9, cy + 4, '9', { size: 11, weight: 700 });
    s += txt(cx, cy + r + 27, 'Viewed from', { size: 10, fill: MUTED });
    s += txt(cx, cy + r + 39, 'motor → pump', { size: 10, fill: MUTED });
    s += '<path d="M560 50 L612 50" stroke="' + MUTED + '" stroke-width="1" marker-end="url(#al-arr-m)" opacity="0"/>';
    s += txt(320, 318, (o.plungerInPositive === false ? 'Dial sign: − = plunger pushed IN (flipped)' : 'Dial sign: + = plunger pushed IN') + ' · zero at 12 o\'clock', { size: 11, fill: MUTED });
    s += '</svg>';
    return s;
  }

  /* ---------- shared machine drawing for results views ---------- */
  function badge(x, y, w, lines, color, bg) {
    var h = 18 + lines.length * 17;
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="' + bg + '" stroke="' + color + '" stroke-width="1.6"/>';
    lines.forEach(function (ln, i) {
      s += txt(x + w / 2, y + 24 + i * 17, ln.text, { size: ln.size || 14, weight: ln.weight || 800, fill: ln.fill || color });
    });
    return s;
  }

  function moveText(v, kind, unit, k) {
    // kind 'v' vertical shim, 'h' horizontal move
    var d = v * k;
    var a = Math.abs(d);
    if (a < 0.005 * (k === 1 ? 1 : 1)) {
      return kind === 'v' ? 'NO CHANGE' : 'NO MOVE';
    }
    if (kind === 'v') return (d > 0 ? 'ADD +' : 'REMOVE ') + f2(a) + ' ' + unit;
    return 'MOVE ' + f2(a) + ' ' + unit + ' ' + (d > 0 ? 'RIGHT' : 'LEFT');
  }

  function resultDiagram(res, o, view) {
    o = o || {};
    var unit = o.unit || 'mm';
    var k = unit === 'thou' ? 1 / 0.0254 : 1;
    var rev = res.method === 'reverse';
    var W = 640, H = 350;
    var title = view === 'side' ? 'Side View — Vertical Alignment' : 'Top View — Horizontal Alignment (looking down)';
    var s = open(W, H, title) + defs();
    s += '<rect width="' + W + '" height="' + H + '" fill="#ffffff"/>';
    s += txt(14, 24, title, { size: 15, weight: 800, anchor: 'start' });
    if (view === 'top') s += txt(626, 24, 'LEFT / RIGHT as seen looking from motor → pump', { size: 11, fill: MUTED, anchor: 'end' });

    var axisY = view === 'side' ? 150 : 140;
    var pumpR = 170, cpl = 236, motL = 300, motR = 560, front = 350, rear = 510;
    var refX = rev ? 262 : cpl; // plane from which A is measured
    var A = o.A, B = o.B;

    // fixed pump
    s += '<rect x="24" y="' + (axisY - 48) + '" width="' + (pumpR - 24) + '" height="96" rx="8" fill="url(#al-pump)" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += txt((24 + pumpR) / 2, axisY - 4, 'FIXED', { size: 14, weight: 800, fill: '#134e4a' });
    s += txt((24 + pumpR) / 2, axisY + 14, 'PUMP', { size: 14, weight: 800, fill: '#134e4a' });
    s += '<rect x="' + pumpR + '" y="' + (axisY - 11) + '" width="' + (cpl - 10 - pumpR) + '" height="22" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    // target centreline through fixed machine and beyond
    s += '<line x1="14" y1="' + axisY + '" x2="626" y2="' + axisY + '" stroke="' + GREEN + '" stroke-width="1.6" stroke-dasharray="12 4 2 4"/>';
    s += txt(620, axisY - 8, 'Target CL', { size: 10, weight: 700, fill: GREEN, anchor: 'end' });

    // coupling halves
    s += '<rect x="' + (cpl - 10) + '" y="' + (axisY - 26) + '" width="10" height="52" fill="#99f6e4" stroke="' + INK + '"/>';

    // exaggeration
    var pos = view === 'side'
      ? { c: res.coupling.y, f: res.front.y, r: res.rear.y }
      : { c: res.coupling.z, f: res.front.z, r: res.rear.z };
    var maxAbs = Math.max(Math.abs(pos.f), Math.abs(pos.r), Math.abs(pos.c), 1e-9);
    var ex = Math.min(40 / maxAbs, 600);
    // screen direction: side view up = negative screen y; top view: motor RIGHT (positive z) appears toward BOTTOM? 
    // Looking down with pump on left and motor on right, the viewer's far side is... we label explicitly.
    // Convention in drawing: RIGHT (as seen looking motor -> pump) drawn toward the BOTTOM of the top view,
    // because looking from the right end toward the left, right hand points downward on a plan drawn pump-left.
    var dir = view === 'side' ? -1 : 1;
    function sy(p) { return axisY + dir * p * ex; }

    // motor axis line: from coupling to rear of motor, extended
    var xStart = cpl;
    // position at coupling x = cpl. Use linear interpolation of shaft line through feet.
    var slopePerPx = 0;
    var pAtRef;
    // Build line from front & rear foot positions mapped to pixels.
    var pxPerMm = (rear - front) / (B > 0 ? B : 1);
    var xFront = front, xRear = rear;
    var yF = pos.f, yR = pos.r;
    function posAtPx(x) { return yF + (yR - yF) * (x - xFront) / (xRear - xFront); }
    var xEnd = motR + 10;
    var lineCol = maxAbs * k < 0.005 ? GREEN : AMBER;

    // motor body drawn along its axis (as polygon offset)
    var topS = sy(posAtPx(motL)), topE = sy(posAtPx(motR));
    s += '<polygon points="' + motL + ',' + (topS - 46) + ' ' + motR + ',' + (topE - 46) + ' ' + motR + ',' + (topE + 46) + ' ' + motL + ',' + (topS + 46) +
      '" fill="url(#al-motor)" stroke="' + BLUE + '" stroke-width="1.5" opacity="0.9"/>';
    s += txt((motL + motR) / 2, sy(posAtPx((motL + motR) / 2)) + 5, 'MOVEABLE MOTOR', { size: 13, weight: 800, fill: '#1e3a8a' });
    // motor shaft + coupling half
    var shS = sy(posAtPx(cpl + 10)), shE = sy(posAtPx(motL));
    s += '<polygon points="' + (cpl + 10) + ',' + (shS - 11) + ' ' + motL + ',' + (shE - 11) + ' ' + motL + ',' + (shE + 11) + ' ' + (cpl + 10) + ',' + (shS + 11) + '" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    var cS = sy(posAtPx(cpl)), cE = sy(posAtPx(cpl + 10));
    s += '<polygon points="' + cpl + ',' + (cS - 26) + ' ' + (cpl + 10) + ',' + (cE - 26) + ' ' + (cpl + 10) + ',' + (cE + 26) + ' ' + cpl + ',' + (cS + 26) + '" fill="#bfdbfe" stroke="' + INK + '"/>';

    if (view === 'side') {
      // feet + shims follow motor
      [[front - 18, front + 18], [rear - 18, rear + 18]].forEach(function (f) {
        var yy = sy(posAtPx((f[0] + f[1]) / 2));
        s += '<rect x="' + f[0] + '" y="' + (yy + 46) + '" width="' + (f[1] - f[0]) + '" height="12" fill="#64748b"/>';
        s += '<rect x="' + (f[0] - 5) + '" y="' + (yy + 58) + '" width="' + (f[1] - f[0] + 10) + '" height="5" fill="#f59e0b" stroke="#b45309" stroke-width="0.8"/>';
      });
      s += '<line x1="14" y1="240" x2="626" y2="240" stroke="' + INK + '" stroke-width="1.5"/>';
      s += txt(626, 236, 'Baseplate', { size: 10, fill: MUTED, anchor: 'end' });
    }

    // actual motor axis (exaggerated)
    s += '<line x1="' + xStart + '" y1="' + sy(posAtPx(xStart)) + '" x2="' + (xEnd + 16) + '" y2="' + sy(posAtPx(xEnd + 16)) +
      '" stroke="' + (lineCol === GREEN ? GREEN : RED) + '" stroke-width="2.4" stroke-dasharray="8 5"/>';

    // foot markers
    [[front, 'Front feet'], [rear, 'Rear feet']].forEach(function (f) {
      var yy = sy(posAtPx(f[0]));
      s += '<circle cx="' + f[0] + '" cy="' + yy + '" r="4" fill="' + INK + '"/>';
      s += '<line x1="' + f[0] + '" y1="' + (view === 'side' ? 240 : 214) + '" x2="' + f[0] + '" y2="' + (view === 'side' ? 262 : 236) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    });
    // reference plane marker
    s += '<line x1="' + refX + '" y1="' + (axisY + 60) + '" x2="' + refX + '" y2="' + (view === 'side' ? 262 : 236) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    var dimY = view === 'side' ? 258 : 232;
    s += dimLine(refX, front, dimY, 'A');
    s += dimLine(front, rear, dimY, 'B');
    s += txt(refX, (view === 'side' ? 212 : 206) - 0, rev ? 'S plane' : 'Coupling', { size: 10, fill: MUTED });

    // side labels for top view
    if (view === 'top') {
      s += txt(14, 44, '▲ LEFT', { size: 11, weight: 700, fill: MUTED, anchor: 'start' });
      s += txt(14, axisY + 78, '▼ RIGHT', { size: 11, weight: 700, fill: MUTED, anchor: 'start' });
    } else {
      s += txt(14, 44, '▲ UP', { size: 11, weight: 700, fill: MUTED, anchor: 'start' });
    }
    s += txt(626, H - 8, 'Axis deviation exaggerated for clarity', { size: 10, fill: MUTED, anchor: 'end', italic: true });

    // badges
    var kind = view === 'side' ? 'v' : 'h';
    var fv = view === 'side' ? res.front.shim : res.front.move;
    var rv = view === 'side' ? res.rear.shim : res.rear.move;
    function col(v, isV) {
      if (Math.abs(v) < 0.005) return [GREEN, '#f0fdf4'];
      if (isV) return v > 0 ? [TEAL, '#f0fdfa'] : [AMBER, '#fffbeb'];
      return [BLUE, '#eff6ff'];
    }
    var cf = col(fv, kind === 'v'), cr = col(rv, kind === 'v');
    var fl = [{ text: 'FRONT FEET', size: 11, weight: 700, fill: MUTED }, { text: moveText(fv, kind, unit, k) }];
    var rl = [{ text: 'REAR FEET', size: 11, weight: 700, fill: MUTED }, { text: moveText(rv, kind, unit, k) }];
    if (kind === 'v') {
      var fp = res.front.shimPack, rp = res.rear.shimPack;
      if (fp.action !== 'none') fl.push({ text: fp.text, size: 11, weight: 600, fill: INK });
      if (rp.action !== 'none') rl.push({ text: rp.text, size: 11, weight: 600, fill: INK });
    }
    s += badge(236, 282, 186, fl, cf[0], cf[1]);
    s += badge(436, 282, 190, rl, cr[0], cr[1]);
    s += '</svg>';
    return s;
  }

  root.AlignmentSVG = {
    setupDiagram: setupDiagram,
    sideView: function (res, o) { return resultDiagram(res, o, 'side'); },
    topView: function (res, o) { return resultDiagram(res, o, 'top'); },
    moveText: moveText
  };
})(typeof self !== 'undefined' ? self : this);
