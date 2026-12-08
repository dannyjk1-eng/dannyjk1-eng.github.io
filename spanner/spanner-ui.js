/* spanner-ui.js — screens and storage (global SpannerUI). Storage key: spannerRef.state */
(function (root) {
  'use strict';
  const D = root.SPANNER_DATA, L = root.SpannerLogic;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'spannerRef.state';
  const store = {
    get() { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : {}; } catch (e) { return {}; } },
    set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private mode */ } },
  };
  let S = Object.assign({ mode: 'metric', mq: '', mf: 'all', imp: 'whit', look: 'spanner', lsys: 'mm', lsize: '', ffam: 'metric', fsize: 'M12', mval: '', munit: 'mm', kq: '', kunit: 'mm', ksize: '' }, store.get());
  const save = () => store.set(S);

  const FASTENERS = L.buildFasteners();
  const SPANNERS = L.buildSpanners();
  const mm = (x) => L.fmtMm(x), inch = (x) => L.fmtIn(L.mmToIn(x));
  const fmt = (x) => L.rnd(x, 2).toString();
  const frac = (s) => String(s).replace('-', ' ') + '"';
  const tpiTxt = (v) => (v == null ? '—' : v);
  const flag = (t) => (t ? '<span class="flagtxt">' + esc(t) + '</span>' : '');
  const srcLink = (id) => { const s = D.sources[id]; return s ? '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>' : esc(id); };
  const cite = (ids) => '<div class="cite">Source: ' + ids.map(srcLink).join('; ') + '</div>';
  const sel = (id, opts, val) => '<select id="' + id + '">' + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';

  /* ---------- Metric ---------- */
  function metricRows() {
    const q = S.mq.trim().toLowerCase();
    let rows = D.metric.slice();
    if (S.mf === 'flange') rows = rows.filter((r) => { const n = parseFloat(r.d.slice(1)); return n >= 12 && n <= 36; });
    if (S.mf === 'diff') rows = rows.filter(L.isoDinDiffers);
    if (S.mf === 'heavy') rows = rows.filter((r) => r.heavyIso != null);
    if (q) {
      if (/^m/.test(q)) rows = rows.filter((r) => r.d.toLowerCase().startsWith(q));
      else if (/^\d*\.?\d+$/.test(q)) {
        const v = parseFloat(q);
        rows = rows.filter((r) => r.d.toLowerCase() === 'm' + q || [r.iso, r.din, r.heavyIso, r.heavyEn].some((x) => x === v));
      } else rows = [];
    }
    return rows;
  }
  function renderMetric() {
    const rows = metricRows();
    $('sp-mCount').textContent = rows.length + (rows.length === 1 ? ' size' : ' sizes') + ' shown';
    if (!rows.length) { $('sp-mTable').innerHTML = '<div class="empty">Nothing matches. Try a thread such as M12 or a spanner size such as 19.</div>'; return; }
    let h = '<table class="rt mt"><thead><tr><th>Thread</th><th>Coarse pitch</th><th>ISO 4014 / 4032</th><th>Old DIN 931 / 934</th><th>Heavy hex (HV)</th><th>Fine pitches (ISO 261)</th><th>Hex key / Torx</th><th>Notes</th></tr></thead><tbody>';
    rows.forEach((r) => {
      const n = parseFloat(r.d.slice(1)), fl = n >= 12 && n <= 36, df = L.isoDinDiffers(r);
      const heavy = r.heavyIso == null ? '—' : r.heavyIso === r.heavyEn ? '<b>' + r.heavyIso + '</b>' : '<b>' + r.heavyIso + '</b> / <b>' + r.heavyEn + '</b><span class="sub">ISO 4775 / EN 14399-4</span>';
      const keys = [r.key != null ? r.key + ' mm' : null, r.torx].filter(Boolean).join(' · ') || '—';
      const note = D.metricNotes[r.d] || '';
      h += '<tr' + (fl ? ' class="fl"' : '') + '>' +
        '<td class="thr" data-l="Thread">' + esc(r.d) + (r.np ? '<span class="tag gray">2nd choice</span>' : '') + '</td>' +
        '<td data-l="Coarse pitch">' + r.p + ' mm</td>' +
        '<td class="num' + (df ? ' diff' : '') + '" data-l="ISO (current)"><b>' + fmt(r.iso) + '</b> mm</td>' +
        '<td class="num' + (df ? ' diff' : '') + '" data-l="Old DIN"><b>' + fmt(r.din) + '</b> mm</td>' +
        '<td class="num" data-l="Heavy hex (HV)">' + heavy + '</td>' +
        '<td data-l="Fine pitches">' + (r.fine.length ? r.fine.join(', ') : '—') + '</td>' +
        '<td data-l="Hex key / Torx">' + esc(keys) + '</td>' +
        '<td class="full' + (note ? '' : ' nn') + '" data-l="Notes">' + (note ? esc(note) : '—') + '</td></tr>';
    });
    $('sp-mTable').innerHTML = h + '</tbody></table>' + cite(['iso4014', 'hbs', 'datumnut']) + cite(['iso4775', 'en14399', 'monge']);
    let f = '<table class="rt"><thead><tr><th>Thread</th><th>EN 1665 (heavy series)</th><th>Old DIN 6921</th><th>ISO 4162 (small series)</th></tr></thead><tbody>';
    D.flangeHead.forEach((r) => { f += '<tr><td class="thr" data-l="Thread">' + r.d + '</td><td class="num" data-l="EN 1665"><b>' + r.en1665 + '</b> mm</td><td class="num" data-l="DIN 6921 (old)"><b>' + r.din6921 + '</b> mm</td><td class="num" data-l="ISO 4162"><b>' + r.iso4162 + '</b> mm</td></tr>'; });
    $('sp-mFlangeHead').innerHTML = '<p class="note">Bolts with a flange moulded under the head (common in vehicles and machinery). Not the bolts used on pipe flanges. ⚠ From one source only.</p>' + f + '</tbody></table>' + cite(['calibr']);
  }

  /* ---------- Imperial ---------- */
  function renderImp() {
    const el = $('sp-iBody');
    if (S.imp === 'whit') {
      const rows = L.whitRows(SPANNERS);
      let h = '<p class="note">Whitworth and BSF spanners are <b>marked with the bolt size</b>, not the jaw width. Whitworth hexagons were originally one size larger than BSF ones; the smaller hexagon was later used for both (BS 1083), so one nut can take two different markings. Match the <b>width</b>, not the number.</p>' +
        '<table class="rt"><thead><tr><th>Bolt size</th><th>Threads per inch</th><th>BS 1083 hexagon (smaller, common)</th><th>Original hexagon (BS 190 / BS 916)</th></tr></thead><tbody>';
      rows.forEach((r) => {
        const bs = r.bsMm == null ? '—' : '<b>' + r.bs1083.toFixed(3) + ' in</b> (' + fmt(r.bsMm) + ' mm)<span class="sub">spanner marked ' + esc((r.bsW ? r.bsW : '—')) + (r.bsBs ? ' or ' + esc(r.bsBs) : '') + '</span>';
        const og = '<b>' + r.orig.toFixed(3) + ' in</b> (' + fmt(r.origMm) + ' mm)<span class="sub">spanner marked ' + esc(r.origW || '—') + (r.origBs ? ' or ' + esc(r.origBs) : '') + '</span>';
        h += '<tr><td class="thr" data-l="Bolt size">' + frac(r.size) + '</td><td data-l="Threads per inch">' + (r.tpiW == null && r.tpiF == null ? '—' : 'BSW ' + tpiTxt(r.tpiW) + ' · BSF ' + tpiTxt(r.tpiF)) + '</td>' +
          '<td class="full" data-l="BS 1083 hexagon (smaller, common)">' + bs + flag(r.note) + '</td><td class="full" data-l="Original hexagon (BS 190)">' + og + '</td></tr>';
      });
      el.innerHTML = h + '</tbody></table>' + cite(['bs1083', 'intafast', 'wiki', 'eicacimp', 'eicacspan', 'mlc']);
    } else if (S.imp === 'unf') {
      let h = '<p class="note">UNC and UNF use the same hexagon at each size. Spanner = width across flats in inches. At 7/16 and 9/16 the bolt head is smaller than the nut.</p>' +
        '<table class="rt"><thead><tr><th>Size</th><th>Threads per inch</th><th>Hex nut (ASME B18.2.2)</th><th>Hex bolt / cap screw (B18.2.1)</th><th>Heavy hex (B18.2.1 Table 7)</th></tr></thead><tbody>';
      D.unified.forEach((r) => {
        const nutMm = L.inToMm(L.parseInches(r.nut)), boltMm = L.inToMm(L.parseInches(r.bolt));
        const diff = r.nut !== r.bolt;
        h += '<tr><td class="thr" data-l="Size">' + frac(r.size) + '</td><td data-l="Threads per inch">UNC ' + tpiTxt(r.unc) + ' · UNF ' + tpiTxt(r.unf) + '</td>' +
          '<td class="num' + (diff ? ' diff' : '') + '" data-l="Hex nut"><b>' + frac(r.nut) + '</b><span class="sub">' + fmt(nutMm) + ' mm</span></td>' +
          '<td class="num' + (diff ? ' diff' : '') + '" data-l="Hex bolt / cap screw"><b>' + frac(r.bolt) + '</b><span class="sub">' + fmt(boltMm) + ' mm</span></td>' +
          '<td class="num full" data-l="Heavy hex">' + (r.heavy ? '<b>' + frac(r.heavy) + '</b><span class="sub">' + fmt(L.inToMm(L.parseInches(r.heavy))) + ' mm</span>' : '—') + '</td></tr>';
      });
      h += '</tbody></table>' + cite(['westunc', 'brass1822', 'taurus', 'hanover', 'calibr', 'fastenit7']);
      h += '<h3>Number sizes (machine-screw nuts)</h3><table class="rt"><thead><tr><th>Size</th><th>Threads per inch</th><th>Hex nut (ASME B18.6.3)</th></tr></thead><tbody>';
      D.small.forEach((r) => { h += '<tr><td class="thr" data-l="Size">' + esc(r.size) + '</td><td data-l="Threads per inch">UNC ' + tpiTxt(r.unc) + ' · UNF ' + tpiTxt(r.unf) + '</td><td class="num" data-l="Hex nut"><b>' + frac(r.nut) + '</b><span class="sub">' + fmt(L.inToMm(L.parseInches(r.nut))) + ' mm</span></td></tr>'; });
      el.innerHTML = h + '</tbody></table><p class="note">Thread counts shown as — were not in the tables fetched. Hex-head number-size screws can differ from their nuts; not listed.</p>' + cite(['brass1863', 'packer', 'hexfast']);
    } else {
      let h = '<p class="note">BA (British Association) sizes are metric-based, found on older British electrical and instrument work. 0BA is the largest. Spanners are marked with the BA number.</p>' +
        '<table class="rt"><thead><tr><th>BA size</th><th>Spanner (across flats)</th><th>Pitch</th><th>Thread diameter</th></tr></thead><tbody>';
      D.ba.forEach((r) => { h += '<tr><td class="thr" data-l="BA size">' + r.n + 'BA</td><td class="num" data-l="Across flats"><b>' + L.rnd(r.mm, 3) + ' mm</b><span class="sub">' + r.inch.toFixed(3) + ' in</span>' + flag(r.note) + '</td><td data-l="Pitch">' + r.pitch + ' mm</td><td data-l="Thread diameter">' + r.dia + ' mm</td></tr>'; });
      el.innerHTML = h + '</tbody></table>' + cite(['arun', 'mlc', 'eicacba', 'fdba']);
    }
  }

  /* ---------- Lookup ---------- */
  function opts(list, textFn) { return list.map((x) => [x.id, textFn(x)]); }
  function renderLookForm() {
    const f = $('sp-lForm');
    if (S.look === 'spanner') {
      const pool = SPANNERS.filter((s) => s.labels[S.lsys]);
      if (!pool.find((s) => String(s.id) === String(S.lsize))) S.lsize = pool.length ? String(pool[Math.min(pool.length - 1, 8)].id) : '';
      f.innerHTML = '<div class="field"><label for="sp-lsys">Spanner marked in</label>' + sel('sp-lsys', Object.keys(L.SYS_NAME).map((k) => [k, L.SYS_NAME[k]]), S.lsys) + '<div class="hint">Whitworth spanners are marked with a bolt size plus “W”; BSF ones with the bolt size plus “BSF” (newer ones “BS”).</div></div>' +
        '<div class="field"><label for="sp-lsize">Size</label>' + sel('sp-lsize', opts(pool, (s) => s.labels[S.lsys].join(' / ') + (S.lsys === 'mm' ? '' : '  (' + fmt(s.mm) + ' mm)')), S.lsize) + '</div>';
    } else if (S.look === 'fastener') {
      const fams = [['metric', 'Metric (M)'], ['unified', 'Inch UNC / UNF / number sizes'], ['whit', 'Whitworth / BSF (inch)'], ['ba', 'BA']];
      const sizes = [...new Set(FASTENERS.filter((x) => x.fam === S.ffam).map((x) => x.size))];
      if (!sizes.includes(S.fsize)) S.fsize = sizes[0];
      f.innerHTML = '<div class="field"><label for="sp-ffam">Thread family</label>' + sel('sp-ffam', fams, S.ffam) + '</div>' +
        '<div class="field"><label for="sp-fsize">Size</label>' + sel('sp-fsize', sizes.map((s) => [s, S.ffam === 'unified' || S.ffam === 'whit' ? (/^#/.test(s) ? s : frac(s)) : s]), S.fsize) + '</div>';
    } else {
      f.innerHTML = '<div class="row2"><div class="field"><label for="sp-mval">Width across flats</label><input id="sp-mval" inputmode="decimal" autocomplete="off" placeholder="e.g. 18.1 or 3/4" value="' + esc(S.mval) + '"></div>' +
        '<div class="field"><label for="sp-munit">Unit</label>' + sel('sp-munit', [['mm', 'mm'], ['in', 'inches']], S.munit) + '</div></div>' +
        '<div class="hint">Measure across two opposite flats with calipers, not across the corners. Fractions such as 1-1/8 work.</div>';
    }
  }
  const lrow = (t, v, sm, cls) => '<div class="lrow"><span class="lt">' + t + '</span><span class="lv">' + v + (sm ? '<small class="' + (cls || '') + '">' + sm + '</small>' : '') + '</span></div>';
  const warnBox = '<div class="hazard"><b>Do not force it.</b> A spanner that is even slightly loose can round the corners of a nut or bolt, and the more you tighten, the worse it gets. Prefer a close fit or a 6-point socket. Clearances here are <b>calculated</b> from nominal widths, so real parts may differ by a few tenths of a mm.</div>';
  const calcTag = '<span class="calc">calculated</span>';

  function groupByWidth(list, extra) {
    const out = [];
    list.forEach((x) => { const g = out.find((o) => Math.abs(o.mm - x.mm) < 0.001); if (g) g.labels.push(x.label); else out.push(Object.assign({ mm: x.mm, labels: [x.label] }, extra ? extra(x) : {})); });
    return out;
  }
  const labelsHtml = (labels) => labels.map((l) => '<span class="sub">' + esc(l) + '</span>').join('');
  function spannerResult(spMm) {
    let h = '';
    const same = groupByWidth(L.fastenersAt(FASTENERS, spMm));
    h += '<h3>Fits (same width, within 0.05 mm)</h3>';
    if (!same.length) h += '<p class="note">No bolt or nut width in the tables matches this jaw.</p>';
    else same.forEach((g) => { const c = spMm - g.mm; h += lrow(labelsHtml(g.labels), esc(fmt(g.mm)) + ' mm', Math.abs(c) < 0.005 ? 'exact' : 'within ' + Math.abs(c).toFixed(2) + ' mm', 'good'); });
    const near = groupByWidth(L.nearFasteners(FASTENERS, spMm, 1.0), (x) => ({ clearance: x.clearance }));
    h += '<h3>Close, but not the same size' + calcTag + '</h3><p class="note">Spanner minus head width. Plus means loose, minus means too small. Within 1 mm either way, closest first.</p>';
    if (!near.length) h += '<p class="note">Nothing within 1 mm.</p>';
    near.slice(0, 8).forEach((g) => { const v = L.verdict(L.r2(g.clearance)); h += lrow(labelsHtml(g.labels) + '<span class="sub">head ' + fmt(g.mm) + ' mm</span>', L.sign(L.r2(g.clearance)) + ' mm', v.text, v.cls); });
    if (near.length > 8) h += '<p class="note">' + (near.length - 8) + ' more widths not shown.</p>';
    return h;
  }
  function headResult(f) {
    const marks = L.marksFor(SPANNERS, f.mm);
    const skip = { metric: 'mm', unified: 'af', whit: ['w', 'bs'], ba: 'ba' }[f.fam];
    let h = '<div class="gascard"><div class="t">' + esc(f.label) + '</div>';
    h += '<div class="jaw"><span class="big">' + esc(fmt(f.mm)) + ' mm</span><span class="eq">= ' + L.fmtIn(L.mmToIn(f.mm)) + '</span></div>';
    const mk = ['mm', 'af', 'w', 'bs', 'ba'].filter((s) => marks[s]).map((s) => '<div class="lrow"><span class="lt">' + L.SYS_NAME[s] + ' spanner</span><span class="lv">' + esc(marks[s].join(' / ')) + '</span></div>').join('');
    h += '<div class="sysname">Spanner for this head</div>' + mk;
    h += '<div class="sysname">Closest spanners in other systems' + calcTag + '</div>';
    L.nearestSpanners(SPANNERS, f.mm, skip).forEach((g) => {
      if (!g.picks.length) { h += lrow(L.SYS_NAME[g.sys], 'none within 1.5 mm', '', ''); return; }
      g.picks.forEach((p, i) => { h += lrow((i === 0 ? '<b>' + L.SYS_NAME[g.sys] + ':</b> ' : '') + esc(p.label), L.sign(p.c) + ' mm', p.v.text, p.v.cls); });
    });
    return h + '</div>';
  }
  function renderLookRes() {
    const r = $('sp-lRes'); let h = '';
    if (S.look === 'spanner') {
      const sp = SPANNERS.find((s) => String(s.id) === String(S.lsize));
      if (!sp) { r.innerHTML = '<div class="empty">Pick a spanner.</div>'; return; }
      h += '<h2>Spanner: ' + esc(L.jawText(sp)) + '</h2><div class="jaw"><span class="big">' + esc(fmt(sp.mm)) + ' mm</span><span class="eq">= ' + L.fmtIn(L.mmToIn(sp.mm)) + ' across the jaws</span></div>' + spannerResult(sp.mm) + warnBox;
    } else if (S.look === 'fastener') {
      const list = FASTENERS.filter((x) => x.fam === S.ffam && x.size === S.fsize);
      const main = list.filter((x) => !/flange bolt/.test(x.label)), fl = list.filter((x) => /flange bolt/.test(x.label));
      h += '<h2>' + esc(S.fsize) + ': spanner to use</h2>' + main.map(headResult).join('') +
        (fl.length ? '<details><summary>Hex flange-head bolts (⚠ one source only)</summary>' + fl.map(headResult).join('') + '</details>' : '') + warnBox;
    } else {
      const v = L.parseLength(S.mval, S.munit);
      if (!isFinite(v) || v <= 0) { r.innerHTML = '<div class="empty">Type a measurement above.</div>'; return; }
      h += '<h2>Measured ' + esc(fmt(v)) + ' mm</h2><div class="jaw"><span class="big">' + esc(fmt(v)) + ' mm</span><span class="eq">= ' + L.fmtIn(L.mmToIn(v)) + '</span></div>';
      const could = L.fastenersAt(FASTENERS, v, 0.15);
      h += '<h3>Could be (within 0.15 mm)</h3>';
      if (!could.length) h += '<p class="note">No bolt or nut width within 0.15 mm. Re-measure across the flats, or it is a size not covered.</p>';
      could.forEach((x) => { h += lrow(esc(x.label), esc(fmt(x.mm)) + ' mm', (x.mm - v >= 0 ? '+' : '−') + Math.abs(x.mm - v).toFixed(2) + ' mm from your reading', 'warn'); });
      h += '<h3>Spanners that fit that width' + calcTag + '</h3><p class="note">Spanner minus your reading, closest first, only jaws that are not too small.</p>';
      L.nearestSpanners(SPANNERS, v, [], 1.5).forEach((g) => {
        const fit = g.picks.filter((p) => p.c >= -0.05);
        if (!fit.length) return;
        fit.forEach((p, i) => { const vd = L.verdict(p.c); h += lrow((i === 0 ? '<b>' + L.SYS_NAME[g.sys] + ':</b> ' : '') + esc(p.label), L.sign(p.c) + ' mm', vd.text, vd.cls); });
      });
      h += '<p class="note">A calliper reading is only good to about ±0.1 mm, and worn or plated heads read a little small. Try the spanner on the nut before you pull on it.</p>' + warnBox;
    }
    r.innerHTML = h;
  }
  function renderLook() { renderLookForm(); renderLookRes(); }

  /* ---------- Keys ---------- */
  function keyRows() {
    const q = S.kq.trim().toLowerCase();
    let rows = D.metric.filter((r) => r.key != null || r.torx);
    if (q) {
      const inQ = L.parseInches(q);
      rows = rows.filter((r) => {
        if (/^m/.test(q)) return r.d.toLowerCase().startsWith(q);
        if (/^t\d+$/.test(q)) return r.torx && r.torx.toLowerCase() === q;
        if (/\//.test(q) && isFinite(inQ)) { const mmv = L.inToMm(inQ); return [r.key, r.btn, r.csk].some((x) => x != null && Math.abs(x - mmv) < 0.35); }
        if (/^\d*\.?\d+$/.test(q)) { const v = parseFloat(q); return r.d.toLowerCase() === 'm' + q || [r.key, r.btn, r.csk].some((x) => x === v); }
        return false;
      });
    }
    return rows;
  }
  function renderKeys() {
    const rows = keyRows();
    let h;
    if (!rows.length) h = '<div class="empty">Nothing matches. Try M8, 6 or T30. For a fraction, the closest metric keys are shown (within 0.35 mm).</div>';
    else {
      h = '<table class="rt"><thead><tr><th>Thread</th><th>Cap screw ISO 4762</th><th>Button ISO 7380-1</th><th>Countersunk ISO 10642</th><th>Torx ISO 14579</th></tr></thead><tbody>';
      rows.forEach((r) => {
        const c = (v) => (v == null ? '—' : '<b>' + v + '</b> mm');
        h += '<tr><td class="thr" data-l="Thread">' + esc(r.d) + (r.np ? '<span class="tag gray">2nd choice</span>' : '') + '</td><td class="num" data-l="Cap screw">' + c(r.key) + '</td><td class="num" data-l="Button head">' + c(r.btn) + '</td><td class="num" data-l="Countersunk">' + c(r.csk) + '</td><td class="num" data-l="Torx">' + (r.torx ? '<b>' + r.torx + '</b>' : '—') + '</td></tr>';
      });
      h += '</tbody></table>';
    }
    $('sp-kMetric').innerHTML = h + '<p class="note">Cap screws take a bigger key than button or countersunk screws of the same thread. “—” means no size in the standard fetched. Torx sizes are the ISO 14579 socket numbers.</p>' + cite(['iso4762', 'fasteu', 'iso7380', 'normtorial', 'iso14579', 'westtx']);
    let ih = '<table class="rt"><thead><tr><th>Size</th><th>Threads per inch</th><th>Hex key</th></tr></thead><tbody>';
    D.inchKeys.forEach((r) => { const v = L.inToMm(L.parseInches(r.key)); ih += '<tr><td class="thr" data-l="Size">' + frac(r.size).replace('"', '') + '</td><td data-l="UNC / UNF tpi">' + esc(r.tpi) + '</td><td class="num" data-l="Hex key"><b>' + (/^0\./.test(r.key) ? r.key + ' in' : frac(r.key)) + '</b><span class="sub">' + fmt(v) + ' mm</span></td></tr>'; });
    $('sp-kInch').innerHTML = ih + '</tbody></table><p class="note">Hex-key sizes are the same for the coarse and fine thread of a size. 1-1/8 to 1-1/2 in from one source only.</p>' + cite(['eugene', 'hexfast', 'calibr']);
  }
  function renderKeyFinder() {
    const ch = L.keyChoices();
    const units = [['mm', 'Hex key, mm'], ['in', 'Hex key, inch'], ['t', 'Torx']];
    const list = S.kunit === 'mm' ? ch.mm.map((v) => [String(v), v + ' mm']) : S.kunit === 'in' ? ch.inch.map((v) => [v, /^0\./.test(v) ? v + ' in' : frac(v)]) : ch.torx.map((v) => [v, v]);
    if (!list.find((o) => o[0] === S.ksize)) S.ksize = list[0][0];
    $('sp-kForm').innerHTML = '<div class="row2"><div class="field"><label for="sp-kunit">Key type</label>' + sel('sp-kunit', units, S.kunit) + '</div><div class="field"><label for="sp-ksize">Size</label>' + sel('sp-ksize', list, S.ksize) + '</div></div>';
    let h = '';
    if (S.kunit === 't') {
      const rows = D.metric.filter((r) => r.torx === S.ksize);
      h += '<h3>Fits</h3>' + rows.map((r) => lrow('ISO 14579 Torx cap screw ' + esc(r.d), esc(S.ksize), '', '')).join('');
      h += '<p class="note">Only the ISO 14579 cap-screw Torx sizes are in the tables fetched. Button and countersunk Torx sizes are not covered.</p>';
    } else {
      const mmv = S.kunit === 'mm' ? parseFloat(S.ksize) : L.inToMm(L.parseInches(S.ksize));
      const keys = L.buildKeys();
      const same = keys.filter((k) => Math.abs(k.mm - mmv) <= 0.05);
      h += '<h3>Fits (same size)</h3>' + (same.length ? same.map((k) => lrow(esc(k.label), esc(fmt(k.mm)) + ' mm', '', '')).join('') : '<p class="note">None in the tables.</p>');
      h += '<h3>Closest key in the other system' + calcTag + '</h3><p class="note">Key minus socket. A key that is too big will not go in; one that is too small turns and strips the socket.</p>';
      const near = keys.filter((k) => (S.kunit === 'mm') === (k.type === 'icap') && Math.abs(k.mm - mmv) > 0.05 && Math.abs(k.mm - mmv) <= 1.0).map((k) => Object.assign({ d: L.r2(mmv - k.mm) }, k));
      // key (selected) versus sockets of the other system: d = selected key − socket
      near.sort((a, b) => Math.abs(a.d) - Math.abs(b.d)).slice(0, 8).forEach((k) => { const v = L.keyVerdict(k.d); h += lrow(esc(k.label) + ' <span class="sub">socket ' + fmt(k.mm) + ' mm</span>', L.sign(k.d) + ' mm', v.text, v.cls); });
      if (!near.length) h += '<p class="note">No socket of the other system within 1 mm.</p>';
    }
    $('sp-kRes').innerHTML = h;
  }

  /* ---------- Sources ---------- */
  function renderSources() {
    let h = '<h2>About and sources</h2><p class="note">Every width in this app was read from a table fetched on 8 December 2026 (links below). Nothing is estimated. Where only one source was found, or sources disagree, the row says so with ⚠. Nothing has been checked against the printed standards themselves except where a source below says “public preview”.</p>';
    h += '<h3>How the near-fit helper works</h3><ul class="plain"><li><b>Clearance</b> = spanner width minus head width, both taken from the tables, with 1 in = 25.4 mm. It is simple subtraction, nothing measured.</li>' +
      '<li>Wording: under −0.05 mm too small; −0.05 to +0.10 close fit; up to +0.40 some play; above that loose. These bands are this app’s own rule of thumb, not from a standard. Real heads vary by tolerance, wear and plating.</li>' +
      '<li>Hex keys: key minus socket. Over +0.05 mm too big; −0.10 to +0.05 close; below −0.10 loose.</li></ul>';
    h += '<h3>Good to know</h3><ul class="plain">' +
      '<li><b>ISO vs DIN:</b> M10 16 / 17, M12 18 / 19, M14 21 / 22 and M22 34 / 32 mm. ISO 4014 / 4032 replaced DIN 931 / 934; old stock and old machines are still around. (ISO 4014:2022 preview and the nut datasheets.)</li>' +
      '<li><b>Heavy hex (HV structural):</b> ISO 4775 (1984) gives M12 21 and M20 34 mm. BS EN 14399-4 changed these to M12 22 and M20 32 mm; its own foreword says so. Use the width you measure.</li>' +
      '<li><b>Whitworth:</b> spanners are marked by bolt size. Whitworth hexagons were originally one size larger than BSF; the smaller hexagon spread during WWII and was standardised for both (BS 1083). The original size is still found on older kit. (Wikipedia, BS 1083:1965 scan, EICAC and MLC spanner charts.)</li>' +
      '<li><b>Flange bolting:</b> the “Flange bolting M12–M36” filter just shows threads M12 to M36. Nothing here says which flange uses which bolt.</li></ul>';
    h += '<h3>Not covered, or not sourced</h3><ul class="plain">' + D.gaps.map((g) => '<li>' + esc(g) + '</li>').join('') + '</ul>';
    h += '<h3>⚠ rows</h3><ul class="plain">' +
      D.whit.filter((r) => r.note).map((r) => '<li>Whitworth ' + frac(r.size) + ': ' + esc(r.note) + '</li>').join('') +
      D.ba.filter((r) => r.note).map((r) => '<li>BA ' + r.n + 'BA: ' + esc(r.note) + '</li>').join('') +
      '<li>Hex flange-head bolts (EN 1665, DIN 6921, ISO 4162): one source only.</li><li>Inch hex keys 1-1/8 to 1-1/2 in: one source only.</li></ul>';
    h += '<h3>Sources</h3><ol class="srcs">' + Object.keys(D.sources).map((k) => '<li>' + srcLink(k) + '</li>').join('') + '</ol>';
    $('sp-srcBody').innerHTML = h;
  }

  /* ---------- shell ---------- */
  function setMode(m) {
    S.mode = m; save();
    document.querySelectorAll('#sp-modes button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== m; });
    window.scrollTo(0, 0);
  }
  function setChips(id, attr, val) { document.querySelectorAll('#' + id + ' button').forEach((b) => b.classList.toggle('on', b.dataset[attr] === val)); }

  function init() {
    $('sp-mq').value = S.mq; $('sp-kq').value = S.kq;
    setChips('sp-mChips', 'f', S.mf); setChips('sp-iChips', 'i', S.imp); setChips('sp-lChips', 'l', S.look);
    renderMetric(); renderImp(); renderLook(); renderKeys(); renderKeyFinder(); renderSources();
    document.querySelectorAll('#sp-modes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    $('sp-mq').addEventListener('input', (e) => { S.mq = e.target.value; save(); renderMetric(); });
    $('sp-mChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.mf = b.dataset.f; save(); setChips('sp-mChips', 'f', S.mf); renderMetric(); });
    $('sp-iChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.imp = b.dataset.i; save(); setChips('sp-iChips', 'i', S.imp); renderImp(); });
    $('sp-lChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.look = b.dataset.l; save(); setChips('sp-lChips', 'l', S.look); renderLook(); });
    $('sp-pLook').addEventListener('change', (e) => {
      const id = e.target.id;
      if (id === 'sp-lsys') { S.lsys = e.target.value; S.lsize = ''; renderLookForm(); }
      else if (id === 'sp-lsize') S.lsize = e.target.value;
      else if (id === 'sp-ffam') { S.ffam = e.target.value; S.fsize = ''; renderLookForm(); }
      else if (id === 'sp-fsize') S.fsize = e.target.value;
      else if (id === 'sp-munit') S.munit = e.target.value;
      save(); renderLookRes();
    });
    $('sp-pLook').addEventListener('input', (e) => { if (e.target.id === 'sp-mval') { S.mval = e.target.value; save(); renderLookRes(); } });
    $('sp-kq').addEventListener('input', (e) => { S.kq = e.target.value; save(); renderKeys(); });
    $('sp-pKeys').addEventListener('change', (e) => {
      if (e.target.id === 'sp-kunit') { S.kunit = e.target.value; S.ksize = ''; } else if (e.target.id === 'sp-ksize') S.ksize = e.target.value; else return;
      save(); renderKeyFinder();
    });
    setMode(S.mode);
  }
  root.SpannerUI = { setMode, state: () => S, render: { renderMetric, renderImp, renderLook, renderKeys, renderKeyFinder }, setState: (o) => { Object.assign(S, o); save(); init2(); } };
  function init2() { setChips('sp-mChips', 'f', S.mf); setChips('sp-iChips', 'i', S.imp); setChips('sp-lChips', 'l', S.look); $('sp-mq').value = S.mq; $('sp-kq').value = S.kq; renderMetric(); renderImp(); renderLook(); renderKeys(); renderKeyFinder(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window);
