/* plc-sim.js — generic ladder simulator engine for PLC Basics (global PlcSim; also works in Node for tests).
 * Rungs are written as Allen-Bradley-style neutral text, e.g.
 *   BST XIC(Start_PB) NXB XIC(Motor_Run) BND XIC(Stop_PB) OTE(Motor_Run)
 * Supported: XIC XIO OTE OTL OTU TON TOF RTO CTU CTD RES and branches BST / NXB / BND.
 * Nothing here knows about any exercise: an exercise is just data (see exercises.js).
 */
(function (root) {
  const COND = ['XIC', 'XIO'];
  const OUTS = ['OTE', 'OTL', 'OTU', 'TON', 'TOF', 'RTO', 'CTU', 'CTD', 'RES'];
  const TIMERS = ['TON', 'TOF', 'RTO'];
  const COUNTERS = ['CTU', 'CTD'];
  const ALL = COND.concat(OUTS);

  // ---- text <-> tokens ----
  function tokenize(text) {
    const out = []; const re = /([A-Z]{3})(?:\(([^)]*)\))?/g; let m;
    const src = String(text || '');
    while ((m = re.exec(src.replace(/;/g, ' ')))) {
      const op = m[1];
      if (op === 'BST' || op === 'NXB' || op === 'BND') { out.push(op); continue; }
      if (ALL.indexOf(op) < 0) continue;
      const tag = (m[2] || '').split(',')[0].trim();
      out.push(op + '(' + tag + ')');
    }
    return out;
  }
  function splitTok(t) { const m = /^([A-Z]{3})(?:\((.*)\))?$/.exec(t); return m ? { op: m[1], tag: m[2] || '' } : { op: t, tag: '' }; }

  // ---- parse tokens into a tree: seq = [node], node = {op,tag,i} | {par:[seq,...]} ----
  function parse(tokens) {
    let i = 0;
    function seq(inBranch) {
      const s = [];
      while (i < tokens.length) {
        const t = tokens[i];
        if (t === 'NXB' || t === 'BND') { if (!inBranch) throw new Error(t + ' without an open BST'); return s; }
        if (t === 'BST') {
          i++; const paths = [seq(true)];
          while (tokens[i] === 'NXB') { i++; paths.push(seq(true)); }
          if (tokens[i] !== 'BND') throw new Error('Branch not closed: add BND');
          i++;
          if (paths.length < 2) throw new Error('A branch needs at least two paths: add NXB');
          if (paths.some((p) => !p.length)) throw new Error('A branch path is empty');
          s.push({ par: paths }); continue;
        }
        const k = splitTok(t);
        if (ALL.indexOf(k.op) < 0) throw new Error('Unknown instruction ' + k.op);
        if (!k.tag) throw new Error(k.op + ' needs a tag');
        s.push({ op: k.op, tag: k.tag, i: i }); i++;
      }
      if (inBranch) throw new Error('Branch not closed: add BND');
      return s;
    }
    const tree = seq(false);
    if (!tree.length) throw new Error('Empty rung');
    if (!hasOutput(tree)) throw new Error('A rung must end with an output instruction (OTE, OTL, OTU, TON, CTU, RES …)');
    return tree;
  }
  function hasOutput(s) { return s.some((n) => (n.par ? n.par.some(hasOutput) : OUTS.indexOf(n.op) >= 0)); }

  // ---- machine state ----
  function create(io) {
    const st = { tags: {}, timers: {}, counters: {}, io: io || [], first: true };
    reset(st); return st;
  }
  function reset(st) {
    st.tags = {}; st.timers = {}; st.counters = {}; st.first = true;
    for (const d of st.io) {
      if (d.kind === 'timer') st.timers[d.tag] = { PRE: d.pre || 0, ACC: 0, EN: 0, TT: 0, DN: 0 };
      else if (d.kind === 'counter') st.counters[d.tag] = { PRE: d.pre || 0, ACC: 0, CU: 1, CD: 1, DN: 0, OV: 0, UN: 0 };
      else st.tags[d.tag] = d.init ? 1 : 0;
    }
    return st;
  }
  function get(st, ref) {
    const p = String(ref).split('.');
    if (p.length > 1) {
      const o = st.timers[p[0]] || st.counters[p[0]];
      if (!o) return 0; const v = o[p[1].toUpperCase()]; return v === undefined ? 0 : v;
    }
    if (st.timers[ref]) return st.timers[ref].DN;
    if (st.counters[ref]) return st.counters[ref].DN;
    return st.tags[ref] ? 1 : 0;
  }
  function setTag(st, tag, v) { st.tags[tag] = v ? 1 : 0; }

  // ---- execute one instruction; returns rung-condition-out ----
  function exec(st, n, rc, dt) {
    const op = n.op, tag = n.tag;
    switch (op) {
      case 'XIC': return rc && !!get(st, tag);
      case 'XIO': return rc && !get(st, tag);
      case 'OTE': st.tags[tag] = rc ? 1 : 0; return rc;
      case 'OTL': if (rc) st.tags[tag] = 1; return rc;
      case 'OTU': if (rc) st.tags[tag] = 0; return rc;
      case 'TON': { const t = st.timers[tag]; if (!t) return rc;
        if (rc) { t.EN = 1; if (!t.DN) { t.ACC += dt; if (t.ACC >= t.PRE) { t.ACC = t.PRE; t.DN = 1; t.TT = 0; } else t.TT = 1; } }
        else { t.EN = 0; t.TT = 0; t.DN = 0; t.ACC = 0; }
        return rc; }
      case 'TOF': { const t = st.timers[tag]; if (!t) return rc;
        if (rc) { t.EN = 1; t.DN = 1; t.TT = 0; t.ACC = 0; }
        else { t.EN = 0; if (t.DN) { t.ACC += dt; if (t.ACC >= t.PRE) { t.ACC = t.PRE; t.DN = 0; t.TT = 0; } else t.TT = 1; } }
        return rc; }
      case 'RTO': { const t = st.timers[tag]; if (!t) return rc;
        if (rc) { t.EN = 1; if (!t.DN) { t.ACC += dt; if (t.ACC >= t.PRE) { t.ACC = t.PRE; t.DN = 1; t.TT = 0; } else t.TT = 1; } }
        else { t.EN = 0; t.TT = 0; }
        return rc; }
      case 'CTU': { const c = st.counters[tag]; if (!c) return rc;
        if (rc && !c.CU) { c.ACC++; } c.CU = rc ? 1 : 0; c.DN = c.ACC >= c.PRE ? 1 : 0; return rc; }
      case 'CTD': { const c = st.counters[tag]; if (!c) return rc;
        if (rc && !c.CD) { c.ACC--; } c.CD = rc ? 1 : 0; c.DN = c.ACC >= c.PRE ? 1 : 0; return rc; }
      case 'RES': if (rc) {
          const t = st.timers[tag]; if (t) { t.ACC = 0; t.EN = 0; t.TT = 0; t.DN = 0; }
          const c = st.counters[tag]; if (c) { c.ACC = 0; c.CU = 0; c.CD = 0; c.DN = 0; c.OV = 0; c.UN = 0; }
        }
        return rc;
    }
    return rc;
  }
  // power trace: trace[tokenIndex] = {pin, pout}
  function runSeq(st, s, rc, dt, trace) {
    let p = rc;
    for (const n of s) {
      if (n.par) { let any = false; const pin = p; for (const path of n.par) { if (runSeq(st, path, pin, dt, trace)) any = true; } p = any; }
      else { const pin = p; p = exec(st, n, p, dt); if (trace) trace[n.i] = { pin: pin, pout: p }; }
    }
    return p;
  }
  // compile rungs (arrays of tokens). Returns {rungs:[tree|null], errors:[msg|null]}
  function compile(program) {
    const rungs = [], errors = [];
    for (const toks of program) { try { rungs.push(parse(toks)); errors.push(null); } catch (e) { rungs.push(null); errors.push(e.message); } }
    return { rungs: rungs, errors: errors };
  }
  // one scan of the whole program, top to bottom
  function scan(st, compiled, dt, traces) {
    compiled.rungs.forEach((tree, r) => {
      if (!tree) return;
      const tr = traces ? (traces[r] = {}) : null;
      const out = runSeq(st, tree, true, dt, tr);
      if (tr) tr.out = out;
    });
    st.first = false;
  }
  function run(st, compiled, ms, dt) {
    dt = dt || 50; let left = Math.max(ms, dt);
    while (left > 0) { scan(st, compiled, dt); left -= dt; }
  }

  // ---- automated check of an exercise: fresh state, each step sets inputs, runs, then checks ----
  function check(ex, program) {
    const compiled = compile(program.map((r) => (Array.isArray(r) ? r : tokenize(r))));
    const errs = compiled.errors.map((e, i) => (e ? 'Rung ' + i + ': ' + e : null)).filter(Boolean);
    const usable = compiled.rungs.filter(Boolean).length;
    if (!usable) return { pass: false, results: [], errors: errs.length ? errs : ['No rungs yet'] };
    const st = create(ex.io);
    scan(st, compiled, 50);
    const results = [];
    for (const step of ex.tests) {
      if (step.set) for (const k in step.set) setTag(st, k, step.set[k]);
      run(st, compiled, step.t || 200, 50);
      const bad = [];
      for (const k in (step.expect || {})) { const v = get(st, k), want = step.expect[k]; if (Number(v) !== Number(want)) bad.push(k + ' is ' + v + ', expected ' + want); }
      results.push({ why: step.why, ok: !bad.length, bad: bad });
    }
    return { pass: !errs.length && results.every((r) => r.ok), results: results, errors: errs };
  }

  const API = { COND, OUTS, TIMERS, COUNTERS, ALL, tokenize, splitTok, parse, compile, create, reset, get, setTag, scan, run, check };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.PlcSim = API;
})(typeof window !== 'undefined' ? window : this);
