/* spanner-logic.js — conversions, look-ups and the near-fit calculation (global SpannerLogic).
 * No data lives here: every width comes from SPANNER_DATA. Everything labelled "calculated" is simple
 * subtraction of two tabulated widths, using 1 in = 25.4 mm (exact).
 */
(function (root) {
  'use strict';
  const D = root.SPANNER_DATA || (typeof require !== 'undefined' ? require('./spanner-data.js') : null);
  const IN_MM = 25.4;

  /* "1-1/8", "1 1/8", "3/8", "0.375", "5/32" -> inches (number) or NaN */
  function parseInches(s) {
    s = String(s == null ? '' : s).trim().replace(/["”″]|in(ch(es)?)?$/gi, '').trim();
    if (!s) return NaN;
    let m = s.match(/^(\d+)\s*[-\s]\s*(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[1] + +m[2] / +m[3];
    m = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[1] / +m[2];
    if (/^\d*\.?\d+$/.test(s)) return parseFloat(s);
    return NaN;
  }
  const inToMm = (x) => x * IN_MM;
  const mmToIn = (x) => x / IN_MM;
  function parseLength(s, unit) {
    if (unit === 'in') { const v = parseInches(s); return isFinite(v) ? inToMm(v) : NaN; }
    s = String(s == null ? '' : s).trim().replace(',', '.').replace(/mm$/i, '').trim();
    return /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  const r2 = (x) => Math.round((x + 1e-9 * Math.sign(x)) * 100) / 100;
  const rnd = (x, dp) => { const f = Math.pow(10, dp); return Math.round((x + 1e-9 * Math.sign(x)) * f) / f; };
  const fmtMm = (x) => rnd(x, 2).toString() + ' mm';
  const fmtIn = (x) => x.toFixed(3) + ' in';
  const sign = (c) => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(c).toFixed(2);

  /* ---------- fastener list: every head / nut width we hold ---------- */
  function buildFasteners() {
    const out = [];
    const add = (fam, label, mm, extra) => out.push(Object.assign({ fam, label, mm }, extra || {}));
    D.metric.forEach((r) => {
      const same = r.iso === r.din;
      if (same) add('metric', r.d + ' hex bolt / nut (ISO 4014, 4032 and DIN)', r.iso, { size: r.d });
      else {
        add('metric', r.d + ' hex bolt / nut, ISO 4014 / 4032', r.iso, { size: r.d });
        add('metric', r.d + ' hex bolt / nut, old DIN 931 / 934', r.din, { size: r.d });
      }
      if (r.heavyIso != null) {
        if (r.heavyIso === r.heavyEn) add('metric', r.d + ' heavy hex HV (ISO 4775 and EN 14399-4)', r.heavyIso, { size: r.d });
        else {
          add('metric', r.d + ' heavy hex HV, ISO 4775', r.heavyIso, { size: r.d });
          add('metric', r.d + ' heavy hex HV, EN 14399-4', r.heavyEn, { size: r.d });
        }
      }
    });
    D.flangeHead.forEach((r) => {
      add('metric', r.d + ' hex flange bolt, EN 1665 ⚠', r.en1665, { size: r.d });
      if (r.din6921 !== r.en1665) add('metric', r.d + ' hex flange bolt, old DIN 6921 ⚠', r.din6921, { size: r.d });
      add('metric', r.d + ' hex flange bolt, ISO 4162 small series ⚠', r.iso4162, { size: r.d });
    });
    D.unified.forEach((r) => {
      const nut = inToMm(parseInches(r.nut)), bolt = inToMm(parseInches(r.bolt));
      if (r.nut === r.bolt) add('unified', r.size + '" UNC/UNF hex nut and bolt (ASME)', nut, { size: r.size });
      else {
        add('unified', r.size + '" UNC/UNF hex nut (ASME B18.2.2)', nut, { size: r.size });
        add('unified', r.size + '" UNC/UNF hex bolt / cap screw (ASME B18.2.1)', bolt, { size: r.size });
      }
      if (r.heavy) add('unified', r.size + '" heavy hex (ASME B18.2.1 Table 7)', inToMm(parseInches(r.heavy)), { size: r.size });
    });
    D.small.forEach((r) => add('unified', r.size + ' machine-screw hex nut (ASME B18.6.3)', inToMm(parseInches(r.nut)), { size: r.size }));
    D.whit.forEach((r) => {
      const bsfOnly = r.tpiW == null && r.tpiF != null;
      const t = bsfOnly ? 'BSF' : 'BSW/BSF';
      if (r.bs1083 != null) add('whit', r.size + '" ' + t + ', BS 1083 hex', inToMm(r.bs1083), { size: r.size });
      add('whit', r.size + '" Whitworth, original hex (BS 190)', inToMm(r.orig), { size: r.size });
    });
    D.ba.forEach((r) => add('ba', r.n + 'BA hex nut / bolt', r.mm, { size: r.n + 'BA' }));
    return out;
  }

  /* ---------- spanner inventory: jaws, labelled in the system they are marked in ---------- */
  function buildSpanners() {
    const out = [];
    const key = (mm) => Math.round(mm * 1000);
    const byKey = new Map();
    function get(mm) {
      const k = key(mm);
      if (!byKey.has(k)) { const o = { mm, labels: {} }; byKey.set(k, o); out.push(o); }
      return byKey.get(k);
    }
    const addLabel = (mm, sys, lab, extra) => { const o = get(mm); (o.labels[sys] = o.labels[sys] || []); if (!o.labels[sys].includes(lab)) o.labels[sys].push(lab); if (extra) Object.assign(o, extra); };
    // metric jaws: every metric width we hold + the spanner-chart whole-mm jaws
    D.metric.forEach((r) => {
      [r.iso, r.din, r.heavyIso, r.heavyEn].filter((v) => v != null).forEach((v) => addLabel(v, 'mm', (+v.toFixed(2)) + ' mm'));
    });
    D.flangeHead.forEach((r) => [r.en1665, r.din6921, r.iso4162].forEach((v) => addLabel(v, 'mm', v + ' mm')));
    D.extraMetricSpanners.forEach((v) => addLabel(v, 'mm', v + ' mm'));
    // inch AF jaws
    D.unified.forEach((r) => [r.nut, r.bolt, r.heavy].filter(Boolean).forEach((f) => addLabel(inToMm(parseInches(f)), 'af', f.replace('-', ' ') + '" AF')));
    D.small.forEach((r) => addLabel(inToMm(parseInches(r.nut)), 'af', r.nut.replace('-', ' ') + '" AF'));
    D.extraAfSpanners.forEach((f) => addLabel(inToMm(parseInches(f)), 'af', f.replace('-', ' ') + '" AF'));
    // Whitworth / BS jaws: W marking = size whose original hex has this width; BS/BSF marking = size whose BS 1083 hex has it
    D.whit.forEach((r) => {
      addLabel(inToMm(r.orig), 'w', r.size.replace('-', ' ') + ' W');
      if (r.bs1083 != null) addLabel(inToMm(r.bs1083), 'bs', r.size.replace('-', ' ') + ' BSF');
    });
    // BA jaws
    D.ba.forEach((r) => addLabel(r.mm, 'ba', r.n + 'BA'));
    out.forEach((o) => { o.id = key(o.mm); });
    out.sort((a, b) => a.mm - b.mm);
    return out;
  }

  const SYS_NAME = { mm: 'Metric (mm)', af: 'Inch AF', w: 'Whitworth (W)', bs: 'BS / BSF', ba: 'BA' };
  const jawText = (sp) => ['mm', 'af', 'w', 'bs', 'ba'].filter((s) => sp.labels[s]).map((s) => sp.labels[s].join(', ')).join(' · ');

  /* ---------- clearance and verdicts ---------- */
  function verdict(c) {
    if (Math.abs(c) < 0.005) return { cls: 'good', text: 'exact size' };
    if (c < -0.05) return { cls: 'bad', text: 'too small, will not go on' };
    if (c <= 0.10) return { cls: 'good', text: 'close fit' };
    if (c <= 0.40) return { cls: 'warn', text: 'some play' };
    return { cls: 'bad', text: 'loose, can round the corners' };
  }
  /* hex keys: d = key − socket */
  function keyVerdict(d) {
    if (Math.abs(d) < 0.005) return { cls: 'good', text: 'exact size' };
    if (d > 0.05) return { cls: 'bad', text: 'too big, will not go in' };
    if (d >= -0.10) return { cls: 'good', text: 'close fit' };
    return { cls: 'bad', text: 'loose, can strip the socket' };
  }

  /* fasteners whose width is within tol mm of mm (same-size matches) */
  function fastenersAt(list, mm, tol) {
    tol = tol == null ? 0.05 : tol;
    return list.filter((f) => Math.abs(f.mm - mm) <= tol).sort((a, b) => a.fam.localeCompare(b.fam) || a.mm - b.mm);
  }
  /* fasteners a spanner of width mm could go on or nearly go on, within window mm either side, other than exact ones */
  function nearFasteners(list, mm, window, tol) {
    window = window == null ? 1.0 : window; tol = tol == null ? 0.05 : tol;
    return list.filter((f) => Math.abs(f.mm - mm) > tol && Math.abs(f.mm - mm) <= window)
      .map((f) => Object.assign({ clearance: mm - f.mm }, f))
      .sort((a, b) => Math.abs(a.clearance) - Math.abs(b.clearance));
  }
  /* for a head width, the closest spanner in each system (other than `skipSys`), clearance = spanner − head.
   * Returns per system: closest overall, plus the next one up if the closest is too small. */
  function nearestSpanners(spanners, headMm, skipSys, window) {
    const res = [];
    skipSys = [].concat(skipSys || []); window = window == null ? 1.5 : window;
    ['mm', 'af', 'w', 'bs', 'ba'].forEach((sys) => {
      if (skipSys.includes(sys)) return;
      const pool = spanners.filter((s) => s.labels[sys] && Math.abs(s.mm - headMm) <= window);
      if (!pool.length) { res.push({ sys, picks: [] }); return; }
      const withC = pool.map((s) => ({ sp: s, c: s.mm - headMm }));
      withC.sort((a, b) => Math.abs(a.c) - Math.abs(b.c));
      const best = withC[0];
      const picks = [best];
      if (best.c < -0.05) {
        const up = withC.filter((x) => x.c >= -0.05).sort((a, b) => a.c - b.c)[0];
        if (up) picks.push(up);
      }
      res.push({ sys, picks: picks.map((p) => ({ sp: p.sp, label: p.sp.labels[sys].join(' / '), c: r2(p.c), v: verdict(p.c) })) });
    });
    return res;
  }
  /* marking(s) of the spanner whose jaw width equals mm (tolerance 0.01 mm), per system */
  function marksFor(spanners, mm) {
    const sp = spanners.find((s) => Math.abs(s.mm - mm) < 0.01);
    return sp ? sp.labels : {};
  }

  /* Whitworth rows enriched with spanner markings, for the Imperial tab */
  function whitRows(spanners) {
    return D.whit.map((r) => {
      const o = inToMm(r.orig), b = r.bs1083 != null ? inToMm(r.bs1083) : null;
      const mo = marksFor(spanners, o), mb = b != null ? marksFor(spanners, b) : {};
      return Object.assign({ origMm: o, bsMm: b, origW: (mo.w || []).join(' / '), origBs: (mo.bs || []).join(' / '), bsW: (mb.w || []).join(' / '), bsBs: (mb.bs || []).join(' / ') }, r);
    });
  }

  /* metric rows where ISO differs from DIN */
  const isoDinDiffers = (r) => r.iso !== r.din;

  /* keys: universe of hex-key sockets (mm) per screw type */
  function buildKeys() {
    const out = [];
    D.metric.forEach((r) => {
      if (r.key != null) out.push({ type: 'cap', label: r.d + ' socket head cap (ISO 4762)', mm: r.key });
      if (r.btn != null) out.push({ type: 'btn', label: r.d + ' button head (ISO 7380-1)', mm: r.btn });
      if (r.csk != null) out.push({ type: 'csk', label: r.d + ' countersunk (ISO 10642)', mm: r.csk });
    });
    D.inchKeys.forEach((r) => out.push({ type: 'icap', label: r.size.replace('-', ' ') + '" UNC/UNF socket head cap', mm: inToMm(parseInches(r.key)) }));
    return out;
  }
  function keyChoices() {
    const mm = [...new Set(buildKeys().filter((k) => k.type !== 'icap').map((k) => k.mm))].sort((a, b) => a - b);
    const inch = [...new Set(D.inchKeys.map((k) => k.key))].sort((a, b) => parseInches(a) - parseInches(b));
    const torx = [...new Set(D.metric.filter((r) => r.torx).map((r) => r.torx))].sort((a, b) => +a.slice(1) - +b.slice(1));
    return { mm, inch, torx };
  }
  /* closest hex keys in the other system to a socket / key of width mm */
  function nearestKeys(mm, system) {
    const ch = keyChoices();
    const pool = (system === 'mm' ? ch.inch.map((k) => ({ label: k.replace('-', ' ') + '"', mm: inToMm(parseInches(k)) })) : ch.mm.map((k) => ({ label: k + ' mm', mm: k })));
    return pool.map((p) => ({ label: p.label, d: r2(p.mm - mm), v: keyVerdict(p.mm - mm) })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, 2);
  }

  const api = { rnd, IN_MM, parseInches, parseLength, inToMm, mmToIn, r2, fmtMm, fmtIn, sign, buildFasteners, buildSpanners, SYS_NAME, jawText, verdict, keyVerdict, fastenersAt, nearFasteners, nearestSpanners, marksFor, whitRows, isoDinDiffers, buildKeys, keyChoices, nearestKeys };
  root.SpannerLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
