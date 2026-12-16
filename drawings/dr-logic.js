/* dr-logic.js — pure functions for Drawings (global DrLogic): ISA tag decoder, cut length, search, quiz builder. No DOM. */
(function () {
  const D = window.DR_DATA;
  const num = (s) => { if (s === null || s === undefined) return NaN; const t = String(s).trim().replace(',', '.'); if (!t) return NaN; const v = Number(t); return Number.isFinite(v) ? v : NaN; };
  const fmt = (v, dp) => { if (!Number.isFinite(v)) return '—'; const d = dp === undefined ? 1 : dp; return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const COLS = ['Measured variable', 'Variable modifier', 'Readout / passive', 'Output / active', 'Function modifier'];
  const VAR_MODS = { D: 1, F: 1, J: 1, K: 1, Q: 1 }; // letters read as a variable modifier when in 2nd place

  // Split a tag such as "1-FIT-101A" into prefix, letters, loop number and suffix.
  function split(tag) {
    const t = String(tag || '').toUpperCase().replace(/\s+/g, '');
    const m = t.match(/^(?:([0-9]+)[-_.\/]?)?([A-Z]{1,6})[-_.\/]?([0-9]+)?([A-Z]{0,2})$/);
    if (!m) return null;
    return { prefix: m[1] || '', letters: m[2], loop: m[3] || '', suffix: m[4] || '' };
  }

  // Decode the letters per ISA-5.1 (2009 letter table). Returns parts with the column used and its meaning.
  function decode(tag) {
    const sp = split(tag);
    if (!sp) return { ok: false, error: 'Type the tag letters, e.g. FIT, LSH or PDT-101.' };
    const L = sp.letters.split('');
    const parts = [], flags = [];
    const first = L[0];
    if (!D.LETTERS[first]) return { ok: false, error: 'Unknown letter.' };
    parts.push({ l: first, col: 0, m: D.LETTERS[first][0] });
    if (/User’s choice/.test(D.LETTERS[first][0])) flags.push('“' + first + '” as a first letter is a user’s choice letter: its meaning is set on the drawing legend.');
    let i = 1, fnSeen = false;
    // variable modifier (2nd letter only)
    if (L.length > 2 || (L[1] && VAR_MODS[L[1]] && L[1] !== 'Q')) {
      const c = L[1];
      if (c && VAR_MODS[c]) { parts.push({ l: c, col: 1, m: D.LETTERS[c][1] }); i = 2; }
      else if (c === 'S' && 'FPT'.includes(first) && (L[2] === 'V' || L[2] === 'E')) { parts.push({ l: 'S', col: 1, m: 'Safety' }); i = 2; }
    }
    if (L[1] === 'Q' && i === 1) { parts.push({ l: 'Q', col: 1, m: 'Integrate, totalise' }); i = 2; }
    for (; i < L.length; i++) {
      const c = L[i], row = D.LETTERS[c], prev = L[i - 1];
      if (!row) { parts.push({ l: c, col: -1, m: '?' }); continue; }
      let col = -1;
      if ('HLM'.includes(c) && fnSeen) col = 4;                        // high / low / middle after a function
      else if ((c === 'O' || c === 'C') && prev === 'S' && fnSeen) col = 4; // ZSO / ZSC: switch open / closed
      else if (c === 'D' && fnSeen) col = 4;                            // deviation
      else if (row[3] && (c !== 'L')) col = 3;                         // output / active
      else if (row[2]) col = 2;                                        // readout / passive
      else if (row[4]) col = 4;
      if (col === 3 && row[2] && !'CSTVYZKU'.includes(c)) col = 2;
      parts.push({ l: c, col, m: col >= 0 ? row[col] : '?' });
      if (col === 2 || col === 3) fnSeen = true;
      if (/User’s choice/.test(col >= 0 ? row[col] : '')) flags.push('“' + c + '” here is a user’s choice letter: see the legend.');
    }
    if (parts.some((p) => p.m === '?' || !p.m)) flags.push('One or more letters do not fit the ISA table in that position. Company schemes sometimes differ: check the legend.');
    if (sp.letters === 'DO') flags.push('On UK water drawings “DO” usually means dissolved oxygen. In ISA terms a DO probe is an analyser (A…, e.g. AIT) with “DO” written beside the bubble.');
    // plain-English name, e.g. FIT = flow indicating transmitter
    const ADJ = { I: 'indicating', R: 'recording', C: 'control', T: 'transmitting', A: 'alarm', S: 'switch', E: 'element', G: 'gauge', Y: 'relay', Q: 'totalising', K: 'control station', U: 'multifunction', V: 'valve', Z: 'actuator', W: 'well', L: 'light', O: 'orifice', P: 'test point', X: 'unclassified' };
    const NOUN = { I: 'indicator', R: 'recorder', C: 'controller', T: 'transmitter', A: 'alarm', S: 'switch', E: 'element (sensor)', G: 'gauge / glass', Y: 'relay / converter', Q: 'totaliser', K: 'control station', U: 'multifunction device', V: 'valve', Z: 'actuator / final element', W: 'well / probe', L: 'light', O: 'orifice / restriction', P: 'test point', X: 'device (unclassified)', B: 'device (user’s choice)', N: 'device (user’s choice)' };
    const VMOD = { D: 'differential', F: 'ratio', J: 'scanning', K: 'rate-of-change', Q: 'totalising', S: 'safety' };
    const FMOD = { H: 'high', L: 'low', M: 'middle', O: 'open', C: 'closed', D: 'deviation', R: 'run', S: 'stop' };
    let v = D.LETTERS[first][0].split(',')[0].split(' (')[0];
    const vm = parts.filter((p) => p.col === 1).map((p) => VMOD[p.l] || p.m.toLowerCase());
    if (vm[0] === 'differential') v = 'Differential ' + v.toLowerCase(); else if (vm.length) v = v + ' ' + vm.join(' ');
    const fnp = parts.filter((p) => p.col === 2 || p.col === 3);
    const fn = fnp.map((p, k) => (k === fnp.length - 1 ? (NOUN[p.l] || p.m.toLowerCase()) : (ADJ[p.l] || p.m.toLowerCase())));
    const fm = parts.filter((p) => p.col === 4).map((p) => FMOD[p.l] || p.m.toLowerCase());
    let name = v + (fn.length ? ' ' + fn.join(' ') : '') + (fm.length ? ', ' + fm.join('-') : '');
    if (sp.letters === 'XV') name += ' (usually an on-off valve)';
    name = name.charAt(0).toUpperCase() + name.slice(1);
    return { ok: true, sp, parts, name, flags, cols: COLS };
  }

  // Pipe Ref rule: cut = iso dimension − take-out A − take-out B − root gap × number of butt welds (+ field extra)
  function cutLength(dim, toA, toB, gap, welds, extra) {
    const v = dim - (toA || 0) - (toB || 0) - (gap || 0) * (welds || 0) + (extra || 0);
    return v;
  }

  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9&]+/g, ' ').trim();
  function searchSymbols(q, cat) {
    const n = norm(q);
    return D.SYMBOLS.filter((s) => (cat === 'all' || !cat || s.cat === cat) && (!n || n.split(' ').every((w) => norm(s.n + ' ' + s.k + ' ' + s.std).includes(w))));
  }
  function searchGlossary(q) {
    const n = norm(q);
    if (!n) return D.GLOSSARY;
    const exact = [], rest = [];
    D.GLOSSARY.forEach((g) => {
      const a = norm(g[0]);
      if (a === n || a.split(' ').includes(n)) exact.push(g);
      else if (norm(g[0] + ' ' + g[1] + ' ' + g[2]).includes(n)) rest.push(g);
    });
    return exact.concat(rest);
  }

  // Quiz: kind 'sym' (pick the name for a drawn symbol) or 'tag' (pick the meaning of tag letters). rnd = () => [0,1)
  function shuffle(a, rnd) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function makeQuestion(kind, rnd) {
    rnd = rnd || Math.random;
    if (kind === 'sym') {
      const s = D.SYMBOLS[Math.floor(rnd() * D.SYMBOLS.length)];
      const same = D.SYMBOLS.filter((x) => x.cat === s.cat && x.id !== s.id && x.n.split(' (')[0] !== s.n.split(' (')[0]);
      const other = D.SYMBOLS.filter((x) => x.cat !== s.cat);
      const pool = shuffle(same, rnd).concat(shuffle(other, rnd));
      const opts = [s.n]; for (const x of pool) { if (opts.length >= 4) break; if (!opts.includes(x.n)) opts.push(x.n); }
      return { kind, id: s.id, prompt: 'Which symbol is this?', answer: s.n, options: shuffle(opts, rnd), src: s.src };
    }
    const tags = D.TAG_EXAMPLES.filter((t) => t !== 'DO');
    const t = tags[Math.floor(rnd() * tags.length)];
    const ans = decode(t).name;
    const opts = [ans];
    for (const x of shuffle(tags, rnd)) { if (opts.length >= 4) break; const nm = decode(x).name; if (!opts.includes(nm)) opts.push(nm); }
    return { kind, tag: t, prompt: 'What is a ' + t + '?', answer: ans, options: shuffle(opts, rnd), src: ['ISAWIKI'] };
  }

  window.DrLogic = { num, fmt, split, decode, cutLength, searchSymbols, searchGlossary, makeQuestion, COLS };
})();
