/* =====================================================================
 * spool-logic.js — Parametric Spool Piece Designer calculation engine
 * ---------------------------------------------------------------------
 * Reads live reference data directly from:
 *   ../pipes/pipe-data.js    (global PIPE_DATA)
 *   ../flange/flange-data.js (global FLANGE_TABLES)
 * Zero duplicated pipe or flange dimension tables.
 * Works in both the browser and Node.js.
 * ===================================================================== */
(function (root) {
  'use strict';

  const MM_PER_INCH = 25.4;

  function round(x, dp) {
    if (x == null || Number.isNaN(x)) return null;
    const p = Math.pow(10, dp == null ? 1 : dp);
    return Math.round(x * p) / p;
  }

  // Standard UK forged/machined welded boss presets (BS 3799 / ASME B16.11 nominal)
  // Nominal BS 3799 / ASME B16.11 weld-on boss dimensions — verify to fitting datasheet before cutting
  const BOSS_PRESETS = [
    { id: '1/4',   label: '1/4"',   od: 25,  height: 35, bore: 8,   weldLeg: 4 },
    { id: '3/8',   label: '3/8"',   od: 30,  height: 35, bore: 10,  weldLeg: 4 },
    { id: '1/2',   label: '1/2"',   od: 38,  height: 40, bore: 15,  weldLeg: 5 },
    { id: '3/4',   label: '3/4"',   od: 44,  height: 40, bore: 20,  weldLeg: 6 },
    { id: '1',     label: '1"',     od: 54,  height: 45, bore: 25,  weldLeg: 6 },
    { id: '1-1/4', label: '1-1/4"', od: 62,  height: 45, bore: 32,  weldLeg: 7 },
    { id: '1-1/2', label: '1-1/2"', od: 68,  height: 50, bore: 40,  weldLeg: 8 },
    { id: '2',     label: '2"',     od: 82,  height: 55, bore: 50,  weldLeg: 8 },
    { id: '2-1/2', label: '2-1/2"', od: 98,  height: 60, bore: 65,  weldLeg: 9 },
    { id: '3',     label: '3"',     od: 114, height: 65, bore: 80,  weldLeg: 10 },
    { id: '4',     label: '4"',     od: 145, height: 75, bore: 100, weldLeg: 10 },
  ].map((p) => Object.assign(p, { thread: p.label + ' BSP' }));

  const BOSS_STYLES = [
    { id: 'BSP', label: 'BSP Socket' },
    { id: 'NPT', label: 'NPT Socket' },
    { id: 'PLAIN', label: 'Plain Weld-On Boss' },
  ];

  function bossStyleThread(preset, style) {
    if (style === 'NPT') return preset.label + ' NPT Socket';
    if (style === 'PLAIN') return preset.label + ' Plain Boss';
    return preset.label + ' BSP Socket';
  }

  function defaultBossPreset() {
    return BOSS_PRESETS.find((p) => p.id === '1') || BOSS_PRESETS[0];
  }

  const MATERIAL_ORDER = { steel: 0, stainless: 1, di: 2, dis: 3 };

  function getPipeSeries(pipeData) {
    if (!pipeData || !Array.isArray(pipeData.series)) return [];
    return pipeData.series
      .filter((s) => {
        if (!Array.isArray(s.columns) || !Array.isArray(s.rows)) return false;
        const dnIdx = s.columns.indexOf('dn');
        const odIdx = s.columns.indexOf('od');
        if (dnIdx < 0 || odIdx < 0) return false;
        // Include welded/flanged metal pipe series (steel, stainless, ductile iron)
        return s.material === 'steel' || s.material === 'stainless' || s.material === 'di' || s.material === 'dis';
      })
      .map((s) => {
        const matLabel =
          s.material === 'steel' ? 'Carbon Steel' :
          s.material === 'stainless' ? 'Stainless Steel' :
          s.material === 'di' ? 'Ductile Iron' : 'Ductile Iron (Sewer)';
        return {
          id: s.id,
          material: s.material,
          materialLabel: matLabel,
          standard: s.standard || s.id,
          label: s.label || s.cls || '',
          displayName: (s.standard || s.id) + ' — ' + (s.label || s.cls || s.id),
          rowCount: s.rows.length,
        };
      })
      .sort((a, b) => {
        const ma = MATERIAL_ORDER[a.material] ?? 9;
        const mb = MATERIAL_ORDER[b.material] ?? 9;
        if (ma !== mb) return ma - mb;
        // Prefer B3610_Sch40 and EN10255_Medium at the top of steel
        const pref = (id) =>
          id === 'B3610_Sch40' ? 0 :
          id === 'EN10255_Medium' ? 1 :
          id === 'EN10255_Heavy' ? 2 :
          id === 'B3610_Sch80' ? 3 :
          id === 'B3610_Sch10' ? 4 :
          id === 'B3619_40S' ? 5 :
          id === 'B3619_10S' ? 6 : 20;
        return pref(a.id) - pref(b.id);
      });
  }

  function getPipeSizes(pipeData, seriesId) {
    if (!pipeData || !Array.isArray(pipeData.series)) return [];
    const s = pipeData.series.find((x) => x.id === seriesId);
    if (!s) return [];
    const dnIdx = s.columns.indexOf('dn');
    const npsIdx = s.columns.indexOf('nps');
    const odIdx = s.columns.indexOf('od');
    const wallIdx = s.columns.indexOf('wall');
    const out = [];
    for (const r of s.rows) {
      const dn = Number(r[dnIdx]);
      const od = Number(r[odIdx]);
      if (!Number.isFinite(dn) || !Number.isFinite(od)) continue;
      const rawWall = wallIdx >= 0 ? r[wallIdx] : null;
      const hasWall = rawWall != null && Number.isFinite(Number(rawWall)) && Number(rawWall) > 0;
      const wall = hasWall ? Number(rawWall) : round(Math.max(3.2, Math.min(12.7, od * 0.05)), 1);
      const id = round(Math.max(1, od - 2 * wall), 1);
      out.push({
        dn,
        nps: npsIdx >= 0 ? (r[npsIdx] || null) : null,
        od: round(od, 1),
        wall: round(wall, 2),
        wallEstimated: !hasWall,
        id,
      });
    }
    return out;
  }

  function getFlangeTables(flangeTables) {
    if (!Array.isArray(flangeTables)) return [];
    return flangeTables.map((t) => ({
      id: t.id,
      family: t.family,
      rating: t.rating,
      material: t.material || '',
      unit: t.unit || 'mm',
      displayName: t.family + ' ' + t.rating + (t.material ? ' (' + t.material + ')' : ''),
      shortName: t.family + ' ' + t.rating,
    }));
  }

  function getFlangeSizes(flangeTables, tableId) {
    if (!Array.isArray(flangeTables)) return [];
    const t = flangeTables.find((x) => x.id === tableId);
    if (!t) return [];
    const dnIdx = t.columns.indexOf('dn');
    const npsIdx = t.columns.indexOf('nps');
    const out = [];
    for (const r of t.rows) {
      const dn = Number(r[dnIdx]);
      if (!Number.isFinite(dn)) continue;
      out.push({
        dn,
        nps: npsIdx >= 0 ? String(r[npsIdx]) : null,
      });
    }
    return out;
  }

  function getFlangeSpec(flangeTables, tableId, dn, connType) {
    if (!Array.isArray(flangeTables)) return null;
    const t = flangeTables.find((x) => x.id === tableId);
    if (!t) return null;
    const dnIdx = t.columns.indexOf('dn');
    const targetDn = Number(dn);
    let row = t.rows.find((r) => Number(r[dnIdx]) === targetDn);
    let exactMatch = true;
    if (!row && t.rows.length > 0) {
      // Fallback to closest DN in table
      exactMatch = false;
      row = t.rows.reduce((best, r) =>
        Math.abs(Number(r[dnIdx]) - targetDn) < Math.abs(Number(best[dnIdx]) - targetDn) ? r : best
      , t.rows[0]);
    }
    if (!row) return null;

    const k = t.unit === 'in' ? MM_PER_INCH : 1;
    const val = (col) => {
      const idx = t.columns.indexOf(col);
      if (idx < 0 || row[idx] == null) return null;
      return row[idx];
    };
    const lenMm = (col) => {
      const v = val(col);
      if (v == null || !Number.isFinite(Number(v))) return null;
      return round(Number(v) * k, 1);
    };

    const od = lenMm('od');
    const pcd = lenMm('pcd');
    const n = Number(val('n')) || 4;
    const hole = lenMm('hole') || 18;
    const bolt = val('bolt') != null ? String(val('bolt')) : '';
    const t1 = lenMm('t1');
    const t2 = lenMm('t2');
    const t3 = lenMm('t3');
    const rf = lenMm('rf');
    const pipeOD = lenMm('pipeOD');
    const rowDn = Number(val('dn'));
    const nps = val('nps') != null ? String(val('nps')) : null;

    // Plate/slip-on uses t1; weld-neck uses t2 where published (EN 1092-1), else t1
    const thickness = connType === 'WN'
      ? (t2 || t1 || t3 || 20)
      : (t1 || t2 || t3 || 20);

    // Nominal WN hub total height (face to butt-weld bevel):
    // EN 1092-1 Type 11 H1 is not stored in flange-data.js, so derive a clean standard proportion
    // (e.g., DN100 PN16 t=20 -> H1=52 mm, DN150 PN16 t=22 -> H1=55 mm, DN200 -> 62 mm)
    const wnTotalLength = connType === 'WN'
      ? Math.round(Math.max(thickness * 2.1, thickness + 22 + Math.min(rowDn * 0.09, 55)))
      : thickness;

    // Slip-on hub/collar projection behind flange plate (or 0 for plain plate)
    const soHubLength = connType === 'SO' ? Math.round(Math.max(10, Math.min(28, thickness * 0.65))) : 0;
    // Slip-on pipe setback from flange face for internal fillet weld
    const soSetback = connType === 'SO' ? Math.round(Math.max(4, Math.min(10, thickness * 0.25))) : 0;

    return {
      tableId: t.id,
      family: t.family,
      rating: t.rating,
      shortName: t.family + ' ' + t.rating,
      material: t.material || '',
      unit: t.unit || 'mm',
      dn: rowDn,
      nps,
      exactMatch,
      od,
      pcd,
      n,
      hole,
      bolt,
      t1,
      t2,
      thickness,
      rf: rf || round(pcd - hole - 8, 1),
      rfHeight: rf ? 2 : 0,
      pipeOD,
      connType: connType || 'WN',
      wnTotalLength,
      soHubLength,
      soSetback,
      hubZone: connType === 'WN' ? wnTotalLength : (thickness + soHubLength),
    };
  }

  // Canonical conversion of an entered boss angle to clockwise degrees from the top,
  // viewed facing the FRONT (raised face) of End A flange.
  function toCwDeg(angleDeg, angleDir) {
    const a = Number(angleDeg) || 0;
    if (angleDir === 'CCW') return ((360 - (a % 360)) + 360) % 360;
    return ((a % 360) + 360) % 360;
  }

  function fmtDeg(d) {
    const v = Math.round(d * 10) / 10;
    return String(v);
  }

  function defaultState() {
    return {
      spoolRef: 'SP-001',
      material: 'Carbon Steel (ASTM A106 Gr.B)',
      notes: 'Welds to BS EN ISO 15614. Two-hole straddle on flange bolt holes. Hydrotest 1.5x PN.',
      pipeSeriesId: 'B3610_Sch40',
      pipeDn: 100,
      lengthMm: 1000,
      endA: {
        enabled: true,
        tableId: 'EN1092-1_PN16',
        dn: 100,
        syncDn: true,
        connType: 'WN',
      },
      endB: {
        enabled: true,
        tableId: 'EN1092-1_PN16',
        dn: 100,
        syncDn: true,
        connType: 'WN',
      },
      // Boss axial datum: 'back' = back of End A flange (default when flanged), 'front' = front face of End A
      bossDatum: 'back',
      // Boss angle direction viewed facing FRONT (raised face) of End A: 'CW' (default) or 'CCW'
      angleDir: 'CW',
      siteName: '',
      plantArea: '',
      fabricatorNotes: '',
      bosses: [
        {
          id: 'b1',
          preset: '1',
          sizeLabel: '1"',
          thread: '1" BSP',
          xMm: 350,
          angleDeg: 0,
          bossOd: 54,
          bossHeight: 45,
          bossBore: 25,
        },
      ],
    };
  }

  // Branch pipe sizes from the selected series (fallback: any series containing the DN)
  function branchPipeSize(pipeData, seriesId, dn) {
    let sizes = getPipeSizes(pipeData, seriesId);
    let hit = sizes.find((s) => s.dn === Number(dn));
    if (!hit && pipeData && Array.isArray(pipeData.series)) {
      for (const ser of pipeData.series) {
        const ss = getPipeSizes(pipeData, ser.id);
        hit = ss.find((s) => s.dn === Number(dn));
        if (hit) break;
      }
    }
    return hit || null;
  }

  function branchDnOptions(pipeData, seriesId, mainDn) {
    const sizes = getPipeSizes(pipeData, seriesId);
    const seen = new Set();
    return sizes.filter((s) => {
      if (s.dn > Number(mainDn) || seen.has(s.dn)) return false;
      seen.add(s.dn);
      return true;
    });
  }

  function defaultBranchDn(options, mainDn) {
    if (!options.length) return Number(mainDn);
    if (options.some((s) => s.dn === 50) && 50 <= mainDn) return 50;
    const half = options.filter((s) => s.dn <= mainDn / 2);
    return half.length ? half[half.length - 1].dn : options[0].dn;
  }

  function computeBranch(b, pipe, pipeData, flangeTables, state, endA) {
    const opts = branchDnOptions(pipeData, state.pipeSeriesId, pipe.dn);
    let dn = Number(b.branchDn);
    if (!Number.isFinite(dn) || dn <= 0) dn = defaultBranchDn(opts, pipe.dn);
    const bp = branchPipeSize(pipeData, state.pipeSeriesId, dn);
    const connType = b.branchConn === 'WN' ? 'WN' : 'SO';
    const tableId = b.branchTableId || ((endA && endA.enabled && endA.tableId) ? endA.tableId : 'EN1092-1_PN16');
    const spec = getFlangeSpec(flangeTables, tableId, dn, connType);
    const flange = spec || { od: bp ? bp.od * 2 : 150, pcd: 110, n: 4, hole: 18, rf: 90, thickness: 18, shortName: tableId, dn, wnTotalLength: 40, soSetback: 6, rfHeight: 2 };
    const minProjection = Math.ceil(pipe.od / 2 + flange.thickness + 25);
    const defProjection = Math.max(150, Math.round((pipe.od / 2 + 120) / 10) * 10, minProjection);
    let projectionMm = Number(b.projectionMm);
    if (!Number.isFinite(projectionMm) || projectionMm <= 0) projectionMm = defProjection;
    projectionMm = Math.round(projectionMm);
    const setback = connType === 'SO' ? (flange.soSetback || 0) : (flange.wnTotalLength || flange.thickness);
    const cutLength = Math.max(0, round(projectionMm - setback - pipe.od / 2, 1));
    return {
      dn: bp ? bp.dn : dn,
      requestedDn: dn,
      pipe: bp,
      tableId: flange.tableId || tableId,
      connType,
      flange,
      projectionMm,
      defaultProjection: defProjection,
      minProjection,
      setback,
      cutLength,
    };
  }

  function computeSpool(rawState, pipeData, flangeTables) {
    const state = Object.assign(defaultState(), rawState || {});
    const seriesList = getPipeSeries(pipeData);
    const seriesMeta = seriesList.find((s) => s.id === state.pipeSeriesId) || seriesList[0];
    const sizes = seriesMeta ? getPipeSizes(pipeData, seriesMeta.id) : [];
    let pipe = sizes.find((s) => s.dn === Number(state.pipeDn)) || sizes.find((s) => s.dn === 100) || sizes[0];
    if (!pipe) {
      pipe = { dn: 100, nps: '4"', od: 114.3, wall: 6.02, wallEstimated: true, id: 102.3 };
    }

    const lengthMm = Math.max(150, Math.min(6000, Math.round(Number(state.lengthMm) || 1000)));

    function resolveEnd(endCfg, side) {
      const enabled = Boolean(endCfg && endCfg.enabled);
      const syncDn = endCfg && endCfg.syncDn !== false;
      const dn = syncDn ? pipe.dn : (Number(endCfg && endCfg.dn) || pipe.dn);
      const tableId = (endCfg && endCfg.tableId) || 'EN1092-1_PN16';
      const connType = (endCfg && endCfg.connType === 'SO') ? 'SO' : 'WN';
      if (!enabled) {
        return {
          side,
          enabled: false,
          syncDn,
          dn,
          tableId,
          connType: 'PLAIN',
          spec: null,
          pipeAllowance: 0,
          clearanceZone: 15, // bevel + weld prep clear zone
        };
      }
      const spec = getFlangeSpec(flangeTables, tableId, dn, connType);
      const pipeAllowance = spec
        ? (connType === 'WN' ? spec.wnTotalLength : spec.soSetback)
        : 0;
      const clearanceZone = spec
        ? (connType === 'WN' ? spec.wnTotalLength + 12 : spec.thickness + spec.soHubLength + 12)
        : 20;
      return {
        side,
        enabled: true,
        syncDn,
        dn: spec ? spec.dn : dn,
        tableId: spec ? spec.tableId : tableId,
        connType,
        spec,
        pipeAllowance,
        clearanceZone,
      };
    }

    const endA = resolveEnd(state.endA, 'A');
    const endB = resolveEnd(state.endB, 'B');

    const pipeStartX = endA.pipeAllowance;
    const pipeEndX = lengthMm - endB.pipeAllowance;
    const pipeCutLength = Math.max(0, round(pipeEndX - pipeStartX, 1));

    const warnings = [];
    if (pipeCutLength < 40) {
      warnings.push({
        level: 'error',
        text: 'Overall length (' + lengthMm + ' mm) is too short for the selected flange hubs (pipe cut length ' + pipeCutLength + ' mm). Increase length.',
      });
    }
    if (pipe.wallEstimated) {
      warnings.push({
        level: 'info',
        text: 'Selected pipe series does not fix a single wall thickness; nominal ' + pipe.wall + ' mm wall shown.',
      });
    }

    [endA, endB].forEach((end) => {
      if (!end.enabled || !end.spec) return;
      if (!end.spec.exactMatch) {
        warnings.push({
          level: 'warn',
          text: 'End ' + end.side + ': DN' + end.dn + ' is not in ' + end.spec.shortName + '; nearest DN' + end.spec.dn + ' selected.',
        });
      }
      if (end.spec.pipeOD && Math.abs(end.spec.pipeOD - pipe.od) > 4.5) {
        warnings.push({
          level: 'warn',
          text: 'End ' + end.side + ' flange (' + end.spec.shortName + ' DN' + end.spec.dn + ', match OD ' + end.spec.pipeOD + ' mm) differs from pipe OD (' + pipe.od + ' mm).',
        });
      }
    });

    // Boss axial datum. Stored boss xMm values are measured from the chosen datum.
    const endAFlanged = Boolean(endA.enabled && endA.spec);
    const endAThickness = endAFlanged ? Number(endA.spec.thickness) || 0 : 0;
    const bossDatum = (state.bossDatum === 'front' || !endAFlanged) ? 'front' : 'back';
    const datumOffset = bossDatum === 'back' ? endAThickness : 0;
    const angleDir = state.angleDir === 'CCW' ? 'CCW' : 'CW'; // front-face X = stored X + offset

    // Normalise and validate bosses
    const rawBosses = Array.isArray(state.bosses) ? state.bosses : [];
    const bosses = rawBosses.map((b, idx) => {
      const preset = BOSS_PRESETS.find((p) => p.id === b.preset) || defaultBossPreset();
      const isBranch = b.kind === 'branch';
      const style = (b.style === 'NPT' || b.style === 'PLAIN') ? b.style : 'BSP';
      const bossOd = Math.max(20, Math.min(200, Number(b.bossOd) || preset.od));
      const bossHeight = Math.max(15, Math.min(180, Number(b.bossHeight) || preset.height));
      const bossBore = Math.max(6, Math.min(bossOd - 6, Number(b.bossBore) || preset.bore));
      const xInput = Number.isFinite(Number(b.xMm)) ? Math.round(Number(b.xMm)) : Math.round(lengthMm / 2);
      const xMm = xInput + datumOffset; // physical position from FRONT face of End A (drawing datum x=0)
      const xFromFront = xMm;
      const xFromBack = endAFlanged ? round(xMm - endAThickness, 1) : null;
      // Keep the entered value (0–360, 360 allowed); geometry uses cwDeg
      const angleDeg = Math.max(0, Math.min(360, Number.isFinite(Number(b.angleDeg)) ? Number(b.angleDeg) : 0));
      const cwDeg = toCwDeg(angleDeg, angleDir);
      const weldLeg = preset.weldLeg || 6;
      const tag = 'B' + (idx + 1);
      let sizeLabel = preset.label;
      // Legacy saved threads were like '1" BSP' — show the style-aware label unless user typed a custom spec
      let thread = bossStyleThread(preset, style);
      if (b.thread && !/^\s*[\d\/\-]+"\s*(BSP|NPT)?(\s+(Socket|Boss))?\s*$/i.test(String(b.thread))) thread = b.thread;

      let branch = null;
      if (isBranch) {
        branch = computeBranch(b, pipe, pipeData, flangeTables, state, endA);
        sizeLabel = 'DN' + branch.dn;
        thread = 'DN' + branch.dn + ' ' + branch.flange.shortName + ' ' + branch.connType + ' flanged branch';
      }

      const bossWarnings = [];
      const halfSpan = isBranch ? branch.flange.od / 2 + 6 : bossOd / 2 + weldLeg;
      if (xMm - halfSpan < endA.clearanceZone) {
        bossWarnings.push(tag + ' (' + sizeLabel + ' @ X=' + xMm + ' mm) clashes with End A ' + (endA.enabled ? 'flange/hub' : 'bevel') + ' (min X ≈ ' + Math.ceil(endA.clearanceZone + halfSpan) + ' mm).');
      }
      if (xMm + halfSpan > lengthMm - endB.clearanceZone) {
        bossWarnings.push(tag + ' (' + sizeLabel + ' @ X=' + xMm + ' mm) clashes with End B ' + (endB.enabled ? 'flange/hub' : 'bevel') + ' (max X ≈ ' + Math.floor(lengthMm - endB.clearanceZone - halfSpan) + ' mm).');
      }
      if (isBranch) {
        if (branch.dn > pipe.dn) {
          bossWarnings.push(tag + ' branch DN' + branch.dn + ' is larger than the main pipe DN' + pipe.dn + '.');
        }
        if (branch.projectionMm < branch.minProjection - 0.01) {
          bossWarnings.push(tag + ' projection ' + branch.projectionMm + ' mm is too short: needs at least ' + branch.minProjection + ' mm from main pipe centreline to clear the pipe OD and flange.');
        }
        if (branch.pipe && branch.pipe.od > pipe.od * 1.001) {
          bossWarnings.push(tag + ' branch pipe OD (' + branch.pipe.od + ' mm) exceeds main pipe OD (' + pipe.od + ' mm).');
        }
      }
      if (xMm < 0 || xMm > lengthMm) {
        bossWarnings.push(tag + ' X position (' + xMm + ' mm) is outside the spool length (0–' + lengthMm + ' mm).');
      }
      if (!isBranch && bossOd > pipe.od * 0.92) {
        bossWarnings.push(tag + ' boss OD (' + bossOd + ' mm) is large relative to pipe OD (' + pipe.od + ' mm) — consider a branch tee.');
      }

      for (const msg of bossWarnings) {
        warnings.push({ level: 'warn', text: msg });
      }

      return {
        id: b.id || ('b' + (idx + 1)),
        tag,
        index: idx,
        preset: b.preset || preset.id,
        kind: isBranch ? 'branch' : 'boss',
        style,
        branch,
        radialExtent: isBranch ? branch.projectionMm : pipe.od / 2 + bossHeight,
        axialHalf: isBranch ? branch.flange.od / 2 : bossOd / 2,
        sizeLabel,
        thread,
        xMm,
        xInput,
        xFromFront,
        xFromBack,
        angleDeg,
        cwDeg,
        angleLabel: fmtDeg(angleDeg) + '° ' + angleDir,
        bossOd,
        bossHeight,
        bossBore,
        weldLeg,
        hasClash: bossWarnings.length > 0,
      };
    });

    // Boss-to-boss clash check
    for (let i = 0; i < bosses.length; i++) {
      for (let j = i + 1; j < bosses.length; j++) {
        const a = bosses[i];
        const b = bosses[j];
        const dx = Math.abs(a.xMm - b.xMm);
        let dAng = Math.abs(a.cwDeg - b.cwDeg);
        if (dAng > 180) dAng = 360 - dAng;
        const minAxial = a.axialHalf + b.axialHalf + 12;
        if (dx < minAxial && dAng < 55) {
          a.hasClash = true;
          b.hasClash = true;
          warnings.push({
            level: 'warn',
            text: a.tag + ' and ' + b.tag + ' may clash (axial spacing ' + dx + ' mm, angular separation ' + round(dAng, 0) + '°).',
          });
        }
      }
    }

    // Approximate steel mass (7.85 g/cm3) for workshop handling reference
    const steelDensity = 7.85e-6; // kg / mm^3
    const pipeVol = Math.PI * ((pipe.od / 2) ** 2 - (pipe.id / 2) ** 2) * pipeCutLength;
    let flangeVol = 0;
    [endA, endB].forEach((end) => {
      if (!end.enabled || !end.spec) return;
      const f = end.spec;
      const discVol = Math.PI * ((f.od / 2) ** 2 - (pipe.id / 2) ** 2) * f.thickness
        - f.n * Math.PI * ((f.hole / 2) ** 2) * f.thickness;
      const hubVol = end.connType === 'WN'
        ? Math.PI * (((pipe.od * 1.15) / 2) ** 2 - (pipe.id / 2) ** 2) * Math.max(0, f.wnTotalLength - f.thickness)
        : 0;
      flangeVol += Math.max(0, discVol + hubVol);
    });
    let bossVol = 0;
    for (const b of bosses) {
      if (b.kind === 'branch' && b.branch) {
        const br = b.branch;
        if (br.pipe) {
          bossVol += Math.PI * ((br.pipe.od / 2) ** 2 - (br.pipe.id / 2) ** 2) * Math.max(0, br.cutLength);
        }
        const f = br.flange;
        const disc = Math.PI * ((f.od / 2) ** 2 - (br.pipe ? br.pipe.id / 2 : 0) ** 2) * f.thickness
          - f.n * Math.PI * ((f.hole / 2) ** 2) * f.thickness;
        const hub = br.connType === 'WN'
          ? Math.PI * ((((br.pipe ? br.pipe.od : 60) * 1.15) / 2) ** 2 - ((br.pipe ? br.pipe.id : 50) / 2) ** 2) * Math.max(0, f.wnTotalLength - f.thickness)
          : 0;
        bossVol += Math.max(0, disc + hub);
      } else {
        bossVol += Math.PI * ((b.bossOd / 2) ** 2 - (b.bossBore / 2) ** 2) * b.bossHeight;
      }
    }
    const approxMassKg = round((pipeVol + flangeVol + bossVol) * steelDensity, 1);

    return {
      spoolRef: (state.spoolRef || 'SP-001').trim(),
      material: (state.material || 'Carbon Steel').trim(),
      notes: (state.notes || '').trim(),
      siteName: String(state.siteName || '').trim(),
      plantArea: String(state.plantArea || '').trim(),
      fabricatorNotes: String(state.fabricatorNotes || '').trim(),
      bossDatum,
      endAFlanged,
      endAThickness,
      datumOffset,
      angleDir,
      series: seriesMeta,
      pipe,
      lengthMm,
      pipeStartX,
      pipeEndX,
      pipeCutLength,
      endA,
      endB,
      bosses,
      warnings,
      approxMassKg,
    };
  }

  const api = {
    BOSS_PRESETS,
    round,
    toCwDeg,
    getPipeSeries,
    BOSS_STYLES,
    bossStyleThread,
    branchDnOptions,
    defaultBranchDn,
    getPipeSizes,
    getFlangeTables,
    getFlangeSizes,
    getFlangeSpec,
    defaultState,
    computeSpool,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SPOOL_LOGIC = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
