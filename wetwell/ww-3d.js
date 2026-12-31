/* ww-3d.js — schematic Three.js station view. Offline vendored three + OrbitControls.
 * Pipework is drawn from result.pipeRun so each builder part is joined end to end.
 */
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

export class WetWell3D {
  constructor(host) {
    this.host = host;
    this.webglOk = true;
    this.anim = 0;
    this.lowerT = 1;
    this.playing = false;
    this.exploded = false;
    this.seeThrough = true;
    this.preset = '3d';
    this.pickLabel = '';
    this._raf = 0;
    this._disposed = false;
    this.shellMats = [];
    this.pickables = [];
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    } catch (err) {
      this.webglOk = false;
      host.innerHTML = '<div class="webgl-fallback">3D WebGL is unavailable. Use Plan and Section.</div>';
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setClearColor(0xe8eef5, 1);
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.05, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 28;
    this.controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    this.controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.95));
    var key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(4, 8, 5);
    this.scene.add(key);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.pumpMeshes = [];
    this.clawMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._down = null;
    var self = this;
    this.renderer.domElement.addEventListener('pointerdown', function (e) {
      self._down = { x: e.clientX, y: e.clientY };
    });
    this.renderer.domElement.addEventListener('pointerup', function (e) {
      if (!self._down) return;
      var dx = e.clientX - self._down.x;
      var dy = e.clientY - self._down.y;
      self._down = null;
      if (dx * dx + dy * dy > 36) return;
      self.identify(e);
    });
    this.resetView();
    this._tick = this._tick.bind(this);
    this._raf = requestAnimationFrame(this._tick);
    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    if (!this.webglOk) return;
    var w = this.host.clientWidth || 320;
    var h = Math.max(260, Math.min(460, Math.round(w * 0.72)));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  setPreset(name) {
    this.preset = name || '3d';
    this.resetView();
  }

  resetView() {
    if (!this.webglOk) return;
    var d = (this._fit && this._fit.depth) || 4.5;
    var s = (this._fit && this._fit.span) || 4.2;
    if (this.preset === 'plan') {
      this.camera.position.set(0.02, d + s * 0.85, 0.55);
      this.controls.target.set(0, 0.2, 0.7);
    } else if (this.preset === 'side') {
      this.camera.position.set(s * 1.05, d * 0.42, 0.6);
      this.controls.target.set(0, d * 0.32, 0.6);
    } else if (this.preset === 'detail') {
      this.camera.position.set(1.55, 1.15, -1.35);
      this.controls.target.set(0.02, 0.42, 0.05);
    } else {
      this.camera.position.set(s * 0.78, d * 0.72, -s * 0.62);
      this.controls.target.set(0, d * 0.28, 0.55);
    }
    this.controls.update();
  }

  setSeeThrough(on) {
    this.seeThrough = !!on;
    this.applySeeThrough();
  }

  applySeeThrough() {
    var on = this.seeThrough;
    this.shellMats.forEach(function (m) {
      m.transparent = true;
      m.opacity = on ? (m.color && m.color.getHex() === 0x8a8178 ? 0.55 : 0.16) : 0.92;
      m.depthWrite = !on;
      m.needsUpdate = true;
    });
  }

  identify(e) {
    if (!this.webglOk) return;
    var rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    var hits = this.raycaster.intersectObjects(this.pickables, false);
    var name = '';
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      while (o && !o.userData.pick) o = o.parent;
      if (o && o.userData.pick) { name = o.userData.pick; break; }
    }
    this.pickLabel = name || 'No part under that tap.';
    if (this.onPick) this.onPick(this.pickLabel);
  }

  clear() {
    while (this.root.children.length) {
      var o = this.root.children.pop();
      o.traverse(function (n) {
        if (n.geometry) n.geometry.dispose();
        if (n.material) {
          if (Array.isArray(n.material)) n.material.forEach(function (m) { m.dispose(); });
          else n.material.dispose();
        }
      });
    }
    this.pumpMeshes = [];
    this.clawMeshes = [];
    this.shellMats = [];
    this.pickables = [];
  }

  mat(color, metal, rough) {
    return new THREE.MeshStandardMaterial({ color: color, metalness: metal == null ? 0.2 : metal, roughness: rough == null ? 0.55 : rough });
  }

  mark(mesh, name) {
    mesh.userData.pick = name;
    this.pickables.push(mesh);
    return mesh;
  }

  add(mesh, name) {
    if (name) this.mark(mesh, name);
    this.root.add(mesh);
    return mesh;
  }

  flange(dn, x, y, z, hx, hy, hz, name) {
    var r = Math.max(0.045, (dn || 150) / 2000 + 0.025);
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.018, 14), this.mat(0x1e293b, 0.45));
    m.position.set(x, y, z);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(hx, hy, hz).normalize());
    this.add(m, name);
    return m;
  }

  pipeBetween(a, b, dn, color, name) {
    var dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.04;
    var rad = Math.max(0.028, (dn || 150) / 2000);
    var pipe = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 12), this.mat(color, 0.35));
    pipe.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    this.add(pipe, name);
    return { len: len, hx: dx / len, hy: dy / len, hz: dz / len };
  }

  build(result) {
    if (!this.webglOk) return;
    this.clear();
    this._result = result;
    var s = result.state;
    var well = s.well;
    var depth = result.depthM;
    var span = (well.shape === 'rect' ? Math.max(well.lengthM, well.widthM) : well.diameterM) + (well.dryWell ? well.dryWidthM : 0.6);
    this._fit = { depth: depth, span: span };

    var wall = this.mat(0x64748b, 0.08);
    wall.side = THREE.DoubleSide;
    this.shellMats.push(wall);
    var slab = this.mat(0x94a3b8, 0.08);
    this.shellMats.push(slab);
    var benchMat = this.mat(0x8a8178, 0.05);
    benchMat.side = THREE.DoubleSide;
    this.shellMats.push(benchMat);

    if (well.shape === 'circ') {
      var geo = new THREE.CylinderGeometry(well.diameterM / 2, well.diameterM / 2, depth, 32, 1, true);
      var mesh = new THREE.Mesh(geo, wall);
      mesh.position.y = depth / 2;
      this.add(mesh, 'Wet well wall');
      var floor = new THREE.Mesh(new THREE.CircleGeometry(well.diameterM / 2, 32), this.mat(0x64748b));
      floor.rotation.x = -Math.PI / 2;
      this.add(floor, 'Wet well floor');
    } else {
      var box = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM, depth, well.widthM), wall);
      box.position.y = depth / 2;
      this.add(box, 'Wet well wall');
    }

    var cover = new THREE.Mesh(
      well.shape === 'circ'
        ? new THREE.CylinderGeometry(well.diameterM / 2 + 0.06, well.diameterM / 2 + 0.06, 0.08, 32)
        : new THREE.BoxGeometry(well.lengthM + 0.1, 0.08, well.widthM + 0.1),
      slab
    );
    cover.position.y = depth + 0.04;
    this.add(cover, 'Cover slab');

    this.addBenching(result, benchMat);

    var waterH = Math.min(depth - 0.05, Math.max(0.05, s.levels.dutyStartM));
    var waterMat = this.mat(0x38bdf8, 0.05);
    waterMat.transparent = true;
    waterMat.opacity = 0.18;
    if (well.shape === 'circ') {
      var wmesh = new THREE.Mesh(new THREE.CylinderGeometry(well.diameterM / 2 - 0.05, well.diameterM / 2 - 0.05, waterH, 24), waterMat);
      wmesh.position.y = waterH / 2;
      this.add(wmesh, 'Water');
    }

    if (well.dryWell) {
      var z0 = well.shape === 'circ' ? well.diameterM / 2 : well.widthM / 2;
      var dw = well.shape === 'rect' ? well.lengthM : well.diameterM;
      var dryMat = this.mat(0x94a3b8, 0.08);
      dryMat.side = THREE.DoubleSide;
      this.shellMats.push(dryMat);
      var dry = new THREE.Mesh(new THREE.BoxGeometry(dw, depth * 0.72, well.dryWidthM), dryMat);
      dry.position.set(0, depth * 0.36, z0 + well.dryWidthM / 2);
      this.add(dry, 'Dry well');
    }

    var self = this;
    result.pumps.forEach(function (p) {
      if (s.mount === 'wet') self.addPedestal(result, p);
      self.addPump(result, p);
      if (s.mount === 'wet') self.addClaw(result, p);
    });

    this.addPipework(result);

    var inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 10), this.mat(0x0369a1, 0.2));
    inlet.rotation.z = Math.PI / 2;
    inlet.position.set(-(well.shape === 'rect' ? well.lengthM : well.diameterM) / 2 + 0.05, Math.min(depth - 0.4, s.levels.dutyStartM - 0.15), -0.15);
    this.add(inlet, 'Inlet');

    var sensor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), this.mat(0x0f172a, 0.2));
    sensor.position.set(-0.35, depth - 0.08, -0.35);
    this.add(sensor, s.levels.sensor === 'radar' ? 'Radar level sensor' : 'Ultrasonic level sensor');
    if (s.levels.floats) {
      [s.levels.stopM, s.levels.dutyStartM, s.levels.hlaM].forEach(function (lv, i) {
        var fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), self.mat(0xf8fafc, 0.1));
        fl.position.set(0.55, lv, -0.15);
        self.add(fl, 'Float ' + (i + 1));
      });
    }

    if (result.hatch) {
      var hatchMat = this.mat(0x334155, 0.2);
      hatchMat.transparent = true;
      hatchMat.opacity = 0.35;
      var hatch = new THREE.Mesh(new THREE.BoxGeometry(result.hatch.w, 0.03, result.hatch.d), hatchMat);
      hatch.position.set(0, depth + 0.09, 0);
      this.add(hatch, 'Access hatch');
    }

    this.applySeeThrough();
    if (this.exploded) this.setExploded(true);
    else this.applyLower(this.lowerT);
    if (!this._framed) {
      this.resetView();
      this._framed = true;
    }
    this.resize();
  }

  addBenching(result, mat) {
    var b = result.bench;
    if (!b || !b.on) return;
    var well = result.state.well;
    var half = well.shape === 'rect' ? Math.min(well.lengthM, well.widthM) / 2 : well.diameterM / 2;
    /* Hopper: wide at the wall and at bench height, narrow at the pad on the floor. */
    var hopper = new THREE.Mesh(new THREE.CylinderGeometry(half - 0.02, b.padR, b.heightM, 28, 1, true), mat);
    hopper.position.y = b.heightM / 2;
    this.add(hopper, 'Benching');
    var pad = new THREE.Mesh(new THREE.CircleGeometry(b.padR, 24), this.mat(0xd6d3d1, 0.05));
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.01;
    this.add(pad, 'Flat pad');
  }

  addPedestal(result, p) {
    var ped = new THREE.Group();
    ped.userData.pick = 'P' + (p.i + 1) + ' pedestal';
    var iron = this.mat(0x64748b, 0.35);
    var base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.30), this.mat(0x475569, 0.35));
    base.position.set(0, 0.015, 0.10);
    ped.add(base);
    [-0.13, 0.13].forEach(function (x) {
      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.20), iron);
      foot.position.set(x, 0.09, 0.10);
      ped.add(foot);
    });
    var inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.028, 16), this.mat(0x1e293b, 0.45));
    inlet.rotation.x = Math.PI / 2;
    inlet.position.set(0, 0.26, 0.00);
    ped.add(inlet);
    var curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.26, 0.02),
      new THREE.Vector3(0, 0.26, 0.18),
      new THREE.Vector3(0, 0.42, 0.18)
    );
    ped.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.07, 10, false), iron));
    var outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.028, 16), this.mat(0x1e293b, 0.45));
    outlet.position.set(0, 0.486, 0.18);
    ped.add(outlet);
    var line = result.railLines && result.railLines[p.i] ? result.railLines[p.i] : { y0: 0.16, y1: result.depthM - 0.25 };
    var railH = Math.max(0.4, line.y1 - 0.42);
    [-0.055, 0.055].forEach(function (rx) {
      var spigot = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 10), this.mat(0x334155, 0.4));
      spigot.position.set(rx, 0.42, 0.05);
      ped.add(spigot);
      var rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railH, 8), this.mat(0xd6d3d1, 0.55));
      rail.position.set(rx, 0.42 + railH / 2, 0.05);
      rail.userData.pick = 'P' + (p.i + 1) + ' guide rail';
      ped.add(rail);
      this.pickables.push(rail);
    }, this);
    var bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.16), this.mat(0x78716c, 0.3));
    bracket.position.set(0, line.y1, 0.12);
    bracket.userData.pick = 'P' + (p.i + 1) + ' upper bracket';
    ped.add(bracket);
    this.pickables.push(bracket);
    if (result.state.rails.useIntermediate) {
      var mid = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.16), this.mat(0xa8a29e, 0.3));
      mid.position.set(0, (0.5 + line.y1) / 2, 0.12);
      mid.userData.pick = 'P' + (p.i + 1) + ' intermediate bracket';
      ped.add(mid);
      this.pickables.push(mid);
    }
    ped.position.set(p.x, 0, p.z);
    this.root.add(ped);
    this.pickables.push(ped);
    ped.traverse(function (n) { if (n.isMesh && !n.userData.pick) n.userData.pick = ped.userData.pick; });
  }

  addPump(result, p) {
    var g = new THREE.Group();
    g.userData.pick = 'P' + (p.i + 1) + ' pump';
    var volute = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), this.mat(0x0f766e, 0.4));
    volute.scale.set(1.15, 0.78, 1.05);
    volute.position.set(0, 0.22, -0.34);
    g.add(volute);
    var suction = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), this.mat(0x115e59, 0.35));
    suction.position.set(0, 0.06, -0.34);
    g.add(suction);
    var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.115, 0.28, 14), this.mat(0x134e4a, 0.45));
    motor.position.set(0, 0.48, -0.34);
    g.add(motor);
    var handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 12, Math.PI), this.mat(0xa8a29e, 0.5));
    handle.position.set(0, 0.64, -0.34);
    g.add(handle);
    var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.7, 6), this.mat(0xa8a29e, 0.55));
    chain.position.set(0, 1.02, -0.34);
    g.add(chain);
    var discharge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), this.mat(0x0f766e, 0.35));
    discharge.rotation.x = Math.PI / 2;
    discharge.position.set(0, 0.26, -0.20);
    g.add(discharge);
    var flange = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.022, 14), this.mat(0x115e59, 0.4));
    flange.rotation.x = Math.PI / 2;
    flange.position.set(0, 0.26, -0.11);
    g.add(flange);
    g.position.set(p.x, 0, p.z);
    g.userData.baseZ = p.z;
    g.userData.railTop = (result.railLines && result.railLines[p.i] ? result.railLines[p.i].y1 : result.depthM - 0.25);
    this.root.add(g);
    this.pumpMeshes.push(g);
    this.pickables.push(g);
    var pick = g.userData.pick;
    g.traverse(function (n) { if (n.isMesh) n.userData.pick = pick; });
  }

  addClaw(result, p) {
    var claw = new THREE.Group();
    claw.userData.pick = 'P' + (p.i + 1) + ' claw';
    var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.028, 14), this.mat(0x2dd4bf, 0.35));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.26, -0.08);
    claw.add(ring);
    var yoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.07), this.mat(0x14b8a6, 0.3));
    yoke.position.set(0, 0.32, -0.01);
    claw.add(yoke);
    var guide = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.09), this.mat(0x0f766e, 0.3));
    guide.position.set(0, 0.37, 0.05);
    claw.add(guide);
    var clawSelf = this;
    [-0.055, 0.055].forEach(function (rx) {
      var lug = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 12), clawSelf.mat(0x0f766e, 0.4));
      lug.rotation.x = Math.PI / 2;
      lug.position.set(rx, 0.31, 0.05);
      claw.add(lug);
    });
    var hook = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.05), this.mat(0x134e4a, 0.3));
    hook.position.set(0, 0.40, -0.01);
    claw.add(hook);
    claw.position.set(p.x, 0, p.z);
    claw.userData.baseZ = p.z;
    claw.userData.railTop = this.pumpMeshes.length ? this.pumpMeshes[this.pumpMeshes.length - 1].userData.railTop : 3;
    this.root.add(claw);
    this.clawMeshes.push(claw);
    this.pickables.push(claw);
    var pick = claw.userData.pick;
    claw.traverse(function (n) { if (n.isMesh) n.userData.pick = pick; });
  }

  addPipework(result) {
    var self = this;
    var run = result.pipeRun && result.pipeRun.parts ? result.pipeRun.parts : [];
    run.forEach(function (part) {
      self.drawPart(part);
    });
    (result.manifolds || []).forEach(function (m, i) {
      self.pipeBetween(m.from, m.to, result.state.dn, 0xc2410c, 'Manifold ' + (i + 1));
      self.flange(result.state.dn, m.from.x, m.from.y, m.from.z, 1, 0, 0, 'Manifold flange');
      self.flange(result.state.dn, m.to.x, m.to.y, m.to.z, 1, 0, 0, 'Header tee inlet');
    });
    /* Discharge through the dry-well wall after the last header part. */
    if (result.header && result.header.end && result.state.well.dryWell) {
      var end = result.header.end;
      var wallZ = (result.state.well.shape === 'circ' ? result.state.well.diameterM / 2 : result.state.well.widthM / 2) + result.state.well.dryWidthM;
      if (end.z < wallZ - 0.02) {
        var out = { x: end.x, y: end.y, z: wallZ };
        self.pipeBetween(end, out, result.state.dn, 0xc2410c, 'Discharge');
        self.drawPuddle({ inlet: end, outlet: out, dn: result.state.dn, tag: 'Discharge puddle' });
      }
    }
  }

  drawPart(part) {
    var name = part.tag || part.type;
    var a = part.inlet, b = part.outlet;
    var dn = part.dn || 150;
    this.flange(dn, a.x, a.y, a.z, b.x - a.x, b.y - a.y, b.z - a.z, name);
    if (part.type === 'pipe' || part.type === 'elbow90' || part.type === 'elbow45') {
      this.pipeBetween(a, b, dn, 0xc2410c, part.type === 'pipe' ? (Math.abs(b.y - a.y) > Math.abs(b.z - a.z) ? 'Riser' : 'Pipe') : 'Bend');
    } else if (part.type === 'puddle') {
      this.drawPuddle(part);
    } else if (part.type === 'gate') {
      this.pipeBetween(a, b, dn, 0x1d4ed8, name);
      this.handwheel(a, b, name);
    } else if (part.type === 'nrv') {
      this.pipeBetween(a, b, dn * 1.15, 0xd97706, name);
      var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 0.08, z: (a.z + b.z) / 2 };
      var bonnet = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), this.mat(0xb45309, 0.35));
      bonnet.position.set(mid.x, mid.y, mid.z);
      this.add(bonnet, name);
    } else if (part.type === 'meter') {
      this.pipeBetween(a, b, dn, 0x0f766e, name);
      var spool = new THREE.Mesh(new THREE.CylinderGeometry(dn / 2000 + 0.03, dn / 2000 + 0.03, 0.12, 12), this.mat(0x115e59, 0.4));
      spool.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      spool.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize());
      this.add(spool, name);
    } else if (part.type === 'tee') {
      this.pipeBetween(a, b, dn, 0xc2410c, name || 'Tee');
    } else if (part.type === 'bauer') {
      this.pipeBetween(a, b, dn, 0xc2410c, 'Bauer tee');
      this.drawBauerBranch(part);
    } else if (part.type === 'returntee') {
      this.pipeBetween(a, b, dn, 0xc2410c, 'Return tee');
      this.drawReturnBranch(part);
    } else {
      this.pipeBetween(a, b, dn, 0xc2410c, name);
    }
    this.flange(dn, b.x, b.y, b.z, b.x - a.x, b.y - a.y, b.z - a.z, name);
  }

  drawPuddle(part) {
    var a = part.inlet, b = part.outlet;
    this.pipeBetween(a, b, part.dn, 0x475569, part.tag || 'Puddle flange');
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
    var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 14), this.mat(0x334155, 0.4));
    plate.position.set(mx, my, mz);
    plate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize());
    this.add(plate, part.tag || 'Puddle flange');
  }

  handwheel(a, b, name) {
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), this.mat(0x1e3a8a, 0.4));
    stem.position.set(mx, my + 0.08, mz);
    this.add(stem, name);
    var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 6, 14), this.mat(0x1d4ed8, 0.35));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(mx, my + 0.14, mz);
    this.add(wheel, name);
  }

  drawBauerBranch(part) {
    var a = part.inlet, b = part.outlet;
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
    var p1 = { x: mx + 0.16, y: my, z: mz };
    var p2 = { x: mx + 0.28, y: my, z: mz };
    var p3 = { x: mx + 0.38, y: my, z: mz };
    this.pipeBetween({ x: mx, y: my, z: mz }, p1, part.dn, 0x6d28d9, 'Bauer valve');
    this.handwheel({ x: mx, y: my, z: mz }, p1, 'Bauer valve');
    this.pipeBetween(p1, p2, part.dn, 0x7c3aed, 'Bauer coupling');
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 12), this.mat(0x5b21b6, 0.4));
    cap.rotation.z = Math.PI / 2;
    cap.position.set(p3.x, p3.y, p3.z);
    this.add(cap, 'Bauer cap');
  }

  drawReturnBranch(part) {
    var a = part.inlet, b = part.outlet;
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
    var back = { x: mx, y: my, z: mz - 0.28 };
    this.pipeBetween({ x: mx, y: my, z: mz }, back, part.dn, 0x0369a1, 'Tank return');
    this.handwheel({ x: mx, y: my, z: mz }, back, 'Return valve');
  }

  travelOf(g) {
    return Math.max(0.6, (g.userData.railTop || 3) - 0.85);
  }

  placeWet(pumpShift, clawShift, lift) {
    var self = this;
    this.pumpMeshes.forEach(function (g, i) {
      g.position.y = lift;
      g.position.z = (g.userData.baseZ || 0) + pumpShift;
      var claw = self.clawMeshes[i];
      if (!claw) return;
      claw.position.y = lift;
      claw.position.z = (claw.userData.baseZ || 0) + clawShift;
    });
  }

  applyLower(t) {
    this.lowerT = t;
    this.exploded = false;
    var assemble = Math.min(1, t / 0.32);
    var drop = t <= 0.32 ? 0 : (t - 0.32) / 0.68;
    var pump = this.pumpMeshes[0];
    var travel = pump ? this.travelOf(pump) : 1;
    var lift = (1 - drop) * travel;
    if (!this.clawMeshes.length) {
      this.pumpMeshes.forEach(function (g) {
        g.position.y = (1 - t) * travel;
        g.position.z = g.userData.baseZ || 0;
      });
      return;
    }
    this.placeWet(-0.34 * (1 - assemble), -0.14 * (1 - assemble), lift);
  }

  setExploded(on) {
    this.exploded = !!on;
    this.playing = false;
    if (on) this.placeWet(-0.34, -0.14, 0.08);
    else this.applyLower(1);
  }

  playLower() {
    this.exploded = false;
    this.playing = true;
    this.anim = 0;
    this.applyLower(0);
  }

  _tick() {
    if (this._disposed) return;
    this._raf = requestAnimationFrame(this._tick);
    if (!this.webglOk) return;
    if (this.playing) {
      this.anim += 0.012;
      var t = Math.min(1, this.anim);
      this.applyLower(t);
      if (t >= 1) this.playing = false;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
