/* =====================================================================
 * spool-2d.js — Parametric 2D Multi-View Engineering Drawing (SVG)
 * ---------------------------------------------------------------------
 * Third-angle orthographic projection (BS 8888 style) generated live
 * from computeSpool() output:
 *   1. Front Elevation / Longitudinal Section (top-left)
 *   2. End / Side View with BCD bolt-hole pattern & boss angles (top-right)
 *   3. Plan View (Top) aligned beneath Front Elevation (bottom-left)
 *   4. Title Block & Legend (bottom-right)
 * Strict non-overlapping dimension text and leader lines.
 * ===================================================================== */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(n, dp) {
    if (n == null || Number.isNaN(n)) return '—';
    const d = dp == null ? 1 : dp;
    const v = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
    return Number.isInteger(v) ? String(v) : v.toFixed(d);
  }

  // Horizontal dimension line with extension lines, filled arrowheads, and clean white-backed label
  function dimH(x1, x2, yDim, yFrom1, yFrom2, label, opts) {
    const o = opts || {};
    const left = Math.min(x1, x2);
    const right = Math.max(x1, x2);
    const span = right - left;
    const mid = (left + right) / 2;
    const color = o.color || '#113a63';
    const dir1 = yDim >= yFrom1 ? 1 : -1;
    const dir2 = yDim >= yFrom2 ? 1 : -1;
    const ext1Start = yFrom1 + dir1 * 4;
    const ext1End = yDim + dir1 * 5;
    const ext2Start = yFrom2 + dir2 * 4;
    const ext2End = yDim + dir2 * 5;
    const textW = Math.max(36, label.length * 6.4 + 10);
    const textY = yDim - 4;
    const parts = [];

    parts.push('<g class="dim-h">');
    parts.push('<line x1="' + fmt(x1) + '" y1="' + fmt(ext1Start) + '" x2="' + fmt(x1) + '" y2="' + fmt(ext1End) + '" stroke="' + color + '" stroke-width="0.8"/>');
    parts.push('<line x1="' + fmt(x2) + '" y1="' + fmt(ext2Start) + '" x2="' + fmt(x2) + '" y2="' + fmt(ext2End) + '" stroke="' + color + '" stroke-width="0.8"/>');
    parts.push('<line x1="' + fmt(left) + '" y1="' + fmt(yDim) + '" x2="' + fmt(right) + '" y2="' + fmt(yDim) + '" stroke="' + color + '" stroke-width="1"/>');

    // Arrowheads
    const ah = 6;
    const aw = 2.4;
    if (span >= 18) {
      parts.push('<polygon points="' + fmt(left) + ',' + fmt(yDim) + ' ' + fmt(left + ah) + ',' + fmt(yDim - aw) + ' ' + fmt(left + ah) + ',' + fmt(yDim + aw) + '" fill="' + color + '"/>');
      parts.push('<polygon points="' + fmt(right) + ',' + fmt(yDim) + ' ' + fmt(right - ah) + ',' + fmt(yDim - aw) + ' ' + fmt(right - ah) + ',' + fmt(yDim + aw) + '" fill="' + color + '"/>');
    } else {
      parts.push('<circle cx="' + fmt(left) + '" cy="' + fmt(yDim) + '" r="2" fill="' + color + '"/>');
      parts.push('<circle cx="' + fmt(right) + '" cy="' + fmt(yDim) + '" r="2" fill="' + color + '"/>');
    }

    // Label background so lines never cut through text
    const lx = o.labelX != null ? o.labelX : mid;
    parts.push('<rect x="' + fmt(lx - textW / 2) + '" y="' + fmt(textY - 10) + '" width="' + fmt(textW) + '" height="13" rx="2" fill="#ffffff" fill-opacity="0.92"/>');
    parts.push('<text x="' + fmt(lx) + '" y="' + fmt(textY) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="' + color + '">' + esc(label) + '</text>');
    parts.push('</g>');
    return parts.join('');
  }

  // Vertical dimension line
  function dimV(xDim, y1, y2, xFrom1, xFrom2, label, opts) {
    const o = opts || {};
    const top = Math.min(y1, y2);
    const bot = Math.max(y1, y2);
    const mid = (top + bot) / 2;
    const color = o.color || '#113a63';
    const dir1 = xDim >= xFrom1 ? 1 : -1;
    const dir2 = xDim >= xFrom2 ? 1 : -1;
    const ah = 6;
    const aw = 2.4;
    const textW = Math.max(36, label.length * 6.4 + 8);
    const parts = [];

    parts.push('<g class="dim-v">');
    parts.push('<line x1="' + fmt(xFrom1 + dir1 * 4) + '" y1="' + fmt(y1) + '" x2="' + fmt(xDim + dir1 * 5) + '" y2="' + fmt(y1) + '" stroke="' + color + '" stroke-width="0.8"/>');
    parts.push('<line x1="' + fmt(xFrom2 + dir2 * 4) + '" y1="' + fmt(y2) + '" x2="' + fmt(xDim + dir2 * 5) + '" y2="' + fmt(y2) + '" stroke="' + color + '" stroke-width="0.8"/>');
    parts.push('<line x1="' + fmt(xDim) + '" y1="' + fmt(top) + '" x2="' + fmt(xDim) + '" y2="' + fmt(bot) + '" stroke="' + color + '" stroke-width="1"/>');
    parts.push('<polygon points="' + fmt(xDim) + ',' + fmt(top) + ' ' + fmt(xDim - aw) + ',' + fmt(top + ah) + ' ' + fmt(xDim + aw) + ',' + fmt(top + ah) + '" fill="' + color + '"/>');
    parts.push('<polygon points="' + fmt(xDim) + ',' + fmt(bot) + ' ' + fmt(xDim - aw) + ',' + fmt(bot - ah) + ' ' + fmt(xDim + aw) + ',' + fmt(bot - ah) + '" fill="' + color + '"/>');
    parts.push('<g transform="translate(' + fmt(xDim - 5) + ',' + fmt(mid) + ') rotate(-90)">');
    parts.push('<rect x="' + fmt(-textW / 2) + '" y="-10" width="' + fmt(textW) + '" height="13" rx="2" fill="#ffffff" fill-opacity="0.92"/>');
    parts.push('<text x="0" y="0" text-anchor="middle" font-size="10.5" font-weight="600" fill="' + color + '">' + esc(label) + '</text>');
    parts.push('</g></g>');
    return parts.join('');
  }

  // Approximate text width (px) for the system sans font
  function textW(str, size, bold) {
    return String(str).length * size * (bold ? 0.6 : 0.55);
  }

  // Word-wrap into lines that fit maxW; last line gets an ellipsis if maxLines exceeded
  function wrapText(str, maxW, size, bold, maxLines) {
    const words = String(str || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (let w of words) {
      // hard-break very long words
      while (textW(w, size, bold) > maxW && w.length > 1) {
        let cut = w.length - 1;
        while (cut > 1 && textW(w.slice(0, cut) + '-', size, bold) > maxW) cut--;
        if (cur) { lines.push(cur); cur = ''; }
        lines.push(w.slice(0, cut) + '-');
        w = w.slice(cut);
      }
      const trial = cur ? cur + ' ' + w : w;
      if (textW(trial, size, bold) <= maxW) cur = trial;
      else { if (cur) lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (maxLines && lines.length > maxLines) {
      const kept = lines.slice(0, maxLines);
      let last = kept[maxLines - 1];
      while (last.length > 1 && textW(last + '…', size, bold) > maxW) last = last.slice(0, -1);
      kept[maxLines - 1] = last.replace(/[\s-]+$/, '') + '…';
      return kept;
    }
    return lines;
  }

  function angleNote(dir) {
    return dir === 'CCW'
      ? 'Angles viewed facing FRONT (raised face) of End A flange · 0° = Top · Anticlockwise (90° left, 180° bottom, 270° right).'
      : 'Angles viewed facing FRONT (raised face) of End A flange · 0° = Top · Clockwise (90° right, 180° bottom, 270° left).';
  }

  // Fallback conversion if cwDeg is absent (mirrors SPOOL_LOGIC.toCwDeg)
  function cwOf(b, dir) {
    if (b.cwDeg != null) return b.cwDeg;
    const a = Number(b.angleDeg) || 0;
    return dir === 'CCW' ? ((360 - (a % 360)) + 360) % 360 : ((a % 360) + 360) % 360;
  }

  function degLabel(b, dir) {
    if (b.angleLabel) return b.angleLabel;
    return fmt(Number(b.angleDeg) || 0, 1) + '° ' + dir;
  }

  function nTiersForStep(n) {
    return n >= 5 ? 16 : (n === 4 ? 18 : 21);
  }

  // Alternating filled-quadrant origin target circle (datum origin symbol)
  function originTarget(cx, cy, r) {
    const t = [];
    t.push('<g class="datum-origin">');
    t.push('<circle cx="' + fmt(cx) + '" cy="' + fmt(cy) + '" r="' + fmt(r) + '" fill="#ffffff" stroke="#111827" stroke-width="1.1"/>');
    // filled quadrants: top-right and bottom-left
    t.push('<path d="M' + fmt(cx) + ',' + fmt(cy) + ' L' + fmt(cx + r) + ',' + fmt(cy) + ' A' + fmt(r) + ',' + fmt(r) + ' 0 0 0 ' + fmt(cx) + ',' + fmt(cy - r) + ' Z" fill="#111827"/>');
    t.push('<path d="M' + fmt(cx) + ',' + fmt(cy) + ' L' + fmt(cx - r) + ',' + fmt(cy) + ' A' + fmt(r) + ',' + fmt(r) + ' 0 0 0 ' + fmt(cx) + ',' + fmt(cy + r) + ' Z" fill="#111827"/>');
    t.push('<circle cx="' + fmt(cx) + '" cy="' + fmt(cy) + '" r="' + fmt(r) + '" fill="none" stroke="#111827" stroke-width="1.1"/>');
    t.push('<line x1="' + fmt(cx - r) + '" y1="' + fmt(cy) + '" x2="' + fmt(cx + r) + '" y2="' + fmt(cy) + '" stroke="#111827" stroke-width="0.7"/>');
    t.push('<line x1="' + fmt(cx) + '" y1="' + fmt(cy - r) + '" x2="' + fmt(cx) + '" y2="' + fmt(cy + r) + '" stroke="#111827" stroke-width="0.7"/>');
    t.push('</g>');
    return t.join('');
  }

  function renderSVG(spool) {
    const angleDir = spool.angleDir === 'CCW' ? 'CCW' : 'CW';
    const dirWord = angleDir === 'CCW' ? 'Anticlockwise' : 'Clockwise';
    const W = 1120;
    const H = 760;

    // Determine max vertical feature extent so scale fits comfortably
    const flA = spool.endA.enabled && spool.endA.spec ? spool.endA.spec : null;
    const flB = spool.endB.enabled && spool.endB.spec ? spool.endB.spec : null;
    const maxFlangeOd = Math.max(flA ? flA.od : 0, flB ? flB.od : 0, spool.pipe.od * 1.4);
    const maxBossProj = spool.bosses.reduce((m, b) => Math.max(m, (b.kind === 'branch' && b.branch) ? b.branch.projectionMm - spool.pipe.od / 2 + 8 : b.bossHeight), 0);
    const maxRadial = Math.max(maxFlangeOd / 2, spool.pipe.od / 2 + maxBossProj);

    // Coordinate mapping for Front Elevation & Plan View
    // Horizontal drawing zone: x = 115 .. 675 (width 560 px)
    const availW = 540;
    const availHalfH = 84; // half-height inside front & plan boxes
    const scaleX = availW / spool.lengthMm;
    const scaleY = availHalfH / Math.max(maxRadial, 60);
    // Keep true aspect ratio when possible, but gently clamp extreme aspect ratios (e.g. 6m thin pipe)
    let sx = Math.min(scaleX, scaleY);
    let sy = sx;
    if (spool.lengthMm / (maxRadial * 2) > 5.5) {
      // Gently expand radial scale so wall thickness & bosses remain legible, noting NTS
      sx = availW / spool.lengthMm;
      sy = Math.min(scaleY, sx * 2.2);
    }

    const drawLenPx = spool.lengthMm * sx;
    const originX = 115 + (availW - drawLenPx) / 2;
    const frontCY = 225;
    const planCY = 550;

    const mapX = (mm) => originX + mm * sx;
    const pipeR = (spool.pipe.od / 2) * sy;
    const boreR = Math.max(2, (spool.pipe.id / 2) * sy);

    const out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" role="img" aria-label="2D Multi-View Engineering Drawing of ' + esc(spool.spoolRef) + '" style="background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif">');

    // Defs: section hatch pattern & arrowheads
    out.push('<defs>');
    out.push('<pattern id="steelHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">');
    out.push('<line x1="0" y1="0" x2="0" y2="6" stroke="#64748b" stroke-width="0.8"/>');
    out.push('</pattern>');
    out.push('<pattern id="flangeHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">');
    out.push('<line x1="0" y1="0" x2="0" y2="5" stroke="#475569" stroke-width="0.8"/>');
    out.push('</pattern>');
    out.push('</defs>');

    // Outer drawing sheet border (BS 8888 style)
    out.push('<rect x="12" y="12" width="' + (W - 24) + '" height="' + (H - 24) + '" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>');
    out.push('<rect x="18" y="18" width="' + (W - 36) + '" height="' + (H - 36) + '" fill="none" stroke="#0f172a" stroke-width="0.8"/>');

    // View dividers (subtle light borders separating the 3 orthographic zones & title block)
    out.push('<line x1="745" y1="18" x2="745" y2="' + (H - 18) + '" stroke="#cbd5e1" stroke-width="0.9"/>');
    out.push('<line x1="18" y1="392" x2="745" y2="392" stroke="#cbd5e1" stroke-width="0.9"/>');
    out.push('<line x1="745" y1="432" x2="' + (W - 18) + '" y2="432" stroke="#cbd5e1" stroke-width="0.9"/>');

    // =================================================================
    // VIEW 1: FRONT ELEVATION / LONGITUDINAL SECTION
    // =================================================================
    out.push('<text x="32" y="40" font-size="12" font-weight="700" fill="#0f172a" letter-spacing="0.4">FRONT ELEVATION — LONGITUDINAL SECTION</text>');
    out.push('<text x="732" y="40" text-anchor="end" font-size="10" fill="#475569">ALL DIMENSIONS IN mm · NOT TO SCALE</text>');

    // Centerline
    out.push('<line x1="' + fmt(originX - 24) + '" y1="' + fmt(frontCY) + '" x2="' + fmt(originX + drawLenPx + 24) + '" y2="' + fmt(frontCY) + '" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="14,4,3,4"/>');

    // Pipe walls (hatched longitudinal section)
    const pX1 = mapX(spool.pipeStartX);
    const pX2 = mapX(spool.pipeEndX);
    const pW = Math.max(2, pX2 - pX1);
    const wallPx = Math.max(2.5, pipeR - boreR);

    // Pipe body fill (light interior)
    out.push('<rect x="' + fmt(pX1) + '" y="' + fmt(frontCY - boreR) + '" width="' + fmt(pW) + '" height="' + fmt(boreR * 2) + '" fill="#f8fafc" stroke="none"/>');
    // Top & bottom sectioned pipe walls
    out.push('<rect x="' + fmt(pX1) + '" y="' + fmt(frontCY - pipeR) + '" width="' + fmt(pW) + '" height="' + fmt(wallPx) + '" fill="url(#steelHatch)" stroke="#0f172a" stroke-width="1.4"/>');
    out.push('<rect x="' + fmt(pX1) + '" y="' + fmt(frontCY + boreR) + '" width="' + fmt(pW) + '" height="' + fmt(wallPx) + '" fill="url(#steelHatch)" stroke="#0f172a" stroke-width="1.4"/>');

    // Helper to draw a flange or plain bevelled end in Front Elevation
    function drawFrontEnd(end, isLeft) {
      const faceX = isLeft ? mapX(0) : mapX(spool.lengthMm);
      const dir = isLeft ? 1 : -1; // points inward toward spool center

      if (!end.enabled || !end.spec) {
        // Plain / Bevelled 37.5° end
        const bv = Math.min(8, wallPx * 0.85);
        out.push('<line x1="' + fmt(faceX) + '" y1="' + fmt(frontCY - boreR) + '" x2="' + fmt(faceX + dir * bv) + '" y2="' + fmt(frontCY - pipeR) + '" stroke="#0f172a" stroke-width="1.5"/>');
        out.push('<line x1="' + fmt(faceX) + '" y1="' + fmt(frontCY + boreR) + '" x2="' + fmt(faceX + dir * bv) + '" y2="' + fmt(frontCY + pipeR) + '" stroke="#0f172a" stroke-width="1.5"/>');
        const lblX = isLeft ? faceX - 8 : faceX + 8;
        const anchor = isLeft ? 'end' : 'start';
        out.push('<text x="' + fmt(lblX) + '" y="' + fmt(frontCY - pipeR - 6) + '" text-anchor="' + anchor + '" font-size="9.5" font-weight="600" fill="#334155">PLAIN</text>');
        out.push('<text x="' + fmt(lblX) + '" y="' + fmt(frontCY - pipeR + 5) + '" text-anchor="' + anchor + '" font-size="8.5" fill="#64748b">37.5° BEV</text>');
        return;
      }

      const f = end.spec;
      const flR = (f.od / 2) * sy;
      const rfR = (f.rf / 2) * sy;
      const pcdR = (f.pcd / 2) * sy;
      const holeR = Math.max(1.8, (f.hole / 2) * sy);
      const thkPx = Math.max(7, f.thickness * sx);
      const rfPx = f.rfHeight ? Math.max(2, f.rfHeight * sx) : 0;

      // Raised face (top & bottom sections)
      if (rfPx > 0) {
        const rx = isLeft ? faceX : faceX - rfPx;
        out.push('<rect x="' + fmt(rx) + '" y="' + fmt(frontCY - rfR) + '" width="' + fmt(rfPx) + '" height="' + fmt(rfR - boreR) + '" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.1"/>');
        out.push('<rect x="' + fmt(rx) + '" y="' + fmt(frontCY + boreR) + '" width="' + fmt(rfPx) + '" height="' + fmt(rfR - boreR) + '" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.1"/>');
      }

      // Main flange plate
      const plateInnerX = faceX + dir * thkPx;
      const px = Math.min(faceX + dir * rfPx, plateInnerX);
      const pw = Math.abs(plateInnerX - (faceX + dir * rfPx));
      out.push('<rect x="' + fmt(px) + '" y="' + fmt(frontCY - flR) + '" width="' + fmt(pw) + '" height="' + fmt(flR - boreR) + '" fill="url(#flangeHatch)" stroke="#0f172a" stroke-width="1.4"/>');
      out.push('<rect x="' + fmt(px) + '" y="' + fmt(frontCY + boreR) + '" width="' + fmt(pw) + '" height="' + fmt(flR - boreR) + '" fill="url(#flangeHatch)" stroke="#0f172a" stroke-width="1.4"/>');

      // Bolt hole dashed projections at top & bottom PCD
      [-1, 1].forEach((sgn) => {
        const cy = frontCY + sgn * pcdR;
        out.push('<rect x="' + fmt(px) + '" y="' + fmt(cy - holeR) + '" width="' + fmt(pw) + '" height="' + fmt(holeR * 2) + '" fill="#ffffff" stroke="#334155" stroke-width="0.9" stroke-dasharray="3,2"/>');
        out.push('<line x1="' + fmt(px - 4) + '" y1="' + fmt(cy) + '" x2="' + fmt(px + pw + 4) + '" y2="' + fmt(cy) + '" stroke="#dc2626" stroke-width="0.7" stroke-dasharray="6,2,2,2"/>');
      });

      if (end.connType === 'WN') {
        // Tapered weld-neck hub from plateInnerX to pipe weld X
        const weldX = isLeft ? mapX(f.wnTotalLength) : mapX(spool.lengthMm - f.wnTotalLength);
        const hubBaseR = Math.min(flR - 3, Math.max(pipeR + 5, pipeR * 1.24));
        [-1, 1].forEach((sgn) => {
          const pts = [
            fmt(plateInnerX) + ',' + fmt(frontCY + sgn * hubBaseR),
            fmt(weldX) + ',' + fmt(frontCY + sgn * pipeR),
            fmt(weldX) + ',' + fmt(frontCY + sgn * boreR),
            fmt(plateInnerX) + ',' + fmt(frontCY + sgn * boreR),
          ].join(' ');
          out.push('<polygon points="' + pts + '" fill="url(#flangeHatch)" stroke="#0f172a" stroke-width="1.3"/>');
          // Butt-weld bead marker
          out.push('<circle cx="' + fmt(weldX) + '" cy="' + fmt(frontCY + sgn * pipeR) + '" r="2.8" fill="#b45309" stroke="#78350f" stroke-width="0.8"/>');
        });
      } else {
        // Slip-on collar + front/back fillet welds
        const hubEndX = plateInnerX + dir * Math.max(5, f.soHubLength * sx);
        const collarR = Math.min(flR - 4, pipeR + 5);
        [-1, 1].forEach((sgn) => {
          const cx1 = Math.min(plateInnerX, hubEndX);
          const cw = Math.abs(hubEndX - plateInnerX);
          out.push('<rect x="' + fmt(cx1) + '" y="' + fmt(frontCY + (sgn < 0 ? -collarR : pipeR)) + '" width="' + fmt(cw) + '" height="' + fmt(collarR - pipeR) + '" fill="url(#flangeHatch)" stroke="#0f172a" stroke-width="1.2"/>');
          // Fillet weld triangle at hub back
          const fLen = 5;
          const tri = [
            fmt(hubEndX) + ',' + fmt(frontCY + sgn * pipeR),
            fmt(hubEndX + dir * fLen) + ',' + fmt(frontCY + sgn * pipeR),
            fmt(hubEndX) + ',' + fmt(frontCY + sgn * (pipeR + fLen)),
          ].join(' ');
          out.push('<polygon points="' + tri + '" fill="#b45309" stroke="#78350f" stroke-width="0.7"/>');
        });
      }
    }

    drawFrontEnd(spool.endA, true);
    drawFrontEnd(spool.endB, false);

    // ---- Flanged branch helpers ----
    const branchCol = (b) => (b.hasClash ? '#dc2626' : '#312e81');
    function branchDims(b) {
      const br = b.branch;
      const bpOd = br.pipe ? br.pipe.od : 60;
      const bpId = br.pipe ? br.pipe.id : 52;
      return { br, bpOd, bpId, f: br.flange };
    }
    // side view of branch: stub + flange profile along dir (dx, dy unit), from main pipe surface to projection
    function drawBranchProfile(b, bx, cy, dx, dy, scaleR, scaleA) {
      const { br, bpOd, f } = branchDims(b);
      const col = branchCol(b);
      const ux = dx, uy = dy;
      const px = -uy, py = ux; // perpendicular
      const P = (d, off) => [bx + ux * d + px * off, cy + uy * d + py * off];
      const rPipe = (bpOd / 2) * scaleA;
      const rFl = (f.od / 2) * scaleA;
      const tPx = Math.max(4, f.thickness * scaleR);
      const faceD = br.projectionMm * scaleR;
      const backD = faceD - tPx;
      const startD = pipeR * 0.9;
      const neckD = br.connType === 'WN' ? faceD - Math.max(tPx, f.wnTotalLength * scaleR) : backD;
      const poly = (pts, fill) => '<polygon points="' + pts.map((p) => fmt(p[0]) + ',' + fmt(p[1])).join(' ') + '" fill="' + fill + '" stroke="' + col + '" stroke-width="1.2"/>';
      // stub
      out.push(poly([P(startD, -rPipe), P(neckD, -rPipe), P(neckD, rPipe), P(startD, rPipe)], '#e0e7ff'));
      if (br.connType === 'WN') {
        const hubR = Math.min(rFl - 2, rPipe * 1.35);
        out.push(poly([P(neckD, -rPipe), P(backD, -hubR), P(backD, hubR), P(neckD, rPipe)], '#e0e7ff'));
      }
      // flange plate
      out.push(poly([P(backD, -rFl), P(faceD, -rFl), P(faceD, rFl), P(backD, rFl)], '#c7d2fe'));
      // bolt hole hidden lines
      const pcdOff = (f.pcd / 2) * scaleA;
      const hr = Math.max(1.2, (f.hole / 2) * scaleA);
      [-1, 1].forEach((sg) => {
        const a = P(backD, sg * pcdOff - hr), c2 = P(faceD, sg * pcdOff + hr);
        out.push('<line x1="' + fmt(P(backD - 3, sg * pcdOff)[0]) + '" y1="' + fmt(P(backD - 3, sg * pcdOff)[1]) + '" x2="' + fmt(P(faceD + 3, sg * pcdOff)[0]) + '" y2="' + fmt(P(faceD + 3, sg * pcdOff)[1]) + '" stroke="#dc2626" stroke-width="0.6" stroke-dasharray="5,2,1.5,2"/>');
      });
      // centreline
      const cA = P(0, 0), cB = P(faceD + 8, 0);
      out.push('<line x1="' + fmt(cA[0]) + '" y1="' + fmt(cA[1]) + '" x2="' + fmt(cB[0]) + '" y2="' + fmt(cB[1]) + '" stroke="#dc2626" stroke-width="0.6" stroke-dasharray="8,2,2,2"/>');
      return { faceD, rFl, backD };
    }
    // end-on view of branch flange facing viewer (solid) or far side (dashed)
    function drawBranchEndOn(b, bx, cy, scale, dashed) {
      const { br, bpId, f } = branchDims(b);
      const col = branchCol(b);
      const dash = dashed ? ' stroke-dasharray="4,2.5"' : '';
      const rFl = Math.max(6, (f.od / 2) * scale);
      const rPcd = (f.pcd / 2) * scale;
      const rBore = Math.max(2, (bpId / 2) * scale);
      const hr = Math.max(1.5, (f.hole / 2) * scale);
      out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(cy) + '" r="' + fmt(rFl) + '" fill="' + (dashed ? 'none' : '#e0e7ff') + '" stroke="' + col + '" stroke-width="1.3"' + dash + '/>');
      out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(cy) + '" r="' + fmt(rPcd) + '" fill="none" stroke="#4338ca" stroke-width="0.7" stroke-dasharray="5,3"/>');
      if (!dashed) {
        for (let i = 0; i < f.n; i++) {
          const a = ((i + 0.5) * 2 * Math.PI) / f.n - Math.PI / 2;
          out.push('<circle cx="' + fmt(bx + Math.cos(a) * rPcd) + '" cy="' + fmt(cy + Math.sin(a) * rPcd) + '" r="' + fmt(hr) + '" fill="#ffffff" stroke="' + col + '" stroke-width="0.8"/>');
        }
      }
      out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(cy) + '" r="' + fmt(rBore) + '" fill="' + (dashed ? 'none' : '#ffffff') + '" stroke="' + col + '" stroke-width="1"' + dash + '/>');
      return rFl;
    }
    function drawBranchFront(b) {
      const bx = mapX(b.xMm);
      const rad = (cwOf(b, angleDir) * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const col = branchCol(b);
      if (Math.abs(cosA) >= 0.35) {
        const dirY = cosA > 0 ? -1 : 1;
        const k = Math.abs(cosA);
        const res = drawBranchProfile(b, bx, frontCY, 0, dirY, sy * k, sy);
        // Projection dimension from centreline to branch flange face, placed beside flange
        const faceY = frontCY + dirY * res.faceD;
        const xDim = bx + res.rFl + 14;
        const col2 = '#4338ca';
        out.push('<line x1="' + fmt(bx + res.rFl + 2) + '" y1="' + fmt(frontCY) + '" x2="' + fmt(xDim + 4) + '" y2="' + fmt(frontCY) + '" stroke="' + col2 + '" stroke-width="0.6"/>');
        out.push('<line x1="' + fmt(bx + res.rFl + 2) + '" y1="' + fmt(faceY) + '" x2="' + fmt(xDim + 4) + '" y2="' + fmt(faceY) + '" stroke="' + col2 + '" stroke-width="0.6"/>');
        out.push('<line x1="' + fmt(xDim) + '" y1="' + fmt(frontCY) + '" x2="' + fmt(xDim) + '" y2="' + fmt(faceY) + '" stroke="' + col2 + '" stroke-width="0.9"/>');
        const my = (frontCY + faceY) / 2;
        const lbl = 'P=' + b.branch.projectionMm;
        out.push('<text transform="translate(' + fmt(xDim + 9) + ',' + fmt(my) + ') rotate(-90)" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + col2 + '">' + lbl + '</text>');
        const tagY = dirY < 0 ? faceY - 5 : faceY + 11;
        out.push('<text x="' + fmt(bx) + '" y="' + fmt(tagY) + '" text-anchor="middle" font-size="9" font-weight="700" fill="' + col + '">' + esc(b.tag) + '</text>');
      } else {
        const far = sinA < 0;
        const rFl = drawBranchEndOn(b, bx, frontCY, sy, far);
        out.push('<text x="' + fmt(bx) + '" y="' + fmt(frontCY - rFl - 5) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + col + '">' + esc(b.tag + ' P=' + b.branch.projectionMm) + '</text>');
      }
    }

    // Draw Welded Bosses in Front Elevation
    // Angle convention: 0° = top (-Y); CW 90° = right/near side; 180° = bottom; CW 270° = left/far side. Uses canonical cwDeg.
    for (const b of spool.bosses) {
      if (b.kind === 'branch' && b.branch) {
        drawBranchFront(b);
        continue;
      }
      const bx = mapX(b.xMm);
      const rad = (cwOf(b, angleDir) * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const bR = Math.max(4, (b.bossOd / 2) * sy);
      const bBoreR = Math.max(2, (b.bossBore / 2) * sy);
      const bH = Math.max(6, b.bossHeight * sy);
      const strokeCol = b.hasClash ? '#dc2626' : '#0f172a';

      if (Math.abs(cosA) >= 0.35) {
        // Projects vertically above or below pipe
        const dirY = cosA > 0 ? -1 : 1;
        const projH = Math.abs(cosA) * bH;
        const baseY = frontCY + dirY * pipeR;
        const tipY = baseY + dirY * projH;
        const topY = Math.min(baseY, tipY);
        out.push('<rect x="' + fmt(bx - bR) + '" y="' + fmt(topY) + '" width="' + fmt(bR * 2) + '" height="' + fmt(Math.abs(tipY - baseY)) + '" fill="#e2e8f0" stroke="' + strokeCol + '" stroke-width="1.3"/>');
        // Dashed bore through boss
        out.push('<rect x="' + fmt(bx - bBoreR) + '" y="' + fmt(topY) + '" width="' + fmt(bBoreR * 2) + '" height="' + fmt(Math.abs(tipY - baseY)) + '" fill="#ffffff" stroke="#475569" stroke-width="0.8" stroke-dasharray="3,2"/>');
        // Fillet weld triangles at pipe junction
        const fw = 4;
        out.push('<polygon points="' + fmt(bx - bR) + ',' + fmt(baseY) + ' ' + fmt(bx - bR - fw) + ',' + fmt(baseY) + ' ' + fmt(bx - bR) + ',' + fmt(baseY + dirY * fw) + '" fill="#b45309"/>');
        out.push('<polygon points="' + fmt(bx + bR) + ',' + fmt(baseY) + ' ' + fmt(bx + bR + fw) + ',' + fmt(baseY) + ' ' + fmt(bx + bR) + ',' + fmt(baseY + dirY * fw) + '" fill="#b45309"/>');
        // Boss centerline
        out.push('<line x1="' + fmt(bx) + '" y1="' + fmt(topY - 5) + '" x2="' + fmt(bx) + '" y2="' + fmt(baseY - dirY * 6) + '" stroke="#dc2626" stroke-width="0.7" stroke-dasharray="6,2,2,2"/>');
      } else {
        // Side-facing (near 90° or 270°) — draw concentric boss circles on pipe wall
        const cy = frontCY;
        const farSide = sinA < -1e-9; // 180 < cwDeg < 360 is on the far side, hidden behind the pipe
        const dashed = farSide ? ' stroke-dasharray="4,2.5"' : '';
        out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(cy) + '" r="' + fmt(bR) + '" fill="' + (farSide ? '#ffffff' : '#e2e8f0') + '" fill-opacity="' + (farSide ? '0.55' : '1') + '" stroke="' + strokeCol + '" stroke-width="1.3"' + dashed + '/>');
        out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(cy) + '" r="' + fmt(bBoreR) + '" fill="' + (farSide ? 'none' : '#ffffff') + '" stroke="#475569" stroke-width="0.9"' + dashed + '/>');
        out.push('<line x1="' + fmt(bx - bR - 4) + '" y1="' + fmt(cy) + '" x2="' + fmt(bx + bR + 4) + '" y2="' + fmt(cy) + '" stroke="#dc2626" stroke-width="0.7" stroke-dasharray="5,2,2,2"/>');
        out.push('<line x1="' + fmt(bx) + '" y1="' + fmt(cy - bR - 4) + '" x2="' + fmt(bx) + '" y2="' + fmt(cy + bR + 4) + '" stroke="#dc2626" stroke-width="0.7" stroke-dasharray="5,2,2,2"/>');
      }
    }

    // ---- Non-overlapping Front Elevation Dimensions ----
    const maxFlR = Math.max(flA ? (flA.od / 2) * sy : pipeR, flB ? (flB.od / 2) * sy : pipeR);
    const frontTopExtent = frontCY - Math.max(maxFlR, pipeR + maxBossProj * sy);
    const frontBotExtent = frontCY + Math.max(maxFlR, pipeR + maxBossProj * sy);

    // Bottom Tier 1: Pipe cut length (if different from overall length)
    const dimBotY1 = Math.max(frontBotExtent + 26, 315);
    const dimBotY2 = dimBotY1 + 26;
    if (spool.pipeCutLength < spool.lengthMm - 0.5) {
      out.push(dimH(pX1, pX2, dimBotY1, frontCY + pipeR, frontCY + pipeR, 'PIPE CUT: ' + fmt(spool.pipeCutLength, 1) + ' mm', { color: '#0369a1' }));
    }
    // Bottom Tier 2: Overall Face-to-Face Length
    out.push(dimH(mapX(0), mapX(spool.lengthMm), dimBotY2, frontCY + (flA ? (flA.od / 2) * sy : pipeR), frontCY + (flB ? (flB.od / 2) * sy : pipeR), 'OVERALL L = ' + fmt(spool.lengthMm, 0) + ' mm (from Datum A)', { color: '#0f172a' }));

    // Top Tiers: Boss axial X dimensions from the chosen End A datum (Datum A).
    // Each tier: dimension line + label placed ABOVE the line and clear of every vertical extension line.
    // Single fixed origin: Datum A = End A front face, X = 0 (pipe centreline)
    const datumBack = false;
    const datumMm = 0;
    const datumX = mapX(0);
    const sortedBosses = [...spool.bosses].sort((a, b) => a.xMm - b.xMm);
    // Compact tiers when many bosses/branches so the stack stays clear of the view title
    const tierStep = nTiersForStep(spool.bosses.length);
    const nTiers = sortedBosses.length;
    // Lowest tier sits just above the tallest feature; stack upward but never above y=64 (below the view title)
    let baseBossDimY = Math.min(frontTopExtent - 14, 80 + Math.max(0, nTiers - 1) * tierStep);
    if (nTiers > 1) baseBossDimY = Math.max(baseBossDimY, 64 + (nTiers - 1) * tierStep);
    baseBossDimY = Math.min(baseBossDimY, frontTopExtent - 8);
    const extXs = [datumX].concat(sortedBosses.map((b) => mapX(b.xMm)));
    const placedLabels = [];
    const panelL = 24;
    const panelR = 738;
    sortedBosses.forEach((b, idx) => {
      const yTier = Math.max(nTiers > 3 ? 50 : 60, baseBossDimY - idx * tierStep);
      const bx = mapX(b.xMm);
      const col = b.hasClash ? '#dc2626' : '#0f766e';
      const left = Math.min(datumX, bx);
      const right = Math.max(datumX, bx);
      // Dimension + extension lines
      const topFeat = frontCY - (flA ? (flA.od / 2) * sy : pipeR);
      out.push('<line x1="' + fmt(datumX) + '" y1="' + fmt(topFeat - 4) + '" x2="' + fmt(datumX) + '" y2="' + fmt(yTier - 5) + '" stroke="' + col + '" stroke-width="0.8"/>');
      out.push('<line x1="' + fmt(bx) + '" y1="' + fmt(frontCY - pipeR - 4) + '" x2="' + fmt(bx) + '" y2="' + fmt(yTier - 5) + '" stroke="' + col + '" stroke-width="0.8"/>');
      out.push('<line x1="' + fmt(left) + '" y1="' + fmt(yTier) + '" x2="' + fmt(right) + '" y2="' + fmt(yTier) + '" stroke="' + col + '" stroke-width="1"/>');
      if (right - left >= 14) {
        out.push('<polygon points="' + fmt(left) + ',' + fmt(yTier) + ' ' + fmt(left + 6) + ',' + fmt(yTier - 2.4) + ' ' + fmt(left + 6) + ',' + fmt(yTier + 2.4) + '" fill="' + col + '"/>');
        out.push('<polygon points="' + fmt(right) + ',' + fmt(yTier) + ' ' + fmt(right - 6) + ',' + fmt(yTier - 2.4) + ' ' + fmt(right - 6) + ',' + fmt(yTier + 2.4) + '" fill="' + col + '"/>');
      }
      // Label: measured value from the chosen datum, plus both datum values when End A is flanged
      const measured = b.xFromFront;
      let label = b.tag + ': X=' + fmt(b.xFromFront, 1) + ' from A (' + b.sizeLabel + ' @ ' + degLabel(b, angleDir) + ')';
      const size = 9.5;
      const w = textW(label, size, true) + 8;
      const h = 12;
      // Candidate boxes: centred above the span, then shifted right/left of the span; then step upward
      const cands = [];
      const mid = (left + right) / 2;
      for (let up = 0; up < 3; up++) {
        const yTop = yTier - 7 - h - up * (h + 2) + 1;
        cands.push({ x: mid - w / 2, y: yTop });
        cands.push({ x: right + 5, y: yTop });
        cands.push({ x: left - 5 - w, y: yTop });
        cands.push({ x: right + 5, y: yTier - 7 - h + 1 - (h + 2) });
      }
      // Beside the dimension line (vertically centred on it) — used when tiers are compact
      cands.push({ x: right + 5, y: yTier - h / 2 });
      cands.push({ x: left - 5 - w, y: yTier - h / 2 });
      cands.push({ x: right + 5, y: yTier - h - 2 });
      cands.push({ x: left - 5 - w, y: yTier - h - 2 });
      const hitsExt = (x) => extXs.some((ex) => ex > x - 2 && ex < x + w + 2);
      const hitsPlaced = (x, y) => placedLabels.some((p) => x < p.x + p.w + 2 && x + w + 2 > p.x && y < p.y + p.h + 1 && y + h + 1 > p.y);
      let chosen = null;
      for (const c of cands) {
        if (c.x < panelL || c.x + w > panelR || c.y < 44) continue;
        if (hitsExt(c.x) || hitsPlaced(c.x, c.y)) continue;
        chosen = c; break;
      }
      if (!chosen) {
        // Fallback: scan rows above the dimension line and x positions across the panel for a free,
        // non-overlapping slot (prefer close to the line and to the right of the boss extension)
        const xs = [right + 5, left - 5 - w, (left + right) / 2 - w / 2];
        for (let x = panelL; x + w <= panelR; x += 6) xs.push(x);
        outer:
        for (let up = 0; up < 6; up++) {
          const y = yTier - 7 - h + 1 - up * (h + 1);
          if (y < 44) break;
          for (const x0 of xs) {
            const x = Math.max(panelL, Math.min(panelR - w, x0));
            if (!hitsPlaced(x, y)) { chosen = { x, y }; break outer; }
          }
        }
      }
      if (!chosen) {
        let x = Math.max(panelL, Math.min(panelR - w, right + 5));
        chosen = { x, y: Math.max(44, yTier - 7 - h + 1) };
      }
      placedLabels.push({ x: chosen.x, y: chosen.y, w, h });
      out.push('<rect x="' + fmt(chosen.x) + '" y="' + fmt(chosen.y) + '" width="' + fmt(w) + '" height="' + h + '" rx="2" fill="#ffffff" fill-opacity="0.92"/>');
      out.push('<text x="' + fmt(chosen.x + w / 2) + '" y="' + fmt(chosen.y + 9.3) + '" text-anchor="middle" font-size="' + size + '" font-weight="700" fill="' + col + '">' + esc(label) + '</text>');
    });

    // FRONT (raised face) / BACK labels on End A flange
    if (flA) {
      const flR = (flA.od / 2) * sy;
      const thkPx = Math.max(7, flA.thickness * sx);
      const fx = mapX(0);
      const backX = fx + thkPx;
      const yTopF = frontCY - flR;
      const yBotF = frontCY + flR;
      // FRONT: blue leader from label at upper left down to the front (raised) face top corner
      const fLbl = 'FRONT (RAISED FACE)';
      const fW = textW(fLbl, 8.5, true);
      const fX = Math.max(22, fx - 14 - fW);
      const fY = yTopF - 12;
      out.push('<polyline points="' + fmt(fx) + ',' + fmt(yTopF) + ' ' + fmt(fx - 8) + ',' + fmt(fY + 3) + ' ' + fmt(fX + fW + 2) + ',' + fmt(fY + 3) + '" fill="none" stroke="#1d4ed8" stroke-width="0.9"/>');
      out.push('<circle cx="' + fmt(fx) + '" cy="' + fmt(yTopF) + '" r="1.8" fill="#1d4ed8"/>');
      out.push('<text x="' + fmt(fX + fW) + '" y="' + fmt(fY) + '" text-anchor="end" font-size="8.5" font-weight="800" fill="#1d4ed8">' + fLbl + '</text>');
      // BACK: amber dashed datum line along the back face of the flange plate, label below the flange
      out.push('<line x1="' + fmt(backX) + '" y1="' + fmt(yTopF - 8) + '" x2="' + fmt(backX) + '" y2="' + fmt(yBotF + 8) + '" stroke="#d97706" stroke-width="1" stroke-dasharray="6,2,1.5,2"/>');
      const bLbl = 'BACK (t = ' + fmt(spool.endAThickness, 1) + ')';
      const bW = textW(bLbl, 8.5, true);
      const bY = yBotF + 15;
      out.push('<polyline points="' + fmt(backX) + ',' + fmt(yBotF + 8) + ' ' + fmt(backX + 6) + ',' + fmt(bY - 3) + ' ' + fmt(backX + 10) + ',' + fmt(bY - 3) + '" fill="none" stroke="#d97706" stroke-width="0.9"/>');
      out.push('<text x="' + fmt(backX + 12) + '" y="' + fmt(bY) + '" font-size="8.5" font-weight="800" fill="#b45309">' + esc(bLbl) + '</text>');
    }

    // Left-side Pipe OD vertical dimension (placed safely outside End A)
    out.push(dimV(originX - 42, frontCY - pipeR, frontCY + pipeR, originX, originX, 'Ø' + fmt(spool.pipe.od, 1), { color: '#113a63' }));

    // End A / End B labels neatly at bottom corners of Front Elevation
    // Datum A: origin target on the End A front face line at the pipe centreline + BS 8888 datum feature symbol on that line
    {
      const ox = mapX(0);
      const oR = 6.5;
      out.push(originTarget(ox, frontCY, oR));
      const yL = dimBotY1 - 14; // between flange bottom and pipe-cut dimension line
      out.push('<line x1="' + fmt(ox - 40) + '" y1="' + fmt(yL) + '" x2="' + fmt(ox) + '" y2="' + fmt(yL) + '" stroke="#111827" stroke-width="0.8"/>');
      out.push('<polygon points="' + fmt(ox) + ',' + fmt(yL) + ' ' + fmt(ox - 10) + ',' + fmt(yL - 5.5) + ' ' + fmt(ox - 10) + ',' + fmt(yL + 5.5) + '" fill="#111827" stroke="#111827" stroke-width="0.8"/>');
      out.push('<rect x="' + fmt(ox - 56) + '" y="' + fmt(yL - 6) + '" width="13" height="12" fill="#ffffff" stroke="#111827" stroke-width="1"/>');
      out.push('<text x="' + fmt(ox - 49.5) + '" y="' + fmt(yL + 3.3) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#111827">A</text>');
      out.push('<text x="' + fmt(ox - 59) + '" y="' + fmt(yL + 3.3) + '" text-anchor="end" font-size="7.5" font-weight="700" fill="#111827">DATUM</text>');
    }

    out.push('<text x="' + fmt(mapX(0)) + '" y="' + fmt(dimBotY2 + 18) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">END A' + (flA ? ' (' + spool.endA.connType + ')' : ' (PLAIN)') + '</text>');
    out.push('<text x="' + fmt(mapX(spool.lengthMm)) + '" y="' + fmt(dimBotY2 + 18) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e293b">END B' + (flB ? ' (' + spool.endB.connType + ')' : ' (PLAIN)') + '</text>');

    // =================================================================
    // VIEW 2: END VIEW (TOP-RIGHT) — Flange Drilling & Boss Angles
    // =================================================================
    const endViewTarget = flA ? { label: 'END A VIEW — LOOKING AT FRONT (RAISED FACE)', spec: flA } : (flB ? { label: 'END B VIEW', spec: flB } : { label: 'END A VIEW — PLAIN END', spec: null });
    const evCX = 925;
    const evCY = 225;
    const evMaxDiam = endViewTarget.spec ? endViewTarget.spec.od : spool.pipe.od;
    const evScale = 92 / Math.max(evMaxDiam / 2, 40);

    out.push('<text x="760" y="36" font-size="11" font-weight="700" fill="#0f172a" letter-spacing="0.3">' + esc(endViewTarget.label) + '</text>');
    {
      const specTxt = endViewTarget.spec ? endViewTarget.spec.shortName + ' DN' + endViewTarget.spec.dn + ' · ' : '';
      out.push('<text x="760" y="50" font-size="8.5" fill="#1e3a8a">' + esc(specTxt + '0° = Top · ' + dirWord + ' (from front)') + '</text>');
    }
    // Centerlines
    out.push('<line x1="' + (evCX - 115) + '" y1="' + evCY + '" x2="' + (evCX + 115) + '" y2="' + evCY + '" stroke="#dc2626" stroke-width="0.8" stroke-dasharray="12,4,3,4"/>');
    out.push('<line x1="' + evCX + '" y1="' + (evCY - 115) + '" x2="' + evCX + '" y2="' + (evCY + 115) + '" stroke="#dc2626" stroke-width="0.8" stroke-dasharray="12,4,3,4"/>');

    // Angle reference labels (0° top; right/left swap for CCW)
    out.push('<text x="' + evCX + '" y="' + (evCY - 120) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">0°</text>');
    out.push('<text x="' + (evCX + 122) + '" y="' + (evCY + 3) + '" text-anchor="start" font-size="9" font-weight="700" fill="#64748b">' + (angleDir === 'CCW' ? '270°' : '90°') + '</text>');
    out.push('<text x="' + evCX + '" y="' + (evCY + 128) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">180°</text>');
    out.push('<text x="' + (evCX - 122) + '" y="' + (evCY + 3) + '" text-anchor="end" font-size="9" font-weight="700" fill="#64748b">' + (angleDir === 'CCW' ? '90°' : '270°') + '</text>');

    const evPipeR = (spool.pipe.od / 2) * evScale;
    const evBoreR = Math.max(4, (spool.pipe.id / 2) * evScale);

    if (endViewTarget.spec) {
      const f = endViewTarget.spec;
      const evOdR = (f.od / 2) * evScale;
      const evRfR = (f.rf / 2) * evScale;
      const evPcdR = (f.pcd / 2) * evScale;
      const evHoleR = Math.max(2.6, (f.hole / 2) * evScale);

      // Flange OD
      out.push('<circle cx="' + evCX + '" cy="' + evCY + '" r="' + fmt(evOdR) + '" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.6"/>');
      // Raised face
      out.push('<circle cx="' + evCX + '" cy="' + evCY + '" r="' + fmt(evRfR) + '" fill="#e2e8f0" stroke="#475569" stroke-width="1"/>');
      // PCD pitch circle (dashed)
      out.push('<circle cx="' + evCX + '" cy="' + evCY + '" r="' + fmt(evPcdR) + '" fill="none" stroke="#0369a1" stroke-width="0.9" stroke-dasharray="6,3"/>');

      // Exact bolt holes (two-hole straddle off vertical centerline)
      for (let i = 0; i < f.n; i++) {
        const ang = ((i + 0.5) * 2 * Math.PI) / f.n - Math.PI / 2;
        const hx = evCX + Math.cos(ang) * evPcdR;
        const hy = evCY + Math.sin(ang) * evPcdR;
        out.push('<circle cx="' + fmt(hx) + '" cy="' + fmt(hy) + '" r="' + fmt(evHoleR) + '" fill="#ffffff" stroke="#0f172a" stroke-width="1.1"/>');
      }

      // Clean flange summary callout below End View (never overlapping the circle)
      out.push('<text x="' + evCX + '" y="378" text-anchor="middle" font-size="10.5" font-weight="600" fill="#113a63">OD Ø' + fmt(f.od, 1) + ' · PCD Ø' + fmt(f.pcd, 1) + ' · ' + f.n + '×Ø' + fmt(f.hole, 1) + (f.bolt ? ' (' + esc(f.bolt) + ')' : '') + '</text>');
      out.push('<text x="' + evCX + '" y="394" text-anchor="middle" font-size="9.5" fill="#475569">RF Ø' + fmt(f.rf, 1) + ' · Thk ' + fmt(f.thickness, 1) + ' mm · Straddle vertical CL</text>');
    } else {
      out.push('<text x="' + evCX + '" y="378" text-anchor="middle" font-size="10.5" font-weight="600" fill="#113a63">PIPE OD Ø' + fmt(spool.pipe.od, 1) + ' · WALL ' + fmt(spool.pipe.wall, 2) + ' · BORE Ø' + fmt(spool.pipe.id, 1) + '</text>');
    }

    // Pipe OD & Bore in End View
    out.push('<circle cx="' + evCX + '" cy="' + evCY + '" r="' + fmt(evPipeR) + '" fill="none" stroke="#334155" stroke-width="1.2" stroke-dasharray="4,2"/>');
    out.push('<circle cx="' + evCX + '" cy="' + evCY + '" r="' + fmt(evBoreR) + '" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>');

    // Boss angle orientation indicators on End View
    spool.bosses.forEach((b, idx) => {
      if (b.kind === 'branch' && b.branch) {
        const a2 = ((cwOf(b, angleDir) - 90) * Math.PI) / 180;
        const ux = Math.cos(a2), uy = Math.sin(a2);
        const px = -uy, py = ux;
        const col = branchCol(b);
        const br = b.branch;
        const rPipe = Math.max(3, (br.pipe ? br.pipe.od / 2 : 30) * evScale);
        const rFl = Math.max(rPipe + 4, (br.flange.od / 2) * evScale);
        const tip = 104;
        const tPx = 6;
        const faceR = tip, backR = tip - tPx;
        const pt = (d, off) => fmt(evCX + ux * d + px * off) + ',' + fmt(evCY + uy * d + py * off);
        out.push('<polygon points="' + [pt(evPipeR, -rPipe), pt(backR, -rPipe), pt(backR, rPipe), pt(evPipeR, rPipe)].join(' ') + '" fill="#e0e7ff" stroke="' + col + '" stroke-width="1.1"/>');
        out.push('<polygon points="' + [pt(backR, -rFl), pt(faceR, -rFl), pt(faceR, rFl), pt(backR, rFl)].join(' ') + '" fill="#c7d2fe" stroke="' + col + '" stroke-width="1.2"/>');
        const lx = evCX + ux * (tip + 9), ly = evCY + uy * (tip + 9);
        const anchor = ux > 0.3 ? 'start' : (ux < -0.3 ? 'end' : 'middle');
        const dy = uy < -0.3 ? -2 : (uy > 0.3 ? 9 : 3);
        out.push('<text x="' + fmt(lx) + '" y="' + fmt(ly + dy) + '" text-anchor="' + anchor + '" font-size="8.5" font-weight="700" fill="' + col + '">' + esc(b.tag + ' DN' + br.dn + ' P=' + br.projectionMm) + '</text>');
        return;
      }
      const angRad = ((cwOf(b, angleDir) - 90) * Math.PI) / 180;
      const rStart = evPipeR;
      const rEnd = Math.min(108, evPipeR + Math.max(16, b.bossHeight * evScale * 0.7));
      const x1 = evCX + Math.cos(angRad) * rStart;
      const y1 = evCY + Math.sin(angRad) * rStart;
      const x2 = evCX + Math.cos(angRad) * rEnd;
      const y2 = evCY + Math.sin(angRad) * rEnd;
      const col = b.hasClash ? '#dc2626' : '#0f766e';
      out.push('<line x1="' + fmt(x1) + '" y1="' + fmt(y1) + '" x2="' + fmt(x2) + '" y2="' + fmt(y2) + '" stroke="' + col + '" stroke-width="2.4" stroke-linecap="round"/>');
      out.push('<circle cx="' + fmt(x2) + '" cy="' + fmt(y2) + '" r="3.2" fill="' + col + '"/>');
    });

    // End A View: Datum A origin target at the pipe centreline (0, 0) with boxed A
    if (flA || !flB) {
      const r0 = 7;
      out.push(originTarget(evCX, evCY, r0));
      const bx0 = evCX + r0 + 4, by0 = evCY - r0 - 15;
      out.push('<line x1="' + fmt(evCX + r0 * 0.7) + '" y1="' + fmt(evCY - r0 * 0.7) + '" x2="' + fmt(bx0) + '" y2="' + fmt(by0 + 12) + '" stroke="#111827" stroke-width="0.8"/>');
      out.push('<rect x="' + fmt(bx0) + '" y="' + fmt(by0) + '" width="12" height="12" fill="#ffffff" stroke="#111827" stroke-width="1"/>');
      out.push('<text x="' + fmt(bx0 + 6) + '" y="' + fmt(by0 + 9.3) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#111827">A</text>');
    }

    // =================================================================
    // VIEW 3: PLAN VIEW (TOP) — Aligned with Front Elevation
    // =================================================================
    out.push('<text x="32" y="414" font-size="12" font-weight="700" fill="#0f172a" letter-spacing="0.4">PLAN VIEW (TOP)</text>');
    out.push('<text x="732" y="414" text-anchor="end" font-size="9.5" fill="#475569">' + (angleDir === 'CCW' ? '270° PROJECTS DOWN · 90° PROJECTS UP (CCW from front)' : '90° PROJECTS DOWN · 270° PROJECTS UP (CW from front)') + '</text>');

    // Plan Centerline
    out.push('<line x1="' + fmt(originX - 24) + '" y1="' + fmt(planCY) + '" x2="' + fmt(originX + drawLenPx + 24) + '" y2="' + fmt(planCY) + '" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="14,4,3,4"/>');

    // Pipe body (external top view + dashed hidden bore)
    out.push('<rect x="' + fmt(pX1) + '" y="' + fmt(planCY - pipeR) + '" width="' + fmt(pW) + '" height="' + fmt(pipeR * 2) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="1.4"/>');
    out.push('<line x1="' + fmt(pX1) + '" y1="' + fmt(planCY - boreR) + '" x2="' + fmt(pX2) + '" y2="' + fmt(planCY - boreR) + '" stroke="#64748b" stroke-width="0.8" stroke-dasharray="4,3"/>');
    out.push('<line x1="' + fmt(pX1) + '" y1="' + fmt(planCY + boreR) + '" x2="' + fmt(pX2) + '" y2="' + fmt(planCY + boreR) + '" stroke="#64748b" stroke-width="0.8" stroke-dasharray="4,3"/>');

    // Plan View flanges
    function drawPlanEnd(end, isLeft) {
      if (!end.enabled || !end.spec) return;
      const f = end.spec;
      const faceX = isLeft ? mapX(0) : mapX(spool.lengthMm);
      const dir = isLeft ? 1 : -1;
      const flR = (f.od / 2) * sy;
      const thkPx = Math.max(7, f.thickness * sx);
      const px = Math.min(faceX, faceX + dir * thkPx);
      out.push('<rect x="' + fmt(px) + '" y="' + fmt(planCY - flR) + '" width="' + fmt(thkPx) + '" height="' + fmt(flR * 2) + '" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4"/>');
      if (end.connType === 'WN') {
        const innerX = faceX + dir * thkPx;
        const weldX = isLeft ? mapX(f.wnTotalLength) : mapX(spool.lengthMm - f.wnTotalLength);
        const hubBaseR = Math.min(flR - 3, Math.max(pipeR + 5, pipeR * 1.24));
        const pts = [
          fmt(innerX) + ',' + fmt(planCY - hubBaseR),
          fmt(weldX) + ',' + fmt(planCY - pipeR),
          fmt(weldX) + ',' + fmt(planCY + pipeR),
          fmt(innerX) + ',' + fmt(planCY + hubBaseR),
        ].join(' ');
        out.push('<polygon points="' + pts + '" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.2"/>');
      }
    }
    drawPlanEnd(spool.endA, true);
    drawPlanEnd(spool.endB, false);

    // Plan View: Datum A origin target at (X = 0, pipe CL) + BS 8888 datum feature symbol above the End A front face line
    {
      const ox = mapX(0);
      out.push(originTarget(ox, planCY, 6.5));
      const flR0 = (flA ? (flA.od / 2) * sy : pipeR);
      const yB = planCY - flR0 - 5; // triangle base just above the End A outline
      out.push('<line x1="' + fmt(ox) + '" y1="' + fmt(yB) + '" x2="' + fmt(ox) + '" y2="' + fmt(yB - 26) + '" stroke="#111827" stroke-width="0.8"/>');
      out.push('<polygon points="' + fmt(ox) + ',' + fmt(planCY - flR0) + ' ' + fmt(ox - 5.5) + ',' + fmt(yB) + ' ' + fmt(ox + 5.5) + ',' + fmt(yB) + '" fill="#111827" stroke="#111827" stroke-width="0.8"/>');
      out.push('<rect x="' + fmt(ox - 6.5) + '" y="' + fmt(yB - 39) + '" width="13" height="13" fill="#ffffff" stroke="#111827" stroke-width="1"/>');
      out.push('<text x="' + fmt(ox) + '" y="' + fmt(yB - 29.5) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#111827">A</text>');
    }

    // Plan View: FRONT (RF) / BACK labels on the End A flange (below the flange, staggered, clear of pipe & boss labels)
    if (flA) {
      const flR = (flA.od / 2) * sy;
      const thkPx = Math.max(7, flA.thickness * sx);
      const fx = mapX(0);
      const backX = fx + thkPx;
      const yb = planCY + flR;
      out.push('<line x1="' + fmt(backX) + '" y1="' + fmt(planCY - flR - 4) + '" x2="' + fmt(backX) + '" y2="' + fmt(yb + 5) + '" stroke="#d97706" stroke-width="0.9" stroke-dasharray="6,2,1.5,2"/>');
      out.push('<line x1="' + fmt(fx) + '" y1="' + fmt(yb + 2) + '" x2="' + fmt(fx - 6) + '" y2="' + fmt(yb + 11) + '" stroke="#1d4ed8" stroke-width="0.9"/>');
      out.push('<text x="' + fmt(fx - 3) + '" y="' + fmt(yb + 21) + '" text-anchor="end" font-size="8.5" font-weight="800" fill="#1d4ed8">FRONT (RF)</text>');
      out.push('<line x1="' + fmt(backX) + '" y1="' + fmt(yb + 5) + '" x2="' + fmt(backX + 5) + '" y2="' + fmt(yb + 25) + '" stroke="#d97706" stroke-width="0.9"/>');
      out.push('<text x="' + fmt(backX + 7) + '" y="' + fmt(yb + 34) + '" font-size="8.5" font-weight="800" fill="#b45309">BACK</text>');
    }

    // Plan View Bosses: sin(cwDeg) projects in Plan (+Y = CW 90° near side/down, -Y = CW 270° far side/up; 0°/180° sit on centerline)
    sortedBosses.forEach((b, idx) => {
      if (b.kind === 'branch' && b.branch) {
        const bx = mapX(b.xMm);
        const rad = (cwOf(b, angleDir) * Math.PI) / 180;
        const sinA = Math.sin(rad);
        const cosA = Math.cos(rad);
        const col = branchCol(b);
        if (Math.abs(sinA) >= 0.35) {
          const dirY = sinA > 0 ? 1 : -1;
          const res = drawBranchProfile(b, bx, planCY, 0, dirY, sy * Math.abs(sinA), sy);
          const faceY = planCY + dirY * res.faceD;
          const xDim = bx + res.rFl + 14;
          out.push('<line x1="' + fmt(bx + res.rFl + 2) + '" y1="' + fmt(planCY) + '" x2="' + fmt(xDim + 4) + '" y2="' + fmt(planCY) + '" stroke="#4338ca" stroke-width="0.6"/>');
          out.push('<line x1="' + fmt(bx + res.rFl + 2) + '" y1="' + fmt(faceY) + '" x2="' + fmt(xDim + 4) + '" y2="' + fmt(faceY) + '" stroke="#4338ca" stroke-width="0.6"/>');
          out.push('<line x1="' + fmt(xDim) + '" y1="' + fmt(planCY) + '" x2="' + fmt(xDim) + '" y2="' + fmt(faceY) + '" stroke="#4338ca" stroke-width="0.9"/>');
          out.push('<text transform="translate(' + fmt(xDim + 9) + ',' + fmt((planCY + faceY) / 2) + ') rotate(-90)" text-anchor="middle" font-size="8.5" font-weight="700" fill="#4338ca">P=' + b.branch.projectionMm + '</text>');
          out.push('<text x="' + fmt(bx) + '" y="' + fmt(dirY > 0 ? faceY + 11 : faceY - 5) + '" text-anchor="middle" font-size="9" font-weight="700" fill="' + col + '">' + esc(b.tag) + '</text>');
        } else {
          const hidden = cosA < 0; // 180° bottom is hidden below, drawn dashed
          const rFl = drawBranchEndOn(b, bx, planCY, sy, hidden);
          out.push('<text x="' + fmt(bx) + '" y="' + fmt(planCY - rFl - 5) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="' + col + '">' + esc(b.tag + ' P=' + b.branch.projectionMm) + '</text>');
        }
        return;
      }
      const bx = mapX(b.xMm);
      const rad = (cwOf(b, angleDir) * Math.PI) / 180;
      const sinA = Math.sin(rad);
      const cosA = Math.cos(rad);
      const bR = Math.max(4, (b.bossOd / 2) * sy);
      const bBoreR = Math.max(2, (b.bossBore / 2) * sy);
      const bH = Math.max(6, b.bossHeight * sy);
      const strokeCol = b.hasClash ? '#dc2626' : '#0f172a';
      const tagCol = b.hasClash ? '#dc2626' : '#0f766e';

      if (Math.abs(sinA) >= 0.35) {
        const dirY = sinA > 0 ? 1 : -1;
        const projH = Math.abs(sinA) * bH;
        const baseY = planCY + dirY * pipeR;
        const tipY = baseY + dirY * projH;
        const topY = Math.min(baseY, tipY);
        out.push('<rect x="' + fmt(bx - bR) + '" y="' + fmt(topY) + '" width="' + fmt(bR * 2) + '" height="' + fmt(Math.abs(tipY - baseY)) + '" fill="#e2e8f0" stroke="' + strokeCol + '" stroke-width="1.3"/>');
        out.push('<rect x="' + fmt(bx - bBoreR) + '" y="' + fmt(topY) + '" width="' + fmt(bBoreR * 2) + '" height="' + fmt(Math.abs(tipY - baseY)) + '" fill="#ffffff" stroke="#475569" stroke-width="0.8" stroke-dasharray="3,2"/>');
        const lblY = dirY > 0 ? tipY + 13 : topY - 5;
        out.push('<text x="' + fmt(bx) + '" y="' + fmt(lblY) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + tagCol + '">' + esc(b.tag) + '</text>');
      } else {
        const dashed = cosA < 0 ? ' stroke-dasharray="3,2"' : '';
        out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(planCY) + '" r="' + fmt(bR) + '" fill="' + (cosA >= 0 ? '#e2e8f0' : 'none') + '" stroke="' + strokeCol + '" stroke-width="1.3"' + dashed + '/>');
        out.push('<circle cx="' + fmt(bx) + '" cy="' + fmt(planCY) + '" r="' + fmt(bBoreR) + '" fill="' + (cosA >= 0 ? '#ffffff' : 'none') + '" stroke="#475569" stroke-width="0.9"' + dashed + '/>');
        const lblY = planCY - pipeR - 10 - (idx % 2) * 12;
        out.push('<text x="' + fmt(bx) + '" y="' + fmt(lblY) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="' + tagCol + '">' + esc(b.tag) + '</text>');
      }
    });

    // Pipe spec callout cleanly at bottom of Plan View
    const pipeNote = 'PIPE: ' + (spool.series ? spool.series.standard + ' ' + spool.series.label : '') + ' · DN' + spool.pipe.dn + ' (Ø' + fmt(spool.pipe.od, 1) + ' × ' + fmt(spool.pipe.wall, 2) + ' mm, ID Ø' + fmt(spool.pipe.id, 1) + ')';
    out.push('<text x="32" y="724" font-size="10.5" font-weight="600" fill="#1e293b">' + esc(pipeNote) + '</text>');

    // =================================================================
    // TITLE BLOCK & SPEC SUMMARY (BOTTOM-RIGHT)
    // =================================================================
    const tbX = 745;
    const tbY = 432;
    const tbW = W - 18 - tbX;
    const tbH = H - 18 - tbY;

    // Title block: compact two-column spec rows (Site & Plant/Area included), then NOTES box, then footer
    out.push('<rect x="' + tbX + '" y="' + tbY + '" width="' + tbW + '" height="' + tbH + '" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2"/>');

    const datumBackTB = false;
    const bossSummary = spool.bosses.length === 0 ? 'None' : spool.bosses.map((b) =>
      b.tag + ' ' + b.sizeLabel + ' @ X' + fmt(b.xFromFront, 1) + ' from A ' + degLabel(b, angleDir)).join('; ');
    const rows = [
      ['SITE', spool.siteName || '—', '#0b5cad'],
      ['PLANT / AREA', spool.plantArea || '—', '#0b5cad'],
      ['END A', flA ? (flA.shortName + ' DN' + flA.dn + ' (' + spool.endA.connType + ') · t ' + fmt(flA.thickness, 1) + ' mm') : 'Plain / 37.5° Bevelled', '#0f172a'],
      ['END B', flB ? (flB.shortName + ' DN' + flB.dn + ' (' + spool.endB.connType + ')') : 'Plain / 37.5° Bevelled', '#0f172a'],
      ['LENGTH / CUT', 'L = ' + spool.lengthMm + ' mm · Pipe cut = ' + fmt(spool.pipeCutLength, 1) + ' mm', '#0f172a'],
      ['BOSSES / BRANCHES', bossSummary, '#0f172a'],
    ];
    const labX = tbX + 8;
    const valX = tbX + 84;
    const valW = tbX + tbW - 8 - valX;
    let curY = tbY + 4;
    for (const [k, v, colr] of rows) {
      const lines = wrapText(v, valW, 9.5, true, 2);
      const rh = lines.length > 1 ? 25 : 15;
      out.push('<text x="' + labX + '" y="' + fmt(curY + 11) + '" font-size="7.8" font-weight="700" fill="#64748b">' + esc(k) + '</text>');
      lines.forEach((ln, i) => {
        out.push('<text x="' + valX + '" y="' + fmt(curY + 11 + i * 10.5) + '" font-size="9.5" font-weight="700" fill="' + colr + '">' + esc(ln) + '</text>');
      });
      curY += rh;
      out.push('<line x1="' + tbX + '" y1="' + fmt(curY) + '" x2="' + (tbX + tbW) + '" y2="' + fmt(curY) + '" stroke="#cbd5e1" stroke-width="0.8"/>');
    }

    // Footer geometry (fixed at bottom of title block)
    const footY = tbY + tbH - 46;
    const hdrY = footY - 30;

    // NOTES box between spec rows and footer
    const nbTop = curY + 5;
    const nbBot = hdrY - 5;
    const nbX = tbX + 5;
    const nbW = tbW - 10;
    out.push('<rect x="' + nbX + '" y="' + fmt(nbTop) + '" width="' + nbW + '" height="' + fmt(nbBot - nbTop) + '" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="0.8"/>');
    const noteLines = [];
    noteLines.push({ t: 'NOTES', size: 8, bold: true, col: '#64748b' });
    wrapText(angleNote(angleDir), nbW - 12, 7.4, false, 2).forEach((t) => noteLines.push({ t, size: 7.6, bold: false, col: '#1e3a8a' }));
    const datumNote = 'DATUM A: Pipe CL at End A front face (0, 0) \u2014 all boss/branch X and overall L measured from Datum A.';
    wrapText(datumNote, nbW - 12, 7.4, false, 2).forEach((t) => noteLines.push({ t, size: 7.6, bold: false, col: '#334155' }));
    noteLines.push({ t: 'Nominal boss sizes — verify to fitting datasheet; saddle cut schematic.', size: 7.4, bold: false, col: '#334155' });
    spool.bosses.filter((b) => b.kind === 'branch' && b.branch).forEach((b) => {
      const br = b.branch;
      const t = b.tag + ' flanged branch DN' + br.dn + ' ' + br.flange.shortName + ' ' + br.connType + ' · P=' + br.projectionMm + ' from CL · cut ≈ ' + fmt(br.cutLength, 1) + ' mm';
      wrapText(t, nbW - 12, 7.4, false, 2).forEach((x) => noteLines.push({ t: x, size: 7.4, bold: false, col: '#312e81' }));
    });
    if (spool.notes) {
      wrapText(spool.notes, nbW - 12, 7.4, false, 2).forEach((t) => noteLines.push({ t, size: 7.4, bold: false, col: '#334155' }));
    }
    if (spool.fabricatorNotes) {
      noteLines.push({ t: 'FABRICATOR NOTES:', size: 7.8, bold: true, col: '#0b5cad' });
      const paras = String(spool.fabricatorNotes).split(/\n+/);
      const fab = [];
      paras.forEach((p) => wrapText(p, nbW - 12, 7.8, false, 0).forEach((t) => fab.push(t)));
      const used = noteLines.length;
      const room = Math.max(1, Math.floor((nbBot - nbTop - 8 - used * 9.2) / 9.2));
      const shown = fab.length > room ? fab.slice(0, room) : fab;
      if (fab.length > room && shown.length) {
        let last = shown[shown.length - 1];
        while (last.length > 1 && textW(last + '…', 7.8, false) > nbW - 12) last = last.slice(0, -1);
        shown[shown.length - 1] = last + '…';
      }
      shown.forEach((t) => noteLines.push({ t, size: 7.8, bold: false, col: '#0f172a' }));
    }
    let ny = nbTop + 11;
    for (const ln of noteLines) {
      if (ny > nbBot - 3) break;
      out.push('<text x="' + (nbX + 6) + '" y="' + fmt(ny) + '" font-size="' + ln.size + '" font-weight="' + (ln.bold ? '800' : '500') + '" fill="' + ln.col + '">' + esc(ln.t) + '</text>');
      ny += 9.2;
    }

    // Bottom BS 8888 Title Block
    // hdrY computed above (fixed footer)
    out.push('<line x1="' + tbX + '" y1="' + hdrY + '" x2="' + (tbX + tbW) + '" y2="' + hdrY + '" stroke="#0f172a" stroke-width="1.2"/>');
    out.push('<text x="' + (tbX + 10) + '" y="' + (hdrY + 14) + '" font-size="12" font-weight="800" fill="#0f172a">FABRICATED PIPE SPOOL</text>');
    out.push('<text x="' + (tbX + 10) + '" y="' + (hdrY + 26) + '" font-size="8.6" fill="#334155">' + esc(wrapText('MATL: ' + spool.material + ' · MASS ≈ ' + fmt(spool.approxMassKg, 1) + ' kg', tbW - 20, 8.6, false, 1)[0] || '') + '</text>');

    // footY computed above
    out.push('<line x1="' + tbX + '" y1="' + footY + '" x2="' + (tbX + tbW) + '" y2="' + footY + '" stroke="#0f172a" stroke-width="1"/>');
    out.push('<line x1="' + (tbX + 120) + '" y1="' + footY + '" x2="' + (tbX + 120) + '" y2="' + (tbY + tbH) + '" stroke="#0f172a" stroke-width="0.9"/>');
    out.push('<line x1="' + (tbX + 245) + '" y1="' + footY + '" x2="' + (tbX + 245) + '" y2="' + (tbY + tbH) + '" stroke="#0f172a" stroke-width="0.9"/>');

    out.push('<text x="' + (tbX + 10) + '" y="' + (footY + 14) + '" font-size="8" font-weight="700" fill="#64748b">SPOOL REF</text>');
    out.push('<text x="' + (tbX + 10) + '" y="' + (footY + 31) + '" font-size="13" font-weight="800" fill="#0b5cad">' + esc(wrapText(spool.spoolRef, 104, 13, true, 1)[0] || '') + '</text>');

    out.push('<text x="' + (tbX + 130) + '" y="' + (footY + 14) + '" font-size="8" font-weight="700" fill="#64748b">UNITS / DRAWN</text>');
    out.push('<text x="' + (tbX + 130) + '" y="' + (footY + 30) + '" font-size="10" font-weight="700" fill="#0f172a">mm · DJK</text>');
    out.push('<text x="' + (tbX + 130) + '" y="' + (footY + 44) + '" font-size="8.5" fill="#475569">Verify to OEM / WPS</text>');

    // Third-angle projection symbol
    const symX = tbX + 262;
    const symY = footY + 30;
    out.push('<text x="' + (tbX + 255) + '" y="' + (footY + 14) + '" font-size="8" font-weight="700" fill="#64748b">3RD ANGLE</text>');
    out.push('<circle cx="' + (symX + 14) + '" cy="' + symY + '" r="9" fill="none" stroke="#0f172a" stroke-width="1"/>');
    out.push('<circle cx="' + (symX + 14) + '" cy="' + symY + '" r="4.5" fill="none" stroke="#0f172a" stroke-width="1"/>');
    out.push('<polygon points="' + (symX + 34) + ',' + (symY - 5) + ' ' + (symX + 58) + ',' + (symY - 10) + ' ' + (symX + 58) + ',' + (symY + 10) + ' ' + (symX + 34) + ',' + (symY + 5) + '" fill="none" stroke="#0f172a" stroke-width="1"/>');
    out.push('<line x1="' + (symX + 2) + '" y1="' + symY + '" x2="' + (symX + 64) + '" y2="' + symY + '" stroke="#dc2626" stroke-width="0.6" stroke-dasharray="5,2,2,2"/>');

    out.push('</svg>');
    return out.join('');
  }

  const api = { renderSVG };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SPOOL_2D = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
