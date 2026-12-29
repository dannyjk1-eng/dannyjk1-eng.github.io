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
    } else {
      var box = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM, depth, well.widthM), wall);
      box.position.y = depth / 2;
      this.root.add(box);
      var fl = new THREE.Mesh(new THREE.BoxGeometry(well.lengthM, 0.06, well.widthM), this.mat(0x64748b));
      fl.position.y = 0.03;
      this.root.add(fl);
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
    result.pumps.forEach(function (p, i) {
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.42, 16), self.mat(0x0f766e, 0.4));
      body.position.y = 0.38;
      g.add(body);
      var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 16), self.mat(0x134e4a, 0.45));
      motor.position.y = 0.68;
      g.add(motor);
      if (s.mount === 'wet') {
        var duck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.32), self.mat(0x334155, 0.5));
        duck.position.set(0, 0.08, 0.12);
        g.add(duck);
        var r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, result.rails.cutM, 8), self.mat(0x94a3b8, 0.7));
        r1.position.set(-0.09, 0.28 + result.rails.cutM / 2, -0.12);
        g.add(r1);
        var r2 = r1.clone();
        r2.position.x = 0.09;
        g.add(r2);
      }
      g.position.set(p.x, 0, p.z);
      g.userData.baseY = 0;
      self.root.add(g);
      self.pumpMeshes.push(g);
    });

    result.chains.forEach(function (ch) {
      ch.segs.forEach(function (seg) {
        var dx = seg.to.x - seg.from.x, dy = seg.to.y - seg.from.y, dz = seg.to.z - seg.from.z;
        var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.05;
        var rad = Math.max(0.03, (seg.dn || 100) / 2000);
        var col = seg.type === 'nrv' || seg.type === 'gate' ? 0xb45309 : (seg.type === 'puddle' ? 0x475569 : 0xc2410c);
        var pipe = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 10), self.mat(col, 0.4));
        pipe.position.set((seg.from.x + seg.to.x) / 2, (seg.from.y + seg.to.y) / 2, (seg.from.z + seg.to.z) / 2);
        pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
        self.root.add(pipe);
      });
    });

    this.applyLower(this.lowerT);
    this.resize();
  }

  applyLower(t) {
    this.lowerT = t;
    var lift = (1 - t) * 2.4;
    this.pumpMeshes.forEach(function (g) {
      g.position.y = lift;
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
