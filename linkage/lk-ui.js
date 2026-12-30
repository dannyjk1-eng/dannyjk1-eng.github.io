/* lk-ui.js — state, live drawing, DXF / print / copy. */
(function () {
  'use strict';

  var Data = window.LinkageData;
  var Logic = window.LinkageLogic;
  var Drawing = window.LinkageDrawing;
  var KEY = 'linkage-designer-state-v1';
  var state = load();
  var playing = false;
  var animDir = 1;
  var animSpeed = 1;
  var animTheta = 0;
  var rafId = 0;
  var lastTs = 0;
  var DT_CAP = 0.05;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(clone(Logic.defaults()), JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return clone(Logic.defaults());
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function field(id, label, unit, value) {
    var u = unit ? '<span class="unit">' + unit + '</span>' : '';
    return '<label class="field"><span>' + label + '</span><div class="input-wrap"><input type="number" id="' + id +
      '" inputmode="decimal" step="any" value="' + esc(value) + '">' + u + '</div></label>';
  }

  function renderFields() {
    var html = '';
    if (state.mech === 'slider') {
      html = field('in-cs-crank', 'Crank', 'mm', state.csCrank) +
        field('in-cs-rod', 'Connecting rod', 'mm', state.csRod) +
        field('in-cs-off', 'Slider offset', 'mm', state.csOffset) +
        field('in-cs-ang', 'Input angle', '°', state.csAngle);
      $('mech-note').textContent = 'Crank and rod lengths pin centre to pin centre. Offset is the slider line above Datum A.';
    } else if (state.mech === 'bell') {
      html = field('in-bc-in', 'Input arm', 'mm', state.bcIn) +
        field('in-bc-out', 'Output arm', 'mm', state.bcOut) +
        field('in-bc-arm', 'Arm angle', '°', state.bcArm) +
        field('in-bc-ang', 'Input swing now', '°', state.bcAngle) +
        field('in-bc-force', 'Input force', 'N', state.bcForce);
      if (state.bcMode === 'travel') html += field('in-bc-travel', 'Input travel', 'mm', state.bcTravel);
      else html += field('in-bc-swing', 'Input swing', '°', state.bcSwing);
      html += '<label class="field"><span>Input given as</span><select id="in-bc-mode"><option value="swing"' +
        (state.bcMode === 'swing' ? ' selected' : '') + '>Swing (°)</option><option value="travel"' +
        (state.bcMode === 'travel' ? ' selected' : '') + '>Travel (mm)</option></select></label>';
      $('mech-note').textContent = 'Arm lengths pin centre to pin centre. Travel is the arc at the pin.';
    } else {
      html = field('in-ground', 'Ground P1–P4', 'mm', state.ground) +
        field('in-crank', 'Crank P1–P2', 'mm', state.crank) +
        field('in-coupler', 'Coupler P2–P3', 'mm', state.coupler) +
        field('in-rocker', 'Rocker P4–P3', 'mm', state.rocker) +
        field('in-angle-n', 'Input angle', '°', state.angle) +
        field('in-along', 'C along P2–P3', '', state.cAlong) +
        field('in-offc', 'C offset', 'mm', state.cOffset);
      $('mech-note').textContent = 'Link lengths measured pin centre to pin centre. Coupler point C is a fraction along P2–P3 plus a left-hand offset.';
    }
    $('fields').innerHTML = html;
    document.querySelectorAll('[data-mech]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-mech') === state.mech);
    });
    $('btn-flip').hidden = state.mech === 'bell';
    $('slider-row').hidden = state.mech === 'bell';
  }

  function fillMaterial() {
    $('in-mat').innerHTML = Data.MATERIALS.map(function (m) {
      return '<option value="' + m.id + '"' + (m.id === state.material ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    }).join('');
    $('in-width').value = state.linkWidth;
    $('in-pin').value = state.pinDia;
  }

  function kpiHtml(result) {
    if (result.mech === 'slider') {
      return '<div><b>TYPE</b><span>' + esc(result.klass.type) + '</span></div>' +
        '<div><b>STROKE</b><span>' + Logic.fmt(result.stroke, 1) + ' mm</span></div>' +
        '<div><b>SLIDER X</b><span>' + Logic.fmt(result.sliderX, 1) + ' mm</span></div>' +
        '<div><b>CLASH CHECK</b><span class="' + (result.clash === 'Clear' ? 'good' : 'poor') + '">' + esc(result.clash) + '</span></div>';
    }
    if (result.mech === 'bell') {
      return '<div><b>OUTPUT SWING</b><span>' + Logic.fmt(result.swing, 1) + '°</span></div>' +
        '<div><b>OUTPUT TRAVEL</b><span>' + Logic.fmt(result.outTravel, 1) + ' mm</span></div>' +
        '<div><b>OUTPUT FORCE</b><span>' + Logic.fmt(result.outForce, 1) + ' N</span></div>' +
        '<div><b>ASSUMPTION</b><span>Forces ⊥ arms</span></div>';
    }
    var tone = result.rating.tone || '';
    return '<div><b>GRASHOF TYPE</b><span>' + esc(result.klass.type) + '</span></div>' +
      '<div><b>OUTPUT SWING</b><span>' + Logic.fmt(result.swing, 1) + '°</span></div>' +
      '<div><b>TRANSMISSION ANGLE</b><span class="' + tone + '">' + Logic.fmt(result.mu, 0) + '° now</span><span class="sub ' + tone + '">min ' + Logic.fmt(result.muMin, 0) + '° · ' + esc(result.rating.label) + '</span></div>' +
      '<div><b>CLASH CHECK</b><span class="' + (result.clash === 'Clear' ? 'good' : 'poor') + '">' + esc(result.clash) + '</span></div>';
  }

  function currentAngle() {
    if (state.mech === 'slider') return Logic.num(state.csAngle, 40);
    if (state.mech === 'bell') return Logic.num(state.bcAngle, 0);
    return Logic.num(state.angle, 60);
  }

  function setAngle(theta) {
    var shown = theta > 360 ? theta - 360 : theta;
    if (state.mech === 'slider') state.csAngle = String(shown);
    else if (state.mech === 'bell') state.bcAngle = String(theta);
    else state.angle = String(shown);
  }

  function syncPlayUi(result) {
    var motion = Logic.animMotion(result);
    var btn = $('btn-play');
    if (!btn) return motion;
    btn.disabled = !motion.canPlay;
    btn.textContent = playing ? 'Pause' : 'Play';
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    document.querySelectorAll('[data-speed]').forEach(function (b) {
      b.classList.toggle('active', Number(b.getAttribute('data-speed')) === animSpeed);
    });
    return motion;
  }

  function pauseAnim() {
    if (!playing && !rafId) {
      lastTs = 0;
      return;
    }
    playing = false;
    lastTs = 0;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    var btn = $('btn-play');
    if (btn) {
      btn.textContent = 'Play';
      btn.setAttribute('aria-pressed', 'false');
    }
    save();
  }

  function tick(ts) {
    rafId = 0;
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(DT_CAP, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    var preview = Logic.compute(state);
    var motion = Logic.animMotion(preview);
    if (!motion.canPlay) {
      pauseAnim();
      refresh(false);
      return;
    }
    var stepped = Logic.stepAnim(animTheta, animDir, dt, animSpeed, motion);
    animTheta = stepped.theta;
    animDir = stepped.dir;
    setAngle(animTheta);
    refresh(false);
    if (playing) rafId = requestAnimationFrame(tick);
  }

  function startAnim() {
    var result = Logic.compute(state);
    var motion = Logic.animMotion(result);
    if (!motion.canPlay) {
      pauseAnim();
      syncPlayUi(result);
      return;
    }
    animTheta = motion.full ? result.theta : (result.mech === 'bell' ? currentAngle() : result.theta);
    if (motion.wrap && Logic.wrap360(animTheta) < motion.min) animTheta = Logic.wrap360(animTheta) + 360;
    if (!motion.full) {
      if (animTheta <= motion.min + 1e-6) animDir = 1;
      else if (animTheta >= motion.max - 1e-6) animDir = -1;
    } else animDir = 1;
    playing = true;
    lastTs = 0;
    syncPlayUi(result);
    rafId = requestAnimationFrame(tick);
  }

  function refresh(rebuild) {
    if (rebuild) renderFields();
    fillMaterial();
    var result = Logic.compute(state);
    if (!playing) {
      /* Keep the asked angle so a base-plate hit still warns after the field shows the clamp. */
      if (result.mech === 'fourbar' && !(result.warns || []).some(function (w) { return /Hits base plate at/.test(w); })) {
        state.angle = String(Math.round(result.theta));
      }
      if (result.mech === 'slider' && !(result.warns || []).some(function (w) { return /Hits base plate at/.test(w); })) {
        state.csAngle = String(Math.round(result.theta));
      }
    }
    var range = result.range || { full: true, min: 0, max: 360 };
    var slider = $('in-angle');
    if (result.mech !== 'bell') {
      slider.min = range.full ? 0 : Math.floor(range.min);
      slider.max = range.full ? 360 : Math.ceil(range.max > 360 ? range.max : range.max);
      if (!range.full && range.wrap) { slider.min = 0; slider.max = 360; }
      slider.value = String(Math.round(result.theta > 360 ? result.theta - 360 : result.theta));
      $('sl-min').textContent = slider.min + '°';
      $('sl-max').textContent = (range.full ? 360 : Math.round(range.max > 360 ? range.max - 360 : range.max)) + '°';
      $('sl-val').textContent = Math.round(result.theta) + '°';
      var angleField = $(state.mech === 'slider' ? 'in-cs-ang' : 'in-angle-n');
      if (angleField && document.activeElement !== angleField) {
        angleField.value = String(Math.round(result.theta > 360 ? result.theta - 360 : result.theta));
      }
    } else {
      var bellField = $('in-bc-ang');
      if (bellField && document.activeElement !== bellField) {
        bellField.value = playing ? String(Math.round(Logic.num(state.bcAngle, 0))) : state.bcAngle;
      }
    }
    $('kpi').innerHTML = kpiHtml(result);
    $('drawing-host').innerHTML = Drawing.render(result, state);
    $('pin-table').querySelector('tbody').innerHTML = (result.pins || []).map(function (p) {
      return '<tr><td>' + esc(p.id) + '</td><td>' + esc(p.desc) + '</td><td class="num">' + Logic.fmt(p.x, 1) +
        '</td><td class="num">' + Logic.fmt(p.y, 1) + '</td></tr>';
    }).join('');
    $('cut-table').querySelector('tbody').innerHTML = (result.cuts || []).map(function (c) {
      return '<tr><td>' + esc(c.item) + '</td><td>' + esc(c.link) + '</td><td>' + esc(c.centres) +
        '</td><td class="num">' + Logic.fmt(c.cc, 1) + '</td><td>' + esc(c.qty) + '</td></tr>';
    }).join('');
    var err = $('err-box');
    if (result.errors && result.errors.length) {
      err.hidden = false;
      err.innerHTML = '<ul>' + result.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>';
    } else err.hidden = true;
    var warn = $('warn-box');
    var notes = (result.warns || []).slice();
    if (result.klass && result.klass.plain) notes.unshift(result.klass.plain);
    if (result.mech === 'fourbar' && isFinite(result.muMin)) {
      notes.push('Transmission angle over the motion: ' + Logic.fmt(result.muMin, 1) + '° to ' + Logic.fmt(result.muMax, 1) +
        '°. Rating uses the greatest departure from 90°.');
    }
    if (notes.length) {
      warn.hidden = false;
      warn.innerHTML = '<ul>' + notes.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>';
    } else warn.hidden = true;
    var T = Data.TRANSMISSION;
    $('source-box').innerHTML =
      '<p>This tool is 2D geometry only. There is no strength check and no friction.</p>' +
      '<p>Four-bar position uses the circle-intersection construction. Grashof class follows the shortest-plus-longest rule. Transmission angle is the angle at the output pin between the coupler and the output link.</p>' +
      '<p>Transmission-angle rating: the optimum is 90°. A published four-bar note treats a greatest departure from 90° of more than 40° or 50° as a lock-up risk, depending on the job, and advises keeping that departure within 40° or 50° when in doubt. This app rates Good at 40° or less, Fair up to 50°, and Poor beyond 50°. Source: <a href="' +
      T.sourceUrl + '">' + esc(T.sourceTitle) + '</a>. ' + esc(T.royMechNote) +
      ' <a href="' + T.royMechUrl + '">' + esc(T.royMechTitle) + '</a>.</p>' +
      '<p>Material names and densities are the same set used in the baseplate designer. ⚠ marks a guide value that depends on the job: the 40° / 50° bands are application-dependent.</p>' +
      '<p>Reference only. Check pin fits, clearances and the finished linkage before cutting.</p>';
    if (!playing) save();
    var motion = syncPlayUi(result);
    if (playing && !motion.canPlay) pauseAnim();
    return result;
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function bindNumber(id, key) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', function () { state[key] = el.value; refresh(false); });
  }

  document.addEventListener('click', function (e) {
    var mech = e.target.closest('[data-mech]');
    if (mech) { pauseAnim(); state.mech = mech.getAttribute('data-mech'); refresh(true); return; }
    if (e.target.id === 'btn-reset') { pauseAnim(); state = clone(Logic.defaults()); refresh(true); return; }
    if (e.target.id === 'btn-play') {
      if (playing) { pauseAnim(); refresh(false); }
      else startAnim();
      return;
    }
    var speedBtn = e.target.closest('[data-speed]');
    if (speedBtn) {
      animSpeed = Number(speedBtn.getAttribute('data-speed')) || 1;
      syncPlayUi(Logic.compute(state));
      return;
    }
    if (e.target.id === 'btn-flip') {
      if (state.mech === 'slider') state.csFlip = state.csFlip === 'crossed' ? 'open' : 'crossed';
      else state.flip = state.flip === 'crossed' ? 'open' : 'crossed';
      refresh(false);
      return;
    }
    if (e.target.id === 'btn-dxf') {
      var r = Logic.compute(state);
      if (!r.fab.ok) { refresh(false); return; }
      download('linkage-djk.dxf', Logic.buildDxf(state, r), 'application/dxf');
      return;
    }
    if (e.target.id === 'btn-copy') {
      var txt = Logic.coordsText(Logic.compute(state));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () { window.prompt('Copy pin coordinates', txt); });
      } else window.prompt('Copy pin coordinates', txt);
      return;
    }
    if (e.target.id === 'btn-print') {
      pauseAnim();
      $('print-sheet').innerHTML = Drawing.renderSheet(Logic.compute(state), state);
      window.print();
    }
  });

  document.addEventListener('pointerdown', function (e) {
    if (e.target.id === 'in-angle') pauseAnim();
  });

  document.addEventListener('input', function (e) {
    var map = {
      'in-ground': 'ground', 'in-crank': 'crank', 'in-coupler': 'coupler', 'in-rocker': 'rocker',
      'in-angle-n': 'angle', 'in-along': 'cAlong', 'in-offc': 'cOffset',
      'in-cs-crank': 'csCrank', 'in-cs-rod': 'csRod', 'in-cs-off': 'csOffset', 'in-cs-ang': 'csAngle',
      'in-bc-in': 'bcIn', 'in-bc-out': 'bcOut', 'in-bc-arm': 'bcArm', 'in-bc-ang': 'bcAngle',
      'in-bc-force': 'bcForce', 'in-bc-swing': 'bcSwing', 'in-bc-travel': 'bcTravel',
      'in-width': 'linkWidth', 'in-pin': 'pinDia'
    };
    if (e.target.id === 'in-angle') {
      pauseAnim();
      if (state.mech === 'slider') state.csAngle = e.target.value;
      else state.angle = e.target.value;
      refresh(false);
      return;
    }
    if (map[e.target.id]) { pauseAnim(); state[map[e.target.id]] = e.target.value; refresh(false); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'in-mat') { pauseAnim(); state.material = e.target.value; refresh(false); }
    if (e.target.id === 'in-bc-mode') { pauseAnim(); state.bcMode = e.target.value; refresh(true); }
  });
  document.addEventListener('focusout', function (e) {
    if (e.target.id === 'in-angle-n' || e.target.id === 'in-cs-ang' || e.target.id === 'in-bc-ang' || e.target.id === 'in-angle') {
      refresh(false);
    }
  });
  window.addEventListener('beforeprint', function () { pauseAnim(); });

  refresh(true);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline unsupported */ });
    });
  }
})();
