/* plc-ui.js — screens for PLC Basics (global PlcUI). Storage key: plc.state
 * Tabs and reference cards come from plc-data.js, exercises from exercises.js, the ladder engine from plc-sim.js.
 */
(function () {
  const D = window.PLC_DATA, SIM = window.PlcSim, EXS = window.PLC_EXERCISES || [];
  const W = D.W;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('plc.state', {}) || {};
  S.prog = S.prog || {}; S.done = S.done || {}; S.shown = S.shown || {}; S.hint = S.hint || {};
  const save = () => store.set('plc.state', S);
  const DEF = { sc_lo: '0', sc_hi: '5', sc_unit: 'm', sc_ma: '12', sc_v: '', sc_rmin: '', sc_rmax: '', sc_raw: '' };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const num = (s) => { const t = String(s == null ? '' : s).trim().replace(',', '.'); if (t === '') return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, dp) => (Number.isFinite(v) ? (Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp) : '—');

  // ---------- builders (same pattern as the other apps) ----------
  const lh = (k, label, hint) => '<div class="lh"><label for="plc-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, hint, mode) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" id="plc-' + k + '" data-k="' + k + '" value="' + esc(val(k)) + '"></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const src = (ids) => (ids && ids.length ? '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0]) + '</a>' : ''; }).join(' · ') + '</div>' : '');
  const card = (c) => (c.calc ? CALC[c.calc]() : '<section class="card"><h2>' + c.h + '</h2>' + c.html + src(c.src) + '</section>');
  const page = (key) => D.PAGES[key].map(card).join('');

  // ---------- 4–20 mA scaling calculator ----------
  function scaleResult() {
    const lo = num(val('sc_lo')), hi = num(val('sc_hi')), ma = num(val('sc_ma')), v = num(val('sc_v'));
    const rmin = num(val('sc_rmin')), rmax = num(val('sc_rmax')), raw = num(val('sc_raw'));
    const u = esc(String(val('sc_unit')).trim());
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi === lo) return errb('Enter the range: the value at 4 mA and the value at 20 mA (they must differ).');
    let out = '';
    if (Number.isFinite(ma)) {
      const pct = (ma - 4) / 16 * 100, eu = lo + (ma - 4) / 16 * (hi - lo);
      const items = [['Value at ' + fmt(ma, 2) + ' mA', fmt(eu, 3) + ' ' + u, fmt(pct, 1) + ' % of range']];
      if (Number.isFinite(rmin) && Number.isFinite(rmax) && rmax !== rmin) items.push(['Expected raw count', fmt(rmin + (ma - 4) / 16 * (rmax - rmin), 0), 'for this mA']);
      out += big(items);
      if (ma <= 3.6) out += warn('≤ 3.6 mA: NAMUR NE 43 fault level (broken loop, no supply or transmitter fault). The value above is meaningless.');
      else if (ma >= 21) out += warn('≥ 21 mA: NAMUR NE 43 fault level (transmitter fault or short). The value above is meaningless.');
      else if (ma < 4 || ma > 20) out += warn('Outside 4–20 mA: the instrument is under- or over-range. ' + W + ' Exact limits depend on the transmitter and the PLC card.');
    }
    if (Number.isFinite(v)) {
      const m = 4 + (v - lo) / (hi - lo) * 16;
      out += big([['Current for ' + fmt(v, 3) + ' ' + u, fmt(m, 2) + ' mA', 'what you should measure', 1]]);
      if (m < 4 || m > 20) out += warn('That value is outside the transmitter range.');
    }
    if (Number.isFinite(raw) && Number.isFinite(rmin) && Number.isFinite(rmax) && rmax !== rmin) {
      const eu = lo + (raw - rmin) / (rmax - rmin) * (hi - lo);
      out += big([['Value for raw ' + fmt(raw, 0), fmt(eu, 3) + ' ' + u, 'linear between your raw limits', 1]]);
    }
    if (!out) out = '<p class="muted">Enter a current, a value, or a raw count.</p>';
    out += '<details class="ref"><summary>Working</summary><div class="body"><ol class="steps"><li>Span = top − bottom = ' + fmt(hi - lo, 3) + ' ' + u + '</li><li>Value = bottom + (mA − 4) ÷ 16 × span</li><li>mA = 4 + (value − bottom) ÷ span × 16</li><li>Raw counts scale the same way between your card’s raw min and max.</li></ol></div></details>';
    return out;
  }
  const CALC = {
    scale: () => '<section class="card" data-calc="scale"><h2>Scaling calculator (4–20 mA)</h2>' +
      '<div class="row3">' + inp('sc_lo', 'Value at 4 mA') + inp('sc_hi', 'Value at 20 mA') + inp('sc_unit', 'Units', '', 'text') + '</div>' +
      '<div class="row2">' + inp('sc_ma', 'Measured current (mA)') + inp('sc_v', 'Or a process value') + '</div>' +
      '<details class="ref"><summary>Raw counts (optional)</summary><div class="body"><p class="note">' + W + ' Raw count ranges depend on the analogue card and how it is configured. Read them from the module configuration, don’t guess.</p>' +
      '<div class="row3">' + inp('sc_rmin', 'Raw at 4 mA') + inp('sc_rmax', 'Raw at 20 mA') + inp('sc_raw', 'Raw reading') + '</div></div></details>' +
      '<div class="res" id="plc-res-scale">' + scaleResult() + '</div>' + src(['ne43']) + '</section>',
  };

  // ---------- practice: addresses ----------
  const VIEWS = [['logix', 'Logix tags'], ['rsl', 'RSLogix 500'], ['s7', 'Siemens']];
  const view = () => (VIEWS.some((v) => v[0] === S.view) ? S.view : 'logix');
  const curEx = () => EXS.find((e) => e.id === S.ex) || EXS[0];
  function ioIndex(ex, tag) {
    const d = ex.io.find((x) => x.tag === tag); if (!d) return null;
    return { d: d, n: ex.io.filter((x) => x.kind === d.kind).indexOf(d) };
  }
  const bitAddr = (pre, n) => pre + Math.floor(n / 8) + '.' + (n % 8);
  function addr(ex, ref, v) {
    v = v || view();
    const p = String(ref).split('.'); const tag = p[0], mem = (p[1] || '').toUpperCase();
    if (v === 'logix') return ref;
    const ix = ioIndex(ex, tag); if (!ix) return ref;
    const k = ix.d.kind, n = ix.n;
    if (v === 'rsl') {
      if (k === 'in') return 'I:0/' + n;
      if (k === 'out') return 'O:0/' + n;
      if (k === 'bit') return 'B3:' + Math.floor(n / 16) + '/' + (n % 16);
      const base = (k === 'timer' ? 'T4:' : 'C5:') + n;
      if (!mem) return base;
      return base + (['ACC', 'PRE'].indexOf(mem) >= 0 ? '.' : '/') + mem;
    }
    if (k === 'in') return bitAddr('I', n);
    if (k === 'out') return bitAddr('Q', n);
    if (k === 'bit') return bitAddr('M', n);
    const map = k === 'timer' ? { DN: 'Q', ACC: 'ET', PRE: 'PT', EN: 'IN', TT: 'TT' } : { DN: 'QU', ACC: 'CV', PRE: 'PV', CU: 'CU', CD: 'CD' };
    return '"' + tag + '"' + (mem ? '.' + (map[mem] || mem) : '');
  }
  const opName = (op) => (view() === 's7' && op === 'RTO' ? 'TONR' : op);
  const KIND = { in: 'Input', out: 'Output', bit: 'Internal bit', timer: 'Timer', counter: 'Counter' };
  function ioTable(ex) {
    const rows = ex.io.map((d) => {
      const ix = ioIndex(ex, d.tag);
      const logix = d.kind === 'in' ? 'Local:1:I.Data.' + ix.n : d.kind === 'out' ? 'Local:2:O.Data.' + ix.n : (d.kind === 'timer' ? 'TIMER' : d.kind === 'counter' ? 'COUNTER' : 'BOOL');
      const pre = d.kind === 'timer' ? ' (PRE ' + fmt(d.pre / 1000, 1) + ' s)' : d.kind === 'counter' ? ' (PRE ' + d.pre + ')' : '';
      return '<tr><td class="l"><b>' + esc(d.tag) + '</b><div class="muted">' + esc(d.desc) + pre + '</div></td><td class="l">' + KIND[d.kind] + '</td><td class="l"><span class="code">' + esc(logix) + '</span></td><td class="l"><span class="code">' + esc(addr(ex, d.tag, 'rsl')) + '</span></td><td class="l"><span class="code">' + esc(addr(ex, d.tag, 's7')) + '</span></td></tr>';
    }).join('');
    return '<div class="scroll"><table class="data iot"><thead><tr><th class="l">Tag</th><th class="l">Type</th><th class="l">Logix ' + W + '</th><th class="l">RSLogix 500</th><th class="l">Siemens ' + W + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="note">' + W + ' Logix module tags assume an input card in slot 1 and an output card in slot 2; RSLogix 500 assumes MicroLogix built-in I/O (slot 0). Real projects differ.</p>';
  }

  // ---------- practice: ladder drawing (SVG) ----------
  const WY = 26; // wire height inside each cell
  const tw = (s, f) => String(s).length * (f || 11) * 0.62;
  const isBox = (op) => SIM.TIMERS.indexOf(op) >= 0 || SIM.COUNTERS.indexOf(op) >= 0;
  function boxLines(ex, n, st) {
    const isT = SIM.TIMERS.indexOf(n.op) >= 0;
    const o = st ? (isT ? st.timers[n.tag] : st.counters[n.tag]) : null;
    const d = ex.io.find((x) => x.tag === n.tag);
    const pre = d ? d.pre : 0;
    return [opName(n.op), addr(ex, n.tag), isT ? 'PRE ' + fmt(pre / 1000, 1) + ' s' : 'PRE ' + pre, isT ? 'ACC ' + fmt((o ? o.ACC : 0) / 1000, 1) + ' s' : 'ACC ' + (o ? o.ACC : 0)];
  }
  function measure(ex, s, st) {
    let w = 0, h = 44;
    const items = s.map((n) => {
      if (n.par) {
        const paths = n.par.map((p) => measure(ex, p, st));
        const pw = Math.max.apply(null, paths.map((p) => p.w)) + 24;
        const ph = paths.reduce((a, p) => a + p.h, 0) + (paths.length - 1) * 4;
        return { n: n, w: pw, h: ph, paths: paths };
      }
      if (isBox(n.op)) { const L = boxLines(ex, n, st); return { n: n, w: Math.max(104, Math.max.apply(null, L.map((t) => tw(t, 11))) + 24), h: 78, lines: L }; }
      const label = addr(ex, n.tag);
      const extra = n.op === 'RES' ? 40 : 0;
      return { n: n, w: Math.max(60 + extra / 2, tw(label, 11) + 16, extra + 16), h: 44, label: label };
    });
    items.forEach((i) => { w += i.w; h = Math.max(h, i.h); });
    return { w: w, h: h, items: items };
  }
  const ON = '#1a8a4a', OFF = '#8a97a6';
  const line = (x1, y1, x2, y2, p) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (p ? ON : OFF) + '" stroke-width="' + (p ? 3 : 2) + '"/>';
  function draw(ex, m, x, y, pin, tr, st) {
    let svg = '', p = pin;
    for (const it of m.items) {
      const n = it.n;
      if (n.par) {
        const pathsOut = [];
        let yy = y; const ys = [];
        it.paths.forEach((pm) => {
          ys.push(yy + WY);
          const r = draw(ex, pm, x + 12, yy, p, tr, st);
          svg += line(x, yy + WY, x + 12, yy + WY, p) + r.svg + line(x + 12 + pm.w, yy + WY, x + it.w - 12, yy + WY, r.out) + line(x + it.w - 12, yy + WY, x + it.w, yy + WY, r.out);
          pathsOut.push(r.out); yy += pm.h + 4;
        });
        const out = pathsOut.some(Boolean);
        svg += line(x, ys[0], x, ys[ys.length - 1], p) + line(x + it.w - 12, ys[0], x + it.w - 12, ys[ys.length - 1], out);
        p = out; x += it.w; continue;
      }
      const t = tr && tr[n.i]; const pi = t ? t.pin : false, po = t ? t.pout : false;
      const cx = x + it.w / 2; const truth = st ? SIM.get(st, n.tag) : 0;
      if (isBox(n.op)) {
        const o = st ? (SIM.TIMERS.indexOf(n.op) >= 0 ? st.timers[n.tag] : st.counters[n.tag]) : null;
        const dn = o && o.DN, en = o && (o.EN || o.CU || o.CD) && pi;
        svg += line(x, y + WY, x + 8, y + WY, pi) + line(x + it.w - 8, y + WY, x + it.w, y + WY, po) +
          '<rect x="' + (x + 8) + '" y="' + (y + 4) + '" width="' + (it.w - 16) + '" height="70" rx="4" fill="' + (dn ? '#dff3e6' : '#fff') + '" stroke="' + (en ? ON : '#0b5cad') + '" stroke-width="' + (en ? 2.5 : 1.5) + '"/>';
        it.lines.forEach((L, k) => { svg += '<text x="' + cx + '" y="' + (y + 19 + k * 15) + '" text-anchor="middle" font-size="11"' + (k === 0 ? ' font-weight="700"' : '') + ' fill="#1d2733">' + esc(L) + '</text>'; });
        if (o) svg += '<text x="' + (x + it.w - 12) + '" y="' + (y + 19) + '" text-anchor="end" font-size="9" font-weight="700" fill="' + (dn ? ON : '#5d6b7a') + '">' + (dn ? 'DN' : (o.TT ? 'TT' : '')) + '</text>';
      } else {
        const isC = n.op === 'XIC' || n.op === 'XIO';
        const lit = isC ? (n.op === 'XIC' ? !!truth : !truth) : !!truth;
        const col = lit ? ON : '#1d2733';
        svg += '<text x="' + cx + '" y="' + (y + 11) + '" text-anchor="middle" font-size="11" fill="#1d2733">' + esc(it.label) + '</text>';
        if (isC) {
          svg += line(x, y + WY, cx - 7, y + WY, pi) + line(cx + 7, y + WY, x + it.w, y + WY, po) +
            '<path d="M' + (cx - 7) + ',' + (y + 16) + ' V' + (y + 36) + ' M' + (cx + 7) + ',' + (y + 16) + ' V' + (y + 36) + '" stroke="' + col + '" stroke-width="' + (lit ? 3 : 2) + '"/>' +
            (n.op === 'XIO' ? '<path d="M' + (cx - 9) + ',' + (y + 36) + ' L' + (cx + 9) + ',' + (y + 16) + '" stroke="' + col + '" stroke-width="2"/>' : '');
          if (lit) svg += '<rect x="' + (cx - 5) + '" y="' + (y + 18) + '" width="10" height="16" fill="#dff3e6"/>';
        } else {
          const r = n.op === 'RES' ? 18 : 9;
          svg += line(x, y + WY, cx - r, y + WY, pi) + line(cx + r, y + WY, x + it.w, y + WY, po) +
            '<path d="M' + (cx - r + 4) + ',' + (y + 15) + ' Q' + (cx - r - 3) + ',' + (y + WY) + ' ' + (cx - r + 4) + ',' + (y + 37) + ' M' + (cx + r - 4) + ',' + (y + 15) + ' Q' + (cx + r + 3) + ',' + (y + WY) + ' ' + (cx + r - 4) + ',' + (y + 37) + '" fill="none" stroke="' + col + '" stroke-width="' + (lit ? 3 : 2) + '"/>';
          const letter = n.op === 'OTL' ? (view() === 's7' ? 'S' : 'L') : n.op === 'OTU' ? (view() === 's7' ? 'R' : 'U') : n.op === 'RES' ? 'RES' : '';
          if (letter) svg += '<text x="' + cx + '" y="' + (y + WY + 3.5) + '" text-anchor="middle" font-size="9" font-weight="700" fill="' + col + '">' + letter + '</text>';
          else if (lit) svg += '<circle cx="' + cx + '" cy="' + (y + WY) + '" r="3.5" fill="' + ON + '"/>';
        }
      }
      p = po; x += it.w;
    }
    return { svg: svg, out: p };
  }
  function rungSvg(ex, tree, tr, st, err) {
    if (!tree) {
      return '<svg class="lad" width="300" height="44" viewBox="0 0 300 44"><line x1="4" y1="0" x2="4" y2="44" stroke="#1d2733" stroke-width="3"/><line x1="296" y1="0" x2="296" y2="44" stroke="#1d2733" stroke-width="3"/><text x="150" y="26" text-anchor="middle" font-size="11" fill="#5d6b7a">' + (err === 'Empty rung' ? 'empty rung: add instructions below' : 'incomplete rung') + '</text></svg>';
    }
    const m = measure(ex, tree, st);
    const W2 = Math.max(300, m.w + 34), H = m.h + 6;
    const r = draw(ex, m, 10, 3, true, tr, st);
    return '<svg class="lad" width="' + W2 + '" height="' + H + '" viewBox="0 0 ' + W2 + ' ' + H + '">' +
      '<line x1="4" y1="0" x2="4" y2="' + H + '" stroke="#1d2733" stroke-width="3"/><line x1="' + (W2 - 4) + '" y1="0" x2="' + (W2 - 4) + '" y2="' + H + '" stroke="#1d2733" stroke-width="3"/>' +
      line(4, 3 + WY, 10, 3 + WY, true) + r.svg + line(10 + m.w, 3 + WY, W2 - 4, 3 + WY, r.out) + '</svg>';
  }

  // ---------- practice: program state ----------
  let sim = null, compiled = null, traces = [], tick = null, pendingOp = null, armed = null, lastSig = '';
  const prog = (ex) => { if (!S.prog[ex.id] || !S.prog[ex.id].length) S.prog[ex.id] = [[]]; return S.prog[ex.id]; };
  function cur(ex) {
    const P = prog(ex); S.cur = S.cur || {};
    let c = S.cur[ex.id]; if (!c || c.r >= P.length) c = S.cur[ex.id] = { r: 0, p: P[0].length };
    if (c.p > P[c.r].length) c.p = P[c.r].length; return c;
  }
  function recompile(ex) { compiled = SIM.compile(prog(ex)); }
  function newSim(ex) { sim = SIM.create(ex.io); recompile(ex); traces = []; SIM.scan(sim, compiled, 100, traces); lastSig = ''; }
  const sig = () => JSON.stringify([sim.tags, sim.timers, sim.counters]);
  function tokLabel(ex, t) {
    if (t === 'BST') return 'BST ┬'; if (t === 'NXB') return 'NXB ├'; if (t === 'BND') return 'BND ┴';
    const k = SIM.splitTok(t); return opName(k.op) + ' ' + addr(ex, k.tag);
  }
  function operands(ex, op) {
    const T = ex.io.filter((d) => d.kind === 'timer').map((d) => d.tag), C = ex.io.filter((d) => d.kind === 'counter').map((d) => d.tag);
    const bits = ex.io.filter((d) => d.kind === 'in' || d.kind === 'out' || d.kind === 'bit').map((d) => d.tag);
    if (op === 'XIC' || op === 'XIO') return bits.concat(T.map((t) => t + '.DN'), T.map((t) => t + '.TT'), T.map((t) => t + '.EN'), C.map((t) => t + '.DN'));
    if (op === 'OTE' || op === 'OTL' || op === 'OTU') return ex.io.filter((d) => d.kind === 'out' || d.kind === 'bit').map((d) => d.tag);
    if (SIM.TIMERS.indexOf(op) >= 0) return T;
    if (SIM.COUNTERS.indexOf(op) >= 0) return C;
    if (op === 'RES') return T.concat(C);
    return [];
  }
  const PALETTE = ['XIC', 'XIO', 'OTE', 'OTL', 'OTU', 'TON', 'TOF', 'RTO', 'CTU', 'CTD', 'RES', 'BST', 'NXB', 'BND'];
  const TIP = { XIC: 'Examine if closed (bit = 1)', XIO: 'Examine if open (bit = 0)', OTE: 'Output energise', OTL: 'Latch', OTU: 'Unlatch', TON: 'On-delay timer', TOF: 'Off-delay timer', RTO: 'Retentive timer', CTU: 'Count up', CTD: 'Count down', RES: 'Reset timer/counter', BST: 'Branch start', NXB: 'Next branch path', BND: 'Branch end' };

  function rungsHtml(ex) {
    const P = prog(ex), c = cur(ex);
    return P.map((toks, r) => {
      const sel = r === c.r; const err = compiled.errors[r];
      let chips = '';
      if (sel) {
        chips = '<div class="chips">' + '<button type="button" class="chip start' + (c.p === 0 ? ' at' : '') + '" data-chip="0" aria-label="Cursor to start">◂</button>' +
          toks.map((t, i) => '<button type="button" class="chip' + (/^(BST|NXB|BND)$/.test(t) ? ' br' : '') + (c.p === i + 1 ? ' at' : '') + '" data-chip="' + (i + 1) + '">' + esc(tokLabel(ex, t)) + '</button>').join('') + '</div>';
      }
      const txt = toks.length ? toks.map((t) => { const k = SIM.splitTok(t); const d = ex.io.find((x) => x.tag === k.tag); return (SIM.TIMERS.indexOf(k.op) >= 0 || SIM.COUNTERS.indexOf(k.op) >= 0) && d ? k.op + '(' + k.tag + ',' + d.pre + ',0)' : t; }).join(' ') : '';
      return '<div class="rung' + (sel ? ' sel' : '') + '" data-rung="' + r + '"><div class="rh"><span class="rn">Rung ' + r + '</span>' + (sel ? '<span class="pill">editing</span>' : '<button type="button" class="mini" data-selrung="' + r + '">Edit</button>') + '</div>' +
        '<div class="scroll ladbox" id="plc-lad-' + r + '">' + rungSvg(ex, compiled.rungs[r], traces[r], sim, err) + '</div>' +
        (txt ? '<div class="ntext"><span class="code">' + esc(txt) + '</span></div>' : '') +
        (err && err !== 'Empty rung' ? '<div class="note bad">Not finished: ' + esc(err) + '</div>' : '') + chips + '</div>';
    }).join('');
  }
  function paletteHtml(ex) {
    if (pendingOp) {
      const ops = operands(ex, pendingOp);
      return '<div class="pal-h"><b>' + pendingOp + '</b>: ' + TIP[pendingOp] + '. Pick the tag:</div><div class="opnd">' +
        (ops.length ? ops.map((o) => '<button type="button" data-opnd="' + esc(o) + '"><span>' + esc(addr(ex, o)) + '</span>' + (view() !== 'logix' ? '<small>' + esc(o) + '</small>' : '') + '</button>').join('') : '<p class="muted">This exercise has no tags of that type.</p>') +
        '</div><button type="button" class="btn" data-act="cancel">Cancel</button>';
    }
    return '<div class="pal">' + PALETTE.map((o) => '<button type="button" data-op="' + o + '" title="' + TIP[o] + '">' + opName(o) + '</button>').join('') + '</div>' +
      '<div class="edrow"><button type="button" class="btn" data-act="left" aria-label="Cursor left">◀</button><button type="button" class="btn" data-act="right" aria-label="Cursor right">▶</button><button type="button" class="btn" data-act="del">⌫ Delete</button></div>' +
      '<div class="edrow"><button type="button" class="btn" data-act="addrung">+ Rung</button><button type="button" class="btn" data-act="delrung">Delete rung</button><button type="button" class="btn" data-act="clear">' + (armed === 'clear' ? 'Tap again' : 'Clear all') + '</button></div>';
  }
  function liveHtml(ex) {
    const ins = ex.io.filter((d) => d.kind === 'in');
    const others = ex.io.filter((d) => d.kind !== 'in');
    return '<div class="togs">' + ins.map((d) => '<button type="button" class="tog" data-tog="' + esc(d.tag) + '" data-live="' + esc(d.tag) + '"><span class="tn">' + esc(addr(ex, d.tag)) + '</span><span class="ts">' + esc(d.desc) + '</span><span class="tv"></span></button>').join('') + '</div>' +
      '<div class="lives">' + others.map((d) => '<div class="lv" data-live="' + esc(d.tag) + '"><span class="tn">' + esc(addr(ex, d.tag)) + '</span><span class="ts">' + esc(d.desc) + '</span><span class="tv"></span></div>').join('') + '</div>';
  }
  function updateLive() {
    const ex = curEx(); if (!sim) return;
    document.querySelectorAll('#plc-main [data-live]').forEach((el) => {
      const tag = el.dataset.live; const d = ex.io.find((x) => x.tag === tag); if (!d) return;
      let txt = '', on = false;
      if (d.kind === 'timer') { const t = sim.timers[tag]; on = !!t.DN; txt = fmt(t.ACC / 1000, 1) + ' / ' + fmt(t.PRE / 1000, 1) + ' s' + (t.EN ? ' · EN' : '') + (t.TT ? ' · TT' : '') + (t.DN ? ' · DN' : ''); }
      else if (d.kind === 'counter') { const t = sim.counters[tag]; on = !!t.DN; txt = t.ACC + ' / ' + t.PRE + (t.DN ? ' · DN' : ''); }
      else { on = !!sim.tags[tag]; txt = on ? 'ON' : 'OFF'; }
      el.classList.toggle('on', on); const tv = el.querySelector('.tv'); if (tv.textContent !== txt) tv.textContent = txt;
    });
  }
  function updateLadders() {
    const ex = curEx(); if (!sim) return;
    const s = sig() + JSON.stringify(traces); if (s === lastSig) return; lastSig = s;
    compiled.rungs.forEach((tree, r) => { const el = $('plc-lad-' + r); if (el) el.innerHTML = rungSvg(ex, tree, traces[r], sim, compiled.errors[r]); });
  }
  function startTick() {
    stopTick();
    tick = setInterval(() => { if (S.tab !== 'practice' || !sim) return; traces = []; SIM.scan(sim, compiled, 100, traces); updateLadders(); updateLive(); }, 100);
  }
  function stopTick() { if (tick) clearInterval(tick); tick = null; }

  function practice() {
    const ex = curEx();
    if (!sim || sim.io !== ex.io) newSim(ex); else recompile(ex);
    const passed = EXS.filter((e) => S.done[e.id]).length;
    const list = '<section class="card"><h2>Exercises</h2><p class="muted">Passed ' + passed + ' of ' + EXS.length + '. Progress is saved on this phone.</p><div class="exlist">' +
      EXS.map((e) => '<button type="button" class="ex' + (e.id === ex.id ? ' on' : '') + '" data-ex="' + e.id + '"><span class="et">' + esc(e.title) + '</span><span class="lvl l-' + e.level + '">' + e.level + '</span>' + (S.done[e.id] ? '<span class="tick">✓ passed' + (S.shown[e.id] ? ' (after answer)' : '') + '</span>' : '') + '</button>').join('') + '</div>' +
      '<p class="note">More exercises coming: duty rotation, assist pump, run-hours with RTO, and analogue level control.</p>' +
      '<button type="button" class="btn" data-act="resetprog">' + (armed === 'resetprog' ? 'Tap again to clear all progress' : 'Reset progress') + '</button></section>';
    const seg = '<div class="seg" role="group" aria-label="Address style">' + VIEWS.map((v) => '<button type="button" data-view="' + v[0] + '"' + (v[0] === view() ? ' class="on"' : '') + '>' + v[1] + '</button>').join('') + '</div>';
    const brief = '<section class="card"><h2>' + esc(ex.title) + ' <span class="lvl l-' + ex.level + '">' + ex.level + '</span></h2><p>' + ex.brief + '</p>' +
      '<details class="ref"><summary>I/O list and addresses</summary><div class="body">' + ioTable(ex) + '</div></details></section>';
    const editor = '<section class="card"><h2>Ladder</h2>' + seg + '<p class="note">Build rungs from the buttons: choose an instruction, then its tag. It goes in at the cursor (the highlighted chip). Green shows power flow and true instructions, live.</p>' +
      '<div id="plc-rungs">' + rungsHtml(ex) + '</div><div id="plc-pal">' + paletteHtml(ex) + '</div></section>';
    const live = '<section class="card"><h2>Inputs and live status</h2><p class="note">Tap an input to switch it. Inputs that start ON are normally closed devices.</p><div id="plc-live">' + liveHtml(ex) + '</div>' +
      '<button type="button" class="btn" data-act="resetio">Reset I/O and timers</button></section>';
    const chk = '<section class="card"><h2>Check</h2><div class="edrow"><button type="button" class="btn pri" data-act="check">Check my rungs</button><button type="button" class="btn" data-act="answer">' + (armed === 'answer' ? 'Tap again: replaces your rungs' : 'Show answer') + '</button></div><div id="plc-check">' + (S.lastCheck && S.lastCheck.id === ex.id ? S.lastCheck.html : '') + '</div></section>';
    setTimeout(() => { updateLive(); startTick(); }, 0);
    return list + brief + editor + live + chk;
  }
  function refreshEditor() {
    const ex = curEx(); recompile(ex); lastSig = '';
    $('plc-rungs').innerHTML = rungsHtml(ex); $('plc-pal').innerHTML = paletteHtml(ex);
  }
  function runCheck() {
    const ex = curEx(); const r = SIM.check(ex, prog(ex));
    let html = '';
    if (r.pass) { S.done[ex.id] = true; S.hint[ex.id] = 0; html = '<div class="okbox"><b>Pass.</b> Every test step behaved as the brief asks.</div>'; }
    else {
      const h = S.hint[ex.id] || 0; S.hint[ex.id] = h + 1;
      html = '<div class="errbox"><b>Not yet.</b> ' + (r.errors.length ? esc(r.errors.join('; ')) : 'Some steps did not behave as expected.') + '</div>' +
        (ex.hints.length ? '<div class="warnbox"><b>Hint ' + (Math.min(h, ex.hints.length - 1) + 1) + ' of ' + ex.hints.length + ':</b> ' + esc(ex.hints[Math.min(h, ex.hints.length - 1)]) + '</div>' : '');
    }
    if (r.results.length) html += '<ol class="steps tests">' + r.results.map((x, i) => '<li class="' + (x.ok ? 'pass' : 'fail') + '">' + (x.ok ? '✓ ' : '✗ ') + esc(x.why || 'Step ' + (i + 1)) + (x.ok ? '' : '<div class="muted">' + esc(x.bad.join('; ')) + '</div>') + '</li>').join('') + '</ol>';
    if (r.pass && ex.explain) html += '<p class="note">' + ex.explain + '</p>';
    S.lastCheck = { id: ex.id, html: html }; save();
    return html;
  }
  function handlePractice(e) {
    const ex = curEx();
    const b = e.target.closest('button'); if (!b || !b.closest('#plc-main')) return false;
    const P = prog(ex), c = cur(ex);
    const keepArm = b.dataset.act && b.dataset.act === armed;
    if (b.dataset.ex) { S.ex = b.dataset.ex; pendingOp = null; armed = null; sim = null; save(); render(); return true; }
    if (b.dataset.view) { S.view = b.dataset.view; save(); render(); return true; }
    if (b.dataset.tog) { const t = b.dataset.tog; SIM.setTag(sim, t, !sim.tags[t]); updateLive(); return true; }
    if (b.dataset.selrung) { c.r = +b.dataset.selrung; c.p = P[c.r].length; pendingOp = null; save(); refreshEditor(); return true; }
    if (b.dataset.chip !== undefined) { c.p = +b.dataset.chip; save(); refreshEditor(); return true; }
    if (b.dataset.op) {
      const op = b.dataset.op;
      if (op === 'BST' || op === 'NXB' || op === 'BND') { P[c.r].splice(c.p, 0, op); c.p++; save(); refreshEditor(); return true; }
      pendingOp = op; refreshEditor(); return true;
    }
    if (b.dataset.opnd) { P[c.r].splice(c.p, 0, pendingOp + '(' + b.dataset.opnd + ')'); c.p++; pendingOp = null; save(); refreshEditor(); return true; }
    const a = b.dataset.act; if (!a) return false;
    if (!keepArm) armed = null;
    if (a === 'cancel') pendingOp = null;
    else if (a === 'left') c.p = Math.max(0, c.p - 1);
    else if (a === 'right') c.p = Math.min(P[c.r].length, c.p + 1);
    else if (a === 'del') { if (c.p > 0) { P[c.r].splice(c.p - 1, 1); c.p--; } }
    else if (a === 'addrung') { P.splice(c.r + 1, 0, []); c.r++; c.p = 0; }
    else if (a === 'delrung') { if (P.length > 1) { P.splice(c.r, 1); c.r = Math.max(0, c.r - 1); } else P[0] = []; c.p = P[c.r].length; }
    else if (a === 'clear') { if (armed === 'clear') { S.prog[ex.id] = [[]]; S.cur[ex.id] = { r: 0, p: 0 }; armed = null; } else armed = 'clear'; }
    else if (a === 'resetio') { newSim(ex); updateLive(); updateLadders(); return true; }
    else if (a === 'check') { $('plc-check').innerHTML = runCheck(); return true; }
    else if (a === 'answer') {
      if (armed === 'answer') { S.prog[ex.id] = ex.answer.map((t) => SIM.tokenize(t)); S.cur[ex.id] = { r: 0, p: S.prog[ex.id][0].length }; S.shown[ex.id] = true; armed = null; save(); newSim(ex); render(); return true; }
      armed = 'answer'; render(); return true;
    }
    else if (a === 'resetprog') {
      if (armed === 'resetprog') { S.done = {}; S.shown = {}; S.hint = {}; S.lastCheck = null; armed = null; save(); render(); return true; }
      armed = 'resetprog'; render(); return true;
    }
    save(); refreshEditor(); return true;
  }

  // ---------- other tabs ----------
  function glossary() {
    return '<section class="card"><h2>Glossary</h2><dl class="gl">' + D.GLOSS.map((g) => '<dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd>').join('') + '</dl></section>';
  }
  function sources() {
    return '<section class="card"><h2>Sources</h2><p class="note">Opened and read in December 2026 unless noted. Free training from Rockwell Automation, Siemens SCE, AutomationDirect, PLC Academy, RealPars and PLCopen shaped how topics are taught here; the wording and exercises are our own, not copied. ⚠ marks things that vary by maker, model, version or site.</p><ol class="srcs">' +
      D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>' + esc(s.t) + '</b><br><a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.u) + '</a><div class="muted">' + esc(s.n) + '</div></li>').join('') + '</ol></section>';
  }
  const TABS = [['basics', 'Basics', () => page('basics')], ['hardware', 'Hardware', () => page('hardware')], ['address', 'Address', () => page('address')], ['languages', 'Language', () => page('languages')], ['water', 'Water', () => page('water')],
    ['safety', 'Safety', () => page('safety')], ['faults', 'Faults', () => page('faults')], ['practice', 'Practice', practice], ['glossary', 'Glossary', glossary], ['sources', 'Sources', sources]];
  function current() { return TABS.find((x) => x[0] === S.tab) || TABS[0]; }
  function renderNav() {
    const c = current();
    $('plc-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === c[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
  }
  function wetwellHandoffCard() {
    let h = null;
    try { h = JSON.parse(localStorage.getItem('wetwell.plcHandoff') || 'null'); } catch (e) { h = null; }
    if (!h || h.schema !== 'wetwell-plc-handoff-v1') return '';
    const row = (k, v) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>';
    return '<section class="card"><h2>Wet-well settings handoff</h2><p class="note">Imported from Wet-Well &amp; Pumping Station Builder. Settings only — not ladder logic. ' + esc(h.note || '') + '</p><table class="iot"><tbody>' +
      row('Sensor', h.sensor) + row('Backup floats', h.backupFloats ? 'yes' : 'no') +
      row('Stop (m above invert)', h.stopM) + row('Duty start (m)', h.dutyStartM) +
      row('Assist start (m)', h.assistStartM) + row('High-level alarm (m)', h.highLevelAlarmM) +
      row('Low-level cut-out (m)', h.lowLevelCutOutM) + row('Pumps', h.pumpCount) +
      row('Rotation', h.rotation) + row('Starts/hour limit', h.startsPerHourLimit + ' ⚠') +
      '</tbody></table><p class="note"><label class="btn">Import handoff JSON<input id="plc-ww-file" type="file" accept="application/json,.json" hidden></label></p></section>';
  }
  function render() { renderNav(); if (current()[0] !== 'practice') stopTick(); $('plc-main').innerHTML = (current()[0] === 'water' ? wetwellHandoffCard() : '') + current()[2](); }
  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('#plc-nav button, a[data-tab]');
      if (t) { e.preventDefault(); S.tab = t.dataset.tab; armed = null; pendingOp = null; save(); render(); window.scrollTo(0, 0); return; }
      const sl = e.target.closest('[data-src]');
      if (sl) { e.preventDefault(); S.tab = 'sources'; save(); render(); const el = $('src-' + sl.dataset.src); if (el) el.scrollIntoView({ block: 'center' }); return; }
      if (S.tab === 'practice') handlePractice(e);
    });
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'plc-ww-file') {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const obj = JSON.parse(reader.result);
            if (!obj || obj.schema !== 'wetwell-plc-handoff-v1') return;
            localStorage.setItem('wetwell.plcHandoff', JSON.stringify(obj));
            render();
          } catch (err) { /* ignore bad file */ }
        };
        reader.readAsText(file);
      }
    });
    document.addEventListener('input', (e) => {
      const k = e.target.dataset && e.target.dataset.k; if (!k) return;
      S[k] = e.target.value; save(); const r = $('plc-res-scale'); if (r) r.innerHTML = scaleResult();
    });
    render();
  }
  window.PlcUI = { init, _check: runCheck };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
