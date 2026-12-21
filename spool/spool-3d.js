/* =====================================================================
 * spool-3d.js — Parametric 3D Shaded Isometric Renderer (Three.js)
 * ---------------------------------------------------------------------
 * Builds true hollow pipe, drilled flanges (exact bolt count & PCD from
 * flange-data.js), weld-neck hubs / slip-on collars, weld fillets, and
 * cylindrical welded bosses from computeSpool() output.
 * ===================================================================== */
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

// Canonical clockwise degrees (uses SPOOL_LOGIC.toCwDeg when available)
function cwOf3d(b, dir) {
  if (b.cwDeg != null) return b.cwDeg;
  const L = typeof window !== 'undefined' ? window.SPOOL_LOGIC : null;
  if (L && typeof L.toCwDeg === 'function') return L.toCwDeg(b.angleDeg, dir);
  const a = Number(b.angleDeg) || 0;
  return dir === 'CCW' ? ((360 - (a % 360)) + 360) % 360 : ((a % 360) + 360) % 360;
}

export class Spool3DViewer {
  constructor(canvasHost, tagsHost) {
    this.canvasHost = canvasHost;
    this.tagsHost = tagsHost;
    this.showTags = true;
    this.currentSpool = null;
    this.tagAnchors = [];
    this.tagEls = [];
    this.webglOk = true;
    this._raf = 0;
    this._disposed = false;

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        alpha: false,
      });
    } catch (err) {
      this.webglOk = false;
      this.canvasHost.innerHTML = '<div class="webgl-fallback">3D WebGL is unavailable in this browser. Switch to the 2D Drawing tab.</div>';
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0xeef3f8, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.canvasHost.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(36, 16 / 10, 1, 50000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 80;
    this.controls.maxDistance = 15000;

    // Studio engineering lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(800, 1200, 900);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.55);
    fill.position.set(-900, 400, -700);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfef3c7, 0.35);
    rim.position.set(0, -600, 600);
    this.scene.add(rim);

    // Materials
    this.matPipe = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.62,
      roughness: 0.36,
    });
    this.matFlange = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.68,
      roughness: 0.3,
    });
    this.matRF = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.78,
      roughness: 0.22,
    });
    this.matBoss = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.45,
      roughness: 0.38,
    });
    this.matBossClash = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      metalness: 0.35,
      roughness: 0.42,
    });
    this.matWeld = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.55,
      roughness: 0.48,
    });

    this.spoolGroup = new THREE.Group();
    this.scene.add(this.spoolGroup);

    this.grid = null;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvasHost);
    }

    this.resize();
    this._animate();
  }

  resize() {
    if (!this.webglOk) return;
    const w = this.canvasHost.clientWidth || 640;
    const h = this.canvasHost.clientHeight || 420;
    if (w < 10 || h < 10) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if (child.geometry) child.geometry.dispose();
    }
  }

  // Hollow extruded cylinder along +X (starting at x=0, length=len)
  _makeHollowTubeX(outerR, innerR, len, segs = 48) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0.5 && innerR < outerR - 0.5) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.5, len),
      bevelEnabled: false,
      curveSegments: segs,
    });
    // Extrude is along +Z; rotate +90deg around Y so +Z maps to +X
    geo.rotateY(Math.PI / 2);
    return geo;
  }

  // Drilled flange disc along +X (depth = thickness) with exact bolt holes on PCD
  _makeDrilledFlangeX(flangeR, boreR, pcdR, holeR, boltCount, thickness) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, flangeR, 0, Math.PI * 2, false);
    if (boreR > 0.5 && boreR < flangeR - 1) {
      const centerHole = new THREE.Path();
      centerHole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      shape.holes.push(centerHole);
    }
    const n = Math.max(4, boltCount || 4);
    for (let i = 0; i < n; i++) {
      // Two-hole straddle off vertical +Y centerline
      const ang = ((i + 0.5) * Math.PI * 2) / n + Math.PI / 2;
      const hx = Math.cos(ang) * pcdR;
      const hy = Math.sin(ang) * pcdR;
      const bh = new THREE.Path();
      bh.absarc(hx, hy, Math.max(1.5, holeR), 0, Math.PI * 2, true);
      shape.holes.push(bh);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(2, thickness),
      bevelEnabled: true,
      bevelThickness: 0.6,
      bevelSize: 0.6,
      bevelSegments: 1,
      curveSegments: 48,
    });
    geo.rotateY(Math.PI / 2);
    return geo;
  }

  // Tapered hollow weld-neck hub along +X from x=0 to x=hubLen
  _makeWeldNeckHubX(baseR, tipR, boreR, hubLen) {
    const pts = [
      new THREE.Vector2(boreR, 0),
      new THREE.Vector2(baseR, 0),
      new THREE.Vector2(baseR * 0.92 + tipR * 0.08, hubLen * 0.25),
      new THREE.Vector2(tipR, hubLen),
      new THREE.Vector2(boreR, hubLen),
      new THREE.Vector2(boreR, 0),
    ];
    const geo = new THREE.LatheGeometry(pts, 44);
    // Lathe axis is +Y; rotate -90deg around Z so +Y maps to +X
    geo.rotateZ(-Math.PI / 2);
    return geo;
  }

  update(spool, resetView = false) {
    this.currentSpool = spool;
    if (!this.webglOk) return;

    this._clearGroup(this.spoolGroup);
    if (this.grid) {
      this.scene.remove(this.grid);
      this.grid.geometry.dispose();
      this.grid = null;
    }

    const L = spool.lengthMm;
    const halfL = L / 2;
    const pipeR = spool.pipe.od / 2;
    const boreR = spool.pipe.id / 2;

    // 1. Main hollow pipe (centered around X=0 so X_world = xMm - halfL)
    if (spool.pipeCutLength > 1) {
      const pipeGeo = this._makeHollowTubeX(pipeR, boreR, spool.pipeCutLength, 48);
      const pipeMesh = new THREE.Mesh(pipeGeo, this.matPipe);
      pipeMesh.position.x = spool.pipeStartX - halfL;
      this.spoolGroup.add(pipeMesh);
    }

    // 2. Flanges or plain bevels at End A (x=0) and End B (x=L)
    const buildEnd = (end, isLeft) => {
      const dir = isLeft ? 1 : -1;
      const faceX = isLeft ? -halfL : halfL;

      if (!end.enabled || !end.spec) {
        // Subtle bevel highlight ring on plain end
        const ringGeo = new THREE.TorusGeometry(pipeR - (pipeR - boreR) * 0.35, Math.max(1.2, (pipeR - boreR) * 0.28), 10, 44);
        ringGeo.rotateY(Math.PI / 2);
        const ring = new THREE.Mesh(ringGeo, this.matRF);
        ring.position.x = faceX + dir * 1;
        this.spoolGroup.add(ring);
        return;
      }

      const f = end.spec;
      const flR = f.od / 2;
      const rfR = f.rf / 2;
      const pcdR = f.pcd / 2;
      const holeR = f.hole / 2;
      const rfH = f.rfHeight || 0;
      const plateThk = Math.max(2, f.thickness - rfH);

      // Raised face
      if (rfH > 0) {
        const rfGeo = this._makeHollowTubeX(rfR, boreR, rfH, 48);
        const rfMesh = new THREE.Mesh(rfGeo, this.matRF);
        rfMesh.position.x = isLeft ? faceX : faceX - rfH;
        this.spoolGroup.add(rfMesh);
      }

      // Drilled flange plate
      const flGeo = this._makeDrilledFlangeX(flR, boreR, pcdR, holeR, f.n, plateThk);
      const flMesh = new THREE.Mesh(flGeo, this.matFlange);
      flMesh.position.x = isLeft ? (faceX + rfH) : (faceX - rfH - plateThk);
      this.spoolGroup.add(flMesh);

      const plateBackX = faceX + dir * f.thickness;

      if (end.connType === 'WN') {
        const hubLen = Math.max(8, f.wnTotalLength - f.thickness);
        const baseR = Math.min(flR - 4, Math.max(pipeR + 6, pipeR * 1.24));
        const hubGeo = this._makeWeldNeckHubX(baseR, pipeR, boreR, hubLen);
        if (!isLeft) {
          hubGeo.scale(-1, 1, 1);
          hubGeo.computeVertexNormals();
        }
        const hubMesh = new THREE.Mesh(hubGeo, this.matFlange);
        hubMesh.position.x = plateBackX;
        this.spoolGroup.add(hubMesh);

        // Butt-weld bead at pipe junction
        const weldGeo = new THREE.TorusGeometry(pipeR + 1.2, Math.max(2, spool.pipe.wall * 0.35), 10, 44);
        weldGeo.rotateY(Math.PI / 2);
        const weldMesh = new THREE.Mesh(weldGeo, this.matWeld);
        weldMesh.position.x = plateBackX + dir * hubLen;
        this.spoolGroup.add(weldMesh);
      } else {
        // Slip-On collar + fillet weld
        const collarLen = Math.max(6, f.soHubLength);
        const collarR = Math.min(flR - 6, pipeR + Math.max(5, spool.pipe.wall * 1.2));
        const colGeo = this._makeHollowTubeX(collarR, pipeR - 0.5, collarLen, 44);
        const colMesh = new THREE.Mesh(colGeo, this.matFlange);
        colMesh.position.x = isLeft ? plateBackX : plateBackX - collarLen;
        this.spoolGroup.add(colMesh);

        const weldGeo = new THREE.TorusGeometry(pipeR + 2.2, Math.max(2.6, spool.pipe.wall * 0.45), 10, 44);
        weldGeo.rotateY(Math.PI / 2);
        const weldMesh = new THREE.Mesh(weldGeo, this.matWeld);
        weldMesh.position.x = plateBackX + dir * collarLen;
        this.spoolGroup.add(weldMesh);
      }
    };

    buildEnd(spool.endA, true);
    buildEnd(spool.endB, false);

    // 3. Welded Bosses
    // Angles: 0° = +Y (top); CW 90° = +Z (right viewed from front); 180° = -Y; CW 270° = -Z. Uses canonical cwDeg.
    for (const b of spool.bosses) {
      if (b.kind === 'branch' && b.branch) {
        this._buildBranch(b, spool, halfL, pipeR);
        continue;
      }
      const rad = (cwOf3d(b, spool.angleDir) * Math.PI) / 180;
      const dirY = Math.cos(rad);
      const dirZ = Math.sin(rad);
      const bx = b.xMm - halfL;

      const bossOuterR = b.bossOd / 2;
      const bossBoreR = b.bossBore / 2;
      const embed = Math.min(pipeR * 0.45, Math.max(6, bossOuterR * 0.35));
      const totalBossLen = b.bossHeight + embed;

      const bossGeo = this._makeHollowTubeX(bossOuterR, bossBoreR, totalBossLen, 36);
      // Currently along +X starting at 0; rotate so +X points along +Y first
      bossGeo.rotateZ(Math.PI / 2);
      // Rotate around X by +rad so +Y maps to (0, cos(rad), sin(rad))
      bossGeo.rotateX(rad);

      const bossMesh = new THREE.Mesh(bossGeo, b.hasClash ? this.matBossClash : this.matBoss);
      const startDist = pipeR - embed;
      bossMesh.position.set(bx, dirY * startDist, dirZ * startDist);
      this.spoolGroup.add(bossMesh);

      // Fillet weld collar at pipe surface
      const fwGeo = new THREE.TorusGeometry(bossOuterR + 1.5, Math.max(2.5, b.weldLeg * 0.48), 10, 32);
      fwGeo.rotateX(Math.PI / 2); // now lies in XZ plane around +Y
      fwGeo.rotateX(rad);
      const fwMesh = new THREE.Mesh(fwGeo, this.matWeld);
      fwMesh.position.set(bx, dirY * pipeR, dirZ * pipeR);
      this.spoolGroup.add(fwMesh);
    }

    // (branches drawn above)

    // 4. Subtle floor reference grid
    const maxR = Math.max(
      pipeR,
      spool.endA.spec ? spool.endA.spec.od / 2 : 0,
      spool.endB.spec ? spool.endB.spec.od / 2 : 0,
      ...spool.bosses.map((b) => (b.kind === 'branch' && b.branch ? b.branch.projectionMm : 0))
    );
    const gridSize = Math.max(L * 1.4, maxR * 6, 800);
    this.grid = new THREE.GridHelper(gridSize, 16, 0xcbd5e1, 0xe2e8f0);
    this.grid.position.y = -maxR - 30;
    this.scene.add(this.grid);

    // 5. Build projected dimension tag anchors
    this._buildTagAnchors(spool, halfL, pipeR, maxR);

    if (resetView || !this._hasFramed) {
      this.resetIso();
      this._hasFramed = true;
    }
  }

  _buildTagAnchors(spool, halfL, pipeR, maxR) {
    this.tagAnchors = [];
    this.tagsHost.innerHTML = '';
    this.tagEls = [];

    const addTag = (text, pos, cls) => {
      const el = document.createElement('div');
      el.className = 'tag3d ' + (cls || '');
      el.textContent = text;
      this.tagsHost.appendChild(el);
      this.tagAnchors.push({ pos, el });
      this.tagEls.push(el);
    };

    // Datum A origin marker at (X = 0, Y = 0, Z = 0): End A front face on the pipe centreline
    {
      const matO = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const sph = new THREE.Mesh(new THREE.SphereGeometry(Math.max(3.5, pipeR * 0.11), 18, 14), matO);
      sph.position.set(-halfL, 0, 0);
      this.spoolGroup.add(sph);
      const cl = pipeR * 0.42;
      const mk = (pts) => {
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfacc15 }));
        this.spoolGroup.add(l);
      };
      const xo = -halfL - 0.6;
      mk([new THREE.Vector3(xo, -cl, 0), new THREE.Vector3(xo, cl, 0)]);
      mk([new THREE.Vector3(xo, 0, -cl), new THREE.Vector3(xo, 0, cl)]);
      mk([new THREE.Vector3(-halfL - cl * 0.6, 0, 0), new THREE.Vector3(-halfL, 0, 0)]);
      const ringR = Math.max(pipeR * 0.62, 14);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(ringR - 0.9, ringR + 0.9, 64),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-halfL - 0.4, 0, 0);
      this.spoolGroup.add(ring);
      addTag('DATUM A · Origin (0, 0)', new THREE.Vector3(-halfL - 30, -ringR - 34, ringR + 10), 'tag3d-datum');
    }

    addTag('L = ' + spool.lengthMm + ' mm', new THREE.Vector3(0, -maxR - 22, 0), 'tag3d-len');
    addTag('DN' + spool.pipe.dn + ' · Ø' + spool.pipe.od + '×' + spool.pipe.wall, new THREE.Vector3(0, pipeR + 28, 0), 'tag3d-pipe');

    if (spool.endA.enabled && spool.endA.spec) {
      addTag('End A: ' + spool.endA.spec.shortName + ' (' + spool.endA.connType + ')', new THREE.Vector3(-halfL, spool.endA.spec.od / 2 + 22, 0), 'tag3d-flange');
    } else {
      addTag('End A: Plain Bevel', new THREE.Vector3(-halfL, pipeR + 22, 0), 'tag3d-flange');
    }

    if (spool.endB.enabled && spool.endB.spec) {
      addTag('End B: ' + spool.endB.spec.shortName + ' (' + spool.endB.connType + ')', new THREE.Vector3(halfL, spool.endB.spec.od / 2 + 22, 0), 'tag3d-flange');
    } else {
      addTag('End B: Plain Bevel', new THREE.Vector3(halfL, pipeR + 22, 0), 'tag3d-flange');
    }

    // FRONT / BACK of End A flange labels (only when End A is flanged)
    if (spool.endA.enabled && spool.endA.spec) {
      const flR = spool.endA.spec.od / 2;
      addTag('FRONT (raised face)', new THREE.Vector3(-halfL - 6, -flR * 0.55, flR + 26), 'tag3d-front');
      addTag('BACK (flange back face)', new THREE.Vector3(-halfL + spool.endAThickness + 4, -flR - 30, -flR - 34), 'tag3d-back');
    }

        for (const b of spool.bosses) {
      const rad = (cwOf3d(b, spool.angleDir) * Math.PI) / 180;
      if (b.kind === 'branch' && b.branch) {
        const br = b.branch;
        const d2 = br.projectionMm + 26;
        const rating = String(br.flange.rating || br.flange.shortName || '').replace(/^.*?(PN\s*\d+|Class\s*\d+).*$/i, '$1');
        addTag(
          b.tag + ' · DN' + br.dn + ' ' + rating + ' Branch @ ' + (b.angleLabel || '') + ' · X=' + b.xFromFront + ' from A · Proj ' + br.projectionMm,
          new THREE.Vector3(b.xMm - halfL, Math.cos(rad) * d2, Math.sin(rad) * d2),
          b.hasClash ? 'tag3d-clash' : 'tag3d-branch'
        );
        continue;
      }
      const dist = pipeR + b.bossHeight + 22;
      const bx = b.xMm - halfL;
      const degTxt = b.angleLabel || ((Number(b.angleDeg) || 0) + '° ' + (spool.angleDir === 'CCW' ? 'CCW' : 'CW'));
      const xpos = 'X=' + b.xFromFront + ' from A';
      addTag(
        b.tag + ': ' + b.sizeLabel + ' @ ' + xpos + ' · ' + degTxt,
        new THREE.Vector3(bx, Math.cos(rad) * dist, Math.sin(rad) * dist),
        b.hasClash ? 'tag3d-clash' : 'tag3d-boss'
      );
    }
  }

  // Orient a geometry built along +X so +X points radially at cwDeg (0 = +Y, 90 CW = +Z)
  _radialGeo(geo, rad) {
    geo.rotateZ(Math.PI / 2);
    geo.rotateX(rad);
    return geo;
  }

  _buildBranch(b, spool, halfL, pipeR) {
    const br = b.branch;
    const f = br.flange;
    const rad = (cwOf3d(b, spool.angleDir) * Math.PI) / 180;
    const dirY = Math.cos(rad);
    const dirZ = Math.sin(rad);
    const bx = b.xMm - halfL;
    const bpOd = br.pipe ? br.pipe.od : 60;
    const bpId = br.pipe ? br.pipe.id : 52;
    const bpR = bpOd / 2;
    const bpBore = bpId / 2;
    const proj = Math.max(pipeR + 20, br.projectionMm);
    const t = Math.max(4, f.thickness);
    const rfH = f.rfHeight || 0;
    const faceBack = proj - t; // back of flange plate
    const mat = b.hasClash ? this.matBossClash : this.matPipe;
    const place = (mesh, dist) => {
      mesh.position.set(bx, dirY * dist, dirZ * dist);
      this.spoolGroup.add(mesh);
    };

    // Branch pipe from inside main pipe wall out to flange
    const pipeEnd = br.connType === 'WN' ? proj - Math.max(t, f.wnTotalLength) : proj - (f.soSetback || 0) - rfH;
    const start = pipeR * 0.55;
    if (pipeEnd > start + 1) {
      const g = this._radialGeo(this._makeHollowTubeX(bpR, bpBore, pipeEnd - start, 36), rad);
      place(new THREE.Mesh(g, mat), start);
    }
    if (br.connType === 'WN') {
      const neckStart = proj - Math.max(t, f.wnTotalLength);
      const hubLen = Math.max(6, faceBack - neckStart);
      const hub = this._makeWeldNeckHubX(Math.min(f.od / 2 - 4, bpR * 1.35), bpR, bpBore, hubLen);
      // hub widens toward flange: built from base at 0 growing along +Y->+X; reverse so wide end faces flange
      hub.rotateZ(Math.PI);
      hub.translate(0, hubLen, 0);
      this._radialGeo(hub, rad);
      place(new THREE.Mesh(hub, this.matFlange), neckStart);
    } else {
      const collarLen = Math.max(6, f.soHubLength || 10);
      const cg = this._radialGeo(this._makeHollowTubeX(bpR + Math.max(4, bpOd * 0.08), bpR - 0.3, collarLen, 32), rad);
      place(new THREE.Mesh(cg, this.matFlange), faceBack);
    }
    // Flange disc + raised face
    const plateThk = Math.max(2, t - rfH);
    const fg = this._radialGeo(this._makeDrilledFlangeX(f.od / 2, bpBore, f.pcd / 2, f.hole / 2, f.n, plateThk), rad);
    place(new THREE.Mesh(fg, b.hasClash ? this.matBossClash : this.matFlange), faceBack);
    if (rfH > 0) {
      const rg = this._radialGeo(this._makeHollowTubeX(f.rf / 2, bpBore, rfH, 40), rad);
      place(new THREE.Mesh(rg, this.matRF), proj - rfH);
    }
    // Saddle weld collar at main pipe surface
    const fwGeo = new THREE.TorusGeometry(bpR + 1.5, Math.max(2.5, spool.pipe.wall * 0.45), 10, 32);
    fwGeo.rotateX(Math.PI / 2);
    fwGeo.rotateX(rad);
    const fw = new THREE.Mesh(fwGeo, this.matWeld);
    fw.position.set(bx, dirY * pipeR, dirZ * pipeR);
    this.spoolGroup.add(fw);
  }

  setShowTags(flag) {
    this.showTags = Boolean(flag);
    if (this.tagsHost) {
      this.tagsHost.style.display = this.showTags ? 'block' : 'none';
    }
  }

  resetIso() {
    if (!this.webglOk || !this.currentSpool) return;
    const L = this.currentSpool.lengthMm;
    const maxR = Math.max(
      this.currentSpool.pipe.od / 2,
      this.currentSpool.endA.spec ? this.currentSpool.endA.spec.od / 2 : 0,
      this.currentSpool.endB.spec ? this.currentSpool.endB.spec.od / 2 : 0,
      ...this.currentSpool.bosses.map((b) => (b.kind === 'branch' && b.branch ? b.branch.projectionMm : 0))
    );
    const radius = Math.max(L * 0.62, maxR * 3.2, 320);
    const dist = radius * 1.9;
    // Default view from the FRONT-LEFT: End A raised face visible on the front-left, CW 90° (+Z) toward viewer/right
    this.camera.position.set(-dist * 0.74, dist * 0.46, dist * 0.78);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  _updateTags() {
    if (!this.showTags || !this.tagsHost) return;
    const w = this.canvasHost.clientWidth;
    const h = this.canvasHost.clientHeight;
    if (w < 10 || h < 10) return;

    const placed = [];
    for (const item of this.tagAnchors) {
      const v = item.pos.clone().project(this.camera);
      if (v.z > 1) {
        item.el.style.display = 'none';
        continue;
      }
      let sx = (v.x * 0.5 + 0.5) * w;
      let sy = (-v.y * 0.5 + 0.5) * h;

      // Clamp within viewport margins
      sx = Math.max(54, Math.min(w - 54, sx));
      sy = Math.max(18, Math.min(h - 18, sy));

      // Simple vertical de-overlap against previously placed tags
      for (let tries = 0; tries < 5; tries++) {
        const hit = placed.some((p) => Math.abs(p.x - sx) < 110 && Math.abs(p.y - sy) < 22);
        if (!hit) break;
        sy = sy > h / 2 ? sy + 22 : sy - 22;
        sy = Math.max(18, Math.min(h - 18, sy));
      }
      placed.push({ x: sx, y: sy });

      item.el.style.display = 'block';
      item.el.style.transform = 'translate(-50%, -50%) translate(' + Math.round(sx) + 'px,' + Math.round(sy) + 'px)';
    }
  }

  _animate() {
    if (this._disposed) return;
    this._raf = requestAnimationFrame(() => this._animate());
    if (this.canvasHost.clientWidth > 10 && this.canvasHost.clientHeight > 10) {
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this._updateTags();
    }
  }

  // Capture a crisp PNG snapshot of the 3D view (works even while 3D tab is hidden)
  captureSnapshot(width = 1100, height = 620) {
    if (!this.webglOk) return null;
    const prevW = this.canvasHost.clientWidth || 640;
    const prevH = this.canvasHost.clientHeight || 420;
    const prevPR = this.renderer.getPixelRatio();

    this.renderer.setPixelRatio(1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0xf8fafc, 1);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');

    // Restore interactive state
    this.renderer.setClearColor(0xeef3f8, 1);
    this.renderer.setPixelRatio(prevPR);
    if (prevW > 10 && prevH > 10) {
      this.camera.aspect = prevW / prevH;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(prevW, prevH, false);
    }
    return dataUrl;
  }
}
