/* bearing-drawing.js
 * Cross-sections of each bearing type, checked against the SKF General
 * Catalogue 17000/1 EN (2018) "Designs and variants" figures:
 *   deep groove p.241-245 (open, Z/2Z shields, RS seals), angular contact
 *   p.384 (contact angle), self-aligning p.439, cylindrical roller p.496
 *   (NU / N / NJ / NUP ribs), tapered roller p.669, spherical roller p.775
 *   (E design, floating guide ring), thrust ball p.467, drawn cup needle p.585,
 *   insert bearings p.341.
 * Drawn as a full section on the axis (centre line chain-dotted). Rings are
 * hatched at 45 degrees, adjacent parts in opposite directions; balls and
 * rollers are not hatched (BS 8888 / ISO 128 convention).
 * Proportions use the selected bearing's d, D and B (T for tapered rollers);
 * internal details (raceway depth, rib height, roller size) are typical
 * illustrations, not measured values.
 * Every label is outside the part, in a right-hand callout column with a
 * leader, or on an arrowed dimension line. Text is class "br-lbl".
 * Global: BearingDrawing
 */
const BearingDrawing = (() => {
  const VW = 420, VH = 330, FONT = 16;
  const BOX = { x0: 78, x1: 272, y0: 42, y1: 258 };   // part area
  const COL = 290;                                     // callout column x
  const SLOT0 = 60, LINE = 23, GAP = 14;
  const C = {
    bg: "#f7f9fb", ink: "#1d2733", muted: "#5d6b7a", dim: "#0b5cad",
    inner: "#dfe5ec", outer: "#c3cdd8", loose: "#eadcc0", hatch: "#4d5b69",
    ball: "#eef2f6", line: "#2f3a45", roller: "#cfd7df", cage: "#c9a227",
    seal: "#20282f", shield: "#5d6873", hsg: "#d5dae0", hsgLine: "#6b7480", axis: "#7a8794",
  };
  let uid = 0;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const mm = (v) => (v == null || v === "" || !isFinite(Number(v))) ? "—" : String(Math.round(Number(v) * 100) / 100);

  /* ---------- drawing context ---------- */
  function ctx() {
    const k = ++uid;
    const ids = { hi: `brhi${k}`, ho: `brho${k}`, hl: `brhl${k}`, mk: `brmk${k}` };
    const defs = `<defs>` +
      `<pattern id="${ids.hi}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${C.inner}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${C.hatch}" stroke-width="0.6"/></pattern>` +
      `<pattern id="${ids.ho}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="${C.outer}"/><line x1="0" y1="0" x2="0" y2="5" stroke="${C.hatch}" stroke-width="0.6"/></pattern>` +
      `<pattern id="${ids.hl}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="${C.loose}"/><line x1="0" y1="0" x2="0" y2="4" stroke="${C.hatch}" stroke-width="0.6"/></pattern>` +
      `<marker id="${ids.mk}" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1.5 L10 5 L0 8.5 Z" fill="${C.dim}"/></marker>` +
      `</defs>`;
    return { ids, defs, part: [], anno: [], text: [] };
  }
  function wrap(c, alt) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(alt)}">` +
      c.defs + `<rect width="${VW}" height="${VH}" fill="${C.bg}"/>` +
      `<g class="br-part">${c.part.join("")}</g><g class="br-anno">${c.anno.join("")}</g><g class="br-text">${c.text.join("")}</g></svg>`;
  }
  function T(c, x, y, s, o) {
    o = o || {};
    const rot = o.rot ? ` transform="rotate(-90 ${r1(x)} ${r1(y)})"` : "";
    c.text.push(`<text class="br-lbl" x="${r1(x)}" y="${r1(y)}"${rot} text-anchor="${o.anchor || "start"}" font-size="${FONT}" font-weight="${o.weight || 500}" fill="${o.fill || C.ink}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">${esc(s)}</text>`);
  }
  function title(c, s) { T(c, 14, 26, s, { weight: 700 }); }
  function axisH(c, y, x0, x1) { c.anno.push(`<line x1="${r1(x0)}" y1="${r1(y)}" x2="${r1(x1)}" y2="${r1(y)}" stroke="${C.axis}" stroke-width="0.9" stroke-dasharray="12 3 2 3"/>`); }
  function axisV(c, x, y0, y1) { c.anno.push(`<line x1="${r1(x)}" y1="${r1(y0)}" x2="${r1(x)}" y2="${r1(y1)}" stroke="${C.axis}" stroke-width="0.9" stroke-dasharray="12 3 2 3"/>`); }
  const ln = (x1, y1, x2, y2, col, w, extra) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${col}" stroke-width="${w}"${extra || ""}/>`;

  /* Horizontal dimension under the part: extension lines from yFrom down to the line, label below. */
  function dimH(c, xa, xb, y, yFrom, label) {
    const a = Math.min(xa, xb), b = Math.max(xa, xb);
    c.anno.push(ln(a, yFrom + 2, a, y + 3, C.dim, 0.7) + ln(b, yFrom + 2, b, y + 3, C.dim, 0.7));
    c.anno.push(ln(a, y, b, y, C.dim, 1, ` marker-start="url(#${c.ids.mk})" marker-end="url(#${c.ids.mk})"`));
    T(c, (a + b) / 2, y + 21, label, { anchor: "middle", fill: C.dim, weight: 600 });
  }
  /* Vertical dimension left of the part, label rotated and read from the right (drawing convention). */
  function dimV(c, ya, yb, x, xFrom, label) {
    const a = Math.min(ya, yb), b = Math.max(ya, yb);
    c.anno.push(ln(xFrom - 2, a, x - 3, a, C.dim, 0.7) + ln(xFrom - 2, b, x - 3, b, C.dim, 0.7));
    c.anno.push(ln(x, a, x, b, C.dim, 1, ` marker-start="url(#${c.ids.mk})" marker-end="url(#${c.ids.mk})"`));
    T(c, x - 12, (a + b) / 2, label, { anchor: "middle", fill: C.dim, weight: 600, rot: true });
  }
  /* Callouts: right-hand column, sorted by feature height so leaders don't cross. */
  function callouts(c, list) {
    const sorted = list.slice().sort((p, q) => p.y - q.y);
    let sy = SLOT0;
    sorted.forEach((it) => {
      const lines = Array.isArray(it.lines) ? it.lines : [it.lines];
      c.anno.push(`<circle cx="${r1(it.x)}" cy="${r1(it.y)}" r="1.8" fill="${C.ink}"/>`);
      c.anno.push(`<path d="M${r1(it.x)} ${r1(it.y)} L${COL - 12} ${sy - 5} L${COL - 4} ${sy - 5}" fill="none" stroke="${C.muted}" stroke-width="0.9"/>`);
      lines.forEach((t, j) => T(c, COL, sy + j * LINE, t));
      sy += lines.length * LINE + GAP;
    });
  }

  /* ---------- shape helpers in (x, r) local coordinates; sign +1 = upper half ---------- */
  function shape(L, sign, ops) {
    const Y = (r) => L.cy - sign * r;
    return ops.map((o) => {
      if (o[0] === "M" || o[0] === "L") return `${o[0]}${r1(o[1])} ${r1(Y(o[2]))}`;
      if (o[0] === "A") { const sw = sign > 0 ? o[2] : 1 - o[2]; return `A${r1(o[1])} ${r1(o[1])} 0 0 ${sw} ${r1(o[3])} ${r1(Y(o[4]))}`; }
      return "";
    }).join(" ") + " Z";
  }
  function both(c, L, ops, fill, w) {
    for (const s of [1, -1]) c.part.push(`<path d="${shape(L, s, ops)}" fill="${fill}" stroke="${C.line}" stroke-width="${w || 1.1}" stroke-linejoin="round"/>`);
  }
  function poly(c, L, pts, fill, w) {
    for (const s of [1, -1]) c.part.push(`<path d="${pts.map((p, i) => `${i ? "L" : "M"}${r1(p[0])} ${r1(L.cy - s * p[1])}`).join(" ")} Z" fill="${fill}" stroke="${C.line}" stroke-width="${w || 1}" stroke-linejoin="round"/>`);
  }
  function balls(c, L, xs, p, rb) {
    for (const s of [1, -1]) for (const x of xs) {
      const y = L.cy - s * p;
      c.part.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rb)}" fill="${C.ball}" stroke="${C.line}" stroke-width="1.1"/>`);
    }
  }
  function layout(rec, Bmm) {
    const d = Number(rec.d), D = Number(rec.D), B = Number(Bmm);
    const bw0 = BOX.x1 - BOX.x0, bh0 = BOX.y1 - BOX.y0;
    const k = Math.min(bw0 / B, bh0 / D);
    const bw = B * k, cx = (BOX.x0 + BOX.x1) / 2;
    const cy = (BOX.y0 + BOX.y1) / 2;
    const L = { d, D, B, k, bw, cx, cy, xL: cx - bw / 2, xR: cx + bw / 2, rb: d / 2 * k, ro: D / 2 * k };
    L.p = (L.rb + L.ro) / 2; L.sec = L.ro - L.rb; L.ch = Math.min(1.8, bw * 0.06);
    return L;
  }
  function radialDims(c, L, wLabel, dName) {
    dimV(c, L.cy - L.rb, L.cy + L.rb, L.xL - 16, L.xL, `${dName || "d"} ${mm(L.d)} mm`);
    dimV(c, L.cy - L.ro, L.cy + L.ro, L.xL - 50, L.xL, `D ${mm(L.D)} mm`);
    dimH(c, L.xL, L.xR, L.cy + L.ro + 18, L.cy + L.ro, wLabel || `B ${mm(L.B)} mm`);
  }
  /* Groove arc: from left land to right land, centred on (xc, p), radius R. inward=true bows toward the axis. */
  function grooveX(R, dr) { return Math.sqrt(Math.max(R * R - dr * dr, 0.01)); }

  /* ---- Deep groove (open / 2Z / 2RS). Raceway, cage, shields or seals. ---- */
  function capOf(desig) {
    const s = String(desig || "").toUpperCase().replace(/\s+/g, "");
    if (/2RS|2RSH|2RS1|2RS2|2RSR|2RSL|2RST|2RZ|2RF|DDU|LLU|LLB/.test(s)) return "seal";
    if (/2Z|ZZ|2ZS/.test(s)) return "shield";
    return "open";
  }
  function drawDGB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const rb = Math.min(L.sec * 0.62, L.bw * 0.36) / 2;
    const R = rb * 1.08, p = L.p, cap = capOf(rec.desig);
    const land = Math.max(1.2, (L.sec / 2 - rb) * 0.9);
    const recw = cap === "open" ? 0 : Math.min(5.5, L.bw * 0.12);
    const gx = grooveX(R, rb * 0.35);
    // Inner ring (shoulder almost to ball centre)
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, p - rb * 0.15], ["L", L.cx - gx, p - rb * 0.15],
      ["A", R, 1, L.cx + gx, p - rb * 0.15],
      ["L", L.xR, p - rb * 0.15], ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    // Outer ring, optional seal recess at each face
    const oops = cap === "open" ? [
      ["M", L.xL + L.ch, L.ro], ["L", L.xL, L.ro - L.ch],
      ["L", L.xL, p + rb * 0.15], ["L", L.cx - gx, p + rb * 0.15],
      ["A", R, 0, L.cx + gx, p + rb * 0.15],
      ["L", L.xR, p + rb * 0.15], ["L", L.xR, L.ro - L.ch], ["L", L.xR - L.ch, L.ro],
    ] : [
      ["M", L.xL + L.ch, L.ro], ["L", L.xL, L.ro - L.ch],
      ["L", L.xL, L.ro - land * 0.7], ["L", L.xL + recw, L.ro - land * 0.7],
      ["L", L.xL + recw, p + rb * 0.15], ["L", L.cx - gx, p + rb * 0.15],
      ["A", R, 0, L.cx + gx, p + rb * 0.15],
      ["L", L.xR - recw, p + rb * 0.15], ["L", L.xR - recw, L.ro - land * 0.7],
      ["L", L.xR, L.ro - land * 0.7], ["L", L.xR, L.ro - L.ch], ["L", L.xR - L.ch, L.ro],
    ];
    both(c, L, oops, `url(#${c.ids.ho})`);
    balls(c, L, [L.cx], p, rb);
    // Cage: thin brass bars either side of the ball
    const cw = Math.max(1.1, L.bw * 0.05), cl = rb * 0.55;
    for (const s of [1, -1]) {
      const y = L.cy - s * p;
      c.part.push(`<rect x="${r1(L.cx - rb - cl)}" y="${r1(y - cw / 2)}" width="${r1(cl)}" height="${r1(cw)}" fill="${C.cage}"/>`);
      c.part.push(`<rect x="${r1(L.cx + rb)}" y="${r1(y - cw / 2)}" width="${r1(cl)}" height="${r1(cw)}" fill="${C.cage}"/>`);
    }
    if (cap === "shield") {
      const sw = Math.max(1, recw * 0.45), y1 = L.p - rb * 0.15 + 1, y2 = L.ro - land * 0.7;
      for (const s of [1, -1]) for (const x of [L.xL + recw * 0.6, L.xR - recw * 0.6]) {
        c.part.push(ln(x, L.cy - s * y1, x, L.cy - s * y2, C.shield, sw));
      }
    }
    if (cap === "seal") {
      for (const s of [1, -1]) for (const [xa, xb] of [[L.xL, L.xL + recw], [L.xR - recw, L.xR]]) {
        const y0 = L.cy - s * (L.ro - land * 0.7), y1 = L.cy - s * (p - rb * 0.2);
        c.part.push(`<path d="M${r1(xa)} ${r1(y0)} L${r1(xb)} ${r1(y0)} L${r1((xa + xb) / 2)} ${r1(y1)} Z" fill="${C.seal}"/>`);
      }
    }
    if (showL) {
      title(c, rec.desig || "6205");
      const notes = [
        { x: L.xL + L.bw * 0.15, y: L.cy - (L.rb + p) / 2, lines: "inner ring" },
        { x: L.xR - L.bw * 0.15, y: L.cy - L.ro + 6, lines: "outer ring" },
        { x: L.cx, y: L.cy - p, lines: "ball" },
      ];
      const capY = L.cy - ((L.ro - land * 0.7) + (p - rb * 0.2)) / 2;
      if (cap === "shield") notes.push({ x: L.xR - recw * 0.6, y: capY, lines: "shield (2Z)" });
      if (cap === "seal") notes.push({ x: L.xR - recw * 0.5, y: capY, lines: "seal (2RS)" });
      callouts(c, notes);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Deep groove"} cross-section`);
  }

  /* ---- Angular contact: offset raceways, contact line at 40° (72 B / 73 B) or 25° (AC). ---- */
  function angleOf(desig) {
    const s = String(desig || "").toUpperCase().replace(/\s+/g, "");
    if (/AC/.test(s)) return 25;
    return 40;
  }
  function drawACBB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const rb = Math.min(L.sec * 0.62, L.bw * 0.36) / 2;
    const a = angleOf(rec.desig) * Math.PI / 180;
    const shift = Math.sin(a) * rb * 0.95;
    const p = L.p, R = rb * 1.1;
    const gxi = grooveX(R, rb * 0.12);
    // Inner: low (counterbored) shoulder on the left, high shoulder on the right
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, p + rb * 0.45], ["L", L.cx + shift - gxi * 0.45, p + rb * 0.45],
      ["A", R, 1, L.cx + shift + gxi, p - rb * 0.28],
      ["L", L.xR, p - rb * 0.28], ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    // Outer: high shoulder on the left, low on the right (opposite, so the contact tilts)
    both(c, L, [
      ["M", L.xL + L.ch, L.ro], ["L", L.xL, L.ro - L.ch],
      ["L", L.xL, p + rb * 0.28], ["L", L.cx - shift - gxi, p + rb * 0.28],
      ["A", R, 0, L.cx - shift + gxi * 0.45, p - rb * 0.45],
      ["L", L.xR, p - rb * 0.45], ["L", L.xR, L.ro - L.ch], ["L", L.xR - L.ch, L.ro],
    ], `url(#${c.ids.ho})`);
    balls(c, L, [L.cx], p, rb);
    const len = rb * 2.2;
    const dx = Math.sin(a) * len, dy = Math.cos(a) * len;
    // Load line: outer-ring high shoulder (left, towards D) to inner-ring high shoulder (right, towards d)
    c.anno.push(ln(L.cx - dx, L.cy - p - dy, L.cx + dx, L.cy - p + dy, C.dim, 1.15, ` stroke-dasharray="3.5 2.5"`));
    if (showL) {
      title(c, rec.desig || "7205 BEP");
      callouts(c, [
        { x: L.xL + 4, y: L.cy - (L.rb + p) / 2, lines: "inner ring" },
        { x: L.xR - 4, y: L.cy - L.ro + 6, lines: "outer ring" },
        { x: L.cx, y: L.cy - p, lines: "ball" },
        { x: L.cx - dx * 0.6, y: L.cy - p - dy * 0.6, lines: `${angleOf(rec.desig)}° contact` },
      ]);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Angular contact"} cross-section, ${angleOf(rec.desig)}°`);
  }

  /* ---- Self-aligning ball: two rows, one spherical outer raceway. ---- */
  function drawSABB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const rb = Math.min(L.sec * 0.5, L.bw * 0.26) / 2;
    const row = Math.min(rb * 1.2, L.bw * 0.28);
    const p = L.p, R = rb * 1.06;
    const gx = grooveX(R, rb * 0.35);
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, p - rb * 0.2],
      ["L", L.cx - row - gx, p - rb * 0.2], ["A", R, 1, L.cx - row + gx, p - rb * 0.2],
      ["L", L.cx + row - gx, p - rb * 0.2], ["A", R, 1, L.cx + row + gx, p - rb * 0.2],
      ["L", L.xR, p - rb * 0.2], ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    const sph = Math.hypot(row + rb, p) + rb * 0.2;
    const half = L.bw * 0.42;
    const rAt = Math.sqrt(Math.max(sph * sph - half * half, 1));
    // Spherical outer race — arc centred on the bearing centre
    for (const s of [1, -1]) {
      const Y = (rad) => L.cy - s * rad;
      const sweep = s > 0 ? 0 : 1;
      const d = `M${r1(L.xL + L.ch)} ${r1(Y(L.ro))} L${r1(L.xL)} ${r1(Y(L.ro - L.ch))} L${r1(L.xL)} ${r1(Y(L.ro - 4))} L${r1(L.cx - half)} ${r1(Y(L.ro - 4))} L${r1(L.cx - half)} ${r1(Y(rAt))} A${r1(sph)} ${r1(sph)} 0 0 ${sweep} ${r1(L.cx + half)} ${r1(Y(rAt))} L${r1(L.cx + half)} ${r1(Y(L.ro - 4))} L${r1(L.xR)} ${r1(Y(L.ro - 4))} L${r1(L.xR)} ${r1(Y(L.ro - L.ch))} L${r1(L.xR - L.ch)} ${r1(Y(L.ro))} Z`;
      c.part.push(`<path d="${d}" fill="url(#${c.ids.ho})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
    }
    balls(c, L, [L.cx - row, L.cx + row], p, rb);
    if (showL) {
      title(c, rec.desig || "2205");
      callouts(c, [
        { x: L.xL + 4, y: L.cy - (L.rb + p) / 2, lines: "inner ring" },
        { x: L.xR - 4, y: L.cy - L.ro + 5, lines: ["spherical", "outer race"] },
        { x: L.cx - row, y: L.cy - p, lines: "two rows" },
      ]);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Self-aligning ball"} cross-section`);
  }

  /* ---- Spherical roller, E design: two symmetric barrel rollers, spherical outer race, floating guide ring. ---- */
  function drawSRB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const row = L.bw * 0.26;
    const rw = L.bw * 0.30, rh = Math.min(L.sec * 0.55, rw * 1.7);
    const p = L.p;
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, p - rh * 0.4], ["L", L.cx - 3, p - rh * 0.4],
      ["L", L.cx - 3, p - rh * 0.55], ["L", L.cx + 3, p - rh * 0.55],
      ["L", L.cx + 3, p - rh * 0.4], ["L", L.xR, p - rh * 0.4],
      ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    const sph = Math.hypot(row + rw * 0.15, p + rh * 0.1) + 2;
    const half = L.bw * 0.46;
    const rAt = Math.sqrt(Math.max(sph * sph - half * half, 1));
    for (const s of [1, -1]) {
      const Y = (rad) => L.cy - s * rad;
      const sweep = s > 0 ? 0 : 1;
      const d = `M${r1(L.xL + L.ch)} ${r1(Y(L.ro))} L${r1(L.xL)} ${r1(Y(L.ro - L.ch))} L${r1(L.xL)} ${r1(Y(L.ro - 4))} L${r1(L.cx - half)} ${r1(Y(L.ro - 4))} L${r1(L.cx - half)} ${r1(Y(rAt))} A${r1(sph)} ${r1(sph)} 0 0 ${sweep} ${r1(L.cx + half)} ${r1(Y(rAt))} L${r1(L.cx + half)} ${r1(Y(L.ro - 4))} L${r1(L.xR)} ${r1(Y(L.ro - 4))} L${r1(L.xR)} ${r1(Y(L.ro - L.ch))} L${r1(L.xR - L.ch)} ${r1(Y(L.ro))} Z`;
      c.part.push(`<path d="${d}" fill="url(#${c.ids.ho})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
    }
    const gW = 3.2, gH = rh * 0.42;
    for (const s of [1, -1]) {
      c.part.push(`<rect x="${r1(L.cx - gW / 2)}" y="${r1(L.cy - s * p - gH / 2)}" width="${r1(gW)}" height="${r1(gH)}" fill="url(#${c.ids.hl})" stroke="${C.line}" stroke-width="0.9"/>`);
    }
    for (const s of [1, -1]) for (const x of [L.cx - row, L.cx + row]) {
      const y = L.cy - s * p, bulge = Math.min(rw * 0.45, 7);
      c.part.push(`<path d="M${r1(x - rw / 2 + 1)} ${r1(y - rh / 2)} L${r1(x + rw / 2 - 1)} ${r1(y - rh / 2)} Q${r1(x + rw / 2 + bulge)} ${r1(y)} ${r1(x + rw / 2 - 1)} ${r1(y + rh / 2)} L${r1(x - rw / 2 + 1)} ${r1(y + rh / 2)} Q${r1(x - rw / 2 - bulge)} ${r1(y)} ${r1(x - rw / 2 + 1)} ${r1(y - rh / 2)} Z" fill="${C.roller}" stroke="${C.line}" stroke-width="1"/>`);
    }
    if (showL) {
      title(c, rec.desig || "22205 E");
      callouts(c, [
        { x: L.xL + 4, y: L.cy - (L.rb + p) / 2, lines: "inner ring" },
        { x: L.xR - 4, y: L.cy - L.ro + 5, lines: ["spherical", "outer race"] },
        { x: L.cx - row, y: L.cy - p, lines: "barrel roller" },
        { x: L.cx, y: L.cy - p, lines: "guide ring" },
      ]);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Spherical roller"} cross-section`);
  }

  /* ---- Cylindrical roller. Ribs: NU outer only; N inner only; NJ one inner rib; NUP inner rib + loose flange. ---- */
  function crbOf(desig) {
    const t = String(desig || "").toUpperCase().replace(/-/g, " ").replace(/\s+/g, " ").trim();
    const c = t.replace(/ /g, "");
    if (/\bNUP\b/.test(t) || /^NUP/.test(c)) return "NUP";
    if (/\bNJP\b/.test(t) || /^NJP/.test(c)) return "NJP";
    if (/\bNJ\b/.test(t) || /^NJ/.test(c)) return "NJ";
    if (/\bNUB\b/.test(t) || /^NUB/.test(c)) return "NUB";
    if (/\bNU\b/.test(t) || /^NU/.test(c)) return "NU";
    if (/\bNF\b/.test(t) || /^NF/.test(c)) return "NF";
    if (/\bNP\b/.test(t) || /^NP/.test(c)) return "NP";
    if (/(^|\s)N(\s|$|\d)/.test(t)) return "N";
    return "NU";
  }
  function drawCRB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const st = crbOf(rec.desig);
    const p = L.p;
    const rw = L.bw * (st === "NUP" || st === "NJP" ? 0.62 : 0.7);
    const rh = Math.min(L.sec * 0.58, L.bw * 1.5);
    const rib = Math.max(2.4, L.bw * 0.11);
    const looseW = Math.max(2.8, L.bw * 0.12);
    const oRib = { NU: [1, 1], N: [0, 0], NJ: [1, 1], NUP: [1, 1], NUB: [1, 1], NJP: [1, 1], NF: [1, 0], NP: [0, 1] }[st] || [1, 1];
    const iRib = { NU: [0, 0], N: [1, 1], NJ: [1, 0], NUP: [1, 0], NUB: [0, 0], NJP: [0, 0], NF: [1, 1], NP: [1, 1] }[st] || [0, 0];
    const loose = st === "NUP" || st === "NJP";
    const yRaceI = p - rh * 0.5, yRibI = p + rh * 0.22;
    const yRaceO = p + rh * 0.5, yRibO = p - rh * 0.22;
    const xRin = loose ? L.xR - looseW - 0.8 : L.xR;
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, iRib[0] ? yRibI : yRaceI], ["L", L.xL + (iRib[0] ? rib : 0), iRib[0] ? yRibI : yRaceI],
      ["L", L.xL + (iRib[0] ? rib : 0), yRaceI],
      ["L", xRin - (iRib[1] ? rib : 0), yRaceI],
      ["L", xRin - (iRib[1] ? rib : 0), iRib[1] ? yRibI : yRaceI],
      ["L", xRin, iRib[1] ? yRibI : yRaceI],
      ["L", xRin, L.rb + L.ch], ["L", xRin - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    both(c, L, [
      ["M", L.xL + L.ch, L.ro], ["L", L.xL, L.ro - L.ch],
      ["L", L.xL, oRib[0] ? yRibO : yRaceO], ["L", L.xL + (oRib[0] ? rib : 0), oRib[0] ? yRibO : yRaceO],
      ["L", L.xL + (oRib[0] ? rib : 0), yRaceO],
      ["L", L.xR - (oRib[1] ? rib : 0), yRaceO],
      ["L", L.xR - (oRib[1] ? rib : 0), oRib[1] ? yRibO : yRaceO],
      ["L", L.xR, oRib[1] ? yRibO : yRaceO],
      ["L", L.xR, L.ro - L.ch], ["L", L.xR - L.ch, L.ro],
    ], `url(#${c.ids.ho})`);
    if (loose) {
      both(c, L, [
        ["M", L.xR - looseW, L.rb], ["L", L.xR - looseW, yRibI],
        ["L", L.xR, yRibI], ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
      ], `url(#${c.ids.hl})`);
    }
    const rx = loose ? L.cx - looseW * 0.25 : L.cx;
    for (const s of [1, -1]) {
      c.part.push(`<rect x="${r1(rx - rw / 2)}" y="${r1(L.cy - s * p - rh / 2)}" width="${r1(rw)}" height="${r1(rh)}" rx="1.5" fill="${C.roller}" stroke="${C.line}" stroke-width="1"/>`);
    }
    const note = { NU: ["NU: ribs on", "outer ring"], N: ["N: ribs on", "inner ring"], NJ: "NJ: 1 inner rib", NUP: ["NUP: inner rib", "+ loose ring"] }[st] || st;
    if (showL) {
      title(c, rec.desig || "NU 205");
      callouts(c, [
        { x: L.xL + 4, y: L.cy - (L.rb + p) / 2, lines: "inner ring" },
        { x: L.xR - 4, y: L.cy - L.ro + 6, lines: "outer ring" },
        { x: rx, y: L.cy - p, lines: "roller" },
        { x: L.xR - 2, y: L.cy - p + rh * 0.4, lines: note },
      ]);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Cylindrical roller"} ${st} cross-section`);
  }

  /* ---- Tapered roller: cone with large rib, separable cup, tapered rollers, contact line. ---- */
  function drawTRB(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.T || rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const rib = Math.max(2.6, L.bw * 0.12);
    const maxSlope = (L.sec * 0.22) / Math.max(L.bw, 1);
    const slope = Math.min(Math.tan(13 * Math.PI / 180), maxSlope);
    const rInL = L.rb + L.sec * 0.24;
    const rOutL = L.ro - L.sec * 0.30;
    const sCone = slope * 0.45;
    const rInR = rInL + (L.bw - rib) * sCone;
    const rOutR = Math.min(rOutL + L.bw * slope, L.ro - 1.2);
    const rRib = Math.min(rInR + Math.max(2.4, L.bw * 0.08), rOutR - 1);
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, rInL], ["L", L.xR - rib, rInR],
      ["L", L.xR - rib, rRib], ["L", L.xR, rRib],
      ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    both(c, L, [
      ["M", L.xL + L.ch, L.ro], ["L", L.xL, L.ro - L.ch],
      ["L", L.xL, rOutL], ["L", L.xR, rOutR],
      ["L", L.xR, L.ro - L.ch], ["L", L.xR - L.ch, L.ro],
    ], `url(#${c.ids.ho})`);
    const x0 = L.xL + L.bw * 0.08, x1 = L.xR - rib - L.bw * 0.04;
    const i0 = rInL + (x0 - L.xL) * sCone + 0.7, i1 = rInL + (x1 - L.xL) * sCone + 0.7;
    const o0 = rOutL + (x0 - L.xL) * slope - 0.7, o1 = rOutL + (x1 - L.xL) * slope - 0.7;
    poly(c, L, [[x0, i0], [x1, i1], [x1, o1], [x0, o0]], C.roller, 1);
    const mid = (x0 + x1) / 2, rMid = ((i0 + i1) / 2 + (o0 + o1) / 2) / 2;
    const ang = Math.atan(slope), len = (o1 - i1) * 0.75;
    c.anno.push(ln(mid + Math.sin(ang) * len, L.cy - rMid - Math.cos(ang) * len,
                   mid - Math.sin(ang) * len, L.cy - rMid + Math.cos(ang) * len, C.dim, 1.15, ` stroke-dasharray="3.5 2.5"`));
    if (showL) {
      title(c, rec.desig || "30205");
      callouts(c, [
        { x: L.xL + 6, y: L.cy - (L.rb + rInL) / 2, lines: "cone (inner)" },
        { x: L.xR - 4, y: L.cy - L.ro + 5, lines: "cup (outer)" },
        { x: mid, y: L.cy - rMid, lines: "tapered roller" },
        { x: L.xR - rib / 2, y: L.cy - rRib, lines: "large rib" },
      ]);
    }
    if (showD) radialDims(c, L, `T ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Tapered roller"} cross-section`);
  }

  /* ---- Insert UC: wide inner ring, set screw, spherical OD, seals. ---- */
  function drawInsert(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const ow = (Number(rec.Cwid) > 0 ? Number(rec.Cwid) : rec.B * 0.44) * L.k;
    const oxL = L.cx - ow / 2, oxR = L.cx + ow / 2;
    const rb = Math.min(L.sec * 0.58, ow * 0.36) / 2;
    const p = L.p, R = rb * 1.06, gx = grooveX(R, rb * 0.35);
    both(c, L, [
      ["M", L.xL + L.ch, L.rb], ["L", L.xL, L.rb + L.ch],
      ["L", L.xL, p - rb * 0.15], ["L", L.cx - gx, p - rb * 0.15],
      ["A", R, 1, L.cx + gx, p - rb * 0.15],
      ["L", L.xR, p - rb * 0.15], ["L", L.xR, L.rb + L.ch], ["L", L.xR - L.ch, L.rb],
    ], `url(#${c.ids.hi})`);
    const sph = L.ro + 1;
    const half = ow / 2;
    const yFaceR = Math.sqrt(Math.max(sph * sph - half * half, 1));
    for (const s of [1, -1]) {
      const Y = (rad) => L.cy - s * rad;
      const sweepOd = s > 0 ? 1 : 0;
      const swIn = s > 0 ? 1 : 0;
      const yLip = Y(p + rb * 0.15);
      const d = `M${r1(oxL)} ${r1(Y(yFaceR))} A${r1(sph)} ${r1(sph)} 0 0 ${sweepOd} ${r1(oxR)} ${r1(Y(yFaceR))} L${r1(oxR)} ${r1(yLip)} L${r1(L.cx + gx)} ${r1(yLip)} A${r1(R)} ${r1(R)} 0 0 ${swIn} ${r1(L.cx - gx)} ${r1(yLip)} L${r1(oxL)} ${r1(yLip)} Z`;
      c.part.push(`<path d="${d}" fill="url(#${c.ids.ho})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
    }
    balls(c, L, [L.cx], p, rb);
    const sw = Math.max(2.2, ow * 0.12);
    for (const s of [1, -1]) for (const [xa, xb] of [[oxL, oxL + sw], [oxR - sw, oxR]]) {
      const y0 = L.cy - s * (L.ro - 2), y1 = L.cy - s * (p - rb * 0.15);
      c.part.push(`<path d="M${r1(xa)} ${r1(y0)} L${r1(xb)} ${r1(y0)} L${r1((xa + xb) / 2)} ${r1(y1)} Z" fill="${C.seal}"/>`);
    }
    const sx = (L.xL + oxL) / 2;
    const yOut = L.cy - (p - rb * 0.2), yIn = L.cy - L.rb + 0.6;
    c.part.push(`<rect x="${r1(sx - 1.7)}" y="${r1(yIn)}" width="3.4" height="${r1(Math.max(2, yOut - yIn))}" fill="#8a9098" stroke="${C.line}" stroke-width="0.7"/>`);
    c.part.push(`<rect x="${r1(sx - 3.4)}" y="${r1(yOut - 1)}" width="6.8" height="3.6" rx="0.4" fill="${C.cage}" stroke="${C.line}" stroke-width="0.8"/>`);
    c.part.push(`<line x1="${r1(sx - 2.2)}" y1="${r1(yOut + 0.8)}" x2="${r1(sx + 2.2)}" y2="${r1(yOut + 0.8)}" stroke="${C.line}" stroke-width="0.6"/>`);
    if (showL) {
      title(c, rec.desig || "UC205");
      callouts(c, [
        { x: sx, y: L.cy - (L.rb + p) / 2, lines: "wide inner ring" },
        { x: oxR, y: L.cy - L.ro + 3, lines: "spherical OD" },
        { x: sx, y: yOut, lines: "set screw" },
        { x: oxL + 2, y: L.cy - p, lines: "seal" },
      ]);
    }
    if (showD) radialDims(c, L, `B ${mm(L.B)} mm`);
    return wrap(c, `${rec.desig || "Insert bearing"} cross-section`);
  }

  /* ---- Thrust ball: shaft washer (bore d), housing washer (larger bore), balls in raceway grooves (SKF p.467). ---- */
  function drawThrust(rec, showL, showD) {
    const c = ctx();
    const d = Number(rec.d), D = Number(rec.D), Ht = Number(rec.T || rec.B || 11);
    const bw0 = BOX.x1 - BOX.x0, bh0 = BOX.y1 - BOX.y0;
    const k = Math.min(bw0 / D, (bh0 * 0.6) / Ht);
    const dw = D * k, hh = Ht * k, iw = d * k;
    const cx = (BOX.x0 + BOX.x1) / 2;
    const yT = (BOX.y0 + BOX.y1) / 2 - hh / 2 - 14, yB = yT + hh;
    const sec = (dw - iw) / 2;
    const ballR = Math.min(hh * 0.3, sec * 0.3);
    const yBall = (yT + yB) / 2;
    const xHb = iw / 2 + Math.max(1.5, sec * 0.06);      // housing washer bore radius (larger than d)
    const xSo = dw / 2 - Math.max(1.5, sec * 0.06);      // shaft washer OD (smaller than D)
    const pitch = (iw / 2 + dw / 2) / 2;
    const R = ballR * 1.06;
    const ch = 1.3;
    for (const s of [1, -1]) {
      const X = (u) => cx + s * u;              // u = radius from the axis
      const sw = s > 0 ? 1 : 0;
      const gx1 = X(pitch - Math.sqrt(R * R - (ballR * 0.35) ** 2)), gx2 = X(pitch + Math.sqrt(R * R - (ballR * 0.35) ** 2));
      const yGs = yBall - ballR * 0.35, yGh = yBall + ballR * 0.35;
      // Shaft washer (top): bore d, raceway groove on its lower face
      c.part.push(`<path d="M${r1(X(iw / 2))} ${r1(yT + ch)} L${r1(X(iw / 2 + ch))} ${r1(yT)} L${r1(X(xSo - ch))} ${r1(yT)} L${r1(X(xSo))} ${r1(yT + ch)} L${r1(X(xSo))} ${r1(yGs)} L${r1(gx2)} ${r1(yGs)} A${r1(R)} ${r1(R)} 0 0 ${sw} ${r1(gx1)} ${r1(yGs)} L${r1(X(iw / 2))} ${r1(yGs)} Z" fill="url(#${c.ids.hi})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
      // Housing washer (bottom): larger bore, outside diameter D
      c.part.push(`<path d="M${r1(X(xHb))} ${r1(yB - ch)} L${r1(X(xHb + ch))} ${r1(yB)} L${r1(X(dw / 2 - ch))} ${r1(yB)} L${r1(X(dw / 2))} ${r1(yB - ch)} L${r1(X(dw / 2))} ${r1(yGh)} L${r1(gx2)} ${r1(yGh)} A${r1(R)} ${r1(R)} 0 0 ${1 - sw} ${r1(gx1)} ${r1(yGh)} L${r1(X(xHb))} ${r1(yGh)} Z" fill="url(#${c.ids.ho})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
      c.part.push(`<circle cx="${r1(X(pitch))}" cy="${r1(yBall)}" r="${r1(ballR)}" fill="${C.ball}" stroke="${C.line}" stroke-width="1.1"/>`);
    }
    axisV(c, cx, yT - 8, yB + 8);
    if (showL) {
      title(c, rec.desig || "51105");
      callouts(c, [
        { x: cx + (iw / 2 + xSo) / 2, y: (yT + yGsOf(yBall, ballR)) / 2, lines: "shaft washer" },
        { x: cx + pitch, y: yBall, lines: "ball" },
        { x: cx + (xHb + dw / 2) / 2 + 4, y: (yB + yBall + ballR * 0.35) / 2 + 2, lines: ["housing", "washer"] },
      ]);
    }
    if (showD) {
      dimV(c, yT, yB, cx - dw / 2 - 16, cx - dw / 2, `H ${mm(Ht)} mm`);
      dimH(c, cx - iw / 2, cx + iw / 2, yB + 18, yB, `d ${mm(d)} mm`);
      dimH(c, cx - dw / 2, cx + dw / 2, yB + 50, yB, `D ${mm(D)} mm`);
    }
    return wrap(c, `${rec.desig || "Thrust ball"} cross-section`);
  }
  function yGsOf(yBall, ballR) { return yBall - ballR * 0.35; }

  /* ---- Drawn-cup needle (HK): thin shell, needles, open-end lips. ---- */
  function drawNeedle(rec, showL, showD) {
    const c = ctx(), L = layout(rec, rec.B); axisH(c, L.cy, L.xL - 10, L.xR + 10);
    const cupT = Math.max(1.5, L.sec * 0.22);
    const nW = L.bw * 0.74, nH = Math.max(1.6, L.sec - Math.max(1.5, L.sec * 0.22) - 0.6);
    const lip = Math.max(1.6, L.bw * 0.08);
    const p = L.p;
    for (const s of [1, -1]) {
      const Y = (rad) => L.cy - s * rad;
      const d = `M${r1(L.xL)} ${r1(Y(L.rb + nH * 0.1))} L${r1(L.xL)} ${r1(Y(L.ro - 0.7))} L${r1(L.xL + 0.8)} ${r1(Y(L.ro))} L${r1(L.xR - 0.8)} ${r1(Y(L.ro))} L${r1(L.xR)} ${r1(Y(L.ro - 0.7))} L${r1(L.xR)} ${r1(Y(L.rb + nH * 0.1))} L${r1(L.xR - lip)} ${r1(Y(L.rb + nH * 0.1))} L${r1(L.xR - lip)} ${r1(Y(L.ro - cupT))} L${r1(L.xL + lip)} ${r1(Y(L.ro - cupT))} L${r1(L.xL + lip)} ${r1(Y(L.rb + nH * 0.1))} Z`;
      c.part.push(`<path d="${d}" fill="url(#${c.ids.ho})" stroke="${C.line}" stroke-width="1.1" stroke-linejoin="round"/>`);
    }
    for (const s of [1, -1]) {
      const yc = L.cy - s * (L.rb + nH / 2);
      c.part.push(`<rect x="${r1(L.cx - nW / 2)}" y="${r1(yc - nH / 2)}" width="${r1(nW)}" height="${r1(nH)}" rx="${r1(Math.min(2, nH / 2))}" fill="${C.roller}" stroke="${C.line}" stroke-width="1"/>`);
    }
    if (showL) {
      title(c, rec.desig || "HK 2016");
      callouts(c, [
        { x: L.xR - 2, y: L.cy - L.ro + 3, lines: "drawn cup" },
        { x: L.cx, y: L.cy - L.rb - nH / 2, lines: "needle roller" },
        { x: L.xL + lip / 2, y: L.cy - L.rb - nH * 0.15, lines: ["open end", "(runs on shaft)"] },
      ]);
    }
    if (showD) radialDims(c, L, `C ${mm(L.B)} mm`, "Fw");
    return wrap(c, `${rec.desig || "Drawn-cup needle"} cross-section`);
  }

  /* ---- Housings. All labels sit outside the part, with leaders or dimension arrows. ---- */
  function hole(c, x, y, r) {
    c.part.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${C.bg}" stroke="${C.line}" stroke-width="1.1"/>`);
  }
  function face(c, cx, cy, dPx, odPx) {
    c.part.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(odPx / 2)}" fill="${C.outer}" stroke="${C.line}" stroke-width="1.15"/>`);
    c.part.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(dPx / 2)}" fill="${C.bg}" stroke="${C.line}" stroke-width="1.05"/>`);
    c.anno.push(ln(cx - 6, cy, cx + 6, cy, C.dim, 0.8) + ln(cx, cy - 6, cx, cy + 6, C.dim, 0.8));
  }
  function houseBox(spanW, spanH) {
    const padL = 90, padR = 146, padT = 40, padB = 74;
    const k = Math.min((VW - padL - padR) / Math.max(spanW, 1), (VH - padT - padB) / Math.max(spanH, 1));
    const w = spanW * k, h = spanH * k;
    const x = padL + (VW - padL - padR - w) / 2;
    const y = padT + (VH - padT - padB - h) / 2;
    return { k, x, y, w, h, cx: x + w / 2 };
  }

  function drawUCP(rec, showL, showD) {
    const c = ctx();
    const Llen = Number(rec.L || 140), J = Number(rec.J || 105), Ht = Number(rec.H || 36.5);
    const H2 = Number(rec.H2 || Math.round(Ht * 1.92 * 10) / 10);
    const bore = Number(rec.d || 25), N = Number(rec.N || 13), bolt = rec.bolt || "M10";
    const lay = houseBox(Llen, H2);
    const yBase = lay.y + lay.h, yShaft = yBase - Ht * lay.k, yTop = yBase - H2 * lay.k;
    const baseH = Math.max(lay.h * 0.22, 9), holeR = Math.max(3, (N / 2) * lay.k);
    const xJ1 = lay.cx - (J / 2) * lay.k, xJ2 = lay.cx + (J / 2) * lay.k;
    const bodyW = Math.min(lay.w * 0.55, H2 * lay.k * 1.15);
    const xBl = lay.cx - bodyW / 2, xBr = lay.cx + bodyW / 2;
    c.part.push(`<rect x="${r1(lay.x)}" y="${r1(yBase - baseH)}" width="${r1(lay.w)}" height="${r1(baseH)}" rx="3" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    c.part.push(`<path d="M${r1(xBl)} ${r1(yBase - baseH + 1)} L${r1(xBl)} ${r1(yShaft)} Q${r1(xBl)} ${r1(yTop)} ${r1(lay.cx)} ${r1(yTop)} Q${r1(xBr)} ${r1(yTop)} ${r1(xBr)} ${r1(yShaft)} L${r1(xBr)} ${r1(yBase - baseH + 1)} Z" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    hole(c, xJ1, yBase - baseH / 2, holeR);
    hole(c, xJ2, yBase - baseH / 2, holeR);
    c.part.push(`<circle cx="${r1(lay.cx)}" cy="${r1(yTop)}" r="2.1" fill="${C.shield}" stroke="${C.line}" stroke-width="0.7"/>`);
    face(c, lay.cx, yShaft, bore * lay.k, Math.min(bodyW * 0.62, (yShaft - yTop) * 1.35));
    if (showL) {
      title(c, `${rec.desig || "UCP"}  pillow block`);
      callouts(c, [
        { x: xJ2 + holeR, y: yBase - baseH / 2, lines: `2 × ${bolt}` },
        { x: lay.cx + 2, y: yTop, lines: "grease nipple" },
      ]);
    }
    if (showD) {
      dimV(c, yShaft, yBase, lay.x - 20, lay.x, `H ${mm(Ht)} mm`);
      dimH(c, xJ1, xJ2, yBase + 16, yBase, `J ${mm(J)} mm`);
      dimH(c, lay.x, lay.x + lay.w, yBase + 48, yBase, `L ${mm(Llen)} mm`);
    }
    return wrap(c, `${rec.desig || "UCP"} pillow block`);
  }

  function drawUCF(rec, showL, showD) {
    const c = ctx();
    const Llen = Number(rec.L || 95), J = Number(rec.J || 70);
    const bore = Number(rec.d || 25), N = Number(rec.N || 12), bolt = rec.bolt || "M10";
    const lay = houseBox(Llen, Llen);
    const cy = lay.y + lay.h / 2, off = (J / 2) * lay.k, holeR = Math.max(3, (N / 2) * lay.k);
    c.part.push(`<rect x="${r1(lay.x)}" y="${r1(lay.y)}" width="${r1(lay.w)}" height="${r1(lay.h)}" rx="${r1(Math.max(4, lay.w * 0.04))}" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    c.part.push(`<circle cx="${r1(lay.cx)}" cy="${r1(cy)}" r="${r1(lay.w * 0.28)}" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.05"/>`);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => hole(c, lay.cx + sx * off, cy + sy * off, holeR));
    face(c, lay.cx, cy, bore * lay.k, lay.w * 0.36);
    if (showL) {
      title(c, `${rec.desig || "UCF"}  square flange`);
      callouts(c, [{ x: lay.cx + off + holeR, y: cy - off, lines: `4 × ${bolt}` }]);
    }
    if (showD) {
      dimH(c, lay.x, lay.x + lay.w, lay.y + lay.h + 16, lay.y + lay.h, `L ${mm(Llen)} mm`);
      dimH(c, lay.cx - off, lay.cx + off, lay.y + lay.h + 48, cy + off, `J ${mm(J)} mm`);
    }
    return wrap(c, `${rec.desig || "UCF"} four-bolt square flange`);
  }

  function drawUCFL(rec, showL, showD) {
    const c = ctx();
    const overall = Number(rec.H || 130), width = Number(rec.L || 68), J = Number(rec.J || 99);
    const bore = Number(rec.d || 25), N = Number(rec.N || 16), bolt = rec.bolt || "M14";
    const lay = houseBox(overall, width);
    const cy = lay.y + lay.h / 2, holeR = Math.max(3, (N / 2) * lay.k);
    const xJ1 = lay.cx - (J / 2) * lay.k, xJ2 = lay.cx + (J / 2) * lay.k;
    const r = lay.h * 0.45;
    c.part.push(`<path d="M${r1(lay.x + r)} ${r1(lay.y)} L${r1(lay.x + lay.w - r)} ${r1(lay.y)} Q${r1(lay.x + lay.w)} ${r1(lay.y)} ${r1(lay.x + lay.w)} ${r1(cy)} Q${r1(lay.x + lay.w)} ${r1(lay.y + lay.h)} ${r1(lay.x + lay.w - r)} ${r1(lay.y + lay.h)} L${r1(lay.x + r)} ${r1(lay.y + lay.h)} Q${r1(lay.x)} ${r1(lay.y + lay.h)} ${r1(lay.x)} ${r1(cy)} Q${r1(lay.x)} ${r1(lay.y)} ${r1(lay.x + r)} ${r1(lay.y)} Z" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    hole(c, xJ1, cy, holeR); hole(c, xJ2, cy, holeR);
    face(c, lay.cx, cy, bore * lay.k, Math.min(lay.h * 0.7, lay.w * 0.28));
    if (showL) {
      title(c, `${rec.desig || "UCFL"}  2-bolt flange`);
      callouts(c, [{ x: xJ2 + holeR, y: cy, lines: `2 × ${bolt}` }]);
    }
    if (showD) {
      dimH(c, lay.x, lay.x + lay.w, lay.y + lay.h + 16, lay.y + lay.h, `H ${mm(overall)} mm`);
      dimH(c, xJ1, xJ2, lay.y + lay.h + 48, cy, `J ${mm(J)} mm`);
      dimV(c, lay.y, lay.y + lay.h, lay.x - 20, lay.x, `L ${mm(width)} mm`);
    }
    return wrap(c, `${rec.desig || "UCFL"} two-bolt oval flange`);
  }

  function drawSN(rec, showL, showD) {
    const c = ctx();
    const Llen = Number(rec.L || 185), J = Number(rec.J || 150), Ht = Number(rec.H || 50);
    const H2 = Number(rec.H2 || 95);
    const bore = Number(rec.d || 25), N = Number(rec.N || 15), bolt = rec.bolt || "M12";
    const lay = houseBox(Llen, H2);
    const yBase = lay.y + lay.h, yShaft = yBase - Ht * lay.k, yTop = yBase - H2 * lay.k;
    const baseH = Math.max(lay.h * 0.2, 8), holeR = Math.max(3, (N / 2) * lay.k);
    const xJ1 = lay.cx - (J / 2) * lay.k, xJ2 = lay.cx + (J / 2) * lay.k;
    const bodyW = Math.min(lay.w * 0.62, H2 * lay.k * 1.3);
    const xBl = lay.cx - bodyW / 2, xBr = lay.cx + bodyW / 2;
    c.part.push(`<rect x="${r1(lay.x)}" y="${r1(yBase - baseH)}" width="${r1(lay.w)}" height="${r1(baseH)}" rx="3" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    c.part.push(`<path d="M${r1(xBl)} ${r1(yBase - baseH + 1)} L${r1(xBl)} ${r1(yShaft)} L${r1(xBr)} ${r1(yShaft)} L${r1(xBr)} ${r1(yBase - baseH + 1)} Z" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    c.part.push(`<path d="M${r1(xBl)} ${r1(yShaft)} L${r1(xBl)} ${r1(yTop + 6)} Q${r1(xBl)} ${r1(yTop)} ${r1(lay.cx)} ${r1(yTop)} Q${r1(xBr)} ${r1(yTop)} ${r1(xBr)} ${r1(yTop + 6)} L${r1(xBr)} ${r1(yShaft)} Z" fill="${C.hsg}" stroke="${C.hsgLine}" stroke-width="1.25"/>`);
    c.anno.push(`<line x1="${r1(xBl)}" y1="${r1(yShaft)}" x2="${r1(xBr)}" y2="${r1(yShaft)}" stroke="${C.line}" stroke-width="0.8" stroke-dasharray="4 2"/>`);
    hole(c, xBl + 7, yShaft, Math.max(2.2, holeR * 0.65));
    hole(c, xBr - 7, yShaft, Math.max(2.2, holeR * 0.65));
    hole(c, xJ1, yBase - baseH / 2, holeR);
    hole(c, xJ2, yBase - baseH / 2, holeR);
    face(c, lay.cx, yShaft, bore * lay.k, Math.min(bodyW * 0.5, (yShaft - yTop) * 1.15));
    if (showL) {
      title(c, `${rec.desig || "SN"}  plummer block`);
      callouts(c, [
        { x: xJ2 + holeR, y: yBase - baseH / 2, lines: `2 × ${bolt}` },
        { x: xBr - 7, y: yShaft, lines: "split cap" },
      ]);
    }
    if (showD) {
      dimV(c, yShaft, yBase, lay.x - 20, lay.x, `H ${mm(Ht)} mm`);
      dimH(c, xJ1, xJ2, yBase + 16, yBase, `J ${mm(J)} mm`);
      dimH(c, lay.x, lay.x + lay.w, yBase + 48, yBase, `L ${mm(Llen)} mm`);
    }
    return wrap(c, `${rec.desig || "SN"} split plummer block`);
  }

  function drawHousing(rec, showL, showD) {
    const k = String(rec.kind || rec.series || "UCP").toUpperCase();
    if (k === "UCF") return drawUCF(rec, showL, showD);
    if (k === "UCFL") return drawUCFL(rec, showL, showD);
    if (k === "SN" || k === "SNL" || k === "SNH") return drawSN(rec, showL, showD);
    return drawUCP(rec, showL, showD);
  }

  /* ---------- public API ---------- */
  // Example sizes used when a type is drawn without a selected bearing.
  // 51105 (25 × 42 × 11) and HK 2016 (Fw 20 × 26 × 16) are SKF catalogue sizes.
  const TYPICAL = {
    dgb: { desig: "6205", d: 25, D: 52, B: 15 },
    inch: { desig: "RMS 8", d: 25.4, D: 63.5, B: 19.05 },
    acbb: { desig: "7205 BEP", d: 25, D: 52, B: 15 },
    sabb: { desig: "2205 ETN9", d: 25, D: 52, B: 18 },
    srb: { desig: "22205 E", d: 25, D: 52, B: 18 },
    crb: { desig: "NU 205 ECP", d: 25, D: 52, B: 15 },
    trb: { desig: "30205", d: 25, D: 52, B: 16.25, T: 16.25 },
    insert: { desig: "UC205", d: 25, D: 52, B: 34.1, Cwid: 15 },
    thrust: { desig: "51105", d: 25, D: 42, B: 11 },
    needle: { desig: "HK 2016", d: 20, D: 26, B: 16 },
    housing: { desig: "UCP205", kind: "UCP", d: 25, H: 36.5, H2: 70, L: 140, J: 105, N: 13, bolt: "M10" },
  };
  function render(type, rec, showL, showD) {
    const t = type || (rec && rec.type) || "dgb";
    const base = TYPICAL[t] || TYPICAL.dgb;
    const r = Object.assign({}, base, rec || {});
    if (t !== "housing" && (r.d == null || r.D == null || (r.B == null && r.T == null))) Object.assign(r, base);
    if (r.B == null && r.T != null) r.B = r.T;
    switch (t) {
      case "dgb": case "inch": return drawDGB(r, showL, showD);
      case "acbb": return drawACBB(r, showL, showD);
      case "sabb": return drawSABB(r, showL, showD);
      case "srb": return drawSRB(r, showL, showD);
      case "crb": return drawCRB(r, showL, showD);
      case "trb": return drawTRB(r, showL, showD);
      case "insert": return drawInsert(r, showL, showD);
      case "thrust": return drawThrust(r, showL, showD);
      case "needle": return drawNeedle(r, showL, showD);
      case "housing": return drawHousing(r, showL, showD);
      default: return drawDGB(r, showL, showD);
    }
  }
  /** Labelled section of a type (typical size unless a record is given). */
  function typeDrawing(type, rec) { return render(type, rec, true, false); }
  /** Labelled and dimensioned section of the selected bearing, to its own d, D and B. */
  function envelope(rec) { return rec ? render(rec.type, rec, true, true) : ""; }
  function housedUnit(kind) { return render("housing", Object.assign({}, TYPICAL.housing, kind ? { kind, desig: kind } : {}), true, false); }
  function icon(type, size) {
    const s = size || 48;
    return `<span class="br-ico" style="width:${s}px;height:${s}px;display:inline-block">${render(type, null, false, false)}</span>`;
  }
  /** Every diagram the app can show, for the overlap test and the review sheet. */
  function fixtures() {
    return [
      ["dgb-open", { type: "dgb", desig: "6205", d: 25, D: 52, B: 15 }],
      ["dgb-2z", { type: "dgb", desig: "6205-2Z", d: 25, D: 52, B: 15 }],
      ["dgb-2rs", { type: "dgb", desig: "6205-2RSH", d: 25, D: 52, B: 15 }],
      ["dgb-6000", { type: "dgb", desig: "6000", d: 10, D: 26, B: 8 }],
      ["dgb-6408", { type: "dgb", desig: "6408", d: 40, D: 110, B: 27 }],
      ["inch-rls8", { type: "inch", desig: "RLS 8", d: 25.4, D: 57.15, B: 15.875 }],
      ["acbb-7205", { type: "acbb", desig: "7205 BEP", d: 25, D: 52, B: 15 }],
      ["sabb-2205", { type: "sabb", desig: "2205 ETN9", d: 25, D: 52, B: 18 }],
      ["srb-22205", { type: "srb", desig: "22205 E", d: 25, D: 52, B: 18 }],
      ["crb-nu", { type: "crb", desig: "NU 205 ECP", d: 25, D: 52, B: 15 }],
      ["crb-n", { type: "crb", desig: "N 205 ECP", d: 25, D: 52, B: 15 }],
      ["crb-nj", { type: "crb", desig: "NJ 205 ECP", d: 25, D: 52, B: 15 }],
      ["crb-nup", { type: "crb", desig: "NUP 205 ECP", d: 25, D: 52, B: 15 }],
      ["trb-30205", { type: "trb", desig: "30205", d: 25, D: 52, B: 16.25, T: 16.25 }],
      ["thrust-51105", { type: "thrust", desig: "51105", d: 25, D: 42, B: 11 }],
      ["needle-hk2016", { type: "needle", desig: "HK 2016", d: 20, D: 26, B: 16 }],
      ["insert-uc205", { type: "insert", desig: "UC205", d: 25, D: 52, B: 34.1, Cwid: 15 }],
      ["ucp205", { type: "housing", kind: "UCP", desig: "UCP205", d: 25, H: 36.5, H2: 70, L: 140, J: 105, N: 13, bolt: "M10" }],
      ["ucf205", { type: "housing", kind: "UCF", desig: "UCF205", d: 25, L: 95, J: 70, N: 12, bolt: "M10" }],
      ["ucfl205", { type: "housing", kind: "UCFL", desig: "UCFL205", d: 25, H: 130, L: 68, J: 99, N: 16, bolt: "M14" }],
      ["sn205", { type: "housing", kind: "SN", desig: "SN 205", d: 25, H: 50, H2: 95, L: 185, J: 150, N: 15, bolt: "M12" }],
    ];
  }
  return { typeDrawing, envelope, icon, housedUnit, fixtures, VW, VH, FONT };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { BearingDrawing };
}
