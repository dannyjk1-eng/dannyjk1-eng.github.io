/* alignment-guide-figs.js — inline SVG procedure diagrams for the Field Guide walkthrough. */
(function () {
  'use strict';
  var INK = '#0f2942', MUTED = '#475569', LINE = '#94a3b8', STEEL = '#cbd5e1';
  var AMBER = '#d97706', RED = '#dc2626', GREEN = '#16a34a', TEAL = '#0f766e', BLUE = '#0b5cad';
  var FONT = 'font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif"';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 12) + '" fill="' + (o.f || INK) + '" text-anchor="' + (o.a || 'middle') +
      '" font-weight="' + (o.w || 500) + '"' + (o.i ? ' font-style="italic"' : '') + '>' + esc(s) + '</text>';
  }
  function lines(x, y, arr, o) {
    o = o || {};
    var lh = o.lh || 15;
    return arr.map(function (s, i) { return t(x, y + i * lh, s, o); }).join('');
  }
  function svg(id, w, h, label, body) {
    var p = 'fg-' + id + '-';
    return '<svg id="' + id + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + esc(label) + '" ' + FONT + '>' +
      '<defs>' +
      '<marker id="' + p + 'k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + INK + '"/></marker>' +
      '<marker id="' + p + 'r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + RED + '"/></marker>' +
      '<marker id="' + p + 'a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + AMBER + '"/></marker>' +
      '<marker id="' + p + 'b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + BLUE + '"/></marker>' +
      '<marker id="' + p + 'g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + GREEN + '"/></marker>' +
      '<linearGradient id="' + p + 'steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset="0.5" stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>' +
      '</defs>' +
      '<rect x="0.5" y="0.5" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="8" fill="#f8fafc" stroke="#dde3ea"/>' +
      body.replace(/@/g, p) + '</svg>';
  }
  function dim(x1, x2, y, label, color) {
    color = color || INK;
    return '<line x1="' + x1 + '" y1="' + (y - 6) + '" x2="' + x1 + '" y2="' + (y + 6) + '" stroke="' + color + '"/>' +
      '<line x1="' + x2 + '" y1="' + (y - 6) + '" x2="' + x2 + '" y2="' + (y + 6) + '" stroke="' + color + '"/>' +
      '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + color + '" stroke-width="1.3" marker-start="url(#@k)" marker-end="url(#@k)"/>' +
      t((x1 + x2) / 2, y - 6, label, { s: 13, w: 800, f: color });
  }
  // Dial indicator: circle with needle. dir 'down' or 'up' = plunger direction from body.
  function dial(cx, cy, r, dir, color) {
    color = color || INK;
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ffffff" stroke="' + color + '" stroke-width="1.8"/>';
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * 0.55) + '" y2="' + (cy - r * 0.55) + '" stroke="' + RED + '" stroke-width="1.6"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="1.8" fill="' + color + '"/>';
    var y1 = dir === 'up' ? cy - r : cy + r;
    var y2 = dir === 'up' ? y1 - 16 : y1 + 16;
    s += '<line x1="' + cx + '" y1="' + y1 + '" x2="' + cx + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="2.2"/>';
    return s;
  }

  /* ---------- 1. Soft foot ---------- */
  function softFoot() {
    var s = '';
    // Panel A: mechanically accurate DTI on stationary baseplate measuring motor foot lift
    s += t(200, 22, 'Soft foot check — one bolt at a time', { s: 13, w: 800 });

    // Baseplate (stationary reference)
    s += '<rect x="14" y="148" width="372" height="16" fill="#94a3b8" stroke="' + INK + '" stroke-width="1.2"/>';
    s += t(296, 160, 'Baseplate (stationary)', { s: 10.5, f: '#ffffff', a: 'middle', w: 700 });

    // Motor casing raised on two feet (left foot bolted tight, right foot lifting when loosened)
    s += '<rect x="58" y="54" width="154" height="66" rx="8" fill="#bfdbfe" stroke="' + BLUE + '" stroke-width="1.6"/>';
    s += t(135, 92, 'MOTOR', { s: 13, w: 800, f: '#1e3a8a' });

    // Left foot (bolted tight onto baseplate)
    s += '<rect x="34" y="120" width="54" height="28" fill="#64748b" stroke="' + INK + '" stroke-width="1.2"/>';
    s += '<rect x="44" y="109" width="14" height="11" fill="#475569" stroke="' + INK + '"/>';
    s += '<rect x="48" y="120" width="6" height="36" fill="#475569" stroke="' + INK + '" stroke-width="0.8"/>';
    s += t(36, 102, 'Tight', { s: 11, w: 700, f: GREEN, a: 'middle' });

    // Right foot (bolt loosened -> springs up leaving visible gap above baseplate)
    s += '<rect x="180" y="114" width="74" height="24" fill="#64748b" stroke="' + INK + '" stroke-width="1.2"/>';
    // Red gap highlight under right foot (y=138..148)
    s += '<rect x="181" y="138" width="72" height="10" fill="#fee2e2" stroke="' + RED + '" stroke-width="0.9" stroke-dasharray="3 2"/>';
    s += t(228, 146, 'gap', { s: 9.5, w: 800, f: RED });

    // Right bolt (cracked loose, head raised)
    s += '<rect x="193" y="96" width="14" height="11" fill="#94a3b8" stroke="' + INK + '"/>';
    s += '<rect x="197" y="107" width="6" height="49" fill="#94a3b8" stroke="' + INK + '" stroke-width="0.8"/>';
    // Loosen arrow above right bolt
    s += '<path d="M184 90 A16 8 0 1 1 216 90" fill="none" stroke="' + AMBER + '" stroke-width="2" marker-end="url(#@a)"/>';
    s += t(170, 42, 'Loosen ONLY this bolt', { s: 11.5, w: 700, f: AMBER, a: 'start' });
    s += '<line x1="200" y1="47" x2="200" y2="80" stroke="' + AMBER + '" stroke-width="1.2" stroke-dasharray="2 2"/>';

    // Magnetic base clamped firmly to STATIONARY BASEPLATE on the right (post on right edge so label sits cleanly left)
    s += '<rect x="316" y="122" width="46" height="26" rx="2" fill="#334155" stroke="' + INK + '"/>';
    s += t(339, 139, 'MAG', { s: 10, w: 800, f: '#ffffff' });
    // Rigid DTI post + arm from right side of mag base over to top of right foot
    s += '<path d="M352 122 L352 60 L238 60 L238 72" fill="none" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>';
    // Dial indicator resting on top of right motor foot (y=114)
    s += dial(238, 84, 13, 'down');
    s += '<line x1="238" y1="97" x2="238" y2="114" stroke="' + INK + '" stroke-width="2.2"/>';
    s += t(295, 76, 'DTI on foot top', { s: 10.5, f: INK, w: 700 });
    s += t(304, 102, 'Mag base on', { s: 10, f: MUTED, w: 600 });
    s += t(304, 114, 'baseplate', { s: 10, f: MUTED, w: 600 });

    // Upward lift arrow beside foot
    s += '<line x1="264" y1="138" x2="264" y2="116" stroke="' + RED + '" stroke-width="2.2" marker-end="url(#@r)"/>';

    s += t(200, 184, 'Zero DTI tight, loosen bolt, read foot lift', { s: 11.5, f: INK, w: 600 });
    s += t(200, 200, 'Lift > 0.05 mm = Soft foot (fix before aligning)', { s: 12, f: RED, w: 800 });

    // Divider
    s += '<line x1="14" y1="214" x2="386" y2="214" stroke="#dde3ea"/>';

    // Panel B: Parallel gap vs. Angular / bent foot
    s += t(103, 234, 'Parallel soft foot', { s: 12.5, w: 800 });
    s += t(297, 234, 'Angular / bent foot', { s: 12.5, w: 800 });

    // Left: Parallel gap — foot hovering evenly above baseplate, flat shim sliding in
    s += '<rect x="24" y="246" width="124" height="16" fill="#64748b" stroke="' + INK + '" stroke-width="1.2"/>';
    s += t(86, 258, 'Foot', { s: 10, f: '#ffffff', w: 700 });
    // Even white gap y=262..278 with crisp vertical dimension ticks
    s += '<line x1="34" y1="263" x2="34" y2="277" stroke="' + RED + '" stroke-width="1.5"/>';
    s += '<line x1="30" y1="263" x2="38" y2="263" stroke="' + RED + '" stroke-width="1.3"/>';
    s += '<line x1="30" y1="277" x2="38" y2="277" stroke="' + RED + '" stroke-width="1.3"/>';
    s += t(66, 274, 'even gap', { s: 10, f: RED, w: 700 });
    // Flat shim sliding in from right
    s += '<rect x="108" y="268" width="54" height="8" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>';
    s += '<line x1="186" y1="272" x2="166" y2="272" stroke="#b45309" stroke-width="1.8" marker-end="url(#@a)"/>';
    // Baseplate
    s += '<rect x="20" y="278" width="166" height="12" fill="#94a3b8" stroke="' + INK + '"/>';
    s += t(103, 308, 'Fit a flat shim equal', { s: 11 });
    s += t(103, 322, 'to the measured lift', { s: 11 });

    // Right: Angular / bent foot — touching baseplate on left, angled up on right, feeler gauge in wedge gap
    s += '<polygon points="222,262 350,244 350,260 222,278" fill="#64748b" stroke="' + INK + '" stroke-width="1.2"/>';
    s += '<text x="286" y="264" font-size="9.5" fill="#ffffff" text-anchor="middle" font-weight="700" transform="rotate(-8 286 264)">Tilted foot</text>';
    // Touch point highlight on left corner
    s += '<circle cx="223" cy="277" r="2.8" fill="' + INK + '"/>';
    // Feeler gauge blade sliding directly into open wedge gap between foot and baseplate
    s += '<polygon points="318,274 382,269 382,275 318,276" fill="' + TEAL + '" stroke="#115e59" stroke-width="0.8"/>';
    s += t(354, 302, 'Feeler gauge', { s: 10, f: TEAL, w: 700 });
    // Baseplate
    s += '<rect x="214" y="278" width="166" height="12" fill="#94a3b8" stroke="' + INK + '"/>';
    s += t(297, 318, 'Wedge gap — check with', { s: 11 });
    s += t(297, 332, 'feelers; fix or step-shim', { s: 11 });

    s += '<line x1="200" y1="224" x2="200" y2="338" stroke="#dde3ea"/>';
    return svg('fig-soft-foot', 400, 348, 'Soft foot check diagram with DTI magnetic base on stationary baseplate', s);
  }

  /* ---------- 2. Bar sag ---------- */
  function barSag() {
    var s = '';
    s += t(200, 22, 'Bar sag test on a rigid pipe or shaft', { s: 13, w: 800 });
    // left: 12 o'clock
    s += t(105, 46, '12 o\'clock', { s: 12.5, w: 800 });
    s += t(295, 46, '6 o\'clock (rotated 180°)', { s: 12.5, w: 800 });
    // pipe left
    s += '<rect x="20" y="118" width="170" height="26" fill="url(#@steel)" stroke="' + INK + '"/>';
    s += '<rect x="34" y="144" width="18" height="26" fill="#94a3b8" stroke="' + INK + '"/><rect x="158" y="144" width="18" height="26" fill="#94a3b8" stroke="' + INK + '"/>';
    s += '<line x1="14" y1="170" x2="196" y2="170" stroke="' + INK + '" stroke-width="1.5"/>';
    // clamp + bracket + dial on top
    s += '<rect x="48" y="112" width="14" height="38" fill="#334155"/>';
    s += '<path d="M55 112 L55 70 L120 70 L120 84" fill="none" stroke="#334155" stroke-width="3"/>';
    s += dial(120, 96, 12, 'down');
    s += t(105, 190, 'Zero 0.00', { s: 12.5, w: 800, f: GREEN });
    s += t(105, 206, 'Bracket on top', { s: 11, f: MUTED });

    // right: 6 o'clock, bracket underneath, droops
    s += '<rect x="210" y="118" width="170" height="26" fill="url(#@steel)" stroke="' + INK + '"/>';
    s += '<rect x="220" y="144" width="18" height="26" fill="#94a3b8" stroke="' + INK + '"/><rect x="352" y="144" width="18" height="26" fill="#94a3b8" stroke="' + INK + '"/>';
    s += '<line x1="204" y1="170" x2="386" y2="170" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<rect x="232" y="112" width="14" height="38" fill="#334155"/>';
    s += '<path d="M239 150 L239 176 L330 176 L330 166" fill="none" stroke="' + LINE + '" stroke-width="1.5" stroke-dasharray="4 3"/>';
    s += '<path d="M239 150 L239 188 L330 188 L330 172" fill="none" stroke="#334155" stroke-width="3"/>';
    s += '<circle cx="330" cy="160" r="12" fill="#ffffff" stroke="' + INK + '" stroke-width="1.8"/>';
    s += '<line x1="330" y1="160" x2="336" y2="153" stroke="' + RED + '" stroke-width="1.6"/>';
    s += '<circle cx="330" cy="160" r="1.8" fill="' + INK + '"/>';
    s += '<line x1="330" y1="148" x2="330" y2="144" stroke="' + INK + '" stroke-width="2.2"/>';
    s += '<line x1="284" y1="192" x2="284" y2="212" stroke="' + RED + '" stroke-width="2" marker-end="url(#@r)"/>';
    s += t(295, 232, 'Bar sag', { s: 12.5, w: 800, f: RED });
    s += t(295, 248, '(e.g. −0.08 mm)', { s: 12, w: 700, f: RED });
    s += '<line x1="200" y1="36" x2="200" y2="236" stroke="#dde3ea"/>';
    // note
    s += '<line x1="14" y1="278" x2="386" y2="278" stroke="#dde3ea"/>';
    s += t(200, 296, 'Use the same bracket span as across the coupling.', { s: 11.5, f: MUTED });
    s += t(200, 311, 'Enter sag as a positive magnitude (0.08).', { s: 11.5, f: MUTED });
    return svg('fig-bar-sag', 400, 322, 'Bar sag test diagram', s);
  }

  /* ---------- 3. Dimensions ---------- */
  function machineSide(o) {
    // common pump-coupling-motor drawing; returns svg fragment. axis y = 96
    var s = '';
    s += '<rect x="14" y="56" width="96" height="80" rx="6" fill="#5eead4" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += t(62, 92, 'FIXED', { s: 12, w: 800, f: '#134e4a' });
    s += t(62, 107, 'PUMP', { s: 12, w: 800, f: '#134e4a' });
    s += '<rect x="110" y="86" width="36" height="20" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="146" y="72" width="11" height="48" fill="#cbd5e1" stroke="' + INK + '"/>';
    s += '<rect x="157" y="72" width="11" height="48" fill="#e2e8f0" stroke="' + INK + '"/>';
    s += '<rect x="168" y="86" width="42" height="20" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="210" y="50" width="176" height="86" rx="8" fill="#bfdbfe" stroke="' + BLUE + '" stroke-width="1.5"/>';
    s += t(298, 92, 'MOVEABLE', { s: 12, w: 800, f: '#1e3a8a' });
    s += t(298, 107, 'MOTOR', { s: 12, w: 800, f: '#1e3a8a' });
    [[232, 262], [344, 374]].forEach(function (f) {
      s += '<rect x="' + f[0] + '" y="136" width="' + (f[1] - f[0]) + '" height="10" fill="#64748b"/>';
      s += '<rect x="' + (f[0] + 12) + '" y="129" width="6" height="7" fill="#94a3b8" stroke="' + INK + '" stroke-width="0.7"/>';
      s += '<rect x="' + (f[0] - 4) + '" y="146" width="' + (f[1] - f[0] + 8) + '" height="4" fill="#f59e0b" stroke="#b45309" stroke-width="0.6"/>';
    });
    s += '<line x1="8" y1="150" x2="392" y2="150" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(247, 166, 'Front foot bolts', { s: 11, f: MUTED });
    s += t(359, 166, 'Rear foot bolts', { s: 11, f: MUTED });
    return s;
  }
  function dimRimFace() {
    var s = '';
    s += t(200, 22, 'Rim & Face — dimensions', { s: 13, w: 800 });
    s += machineSide();
    // rim DTI bracket from pump shaft to motor hub top
    s += '<path d="M128 86 L128 36 L184 36 L184 46" fill="none" stroke="#334155" stroke-width="2.6"/>';
    s += '<circle cx="184" cy="54" r="8" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<line x1="184" y1="62" x2="184" y2="72" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(112, 44, 'Rim DTI', { s: 11, w: 700, a: 'end' });
    // face DTI: bracket from pump shaft, dial below, plunger axial to motor coupling face
    s += '<path d="M124 106 L124 128 L126 128" fill="none" stroke="#334155" stroke-width="2.6"/>';
    s += '<rect x="118" y="122" width="14" height="12" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/>';
    s += '<line x1="132" y1="128" x2="157" y2="128" stroke="' + INK + '" stroke-width="1.6"/>';
    s += t(124, 146, 'Face DTI', { s: 11, w: 700 });
    // D swing diameter: vertical double arrow at coupling face plane from top of face dial to mirrored top
    s += '<line x1="176" y1="64" x2="176" y2="128" stroke="' + AMBER + '" stroke-width="1.6" marker-start="url(#@a)" marker-end="url(#@a)"/>';
    s += '<line x1="166" y1="64" x2="182" y2="64" stroke="' + AMBER + '" stroke-dasharray="3 2"/>';
    s += t(182, 100, 'D', { s: 13, w: 800, f: AMBER, a: 'start' });
    s += t(196, 50, '', {});
    // reference lines
    var cpl = 168, front = 247, rear = 359;
    s += '<line x1="' + cpl + '" y1="120" x2="' + cpl + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + front + '" y1="150" x2="' + front + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + rear + '" y1="150" x2="' + rear + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += dim(cpl, front, 200, 'A');
    s += dim(front, rear, 200, 'B');
    s += t(14, 228, 'D = face dial swing Ø (2 × radius from', { s: 11.5, a: 'start' });
    s += t(14, 243, 'shaft centreline to Face DTI button)', { s: 11.5, a: 'start' });
    s += t(386, 228, 'A = coupling face → front bolts', { s: 11.5, a: 'end', f: MUTED });
    s += t(386, 243, 'B = front → rear bolts', { s: 11.5, a: 'end', f: MUTED });
    // label D next to arrow
    s += t(180, 128 + 0, '', {});
    return svg('fig-dimensions-rf', 400, 254, 'Rim and Face dimensions A, B and D', s);
  }
  function dimReverse() {
    var s = '';
    s += t(200, 22, 'Reverse Dial — dimensions', { s: 13, w: 800 });
    s += machineSide();
    // S dial: on fixed shaft sweeping moveable hub (right of coupling)
    s += '<path d="M128 86 L128 40 L186 40 L186 54" fill="none" stroke="#334155" stroke-width="2.6"/>';
    s += '<circle cx="186" cy="62" r="8" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/>';
    s += '<line x1="186" y1="70" x2="186" y2="86" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(206, 38, 'S dial', { s: 11, w: 700, a: 'start' });
    // M dial: on moveable shaft sweeping fixed shaft (left of coupling)
    s += '<path d="M200 86 L200 52 L138 52 L138 70" fill="none" stroke="#7c3aed" stroke-width="2.6"/>';
    s += '<circle cx="138" cy="77" r="7" fill="#fff" stroke="#7c3aed" stroke-width="1.5"/>';
    s += '<line x1="138" y1="84" x2="138" y2="86" stroke="#7c3aed" stroke-width="1.5"/>';
    s += t(118, 40, 'M dial', { s: 11, w: 700, f: '#7c3aed', a: 'end' });
    var mP = 138, sP = 186, front = 247, rear = 359;
    s += '<line x1="' + mP + '" y1="106" x2="' + mP + '" y2="206" stroke="#c4b5fd" stroke-dasharray="3 3"/>';
    s += '<line x1="' + sP + '" y1="106" x2="' + sP + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + front + '" y1="150" x2="' + front + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += '<line x1="' + rear + '" y1="150" x2="' + rear + '" y2="206" stroke="' + LINE + '" stroke-dasharray="3 3"/>';
    s += dim(mP, sP, 200, 'S', '#7c3aed');
    s += dim(sP, front, 200, 'A');
    s += dim(front, rear, 200, 'B');
    s += t(14, 228, 'S = span between S and M dial planes', { s: 11.5, a: 'start' });
    s += t(14, 243, 'A = S dial plane → front bolts', { s: 11.5, a: 'start', f: MUTED });
    s += t(386, 243, 'B = front → rear bolts', { s: 11.5, a: 'end', f: MUTED });
    return svg('fig-dimensions-rd', 400, 254, 'Reverse Dial dimensions Span S, A and B', s);
  }

  /* ---------- 4. Clock & sign ---------- */
  function clock() {
    var s = '';
    s += t(200, 22, 'Clock positions — looking from', { s: 13, w: 800 });
    s += t(200, 38, 'Movable (Motor) → Stationary (Pump)', { s: 12.5, w: 700, f: BLUE });
    var cx = 200, cy = 150, r = 70;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e2e8f0" stroke="' + INK + '" stroke-width="2"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="#f8fafc" stroke="' + MUTED + '"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="' + STEEL + '" stroke="' + INK + '"/>';
    // clock labels
    s += t(cx, cy - r - 8, '12 · Zero 0.00', { s: 12.5, w: 800, f: GREEN });
    s += t(cx + r + 10, cy + 4, '3', { s: 13, w: 800, a: 'start' });
    s += t(cx + r + 10, cy + 18, 'Right', { s: 11, f: MUTED, a: 'start' });
    s += t(cx, cy + r + 18, '6 · Bottom', { s: 12.5, w: 800 });
    s += t(cx - r - 10, cy + 4, '9', { s: 13, w: 800, a: 'end' });
    s += t(cx - r - 10, cy + 18, 'Left', { s: 11, f: MUTED, a: 'end' });
    // tick marks
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
      s += '<line x1="' + (cx + d[0] * (r - 8)) + '" y1="' + (cy + d[1] * (r - 8)) + '" x2="' + (cx + d[0] * r) + '" y2="' + (cy + d[1] * r) + '" stroke="' + RED + '" stroke-width="2.5"/>';
    });
    // CW arrow from 12 toward 3 (outside)
    s += '<path d="M262 92 A86 86 0 0 1 286 150" fill="none" stroke="' + AMBER + '" stroke-width="2.4" marker-end="url(#@a)"/>';
    s += t(296, 104, '12 → 3', { s: 11.5, w: 700, f: AMBER, a: 'start' });
    s += t(296, 118, '→ 6 → 9', { s: 11.5, w: 700, f: AMBER, a: 'start' });
    s += t(200, 262, 'Rotate BOTH shafts together', { s: 12.5, w: 800 });
    s += t(200, 278, '(paint-pen mark 12 on both hubs)', { s: 11.5, f: MUTED });
    return svg('fig-clock', 400, 290, 'Clock positions viewed from motor toward pump', s);
  }
  function sign() {
    var s = '';
    s += t(200, 22, 'Dial sign convention', { s: 13, w: 800 });
    // two dial bodies side by side
    function one(cx, pushed) {
      var o = '';
      o += '<circle cx="' + cx + '" cy="78" r="34" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/>';
      o += '<circle cx="' + cx + '" cy="78" r="27" fill="none" stroke="' + STEEL + '"/>';
      var ang = pushed ? -0.9 : 0.9;
      o += '<line x1="' + cx + '" y1="78" x2="' + (cx + 22 * Math.sin(ang)) + '" y2="' + (78 - 22 * Math.cos(ang)) + '" stroke="' + RED + '" stroke-width="2"/>';
      o += '<circle cx="' + cx + '" cy="78" r="2.5" fill="' + INK + '"/>';
      // stem
      o += '<rect x="' + (cx - 4) + '" y="112" width="8" height="30" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="1"/>';
      // plunger: pushed in = shorter visible, out = longer
      var pl = pushed ? 12 : 30;
      o += '<rect x="' + (cx - 2.5) + '" y="142" width="5" height="' + pl + '" fill="#94a3b8" stroke="' + INK + '" stroke-width="0.8"/>';
      var tip = 142 + pl;
      o += '<circle cx="' + cx + '" cy="' + (tip + 3) + '" r="3" fill="#475569"/>';
      // shaft surface
      var surf = tip + 6;
      o += '<rect x="' + (cx - 50) + '" y="' + surf + '" width="100" height="18" fill="url(#@steel)" stroke="' + INK + '"/>';
      // motion arrow
      if (pushed) o += '<line x1="' + (cx + 22) + '" y1="' + (surf + 34) + '" x2="' + (cx + 22) + '" y2="' + (surf + 12) + '" stroke="' + BLUE + '" stroke-width="2.2" marker-end="url(#@b)"/>';
      else o += '<line x1="' + (cx + 22) + '" y1="' + (surf + 12) + '" x2="' + (cx + 22) + '" y2="' + (surf + 34) + '" stroke="' + BLUE + '" stroke-width="2.2" marker-end="url(#@b)"/>';
      return { svg: o, surf: surf };
    }
    var a = one(105, true), b = one(295, false);
    s += a.svg + b.svg;
    s += t(105, 232, '+ reading', { s: 14, w: 800, f: BLUE });
    s += t(105, 248, 'Plunger pushed IN', { s: 12, w: 700 });
    s += t(105, 263, '(surface closer to dial)', { s: 11.5, f: MUTED });
    s += t(295, 232, '− reading', { s: 14, w: 800, f: AMBER });
    s += t(295, 248, 'Plunger extends OUT', { s: 12, w: 700 });
    s += t(295, 263, '(surface further away)', { s: 11.5, f: MUTED });
    s += '<line x1="200" y1="40" x2="200" y2="266" stroke="#dde3ea"/>';
    s += '<line x1="14" y1="276" x2="386" y2="276" stroke="#dde3ea"/>';
    s += t(200, 294, 'Tick “flip sign” if your dial reads − when pushed in.', { s: 11.5, f: MUTED });
    return svg('fig-sign', 400, 306, 'Dial indicator sign convention', s);
  }

  /* ---------- 5. Moves ---------- */
  function vertical() {
    var s = '';
    s += t(200, 22, '1. Vertical — shim first', { s: 13, w: 800 });
    s += t(200, 38, 'Side view', { s: 11.5, f: MUTED });
    // pump
    s += '<rect x="14" y="70" width="80" height="66" rx="6" fill="#5eead4" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += t(54, 107, 'PUMP', { s: 12, w: 800, f: '#134e4a' });
    s += '<rect x="94" y="94" width="26" height="18" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="120" y="84" width="9" height="38" fill="' + STEEL + '" stroke="' + INK + '"/>';
    s += '<rect x="129" y="84" width="9" height="38" fill="#e2e8f0" stroke="' + INK + '"/>';
    s += '<rect x="138" y="94" width="32" height="18" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<line x1="8" y1="103" x2="392" y2="103" stroke="' + GREEN + '" stroke-width="1.3" stroke-dasharray="10 3 2 3"/>';
    // motor
    s += '<rect x="170" y="64" width="210" height="72" rx="8" fill="#bfdbfe" stroke="' + BLUE + '" stroke-width="1.5"/>';
    s += t(275, 104, 'MOTOR', { s: 13, w: 800, f: '#1e3a8a' });
    [[190, 226], [326, 362]].forEach(function (f) {
      s += '<rect x="' + f[0] + '" y="136" width="' + (f[1] - f[0]) + '" height="12" fill="#64748b" stroke="' + RED + '" stroke-width="1.6"/>';
      s += '<rect x="' + (f[0] - 4) + '" y="148" width="' + (f[1] - f[0] + 8) + '" height="7" fill="#f59e0b" stroke="#b45309" stroke-width="0.8"/>';
    });
    s += '<line x1="8" y1="155" x2="392" y2="155" stroke="' + INK + '" stroke-width="1.5"/>';
    s += t(208, 176, 'Front feet', { s: 11.5, w: 700 });
    s += t(344, 176, 'Rear feet', { s: 11.5, w: 700 });
    // arrows up/down for shims
    [[208], [344]].forEach(function (f) {
      s += '<line x1="' + (f[0] - 12) + '" y1="206" x2="' + (f[0] - 12) + '" y2="184" stroke="' + TEAL + '" stroke-width="2.2" marker-end="url(#@g)"/>';
      s += '<line x1="' + (f[0] + 12) + '" y1="184" x2="' + (f[0] + 12) + '" y2="206" stroke="' + AMBER + '" stroke-width="2.2" marker-end="url(#@a)"/>';
    });
    s += t(110, 226, 'ADD shims ↑ raises foot', { s: 12, w: 700, f: TEAL });
    s += t(290, 226, 'REMOVE shims ↓ lowers foot', { s: 12, w: 700, f: AMBER });
    s += t(200, 246, 'Loosen bolts, fit clean shims (max 3–4 per foot),', { s: 11.5, f: MUTED });
    s += t(200, 260, 're-tighten, then re-check.', { s: 11.5, f: MUTED });
    return svg('fig-moves-v', 400, 272, 'Vertical shim adjustment side view', s);
  }
  function horizontal() {
    var s = '';
    s += t(200, 22, '2. Horizontal — move second', { s: 13, w: 800 });
    s += t(200, 38, 'Top view (looking down)', { s: 11.5, f: MUTED });
    s += t(14, 60, 'LEFT', { s: 11.5, w: 800, f: MUTED, a: 'start' });
    s += t(14, 186, 'RIGHT', { s: 11.5, w: 800, f: MUTED, a: 'start' });
    s += t(386, 60, 'as seen looking motor → pump', { s: 11, f: MUTED, a: 'end' });
    // pump
    s += '<rect x="14" y="90" width="80" height="66" rx="6" fill="#5eead4" stroke="' + TEAL + '" stroke-width="1.5"/>';
    s += t(54, 127, 'PUMP', { s: 12, w: 800, f: '#134e4a' });
    s += '<rect x="94" y="114" width="26" height="18" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<rect x="120" y="104" width="9" height="38" fill="' + STEEL + '" stroke="' + INK + '"/>';
    s += '<rect x="129" y="104" width="9" height="38" fill="#e2e8f0" stroke="' + INK + '"/>';
    s += '<rect x="138" y="114" width="32" height="18" fill="url(#@steel)" stroke="' + MUTED + '"/>';
    s += '<line x1="8" y1="123" x2="392" y2="123" stroke="' + GREEN + '" stroke-width="1.3" stroke-dasharray="10 3 2 3"/>';
    // motor
    s += '<rect x="170" y="84" width="210" height="78" rx="8" fill="#bfdbfe" stroke="' + BLUE + '" stroke-width="1.5"/>';
    s += t(275, 127, 'MOTOR', { s: 13, w: 800, f: '#1e3a8a' });
    // DTI at 3 o'clock (right side, drawn bottom)
    s += '<rect x="146" y="142" width="12" height="16" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/>';
    s += '<line x1="152" y1="142" x2="152" y2="134" stroke="' + INK + '" stroke-width="1.6"/>';
    s += t(150, 176, 'DTI at 3 or 9', { s: 11, w: 700 });
    // feet marks
    [208, 344].forEach(function (x) {
      s += '<circle cx="' + x + '" cy="123" r="4" fill="' + RED + '"/>';
      // arrows left (up) and right (down)
      s += '<line x1="' + x + '" y1="80" x2="' + x + '" y2="66" stroke="' + BLUE + '" stroke-width="2.2" marker-end="url(#@b)"/>';
      s += '<line x1="' + x + '" y1="166" x2="' + x + '" y2="180" stroke="' + BLUE + '" stroke-width="2.2" marker-end="url(#@b)"/>';
    });
    s += t(208, 200, 'Front feet', { s: 11.5, w: 700 });
    s += t(344, 200, 'Rear feet', { s: 11.5, w: 700 });
    s += t(200, 222, 'Shift each end LEFT or RIGHT with jacking bolts,', { s: 11.5, f: MUTED });
    s += t(200, 236, 'pry bar or dead-blow mallet; watch the DTI.', { s: 11.5, f: MUTED });
    return svg('fig-moves-h', 400, 248, 'Horizontal move top view', s);
  }

  function put(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function render() {
    put('fig-soft-foot-slot', softFoot());
    put('fig-bar-sag-slot', barSag());
    put('fig-dimensions-slot', dimRimFace() + dimReverse());
    put('fig-clock-sign-slot', clock() + sign());
    put('fig-moves-slot', vertical() + horizontal());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
