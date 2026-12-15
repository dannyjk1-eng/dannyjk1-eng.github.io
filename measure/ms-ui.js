/* ms-ui.js — screens for Measurement (global MsUI). Storage keys: measureRef.state, measureRef.practice */
(function () {
  const D = window.MS_DATA, SC = window.MsScales;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  const S = store.get('measureRef.state', {}) || {};
  const save = () => store.set('measureRef.state', S);
  const DEF = { fit: 'H7/k6', fit_d: '50', fit_h: 'H7', fit_s: 'g6', fit_mode: 'common', cos_r: '0.20', cos_a: '20', al_rim: '0.10', al_face: '0.05', al_dia: '100', sl_t: '41.637', fr_q: '', ov_lo: '', ov_hi: '', ov_a1: '', ov_b1: '', ov_a2: '', ov_b2: '', ov_a3: '', ov_b3: '', th_l: '200', th_d: '5' };
  const val = (k) => (S[k] !== undefined ? S[k] : (DEF[k] !== undefined ? DEF[k] : ''));
  const num = (s) => { const t = String(s == null ? '' : s).trim().replace(',', '.').replace(/(mm|in|")$/i, '').trim(); if (t === '') return NaN; return Number(t); };
  const fx = (v, d) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const inch = (mm, d) => fx(mm / 25.4, d === undefined ? 4 : d) + ' in';
  const mmOf = (inv, d) => fx(inv * 25.4, d === undefined ? 2 : d) + ' mm';

  // ---------- builders ----------
  const card = (title, body, id) => '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><h2>' + title + '</h2>' + body + '</section>';
  const warn = (t) => '<div class="warnbox">' + t + '</div>';
  const errb = (t) => '<div class="errbox">' + t + '</div>';
  const okb = (t) => '<div class="okbox">' + t + '</div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const ol = (items) => '<ol class="steps">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ol>';
  const det = (title, body, open) => '<details class="ref"' + (open ? ' open' : '') + '><summary>' + title + '</summary><div class="body">' + body + '</div></details>';
  const table = (head, rows, cls) => '<div class="scroll"><table class="data ' + (cls || '') + '"><thead><tr>' + head.map((h, i) => '<th' + (i === 0 ? ' class="l"' : '') + '>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr' + (r.cls ? ' class="' + r.cls + '"' : '') + (r.id ? ' id="' + r.id + '"' : '') + '>' + r.map((c, i) => '<td' + (i === 0 ? ' class="l"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const wtable = (head, rows) => '<div class="scroll"><table class="data how"><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const big = (items) => '<div class="big">' + items.map((i) => '<div' + (i[3] ? ' class="wide"' : '') + '><div class="k">' + i[0] + '</div><div class="v">' + i[1] + '</div>' + (i[2] ? '<div class="s">' + i[2] + '</div>' : '') + '</div>').join('') + '</div>';
  const src = (...ids) => '<div class="src">Source: ' + ids.map((id) => { const s = D.SOURCES.find((x) => x.id === id); return s ? '<a href="#src-' + id + '" data-src="' + id + '">' + esc(s.t.split(' — ')[0]) + '</a>' : id; }).join('; ') + '</div>';
  const lh = (k, label, hint) => '<div class="lh"><label for="ms-' + k + '">' + label + '</label>' + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const inp = (k, label, c, hint, mode) => '<div class="field">' + lh(k, label, hint) + '<input type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" id="ms-' + k + '" data-k="' + k + '" data-c="' + c + '" value="' + esc(val(k)) + '"></div>';
  const sel = (k, label, c, opts) => '<div class="field">' + lh(k, label) + '<select id="ms-' + k + '" data-k="' + k + '" data-c="' + c + '">' + opts.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val(k)) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></div>';
  const svgFig = (body, vb, label) => '<svg class="dia" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(label) + '">' + body + '</svg>';
  const scaleBox = (svg, id) => '<div class="scalebox"' + (id ? ' id="' + id + '"' : '') + '>' + svg + '</div>';

  const CALCS = {};
  const runCalc = (c) => { const el = $('ms-r-' + c); if (el && CALCS[c]) el.innerHTML = CALCS[c](); };

  // ---------- explanations shared by worked examples and practice ----------
  function vernExplain(r, kind) {
    const K = r.K, dp = K.dp, out = [];
    if (K.unit === 'mm') {
      out.push('Main scale: the vernier <b>0</b> sits just past the <b>' + r.mainIdx + ' mm</b> line (the big numbers are centimetres, so ' + Math.floor(r.mainIdx / 10) + ' = ' + Math.floor(r.mainIdx / 10) * 10 + ' mm, then count the small mm lines). Main reading <b>' + r.mainIdx + '.00 mm</b>.');
      const per = kind === 'm02' ? 5 : 2;
      const lab = Math.floor(r.kHit / per), extra = r.kHit % per;
      out.push('Vernier: line <b>' + r.kHit + '</b> lines up exactly with a main-scale line' + (r.kHit ? ' (' + (extra ? extra + ' small line' + (extra > 1 ? 's' : '') + ' past the vernier number ' + lab : 'the vernier number ' + lab) + ')' : '') + '. ' + r.kHit + ' × ' + K.res + ' = <b>' + (r.kHit * K.res).toFixed(dp) + ' mm</b>.');
      out.push('Add them: ' + r.mainIdx + ' + ' + (r.kHit * K.res).toFixed(dp) + ' = <b>' + r.value.toFixed(dp) + ' mm</b> (' + inch(r.value) + ').');
    } else {
      const w = Math.floor(r.mainIdx / 40), t = Math.floor((r.mainIdx % 40) / 4), q = r.mainIdx % 4, main = r.mainIdx * 0.025;
      out.push('Main scale: the vernier <b>0</b> is past ' + w + ' in, the "' + t + '" (= 0.' + t + '00 in) and ' + q + ' more small line' + (q === 1 ? '' : 's') + ' of 0.025 in. ' + w + ' + 0.' + t + '00 + ' + q + ' × 0.025 = <b>' + main.toFixed(3) + ' in</b>.');
      out.push('Vernier: line <b>' + r.kHit + '</b> lines up exactly → ' + r.kHit + ' × 0.001 = <b>' + (r.kHit / 1000).toFixed(3) + ' in</b>.');
      out.push('Add them: ' + main.toFixed(3) + ' + ' + (r.kHit / 1000).toFixed(3) + ' = <b>' + r.value.toFixed(3) + ' in</b> (' + mmOf(r.value) + ').');
    }
    return ol(out);
  }
  function micExplain(r, base, kind) {
    const K = r.K, out = [];
    if (K.unit === 'mm' && !K.depth) {
      const whole = Math.floor(r.sleeveVal + 1e-9), half = r.sleeveVal - whole > 0.25;
      out.push('Sleeve: the last mm line showing above the index line is <b>' + (base + whole) + '</b>' + (half ? ', and a half-mm line shows below it, so add <b>0.5</b>' : '; no half-mm line shows past it') + '. Sleeve reading <b>' + (base + r.sleeveVal).toFixed(2) + ' mm</b>.');
      out.push('Thimble: line <b>' + r.tInt + '</b> is ' + (K.ver ? 'the last line passed by' : 'on') + ' the index line → <b>' + (r.tInt / 100).toFixed(2) + ' mm</b>.');
      if (K.ver) out.push('Vernier (turn the mic): sleeve line <b>' + r.kV + '</b> lines up with a thimble line → ' + r.kV + ' × 0.001 = <b>' + (r.kV / 1000).toFixed(3) + ' mm</b>.');
      out.push('Add them: <b>' + r.value.toFixed(K.ver ? 3 : 2) + ' mm</b> (' + inch(r.value) + ').');
    } else if (K.unit === 'in') {
      const t = Math.floor(Math.round(r.sleeveVal / 0.025) / 4), q = Math.round(r.sleeveVal / 0.025) % 4;
      out.push('Sleeve: ' + (base ? base + ' in (range start) + ' : '') + 'the "' + t + '" is showing (0.' + t + '00 in) plus ' + q + ' small line' + (q === 1 ? '' : 's') + ' × 0.025 → <b>' + (base + r.sleeveVal).toFixed(3) + ' in</b>.');
      out.push('Thimble: line <b>' + r.tInt + '</b> ' + (K.ver ? 'is the last line passed by' : 'is on') + ' the index line → <b>' + (r.tInt / 1000).toFixed(3) + ' in</b>.');
      if (K.ver) out.push('Vernier: sleeve line <b>' + r.kV + '</b> lines up with a thimble line → <b>0.000' + r.kV + ' in</b>.');
      out.push('Add them: <b>' + r.value.toFixed(K.ver ? 4 : 3) + ' in</b> (' + mmOf(r.value, K.ver ? 3 : 2) + ').');
    } else {
      const whole = Math.floor(r.sleeveVal + 1e-9), half = r.sleeveVal - whole > 0.25;
      out.push('Sleeve (reversed): read the lines the thimble has <b>covered</b>, not the ones you can see. The last covered line is <b>' + r.sleeveVal.toFixed(1) + '</b> (' + whole + (half ? ' plus a half-mm line' : '') + '). The first visible number is the trap: it is bigger than the reading.');
      out.push('Thimble (numbers also run the other way): line <b>' + r.tInt + '</b> on the index → <b>' + (r.tInt / 100).toFixed(2) + ' mm</b>.');
      out.push('Rod: ' + base + '–' + (base + 25) + ' mm rod fitted → add <b>' + base + ' mm</b>.');
      out.push('Total: ' + base + ' + ' + r.sleeveVal.toFixed(1) + ' + ' + (r.tInt / 100).toFixed(2) + ' = <b>' + r.value.toFixed(2) + ' mm</b> (' + inch(r.value) + ').');
    }
    return ol(out);
  }
  const worked = (title, r, expl, isV) => '<div class="worked"><h3>' + title + '</h3>' + (isV ? scaleBox(r.svg) : r.svg) + expl + '</div>';

  // ---------- diagrams ----------
  const caliperSVG = () => svgFig(
    '<rect x="20" y="40" width="320" height="22" fill="#e6ebf1" stroke="#7d8a98"/>' +
    '<path d="M20 40 h18 v92 l-10 -8 h-8 z" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<path d="M24 40 v-26 h8 v26" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<rect x="120" y="34" width="70" height="36" rx="3" fill="#f7f9fb" stroke="#7d8a98"/>' +
    '<path d="M120 70 h16 v62 l-10 -8 h-6 z" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<path d="M124 34 v-20 h8 v20" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<rect x="160" y="26" width="16" height="8" fill="#9aa6b2"/>' +
    '<line x1="340" y1="51" x2="352" y2="51" stroke="#7d8a98" stroke-width="3"/>' +
    '<g font-size="11" fill="#1d2733">' +
    '<text x="44" y="112">Outside jaws</text><text x="40" y="12">Inside jaws</text><text x="196" y="30">Locking screw</text>' +
    '<text x="196" y="88">Vernier / slider</text><text x="230" y="36">Main scale (beam)</text><text x="290" y="78">Depth rod</text>' +
    '<text x="140" y="148">Step faces = ends of beam and slider</text></g>' +
    '<line x1="220" y1="41" x2="250" y2="46" stroke="#5d6b7a"/><line x1="320" y1="70" x2="348" y2="54" stroke="#5d6b7a"/><line x1="190" y1="84" x2="180" y2="64" stroke="#5d6b7a"/>',
    '0 0 360 156', 'Vernier caliper parts');

  const micSVG = () => svgFig(
    '<path d="M22 72 v28 a44 44 0 0 0 88 0 v-28 h-16 v28 a28 28 0 0 1 -56 0 v-28 z" fill="#4a5a6b"/>' +
    '<rect x="38" y="73" width="22" height="14" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<rect x="76" y="73" width="36" height="14" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<rect x="96" y="58" width="12" height="12" fill="#f5a623"/>' +
    '<rect x="110" y="66" width="110" height="28" fill="#e3e8ee" stroke="#7d8a98"/><line x1="110" y1="80" x2="220" y2="80" stroke="#1d2733"/>' +
    '<rect x="220" y="58" width="80" height="44" fill="#d7dee6" stroke="#7d8a98"/>' +
    '<rect x="300" y="68" width="30" height="24" rx="3" fill="#9aa6b2"/>' +
    '<g font-size="11" fill="#1d2733"><text x="14" y="46">Anvil</text><text x="72" y="40">Lock</text><text x="44" y="116">Spindle</text>' +
    '<text x="124" y="140">Frame</text><text x="130" y="116">Sleeve (barrel)</text><text x="236" y="122">Thimble</text><text x="232" y="44">Ratchet / friction</text></g>' +
    '<g stroke="#5d6b7a"><line x1="30" y1="50" x2="46" y2="73"/><line x1="88" y1="44" x2="100" y2="58"/><line x1="72" y1="106" x2="86" y2="88"/><line x1="122" y1="136" x2="102" y2="126"/><line x1="300" y1="48" x2="312" y2="68"/></g>',
    '0 0 360 160', 'Micrometer parts');

  const dtiSVG = () => svgFig(
    '<rect x="20" y="118" width="320" height="16" fill="#e3e8ee" stroke="#7d8a98"/>' +
    '<text x="26" y="150" font-size="11" fill="#1d2733">Work surface, moving this way →</text>' +
    '<circle cx="80" cy="50" r="30" fill="#fff" stroke="#4a5a6b" stroke-width="3"/><line x1="80" y1="50" x2="96" y2="36" stroke="#c0392b" stroke-width="2"/>' +
    '<rect x="108" y="44" width="40" height="12" fill="#9aa6b2"/>' +
    '<line x1="148" y1="50" x2="176" y2="116" stroke="#1d2733" stroke-width="3"/><circle cx="177" cy="117" r="3" fill="#1d2733"/>' +
    '<line x1="148" y1="50" x2="196" y2="50" stroke="#0b5cad" stroke-dasharray="4 3"/>' +
    '<path d="M168 50 A 20 20 0 0 1 157 70" fill="none" stroke="#c0392b" stroke-width="1.5"/><text x="168" y="74" font-size="12" fill="#c0392b">θ</text>' +
    '<circle cx="250" cy="50" r="30" fill="#fff" stroke="#4a5a6b" stroke-width="3"/><line x1="250" y1="50" x2="264" y2="36" stroke="#c0392b" stroke-width="2"/>' +
    '<rect x="278" y="44" width="34" height="12" fill="#9aa6b2"/><line x1="312" y1="50" x2="330" y2="112" stroke="#1d2733" stroke-width="3"/>' +
    '<text x="206" y="100" font-size="11" fill="#1d2733">Keep θ small:</text><text x="206" y="113" font-size="11" fill="#1d2733">stylus ≈ parallel to work</text>' +
    '<text x="20" y="14" font-size="11" fill="#1d2733">θ = angle between stylus and the surface</text>',
    '0 0 360 158', 'Dial test indicator stylus angle');

  const alignSVG = () => svgFig(
    '<rect x="20" y="50" width="120" height="40" fill="#e3e8ee" stroke="#7d8a98"/><rect x="140" y="30" width="22" height="80" fill="#c9d2dc" stroke="#7d8a98"/>' +
    '<rect x="168" y="34" width="22" height="80" fill="#c9d2dc" stroke="#7d8a98"/><rect x="190" y="54" width="150" height="40" fill="#e3e8ee" stroke="#7d8a98"/>' +
    '<line x1="0" y1="70" x2="360" y2="70" stroke="#0b5cad" stroke-dasharray="6 4"/>' +
    '<circle cx="151" cy="18" r="9" fill="#fff" stroke="#4a5a6b" stroke-width="2"/><line x1="151" y1="27" x2="151" y2="30" stroke="#1d2733" stroke-width="2"/>' +
    '<circle cx="204" cy="124" r="9" fill="#fff" stroke="#4a5a6b" stroke-width="2"/><line x1="195" y1="124" x2="190" y2="114" stroke="#1d2733" stroke-width="2"/>' +
    '<text x="20" y="20" font-size="11" fill="#1d2733">Rim (offset)</text><text x="218" y="128" font-size="11" fill="#1d2733">Face (angularity)</text>' +
    '<text x="20" y="112" font-size="11" fill="#1d2733">Fixed machine</text><text x="250" y="48" font-size="11" fill="#1d2733">Moveable machine</text>',
    '0 0 360 140', 'Rim and face coupling alignment');

  // ---------- screens ----------
  const SCREENS = {};

  SCREENS.vern = () => {
    const ex1 = SC.vernier('m02', 1167, { show: true, zoom: 2 });
    const ex2 = SC.vernier('m05', 833, { show: true, zoom: 2 });
    const ex3 = SC.vernier('i001', 2359, { show: true, zoom: 2 });
    return card('Vernier caliper — parts', caliperSVG() + ul([
      '<b>Outside jaws</b> for diameters and thicknesses; <b>inside jaws</b> (knife edges) for bores and slots; <b>depth rod</b> from the end of the beam; <b>step faces</b> (end of slider against end of beam) for shoulders.',
      '<b>Main scale</b> on the beam in 1 mm (metric) or 0.025 in (inch) steps. The <b>vernier</b> on the slider splits one main division into 0.02 mm, 0.05 mm or 0.001 in.',
      '<b>Locking screw</b> holds a reading so you can lift the tool out and read it in good light; <b>thumb roller</b> (if fitted) for fine, even pressure.']) + src('MIT-QG')) +
    card('How the vernier works', '<p>The vernier lines are spaced slightly closer than the main-scale lines, so only one vernier line can line up exactly with a main-scale line. Which one it is tells you the fraction of a division.</p>' +
      table(['Type', 'Main division', 'Vernier', 'Resolution'], [
        ['Metric 0.02', '1 mm', '50 lines over 49 mm', '0.02 mm'],
        ['Metric 0.05', '1 mm', '20 lines over 19 or 39 mm', '0.05 mm'],
        ['Inch .001', '0.025 in', '25 lines (each 0.001 in shorter than a main division)', '0.001 in']]) +
      '<p class="note">Mitutoyo note that 0.02 mm is about the limit of the eye on a vernier: compare the near-misses either side of the line you pick; they should be off by the same amount in opposite directions.</p>' + src('MIT-CAL', 'VCS')) +
    card('Reading a vernier — step by step', ol([
      'Close the jaws clean and check the vernier 0 lines up with the main 0 (and the last vernier line with its main line).',
      'Take the measurement with light, even pressure, jaws square to the work. Lock if you need to lift it off.',
      'Read the <b>main scale</b> at the vernier <b>0</b>: the last whole division it has passed (mm, or in + 0.1 + 0.025 steps).',
      'Run along the vernier to find the <b>one line that lines up exactly</b> with any main-scale line. Ignore which main line it is.',
      'Multiply that vernier line number by the resolution and add it to the main reading.',
      'Read square-on (not from an angle) to avoid parallax.']) + src('MIT-QG', 'VCS') +
      worked('Worked example — metric 0.02 mm', ex1, vernExplain(ex1, 'm02'), true) +
      worked('Worked example — metric 0.05 mm', ex2, vernExplain(ex2, 'm05'), true) +
      worked('Worked example — inch 0.001 in', ex3, vernExplain(ex3, 'i001'), true) +
      '<p class="note">Red = the aligned pair, blue = vernier zero. Swipe the scale sideways to see the whole vernier. Try more in <a href="#" data-go="prac">★ Practice</a>.</p>') +
    card('Dial and digital calipers', ul([
      '<b>Dial caliper:</b> read whole units off the bar scale at the edge of the slider, then add the dial. Check what one turn of the needle equals: it is printed on the dial face (commonly 1 mm or 2 mm per turn, or 0.100 in) ⚠ check yours. Zero the bezel with the jaws closed.',
      '<b>Dial drift:</b> a knock can make the needle jump a tooth on the rack; recheck zero after a drop or if the jaws are closed and the needle is off.',
      '<b>Digital:</b> close the jaws clean, press ZERO/ORIGIN, check mm/in mode. Absolute-type calipers keep their origin when switched off; incremental ones need re-zeroing each time ⚠ check yours. Change the battery as soon as the display flickers: a low cell gives wrong readings.',
      'Digital readings are easy, but the 0.01 mm display is not the accuracy: a caliper is still a caliper. Use a micrometer for bearing seats and fits.']) + src('MIT-QG', 'MIT-CP')) +
    card('Inside, outside, depth and step', wtable(['Measurement', 'How'], [
      ['Outside', 'Use the flat part of the jaws close to the beam (less tilt error — Abbe). Rock gently to find the smallest reading on a diameter.'],
      ['Inside (bore)', 'Use the knife-edge jaws, rock across the bore for the <b>largest</b> reading and along the axis for the <b>smallest</b>. Knife-edge thickness and jaw clearance give errors on small holes: use a bore gauge for anything that matters.'],
      ['Depth', 'Hold the end of the beam square and flat on the reference face, run the rod down to the bottom. Read the <b>minimum</b>. Watch for a radius at the bottom corner.'],
      ['Step', 'Put the slider step face on the upper shoulder and the beam end on the lower one. Keep square.']]) + src('MIT-QG'));
  };

  SCREENS.mic = () => {
    const e1 = SC.mic('m01', 787, 0, { show: true }), e2 = SC.mic('m001', 10837, 0, { show: true });
    const e3 = SC.mic('i001', 286, 0, { show: true }), e4 = SC.mic('i0001', 2863, 0, { show: true });
    return card('Outside micrometer — parts', micSVG() + ul([
      '<b>Anvil</b> (fixed) and <b>spindle</b> (moving) faces are the measuring faces, usually carbide-tipped.',
      '<b>Sleeve</b> carries the main scale and the index line. <b>Thimble</b> carries the turning scale. Metric screws are 0.5 mm pitch (50 thimble divisions = 0.01 mm each); inch screws are 40 TPI (0.025 in per turn, 25 divisions = 0.001 in each).',
      '<b>Lock</b> (clamp) holds a reading. <b>Ratchet stop</b> or <b>friction thimble</b> gives the same measuring force every time.']) + src('MIT-QG', 'STAR')) +
    card('Ratchet or friction thimble', wtable(['Type', 'Use'], [
      ['Ratchet stop (on the end)', 'Turn until it clicks (audible). Mitutoyo rate it unsuitable for one-handed use, so use two hands or a mic stand.'],
      ['Friction thimble', 'Slips at a set force, quiet; good for one-handed measuring.'],
      ['Ratchet thimble', 'Clicks audibly as confirmation of constant force; suitable one-handed.']]) +
      '<p class="note">Never spin the thimble fast onto the work or use the frame as a clamp. Same feel, same force, every reading.</p>' + src('MIT-QG', 'STAR')) +
    card('Zeroing with a standard', ol([
      'Let the mic and the setting standard sit together at room temperature. Hold the standard by its insulated part or wear gloves — hand heat grows it measurably.',
      'Clean both faces: close lightly on clean lint-free paper and draw it out; for 0–25 mm close the faces on each other.',
      'Close with the ratchet (1.5–2 turns of ratchet) 3–5 times and check the zero each time.',
      'If it is out, lock the spindle and turn the sleeve with the C-spanner until the index line meets the zero line. Recheck.',
      'Re-check zero during long jobs (thermal drift) and after any knock. Do not use a mic that has been dropped until it is checked.']) + src('MIT-QG', 'MIT-CP')) +
    card('Reading a micrometer', ol([
      'Sleeve: the last whole-mm line showing above the index line (inch: the last numbered 0.100 line plus 0.025 lines).',
      'Metric: if a half-mm line shows below the index past that mm line, add 0.50.',
      'Thimble: the line on the index line (0.01 mm or 0.001 in each).',
      'Vernier types: turn the mic to see the sleeve vernier and find the one line that lines up with a thimble line: add that number × 0.001 mm or 0.0001 in.',
      'Add the range start for bigger mics (a 25–50 mm mic starts at 25).']) + src('MW', 'STAR') +
      worked('Worked example — metric 0.01 mm', e1, micExplain(e1, 0, 'm01')) +
      worked('Worked example — metric vernier 0.001 mm', e2, micExplain(e2, 0, 'm001')) +
      worked('Worked example — inch 0.001 in', e3, micExplain(e3, 0, 'i001')) +
      worked('Worked example — inch vernier 0.0001 in', e4, micExplain(e4, 0, 'i0001')) +
      '<p class="note">Moore & Wright vernier mics graduate the vernier in 0.002 mm (5 lines); others use 10 lines of 0.001 mm. Check what your sleeve says.</p>') +
    card('Using a micrometer well', ul([
      'Hold the frame by the insulated pad; hand heat on a big frame moves the reading.',
      'On a shaft, rock gently over the diameter: the true diameter is the <b>largest</b> reading across the axis and with the faces square along it.',
      'Measure in at least two directions at 90° and at each end and the middle: that is your ovality and taper (see <a href="#" data-go="good">Good practice</a>).',
      'Read square-on to the thimble to avoid parallax. Mitutoyo note you can estimate to about 0.001 mm on a plain 0.01 mm thimble as the line width is about 1/5 of the gap.',
      'After use: wipe, leave the faces slightly apart (not clamped shut), store in the case.']) + src('MIT-QG', 'MIT-CP'));
  };

  SCREENS.depth = () => {
    const e1 = SC.mic('dm01', 1372, 25, { show: true });
    return card('Depth micrometer — the scale is REVERSED', warn('<b>Read it backwards.</b> On a depth mic the sleeve numbers run the opposite way to an outside mic, and the reading is the value the thimble has <b>covered</b>, not what you can see. The first number you see is bigger than the reading.') +
      worked('Worked example — 25–50 mm rod', e1, micExplain(e1, 25, 'dm01')) +
      '<p class="note">Drawn lying down: the base is to the right, the thimble moves right (down the hole) as the rod extends. Red dot = the last covered line.</p>' + src('NAVY')) +
    card('Using a depth micrometer', ol([
      'Clean the base and the reference face. The base must sit flat — hold it down firmly with one hand, fingers spread on the base, not on the thimble.',
      'Wind the rod down with the ratchet until it touches the bottom. Do not let the rod lift the base.',
      'Read: covered sleeve lines + thimble + rod start.',
      'Take several readings and use the <b>minimum</b> on a depth (Mitutoyo give the same rule for caliper depth).',
      'Watch for burrs, a chamfer or radius at the edge of the hole; the base must bridge it.']) + src('NAVY', 'MIT-QG')) +
    card('Changing rods', ol([
      'Wind the thimble fully back (rod retracted), unscrew the cap on top and pull the rod out.',
      'Clean the rod seat and the rod collar — a speck of dirt on the collar is a direct error.',
      'Fit the rod for the range you need (0–25, 25–50, 50–75 mm …), seat the collar and tighten the cap finger tight.',
      'Check the zero for that rod on a surface plate (0–25) or with a setting standard or gauge blocks under the base for longer rods. Many rods have a lock nut to adjust length ⚠ check your set.',
      'Write the rod range on your reading — mixing up the rod is the commonest depth mic mistake.']) + warn('Rod adjustment methods and setting standards vary by maker ⚠. Follow the instruction sheet in your box.') + src('NAVY'));
  };

  SCREENS.bore = () => card('Choosing a bore tool', wtable(['Tool', 'Best for'], [
      ['Caliper inside jaws', 'Rough checks only.'],
      ['Telescopic gauges + outside mic', 'General bores from about 8 mm upward; cheap, but needs feel.'],
      ['Small-hole gauges + mic', 'Holes and slots too small for telescopic gauges (Starrett set: 1/8–1/2 in).'],
      ['Tubular / rod inside mic', 'Large bores (housings, pump casings) with extension rods.'],
      ['3-point (Holtest-type) inside mic', 'Accurate, self-centring readings in a range of a few mm; set with a ring.'],
      ['Dial bore gauge', 'Fast comparison against a set size; best for ovality and taper down a bore.']]) + src('STAR', 'MIT-IN')) +
    card('Telescopic and small-hole gauges', ol([
      'Pick the gauge whose range covers the bore. Close the plungers slightly and lock lightly.',
      'Put it in the bore tilted, release so the plungers expand, then lock lightly (just enough to hold).',
      'Rock the handle through the vertical in one smooth pass so the plungers centre on the true diameter and close to size; lock.',
      'Measure across the plungers with an outside mic using the same light feel — the gauge should just drag. Do not squash it.',
      'Repeat 2–3 times; the readings should agree within a few µm. Small-hole: expand the split ball by the knurled end and rock to feel the size, then mic over the ball.']) +
      '<p class="note">Feel is everything with transfer gauges: practise on a ring or a known bore first.</p>' + src('STAR')) +
    card('Tubular (rod) inside micrometer', ol([
      'Build the length with the extension rods for the bore; clean every joint face. Check the assembled length against a standard or an outside mic if you can.',
      'Hold one end on the bore wall and swing the other end <b>across</b> the bore to find the <b>largest</b> reading, and <b>along</b> the axis to find the <b>smallest</b>. Both together = the diameter.',
      'Insulated handles help: large inside mics grow quickly with hand heat.',
      'Add the head reading to the rod lengths.']) + src('STAR', 'MIT-IN')) +
    card('3-point inside micrometer (Holtest-type)', ul([
      'Three anvils self-centre in the bore, so you do not need to rock it; use the ratchet for even force.',
      'Set it with a <b>master setting ring</b> of known size before use.',
      'The scale may read differently from an outside mic (Mitutoyo show a 0.005 mm graduation example); read the sleeve and thimble as marked on yours ⚠.',
      'Readings using the whole anvil and just the anvil tips differ — set the start point the same way you will measure (e.g. tips for a shallow bore).',
      'Let it reach the same temperature as the work.']) + src('MIT-IN')) +
    card('Setting and using a dial bore gauge', ol([
      'Fit the extension/washers for the nominal size so the plunger sits mid-travel.',
      'Set a reference: a master ring (best), gauge blocks in a holder, or an outside micrometer set to the nominal size (cheapest, but you include the mic\'s error).',
      'Put the gauge in the setting and <b>rock</b> it: the needle moves one way, stops and goes back. That turn-round point (the reversal) is the true size. Rotate the bezel to zero at the reversal.',
      'In the bore, rock the same way and read at the reversal. Readings are + or − from the size you set.',
      'Check which way is bigger on yours: on many gauges a bigger bore makes the needle go the <b>minus</b> way (the plunger moves out) ⚠ confirm with your setting ring before trusting the sign.',
      'Take readings at 90° to each other at the top, middle and bottom: ovality and taper.']) + src('HP'));

  SCREENS.dial = () => card('Plunger dial indicators and DTIs', ul([
      '<b>Plunger dial indicator</b> (dial gauge): the spindle moves in line with the measurement. Mount it with the spindle <b>in line</b> with the direction you are measuring and square to the surface, otherwise you get cosine error.',
      '<b>Dial test indicator (DTI, lever type)</b>: a small swinging stylus for getting into bores and onto faces. It measures at right angles to the stylus, so keep the stylus as near parallel to the surface as you can.',
      'Pre-load a plunger gauge a little (part of a turn) so it can read both ways ⚠ follow the maker; zero the bezel, then read the swing.',
      'Use a solid, short magnetic base set-up: long arms and loose joints read their own flex.']) + src('MIT-DI')) +
    card('Cosine error (DTI stylus angle)', dtiSVG() + '<p>If the stylus is at angle θ to the surface, the dial over-reads. True movement = dial reading × cos θ.</p>' +
      table(['Stylus angle θ', 'Multiply reading by'], D.COSINE.map((c) => [c[0] + '°', c[1].toFixed(2)])) +
      '<div class="row2">' + inp('cos_r', 'Dial reading', 'cos', 'mm or in') + inp('cos_a', 'Angle θ (°)', 'cos') + '</div><div id="ms-r-cos" class="res"></div>' + src('MIT-DI')) +
    card('Runout and TIR', ol([
      'Mount the indicator on something that does not move with the part (frame, base plate), plunger square to the surface, pre-loaded.',
      'Turn the shaft slowly through at least one full turn by hand (in its own bearings, or between centres / on vee blocks).',
      '<b>TIR</b> (total indicator reading, also FIM/TIR) = highest reading − lowest reading over the turn. Mark the high spot.',
      '<b>Radial runout</b> on a diameter; <b>axial (face) runout</b> on a face near its outside edge.',
      'TIR on a diameter = twice the eccentricity (offset of the centre). A bent shaft shows a high spot that moves with the bend; an oval shaft shows two highs per turn.',
      'Compare with the maker\'s limit for the machine (pump shaft, coupling hub, mechanical seal face) ⚠ limits vary by equipment.']) + src('MIT-DI', 'STAR')) +
    card('End float (axial play)', ol([
      'Plunger indicator on the shaft end or a face, in line with the shaft axis.',
      'Push the shaft fully one way (by hand or a soft lever — never a hammer on a bearing), zero the bezel.',
      'Pull it fully the other way and read. That reading is the end float.',
      'Repeat two or three times. Compare with the maker\'s figure (e.g. pump or gearbox manual) ⚠.']) +
      '<p class="note">For gearboxes and couplings see the Gearboxes app.</p>') +
    card('Coupling alignment — the basics', alignSVG() + ul([
      '<b>Rim (radial) reading</b> shows offset between the shaft centres. With the indicator turned with the shafts, the centre offset = <b>half</b> the rim TIR.',
      '<b>Face (axial) reading</b> shows angularity: face TIR divided by the diameter it was read on gives the slope (e.g. mm per 100 mm).',
      'Turn both shafts together where you can, so coupling face run-out does not show up as misalignment.',
      'Check <b>bar sag</b>: mount the bracket on a straight bar, zero at top, roll to the bottom and read. Correct the vertical rim readings for it.',
      'Check soft foot first; record readings at 12, 3, 6 and 9 o\'clock. Top + bottom should equal left + right (validity check).',
      'Final tolerances come from the coupling or machine maker ⚠ not from this app.']) +
      '<div class="row3">' + inp('al_rim', 'Rim TIR', 'al', 'mm') + inp('al_face', 'Face TIR', 'al', 'mm') + inp('al_dia', 'Face dia read on', 'al', 'mm') + '</div><div id="ms-r-al" class="res"></div>');

  SCREENS.other = () => card('Feeler gauges', ul([
      'Leaves of known thickness; Starrett sets run from .0015 to .200 in with 6 to 31 leaves. Metric sets are marked in mm.',
      'The right leaf slides with a light drag; the next size up will not enter. Do not force a leaf — it bends and then reads wrong.',
      'Stack two leaves for odd sizes (add them up), but fewer leaves is more accurate. Wipe oil off first.',
      'Uses: bearing and impeller clearances, coupling gaps, valve tappets, gaps on flanges and wear rings, soft foot checks under machine feet.',
      'Discard kinked or rusty leaves; check a worn leaf with a micrometer.']) + src('STAR')) +
    card('Thread pitch gauges', ul([
      'Try leaves until one sits fully in the thread with no light showing under it along several threads.',
      'Metric leaves are marked in pitch (mm, e.g. 1.5); imperial in threads per inch (TPI). Check you have the right set: Whitworth/BSP threads are 55°, metric and unified are 60°.',
      'Close pitches (e.g. 19 TPI BSP vs 1.25 mm, or 1.5 mm vs 16 TPI) can look alike over a short length: check over as many threads as possible and measure the diameter too.',
      'Use with a caliper on the major diameter (male) or minor diameter (female) to identify the thread — see the Pipes and Hydraulics apps for BSP and fitting ID.']) + src('MIT-QG')) +
    card('Radius gauges', ul([
      'Convex (outside) and concave (inside) blades: hold square to the edge and look for light under the blade.',
      'Check fillet radii on shafts at bearing shoulders — the shaft fillet must be smaller than the bearing chamfer or the bearing will not seat (see Bearings app).',
      'Check tool nose radii and weld profile radii.']) +
      '<p class="note"><a href="../bearings/">Open the Bearings app</a> for shoulder and fit data.</p>') +
    card('Height gauge (vernier, dial or digital)', ul([
      'Work on a clean surface plate. Zero the scriber (or DTI) on the plate first.',
      'Keep the scriber or lever indicator short and close to the column: overhang multiplies any column error (Abbe).',
      'The scriber face must be parallel to the base (Mitutoyo give 0.01 mm or better). Lock the slider before scribing.',
      'Move the slider by the fine adjuster for the last bit; read square-on to the scale.',
      'Wipe and lightly oil after use.']) + src('MIT-QG')) +
    card('Slip gauges (gauge blocks)', '<p>Hardened blocks wrung together to build an exact length for setting mics, bore gauges and height gauges. Typical M88 set (to ISO 3650):</p>' +
      table(['Count', 'Sizes'], D.M88) + ol([
      'Clean each face with solvent and a lint-free cloth; check for burrs.',
      'Wring: slide one block onto another with light pressure so they cling. Build from the smallest digit first.',
      'Use as few blocks as possible. Hold with gloves or tongs — hand heat matters at µm level.',
      'After use, separate (do not leave wrung), clean and oil.']) +
      '<h3>Stack builder (M88 set)</h3>' + inp('sl_t', 'Target size (mm)', 'sl', 'Steps of 0.0005 mm, ≥ 3 mm') + '<div id="ms-r-sl" class="res"></div>' +
      warn('Set contents vary by maker and set size ⚠ — check your box lid. Grades (K, 0, 1, 2) set how close each block is to size; K/0 are calibration grades, 1/2 workshop grades.') + src('EG', 'MIT-CP'));

  SCREENS.good = () => card('Temperature', ul([
      'Industrial measurements are referenced to <b>20 °C</b>; instrument accuracy figures are given at 20 °C.',
      'Steel grows about <b>' + D.CAL_STEEL + '</b>. A 100 mm steel part that is 10 °C warmer than 20 °C is about 10 µm bigger: as much as a whole H7 tolerance on a small fit.',
      'Let the part and the instrument settle at the same temperature: a freshly machined or sun-warmed shaft, or one straight out of a cold van, will read wrong.',
      'Hand heat: hold mics by the insulated pads, standards by their heat insulators, gauge blocks with gloves. Mitutoyo show a hand-held standard still growing minutes later.',
      'Aluminium, bronze and plastics expand noticeably more than steel ⚠ — allow more settling time and do not compare a warm aluminium housing to a cold steel bearing.']) +
      '<div class="row2">' + inp('th_l', 'Length (mm)', 'th') + inp('th_d', 'Temp. above/below 20 °C', 'th') + '</div><div id="ms-r-th" class="res"></div>' + src('MIT-QG')) +
    card('Cleanliness', ul([
      'Wipe the work and the measuring faces every time: a film of oil or a speck of grit is several µm.',
      'Mitutoyo method: close the faces lightly on lint-free paper and draw it out slowly.',
      'Deburr edges and keyway corners before measuring; burrs give high readings and damage faces.',
      'Keep instruments in their cases away from swarf, grinding dust and welding spatter.']) + src('MIT-CP')) +
    card('Feel and technique', ul([
      'Use the ratchet or friction thimble; on a caliper use light, even thumb pressure. Excessive force is the top cause of caliper error.',
      'Measure square: rock gently to find the true size (max across a diameter, min along it).',
      'Read square-on to avoid parallax; use good light.',
      'Take each reading at least twice; if they differ, find out why before writing it down.',
      'Measure as close to the beam/frame as you can (Abbe principle: the further from the scale line, the bigger the error from any tilt).']) + src('MIT-QG')) +
    card('Calibration checks', ul([
      'Daily / before use: zero check (mic faces closed or on a standard; caliper jaws closed), smooth travel, no damage.',
      'Check against a standard near the size you are about to measure (setting standard, gauge block, ring).',
      'Periodically: formal calibration by a UKAS lab or your company system; label with the date and ID. Do not use an out-of-date or dropped instrument for acceptance readings.',
      'Mic face flatness/parallelism can be checked with optical flats/parallels (Mitutoyo method).']) + src('MIT-CP', 'MIT-QG')) +
    card('Ovality and taper check', '<p>Measure in two directions at 90° (A and B) at three positions along the seat (end, middle, other end). Ovality = A − B at a position; taper = difference in mean size from one end to the other.</p>' +
      '<div class="row2">' + inp('ov_a1', 'Pos 1 — A (mm)', 'ov') + inp('ov_b1', 'Pos 1 — B at 90°', 'ov') + '</div>' +
      '<div class="row2">' + inp('ov_a2', 'Pos 2 — A (mm)', 'ov') + inp('ov_b2', 'Pos 2 — B at 90°', 'ov') + '</div>' +
      '<div class="row2">' + inp('ov_a3', 'Pos 3 — A (mm)', 'ov') + inp('ov_b3', 'Pos 3 — B at 90°', 'ov') + '</div>' +
      '<div class="row2">' + inp('ov_lo', 'Lower limit (optional)', 'ov', 'mm') + inp('ov_hi', 'Upper limit (optional)', 'ov', 'mm') + '</div>' +
      '<button type="button" class="btn" id="ms-ov-fill">Use last limits from Fits tab</button><div id="ms-r-ov" class="res"></div>') +
    card('Recording', ul([
      'Write down: item and location, instrument and its ID/calibration date, the readings in the pattern taken (e.g. A/B at three positions), units, temperature if it matters, date and your initials.',
      'Record the actual numbers, not just "OK" — trends over time show wear.',
      'Sketch the measuring positions (12 o\'clock = A etc.) so the next fitter can repeat them.',
      'Mark ⚠ anything measured with a lesser tool (e.g. caliper instead of mic).']));

  // ---------- fits ----------
  const rIdx = (d) => D.RANGES.findIndex((r) => d > r[0] && d <= r[1]);
  const sg = (v) => (v > 0 ? '+' : (v < 0 ? '−' : '')) + Math.abs(v);
  function fitResult(hc, sc, d) {
    const i = rIdx(d); if (i < 0) return null;
    const H = D.HOLES[hc][i], s = D.SHAFTS[sc][i];
    const maxC = H[0] - s[1], minC = H[1] - s[0];
    const type = minC >= 0 ? 'Clearance' : (maxC <= 0 ? 'Interference' : 'Transition');
    return { i, H, s, maxC, minC, type, hMax: d + H[0] / 1000, hMin: d + H[1] / 1000, sMax: d + s[0] / 1000, sMin: d + s[1] / 1000 };
  }
  let lastLimits = null;
  CALCS.fit = () => {
    const mode = val('fit_mode'), d = num(val('fit_d'));
    let hc, sc, f = null;
    if (mode === 'common') { f = D.FITS.find((x) => x.id === val('fit')) || D.FITS[0]; hc = f.h; sc = f.s; } else { hc = val('fit_h'); sc = val('fit_s'); }
    if (!Number.isFinite(d)) return errb('Enter the nominal size in mm.');
    const r = fitResult(hc, sc, d);
    if (!r) return errb('Size must be over 3 mm and up to 400 mm (range of the fetched ISO 286-2 tables).');
    const rg = D.RANGES[r.i];
    lastLimits = { hole: [r.hMin, r.hMax], shaft: [r.sMin, r.sMax], label: hc + '/' + sc + ' Ø' + d };
    const fmtF = (v) => (v >= 0 ? v + ' µm clearance' : (-v) + ' µm interference');
    let h = big([
      ['Hole ' + hc, r.hMin.toFixed(3) + ' – ' + r.hMax.toFixed(3) + ' mm', sg(r.H[0]) + ' / ' + sg(r.H[1]) + ' µm · ' + (r.hMin / 25.4).toFixed(4) + ' – ' + (r.hMax / 25.4).toFixed(4) + ' in'],
      ['Shaft ' + sc, r.sMin.toFixed(3) + ' – ' + r.sMax.toFixed(3) + ' mm', sg(r.s[0]) + ' / ' + sg(r.s[1]) + ' µm · ' + (r.sMin / 25.4).toFixed(4) + ' – ' + (r.sMax / 25.4).toFixed(4) + ' in'],
      ['Fit', r.type, 'Loosest: ' + fmtF(r.maxC) + '<br>Tightest: ' + fmtF(r.minC), true]]);
    h += '<p class="note">Size range used: over ' + rg[0] + ' up to ' + rg[1] + ' mm. Nominal ' + d + ' mm = ' + inch(d) + '. A size on a boundary belongs to the lower range.</p>';
    if (f) h += '<p><b>' + f.id + ':</b> ' + f.d + (f.ansi ? '' : ' <span class="flag">⚠ general guidance</span>') + '</p>';
    return h;
  };
  function fitTable() {
    const mode = val('fit_mode');
    let hc, sc; if (mode === 'common') { const f = D.FITS.find((x) => x.id === val('fit')) || D.FITS[0]; hc = f.h; sc = f.s; } else { hc = val('fit_h'); sc = val('fit_s'); }
    return table(['Size (mm)', hc + ' (µm)', sc + ' (µm)', 'Fit (µm)'], D.RANGES.map((rg, i) => { const H = D.HOLES[hc][i], s = D.SHAFTS[sc][i]; return ['>' + rg[0] + '–' + rg[1], sg(H[0]) + ' / ' + sg(H[1]), sg(s[0]) + ' / ' + sg(s[1]), sg(H[0] - s[1]) + ' / ' + sg(H[1] - s[0])]; }));
  }
  SCREENS.fits = () => {
    const mode = val('fit_mode');
    const inputs = mode === 'common'
      ? '<div class="row2">' + sel('fit', 'Fit', 'fit', D.FITS.map((f) => [f.id, f.id])) + inp('fit_d', 'Nominal size (mm)', 'fit') + '</div>'
      : '<div class="row2">' + sel('fit_h', 'Hole class', 'fit', Object.keys(D.HOLES).map((k) => [k, k])) + sel('fit_s', 'Shaft class', 'fit', Object.keys(D.SHAFTS).map((k) => [k, k])) + '</div>' + inp('fit_d', 'Nominal size (mm)', 'fit');
    return card('ISO 286 fits — limits by size', '<div class="seg" id="ms-fitmode"><button type="button" data-m="common"' + (mode === 'common' ? ' class="on"' : '') + '>Common fits</button><button type="button" data-m="any"' + (mode !== 'common' ? ' class="on"' : '') + '>Any hole + shaft</button></div>' +
      inputs + '<div id="ms-r-fit" class="res"></div>' + det('Full table for this pair (3–400 mm)', '<div id="ms-fittab">' + fitTable() + '</div><p class="note">Fit column: loosest / tightest; + = clearance, − = interference.</p>') +
      '<p class="note">Hole-basis system: the hole is H (lower limit = nominal); the shaft letter sets the fit. Bigger tolerance numbers = wider tolerance.</p>' + src('RM-S', 'RM-H', 'PROTO', 'MECH')) +
    card('Fit types at a glance', wtable(['Fit', 'Typical use'], D.FITS.map((f) => ['<b>' + f.id + '</b>', f.d + (f.ansi ? '' : ' ⚠')])) + '<p class="note">Descriptions without ⚠ follow the ANSI B4.2 preferred-fit names quoted by ProtoRFQ; ⚠ ones are general guidance in our own words. The actual clearance/interference above is calculated from the ISO 286-2 tables.</p>' + src('PROTO')) +
    card('Bearing seat checks', ul([
      'Get the shaft and housing tolerance class from the bearing maker for the load and duty (rotating inner ring with normal loads on pumps and motors is usually k5/k6 on the shaft, housing H7 — see the Bearings app).',
      'Look up the limits here for the class and size, then measure the seat with a micrometer (shaft) or bore gauge (housing) in two directions at 90° at both ends and the middle.',
      'Every reading must fall inside the limits; ovality and taper also eat into the fit — use the <a href="#" data-go="good">ovality and taper check</a>.',
      'Check the shoulder is square and the fillet radius is smaller than the bearing chamfer.',
      'Measure the bearing at the same temperature as the shaft.']) + '<p><a class="btn" href="../bearings/">Open Bearings app →</a></p>');
  };

  // ---------- fractions ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const fracStr = (n, den) => { if (n === 0) return '0'; const w = Math.floor(n / den), r = n % den; if (!r) return String(w); const g = gcd(r, den); return (w ? w + ' ' : '') + (r / g) + '/' + (den / g); };
  function parseLen(q) {
    const t = String(q || '').trim().toLowerCase().replace(',', '.');
    if (!t) return null;
    const isIn = /("|in|inch)/.test(t), isMm = /mm/.test(t);
    const core = t.replace(/("|inches|inch|in|mm)/g, '').trim();
    let m = core.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (m) return { inch: Number(m[1]) + Number(m[2]) / Number(m[3]), how: 'fraction' };
    m = core.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (m) return { inch: Number(m[1]) / Number(m[2]), how: 'fraction' };
    const v = Number(core); if (!Number.isFinite(v)) return null;
    if (isIn) return { inch: v, how: 'inch' };
    if (isMm) return { inch: v / 25.4, how: 'mm' };
    return { inch: v / 25.4, how: 'mm', guess: true };
  }
  CALCS.fr = () => {
    const p = parseLen(val('fr_q'));
    document.querySelectorAll('#ms-frtab tr.hl').forEach((r) => r.classList.remove('hl'));
    if (!p) return '<p class="note">Type a size: <b>9.5</b> (mm), <b>0.375 in</b>, <b>3/8</b> or <b>1 1/4</b>. Plain numbers are taken as mm.</p>';
    const inv = p.inch, mm = inv * 25.4;
    const n64 = Math.round(inv * 64), e64 = mm - n64 * 25.4 / 64;
    const n32 = Math.round(inv * 32), n16 = Math.round(inv * 16);
    const row = n64 % 64; const rowEl = row > 0 && n64 < 64 ? $('ms-fr-' + row) : null;
    if (rowEl) { rowEl.classList.add('hl'); }
    const errTxt = (e) => (Math.abs(e) < 0.0005 ? 'exact' : (e > 0 ? 'size is ' + e.toFixed(3) + ' mm over' : 'size is ' + (-e).toFixed(3) + ' mm under'));
    return big([
      ['You entered', p.how === 'mm' ? mm.toFixed(3) + ' mm' : (p.how === 'inch' ? inv.toFixed(4) + ' in' : fracStr(Math.round(inv * 64), 64) + ' in'), p.how === 'mm' ? '= ' + inv.toFixed(4) + ' in' : '= ' + mm.toFixed(3) + ' mm'],
      ['Nearest 1/64', fracStr(n64, 64) + ' in', (n64 * 25.4 / 64).toFixed(3) + ' mm · ' + errTxt(e64)],
      ['Nearest 1/32', fracStr(n32, 32) + ' in', (n32 * 25.4 / 32).toFixed(3) + ' mm · ' + errTxt(mm - n32 * 25.4 / 32)],
      ['Nearest 1/16', fracStr(n16, 16) + ' in', (n16 * 25.4 / 16).toFixed(3) + ' mm · ' + errTxt(mm - n16 * 25.4 / 16)]]) +
      (p.guess ? '<p class="note">Read as mm. Add "in" or " for inches.</p>' : '') +
      (rowEl ? '<p class="note">Highlighted in the chart below.</p>' : '');
  };
  SCREENS.frac = () => {
    const rows = [];
    for (let i = 1; i <= 64; i++) { const r = [fracStr(i, 64), (i / 64).toFixed(6).replace(/0+$/, '').replace(/\.$/, ''), (i * 25.4 / 64).toFixed(4)]; r.id = 'ms-fr-' + i; r.cls = i % 8 === 0 ? 'eighth' : ''; rows.push(r); }
    return card('Find a size', inp('fr_q', 'mm, decimal inch or fraction', 'fr', 'e.g. 9.5 · 0.375 in · 3/8 · 1 1/4', 'text') + '<div id="ms-r-fr" class="res"></div>' +
      '<p class="note">1 in = 25.4 mm exactly, so the chart is calculated, not looked up.</p>') +
    card('Fractions, decimal inch and mm — 1/64 to 1 in', '<div id="ms-frtab">' + table(['Fraction (in)', 'Decimal (in)', 'mm'], rows, 'frac') + '</div><p class="note">Bold rows are eighths. For sizes over 1 in, add 25.4 mm per whole inch (or use Find a size).</p>');
  };

  // ---------- sources ----------
  SCREENS.src = () => card('Sources', '<p class="note">All text is written in our own words from these references. Tables in the Fits tab are ISO 286-2 values as published by RoyMech and cross-checked against ProtoRFQ and MechSheet. ⚠ marks things that vary by maker or need checking on your own instrument.</p><ol class="srcs">' +
    D.SOURCES.map((s) => '<li id="src-' + s.id + '"><b>' + esc(s.t) + '</b><br><a href="' + s.u + '" target="_blank" rel="noopener">' + esc(s.u.replace(/^https?:\/\//, '').slice(0, 70)) + '</a><br><span class="muted">' + esc(s.n) + '</span></li>').join('') + '</ol>') +
    card('Gaps', ul([
      'ISO 286 fits cover over 3 mm to 400 mm and the classes in the fetched tables only (no c11, d9, s6, u6 shafts).',
      'No instrument accuracy specs (e.g. ±µm for a given caliper or mic) — check the maker\'s data for your tool.',
      'Machine-specific limits (runout, end float, alignment) are not included; use the equipment manual.']));

  // ---------- practice ----------
  const PT = [
    { id: 'vm02', t: 'Vernier 0.02 mm', v: 'm02', gen: () => ({ n: ri(0, 7500), base: 0 }) },
    { id: 'vm05', t: 'Vernier 0.05 mm', v: 'm05', gen: () => ({ n: ri(0, 3000), base: 0 }) },
    { id: 'vi001', t: 'Vernier .001 in', v: 'i001', gen: () => ({ n: ri(0, 6000), base: 0 }) },
    { id: 'mm01', t: 'Mic 0.01 mm', m: 'm01', gen: () => ({ n: ri(0, 2499), base: pick([0, 25, 50]) }) },
    { id: 'mi001', t: 'Mic .001 in', m: 'i001', gen: () => ({ n: ri(0, 999), base: pick([0, 1, 2]) }) },
    { id: 'mm001', t: 'Vernier mic 0.001 mm', m: 'm001', gen: () => ({ n: ri(0, 24999), base: pick([0, 25]) }) },
    { id: 'mi0001', t: 'Vernier mic .0001 in', m: 'i0001', gen: () => ({ n: ri(0, 9999), base: pick([0, 1]) }) },
    { id: 'dm01', t: 'Depth mic 0.01 mm', m: 'dm01', gen: () => ({ n: ri(0, 2499), base: pick([0, 25, 50]) }) },
  ];
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  const PR = Object.assign({ on: ['vm02', 'vi001', 'mm01', 'mi001'], att: 0, ok: 0, streak: 0, best: 0, by: {}, zoom: 2, q: null }, store.get('measureRef.practice', {}) || {});
  const psave = () => store.set('measureRef.practice', PR);
  function newQ() {
    const pool = PT.filter((p) => PR.on.includes(p.id)); const p = pick(pool.length ? pool : PT);
    const g = p.gen(); PR.q = { id: p.id, n: g.n, base: g.base, done: false, tried: false, shown: false, last: '' }; psave();
  }
  function qInfo() {
    const q = PR.q, p = PT.find((x) => x.id === q.id), show = q.shown || q.done;
    if (p.v) { const r = SC.vernier(p.v, q.n, { show, zoom: PR.zoom }); return { p, r, unit: r.K.unit, res: r.K.res, dp: r.K.dp, value: r.value, expl: vernExplain(r, p.v), isV: true }; }
    const r = SC.mic(p.m, q.n, q.base, { show }); const dp = Math.round(-Math.log10(r.K.res));
    return { p, r, unit: r.K.unit, res: r.K.res, dp, value: r.value, expl: micExplain(r, q.base, p.m), isV: false };
  }
  function drawQ() {
    if (!PR.q || !PT.find((x) => x.id === PR.q.id)) newQ();
    const I = qInfo(), q = PR.q;
    const zoomSeg = I.isV ? '<div class="seg zoom" id="ms-zoom">' + [1, 2, 3].map((z) => '<button type="button" data-z="' + z + '"' + (PR.zoom === z ? ' class="on"' : '') + '>' + z + '× zoom</button>').join('') + '</div>' : '';
    let fb = '';
    if (q.done || q.shown) {
      const other = I.unit === 'mm' ? inch(I.value) : mmOf(I.value, I.dp >= 4 ? 3 : 2);
      const head = q.done && !q.shown ? okb('✔ Correct — <b>' + I.value.toFixed(I.dp) + ' ' + I.unit + '</b> (' + other + ')') : '<div class="infobox">Answer: <b>' + I.value.toFixed(I.dp) + ' ' + I.unit + '</b> (' + other + ')</div>';
      fb = head + I.expl;
    } else if (q.tried) fb = errb('Not quite' + (q.last ? ' — you entered ' + esc(q.last) : '') + '. Look again, or tap Reveal for the working.');
    $('ms-pq').innerHTML = '<h2>' + I.p.t + (q.base ? ' <span class="pill">' + (I.p.m === 'dm01' ? 'rod ' + q.base + '–' + (q.base + 25) + ' mm' : 'range ' + q.base + '–' + (q.base + (I.unit === 'mm' ? 25 : 1)) + ' ' + I.unit) + '</span>' : '') + '</h2>' +
      zoomSeg + (I.isV ? scaleBox(I.r.svg, 'ms-sbox') : I.r.svg) +
      (I.isV ? '<p class="note">Swipe the scale sideways to scan the vernier. Main-scale numbers on metric calipers are cm.</p>' : '') +
      '<label class="ansl" for="ms-ans">Your reading (' + I.unit + ', ' + I.dp + ' decimal places)</label>' +
      '<div class="ansrow"><input type="text" inputmode="decimal" autocomplete="off" id="ms-ans" placeholder="' + (I.unit === 'mm' ? (0).toFixed(I.dp) : '.' + '0'.repeat(I.dp)) + '"' + (q.done || q.shown ? ' disabled' : '') + '><button type="button" class="btn pri" id="ms-check"' + (q.done || q.shown ? ' disabled' : '') + '>Check</button></div>' +
      '<div class="btnrow"><button type="button" class="btn" id="ms-reveal"' + (q.done || q.shown ? ' disabled' : '') + '>Reveal</button><button type="button" class="btn pri" id="ms-next">Next scale →</button></div>' +
      '<div id="ms-fb">' + fb + '</div>';
    if (I.isV) { const b = $('ms-sbox'); if (b) b.scrollLeft = Math.max(0, I.r.zeroX - 50); }
    drawScore();
  }
  function score(ok) {
    const q = PR.q; if (q.tried || q.shown || q.done) return;
    PR.att++; const b = PR.by[q.id] || (PR.by[q.id] = { a: 0, o: 0 }); b.a++;
    if (ok) { PR.ok++; b.o++; PR.streak++; PR.best = Math.max(PR.best, PR.streak); } else PR.streak = 0;
  }
  function check() {
    const I = qInfo(), q = PR.q, raw = $('ms-ans').value, a = num(raw);
    if (!Number.isFinite(a)) { $('ms-fb').innerHTML = errb('Type a number, e.g. ' + (I.unit === 'mm' ? '23.34' : '.359')); return; }
    const ok = Math.abs(a - I.value) < I.res / 2 - 1e-9;
    score(ok); q.tried = true; q.last = raw; if (ok) q.done = true; psave(); drawQ();
  }
  function drawScore() {
    const pct = PR.att ? Math.round(100 * PR.ok / PR.att) + '%' : '—';
    $('ms-psc').innerHTML = big([['Score (first try)', PR.ok + ' / ' + PR.att, pct], ['Streak', String(PR.streak), 'Best ' + PR.best]]) +
      det('Score by scale type', table(['Type', 'Right', 'Tried'], PT.map((p) => { const b = PR.by[p.id] || { a: 0, o: 0 }; return [p.t, String(b.o), String(b.a)]; })) + '<button type="button" class="btn" id="ms-preset">Reset score</button>');
  }
  SCREENS.prac = () => card('★ Practice reading scales', '<p>Pick the scales to practise, read the drawing, type your reading and check it. Only your first try counts towards the score, which is kept on this phone.</p>' +
      '<div class="chips" id="ms-chips">' + PT.map((p) => '<button type="button" data-p="' + p.id + '"' + (PR.on.includes(p.id) ? ' class="on"' : '') + '>' + p.t + '</button>').join('') + '</div><div id="ms-psc"></div>') +
    '<section class="card" id="ms-pq"></section>';

  // ---------- calculators ----------
  CALCS.cos = () => { const r = num(val('cos_r')), a = num(val('cos_a')); if (!Number.isFinite(r) || !Number.isFinite(a) || a < 0 || a >= 90) return errb('Enter a reading and an angle from 0 to 89°.'); const c = Math.cos(a * Math.PI / 180); return big([['True movement', (r * c).toFixed(4), 'reading × cos ' + a + '° (' + c.toFixed(3) + ')'], ['Over-read', (r - r * c).toFixed(4), ((1 - c) * 100).toFixed(1) + '% of the reading']]); };
  CALCS.al = () => { const rim = num(val('al_rim')), face = num(val('al_face')), dia = num(val('al_dia')); if (![rim, face, dia].every(Number.isFinite) || dia <= 0) return errb('Enter rim TIR, face TIR and the face diameter.'); return big([['Centre offset', (rim / 2).toFixed(3) + ' mm', 'half the rim TIR'], ['Angularity', (face / dia * 100).toFixed(3) + ' mm/100 mm', (face / dia * 1000).toFixed(2) + ' mm per metre']]) + '<p class="note">Assumes both shafts turned together and readings corrected for bar sag. Compare with the coupling maker\'s limits ⚠.</p>'; };
  CALCS.th = () => { const L = num(val('th_l')), dt = num(val('th_d')); if (!Number.isFinite(L) || !Number.isFinite(dt)) return errb('Enter a length and a temperature difference.'); const g = L * dt * 10.2e-3; return big([['Steel size change', (g >= 0 ? '+' : '−') + Math.abs(g).toFixed(1) + ' µm', 'using 10.2 µm/m/°C (±1)'], ['In mm', (g / 1000).toFixed(4) + ' mm', (g / 25400).toFixed(5) + ' in']]); };
  CALCS.sl = () => {
    const t = num(val('sl_t')); if (!Number.isFinite(t)) return errb('Enter a size in mm.');
    let u = Math.round(t * 10000); if (Math.abs(u - t * 10000) > 0.01 || u % 5) return errb('M88 builds sizes in steps of 0.0005 mm.');
    const blocks = [];
    if (u % 10 === 5) { blocks.push(1.0005); u -= 10005; }
    const th = Math.round(u / 10) % 10; if (th) { blocks.push(1 + th / 1000); u -= 10000 + th * 10; }
    const hu = Math.round(u / 100) % 50; if (hu) { blocks.push(1 + hu / 100); u -= 10000 + hu * 100; }
    if (u < 0) return errb('Too small for this method — use fewer blocks or a different set.');
    const half = (u / 10000) % 10; if (half) { blocks.push(half); u -= half * 10000; }
    let tens = Math.round(u / 100000); const tb = [];
    for (let b = 10; b >= 1 && tens > 0; b--) if (b <= tens) { tb.push(b * 10); tens -= b; }
    if (tens > 0) return errb('Too big for one M88 set (each block used once).');
    blocks.push(...tb);
    if (blocks.some((b) => b <= 0)) return errb('Cannot build that size with this method.');
    const sum = blocks.reduce((a, b) => a + b, 0);
    return '<p><b>' + blocks.length + ' blocks:</b> ' + blocks.map((b) => '<span class="pill">' + (+b.toFixed(4)) + '</span>').join(' + ') + ' = <b>' + sum.toFixed(4) + ' mm</b> (' + inch(sum, 5) + ')</p><p class="note">Method: clear the last decimal first (1.0005, then 1.00x, then 1.xx), then the 0.5 mm steps, then the tens.</p>';
  };
  CALCS.ov = () => {
    const P = [1, 2, 3].map((i) => [num(val('ov_a' + i)), num(val('ov_b' + i))]);
    const have = P.filter((p) => p.every(Number.isFinite));
    if (!have.length) return '<p class="note">Enter at least one pair of readings.</p>';
    const lo = num(val('ov_lo')), hi = num(val('ov_hi')), lim = Number.isFinite(lo) && Number.isFinite(hi);
    const rows = P.map((p, i) => { if (!p.every(Number.isFinite)) return ['Pos ' + (i + 1), '—', '—', '—']; const ov = Math.abs(p[0] - p[1]) * 1000, mean = (p[0] + p[1]) / 2; const okk = !lim || p.every((v) => v >= lo - 1e-9 && v <= hi + 1e-9); return ['Pos ' + (i + 1), mean.toFixed(4), ov.toFixed(1), lim ? (okk ? '<span class="g-ok">in limits</span>' : '<span class="g-bad">OUT</span>') : '—']; });
    let h = table(['Position', 'Mean (mm)', 'Ovality (µm)', 'Limits'], rows);
    const means = P.filter((p) => p.every(Number.isFinite)).map((p) => (p[0] + p[1]) / 2);
    if (P[0].every(Number.isFinite) && P[2].every(Number.isFinite)) { const tp = ((P[2][0] + P[2][1]) / 2 - (P[0][0] + P[0][1]) / 2) * 1000; h += '<p><b>Taper</b> (pos 3 − pos 1): ' + (tp >= 0 ? '+' : '−') + Math.abs(tp).toFixed(1) + ' µm</p>'; }
    if (means.length) h += '<p class="note">Biggest ovality: ' + Math.max(...P.filter((p) => p.every(Number.isFinite)).map((p) => Math.abs(p[0] - p[1]) * 1000)).toFixed(1) + ' µm. Compare ovality and taper with the bearing or seal maker\'s form limits ⚠.</p>';
    return h;
  };

  // ---------- navigation and events ----------
  const TABS = [['vern', 'Verniers'], ['mic', 'Micrometers'], ['depth', 'Depth mics'], ['bore', 'Bore gauges'], ['dial', 'Dial & DTI'], ['other', 'Other gauges'], ['good', 'Good practice'], ['fits', 'Fits']];
  const TABS2 = [['prac', '★ Practice'], ['frac', 'Fractions'], ['src', 'Sources']];
  const AFTER = { dial: ['cos', 'al'], other: ['sl'], good: ['th', 'ov'], fits: ['fit'], frac: ['fr'] };
  function go(tab, noScroll) {
    if (!SCREENS[tab]) tab = 'prac';
    S.tab = tab; save();
    $('ms-nav').innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
    $('ms-nav2').innerHTML = TABS2.map((t) => '<button type="button" data-tab="' + t[0] + '" class="' + (t[0] === 'prac' ? 'star' : '') + (t[0] === tab ? ' on' : '') + '">' + t[1] + '</button>').join('');
    $('ms-main').innerHTML = SCREENS[tab]();
    (AFTER[tab] || []).forEach(runCalc);
    if (tab === 'prac') drawQ();
    if (!noScroll) window.scrollTo(0, 0);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.tab) { go(t.dataset.tab); return; }
    if (t.dataset.go) { e.preventDefault(); go(t.dataset.go); return; }
    if (t.dataset.src) { e.preventDefault(); go('src', true); const el = $('src-' + t.dataset.src); if (el) el.scrollIntoView(); return; }
    if (t.dataset.m && t.closest('#ms-fitmode')) { S.fit_mode = t.dataset.m; save(); go('fits', true); return; }
    if (t.dataset.p) { const i = PR.on.indexOf(t.dataset.p); if (i >= 0) { if (PR.on.length > 1) PR.on.splice(i, 1); } else PR.on.push(t.dataset.p); t.classList.toggle('on', PR.on.includes(t.dataset.p)); psave(); return; }
    if (t.dataset.z) { PR.zoom = Number(t.dataset.z); psave(); drawQ(); return; }
    if (t.id === 'ms-check') { check(); return; }
    if (t.id === 'ms-reveal') { score(false); PR.q.shown = true; psave(); drawQ(); return; }
    if (t.id === 'ms-next') { newQ(); drawQ(); const a = $('ms-ans'); if (a) a.focus({ preventScroll: true }); return; }
    if (t.id === 'ms-preset') { if (confirm('Reset your practice score?')) { PR.att = 0; PR.ok = 0; PR.streak = 0; PR.best = 0; PR.by = {}; psave(); drawScore(); } return; }
    if (t.id === 'ms-ov-fill') { if (!lastLimits) { $('ms-r-ov').innerHTML = errb('Look up a fit in the Fits tab first.'); return; } const w = confirm('Use the SHAFT limits for ' + lastLimits.label + '? (Cancel = use the HOLE limits)') ? lastLimits.shaft : lastLimits.hole; S.ov_lo = w[0].toFixed(3); S.ov_hi = w[1].toFixed(3); save(); $('ms-ov_lo').value = S.ov_lo; $('ms-ov_hi').value = S.ov_hi; runCalc('ov'); return; }
  });
  document.addEventListener('input', (e) => {
    const el = e.target; if (!el.dataset || !el.dataset.k) return;
    S[el.dataset.k] = el.value; save(); runCalc(el.dataset.c);
    if (el.dataset.c === 'fit' && $('ms-fittab')) $('ms-fittab').innerHTML = fitTable();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'ms-ans') check(); });
  window.MsUI = { go };
  go(S.tab || 'prac', true);
})();
