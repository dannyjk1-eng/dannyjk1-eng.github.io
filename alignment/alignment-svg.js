/* alignment-svg.js — inline SVG diagrams for Shaft Alignment & Shim Calculator. */
(function (root) {
  'use strict';

  var INK = '#0f172a', MUTED = '#475569', LINE = '#94a3b8';
  var AMBER = '#d97706', RED = '#dc2626', GREEN = '#16a34a', TEAL = '#0f766e', BLUE = '#0b5cad';
  var PURPLE = '#7c3aed';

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
      txt((x1 + x2) / 2, y - 8, label, { size: 13, weight: 700, fill: color });
  }

  /* Dial body with a short stem. dir: 'down' | 'left' | 'right' — plunger axis. */
  function dti(cx, cy, r, dir, color) {
    color = color || INK;
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ffffff" stroke="' + color + '" stroke-width="1.6"/>';
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * 0.5) + '" y2="' + (cy - r * 0.5) + '" stroke="' + RED + '" stroke-width="1.4"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="1.6" fill="' + color + '"/>';
    if (dir === 'down') {
      s += '<line x1="' + cx + '" y1="' + (cy + r) + '" x2="' + cx + '" y2="' + (cy + r + 7) + '" stroke="' + color + '" stroke-width="2"/>';
    } else if (dir === 'left') {
      s += '<line x1="' + (cx - r) + '" y1="' + cy + '" x2="' + (cx - r - 7) + '" y2="' + cy + '" stroke="' + color + '" stroke-width="2"/>';
    } else if (dir === 'right') {
      s += '<line x1="' + (cx + r) + '" y1="' + cy + '" x2="' + (cx + r + 7) + '" y2="' + cy + '" stroke="' + color + '" stroke-width="2"/>';
    }
    return s;
  }

  function clockFace(cx, cy, r) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f8fafc" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="' + INK + '"/>';
    s += txt(cx, cy - r - 6, '12', { size: 11, weight: 700 });
    s += txt(cx + r + 10, cy + 4, '3', { size: 11, weight: 700 });
    s += txt(cx, cy + r + 14, '6', { size: 11, weight: 700 });
    s += txt(cx - r - 10, cy + 4, '9', { size: 11, weight: 700 });
    s += txt(cx, cy + r + 28, 'Viewed from', { size: 10, fill: MUTED });
    s += txt(cx, cy + r + 40, 'motor → pump', { size: 10, fill: MUTED });
    return s;
  }

  /* ---------- 1. Setup & sign convention ---------- */
  function setupDiagram(o) {
    o = o || {};
    var rev = o.method === 'reverse';
    var W = 640, H = rev ? 400 : 368;
    var s = open(W, H, rev ? 'Reverse dial setup diagram' : 'Rim and face setup diagram') + defs();
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff"/>';

    /* Geometry: larger hubs so rim vs face contact is obvious.
       Pump hub OD, gap, motor hub OD. Shafts thinner than hubs. */
    var axisY = 156;
    var pumpR = 128, pShaft1 = 168, pHub1 = 188, gap1 = 214, mHub1 = 234, mShaft1 = 292, motR = 508;
    var hubTop = 118, hubBot = 194, shTop = 145, shBot = 167;

    s += '<rect x="16" y="108" width="' + (pumpR - 16) + '" height="96" rx="8" fill="url(#al-pump)" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += txt((16 + pumpR) / 2, 150, 'FIXED', { size: 14, weight: 800, fill: '#134e4a' });
    s += txt((16 + pumpR) / 2, 168, 'PUMP', { size: 14, weight: 800, fill: '#134e4a' });

    s += '<rect x="' + pumpR + '" y="' + shTop + '" width="' + (pShaft1 - pumpR) + '" height="' + (shBot - shTop) + '" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="' + pShaft1 + '" y="' + hubTop + '" width="' + (pHub1 - pShaft1) + '" height="' + (hubBot - hubTop) + '" fill="#99f6e4" stroke="' + INK + '" stroke-width="1.3"/>';
    s += '<rect x="' + gap1 + '" y="' + hubTop + '" width="' + (mHub1 - gap1) + '" height="' + (hubBot - hubTop) + '" fill="#bfdbfe" stroke="' + INK + '" stroke-width="1.3"/>';
    s += '<rect x="' + mHub1 + '" y="' + shTop + '" width="' + (mShaft1 - mHub1) + '" height="' + (shBot - shTop) + '" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="' + motR + '" y="102" width="0" height="0"/>';
    s += '<rect x="292" y="100" width="216" height="104" rx="10" fill="url(#al-motor)" stroke="' + BLUE + '" stroke-width="1.5"/>';
    s += txt(400, 146, 'MOVEABLE', { size: 14, weight: 800, fill: '#1e3a8a' });
    s += txt(400, 164, 'MOTOR', { size: 14, weight: 800, fill: '#1e3a8a' });

    s += txt(rev ? 240 : 262, rev ? 132 : 188, 'Coupling', { size: 11, fill: MUTED, anchor: rev ? 'start' : 'middle' });

    var baseY = rev ? 236 : 204;
    [[318, 358], [456, 496]].forEach(function (f) {
      s += '<rect x="' + f[0] + '" y="' + baseY + '" width="' + (f[1] - f[0]) + '" height="12" fill="#64748b"/>';
      s += '<rect x="' + (f[0] - 5) + '" y="' + (baseY + 12) + '" width="' + (f[1] - f[0] + 10) + '" height="5" fill="#f59e0b" stroke="#b45309" stroke-width="0.8"/>';
    });
    s += '<line x1="10" y1="' + (baseY + 17) + '" x2="630" y2="' + (baseY + 17) + '" stroke="' + INK + '" stroke-width="1.5"/>';
    s += txt(338, baseY + 36, 'Front feet', { size: 11, fill: MUTED });
    s += txt(476, baseY + 36, 'Rear feet', { size: 11, fill: MUTED });

    var pHubCx = (pShaft1 + pHub1) / 2; /* 178 */
    var mHubCx = (gap1 + mHub1) / 2;   /* 224 */
    var pClamp = 148, mClamp = 262;

    if (!rev) {
      /* Bracket clamped on the fixed (pump) shaft. Rim DTI radial onto motor hub OD.
         Face DTI axial onto the motor hub face, near the outer edge. */
      s += '<rect x="' + (pClamp - 7) + '" y="' + (shTop - 4) + '" width="14" height="' + (shBot - shTop + 8) + '" fill="#334155"/>';
      s += '<path d="M' + pClamp + ' ' + (shTop - 4) + ' L' + pClamp + ' 58 L' + mHubCx + ' 58 L' + mHubCx + ' 70" fill="none" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>';
      s += dti(mHubCx, 82, 10, 'down');
      /* plunger from stem to hub rim */
      s += '<line x1="' + mHubCx + '" y1="99" x2="' + mHubCx + '" y2="' + hubTop + '" stroke="' + INK + '" stroke-width="1.8"/>';
      s += '<circle cx="' + mHubCx + '" cy="' + hubTop + '" r="2.2" fill="' + INK + '"/>';
      s += txt(mHubCx + 28, 52, 'Rim DTI', { size: 11, weight: 700, anchor: 'start' });
      s += txt(mHubCx + 28, 65, 'radial on rim', { size: 10, fill: MUTED, anchor: 'start' });

      /* Face DTI: bracket drops below the hubs, then the plunger runs axially onto the motor hub face. */
      var faceY = 176; /* near outer edge of the motor hub face */
      s += '<path d="M' + pClamp + ' ' + (shBot + 4) + ' L' + pClamp + ' 202 L200 202 L200 186" fill="none" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>';
      s += dti(200, faceY, 8, 'right');
      s += '<line x1="215" y1="' + faceY + '" x2="' + gap1 + '" y2="' + faceY + '" stroke="' + INK + '" stroke-width="1.8"/>';
      s += '<circle cx="' + gap1 + '" cy="' + faceY + '" r="2.2" fill="' + INK + '"/>';
      s += txt(16, 248, 'Face DTI · axial on motor hub face', { size: 11, weight: 700, anchor: 'start' });
    } else {
      /* Reverse dial: two rim DTIs.
         S dial: clamp on fixed shaft, plunger radial on moveable hub rim.
         M dial: clamp on moveable shaft, plunger radial on fixed hub rim.
         Brackets sit at different heights so the bars do not cross. */
      s += '<rect x="' + (pClamp - 7) + '" y="' + (shTop - 4) + '" width="14" height="' + (shBot - shTop + 8) + '" fill="#334155"/>';
      s += '<path d="M' + pClamp + ' ' + (shTop - 4) + ' L' + pClamp + ' 44 L' + mHubCx + ' 44 L' + mHubCx + ' 54" fill="none" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>';
      s += dti(mHubCx, 66, 10, 'down');
      s += '<line x1="' + mHubCx + '" y1="83" x2="' + mHubCx + '" y2="' + hubTop + '" stroke="' + INK + '" stroke-width="1.8"/>';
      s += '<circle cx="' + mHubCx + '" cy="' + hubTop + '" r="2.2" fill="' + INK + '"/>';
      s += txt(mHubCx + 16, 36, 'S dial', { size: 11, weight: 700, anchor: 'start' });
      s += txt(mHubCx + 16, 49, 'motor hub rim', { size: 10, fill: MUTED, anchor: 'start' });

      /* M dial under the pump hub so its bracket does not cross the S dial. Plunger is radial on the rim. */
      s += '<rect x="' + (mClamp - 7) + '" y="' + (shTop - 4) + '" width="14" height="' + (shBot - shTop + 8) + '" fill="#6d28d9"/>';
      s += '<path d="M' + mClamp + ' ' + (shBot + 4) + ' L' + mClamp + ' 222 L' + pHubCx + ' 222 L' + pHubCx + ' 216" fill="none" stroke="' + PURPLE + '" stroke-width="3" stroke-linejoin="round"/>';
      s += '<circle cx="' + pHubCx + '" cy="208" r="9" fill="#ffffff" stroke="' + PURPLE + '" stroke-width="1.6"/>';
      s += '<line x1="' + pHubCx + '" y1="208" x2="' + (pHubCx + 4) + '" y2="203" stroke="' + RED + '" stroke-width="1.4"/>';
      s += '<circle cx="' + pHubCx + '" cy="208" r="1.6" fill="' + PURPLE + '"/>';
      s += '<line x1="' + pHubCx + '" y1="199" x2="' + pHubCx + '" y2="' + hubBot + '" stroke="' + PURPLE + '" stroke-width="1.8"/>';
      s += '<circle cx="' + pHubCx + '" cy="' + hubBot + '" r="2.2" fill="' + PURPLE + '"/>';
      s += txt(16, 214, 'M dial', { size: 11, weight: 700, fill: PURPLE, anchor: 'start' });
      s += txt(16, 227, 'pump hub rim', { size: 10, fill: PURPLE, anchor: 'start' });
    }

    /* dimensions */
    var cpl = 201, sPlane = mHubCx, mPlane = pHubCx;
    var front = 338, rear = 476;
    var dimY = rev ? 318 : 292;
    var dashTop = rev ? 286 : 262;
    if (rev) {
      s += '<line x1="' + mPlane + '" y1="' + dashTop + '" x2="' + mPlane + '" y2="' + (dimY + 8) + '" stroke="#c4b5fd" stroke-dasharray="3 3"/>';
      s += '<line x1="' + sPlane + '" y1="' + dashTop + '" x2="' + sPlane + '" y2="' + (dimY + 8) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
      s += dimLine(mPlane, sPlane, dimY, 'S', PURPLE);
    } else {
      s += '<line x1="' + cpl + '" y1="' + dashTop + '" x2="' + cpl + '" y2="' + (dimY + 8) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    }
    s += '<line x1="' + front + '" y1="' + dashTop + '" x2="' + front + '" y2="' + (dimY + 8) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + rear + '" y1="' + dashTop + '" x2="' + rear + '" y2="' + (dimY + 8) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += dimLine(rev ? sPlane : cpl, front, dimY, 'A');
    s += dimLine(front, rear, dimY, 'B');
    if (!rev) s += txt(12, 328, 'D = face sweep diameter (across the motor hub face)', { size: 11, fill: MUTED, anchor: 'start' });
    else s += txt(12, 352, 'S = span between dial planes · A from S plane', { size: 11, fill: MUTED, anchor: 'start' });

    s += clockFace(588, 58, 32);
    s += txt(320, H - 14, (o.plungerInPositive === false ? 'Dial sign: − = plunger pushed IN (flipped)' : 'Dial sign: + = plunger pushed IN') + ' · zero at 12 o\'clock', { size: 11, fill: MUTED });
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
    var d = v * k;
    var a = Math.abs(d);
    if (a < 0.005) {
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
    var W = 640, H = 392;
    var title = view === 'side' ? 'Side View — Vertical Alignment' : 'Top View — Horizontal Alignment';
    var s = open(W, H, title) + defs();
    s += '<rect width="' + W + '" height="' + H + '" fill="#ffffff"/>';
    s += txt(14, 22, title, { size: 15, weight: 800, anchor: 'start' });
    if (view === 'top') s += txt(14, 40, 'Looking down · LEFT / RIGHT as seen from motor → pump', { size: 11, fill: MUTED, anchor: 'start' });
    else s += txt(14, 40, 'Looking from the side · UP is positive', { size: 11, fill: MUTED, anchor: 'start' });

    var axisY = view === 'side' ? 158 : 152;
    var pumpR = 168, cpl = 232, motL = 304, motR = 548, front = 352, rear = 500;
    var refX = rev ? 258 : cpl;
    var B = o.B;

    s += '<rect x="24" y="' + (axisY - 46) + '" width="' + (pumpR - 24) + '" height="92" rx="8" fill="url(#al-pump)" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += txt((24 + pumpR) / 2, axisY - 22, 'FIXED', { size: 14, weight: 800, fill: '#134e4a' });
    s += txt((24 + pumpR) / 2, axisY - 6, 'PUMP', { size: 14, weight: 800, fill: '#134e4a' });
    s += '<rect x="' + pumpR + '" y="' + (axisY - 11) + '" width="' + (cpl - 10 - pumpR) + '" height="22" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    s += '<line x1="14" y1="' + axisY + '" x2="626" y2="' + axisY + '" stroke="' + GREEN + '" stroke-width="1.6" stroke-dasharray="12 4 2 4"/>';
    s += txt(626, axisY - 50, 'Target CL', { size: 10, weight: 700, fill: GREEN, anchor: 'end' });

    s += '<rect x="' + (cpl - 10) + '" y="' + (axisY - 26) + '" width="10" height="52" fill="#99f6e4" stroke="' + INK + '"/>';

    var pos = view === 'side'
      ? { c: res.coupling.y, f: res.front.y, r: res.rear.y }
      : { c: res.coupling.z, f: res.front.z, r: res.rear.z };
    var maxAbs = Math.max(Math.abs(pos.f), Math.abs(pos.r), Math.abs(pos.c), 1e-9);
    var ex = Math.min(36 / maxAbs, 600);
    var dir = view === 'side' ? -1 : 1;
    function sy(p) { return axisY + dir * p * ex; }

    var xFront = front, xRear = rear;
    var yF = pos.f, yR = pos.r;
    function posAtPx(x) { return yF + (yR - yF) * (x - xFront) / (xRear - xFront); }
    var xEnd = motR + 8;
    var lineCol = maxAbs * k < 0.005 ? GREEN : AMBER;

    var topS = sy(posAtPx(motL)), topE = sy(posAtPx(motR));
    s += '<polygon points="' + motL + ',' + (topS - 44) + ' ' + motR + ',' + (topE - 44) + ' ' + motR + ',' + (topE + 44) + ' ' + motL + ',' + (topS + 44) +
      '" fill="url(#al-motor)" stroke="' + BLUE + '" stroke-width="1.5" opacity="0.92"/>';
    s += txt((motL + motR) / 2, sy(posAtPx((motL + motR) / 2)) - 12, 'MOVEABLE MOTOR', { size: 13, weight: 800, fill: '#1e3a8a' });
    var shS = sy(posAtPx(cpl + 10)), shE = sy(posAtPx(motL));
    s += '<polygon points="' + (cpl + 10) + ',' + (shS - 11) + ' ' + motL + ',' + (shE - 11) + ' ' + motL + ',' + (shE + 11) + ' ' + (cpl + 10) + ',' + (shS + 11) + '" fill="url(#al-steel)" stroke="' + MUTED + '"/>';
    var cS = sy(posAtPx(cpl)), cE = sy(posAtPx(cpl + 10));
    s += '<polygon points="' + cpl + ',' + (cS - 26) + ' ' + (cpl + 10) + ',' + (cE - 26) + ' ' + (cpl + 10) + ',' + (cE + 26) + ' ' + cpl + ',' + (cS + 26) + '" fill="#bfdbfe" stroke="' + INK + '"/>';

    var plateY = 248;
    if (view === 'side') {
      [[front - 18, front + 18], [rear - 18, rear + 18]].forEach(function (f) {
        var yy = sy(posAtPx((f[0] + f[1]) / 2));
        s += '<rect x="' + f[0] + '" y="' + (yy + 44) + '" width="' + (f[1] - f[0]) + '" height="12" fill="#64748b"/>';
        s += '<rect x="' + (f[0] - 5) + '" y="' + (yy + 56) + '" width="' + (f[1] - f[0] + 10) + '" height="5" fill="#f59e0b" stroke="#b45309" stroke-width="0.8"/>';
      });
      s += '<line x1="14" y1="' + plateY + '" x2="626" y2="' + plateY + '" stroke="' + INK + '" stroke-width="1.5"/>';
      s += txt(18, plateY - 6, 'Baseplate', { size: 10, fill: MUTED, anchor: 'start' });
    }

    s += '<line x1="' + cpl + '" y1="' + sy(posAtPx(cpl)) + '" x2="' + (xEnd + 12) + '" y2="' + sy(posAtPx(xEnd + 12)) +
      '" stroke="' + (lineCol === GREEN ? GREEN : RED) + '" stroke-width="2.4" stroke-dasharray="8 5"/>';

    [[front, 'Front feet'], [rear, 'Rear feet']].forEach(function (f) {
      var yy = sy(posAtPx(f[0]));
      s += '<circle cx="' + f[0] + '" cy="' + yy + '" r="4" fill="' + INK + '"/>';
      s += '<line x1="' + f[0] + '" y1="' + (view === 'side' ? plateY : 228) + '" x2="' + f[0] + '" y2="' + (view === 'side' ? 272 : 252) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    });
    s += '<line x1="' + refX + '" y1="' + (axisY + 58) + '" x2="' + refX + '" y2="' + (view === 'side' ? 272 : 252) + '" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    var dimY = view === 'side' ? 268 : 248;
    s += dimLine(refX, front, dimY, 'A');
    s += dimLine(front, rear, dimY, 'B');
    s += txt(refX - 8, axisY + 50, rev ? 'S plane' : 'Coupling', { size: 10, fill: MUTED, anchor: 'end' });

    if (view === 'top') {
      s += txt(14, 58, '▲ LEFT', { size: 11, weight: 700, fill: MUTED, anchor: 'start' });
      s += txt(14, axisY + 72, '▼ RIGHT', { size: 11, weight: 700, fill: MUTED, anchor: 'start' });
    }
    s += txt(14, H - 10, 'Axis deviation exaggerated for clarity', { size: 10, fill: MUTED, anchor: 'start', italic: true });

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
    var badgeY = 292;
    s += badge(228, badgeY, 190, fl, cf[0], cf[1]);
    s += badge(430, badgeY, 196, rl, cr[0], cr[1]);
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
