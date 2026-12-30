/* lk-logic.js — planar four-bar, crank-slider and bell-crank geometry,
 * Grashof class, transmission angle, clash checks and DXF outlines.
 * 2D kinematics only: no strength check and no friction.
 */
(function (root) {
  'use strict';

  var D = root.LinkageData;
  var EPS = 1e-9;
  var DEG = Math.PI / 180;

  function num(v, fallback) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : fallback;
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function round(n, dp) {
    var p = Math.pow(10, dp == null ? 2 : dp);
    return Math.round((n + Number.EPSILON) * p) / p;
  }
  function fmt(n, dp) {
    if (!isFinite(n)) return '—';
    var d = dp == null ? 1 : dp;
    return round(n, d).toFixed(d);
  }
  function hypot(x, y) { return Math.sqrt(x * x + y * y); }
  function rad(d) { return d * DEG; }
  function deg(r) { return r / DEG; }
  function wrap360(a) {
    var x = a % 360;
    return x < 0 ? x + 360 : x;
  }
  function angDiff(a, b) {
    var d = wrap360(a) - wrap360(b);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function defaults() {
    return {
      mech: 'fourbar',
      ground: '250',
      crank: '80',
      coupler: '220',
      rocker: '180',
      angle: '60',
      flip: 'open',
      cAlong: '0.45',
      cOffset: '100',
      csCrank: '50',
      csRod: '180',
      csOffset: '0',
      csAngle: '40',
      csFlip: 'open',
      bcIn: '120',
      bcOut: '80',
      bcArm: '90',
      bcMode: 'swing',
      bcSwing: '30',
      bcTravel: '62.8',
      bcForce: '100',
      bcAngle: '0',
      linkWidth: '20',
      pinDia: '12',
      material: 's275'
    };
  }

  function readFab(state) {
    var width = num(state.linkWidth, 20);
    var pin = num(state.pinDia, 12);
    var errors = [];
    if (!(width > 0)) errors.push('Link width must be greater than zero.');
    if (!(pin > 0)) errors.push('Pin diameter must be greater than zero.');
    if (width > 0 && pin > 0 && pin >= width) {
      errors.push('Pin Ø' + fmt(pin, 1) + ' mm does not fit a ' + fmt(width, 1) + ' mm link. The hole would break the edge.');
    }
    return {
      width: width,
      pin: pin,
      material: D.materialById(state.material),
      ok: errors.length === 0,
      errors: errors
    };
  }

  /* Circle-circle intersection. branch +1 is the left-hand side of A→B. */
  function circleIntersect(ax, ay, ra, bx, by, rb, branch) {
    var dx = bx - ax, dy = by - ay;
    var d = hypot(dx, dy);
    if (d < EPS) return { ok: false, reason: 'The two centres coincide.' };
    if (d > ra + rb + 1e-8) return { ok: false, reason: 'Links are too short to meet.', d: d };
    if (d < Math.abs(ra - rb) - 1e-8) return { ok: false, reason: 'One link is too long for the other to close.', d: d };
    var k = (ra * ra - rb * rb + d * d) / (2 * d);
    var h2 = ra * ra - k * k;
    if (h2 < -1e-7) return { ok: false, reason: 'Links cannot close at this angle.', d: d };
    var h = Math.sqrt(Math.max(0, h2));
    var ux = dx / d, uy = dy / d;
    var px = -uy, py = ux;
    var s = branch < 0 ? -1 : 1;
    return {
      ok: true,
      d: d,
      h: h,
      x: ax + k * ux + s * h * px,
      y: ay + k * uy + s * h * py
    };
  }

  function fourBarPose(g, a, b, c, thetaDeg, branch) {
    var t = rad(thetaDeg);
    var p1 = { x: 0, y: 0 };
    var p2 = { x: a * Math.cos(t), y: a * Math.sin(t) };
    var p4 = { x: g, y: 0 };
    var hit = circleIntersect(p2.x, p2.y, b, p4.x, p4.y, c, branch);
    if (!hit.ok) return { ok: false, reason: hit.reason, p1: p1, p2: p2, p4: p4 };
    return { ok: true, p1: p1, p2: p2, p3: { x: hit.x, y: hit.y }, p4: p4, d: hit.d };
  }

  function couplerPoint(p2, p3, along, offset) {
    var vx = p3.x - p2.x, vy = p3.y - p2.y;
    var L = hypot(vx, vy) || 1;
    var nx = -vy / L, ny = vx / L;
    return {
      x: p2.x + along * vx + offset * nx,
      y: p2.y + along * vy + offset * ny
    };
  }

  function transmissionAngle(p2, p3, p4) {
    var v1x = p2.x - p3.x, v1y = p2.y - p3.y;
    var v2x = p4.x - p3.x, v2y = p4.y - p3.y;
    var n1 = hypot(v1x, v1y), n2 = hypot(v2x, v2y);
    if (n1 < EPS || n2 < EPS) return NaN;
    var cs = clamp((v1x * v2x + v1y * v2y) / (n1 * n2), -1, 1);
    return deg(Math.acos(cs));
  }

  function rockerAngle(p3, p4) {
    return deg(Math.atan2(p3.y - p4.y, p3.x - p4.x));
  }

  function classifyFourBar(g, a, b, c) {
    var items = [
      { name: 'ground', L: g },
      { name: 'input', L: a },
      { name: 'coupler', L: b },
      { name: 'output', L: c }
    ];
    var sorted = items.slice().sort(function (p, q) { return p.L - q.L; });
    var s = sorted[0].L, l = sorted[3].L;
    var sumSL = s + l;
    var sumPQ = sorted[1].L + sorted[2].L;
    var shortest = sorted[0].name;
    var grashof = sumSL < sumPQ - 1e-8;
    var change = Math.abs(sumSL - sumPQ) <= 1e-8;
    var type, plain, inputFull;
    if (change) {
      type = 'Change-point';
      inputFull = shortest === 'input' || shortest === 'ground';
      plain = inputFull
        ? 'Change-point linkage: the input can still turn a full circle, but the links line up and the follower can swap direction.'
        : 'Change-point linkage: the input can only rock, and the links line up at the change point.';
    } else if (!grashof) {
      type = 'Triple-rocker';
      inputFull = false;
      plain = 'Non-Grashof: no link can turn a full circle. The input can only rock.';
    } else if (shortest === 'input') {
      type = 'Crank-rocker';
      inputFull = true;
      plain = 'Grashof crank-rocker: the input crank can turn a full circle and the output rocks.';
    } else if (shortest === 'ground') {
      type = 'Double-crank';
      inputFull = true;
      plain = 'Grashof double-crank: both grounded links can turn a full circle.';
    } else if (shortest === 'coupler') {
      type = 'Double-rocker';
      inputFull = false;
      plain = 'Grashof double-rocker: the coupler can turn relative to the other links, but the input can only rock.';
    } else {
      type = 'Crank-rocker';
      inputFull = false;
      plain = 'Grashof crank-rocker with the output as the crank: the input can only rock.';
    }
    return {
      type: type,
      plain: plain,
      inputFull: inputFull,
      grashof: grashof || change,
      changePoint: change,
      sumSL: sumSL,
      sumPQ: sumPQ,
      shortest: shortest
    };
  }

  function scanRange(canPose, prefer) {
    var step = 0.5;
    var flags = [];
    var i, th, ok, n = Math.round(360 / step);
    for (i = 0; i < n; i++) {
      th = i * step;
      flags.push(!!canPose(th));
    }
    var all = flags.every(Boolean);
    if (all) return { full: true, min: 0, max: 360, spans: [{ min: 0, max: 360 }] };
    var spans = [];
    i = 0;
    while (i < n) {
      if (!flags[i]) { i++; continue; }
      var start = i;
      while (i < n && flags[i]) i++;
      spans.push({ min: start * step, max: (i - 1) * step });
    }
    if (flags[0] && flags[n - 1] && spans.length >= 2) {
      var first = spans.shift();
      var last = spans.pop();
      spans.unshift({ min: last.min, max: first.max + 360, wrap: true });
    }
    if (!spans.length) return { full: false, min: 0, max: 0, spans: [], empty: true };
    var chosen = spans[0];
    var pref = wrap360(prefer);
    for (i = 0; i < spans.length; i++) {
      var sp = spans[i];
      if (sp.wrap) {
        if (pref >= sp.min || pref <= wrap360(sp.max)) { chosen = sp; break; }
      } else if (pref >= sp.min - 1e-6 && pref <= sp.max + 1e-6) {
        chosen = sp; break;
      }
    }
    return { full: false, min: chosen.min, max: chosen.max, spans: spans, wrap: !!chosen.wrap };
  }

  function angleInRange(th, range) {
    if (range.full) return wrap360(th);
    var a = wrap360(th);
    if (range.wrap) {
      if (a >= range.min || a <= wrap360(range.max)) return a < range.min ? a + 360 : a;
      var dMin = Math.min(Math.abs(angDiff(a, range.min)), Math.abs(a - range.min));
      var dMax = Math.abs(angDiff(a, wrap360(range.max)));
      return dMin <= dMax ? range.min : wrap360(range.max);
    }
    if (a < range.min) return range.min;
    if (a > range.max) return range.max;
    return a;
  }

  var ANIM_DEG_PER_SEC = 60;

  function animMotion(result) {
    var none = { canPlay: false, full: false, min: 0, max: 0, wrap: false };
    if (!result) return none;
    if (result.mech === 'bell') {
      var Lin = result.lengths && result.lengths.inArm;
      var Lout = result.lengths && result.lengths.outArm;
      var arm = result.lengths && result.lengths.arm;
      var swing = result.swing;
      if (!(Lin > 0 && Lout > 0 && arm > 0 && arm < 180) || !(swing > 1e-6)) return none;
      var playMax = result.playMax != null ? result.playMax : swing;
      if (!(playMax > 1e-6)) return none;
      return { canPlay: true, full: false, min: 0, max: playMax, wrap: false };
    }
    var lens = result.lengths || {};
    if (result.mech === 'slider') {
      if (!(lens.crank > 0 && lens.rod > 0)) return none;
    } else if (!(lens.ground > 0 && lens.crank > 0 && lens.coupler > 0 && lens.rocker > 0)) {
      return none;
    }
    if (!result.pose || !result.pose.ok || !result.range || result.range.empty) return none;
    if (result.range.full) return { canPlay: true, full: true, min: 0, max: 360, wrap: false };
    var span = result.range.max - result.range.min;
    if (!(span > 1e-6)) return none;
    return {
      canPlay: true,
      full: false,
      min: result.range.min,
      max: result.range.max,
      wrap: !!result.range.wrap
    };
  }

  function animTheta(theta, motion) {
    var t = num(theta, 0);
    if (!motion || motion.full) return wrap360(t);
    if (motion.wrap && wrap360(t) < motion.min) t = wrap360(t) + 360;
    else if (!motion.wrap) t = wrap360(t);
    if (t < motion.min) t = motion.min;
    if (t > motion.max) t = motion.max;
    return t;
  }

  /* Advance input angle by dt seconds. Full-turn motions loop 0–360°.
     Limited swings ping-pong and consume leftover time at each end. */
  function stepAnim(theta, dir, dt, speed, motion) {
    var d = dir < 0 ? -1 : 1;
    if (!motion || !motion.canPlay) return { theta: num(theta, 0), dir: d, stopped: true };
    var rate = ANIM_DEG_PER_SEC * (speed > 0 ? speed : 1);
    var remain = rate * Math.max(0, num(dt, 0));
    var t = animTheta(theta, motion);
    if (motion.full) {
      return { theta: wrap360(t + remain), dir: 1, stopped: false };
    }
    var guard = 0;
    while (remain > 1e-12 && guard++ < 12) {
      if (d > 0) {
        var toMax = motion.max - t;
        if (remain <= toMax + 1e-12) { t += remain; remain = 0; }
        else { t = motion.max; remain -= Math.max(0, toMax); d = -1; }
      } else {
        var toMin = t - motion.min;
        if (remain <= toMin + 1e-12) { t -= remain; remain = 0; }
        else { t = motion.min; remain -= Math.max(0, toMin); d = 1; }
      }
    }
    if (t < motion.min) t = motion.min;
    if (t > motion.max) t = motion.max;
    return { theta: t, dir: d, stopped: false };
  }

  function rateTransmission(muMin, muMax) {
    var T = D.TRANSMISSION;
    if (!isFinite(muMin) || !isFinite(muMax)) {
      return { label: '—', tone: 'muted', deviation: NaN, worst: NaN };
    }
    var worst = Math.abs(muMin - T.optimumDeg) >= Math.abs(muMax - T.optimumDeg) ? muMin : muMax;
    var deviation = Math.abs(worst - T.optimumDeg);
    var label, tone;
    if (deviation <= T.goodDeviationDeg) { label = 'Good'; tone = 'good'; }
    else if (deviation <= T.fairDeviationDeg) { label = 'Fair'; tone = 'fair'; }
    else { label = 'Poor'; tone = 'poor'; }
    return { label: label, tone: tone, deviation: deviation, worst: worst };
  }

  function distPointSeg(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay;
    var L2 = vx * vx + vy * vy;
    var t = L2 < EPS ? 0 : clamp(((px - ax) * vx + (py - ay) * vy) / L2, 0, 1);
    return hypot(px - (ax + t * vx), py - (ay + t * vy));
  }

  function orient(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }
  function onSeg(ax, ay, bx, by, cx, cy) {
    return Math.min(ax, bx) - 1e-8 <= cx && cx <= Math.max(ax, bx) + 1e-8 &&
      Math.min(ay, by) - 1e-8 <= cy && cy <= Math.max(ay, by) + 1e-8;
  }
  function segsIntersect(a, b, c, d) {
    var o1 = orient(a.x, a.y, b.x, b.y, c.x, c.y);
    var o2 = orient(a.x, a.y, b.x, b.y, d.x, d.y);
    var o3 = orient(c.x, c.y, d.x, d.y, a.x, a.y);
    var o4 = orient(c.x, c.y, d.x, d.y, b.x, b.y);
    if (o1 * o2 < 0 && o3 * o4 < 0) return true;
    if (Math.abs(o1) < 1e-8 && onSeg(a.x, a.y, b.x, b.y, c.x, c.y)) return true;
    if (Math.abs(o2) < 1e-8 && onSeg(a.x, a.y, b.x, b.y, d.x, d.y)) return true;
    if (Math.abs(o3) < 1e-8 && onSeg(c.x, c.y, d.x, d.y, a.x, a.y)) return true;
    if (Math.abs(o4) < 1e-8 && onSeg(c.x, c.y, d.x, d.y, b.x, b.y)) return true;
    return false;
  }
  function segDist(a, b, c, d) {
    if (segsIntersect(a, b, c, d)) return 0;
    return Math.min(
      distPointSeg(a.x, a.y, c.x, c.y, d.x, d.y),
      distPointSeg(b.x, b.y, c.x, c.y, d.x, d.y),
      distPointSeg(c.x, c.y, a.x, a.y, b.x, b.y),
      distPointSeg(d.x, d.y, a.x, a.y, b.x, b.y)
    );
  }

  function insetSeg(link, inset) {
    var dx = link.b.x - link.a.x, dy = link.b.y - link.a.y;
    var L = hypot(dx, dy);
    if (L <= inset * 2 + 0.5) return null;
    var ux = dx / L, uy = dy / L;
    return {
      a: { x: link.a.x + ux * inset, y: link.a.y + uy * inset },
      b: { x: link.b.x - ux * inset, y: link.b.y - uy * inset }
    };
  }

  function linksClash(linkA, linkB, width) {
    /* Ignore the pin bosses: two unjoined shafts clash when the
       remaining centre-lines come closer than the link width. */
    var a = insetSeg(linkA, width * 0.55);
    var b = insetSeg(linkB, width * 0.55);
    if (!a || !b) return false;
    return segDist(a.a, a.b, b.a, b.b) < width - 0.05;
  }

  function sampleAngles(range) {
    var out = [];
    var start = range.full ? 0 : range.min;
    var end = range.full ? 360 : range.max;
    var step = range.full ? 2 : Math.max(1, (end - start) / 90);
    for (var th = start; th <= end + 1e-9; th += step) out.push(th);
    if (out[out.length - 1] < end - 1e-6) out.push(end);
    return out;
  }

  function fourBarClash(g, a, b, c, branch, width, range) {
    var hits = [];
    sampleAngles(range).forEach(function (th) {
      var pose = fourBarPose(g, a, b, c, th, branch);
      if (!pose.ok) return;
      var crank = { a: pose.p1, b: pose.p2 };
      var coupler = { a: pose.p2, b: pose.p3 };
      var rocker = { a: pose.p4, b: pose.p3 };
      var ground = { a: pose.p1, b: pose.p4 };
      if (linksClash(crank, rocker, width)) hits.push({ pair: 'crank and rocker', th: th });
    });
    return hits;
  }

  function sliderPose(r, L, e, thetaDeg, branch) {
    var t = rad(thetaDeg);
    var p1 = { x: 0, y: 0 };
    var p2 = { x: r * Math.cos(t), y: r * Math.sin(t) };
    var s = p2.y - e;
    var disc = L * L - s * s;
    if (disc < -1e-8) return { ok: false, reason: 'Connecting rod cannot reach the slider line at this angle.', p1: p1, p2: p2 };
    var rootD = Math.sqrt(Math.max(0, disc));
    var sign = branch < 0 ? -1 : 1;
    var x = p2.x + sign * rootD;
    return { ok: true, p1: p1, p2: p2, p3: { x: x, y: e }, offset: e };
  }

  function sliderStroke(r, L, e) {
    if (r + Math.abs(e) > L + 1e-8) return { ok: false, reason: 'Crank plus offset is longer than the connecting rod, so the crank cannot turn a full circle.' };
    var xmax = Math.sqrt((L + r) * (L + r) - e * e);
    var xmin = Math.sqrt((L - r) * (L - r) - e * e);
    if (!isFinite(xmax) || !isFinite(xmin)) return { ok: false, reason: 'Offset is too large for this rod length.' };
    return { ok: true, stroke: xmax - xmin, xMin: xmin, xMax: xmax };
  }

  function sliderTransmission(p2, p3) {
    var vx = p2.x - p3.x, vy = p2.y - p3.y;
    var n = hypot(vx, vy) || 1;
    var cs = clamp(Math.abs(vx) / n, -1, 1);
    var along = deg(Math.acos(cs));
    return 90 - along;
  }

  function bellPose(Lin, Lout, armDeg, swingDeg) {
    var t = rad(swingDeg);
    var arm = rad(armDeg);
    return {
      ok: true,
      p1: { x: 0, y: 0 },
      p2: { x: Lin * Math.cos(t), y: Lin * Math.sin(t) },
      p3: { x: Lout * Math.cos(t + arm), y: Lout * Math.sin(t + arm) },
      swing: swingDeg
    };
  }

  /* Ground / base plate is the line y = 0 through the fixed pivots.
     A pose hits when a moving pin or a point on a moving link centre-line
     goes below that line. Grounded pivots sit on the line and are allowed. */
  var GROUND_EPS = 1e-6;
  function belowGround(y) { return y < -GROUND_EPS; }
  function segHitsGround(a, b) {
    if (!a || !b) return false;
    return belowGround(a.y) || belowGround(b.y);
  }
  function fourBarHitsGround(pose, along, offset) {
    if (!pose || !pose.ok) return false;
    if (belowGround(pose.p2.y) || belowGround(pose.p3.y)) return true;
    if (segHitsGround(pose.p1, pose.p2) || segHitsGround(pose.p2, pose.p3) || segHitsGround(pose.p3, pose.p4)) return true;
    if (along != null) {
      var C = couplerPoint(pose.p2, pose.p3, along, offset || 0);
      if (belowGround(C.y)) return true;
    }
    return false;
  }
  function sliderHitsGround(pose) {
    if (!pose || !pose.ok) return false;
    return belowGround(pose.p2.y) || belowGround(pose.p3.y) || segHitsGround(pose.p1, pose.p2) || segHitsGround(pose.p2, pose.p3);
  }
  function bellHitsGround(pose) {
    if (!pose) return false;
    return belowGround(pose.p2.y) || belowGround(pose.p3.y);
  }
  function rangeText(range) {
    if (!range || range.empty) return 'none';
    if (range.full) return '0°–360°';
    var a = range.min, b = range.max;
    if (b > 360) return fmt(a, 0) + '°–' + fmt(b - 360, 0) + '° (wrap)';
    return fmt(a, 0) + '°–' + fmt(b, 0) + '°';
  }
  function groundNote(asked, theta, range, hitAsked) {
    var notes = [];
    if (hitAsked) notes.push('Hits base plate at ' + fmt(asked, 0) + '°.');
    if (range && !range.full && !range.empty) notes.push('Usable range ' + rangeText(range) + '.');
    if (range && range.empty) notes.push('Hits base plate through the whole motion.');
    return notes;
  }

  function computeFourBar(state, fab) {
    var g = num(state.ground, 250);
    var a = num(state.crank, 80);
    var b = num(state.coupler, 220);
    var c = num(state.rocker, 180);
    var along = num(state.cAlong, 0.45);
    var offset = num(state.cOffset, 100);
    var branch = state.flip === 'crossed' ? -1 : 1;
    var errors = [];
    if (!(g > 0 && a > 0 && b > 0 && c > 0)) errors.push('All four link lengths must be greater than zero.');
    var klass = classifyFourBar(g, a, b, c);
    var asked = num(state.angle, 60);
    var kinRange = scanRange(function (th) { return fourBarPose(g, a, b, c, th, branch).ok; }, asked);
    var range = scanRange(function (th) {
      var p = fourBarPose(g, a, b, c, th, branch);
      return p.ok && !fourBarHitsGround(p, along, offset);
    }, asked);
    var askedPose = fourBarPose(g, a, b, c, asked, branch);
    var hitAsked = askedPose.ok && fourBarHitsGround(askedPose, along, offset);
    var theta = angleInRange(asked, range.empty ? kinRange : range);
    if (!range.full && theta > 360) theta = wrap360(theta);
    var pose = fourBarPose(g, a, b, c, theta, branch);
    if (!pose.ok) errors.push(pose.reason || 'This four-bar cannot be assembled at the current angle.');
    if (range.empty && pose.ok) errors.push('Every assembled pose hits the base plate.');
    var warns = [];
    if (klass.changePoint) warns.push('Change-point lengths: the links can line up and the output may reverse.');
    if (!klass.inputFull) warns.push('The input can only rock. The slider is limited to the reachable angles.');
    var mu = pose.ok ? transmissionAngle(pose.p2, pose.p3, pose.p4) : NaN;
    var mus = [], swings = [], path = [];
    sampleAngles(kinRange.full ? { full: true, min: 0, max: 360 } : kinRange).forEach(function (th) {
      var p = fourBarPose(g, a, b, c, th, branch);
      if (!p.ok) return;
      mus.push(transmissionAngle(p.p2, p.p3, p.p4));
      swings.push(rockerAngle(p.p3, p.p4));
      path.push(couplerPoint(p.p2, p.p3, along, offset));
    });
    var muMin = mus.length ? Math.min.apply(null, mus) : NaN;
    var muMax = mus.length ? Math.max.apply(null, mus) : NaN;
    var rating = rateTransmission(muMin, muMax);
    var swing = 0;
    if (swings.length) {
      var unwrapped = [swings[0]];
      for (var i = 1; i < swings.length; i++) {
        var prev = unwrapped[i - 1];
        var cur = swings[i];
        while (cur - prev > 180) cur -= 360;
        while (prev - cur > 180) cur += 360;
        unwrapped.push(cur);
      }
      swing = Math.max.apply(null, unwrapped) - Math.min.apply(null, unwrapped);
    }
    if (klass.type === 'Double-crank') swing = 360;
    var C = pose.ok ? couplerPoint(pose.p2, pose.p3, along, offset) : null;
    var clashHits = fab.ok && pose.ok ? fourBarClash(g, a, b, c, branch, fab.width, kinRange) : [];
    if (muMin < 5 || muMax > 175) warns.push('Transmission angle comes close to 0° or 180°. The linkage can jam at a toggle.');
    if (clashHits.length) warns.push('Clash: ' + clashHits[0].pair + ' overlap in the same plane near ' + fmt(clashHits[0].th, 0) + '°.');
    groundNote(asked, theta, range, hitAsked).forEach(function (n) { warns.push(n); });
    var pins = pose.ok ? [
      { id: 'P1', desc: 'Crank ground pivot · Datum A', x: pose.p1.x, y: pose.p1.y },
      { id: 'P2', desc: 'Crank pin', x: pose.p2.x, y: pose.p2.y },
      { id: 'P3', desc: 'Rocker pin', x: pose.p3.x, y: pose.p3.y },
      { id: 'P4', desc: 'Rocker ground pivot', x: pose.p4.x, y: pose.p4.y },
      { id: 'C', desc: 'Coupler point', x: C.x, y: C.y }
    ] : [];
    var cuts = [
      { item: '1', link: 'Base pivot spacing', centres: 'P1 – P4', cc: g, qty: '—' },
      { item: '2', link: 'Crank', centres: 'P1 – P2', cc: a, qty: '1' },
      { item: '3', link: 'Coupler', centres: 'P2 – P3', cc: b, qty: '1' },
      { item: '4', link: 'Rocker', centres: 'P4 – P3', cc: c, qty: '1' }
    ];
    return {
      mech: 'fourbar',
      ok: errors.length === 0 && pose.ok && fab.ok,
      errors: errors.concat(fab.errors),
      warns: warns,
      theta: theta,
      range: range,
      kinRange: kinRange,
      pose: pose,
      C: C,
      path: path,
      groundHit: pose.ok ? fourBarHitsGround(pose, along, offset) : false,
      asked: asked,
      klass: klass,
      mu: mu,
      muMin: muMin,
      muMax: muMax,
      rating: rating,
      swing: swing,
      rocker: pose.ok ? rockerAngle(pose.p3, pose.p4) : NaN,
      clash: clashHits.length ? 'Clash' : (pose.ok ? 'Clear' : '—'),
      clashHits: clashHits,
      pins: pins,
      cuts: cuts,
      lengths: { ground: g, crank: a, coupler: b, rocker: c, along: along, offset: offset },
      title: 'FOUR-BAR LINKAGE · ' + klass.type.toUpperCase()
    };
  }

  function computeSlider(state, fab) {
    var r = num(state.csCrank, 50);
    var L = num(state.csRod, 180);
    var e = num(state.csOffset, 0);
    var branch = state.csFlip === 'crossed' ? -1 : 1;
    var errors = [];
    if (!(r > 0 && L > 0)) errors.push('Crank and connecting-rod lengths must be greater than zero.');
    var full = r + Math.abs(e) <= L + 1e-8;
    var asked = num(state.csAngle, 40);
    var kinRange = scanRange(function (th) { return sliderPose(r, L, e, th, branch).ok; }, asked);
    var range = scanRange(function (th) {
      var p = sliderPose(r, L, e, th, branch);
      return p.ok && !sliderHitsGround(p);
    }, asked);
    var askedPose = sliderPose(r, L, e, asked, branch);
    var hitAsked = askedPose.ok && sliderHitsGround(askedPose);
    var theta = angleInRange(asked, range.empty ? kinRange : range);
    if (theta > 360) theta = wrap360(theta);
    var pose = sliderPose(r, L, e, theta, branch);
    if (!pose.ok) errors.push(pose.reason);
    if (range.empty && pose.ok) errors.push('Every assembled pose hits the base plate.');
    var strokeInfo = full ? sliderStroke(r, L, e) : { ok: false };
    var xs = [];
    sampleAngles(kinRange).forEach(function (th) {
      var p = sliderPose(r, L, e, th, branch);
      if (p.ok) xs.push(p.p3.x);
    });
    var stroke = xs.length ? Math.max.apply(null, xs) - Math.min.apply(null, xs) : NaN;
    if (strokeInfo.ok) stroke = strokeInfo.stroke;
    var warns = [];
    if (!full) warns.push('The crank cannot turn a full circle with this rod and offset. The slider is limited to the reachable angles.');
    var mu = pose.ok ? sliderTransmission(pose.p2, pose.p3) : NaN;
    var mus = [];
    sampleAngles(kinRange).forEach(function (th) {
      var p = sliderPose(r, L, e, th, branch);
      if (p.ok) mus.push(sliderTransmission(p.p2, p.p3));
    });
    var muMin = mus.length ? Math.min.apply(null, mus) : NaN;
    var muMax = mus.length ? Math.max.apply(null, mus) : NaN;
    var rating = rateTransmission(muMin, muMax);
    var clashHits = [];
    if (fab.ok && pose.ok) {
      sampleAngles(kinRange).forEach(function (th) {
        var p = sliderPose(r, L, e, th, branch);
        if (!p.ok) return;
        var crank = { a: p.p1, b: p.p2 };
        var slider = { a: { x: p.p3.x - fab.width, y: p.p3.y }, b: { x: p.p3.x + fab.width, y: p.p3.y } };
        if (linksClash(crank, slider, fab.width)) clashHits.push({ pair: 'crank and slider', th: th });
      });
    }
    if (clashHits.length) warns.push('Clash: crank and slider overlap in the same plane near ' + fmt(clashHits[0].th, 0) + '°.');
    if (muMin < 5) warns.push('Transmission angle comes close to 0°. The slider-crank can jam near a dead centre if it is driven from the slider.');
    groundNote(asked, theta, range, hitAsked).forEach(function (n) { warns.push(n); });
    var pins = pose.ok ? [
      { id: 'P1', desc: 'Crank ground pivot · Datum A', x: 0, y: 0 },
      { id: 'P2', desc: 'Crank pin', x: pose.p2.x, y: pose.p2.y },
      { id: 'P3', desc: 'Slider pin', x: pose.p3.x, y: pose.p3.y }
    ] : [];
    return {
      mech: 'slider',
      ok: errors.length === 0 && pose.ok && fab.ok,
      errors: errors.concat(fab.errors),
      warns: warns,
      theta: theta,
      range: range,
      kinRange: kinRange,
      pose: pose,
      groundHit: pose.ok ? sliderHitsGround(pose) : false,
      asked: asked,
      klass: { type: Math.abs(e) < 1e-9 ? 'Inline crank-slider' : 'Offset crank-slider', plain: full ? 'The crank can turn a full circle.' : 'The crank can only rock.', inputFull: full },
      mu: mu,
      muMin: muMin,
      muMax: muMax,
      rating: rating,
      swing: stroke,
      stroke: stroke,
      sliderX: pose.ok ? pose.p3.x : NaN,
      clash: clashHits.length ? 'Clash' : (pose.ok ? 'Clear' : '—'),
      clashHits: clashHits,
      pins: pins,
      cuts: [
        { item: '1', link: 'Crank', centres: 'P1 – P2', cc: r, qty: '1' },
        { item: '2', link: 'Connecting rod', centres: 'P2 – P3', cc: L, qty: '1' },
        { item: '3', link: 'Slider block', centres: 'P3 guide', cc: fab.width * 2, qty: '1' }
      ],
      lengths: { crank: r, rod: L, offset: e },
      title: Math.abs(e) < 1e-9 ? 'CRANK AND SLIDER · INLINE' : 'CRANK AND SLIDER · OFFSET'
    };
  }

  function computeBell(state, fab) {
    var Lin = num(state.bcIn, 120);
    var Lout = num(state.bcOut, 80);
    var arm = num(state.bcArm, 90);
    var errors = [];
    if (!(Lin > 0 && Lout > 0)) errors.push('Both arm lengths must be greater than zero.');
    if (!(arm > 0 && arm < 180)) errors.push('The angle between the arms must be between 0° and 180°.');
    var swing;
    if (state.bcMode === 'travel') {
      var travel = num(state.bcTravel, 0);
      swing = deg(travel / Lin);
    } else {
      swing = num(state.bcSwing, 30);
    }
    var asked = num(state.bcAngle, 0);
    var theta = asked;
    var hitAsked = bellHitsGround(bellPose(Lin, Lout, arm, asked));
    if (hitAsked) {
      var step = asked >= 0 ? -0.5 : 0.5;
      var t = asked;
      var guard = 0;
      while (hitAsked && guard++ < 720) {
        t += step;
        if (!bellHitsGround(bellPose(Lin, Lout, arm, t))) { theta = t; break; }
      }
    }
    var pose = bellPose(Lin, Lout, arm, theta);
    var playMax = swing;
    if (swing > 0) {
      for (var bs = 0; bs <= swing + 1e-9; bs += 0.5) {
        if (bellHitsGround(bellPose(Lin, Lout, arm, bs))) { playMax = Math.max(0, bs - 0.5); break; }
      }
    }
    var force = num(state.bcForce, 100);
    var inTravel = Math.abs(Lin * rad(swing));
    var outTravel = Math.abs(Lout * rad(swing));
    var outForce = Lin > 0 ? force * Lin / Lout : NaN;
    var warns = [];
    warns.push('Ideal output force assumes both forces act perpendicular to their arms, with no friction.');
    if (hitAsked) warns.push('Hits base plate at ' + fmt(asked, 0) + '°.');
    if (playMax + 1e-9 < swing) warns.push('Usable range 0°–' + fmt(playMax, 0) + '°.');
    if (hitAsked && Math.abs(theta - asked) < 1e-9) errors.push('This bell-crank pose hits the base plate.');
    var pins = [
      { id: 'P1', desc: 'Bell-crank pivot · Datum A', x: 0, y: 0 },
      { id: 'P2', desc: 'Input pin', x: pose.p2.x, y: pose.p2.y },
      { id: 'P3', desc: 'Output pin', x: pose.p3.x, y: pose.p3.y }
    ];
    return {
      mech: 'bell',
      ok: errors.length === 0 && fab.ok,
      errors: errors.concat(fab.errors),
      warns: warns,
      theta: theta,
      range: { full: false, min: 0, max: playMax, wrap: false },
      pose: pose,
      groundHit: bellHitsGround(pose),
      asked: asked,
      playMax: playMax,
      klass: { type: 'Bell crank', plain: 'A rigid lever: both arms swing through the same angle.', inputFull: false },
      mu: NaN,
      rating: { label: '—', tone: 'muted' },
      swing: swing,
      inTravel: inTravel,
      outTravel: outTravel,
      inForce: force,
      outForce: outForce,
      clash: 'Clear',
      clashHits: [],
      pins: pins,
      cuts: [
        { item: '1', link: 'Bell crank', centres: 'P2 – P1 – P3', cc: Lin + Lout, qty: '1' }
      ],
      lengths: { inArm: Lin, outArm: Lout, arm: arm },
      title: 'BELL CRANK'
    };
  }

  function compute(state) {
    var fab = readFab(state);
    if (state.mech === 'slider') return Object.assign(computeSlider(state, fab), { fab: fab });
    if (state.mech === 'bell') return Object.assign(computeBell(state, fab), { fab: fab });
    return Object.assign(computeFourBar(state, fab), { fab: fab });
  }

  function dxfNum(n) { return (Math.round(n * 1000) / 1000).toString(); }
  function dxfHeader() {
    return '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n';
  }
  function dxfTables() {
    var layers = [['CUT', 7], ['HOLES', 1], ['NOTES', 3]];
    var s = '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n' + layers.length + '\n';
    layers.forEach(function (L) {
      s += '0\nLAYER\n2\n' + L[0] + '\n70\n0\n62\n' + L[1] + '\n6\nCONTINUOUS\n';
    });
    s += '0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n';
    return s;
  }
  function dxfCircle(x, y, r, layer) {
    return '0\nCIRCLE\n8\n' + layer + '\n10\n' + dxfNum(x) + '\n20\n' + dxfNum(y) + '\n40\n' + dxfNum(r) + '\n';
  }
  function dxfText(x, y, h, text, layer) {
    return '0\nTEXT\n8\n' + layer + '\n10\n' + dxfNum(x) + '\n20\n' + dxfNum(y) + '\n40\n' + dxfNum(h) + '\n1\n' + String(text).replace(/\n/g, ' ') + '\n';
  }
  function dxfPolyline(points, layer, closed) {
    var s = '0\nPOLYLINE\n8\n' + layer + '\n66\n1\n70\n' + (closed ? 1 : 0) + '\n';
    points.forEach(function (p) {
      s += '0\nVERTEX\n8\n' + layer + '\n10\n' + dxfNum(p.x) + '\n20\n' + dxfNum(p.y) + '\n';
      if (p.bulge) s += '42\n' + dxfNum(p.bulge) + '\n';
    });
    s += '0\nSEQEND\n';
    return s;
  }

  function stadium(length, width) {
    var hw = width / 2;
    return [
      { x: 0, y: -hw, bulge: 0 },
      { x: length, y: -hw, bulge: 1 },
      { x: length, y: hw, bulge: 0 },
      { x: 0, y: hw, bulge: 1 }
    ];
  }

  function shiftPoly(pts, dx, dy) {
    return pts.map(function (p) { return { x: p.x + dx, y: p.y + dy, bulge: p.bulge }; });
  }

  function couplerOutline(length, width, along, offset) {
    var hw = width / 2;
    var cx = along * length;
    var cy = offset;
    if (Math.abs(offset) <= hw + 0.5) {
      return { pts: stadium(length, width), holes: [{ x: 0, y: 0 }, { x: length, y: 0 }, { x: cx, y: cy }] };
    }
    var pts = [];
    var nodes = [
      { x: 0, y: 0 },
      { x: length, y: 0 },
      { x: cx, y: cy }
    ];
    var i;
    var order = cy >= 0 ? [0, 1, 2] : [0, 2, 1];
    for (i = 0; i < 3; i++) {
      var a = nodes[order[i]];
      var b = nodes[order[(i + 1) % 3]];
      var c = nodes[order[(i + 2) % 3]];
      var vx = b.x - a.x, vy = b.y - a.y;
      var L = hypot(vx, vy) || 1;
      var nx = -vy / L, ny = vx / L;
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if ((c.x - mx) * nx + (c.y - my) * ny > 0) { nx = -nx; ny = -ny; }
      pts.push({ x: a.x + nx * hw, y: a.y + ny * hw, bulge: 0 });
      pts.push({ x: b.x + nx * hw, y: b.y + ny * hw, bulge: 0 });
    }
    return { pts: pts, holes: nodes };
  }

  function bellOutline(Lin, Lout, armDeg, width) {
    var hw = width / 2;
    var a = rad(armDeg);
    var p2 = { x: Lin, y: 0 };
    var p3 = { x: Lout * Math.cos(a), y: Lout * Math.sin(a) };
    var nodes = [p2, { x: 0, y: 0 }, p3];
    var pts = [];
    function addArm(from, to) {
      var vx = to.x - from.x, vy = to.y - from.y;
      var L = hypot(vx, vy) || 1;
      var nx = -vy / L, ny = vx / L;
      pts.push({ x: from.x + nx * hw, y: from.y + ny * hw });
      pts.push({ x: to.x + nx * hw, y: to.y + ny * hw });
      pts.push({ x: to.x - nx * hw, y: to.y - ny * hw });
      pts.push({ x: from.x - nx * hw, y: from.y - ny * hw });
    }
    addArm({ x: 0, y: 0 }, p2);
    addArm({ x: 0, y: 0 }, p3);
    return {
      pts: [
        { x: p2.x, y: -hw },
        { x: 0, y: -hw },
        { x: p3.x + Math.sin(a) * hw, y: p3.y - Math.cos(a) * hw },
        { x: p3.x - Math.sin(a) * hw, y: p3.y + Math.cos(a) * hw },
        { x: 0, y: hw },
        { x: p2.x, y: hw }
      ],
      holes: [{ x: 0, y: 0 }, p2, p3]
    };
  }

  function buildDxf(state, result) {
    result = result || compute(state);
    var fab = result.fab;
    var s = dxfHeader() + dxfTables();
    var x = 0;
    var gap = Math.max(20, fab.width);
    function placeStadium(name, length) {
      s += dxfPolyline(shiftPoly(stadium(length, fab.width), x, 0), 'CUT', true);
      s += dxfCircle(x, 0, fab.pin / 2, 'HOLES');
      s += dxfCircle(x + length, 0, fab.pin / 2, 'HOLES');
      s += dxfText(x, fab.width / 2 + 4, 3.5, name + '  ' + fmt(length, 1) + ' mm', 'NOTES');
      x += length + fab.width + gap;
    }
    if (result.mech === 'fourbar') {
      placeStadium('CRANK', result.lengths.crank);
      var plate = couplerOutline(result.lengths.coupler, fab.width, result.lengths.along, result.lengths.offset);
      s += dxfPolyline(shiftPoly(plate.pts, x, 0), 'CUT', true);
      plate.holes.forEach(function (h) { s += dxfCircle(x + h.x, h.y, fab.pin / 2, 'HOLES'); });
      s += dxfText(x, Math.max(fab.width, result.lengths.offset) + 8, 3.5, 'COUPLER  ' + fmt(result.lengths.coupler, 1) + ' mm', 'NOTES');
      x += result.lengths.coupler + Math.abs(result.lengths.offset) + fab.width + gap;
      placeStadium('ROCKER', result.lengths.rocker);
    } else if (result.mech === 'slider') {
      placeStadium('CRANK', result.lengths.crank);
      placeStadium('ROD', result.lengths.rod);
      var sw = fab.width * 2, sh = fab.width * 1.6;
      s += dxfPolyline([
        { x: x, y: 0 }, { x: x + sw, y: 0 }, { x: x + sw, y: sh }, { x: x, y: sh }
      ], 'CUT', true);
      s += dxfCircle(x + sw / 2, sh / 2, fab.pin / 2, 'HOLES');
      s += dxfText(x, sh + 4, 3.5, 'SLIDER', 'NOTES');
    } else {
      var bell = bellOutline(result.lengths.inArm, result.lengths.outArm, result.lengths.arm, fab.width);
      var minY = 0;
      bell.pts.forEach(function (p) { if (p.y < minY) minY = p.y; });
      s += dxfPolyline(shiftPoly(bell.pts, x, -minY), 'CUT', true);
      bell.holes.forEach(function (h) { s += dxfCircle(x + h.x, h.y - minY, fab.pin / 2, 'HOLES'); });
      s += dxfText(x, fab.width + 8, 3.5, 'BELL CRANK', 'NOTES');
    }
    s += dxfText(0, -fab.width - 10, 3.5, 'LINKAGE DXF  mm  DJK  VERIFY BEFORE CUTTING', 'NOTES');
    s += '0\nENDSEC\n0\nEOF\n';
    return s;
  }

  function coordsText(result) {
    var lines = ['Pin coordinates from Datum A (P1 = 0, 0), mm'];
    (result.pins || []).forEach(function (p) {
      lines.push(p.id + '\t' + fmt(p.x, 2) + '\t' + fmt(p.y, 2) + '\t' + p.desc);
    });
    return lines.join('\n');
  }

  root.LinkageLogic = {
    num: num,
    fmt: fmt,
    round: round,
    defaults: defaults,
    compute: compute,
    fourBarPose: fourBarPose,
    classifyFourBar: classifyFourBar,
    transmissionAngle: transmissionAngle,
    sliderPose: sliderPose,
    sliderStroke: sliderStroke,
    buildDxf: buildDxf,
    coordsText: coordsText,
    wrap360: wrap360,
    animMotion: animMotion,
    stepAnim: stepAnim,
    fourBarHitsGround: fourBarHitsGround,
    sliderHitsGround: sliderHitsGround,
    bellHitsGround: bellHitsGround
  };
})(typeof window !== 'undefined' ? window : global);
