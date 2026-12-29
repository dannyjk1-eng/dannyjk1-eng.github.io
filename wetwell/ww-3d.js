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
    this.clawMeshes = [];
    this.exploded = false;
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
    /* Close three-quarter view from the north-east, outside the wet well
     * and clear of the dry well, so pump, claw, rails and pedestal read. */
    this.camera.position.set(1.62, 1.18, -1.48);
    this.controls.target.set(0.02, 0.40, -0.08);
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
    this.clawMeshes = [];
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
    wall.opacity = 0.12;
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
    waterMat.opacity = 0.10;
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
        /* Flygt discharge connection / Sulzer HD pedestal: floor-bolted casting,
         * vertical inlet face toward the pump, 90° bend, flanged outlet up.
         * Twin guide bars seat in the guide piece / lower support on the casting.
         * Sizes below are schematic. Published dimensions are model-specific. ⚠ */
        var iron = self.mat(0x64748b, 0.35);
        var base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.32), self.mat(0x475569, 0.35));
        base.position.set(0, 0.018, 0.10);
        ped.add(base);
        var footL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.22), iron);
        footL.position.set(-0.13, 0.10, 0.10);
        ped.add(footL);
        var footR = footL.clone();
        footR.position.x = 0.13;
        ped.add(footR);
        var inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.028, 20), self.mat(0x1e293b, 0.45));
        inlet.rotation.x = Math.PI / 2;
        inlet.position.set(0, 0.26, 0.00);
        ped.add(inlet);
        var curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0.26, 0.02),
          new THREE.Vector3(0, 0.26, 0.18),
          new THREE.Vector3(0, 0.42, 0.18)
        );
        var bend = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.072, 12, false), iron);
        ped.add(bend);
        var outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.028, 20), self.mat(0x1e293b, 0.45));
        outlet.position.set(0, 0.46, 0.18);
        ped.add(outlet);
        var guidePiece = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.08), self.mat(0x334155, 0.4));
        guidePiece.position.set(0, 0.40, 0.05);
        ped.add(guidePiece);
        var line = result.railLines && result.railLines[p.i] ? result.railLines[p.i] : { y0: 0.16, y1: depth - 0.25 };
        var railH = Math.max(0.4, line.y1 - line.y0);
        var r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railH, 10), self.mat(0xd6d3d1, 0.55));
        r1.position.set(-0.055, line.y0 + railH / 2, 0.05);
        ped.add(r1);
        var r2 = r1.clone();
        r2.position.x = 0.055;
        ped.add(r2);
        var sockL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.055, 10), self.mat(0x334155, 0.4));
        sockL.position.set(-0.055, 0.40, 0.05);
        ped.add(sockL);
        var sockR = sockL.clone();
        sockR.position.x = 0.055;
        ped.add(sockR);
        var bracket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.18), self.mat(0x78716c, 0.3));
        bracket.position.set(0, line.y1, 0.11);
        ped.add(bracket);
        var bushL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 10), self.mat(0x1c1917, 0.2));
        bushL.position.set(-0.055, line.y1 - 0.02, 0.05);
        ped.add(bushL);
        var bushR = bushL.clone();
        bushR.position.x = 0.055;
        ped.add(bushR);
        ped.position.set(p.x, 0, p.z);
        self.root.add(ped);
      }
      var g = new THREE.Group();
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), self.mat(0x0f766e, 0.4));
      body.scale.set(1.2, 0.8, 1);
      body.position.set(0, 0.24, -0.36);
      g.add(body);
      var motor = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.26, 16), self.mat(0x134e4a, 0.45));
      motor.position.set(0, 0.48, -0.36);
      g.add(motor);
      var discharge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), self.mat(0x0f766e, 0.35));
      discharge.rotation.x = Math.PI / 2;
      discharge.position.set(0, 0.26, -0.22);
      g.add(discharge);
      var pumpFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.022, 16), self.mat(0x115e59, 0.4));
      pumpFlange.rotation.x = Math.PI / 2;
      pumpFlange.position.set(0, 0.26, -0.14);
      g.add(pumpFlange);
      var eye = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 14), self.mat(0xa8a29e, 0.5));
      eye.position.set(0, 0.64, -0.36);
      g.add(eye);
      var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.55, 6), self.mat(0xa8a29e, 0.55));
      chain.position.set(0, 0.94, -0.36);
      g.add(chain);
      g.position.set(p.x, 0, p.z);
      g.userData.baseZ = p.z;
      g.userData.railTop = (result.railLines && result.railLines[p.i] ? result.railLines[p.i].y1 : depth - 0.25);
      self.root.add(g);
      self.pumpMeshes.push(g);

      if (s.mount === 'wet') {
        var claw = new THREE.Group();
        /* Flygt sliding bracket / Sulzer pedestal bracket: flanged adaptor
         * on the pump discharge, guide piece on the rails, hook over the
         * top of the pedestal inlet face. */
        var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 18), self.mat(0x2dd4bf, 0.35));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, 0.26, -0.09);
        claw.add(ring);
        var yoke = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.09, 0.07), self.mat(0x14b8a6, 0.3));
        yoke.position.set(0, 0.32, -0.02);
        claw.add(yoke);
        var guide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.08), self.mat(0x0f766e, 0.3));
        guide.position.set(0, 0.38, 0.04);
        claw.add(guide);
        var hookLip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.05), self.mat(0x134e4a, 0.3));
        hookLip.position.set(0, 0.415, -0.01);
        claw.add(hookLip);
        [-0.055, 0.055].forEach(function (rx) {
          var lug = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 14), self.mat(0x0f766e, 0.4));
          lug.rotation.x = Math.PI / 2;
          lug.position.set(rx, 0.31, 0.05);
          claw.add(lug);
        });
        claw.position.set(p.x, 0, p.z);
        claw.userData.baseZ = p.z;
        claw.userData.railTop = g.userData.railTop;
        self.root.add(claw);
        self.clawMeshes.push(claw);
      }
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
      var hatchMat = this.mat(0x334155, 0.2);
      hatchMat.transparent = true;
      hatchMat.opacity = 0.28;
      var hatch = new THREE.Mesh(new THREE.BoxGeometry(result.hatch.w, 0.03, result.hatch.d), hatchMat);
      hatch.position.set(0, depth + 0.02, 0);
      this.root.add(hatch);
    }

    if (this.exploded) this.setExploded(true);
    else this.applyLower(this.lowerT);
    this.resize();
  }

  addBenching(result) {
    var b = result.bench;
    if (!b || !b.on) return;
    var well = result.state.well;
    var mat = this.mat(0xa8a29e, 0.05);
    mat.transparent = true;
    mat.opacity = 0.38;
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
    /* Sequence: claw bolts to the pump, then pump and claw drop the rails
     * and the hook seats on the pedestal inlet face. */
    var assemble = Math.min(1, t / 0.32);
    var drop = t <= 0.32 ? 0 : (t - 0.32) / 0.68;
    var pump = this.pumpMeshes[0];
    var travel = pump ? this.travelOf(pump) : 1;
    var lift = (1 - drop) * travel;
    if (!this.clawMeshes.length) {
      this.pumpMeshes.forEach(function (g) {
        g.position.y = (1 - t) * (pump ? this.travelOf(g) : 1);
        g.position.z = g.userData.baseZ || 0;
      }, this);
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
