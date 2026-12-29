/* ww-3d.js — schematic Three.js station view. Offline vendored three + OrbitControls. */
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

export class WetWell3D {
  constructor(host) {
    this.host = host;
    this.webglOk = true;
    this.anim = 0;
    this.lowerT = 1;
    this.playing = false;
    this._raf = 0;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    } catch (err) {
      this.webglOk = false;
      host.innerHTML = '<div class="webgl-fallback">3D WebGL is unavailable. Use Plan and Section.</div>';
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0xe8eef5, 1);
    host.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.05, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 28;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.9));
    var key = new THREE.DirectionalLight(0xffffff, 1.05);
    key.position.set(4, 8, 5);
    this.scene.add(key);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.pumpMeshes = [];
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
    var h = Math.max(240, Math.min(420, Math.round(w * 0.78)));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  resetView() {
    if (!this.webglOk) return;
    /* Camera sits on the south (+Z) side so the dry well is in the foreground,
     * matching the plan, where south is the bottom of the drawing. */
    this.camera.position.set(1.6, 5.6, 8.2);
    this.controls.target.set(0, 1.3, 0.9);
    this.controls.update();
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
  }

  mat(color, metal) {
    return new THREE.MeshStandardMaterial({ color: color, metalness: metal || 0.15, roughness: 0.55 });
  }

  addCyl(r, h, color, x, y, z, rx) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18), this.mat(color, 0.35));
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    this.root.add(m);
    return m;
  }

  build(result) {
    if (!this.webglOk) return;
    this.clear();
    var s = result.state;
    var well = s.well;
    var depth = result.depthM;
    var wall = this.mat(0x64748b, 0.08);
    wall.transparent = true;
    wall.opacity = 0.42;
    wall.side = THREE.DoubleSide;
    var rim = this.mat(0x0b5cad, 0.1);

    if (well.shape === 'circ') {
      var geo = new THREE.CylinderGeometry(well.diameterM / 2, well.diameterM / 2, depth, 36, 1, true);
      var mesh = new THREE.Mesh(geo, wall);
      mesh.position.y = depth / 2;
      this.root.add(mesh);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(well.diameterM / 2, 0.035, 8, 40), rim);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = depth;
      this.root.add(ring);
      var floor = new THREE.Mesh(new THREE.CircleGeometry(well.diameterM / 2, 36), this.mat(0x64748b));
      floor.rotation.x = -Math.PI / 2;
      this.root.add(floor);
      this.addBenching(result);
    } else {
      var box = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM, depth, well.widthM), wall);
      box.position.y = depth / 2;
      this.root.add(box);
      var fl = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM, 0.06, well.widthM), this.mat(0x64748b));
      fl.position.y = 0.03;
      this.root.add(fl);
      this.addBenching(result);
    }

    var waterH = Math.min(depth - 0.05, Math.max(0.05, s.levels.dutyStartM));
    var waterMat = this.mat(0x38bdf8, 0.05);
    waterMat.transparent = true;
    waterMat.opacity = 0.35;
    if (well.shape === 'circ') {
      var wmesh = new THREE.Mesh(new THREE.CylinderGeometry(well.diameterM / 2 - 0.04, well.diameterM / 2 - 0.04, waterH, 28), waterMat);
      wmesh.position.y = waterH / 2;
      this.root.add(wmesh);
    } else {
      var wbox = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM - 0.08, waterH, well.widthM - 0.08), waterMat);
      wbox.position.y = waterH / 2;
      this.root.add(wbox);
    }

    if (well.dryWell) {
      var z0 = well.shape === 'circ' ? well.diameterM / 2 : well.widthM / 2;
      var dw = well.shape === 'rect' ? well.lengthM : well.diameterM;
      var dry = new THREE.Mesh(new THREE.BoxGeometry(dw, depth * 0.72, well.dryWidthM), wall);
      dry.position.set(0, depth * 0.36, z0 + well.dryWidthM / 2);
      this.root.add(dry);
    }

    var self = this;
    result.pumps.forEach(function (p) {
      if (s.mount === 'wet') {
        var ped = new THREE.Group();
        var base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.36), self.mat(0x334155, 0.45));
        base.position.set(0, 0.10, 0);
        ped.add(base);
        var riser = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 12), self.mat(0x475569, 0.4));
        riser.position.set(0, 0.38, 0);
        ped.add(riser);
        var flange = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), self.mat(0x1e293b, 0.5));
        flange.position.set(0, 0.60, 0);
        ped.add(flange);
        var face = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.04), self.mat(0x64748b, 0.35));
        face.position.set(0, 0.32, 0.16);
        ped.add(face);
        var line = result.railLines && result.railLines[p.i] ? result.railLines[p.i] : { y0: 0.16, y1: depth - 0.25 };
        var railH = Math.max(0.4, line.y1 - line.y0);
        var r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railH, 8), self.mat(0x94a3b8, 0.7));
        r1.position.set(-0.08, line.y0 + railH / 2, 0);
        ped.add(r1);
        var r2 = r1.clone();
        r2.position.x = 0.08;
        ped.add(r2);
        var bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.08), self.mat(0x475569, 0.4));
        bracket.position.set(0, line.y1, 0);
        ped.add(bracket);
        ped.position.set(p.x, 0, p.z);
        self.root.add(ped);
      }
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.40, 16), self.mat(0x0f766e, 0.4));
      body.position.set(0, 0.40, 0.22);
      g.add(body);
      var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.20, 16), self.mat(0x134e4a, 0.45));
      motor.position.set(0, 0.68, 0.22);
      g.add(motor);
      if (s.mount === 'wet') {
        var claw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.10), self.mat(0xb45309, 0.35));
        claw.position.set(0, 0.36, 0.04);
        g.add(claw);
        [-0.08, 0.08].forEach(function (rx) {
          var lug = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 14), self.mat(0x9a3412, 0.4));
          lug.rotation.x = Math.PI / 2;
          lug.position.set(rx, 0.36, 0);
          g.add(lug);
        });
      }
      g.position.set(p.x, 0, p.z);
      g.userData.railTop = (result.railLines && result.railLines[p.i] ? result.railLines[p.i].y1 : depth - 0.25);
      self.root.add(g);
      self.pumpMeshes.push(g);
    });

    var inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 10), self.mat(0x0369a1, 0.2));
    inlet.rotation.z = Math.PI / 2;
    inlet.position.set(-(well.shape === 'rect' ? well.lengthM : well.diameterM) / 2 + 0.1, Math.min(result.depthM - 0.4, s.levels.dutyStartM - 0.15), -0.2);
    this.root.add(inlet);

    function addSegs(segs) {
      (segs || []).forEach(function (seg) {
        var dx = seg.to.x - seg.from.x, dy = seg.to.y - seg.from.y, dz = seg.to.z - seg.from.z;
        var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.05;
        var rad = Math.max(0.03, (seg.dn || 100) / 2000);
        var col = seg.type === 'nrv' || seg.type === 'gate' || seg.type === 'meter' ? 0xb45309 : (seg.type === 'puddle' ? 0x475569 : 0xc2410c);
        var pipe = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 10), self.mat(col, 0.4));
        pipe.position.set((seg.from.x + seg.to.x) / 2, (seg.from.y + seg.to.y) / 2, (seg.from.z + seg.to.z) / 2);
        pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
        self.root.add(pipe);
      });
    }
    result.chains.forEach(function (ch) { addSegs(ch.segs); });
    if (result.header) addSegs(result.header.segs);

    if (result.hatch) {
      var hatch = new THREE.Mesh(new THREE.BoxGeometry(result.hatch.w, 0.03, result.hatch.d), this.mat(0x334155, 0.2));
      hatch.position.set(0, depth + 0.02, 0);
      this.root.add(hatch);
    }

    this.applyLower(this.lowerT);
    this.resize();
  }

  addBenching(result) {
    var b = result.bench;
    if (!b || !b.on) return;
    var well = result.state.well;
    var mat = this.mat(0xa8a29e, 0.05);
    if (well.shape === 'circ') {
      var outer = well.diameterM / 2 - 0.02;
      var cone = new THREE.Mesh(new THREE.CylinderGeometry(b.padR + 0.15, outer, b.heightM, 28, 1, true), mat);
      cone.position.y = b.heightM / 2;
      this.root.add(cone);
    } else {
      var slope = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM - 0.1, 0.06, well.widthM - 0.1), mat);
      slope.position.y = b.heightM * 0.35;
      slope.rotation.x = -0.15;
      this.root.add(slope);
    }
  }

  applyLower(t) {
    this.lowerT = t;
    this.pumpMeshes.forEach(function (g) {
      var travel = Math.max(0.6, (g.userData.railTop || 3) - 0.85);
      g.position.y = (1 - t) * travel;
    });
  }

  playLower() {
    this.playing = true;
    this.anim = 0;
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
