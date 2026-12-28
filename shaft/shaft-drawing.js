/* shaft-drawing.js — BS 8888-style longitudinal half-section SVG.
 * Global: ShaftDrawing.
 * Layout uses a compact viewBox so labels stay readable when the SVG is
 * scaled to a 412 px phone. Diameter leaders drop straight onto each step
 * and do not cross. Feature notes sit in a list under the view.
 */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function n(v, d) {
    if (!Number.isFinite(v)) return '—';
    const p = d == null ? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) : d;
    const x = Math.round(v * Math.pow(10, p)) / Math.pow(10, p);
    return String(x);
  }

  function dimH(x1, x2, y, label) {
    const left = Math.min(x1, x2), right = Math.max(x1, x2), mid = (left + right) / 2;
    const tw = Math.max(22, String(label).length * 6.4 + 8);
    return '<g>' +
      '<line x1="' + x1 + '" y1="' + (y - 10) + '" x2="' + x1 + '" y2="' + (y + 3) + '" stroke="#0b5cad" stroke-width="0.8"/>' +
      '<line x1="' + x2 + '" y1="' + (y - 10) + '" x2="' + x2 + '" y2="' + (y + 3) + '" stroke="#0b5cad" stroke-width="0.8"/>' +
      '<line x1="' + left + '" y1="' + y + '" x2="' + right + '" y2="' + y + '" stroke="#0b5cad" stroke-width="1.1"/>' +
      '<polygon points="' + left + ',' + y + ' ' + (left + 5.5) + ',' + (y - 2) + ' ' + (left + 5.5) + ',' + (y + 2) + '" fill="#0b5cad"/>' +
      '<polygon points="' + right + ',' + y + ' ' + (right - 5.5) + ',' + (y - 2) + ' ' + (right - 5.5) + ',' + (y + 2) + '" fill="#0b5cad"/>' +
      '<rect x="' + (mid - tw / 2) + '" y="' + (y - 16) + '" width="' + tw + '" height="13" fill="#fff"/>' +
      '<text x="' + mid + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0b5cad">' + esc(label) + '</text>' +
      '</g>';
  }

  function featureNotes(model) {
    const notes = [];
    if (model.boreOn && model.boreD > 0) {
      notes.push('Ø' + n(model.boreD, 2) + (model.boreFit ? ' ' + model.boreFit : '') + ' bore thru');
    }
    model.steps.forEach((s, i) => {
      const tag = 'S' + (i + 1);
      if (s.chamferL > 0) notes.push(tag + ' C' + n(s.chamferL, 1) + ' × 45° left');
      if (s.chamferR > 0) notes.push(tag + ' C' + n(s.chamferR, 1) + ' × 45° right');
      if (s.filletL > 0) notes.push(tag + ' R' + n(s.filletL, 1) + ' fillet left');
      if (s.filletR > 0) notes.push(tag + ' R' + n(s.filletR, 1) + ' fillet right');
      if (s.circlip) notes.push(tag + ' circlip groove Ø' + n(s.circlipD2, 2) + ' × ' + n(s.circlipW, 2));
      if (s.thread) notes.push(tag + ' M' + n(s.threadD, 0) + '×' + n(s.threadP, s.threadP % 1 ? 2 : 1));
      if (s.undercut) notes.push(tag + ' undercut Ø' + n(s.underDia, 1) + ' × ' + n(s.underW, 1));
    });
    if (model.key) {
      notes.push('Keyway ' + n(model.key.b, 0) + ' × ' + n(model.key.depth, 1) + ' BS 4235, in ' + (model.key.where === 'bore' ? 'bore' : 'shaft'));
    }
    return notes;
  }

  function render(model, state) {
    const steps = model.steps.filter((s) => s.dia > 0 && s.len > 0);
    if (!steps.length) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" role="img" aria-label="No drawing">' +
        '<text x="16" y="36" font-size="14" fill="#475569">Add a valid step to draw the half-section.</text></svg>';
    }

    const W = 400;
    const padL = 78;
    const padR = 16;
    const notes = featureNotes(model);
    const diaRows = 2;
    const topBand = 52 + diaRows * 16;
    const maxR = Math.max.apply(null, steps.map((s) => s.dia / 2));
    const drawW = W - padL - padR;
    const sx = drawW / Math.max(model.overall, 1);
    const sy = Math.min(Math.max(sx * 1.15, 1.1), 2.6);
    const halfH = Math.max(36, maxR * sy + 8);
    const yCl = topBand + halfH;
    const dimBand = 28 + steps.length * 18;
    const noteBand = 18 + Math.ceil(notes.length / 2) * 14;
    const titleH = 78;
    const H = yCl + halfH + dimBand + noteBand + titleH + 20;

    const X = (mm) => padL + mm * sx;
    const Ytop = (r) => yCl - r * sy;
    const Ybot = (r) => yCl + r * sy;

    const parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Longitudinal half-section">');
    parts.push('<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" fill="#fff" stroke="#0f172a" stroke-width="1.3"/>');
    parts.push('<text x="12" y="20" font-size="11" font-weight="800" fill="#0f172a">HALF-SECTION · ' + esc((state.title || 'TURNED PART').toUpperCase()) + '</text>');
    parts.push('<text x="12" y="34" font-size="9" fill="#475569">NTS · mm · BS 8888 · third angle · Datum A left face / CL</text>');

    parts.push('<line x1="' + (padL - 10) + '" y1="' + yCl + '" x2="' + (X(model.overall) + 8) + '" y2="' + yCl + '" stroke="#b91c1c" stroke-width="0.8" stroke-dasharray="8 3 2 3"/>');

    steps.forEach((s, i) => {
      const x0 = X(s.x0), x1 = X(s.x1), r = s.dia / 2;
      const yT = Ytop(r), yB = Ybot(r);
      parts.push('<line x1="' + x0 + '" y1="' + yT + '" x2="' + x1 + '" y2="' + yT + '" stroke="#0f172a" stroke-width="1.5"/>');
      parts.push('<line x1="' + x0 + '" y1="' + yB + '" x2="' + x1 + '" y2="' + yB + '" stroke="#0f172a" stroke-width="1.5"/>');
      if (i === 0) parts.push('<line x1="' + x0 + '" y1="' + yT + '" x2="' + x0 + '" y2="' + yB + '" stroke="#0f172a" stroke-width="1.5"/>');
      if (i < steps.length - 1) {
        const nR = steps[i + 1].dia / 2;
        parts.push('<line x1="' + x1 + '" y1="' + Ytop(r) + '" x2="' + x1 + '" y2="' + Ytop(nR) + '" stroke="#0f172a" stroke-width="1.5"/>');
        parts.push('<line x1="' + x1 + '" y1="' + Ybot(r) + '" x2="' + x1 + '" y2="' + Ybot(nR) + '" stroke="#0f172a" stroke-width="1.5"/>');
      } else {
        parts.push('<line x1="' + x1 + '" y1="' + yT + '" x2="' + x1 + '" y2="' + yB + '" stroke="#0f172a" stroke-width="1.5"/>');
      }
      if (s.chamferL > 0) {
        parts.push('<line x1="' + x0 + '" y1="' + (yT + s.chamferL * sy) + '" x2="' + (x0 + s.chamferL * sx) + '" y2="' + yT + '" stroke="#0f172a" stroke-width="1.3"/>');
        parts.push('<line x1="' + x0 + '" y1="' + (yB - s.chamferL * sy) + '" x2="' + (x0 + s.chamferL * sx) + '" y2="' + yB + '" stroke="#0f172a" stroke-width="1.3"/>');
      }
      if (s.chamferR > 0) {
        parts.push('<line x1="' + (x1 - s.chamferR * sx) + '" y1="' + yT + '" x2="' + x1 + '" y2="' + (yT + s.chamferR * sy) + '" stroke="#0f172a" stroke-width="1.3"/>');
        parts.push('<line x1="' + (x1 - s.chamferR * sx) + '" y1="' + yB + '" x2="' + x1 + '" y2="' + (yB - s.chamferR * sy) + '" stroke="#0f172a" stroke-width="1.3"/>');
      }
      if (s.filletL > 0 && i > 0) {
        const rr = Math.min(s.filletL, Math.abs(s.dia - steps[i - 1].dia) / 2) * sy;
        parts.push('<path d="M ' + x0 + ' ' + (Ytop(r) + rr) + ' Q ' + x0 + ' ' + Ytop(r) + ' ' + (x0 + rr) + ' ' + Ytop(r) + '" fill="none" stroke="#0f172a" stroke-width="1.2"/>');
      }
      if (s.circlip && s.circlipD2 > 0 && s.circlipW > 0) {
        const gx = X(s.x0 + (Number.isFinite(s.circlipFrom) ? s.circlipFrom : 0));
        const gw = Math.max(2, s.circlipW * sx);
        const gd = (s.dia - s.circlipD2) / 2;
        parts.push('<rect x="' + gx + '" y="' + yT + '" width="' + gw + '" height="' + (gd * sy) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
        parts.push('<rect x="' + gx + '" y="' + Ybot(s.circlipD2 / 2) + '" width="' + gw + '" height="' + (gd * sy) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
      }
      if (s.thread && s.threadP > 0) {
        const tLen = s.threadLen > 0 ? s.threadLen : s.len;
        const tx0 = X(s.x1 - tLen), tx1 = X(s.x1);
        parts.push('<line x1="' + tx0 + '" y1="' + (yT + 2.4) + '" x2="' + tx1 + '" y2="' + (yT + 2.4) + '" stroke="#0f172a" stroke-width="0.7"/>');
        parts.push('<line x1="' + tx0 + '" y1="' + (yB - 2.4) + '" x2="' + tx1 + '" y2="' + (yB - 2.4) + '" stroke="#0f172a" stroke-width="0.7"/>');
      }
      if (s.undercut && s.underDia > 0 && s.underW > 0) {
        const ux = X(s.x0);
        const uw = Math.min(s.underW, s.len) * sx;
        const ur = s.underDia / 2;
        parts.push('<rect x="' + ux + '" y="' + yT + '" width="' + uw + '" height="' + ((r - ur) * sy) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
        parts.push('<rect x="' + ux + '" y="' + Ybot(ur) + '" width="' + uw + '" height="' + ((r - ur) * sy) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
      }
    });

    const boreR = model.boreOn && model.boreD > 0 ? model.boreD / 2 : 0;
    steps.forEach((s, i) => {
      const x0 = X(s.x0), x1 = X(s.x1);
      const yInner = boreR > 0 ? Ybot(boreR) : yCl;
      const yOuter = Ybot(s.dia / 2);
      if (yOuter > yInner + 0.4) {
        parts.push('<defs><pattern id="h' + i + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#64748b" stroke-width="0.7"/></pattern></defs>');
        parts.push('<rect x="' + x0 + '" y="' + yInner + '" width="' + (x1 - x0) + '" height="' + (yOuter - yInner) + '" fill="url(#h' + i + ')"/>');
      }
      parts.push('<rect x="' + x0 + '" y="' + yInner + '" width="' + (x1 - x0) + '" height="' + Math.max(0, yOuter - yInner) + '" fill="none" stroke="#0f172a" stroke-width="1"/>');
    });
    if (boreR > 0) {
      parts.push('<line x1="' + X(0) + '" y1="' + Ytop(boreR) + '" x2="' + X(model.overall) + '" y2="' + Ytop(boreR) + '" stroke="#0f172a" stroke-width="1" stroke-dasharray="4 3"/>');
      parts.push('<line x1="' + X(0) + '" y1="' + Ybot(boreR) + '" x2="' + X(model.overall) + '" y2="' + Ybot(boreR) + '" stroke="#0f172a" stroke-width="1.2"/>');
      parts.push('<line x1="' + X(0) + '" y1="' + Ytop(boreR) + '" x2="' + X(0) + '" y2="' + Ybot(boreR) + '" stroke="#0f172a" stroke-width="1.2"/>');
      parts.push('<line x1="' + X(model.overall) + '" y1="' + Ytop(boreR) + '" x2="' + X(model.overall) + '" y2="' + Ybot(boreR) + '" stroke="#0f172a" stroke-width="1.2"/>');
    }
    if (model.key && model.key.where === 'bore' && boreR > 0) {
      const kx0 = X(model.key.from), kx1 = X(model.key.from + model.key.len);
      parts.push('<rect x="' + kx0 + '" y="' + Ybot(boreR) + '" width="' + Math.max(2, kx1 - kx0) + '" height="' + (model.key.t2 * sy) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
    }
    if (model.key && model.key.where === 'shaft') {
      const kx0 = X(model.key.from), kx1 = X(model.key.from + model.key.len);
      parts.push('<rect x="' + kx0 + '" y="' + (yCl - 2.5) + '" width="' + Math.max(2, kx1 - kx0) + '" height="5" fill="#e2e8f0" stroke="#0f172a" stroke-width="0.8"/>');
    }

    const dx = X(0);
    parts.push('<circle cx="' + dx + '" cy="' + yCl + '" r="2.6" fill="#0f172a"/>');
    parts.push('<text x="' + (dx - 30) + '" y="' + (yCl - 8) + '" font-size="8" fill="#475569">(0,0)</text>');
    const datumY = yCl + 10;
    parts.push('<line x1="' + dx + '" y1="' + (yCl + 3) + '" x2="' + dx + '" y2="' + datumY + '" stroke="#0f172a" stroke-width="1"/>');
    parts.push('<rect x="' + (dx - 16) + '" y="' + datumY + '" width="14" height="14" fill="#fff" stroke="#0f172a" stroke-width="1.1"/>');
    parts.push('<text x="' + (dx - 9) + '" y="' + (datumY + 11) + '" text-anchor="middle" font-size="10" font-weight="800">A</text>');
    parts.push('<text x="8" y="' + (datumY + 11) + '" font-size="8" font-weight="700">DATUM A</text>');

    steps.forEach((s, i) => {
      const mid = (X(s.x0) + X(s.x1)) / 2;
      const row = i % 2;
      const ly = 48 + row * 16;
      let label = 'Ø' + n(s.dia, s.dia % 1 ? 1 : 0);
      if (s.fit) label += ' ' + s.fit;
      else if (s.thread) label = 'M' + n(s.threadD, 0) + '×' + n(s.threadP, s.threadP % 1 ? 2 : 1);
      parts.push('<line x1="' + mid + '" y1="' + (ly + 2) + '" x2="' + mid + '" y2="' + (Ytop(s.dia / 2) - 1) + '" stroke="#0b5cad" stroke-width="0.7"/>');
      parts.push('<text x="' + mid + '" y="' + ly + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0b5cad">' + esc(label) + '</text>');
    });

    const yDim0 = yCl + halfH + 22;
    steps.forEach((s, i) => {
      if (i === steps.length - 1) return;
      parts.push(dimH(X(0), X(s.x1), yDim0 + i * 18, n(s.x1, s.x1 % 1 ? 1 : 0)));
    });
    const overallRow = Math.max(0, steps.length - 1);
    parts.push(dimH(X(0), X(model.overall), yDim0 + overallRow * 18, n(model.overall, 0) + ' O/A'));

    const noteY = yDim0 + steps.length * 18 + 8;
    parts.push('<text x="12" y="' + noteY + '" font-size="9" font-weight="800" fill="#475569">NOTES</text>');
    notes.forEach((t, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      parts.push('<text x="' + (12 + col * 194) + '" y="' + (noteY + 14 + row * 14) + '" font-size="9" fill="#0f172a">' + esc(t) + '</text>');
    });

    const tbY = H - titleH - 10;
    parts.push('<rect x="12" y="' + tbY + '" width="' + (W - 24) + '" height="' + (titleH - 8) + '" fill="#fff" stroke="#0f172a" stroke-width="1"/>');
    const rows = [
      ['MATERIAL', model.mat.name],
      ['BORE', model.boreOn ? ('Ø' + n(model.boreD, 2) + (model.boreFit ? ' ' + model.boreFit : '')) : 'None'],
      ['DATUM A', 'Left end face · centreline'],
      ['DRG / REV', (state.drawingNo || 'SH-001') + ' · ' + (state.rev || 'A') + ' · DJK']
    ];
    rows.forEach((r, i) => {
      const yy = tbY + 14 + i * 14;
      parts.push('<text x="18" y="' + yy + '" font-size="9" font-weight="800" fill="#475569">' + esc(r[0]) + '</text>');
      parts.push('<text x="92" y="' + yy + '" font-size="10" font-weight="700" fill="#0f172a">' + esc(r[1]) + '</text>');
    });
    parts.push('</svg>');
    return parts.join('');
  }

  const API = { render };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.ShaftDrawing = API;
})(typeof self !== 'undefined' ? self : this);
