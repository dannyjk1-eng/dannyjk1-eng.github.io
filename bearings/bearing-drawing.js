/* bearing-drawing.js
 * SVG drawings of each bearing type, and a dimensioned envelope for a size.
 * Global: BearingDrawing
 */
const BearingDrawing = (() => {
  const W = 320, H = 200;

  function svgWrap(inner, w, h, alt) {
    const W0 = w || W, H0 = h || H;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${esc(alt || "Bearing drawing")}">${inner}</svg>`;
  }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  // Colours (rings, rolling elements, cage, steel, hidden)
  const C = {
    steel: "#8a96a3",
    ring: "#5c6b7a",
    ringHi: "#c5ced6",
    ball: "#d8dee5",
    ballLine: "#4a5560",
    roller: "#bfc8d1",
    cage: "#c98a00",
    ink: "#1d2733",
    muted: "#5d6b7a",
    brand: "#0b5cad",
    dim: "#0b5cad",
    bg: "#f7f9fb",
    housing: "#6b7280",
    seal: "#2c3a4a",
  };

  function typeDrawing(type, opts) {
    opts = opts || {};
    switch (type) {
      case "dgb": return deepGroove(opts);
      case "acbb": return angularContact(opts);
      case "sabb": return selfAligning(opts);
      case "srb": return sphericalRoller(opts);
      case "crb": return cylindricalRoller(opts);
      case "trb": return taperedRoller(opts);
      case "insert": return insertBearing(opts);
      case "housing": return housedUnit(opts.kind || "UCP");
      case "inch": return deepGroove(opts);
      default: return deepGroove(opts);
    }
  }

  /* ---- cross-sections, half-view about the axis (horizontal centreline) ---- */

  function deepGroove() {
    // Half-section of a single-row deep groove, axis at y=100, left = bore
    const inner = `
      ${axis()}
      ${rings(70, 150, 36, 164, 8)}
      ${groove(86, 100, 18, 10)}
      ${groove(134, 100, 18, 10)}
      ${ball(110, 100, 14)}
      ${label("inner ring", 55, 44)}
      ${label("outer ring", 230, 44)}
      ${label("ball", 118, 72)}
    `;
    return svgWrap(bg() + inner, W, H, "Deep groove ball bearing, cross-section");
  }

  function angularContact() {
    const inner = `
      ${axis()}
      ${rings(70, 150, 36, 164, 8)}
      <!-- 40° race contact, high shoulders one way -->
      <path d="M86 78 L86 122 L100 122 L108 108 L100 78 Z" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      <path d="M134 70 L150 70 L150 130 L134 130 L126 112 L134 98 Z" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      ${ball(110, 100, 14)}
      <line x1="110" y1="100" x2="128" y2="78" stroke="${C.brand}" stroke-width="1.2" stroke-dasharray="3 2"/>
      ${label("40° contact", 132, 70)}
      ${label("one-way axial load", 175, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Angular contact ball bearing, cross-section");
  }

  function selfAligning() {
    const inner = `
      ${axis()}
      ${rings(66, 154, 36, 164, 10)}
      <!-- spherical outer race -->
      <path d="M128 64 A 40 40 0 0 1 128 136 L142 136 L142 64 Z" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      ${ball(108, 82, 11)}
      ${ball(108, 118, 11)}
      ${label("spherical outer race", 175, 50)}
      ${label("two rows", 70, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Self-aligning ball bearing, cross-section");
  }

  function sphericalRoller() {
    const inner = `
      ${axis()}
      ${rings(62, 158, 34, 166, 12)}
      <path d="M124 62 A 44 44 0 0 1 124 138 L148 138 L148 62 Z" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      ${barrel(102, 80, 22, 16)}
      ${barrel(102, 120, 22, 16)}
      <line x1="96" y1="100" x2="118" y2="100" stroke="${C.cage}" stroke-width="2"/>
      ${label("barrel rollers", 175, 50)}
      ${label("guide ring", 70, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Spherical roller bearing, cross-section");
  }

  function cylindricalRoller() {
    const inner = `
      ${axis()}
      <!-- NU: flanges on the outer ring only -->
      ${rings(68, 152, 36, 164, 8)}
      <rect x="128" y="62" width="16" height="76" rx="1" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      <rect x="128" y="62" width="16" height="10" fill="${C.ring}"/>
      <rect x="128" y="128" width="16" height="10" fill="${C.ring}"/>
      ${roller(104, 100, 22, 28)}
      ${label("NU: flanges on outer ring", 165, 48)}
      ${label("inner ring can float", 175, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Cylindrical roller bearing (NU), cross-section");
  }

  function taperedRoller() {
    const inner = `
      ${axis()}
      <!-- cone (inner) and cup (outer) -->
      <path d="M70 70 L70 130 L102 124 L102 76 Z" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      <path d="M128 58 L160 52 L160 148 L128 142 Z" fill="${C.steel}" stroke="${C.ring}" stroke-width="1.2"/>
      <path d="M106 74 L126 66 L126 134 L106 126 Z" fill="${C.roller}" stroke="${C.ballLine}" stroke-width="1"/>
      <line x1="116" y1="100" x2="150" y2="64" stroke="${C.brand}" stroke-width="1.2" stroke-dasharray="3 2"/>
      ${label("cone (inner)", 40, 48)}
      ${label("cup (outer)", 220, 48)}
      ${label("width T", 175, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Tapered roller bearing, cross-section");
  }

  function insertBearing() {
    const inner = `
      ${axis()}
      ${rings(78, 148, 28, 172, 10)}
      ${groove(92, 100, 16, 9)}
      ${groove(132, 100, 16, 9)}
      ${ball(112, 100, 12)}
      <!-- extended inner ring + grub screw -->
      <rect x="44" y="78" width="34" height="44" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      <rect x="52" y="70" width="10" height="12" rx="1" fill="${C.cage}" stroke="${C.ink}" stroke-width="0.8"/>
      ${label("grub screw", 40, 58)}
      ${label("spherical OD", 200, 48)}
      ${label("wide inner ring", 40, 168)}
    `;
    return svgWrap(bg() + inner, W, H, "Insert bearing (UC / YAR), cross-section");
  }

  function housedUnit(kind) {
    if (kind === "UCF") {
      const inner = `
        <rect x="50" y="40" width="220" height="140" rx="8" fill="#d5dae0" stroke="${C.housing}" stroke-width="1.5"/>
        ${boltHole(70, 60)} ${boltHole(250, 60)} ${boltHole(70, 160)} ${boltHole(250, 160)}
        <circle cx="160" cy="110" r="38" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="2"/>
        <circle cx="160" cy="110" r="16" fill="${C.bg}" stroke="${C.ink}" stroke-width="1"/>
        ${label("UCF  four-bolt square flange", 70, 28)}
      `;
      return svgWrap(bg() + inner, W, H, "UCF four-bolt square flange unit");
    }
    if (kind === "UCFL") {
      const inner = `
        <ellipse cx="160" cy="110" rx="130" ry="70" fill="#d5dae0" stroke="${C.housing}" stroke-width="1.5"/>
        ${boltHole(54, 110)} ${boltHole(266, 110)}
        <circle cx="160" cy="110" r="36" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="2"/>
        <circle cx="160" cy="110" r="15" fill="${C.bg}" stroke="${C.ink}" stroke-width="1"/>
        ${label("UCFL  two-bolt oval flange", 70, 28)}
      `;
      return svgWrap(bg() + inner, W, H, "UCFL two-bolt oval flange unit");
    }
    // UCP pillow block
    const inner = `
      <rect x="40" y="130" width="240" height="36" rx="4" fill="#c5cbd3" stroke="${C.housing}" stroke-width="1.5"/>
      ${boltHole(72, 148)} ${boltHole(248, 148)}
      <path d="M90 130 L90 80 Q90 48 160 48 Q230 48 230 80 L230 130 Z" fill="#d5dae0" stroke="${C.housing}" stroke-width="1.5"/>
      <circle cx="160" cy="100" r="34" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="2"/>
      <circle cx="160" cy="100" r="15" fill="${C.bg}" stroke="${C.ink}" stroke-width="1"/>
      <line x1="160" y1="48" x2="160" y2="130" stroke="${C.brand}" stroke-width="1" stroke-dasharray="3 2"/>
      ${label("H  (centre height)", 175, 86)}
      ${label("UCP  pillow block", 70, 28)}
      ${label("J  (bolt centres)", 120, 188)}
    `;
    return svgWrap(bg() + inner, W, H, "UCP pillow block unit");
  }

  function boltHole(x, y) {
    return `<circle cx="${x}" cy="${y}" r="6" fill="${C.bg}" stroke="${C.ink}" stroke-width="1.2"/>`;
  }

  function bg() {
    return `<rect width="100%" height="100%" fill="${C.bg}"/>`;
  }
  function axis() {
    return `<line x1="20" y1="100" x2="300" y2="100" stroke="${C.muted}" stroke-width="0.8" stroke-dasharray="4 3"/>
            <text x="24" y="96" font-size="9" fill="${C.muted}" font-family="system-ui,sans-serif">axis</text>`;
  }
  function rings(ix, ox, y, y2, t) {
    // simple inner / outer rectangles
    return `
      <rect x="${ix - 12}" y="${y}" width="${24}" height="${y2 - y}" fill="${C.ringHi}" stroke="${C.ring}" stroke-width="1.2"/>
      <rect x="${ox - 12}" y="${y}" width="${24}" height="${y2 - y}" fill="${C.steel}" stroke="${C.ring}" stroke-width="1.2"/>
    `;
  }
  function groove(x, y, h, d) {
    return `<path d="M${x} ${y - h} Q${x + d} ${y} ${x} ${y + h}" fill="none" stroke="${C.ring}" stroke-width="2"/>`;
  }
  function ball(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ball}" stroke="${C.ballLine}" stroke-width="1.2"/>
            <circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#fff" opacity="0.7"/>`;
  }
  function roller(x, y, w, h) {
    return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="${C.roller}" stroke="${C.ballLine}" stroke-width="1"/>`;
  }
  function barrel(x, y, w, h) {
    return `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="${C.roller}" stroke="${C.ballLine}" stroke-width="1"/>`;
  }
  function label(text, x, y) {
    return `<text x="${x}" y="${y}" font-size="11" fill="${C.ink}" font-family="system-ui,sans-serif">${esc(text)}</text>`;
  }

  /** Dimensioned envelope of a particular size (d, D, B). */
  function envelope(rec) {
    if (!rec) return "";
    if (rec.type === "housing") return housedEnvelope(rec);
    const d = rec.d, D = rec.D, B = rec.B ?? rec.T;
    if (d == null) {
      return housedEnvelope(rec);
    }
    if (D == null || B == null) return typeDrawing(rec.type, rec);
    const padL = 56, padR = 36, padT = 36, padB = 48;
    const maxW = 228, maxH = 116;
    const scale = Math.min(maxW / D, maxH / Math.max(B, D * 0.4));
    const ow = D * scale, oh = B * scale, iw = d * scale;
    const x = padL + (maxW - ow) / 2;
    const y = padT + (maxH - oh) / 2;
    const cx = x + ow / 2;
    const inner = `
      ${bg()}
      <text x="16" y="22" font-size="13" font-weight="700" fill="${C.ink}" font-family="system-ui,sans-serif">${esc(rec.desig)}</text>
      <!-- outer ring envelope -->
      <rect x="${x}" y="${y}" width="${ow}" height="${oh}" fill="${C.steel}" stroke="${C.ring}" stroke-width="1.4"/>
      <!-- bore -->
      <rect x="${cx - iw / 2}" y="${y}" width="${iw}" height="${oh}" fill="${C.bg}" stroke="${C.ink}" stroke-width="1"/>
      <!-- d -->
      <line x1="${cx - iw / 2}" y1="${y + oh + 10}" x2="${cx + iw / 2}" y2="${y + oh + 10}" stroke="${C.dim}" stroke-width="1"/>
      <text x="${cx}" y="${y + oh + 24}" text-anchor="middle" font-size="11" fill="${C.dim}" font-family="system-ui,sans-serif">d ${fmt(d)}</text>
      <!-- D -->
      <line x1="${x}" y1="${y + oh + 28}" x2="${x + ow}" y2="${y + oh + 28}" stroke="${C.dim}" stroke-width="1"/>
      <text x="${cx}" y="${y + oh + 42}" text-anchor="middle" font-size="11" fill="${C.dim}" font-family="system-ui,sans-serif">D ${fmt(D)}</text>
      <!-- B / T -->
      <line x1="${x + ow + 8}" y1="${y}" x2="${x + ow + 8}" y2="${y + oh}" stroke="${C.dim}" stroke-width="1"/>
      <text x="${x + ow + 14}" y="${y + oh / 2}" font-size="11" fill="${C.dim}" font-family="system-ui,sans-serif">${rec.T && rec.type === "trb" ? "T" : "B"} ${fmt(B)}</text>
    `;
    return svgWrap(inner, W, H, `${rec.desig} envelope d ${d} D ${D} B ${B} mm`);
  }

  function housedEnvelope(rec) {
    const kind = rec.kind || rec.series || "UCP";
    const base = housedUnit(kind);
    const bits = [];
    if (rec.H) bits.push(`H ${fmt(rec.H)}`);
    if (rec.J) bits.push(`J ${fmt(rec.J)}`);
    if (rec.L) bits.push(`L ${fmt(rec.L)}`);
    if (rec.bolt) bits.push(rec.bolt);
    const caption = bits.join("   ");
    return base.replace("</svg>", `<text x="16" y="192" font-size="11" fill="${C.dim}" font-family="system-ui,sans-serif">${esc(rec.desig)}  ${esc(caption)}</text></svg>`);
  }

  function fmt(n) {
    if (n == null) return "—";
    return `${n} mm`;
  }

  /** Small type icon for chips / catalogue. */
  function icon(type, size) {
    const s = size || 48;
    return `<span class="br-ico" style="width:${s}px;height:${s}px;display:inline-block">${typeDrawing(type)}</span>`;
  }

  return { typeDrawing, envelope, icon, housedUnit };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { BearingDrawing };
}
