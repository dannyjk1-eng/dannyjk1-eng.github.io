/* ms-scales.js — SVG scale drawings for Measurement (global MsScales).
 * Vernier calipers (0.02 mm, 0.05 mm, 0.001 in) and micrometers (0.01 mm, 0.001 mm vernier,
 * 0.001 in, 0.0001 in vernier, depth 0.01 mm). Values are passed as integer counts of the
 * resolution so the drawings are exact. No crispEdges: sub-pixel offsets matter on a vernier.
 */
(function () {
  const r2 = (n) => Math.round(n * 100) / 100;
  const INK = '#1d2733', HI = '#c0392b', ZERO = '#0b5cad';
  const line = (x1, y1, x2, y2, c, w) => '<line x1="' + r2(x1) + '" y1="' + r2(y1) + '" x2="' + r2(x2) + '" y2="' + r2(y2) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 1.2) + '"/>';
  const text = (x, y, s, o) => { o = o || {}; return '<text x="' + r2(x) + '" y="' + r2(y) + '" font-size="' + (o.fs || 12) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' dominant-baseline="' + o.b + '"' : '') + ' fill="' + (o.c || INK) + '"' + (o.w ? ' font-weight="' + o.w + '"' : '') + '>' + s + '</text>'; };
  const rect = (x, y, w, h, f, extra) => '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '" fill="' + f + '"' + (extra || '') + '/>';

  // ---------- vernier calipers ----------
  // kind: m02 | m05 | i001. n = value as integer count of the resolution.
  const VK = {
    m02: { unit: 'mm', res: 0.02, div: 1, nV: 50, vDiv: 0.98, pre: 8, post: 4, span: 62, lab: 5, dp: 2 },
    m05: { unit: 'mm', res: 0.05, div: 1, nV: 20, vDiv: 1.95, pre: 8, post: 4, span: 52, lab: 2, dp: 2 },
    i001: { unit: 'in', res: 0.001, div: 0.025, nV: 25, vDiv: 0.024, pre: 0.2, post: 0.075, span: 0.95, lab: 5, dp: 3 },
  };
  function vernier(kind, n, opt) {
    opt = opt || {};
    const K = VK[kind], zoom = opt.zoom || 1, value = n * K.res;
    const P = (330 / K.span) * zoom;               // px per unit
    const mainIdx = Math.floor(n * K.res / K.div + 1e-9); // main divisions passed
    const kHit = Math.round((value - mainIdx * K.div) / K.res); // aligned vernier line
    const startIdx = Math.max(0, mainIdx - Math.round(K.pre / K.div));
    const endIdx = Math.ceil((value + K.nV * K.vDiv + K.post) / K.div);
    const pad = 14;
    const x = (u) => pad + (u - startIdx * K.div) * P;
    const W = Math.ceil(x(endIdx * K.div) + pad), BY = 66, H = 132;
    let s = '';
    s += rect(0, 4, W, BY - 4, '#e6ebf1') + line(0, BY, W, BY, '#7d8a98', 1);
    // main scale ticks (upward from the boundary)
    for (let i = startIdx; i <= endIdx; i++) {
      const u = i * K.div, xx = x(u);
      let len = 10, lab = null, big = false;
      if (K.unit === 'mm') {
        if (i % 10 === 0) { len = 22; lab = String(i / 10); big = true; } else if (i % 5 === 0) len = 15;
      } else {
        if (i % 40 === 0) { len = 24; lab = String(i / 40); big = true; } else if (i % 4 === 0) { len = 18; lab = String((i % 40) / 4); } else if (i % 2 === 0) len = 12;
      }
      const hit = opt.show && i === mainIdx + (kind === 'm05' ? 2 * kHit : kHit);
      s += line(xx, BY, xx, BY - len, hit ? HI : INK, hit ? 2 : 1.2);
      if (lab !== null) s += text(xx, BY - len - 5, lab, { a: 'middle', fs: big ? 14 : 12, w: big ? 700 : 400 });
    }
    // vernier plate (ticks downward from the boundary)
    const x0 = x(value), x1 = x(value + K.nV * K.vDiv);
    s += rect(x0 - 14, BY, (x1 - x0) + 28, H - BY - 6, '#f7f9fb', ' stroke="#9aa6b2" stroke-width="1"');
    for (let k = 0; k <= K.nV; k++) {
      const xx = x(value + k * K.vDiv);
      const labd = k % K.lab === 0;
      const isHit = opt.show && k === kHit, isZero = opt.show && k === 0;
      s += line(xx, BY, xx, BY + (labd ? 18 : 11), isHit ? HI : (isZero ? ZERO : INK), isHit || isZero ? 2 : 1.2);
      if (labd) {
        const L = kind === 'i001' ? String(k) : String(k / K.lab);
        s += text(xx, BY + 32, L, { a: 'middle', fs: 12, c: isHit ? HI : INK, w: isHit ? 700 : 400 });
      }
    }
    s += text(x0 - 8, H - 12, kind === 'i001' ? '.001 in' : (kind === 'm02' ? '0.02 mm' : '0.05 mm'), { fs: 10, c: '#5d6b7a' });
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" class="scale" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Vernier scale">' + s + '</svg>';
    return { svg, width: W, zeroX: x0, hitX: x(value + kHit * K.vDiv), value, mainIdx, kHit, K };
  }

  // ---------- micrometers ----------
  // kind: m01 | m001 | i001 | i0001 | dm01. n = offset from the range start as integer count of resolution.
  const MK = {
    m01: { unit: 'mm', res: 0.01, pitch: 0.5, thDiv: 50, len: 25, a: 10, ver: 0, depth: false },
    m001: { unit: 'mm', res: 0.001, pitch: 0.5, thDiv: 50, len: 25, a: 10, ver: 10, depth: false },
    i001: { unit: 'in', res: 0.001, pitch: 0.025, thDiv: 25, len: 1, a: 13, ver: 0, depth: false },
    i0001: { unit: 'in', res: 0.0001, pitch: 0.025, thDiv: 25, len: 1, a: 15, ver: 10, depth: false },
    dm01: { unit: 'mm', res: 0.01, pitch: 0.5, thDiv: 50, len: 25, a: 10, ver: 0, depth: true },
  };
  function thimbleTicks(xe, cy, top, bot, t, K, rev, show, hitJ, dir) {
    // dir: +1 ticks/labels to the right of xe (thimble on the right), -1 to the left
    let s = '';
    const jMin = Math.floor(t - (bot - cy) / K.a) - 1, jMax = Math.ceil(t + (cy - top) / K.a) + 1;
    for (let j = jMin; j <= jMax; j++) {
      const y = rev ? cy + (j - t) * K.a : cy - (j - t) * K.a;
      if (y < top + 3 || y > bot - 3) continue;
      const m = ((j % K.thDiv) + K.thDiv) % K.thDiv, five = m % 5 === 0;
      const hit = show && j === hitJ;
      s += line(xe, y, xe + dir * (five ? 16 : 10), y, hit ? HI : INK, hit ? 2 : 1.2);
      if (five && y > top + 8 && y < bot - 8) s += text(xe + dir * 20, y, String(m), { fs: 12, b: 'central', a: dir > 0 ? 'start' : 'end', c: hit ? HI : INK, w: hit ? 700 : 400 });
    }
    return s;
  }
  function mic(kind, n, base, opt) {
    opt = opt || {};
    const K = MK[kind], show = !!opt.show;
    const off = n * K.res;                          // offset on the sleeve (mm or in)
    const unitsPerRev = K.pitch;
    const sleeveIdx = Math.floor(off / unitsPerRev + 1e-9); // whole pitches passed
    const sleeveVal = sleeveIdx * unitsPerRev;
    const tFull = (off - sleeveVal) / (unitsPerRev / K.thDiv); // thimble divisions (may be fractional)
    const tInt = Math.floor(tFull + 1e-9), kV = Math.round((tFull - tInt) * 10);
    const W = 360, s0 = (K.depth ? 240 : 232) / K.len;                // px per unit on the sleeve
    let s = '';
    const cy = 82, top = 12, bot = 152;
    if (!K.depth) {
      const xs0 = 30, xe = xs0 + off * s0, tw = 80;
      s += rect(0, cy - 34, xs0, 68, '#4a5a6b', ' rx="3"');                 // frame stub
      s += rect(xs0, cy - 30, xe - xs0 + 3, 60, '#e3e8ee', ' stroke="#9aa6b2" stroke-width="1"'); // sleeve (runs inside the thimble)
      s += line(xs0, cy, xe, cy, INK, 1.2);                                 // index line
      if (K.unit === 'mm') {
        for (let i = 0; i <= 25; i++) {
          const xx = xs0 + i * s0, five = i % 5 === 0;
          if (xx > xe + 0.5) break;
          const hit = show && Math.abs(i - Math.floor(sleeveVal + 1e-9)) < 1e-9;
          s += line(xx, cy, xx, cy - (five ? 14 : 10), hit ? HI : INK, hit ? 2 : 1.2);
          if (five) { const lb = String(base + i), hw = lb.length * 3.6 + 1; s += (xx + hw > xe && xx <= xe + 0.5) ? text(xx - 1, cy - 19, lb, { a: 'end', fs: 12 }) : text(xx, cy - 19, lb, { a: 'middle', fs: 12 }); }
          if (i < 25 && xx + s0 / 2 <= xe + 0.5) { const hx = xx + s0 / 2; const hh = show && Math.abs(i + 0.5 - sleeveVal) < 1e-9; s += line(hx, cy, hx, cy + 9, hh ? HI : INK, hh ? 2 : 1.2); }
        }
      } else {
        for (let i = 0; i <= 40; i++) {
          const xx = xs0 + i * s0 / 40, ten = i % 4 === 0;
          if (xx > xe + 0.5) break;
          const hit = show && i === sleeveIdx;
          s += line(xx, cy, xx, cy - (ten ? 14 : 9), hit ? HI : INK, hit ? 2 : 1.2);
          if (ten) { const lb = i === 40 ? String(base + 1) : String(i / 4), hw = lb.length * 3.6 + 1; s += (xx + hw > xe && xx <= xe + 0.5) ? text(xx - 1, cy - 19, lb, { a: 'end', fs: 12 }) : text(xx, cy - 19, lb, { a: 'middle', fs: 12 }); }
        }
      }
      // thimble (on top: hides the sleeve it covers)
      s += rect(xe, top, tw, bot - top, '#d7dee6', ' stroke="#8794a2" stroke-width="1"');
      s += rect(xe, top, 5, bot - top, '#b9c3cf');
      s += thimbleTicks(xe, cy, top, bot, tFull, K, false, show, tInt, 1);
      s += rect(xe + tw, cy - 22, 14, 44, '#9aa6b2', ' rx="3"');           // ratchet stub
      const rangeTxt = K.unit === 'mm' ? (base + '–' + (base + 25) + ' mm · ' + (K.ver ? '0.001 mm vernier' : '0.01 mm')) : (base + '–' + (base + 1) + ' in · ' + (K.ver ? '.0001 in vernier' : '.001 in'));
      s += text(6, 176, rangeTxt, { fs: 11, c: '#5d6b7a' });
    } else {
      // depth micrometer: thimble on the left, sleeve numbers run away from it; the reading is what the thimble COVERS
      const tw = 84, xs0 = 14 + tw, xe = xs0 + off * s0;
      s += rect(xe - 3, cy - 30, xs0 + 254 - xe + 3, 60, '#e3e8ee', ' stroke="#9aa6b2" stroke-width="1"');
      s += line(xe, cy, xs0 + 254, cy, INK, 1.2);
      for (let i = 0; i <= 25; i++) {
        const xx = xs0 + i * s0, five = i % 5 === 0;
        if (xx >= xe - 0.5) s += line(xx, cy, xx, cy - (five ? 14 : 10), INK, 1.2);
        if (five && xx > xe - 0.5) { const lb = String(i), hw = lb.length * 3.6 + 1; s += (xx - hw < xe) ? text(xx + 1, cy - 19, lb, { a: 'start', fs: 12 }) : text(xx, cy - 19, lb, { a: 'middle', fs: 12 }); }
        if (i < 25 && xx + s0 / 2 >= xe - 0.5) { const hx = xx + s0 / 2; s += line(hx, cy, hx, cy + 9, INK, 1.2); }
      }
      s += rect(xe - tw, top, tw, bot - top, '#d7dee6', ' stroke="#8794a2" stroke-width="1"');
      s += rect(xe - 5, top, 5, bot - top, '#b9c3cf');
      s += thimbleTicks(xe, cy, top, bot, tFull, K, true, show, tInt, -1);
      if (show) { // ghost the last covered line so the user can see what is under the thimble
        const gx = xs0 + sleeveVal * s0, half = Math.abs(sleeveVal - Math.floor(sleeveVal)) > 1e-9;
        s += line(gx, cy, gx, half ? cy + 9 : cy - 12, HI, 2) + '<circle cx="' + r2(gx) + '" cy="' + (half ? cy + 13 : cy - 16) + '" r="3" fill="' + HI + '"/>';
      }
      s += text(6, 176, 'Depth mic · rod ' + base + '–' + (base + 25) + ' mm · 0.01 mm · sleeve numbers reversed', { fs: 11, c: '#5d6b7a' });
    }
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" class="scale mic" viewBox="0 0 ' + W + ' 186" role="img" aria-label="Micrometer scale">' + s + '</svg>';
    // vernier view (sleeve turned): only for vernier micrometers
    if (K.ver) {
      const a = K.a, cyB = 20 + 9 * a + 14, topB = 10, botB = cyB + 44, xeB = 176;
      let v = '';
      v += rect(70, topB, xeB - 70, botB - topB, '#e3e8ee', ' stroke="#9aa6b2" stroke-width="1"');
      for (let k = 0; k <= 10; k++) {
        const y = cyB - k * 0.9 * a, hit = show && k === kV;
        v += line(k === 0 ? 70 : 140, y, xeB, y, hit ? HI : INK, hit || k === 0 ? 1.8 : 1.2);
        const lab = K.unit === 'mm' ? (k % 2 === 0 ? String(k === 10 ? 0 : k) : null) : String(k === 10 ? 0 : k);
        if (lab !== null) v += text(134, y, lab, { fs: K.unit === 'mm' ? 11 : 10, a: 'end', b: 'central', c: hit ? HI : INK, w: hit ? 700 : 400 });
      }
      v += text(76, botB - 10, 'index', { fs: 10, c: '#5d6b7a' });
      v += rect(xeB, topB, 84, botB - topB, '#d7dee6', ' stroke="#8794a2" stroke-width="1"') + rect(xeB, topB, 5, botB - topB, '#b9c3cf');
      v += thimbleTicks(xeB, cyB, topB, botB, tFull, K, false, show, tInt + kV, 1);
      v += text(274, cyB - 4.5 * a, 'Turn the mic', { fs: 10, c: '#5d6b7a' }) + text(274, cyB - 4.5 * a + 14, 'to see the', { fs: 10, c: '#5d6b7a' }) + text(274, cyB - 4.5 * a + 28, 'sleeve vernier', { fs: 10, c: '#5d6b7a' });
      svg += '<svg xmlns="http://www.w3.org/2000/svg" class="scale mic" viewBox="0 0 360 ' + (botB + 8) + '" role="img" aria-label="Micrometer vernier">' + v + '</svg>';
    }
    return { svg, off, sleeveVal, tInt, kV, value: base + off, K };
  }
  window.MsScales = { vernier, mic, VK, MK };
})();
