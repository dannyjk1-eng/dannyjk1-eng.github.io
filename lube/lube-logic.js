/* =====================================================================
 * lube-logic.js  —  LOOK-UPS, DECODER, CALCULATORS  (Lubricants Reference)
 * ---------------------------------------------------------------------
 * No screen code. One global, LubeLogic, so this file can share a page
 * with Flange ID or Pipe Reference. Works in the browser and in Node.
 * ===================================================================== */
const LubeLogic = (() => {
  const D = (typeof LUBE_DATA !== 'undefined') ? LUBE_DATA : require('./lube-data.js').LUBE_DATA;

  const PRODUCTS = Object.fromEntries(D.products.map((p) => [p.id, p]));
  const MACHINES = Object.fromEntries(D.machines.map((m) => [m.id, m]));
  const THREADS = Object.fromEntries(D.threads.map((t) => [t.id, t]));
  const THICK = Object.fromEntries(D.thickeners.map((t) => [t.id, t]));
  const ISO = Object.fromEntries(D.isoVg.map((g) => [g.vg, g]));

  const round = (x, dp = 1) => Math.round(x * 10 ** dp) / 10 ** dp;

  function source(id) { return D.sources[id] || null; }

  function isWras(p) { return !!(p && p.wras && p.wras.num); }
  function isH1(p) { return !!(p && p.nsf && (p.nsf.categories || []).some((c) => String(c).toUpperCase() === 'H1')); }
  function isFoodish(p) { return isH1(p) || !!(p && p.foodCompatible); }
  function isWrasOrFood(p) { return isWras(p) || isH1(p); }

  function badges(p) {
    const out = [];
    if (isWras(p)) out.push({ kind: 'wras', label: 'WRAS ' + p.wras.num, exp: p.wras.exp, water: p.tempMaxWaterC || null });
    if (isH1(p)) out.push({ kind: 'h1', label: 'NSF H1 ' + p.nsf.num });
    else if (p && p.foodCompatible) out.push({ kind: 'food', label: 'Food-compatible (confirm NSF)' });
    return out;
  }

  /* ---------- product / machine filters ---------- */
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

  function productMatches(p, q) {
    if (!q) return true;
    const blob = norm([p.brand, p.name, p.kind, p.baseOil, p.thickener,
      (p.din || []).join(' '), (p.isoSpec || []).join(' '),
      p.use, p.wras && p.wras.num, p.nsf && p.nsf.num].filter(Boolean).join(' '));
    return q.split(/\s+/).every((w) => blob.includes(w));
  }

  function filterProducts(opts = {}) {
    const wrasFood = !!opts.wrasFood;
    const q = norm(opts.q);
    const kind = opts.kind || null;
    return D.products.filter((p) => {
      if (wrasFood && !isWrasOrFood(p)) return false;
      if (kind && p.kind !== kind) return false;
      return productMatches(p, q);
    });
  }

  function productsForMachine(machine, opts = {}) {
    const m = typeof machine === 'string' ? MACHINES[machine] : machine;
    if (!m) return [];
    const wrasFood = !!opts.wrasFood;
    const ids = wrasFood
      ? [...(m.wrasProducts || []), ...(m.foodProducts || [])]
      : [...(m.products || []), ...(m.foodProducts || []), ...(m.wrasProducts || [])];
    const seen = new Set();
    const out = [];
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const p = PRODUCTS[id];
      if (!p) continue;
      if (wrasFood && !isWrasOrFood(p)) continue;
      out.push(p);
    }
    return out;
  }

  /* ---------- spec decoder ---------- */
  function isoGrade(n) {
    const g = ISO[Number(n)];
    return g || null;
  }

  function decode(raw) {
    const text = String(raw || '').trim();
    if (!text) return { query: text, hits: [], related: [] };
    const u = text.toUpperCase().replace(/,/g, ' ');
    const hits = [];
    const add = (termId, title, detail, extra) => {
      const term = D.terms.find((t) => t.id === termId) || null;
      hits.push({ termId, title, detail, term, ...(extra || {}) });
    };

    // DIN 51502 grease code, e.g. KP2K-20, K2K-30, KPF2K-30, KP 2 N-40
    const greaseRe = /\b(OG|K|G|M)(P)?(F)?\s*(\d(?:\s*\/\s*\d)?|\d\s*[-–]\s*\d)\s*([CDEFGHKMNPRSTU])\s*[-–]?\s*(\d{2})\b/;
    const grm = u.match(greaseRe);
    if (grm) {
      const typeMap = { K: 'rolling and plain bearings (DIN 51825)', G: 'enclosed gears (DIN 51826)', OG: 'open gears', M: 'plain bearings and seals (less demanding than K)' };
      const nlgi = grm[4].replace(/\s+/g, '');
      const letter = grm[5];
      const low = grm[6];
      const temp = D.din51502temp.find((t) => t.letter === letter);
      const bits = [
        grm[1] + ' = ' + (typeMap[grm[1]] || grm[1]),
        grm[2] ? 'P = EP / anti-wear additives' : 'no P: no EP additives stated',
        grm[3] ? 'F = solid lubricants (graphite, MoS2, …)' : null,
        'NLGI ' + nlgi,
        temp ? (letter + ' = upper temperature +' + temp.maxC + ' °C. ' + temp.water) : (letter + ' = upper-temperature letter'),
        '−' + low + ' = lower temperature −' + Number(low) + ' °C',
      ].filter(Boolean);
      add('din51502', 'DIN 51502 / 51825 code ' + grm[0].replace(/\s+/g, ''), bits.join('. ') + '.', { nlgi, letter, lowC: -Number(low), maxC: temp ? temp.maxC : null });
    }

    // CLPX / CLP / CL + viscosity
    const clpx = u.match(/\bCLPX\s*(\d{1,4})?\b/);
    const clp = u.match(/\bCLP\s*(\d{1,4})?\b/);
    const cl = !clp && !clpx && u.match(/\bCL\s*(\d{1,4})\b/);
    if (clpx) {
      const vg = clpx[1] ? Number(clpx[1]) : null;
      add('clpx', 'CLPX' + (vg ? ' ' + vg : ''), 'DIN 51517-4 classification' + (vg ? ', ISO VG ' + vg + '.' : '.') + ' Often claimed alongside DIN 51517-3 CLP on modern gear-oil data sheets.', { isoVg: vg });
    }
    if (clp) {
      const vg = clp[1] ? Number(clp[1]) : null;
      const g = vg && isoGrade(vg);
      let detail = 'DIN 51517-3 industrial enclosed-gear oil with EP additives.';
      if (g) detail += ' ISO VG ' + g.vg + ' means ' + g.min + '–' + g.max + ' cSt at 40 °C (mid-point ' + g.mid + ').';
      add('clp', 'CLP' + (vg ? ' ' + vg : ''), detail, { isoVg: vg });
    } else if (cl) {
      add('cl', 'CL ' + cl[1], 'DIN 51517-2 gear oil (ageing and corrosion additives, no EP). ISO VG ' + cl[1] + '.', { isoVg: Number(cl[1]) });
    }

    // HVLP / HLP / HL
    const hvlp = u.match(/\bHVLP\s*(\d{1,4})?\b/);
    const hlp = u.match(/\bHLP\s*(\d{1,4})?\b/);
    if (hvlp) {
      const vg = hvlp[1] ? Number(hvlp[1]) : null;
      add('hvlp', 'HVLP' + (vg ? ' ' + vg : ''), 'DIN 51524-3 high viscosity-index hydraulic oil (ISO type HV).' + (vg ? ' ISO VG ' + vg + '.' : ''), { isoVg: vg });
    }
    if (hlp) {
      const vg = hlp[1] ? Number(hlp[1]) : null;
      const g = vg && isoGrade(vg);
      let detail = 'DIN 51524-2 anti-wear hydraulic oil (ISO type HM).';
      if (g) detail += ' ISO VG ' + g.vg + ' means ' + g.min + '–' + g.max + ' cSt at 40 °C.';
      add('hlp', 'HLP' + (vg ? ' ' + vg : ''), detail, { isoVg: vg });
    } else if (/\bHL\b/.test(u) && !hlp && !hvlp && !/\bHLP/.test(u) && !/\bH1\b/.test(u)) {
      add('hl', 'HL', 'DIN 51524-1 hydraulic oil with rust and oxidation inhibitors, without the anti-wear (P) additives of HLP.');
    }

    // ISO VG / bare VG when alongside a known word, or "ISO VG 46" / "VG 46"
    const vgM = u.match(/\b(?:ISO\s*)?VG\s*(\d{1,4})\b/);
    if (vgM) {
      const vg = Number(vgM[1]);
      const g = isoGrade(vg);
      if (g) add('iso-vg', 'ISO VG ' + vg, 'Mid-point ' + g.mid + ' cSt at 40 °C; permitted band ' + g.min + '–' + g.max + ' cSt (ISO 3448, ±10%).', { isoVg: vg });
      else add('iso-vg', 'ISO VG ' + vg, 'That number is not one of the standard ISO 3448 grades (2, 3, 5, 7, 10, 15, 22, 32, 46, 68, 100, 150, 220, 320, 460, 680, 1000, 1500).', { isoVg: vg });
    }

    // NLGI
    const nlgiM = u.match(/\bNLGI\s*(000|00|[0-6])\b/);
    if (nlgiM) {
      const gr = D.nlgi.find((n) => n.grade === nlgiM[1]);
      if (gr) add('nlgi', 'NLGI ' + gr.grade, 'Worked penetration ' + gr.penMin + '–' + gr.penMax + ' (0.1 mm). ' + gr.feel + '. ' + gr.use, { nlgi: gr.grade });
    }

    // Informal EP2 / EP 2
    const epM = u.match(/\bEP\s*(000|00|[0-6])\b/) || (/\bEP2\b/.test(u) && ['2']);
    if (epM) {
      const grade = Array.isArray(epM) ? epM[1] : epM;
      add('ep', 'EP' + grade, 'Informal shop language for an NLGI ' + grade + ' grease with extreme-pressure additives. It is not a formal standard grade on its own; the DIN equivalent is a KP' + grade + '… grease (for example KP2K-20).', { nlgi: grade });
    } else if (/\bEP\b/.test(u) && !clp) {
      add('ep', 'EP (extreme pressure)', 'Additives that protect metal surfaces under heavy or shock load, when the oil film is squeezed out. The “P” in CLP and in a KP2K grease.');
    }

    // AGMA
    const agmaM = u.match(/\bAGMA\s*(8A|\d+)\s*(EP)?\b/);
    if (agmaM) {
      const num = agmaM[1] === '8A' ? '8A' : Number(agmaM[1]);
      const row = D.agma.find((a) => String(a.number) === String(num));
      if (row) add('iso-vg', 'AGMA ' + row.number + (agmaM[2] ? ' EP' : ''), 'Under AGMA 9005-D94 this number corresponds to ISO VG ' + row.isoVg + (row.ep ? ' (the EP form is ' + row.ep + ')' : '') + '. Later AGMA 9005 editions (E02, F16) specify ISO VG directly and dropped the old numbers for new specifications.', { isoVg: row.isoVg, agma: row.number });
    }

    // SAE gear
    const saeM = u.match(/\bSAE\s*(70W|75W|80W|85W|80|85|90|110|140|190|250)\b/)
      || u.match(/\b(70W|75W|80W|85W)(?:-90|-140)?\b/);
    if (saeM) {
      const grade = saeM[1];
      const row = D.saeGear.find((s) => s.grade === grade);
      if (row) {
        let detail = 'SAE J306 automotive gear-oil grade. ';
        if (row.brookfieldMaxC != null) detail += 'Must not exceed 150 000 cP at ' + row.brookfieldMaxC + ' °C, and must have at least ' + row.vis100Min + ' cSt at 100 °C.';
        else detail += 'Kinematic viscosity at 100 °C: ' + row.vis100Min + (row.vis100Max != null ? '–' + row.vis100Max : ' minimum') + ' cSt.';
        if (row.unverified) detail += ' ⚠ ' + row.unverified;
        const approx = D.saeIsoApprox.filter((a) => a.sae === grade);
        if (approx.length) detail += ' Approximate ISO VG overlap (depends on viscosity index): ' + approx[0].isoApprox.join(', ') + '. ' + approx[0].note;
        add('iso-vg', 'SAE ' + grade, detail, { sae: grade, isoApprox: (approx[0] && approx[0].isoApprox) || [] });
      }
    }

    // ISO hydraulic / food / wras words
    if (/\bHM\b/.test(u)) add('hm', 'HM (ISO 11158 / ISO 6743-4)', 'ISO anti-wear hydraulic fluid type — the counterpart of DIN 51524-2 HLP.');
    if (/\bHV\b/.test(u) && !hvlp) add('hvlp', 'HV (ISO 11158)', 'ISO high viscosity-index hydraulic fluid type — the counterpart of DIN 51524-3 HVLP.');
    if (/\bH1\b/.test(u) || /FOOD\s*GRADE|FOOD-GRADE/.test(u)) add('h1', 'NSF H1', 'Registered for incidental food contact. Not a WRAS drinking-water approval.');
    if (/\bWRAS\b/.test(u) || /REG(?:ULATION)?\s*31/.test(u)) add('wras', 'WRAS approval', 'UK drinking-water approval for a named product, with a number, expiry date and water-temperature limit. Not the same as NSF H1. Check the live directory — approvals expire.');
    const din51506hit = /\bDIN\s*51506\b/.test(u) || /\bVD[\s-]?L\b/.test(u) || /\bVC[\s-]?L\b/.test(u) || /\bVB[\s-]?L\b/.test(u) || /\bVBL\b/.test(u) || /\bVCL\b/.test(u) || /\bVDL\b/.test(u) || /\bVB\b/.test(u) || /\bVC\b/.test(u) || /\bVD\b/.test(u);
    if (din51506hit) {
      const letter = (/\bVD[\s-]?L\b/.test(u) && 'VDL') || (/\bVDL\b/.test(u) && 'VDL') || (/\bVC[\s-]?L\b/.test(u) && 'VCL') || (/\bVCL\b/.test(u) && 'VCL') || (/\bVB[\s-]?L\b/.test(u) && 'VBL') || (/\bVBL\b/.test(u) && 'VBL') || (/\bVD\b/.test(u) && 'VD') || (/\bVC\b/.test(u) && 'VC') || (/\bVB\b/.test(u) && 'VB') || 'DIN 51506';
      const term = D.terms.find((x) => x.id === 'din51506') || {};
      add('din51506', letter + (letter === 'DIN 51506' ? '' : ' (DIN 51506)'), term.text || '', {});
    }
    const isoD = u.match(/\b(?:ISO[\s-]*L[\s-]*)?DA([ABGHJ])\b/) || /ISO\s*6743(?:-3)?/.test(u);
    if (isoD) {
      const code = (isoD && isoD[1]) ? ('DA' + isoD[1]) : null;
      const term = D.terms.find((x) => x.id === 'iso6743-3') || {};
      const title = code ? (code + ' (ISO 6743-3)') : 'ISO 6743-3';
      add('iso6743-3', title, term.text || '', {});
    }
    if (/\bPAO\b/.test(u) || /\bPAG\b/.test(u) || /\bSYNTHETIC\b/.test(u)) add('pao', 'Base-oil type', (D.terms.find((t) => t.id === 'pao') || {}).text || '');
    if (/\bCK[A-Z]{1,3}\b/.test(u) || /ISO\s*12925/.test(u)) add('ckc', 'ISO 12925-1 gear-oil type', (D.terms.find((t) => t.id === 'ckc') || {}).text || '');

    // Related products for a decoded ISO VG
    const vgUsed = hits.map((h) => h.isoVg).find((v) => v);
    const related = vgUsed ? D.products.filter((p) => p.isoVg === vgUsed) : [];

    return { query: text, hits, related };
  }

  /* ---------- viscosity cross-reference ---------- */
  function agmaForIso(vg) {
    return D.agma.filter((a) => a.isoVg === Number(vg));
  }
  function saeForIso(vg) {
    return D.saeIsoApprox.filter((a) => a.isoApprox.includes(Number(vg)));
  }

  /* ---------- grease compatibility ---------- */
  function compat(a, b) {
    if (a === 'diurea' || b === 'diurea') {
      // SKF footnote: LGHP 2 / LGHQ 2 di-urea tested compatible with lithium and lithium complex
      const other = a === 'diurea' ? b : a;
      if (other === 'lithium' || other === 'lithiumComplex' || other === 'diurea') {
        return { result: '+', label: 'Compatible (SKF footnote)',
          note: 'SKF LGHP 2 and LGHQ 2 are di-urea greases, not common polyurea. SKF has tested them as compatible with lithium and lithium-complex greases. This does not automatically apply to every di-urea or polyurea grease.' };
      }
      return { result: 'test', label: 'Test required',
        note: 'The SKF chart’s “common polyurea” row does not apply to SKF LGHP 2 (di-urea). For any other pairing, treat compatibility as unproven and clean out as much of the old grease as you can.' };
    }
    const row = D.compat[a] || {};
    const r = row[b];
    if (!r) return { result: 'test', label: 'No SKF chart entry', note: 'This pair is not on the SKF thickener chart. Clean out the old grease and consult the makers.' };
    const label = r === '+' ? 'Compatible' : r === '-' ? 'Incompatible' : 'Test required';
    const note = r === '+'
      ? 'Compatible on the SKF thickener chart (mechanical stability of mixtures, ASTM D6185). Still remove as much of the old grease as you can, and shorten the first intervals. Compatibility of thickeners is not a performance guarantee for the mixture.'
      : r === '-'
        ? 'Incompatible on the SKF thickener chart. Do not mix. Clean the bearing and housing out before changing grease.'
        : 'The SKF chart says a test is required — some formulations of these thickeners mix, others do not. Clean out as much old grease as you can and consult the makers.';
    return { result: r, label, note };
  }

  /* ---------- grease quantity ---------- */
  function greaseQty({ Dmm, Bmm, method, dmm, massKg } = {}) {
    const Dval = Number(Dmm), Bval = Number(Bmm);
    if (!(Dval > 0 && Bval > 0)) return { ok: false, error: 'Enter a bearing outside diameter and width (or T / H), both greater than zero.' };
    const side = method !== 'centre';
    const k = side ? D.calc.gpSide : D.calc.gpCentre;
    const gp = round(k * Dval * Bval, 2);
    const out = {
      ok: true, gp, k, D: Dval, B: Bval, method: side ? 'side' : 'centre',
      fillFrac: side ? D.calc.initialFillSide : D.calc.initialFillCentre,
      formula: 'Gp = ' + k + ' × ' + Dval + ' × ' + Bval + ' = ' + gp + ' g',
    };
    const d = Number(dmm), M = Number(massKg);
    if (d > 0 && d < Dval && M >= 0) {
      const V = (Math.PI / 4) * Bval * (Dval * Dval - d * d) * 1e-3 - (M / 7.8) * 1e-3;
      out.freeVolumeCm3 = round(V, 2);
      out.standardGreaseG = round(0.9 * V, 2);
      out.note = D.calc.freeVolumeNote;
    }
    return out;
  }

  /* ---------- relubrication interval (approx. Diagram 2) ---------- */
  function interpLog(points, x) {
    if (!points || !points.length) return null;
    if (x < points[0][0] || x > points[points.length - 1][0]) {
      if (x < points[0][0]) return points[0][1];
      return null;
    }
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, y0] = points[i], [x1, y1] = points[i + 1];
      if (x >= x0 && x <= x1) {
        if (x1 === x0) return y0;
        const t = (x - x0) / (x1 - x0);
        const logy = Math.log(y0) + t * (Math.log(y1) - Math.log(y0));
        return Math.exp(logy);
      }
    }
    return null;
  }

  function greaseInterval(opts = {}) {
    const n = Number(opts.n);
    const d = Number(opts.d);
    const Dval = Number(opts.D);
    if (!(n > 0 && d > 0 && Dval > d)) return { ok: false, error: 'Enter speed n in r/min, bore d and outside diameter D (mm), with D greater than d.' };
    const typ = (D.calc.bearingFactors || []).find((b) => b.id === opts.typeId) || D.calc.bearingFactors[0];
    if (typ.bf == null) return { ok: false, error: typ.unverified || 'This bearing type is not fully tabulated here. Use the SKF Bearing Calculator.' };
    const dm = 0.5 * (d + Dval);
    const ndm = n * dm;
    const ndmBf = opts.outerRing ? (n * Dval * typ.bf) : (ndm * typ.bf);
    const load = opts.load || 'cp15'; // cp15 | cp8 | cp4
    const pts = D.calc.diagram2[load];
    let tf = interpLog(pts, ndmBf);
    const warnings = [];
    if (tf == null) {
      return { ok: false, error: 'ndm × bf is off the right-hand end of SKF Diagram 2 (above about 800 000). Use oil lubrication or the SKF Bearing Calculator.', ndm, dm, bf: typ.bf, ndmBf, typ };
    }
    if (D.calc.diagram2.unverified) warnings.push('Base hours are an approximate reading of SKF Diagram 2, not a substitute for the printed chart or the SKF Bearing Calculator.');
    if (tf > D.calc.tfCapH) { tf = D.calc.tfCapH; warnings.push('SKF does not consider intervals above 30 000 h reliable, because of grease ageing. The figure has been capped.'); }
    // ndm limit
    const limIdx = load === 'cp15' ? 0 : load === 'cp8' ? 1 : 2;
    const lim = typ.ndm && typ.ndm[limIdx];
    if (lim && ndm > 0.7 * lim) warnings.push('Speed factor ndm is above 70% of SKF’s recommended limit for this bearing type and load (' + lim.toLocaleString('en-GB') + ' mm/min). Check the lubricant’s effect on temperature and speed.');

    // Table 2 adjustments
    let factor = 1;
    const tempC = opts.tempC == null || opts.tempC === '' ? 70 : Number(opts.tempC);
    if (Number.isFinite(tempC)) {
      if (tempC > 70) {
        const steps = Math.floor((tempC - 70) / D.calc.tfHalfStepC);
        if (steps > 0) { factor *= Math.pow(0.5, steps); warnings.push('Halved once for every 15 °C above 70 °C (SKF Table 2), up to the grease high-temperature limit — confirm that ' + tempC + ' °C is within the grease HTL.'); }
      } else if (tempC <= 70 - D.calc.tfDoubleOnceC) {
        if (typ.noExtend) warnings.push('SKF does not extend the interval below 70 °C for full-complement or thrust bearings. The 70 °C figure is left un-doubled.');
        else { factor *= 2; warnings.push('Doubled once for a temperature 15 °C or more below 70 °C (SKF Table 2; maximum once).'); }
      }
    }
    if (opts.vertical) { factor *= 0.5; warnings.push('Halved for a vertical shaft (SKF Table 2).'); }
    if (opts.dOver300 || d > 300) { factor *= 0.5; warnings.push('Halved initially for bore d > 300 mm (SKF Table 2). The interval may be increased later if grease samples are satisfactory.'); }
    if (opts.crbSpecialCage) { factor *= 0.5; warnings.push('Halved for cylindrical roller bearings with J, JA, JB, MA, MB, ML, MP or PHA cages (SKF Table 2).'); }

    const tfAdj = round(tf * factor, 0);
    return {
      ok: true, typ, dm: round(dm, 2), ndm: round(ndm, 0), ndmBf: round(ndmBf, 0),
      load, tfBase: round(tf, 0), factor, tf: tfAdj, tempC, warnings,
      note: 'Valid for a good-quality lithium soap grease with a mineral base oil, rotating inner ring, horizontal shaft and clean conditions at 70 °C, then adjusted per SKF Table 2. High-performance greases can extend life — see the grease data sheet. Contamination, vibration and unusual cages need further judgement and are not given a made-up multiplier here.',
    };
  }


  /* ---------- relubrication interval → days / due date ---------- */
  function todayLocalISO(now) {
    const d = now || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseLocalISO(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y, mo, d, utc: dt };
  }

  function formatUkDate(utcDate) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).formatToParts(utcDate);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
    return (get('weekday') + ' ' + get('day') + ' ' + get('month') + ' ' + get('year')).replace(/,/g, '');
  }

  function niceNumber(n, decimals) {
    if (!Number.isFinite(n)) return n;
    const d = decimals == null ? 1 : decimals;
    const f = Math.pow(10, d);
    const r = Math.round(n * f) / f;
    if (Math.abs(r - Math.round(r)) < 1e-9) return Math.round(r);
    return r;
  }

  function intervalSchedule(hours, opts = {}) {
    const tf = Number(hours);
    const hoursPerDay = opts.hoursPerDay == null || opts.hoursPerDay === '' ? 24 : Number(opts.hoursPerDay);
    const daysPerWeek = opts.daysPerWeek == null || opts.daysPerWeek === '' ? 7 : Number(opts.daysPerWeek);
    if (!Number.isFinite(tf) || tf <= 0) return { ok: false, error: 'Need a positive interval in hours.' };
    if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) {
      return { ok: false, error: 'Hours per day must be greater than 0 and at most 24.' };
    }
    if (!Number.isFinite(daysPerWeek) || daysPerWeek < 1 || daysPerWeek > 7) {
      return { ok: false, error: 'Days per week must be between 1 and 7.' };
    }
    const workingDaysRaw = tf / hoursPerDay;
    const weeksRaw = workingDaysRaw / daysPerWeek;
    const calendarDaysRaw = weeksRaw * 7;
    const monthsRaw = calendarDaysRaw / (365.25 / 12);
    const workingDays = Math.round(workingDaysRaw);
    const weeks = niceNumber(weeksRaw, 1);
    const months = niceNumber(monthsRaw, 1);
    const calendarDays = Math.round(calendarDaysRaw);
    const continuous = hoursPerDay === 24 && daysPerWeek === 7;
    const dayLabel = continuous ? 'days' : 'working days';
    const approx = '≈ ' + workingDays.toLocaleString('en-GB') + ' ' + dayLabel
      + ' (≈ ' + weeks.toLocaleString('en-GB') + ' weeks / ' + months.toLocaleString('en-GB') + ' months)';
    const startISO = opts.startISO || todayLocalISO();
    const start = parseLocalISO(startISO);
    let dueISO = null, dueUk = null, due = null;
    if (start) {
      const dueUtc = new Date(start.utc.getTime() + calendarDays * 86400000);
      due = dueUtc;
      dueISO = dueUtc.getUTCFullYear() + '-'
        + String(dueUtc.getUTCMonth() + 1).padStart(2, '0') + '-'
        + String(dueUtc.getUTCDate()).padStart(2, '0');
      dueUk = formatUkDate(dueUtc);
    }
    return {
      ok: true, hours: tf, hoursPerDay, daysPerWeek,
      workingDaysRaw, workingDays, weeksRaw, weeks, calendarDaysRaw, calendarDays, monthsRaw, months,
      continuous, dayLabel, approx, startISO: start ? startISO : null, dueISO, dueUk,
    };
  }

  /* ---------- fittings ---------- */

  function threadConflicts(t) {
    return (t.conflictWith || []).map((id) => THREADS[id]).filter(Boolean);
  }

  function searchThreads(q) {
    const s = norm(q);
    if (!s) return D.threads.slice();
    return D.threads.filter((t) => {
      const blob = norm([t.label, t.family, t.standard, t.tap, t.use, t.id].join(' '));
      return s.split(/\s+/).every((w) => blob.includes(w));
    });
  }

  /* ---------- WRAS directory search ---------- */
  function searchWras(q) {
    const s = norm(q);
    if (!s) return D.wras.slice();
    return D.wras.filter((w) => {
      const blob = norm([w.num, w.holder, w.desc, w.exp].join(' '));
      return s.split(/\s+/).every((wrd) => blob.includes(wrd));
    });
  }

  function wrasExpired(w, onDate) {
    // exp is dd/mm/yyyy
    const m = String(w.exp || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return null;
    const exp = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
    const on = onDate || new Date();
    const today = new Date(Date.UTC(on.getFullYear(), on.getMonth(), on.getDate()));
    return today > exp;
  }

  /* ---------- equivalent oil finder ---------- */
  const OIL_INDEX = D.oilIndex || [];
  const OIL_BY_ID = Object.fromEntries(OIL_INDEX.map((o) => [o.id, o]));

  function oilNorm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[™®©]/g, '')
      .replace(/klüber/g, 'kluber')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function oilCompact(s) { return oilNorm(s).replace(/\s+/g, ''); }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = i - 1;
      row[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cur = row[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
        prev = cur;
      }
    }
    return row[b.length];
  }

  function oilNames(entry) {
    return [entry.brand + ' ' + entry.name, entry.name].concat(entry.aliases || []);
  }

  function oilScore(entry, query) {
    const q = oilNorm(query);
    const qc = oilCompact(query);
    if (!q) return 0;
    let best = 0;
    for (const name of oilNames(entry)) {
      const n = oilNorm(name);
      const nc = oilCompact(name);
      if (!n) continue;
      if (n === q || nc === qc) best = Math.max(best, 100);
      else if (n.startsWith(q) || nc.startsWith(qc)) best = Math.max(best, 90);
      else if (n.includes(q) || nc.includes(qc)) best = Math.max(best, 80);
      else {
        const qTokens = q.split(/\s+/);
        const nTokens = n.split(/\s+/);
        if (qTokens.every((t) => nTokens.some((nt) => nt === t || nt.startsWith(t) || t.startsWith(nt)))) {
          best = Math.max(best, 70);
        } else if (qc.length >= 4 && nc.length >= 4) {
          const dist = levenshtein(qc, nc);
          const allow = qc.length <= 8 ? 1 : 2;
          if (dist <= allow) best = Math.max(best, 60 - dist);
        }
      }
    }
    return best;
  }

  function searchOils(query, limit) {
    const q = String(query || '').trim();
    if (!q) return [];
    return OIL_INDEX
      .map((entry) => ({ entry, score: oilScore(entry, q) }))
      .filter((x) => x.score >= 60)
      .sort((a, b) => b.score - a.score || Number(a.entry.discontinued) - Number(b.entry.discontinued) || a.entry.name.localeCompare(b.entry.name))
      .slice(0, limit || 8);
  }

  function oilById(id) { return OIL_BY_ID[id] || null; }

  function productForOil(entry) {
    return entry && entry.catalogueId ? PRODUCTS[entry.catalogueId] || null : null;
  }

  function oilIsH1(entry) {
    const p = productForOil(entry);
    if (p) return isH1(p);
    return !!(entry && String(entry.specFamily || '').startsWith('h1'));
  }

  function oilIsWras(entry) {
    const p = productForOil(entry);
    return p ? isWras(p) : false;
  }

  function baseFamily(base) {
    const b = String(base || '').toLowerCase();
    if (!b || b === 'unknown') return 'unknown';
    if (b.includes('pag') || b.includes('polyalkylene') || b.includes('polyglycol')) return 'pag';
    if (b.includes('pao') || b.includes('polyalpha')) return 'pao';
    if (b.includes('ester')) return 'ester';
    if (b.includes('mineral') || b.includes('group ii') || b.includes('hydrotreated')) return 'mineral';
    if (b.includes('synthetic')) return 'synthetic';
    return 'unknown';
  }

  function basesCompatible(a, b) {
    const fa = baseFamily(a);
    const fb = baseFamily(b);
    if (fa === 'pag' || fb === 'pag') return fa === 'pag' && fb === 'pag';
    if (fa === 'unknown' || fb === 'unknown') return true;
    if (fa === 'ester' || fb === 'ester') return fa === fb || fa === 'mineral' || fb === 'mineral' || fa === 'synthetic' || fb === 'synthetic';
    // mineral, PAO and unnamed synthetics are treated as hydrocarbon-compatible, with a mix warning.
    return true;
  }

  function specCompatible(query, cand) {
    if (query.specFamily && String(query.specFamily).startsWith('h1')) {
      return cand.specFamily === query.specFamily || oilIsH1(cand);
    }
    if (!query.specFamily || query.specFamily === 'compressor') {
      return cand.app === query.app;
    }
    if (query.app !== cand.app) return false;
    const qRank = Number(query.specRank || 0);
    const cRank = Number(cand.specRank || 0);
    if (query.specFamily === 'clp' || query.specFamily === 'hlp' || query.specFamily === 'hvlp') {
      if (query.specFamily === 'hvlp') return cand.specFamily === 'hvlp' && cRank >= qRank;
      if (cand.specFamily === 'hvlp' && query.specFamily === 'hlp') return true;
      return (cand.specFamily === query.specFamily || cand.specFamily === 'clp' || cand.specFamily === 'hlp') && cRank >= qRank;
    }
    if (['dag', 'dah', 'daj', 'vbl', 'dab', 'vdl', 'daa'].includes(query.specFamily)) {
      const order = { dag: 1, dah: 2, daj: 3, vbl: 1, daa: 1, dab: 2, vdl: 3 };
      const q = order[query.specFamily] || qRank;
      const c = order[cand.specFamily] || cRank;
      return c >= q;
    }
    return cand.specFamily === query.specFamily;
  }

  function catalogueOils() {
    return OIL_INDEX.filter((o) => o.catalogueId && PRODUCTS[o.catalogueId] && !o.discontinued);
  }

  function matchOils(entry) {
    if (!entry) return [];
    const target = entry.discontinued && entry.replacementId ? (oilById(entry.replacementId) || entry) : entry;
    const qH1 = oilIsH1(entry) || oilIsH1(target);
    const qWras = oilIsWras(entry) || oilIsWras(target);
    return catalogueOils().filter((cand) => {
      if (cand.id === target.id || cand.id === entry.id) return false;
      if (cand.app !== entry.app) return false;
      if (Number(cand.isoVg) !== Number(entry.isoVg)) return false;
      if (qH1 !== oilIsH1(cand)) return false;
      if (qWras !== oilIsWras(cand)) return false;
      if (!specCompatible(entry, cand)) return false;
      if (!basesCompatible(entry.baseOil, cand.baseOil)) return false;
      return true;
    });
  }

  function oilWarnings(entry, matches) {
    const target = entry && entry.discontinued && entry.replacementId ? (oilById(entry.replacementId) || entry) : entry;
    const out = [];
    out.push('Check the equipment maker’s approved-lubricant list before changing product. Drain and flush rather than mixing brands.');
    const fam = baseFamily(target && target.baseOil);
    if (fam === 'pag') {
      out.push('PAG oil is not miscible with mineral oil or PAO. Do not top up a mineral or PAO fill with PAG, or the reverse. Drain, flush and refill.');
    } else if ((matches || []).some((m) => baseFamily(m.baseOil) === 'pag')) {
      out.push('A PAG product is listed only when the search oil is also PAG.');
    }
    if (fam === 'mineral' || fam === 'pao' || fam === 'synthetic') {
      out.push('Mineral and PAO oils are generally treated as mixable, but dilution can change performance. Prefer a drain and flush.');
    }
    if (oilIsH1(entry) || oilIsH1(target)) {
      out.push('This oil is treated as NSF H1. Only other H1 products of the same application and ISO VG are listed.');
    } else {
      out.push('NSF H1 products are listed only when the search oil is itself H1.');
    }
    if (oilIsWras(entry) || oilIsWras(target)) {
      out.push('This oil is WRAS-listed. Only other WRAS-listed products are shown.');
    } else {
      out.push('WRAS-listed products are shown only when the search oil is itself WRAS-listed.');
    }
    return out;
  }

  function findEquivalent(query) {
    const hits = searchOils(query, 8);
    if (!hits.length) return { query: String(query || ''), hits: [], best: null, replacement: null, matches: [], warnings: [], product: null };
    const best = hits[0].entry;
    const replacement = best.replacementId ? oilById(best.replacementId) : null;
    const basis = replacement || best;
    const matches = matchOils(best);
    return {
      query: String(query || ''),
      hits,
      best,
      replacement,
      matches,
      warnings: oilWarnings(best, matches),
      product: productForOil(basis) || productForOil(best),
      replacementProduct: replacement ? productForOil(replacement) : null,
    };
  }

  return {
    D, PRODUCTS, MACHINES, THREADS, THICK, ISO,
    source, isWras, isH1, isFoodish, isWrasOrFood, badges,
    filterProducts, productsForMachine, productMatches, norm,
    decode, isoGrade, agmaForIso, saeForIso,
    compat, greaseQty, greaseInterval, intervalSchedule, todayLocalISO, formatUkDate, interpLog,
    threadConflicts, searchThreads, searchWras, wrasExpired, round,
    oilNorm, searchOils, oilById, productForOil, matchOils, findEquivalent, oilWarnings, baseFamily, oilIsH1, oilIsWras,
  };
})();

if (typeof module !== 'undefined') module.exports = { LubeLogic };
