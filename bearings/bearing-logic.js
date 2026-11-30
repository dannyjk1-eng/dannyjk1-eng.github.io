/* bearing-logic.js
 * Look-ups, designation parsing, measurement matching, grease and fits.
 * Global: BearingLogic
 */
const BearingLogic = (() => {
  const D = (typeof BEARING_DATA !== "undefined") ? BEARING_DATA : require("./bearing-data.js").BEARING_DATA;

  const TYPES = Object.fromEntries(D.types.map((t) => [t.id, t]));

  function norm(s) {
    return String(s || "").toUpperCase().replace(/[_]/g, " ").replace(/\s+/g, " ").trim();
  }

  /** Compact form for matching: "NU 205 ECP" -> "NU205ECP", "6205-2RSH" -> "62052RSH" */
  function compact(s) {
    return norm(s).replace(/[-\s./]/g, "");
  }

  // Index every designation (main + variants + also-known-as) to its record.
  const INDEX = new Map();
  function addIndex(key, rec, variant) {
    const k = compact(key);
    if (!k) return;
    if (!INDEX.has(k)) INDEX.set(k, []);
    INDEX.get(k).push({ rec, variant: variant || null, label: key });
  }
  for (const rec of D.bearings) {
    addIndex(rec.desig, rec);
    if (rec.skfDesig) addIndex(rec.skfDesig, rec);
    for (const v of rec.variants || []) addIndex(v.desig, rec, v);
    for (const a of rec.also || []) addIndex(a, rec);
    if (rec.insert) addIndex(rec.insert, rec);
  }

  function lookup(q) {
    const k = compact(q);
    if (!k) return [];
    if (INDEX.has(k)) return INDEX.get(k);
    // Prefix: "6205-2RS" should hit 6205-2RSH / 6205-2RS1
    const hits = [];
    for (const [key, list] of INDEX) {
      if (key.startsWith(k) || k.startsWith(key)) hits.push(...list);
    }
    // De-dupe by rec id + variant
    const seen = new Set();
    return hits.filter((h) => {
      const id = h.rec.id + "|" + (h.variant && h.variant.desig || "");
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  const SUFFIX_PATTERNS = [
    // longer first
    { re: /^(2RSH|2RS1|2RSL|2RSR|2RS2|2RS|DDU|LLU|2NSE|2RF|2RZ|2RU|LLB|2ZNR|2Z|ZZ|VV)/, id: null },
    { re: /^(RSH|RS1|RSL|RSR|RS|DU|LU)/, id: null },
    { re: /^(ZNR|ZR|Z$|Z)/, id: null },
    { re: /^(C2|C3|C4|C5|CN|C0)/, id: "C3" },
    { re: /^(K30|K)/, id: "K" },
    { re: /^(TN9|TNH|TN|TVP)/, id: "TN9" },
    { re: /^(BECBP|BECBM|BECBY|BEP|BEY|BE|B)/, id: "B" },
    { re: /^(ACCBM|AC|A5|A)/, id: "A" },
    { re: /^(W33|NR|N1|N)/, id: "NR" },
    { re: /^(P6|P5|P4|P2)/, id: "P6" },
    { re: /^(ETN9|EKTN9|ECP|ECM|ECJ|E)/, id: "E" },
    { re: /^(MA|MB|ML|MP|M)/, id: "M" },
    { re: /^(2F)/, id: "2RF" },
  ];

  function suffixEntry(token) {
    const u = token.toUpperCase();
    // map token to a known suffix id
    for (const s of D.suffixes) {
      const names = [s.id, ...(s.also || [])].map((x) => x.toUpperCase());
      if (names.includes(u)) return s;
    }
    return null;
  }

  function parseDesignation(input) {
    const raw = String(input || "").trim();
    if (!raw) return null;
    const u = norm(raw);
    const hits = lookup(raw);
    // Tokenise suffixes after the size body
    let body = u;
    const suffixes = [];
    // Split off trailing C3 etc. and hyphenated caps
    const bits = u.split(/[\s-]+/);
    // First tokens form the size (6205, NU 205, RLS 8, UCP 205, 22205 E…)
    // Walk remaining tokens as suffixes
    const found = [];
    // Use compact leftover after removing a matched size
    let rest = compact(u);
    if (hits.length) {
      const label = compact(hits[0].rec.desig);
      if (rest.startsWith(label)) rest = rest.slice(label.length);
      else {
        const v = hits[0].variant && compact(hits[0].variant.desig);
        if (v && rest.startsWith(v)) rest = rest.slice(v.length);
      }
    }
    // Peel suffixes from rest
    let guard = 0;
    while (rest && guard++ < 8) {
      let matched = false;
      for (const s of D.suffixes) {
        const names = [s.id, ...(s.also || [])].map((x) => x.toUpperCase().replace(/[-\s]/g, "")).sort((a, b) => b.length - a.length);
        for (const n of names) {
          if (n.length > 1 && rest.startsWith(n)) {
            found.push(s);
            rest = rest.slice(n.length);
            matched = true;
            break;
          }
        }
        if (matched) break;
      }
      if (!matched) break;
    }
    return {
      input: raw,
      hits,
      suffixes: found,
      leftover: rest || "",
    };
  }

  function toMm(value, unit) {
    if (value == null || value === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return unit === "in" ? n * 25.4 : n;
  }

  /**
   * Identify bearings from measured bore (d), OD (D) and width (B).
   * Any of the three may be omitted; at least two should be given for a useful result.
   * tol is in millimetres (already converted).
   */
  function identify(meas) {
    const unit = meas.unit === "in" ? "in" : "mm";
    const d = toMm(meas.d, unit);
    const Dmm = toMm(meas.D, unit);
    const B = toMm(meas.B, unit);
    const tol = meas.tol == null || meas.tol === "" ? 0.5 : Number(meas.tol);
    const typeFilter = meas.type || "";
    const given = [d, Dmm, B].filter((x) => x != null).length;
    if (given === 0) return { given: 0, items: [] };

    const items = [];
    for (const rec of D.bearings) {
      if (typeFilter && rec.type !== typeFilter) continue;
      // Housings: match on d (shaft) and, if given, on B (inner width) or H/J
      const dims = dimensionsOf(rec);
      if (dims.d == null && dims.D == null) continue;
      const parts = [];
      let score = 0;
      let exact = 0;
      let used = 0;
      let err = 0;
      function consider(name, measured, nominal) {
        if (measured == null || nominal == null) return;
        used += 1;
        const delta = Math.abs(measured - nominal);
        let kind = "bad";
        if (delta <= tol) { kind = "exact"; exact += 1; score += 3; }
        else if (delta <= Math.max(tol * 2, 1)) { kind = "close"; score += 1; }
        else { kind = "bad"; score -= 3; }
        err += delta;
        parts.push({ name, measured, nominal, delta, kind });
      }
      consider("bore d", d, dims.d);
      consider("OD D", Dmm, dims.D);
      consider("width B", B, dims.B);
      if (used === 0) continue;
      // Need at least one exact or close match; reject if any 'bad' when 2+ dims given
      const bads = parts.filter((p) => p.kind === "bad").length;
      if (bads && given >= 2) continue;
      if (exact === 0 && parts.every((p) => p.kind !== "close")) continue;
      // Prefer records that matched every given dimension
      items.push({ rec, parts, score, exact, used, err, givenMatched: used - bads });
    }
    items.sort((a, b) =>
      b.exact - a.exact ||
      b.score - a.score ||
      a.err - b.err ||
      typeRank(a.rec.type) - typeRank(b.rec.type) ||
      (a.rec.desig || "").localeCompare(b.rec.desig || "")
    );
    return { given, d, D: Dmm, B, tol, items };
  }

  function typeRank(t) {
    return { dgb: 0, insert: 1, housing: 2, acbb: 3, sabb: 4, crb: 5, trb: 6, srb: 7, inch: 8 }[t] ?? 9;
  }

  function dimensionsOf(rec) {
    return { d: rec.d ?? null, D: rec.D ?? null, B: rec.B ?? rec.T ?? null, T: rec.T ?? null };
  }

  function search(query, filters) {
    const f = filters || {};
    let list = D.bearings;
    if (f.type) list = list.filter((r) => r.type === f.type);
    if (f.series) list = list.filter((r) => String(r.series) === String(f.series));
    if (f.d != null && f.d !== "") {
      const dv = Number(f.d);
      list = list.filter((r) => r.d === dv || Math.abs((r.d || 0) - dv) < 1e-6);
    }
    const q = (query || "").trim();
    if (!q) return list;
    const hits = lookup(q);
    if (hits.length) {
      const ids = new Set(hits.map((h) => h.rec.id));
      const matched = list.filter((r) => ids.has(r.id));
      if (matched.length) return matched;
    }
    const c = compact(q);
    const n = Number(q);
    return list.filter((r) => {
      if (compact(r.desig).includes(c)) return true;
      if ((r.also || []).some((a) => compact(a).includes(c))) return true;
      if ((r.variants || []).some((v) => compact(v.desig).includes(c))) return true;
      if (r.skfDesig && compact(r.skfDesig).includes(c)) return true;
      if (Number.isFinite(n) && (r.d === n || r.D === n || r.B === n)) return true;
      return false;
    });
  }

  function seriesList(type) {
    const set = new Map();
    for (const r of D.bearings) {
      if (type && r.type !== type) continue;
      if (r.series == null) continue;
      const k = String(r.series);
      if (!set.has(k)) set.set(k, 0);
      set.set(k, set.get(k) + 1);
    }
    return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
      .map(([id, n]) => ({ id, n }));
  }

  function boreList(type) {
    const set = new Set();
    for (const r of D.bearings) {
      if (type && r.type !== type) continue;
      if (r.d != null) set.add(r.d);
    }
    return [...set].sort((a, b) => a - b);
  }

  function greaseQty(rec) {
    const Dmm = rec && rec.D;
    const B = rec && (rec.B ?? rec.T);
    if (!Dmm || !B) return null;
    const g = 0.005 * Dmm * B;
    return { grams: Math.round(g * 100) / 100, formula: D.grease.formula, note: D.grease.note, sources: D.grease.sources };
  }

  function iso286Range(mm) {
    return D.iso286.ranges.find((r) => mm > r.over && mm <= r.upTo) || null;
  }

  function fitDeviations(className, diameter) {
    const row = iso286Range(diameter);
    if (!row || row[className] == null) return null;
    const [hi, lo] = row[className];
    return { class: className, diameter, over: row.over, upTo: row.upTo, hi, lo, unit: "µm" };
  }

  function recommendFits(rec) {
    if (!rec || rec.d == null) return null;
    const typ = rec.type;
    const d = rec.d;
    const Dmm = rec.D;
    let shaft, housing;
    if (typ === "housing" || typ === "insert") {
      shaft = { class: "h7 / h8 (set screw or eccentric collar — a sliding fit)", note: "The insert is locked with grub screws or a collar, not by an interference fit. Do not force a k6 seat under a UC insert." };
      housing = typ === "insert"
        ? { class: "spherical seat in the housing", note: "The insert's spherical OD sits in a matching housing seat (UCP / UCF / SY / FY)." }
        : { class: "bolted housing", note: rec.bolt ? `Mounting bolts ${rec.bolt}.` : "" };
    } else if (typ === "crb" || typ === "srb" || typ === "trb") {
      shaft = d <= 60
        ? { class: "k5 or k6", note: "Usual starting point for a roller bearing on a solid shaft." }
        : { class: "m5 / m6 or n6", note: "Firmer seat as the shaft grows. Check residual clearance (often C3)." };
      housing = { class: "H7", note: "Clearance fit; locate the outer ring axially with a shoulder or cover." };
    } else {
      // ball bearings
      if (d <= 18) shaft = { class: "j5 or h5", note: "Light interference or line-to-line on small shafts." };
      else if (d <= 100) shaft = { class: "k5 or k6", note: "The usual workshop choice for motors, pumps and fans." };
      else shaft = { class: "m5 or m6", note: "Heavier interference on larger ball-bearing shafts." };
      housing = { class: "H7", note: "Usual stationary-housing fit. Use J7/K7 if the load direction is not fixed." };
    }
    const shaftDev = shaft.class && fitDeviations(shaft.class.split(/[ /]/)[0], d);
    const housDev = housing.class && Dmm ? fitDeviations(housing.class.split(/[ /]/)[0], Dmm) : null;
    return { shaft, housing, shaftDev, housDev, sources: D.fits.sources };
  }

  function sourcesFor(rec) {
    const keys = rec && rec.sources || [];
    return keys.map((k) => D.sources[k]).filter(Boolean);
  }

  function typeInfo(id) { return TYPES[id]; }

  function formatMm(n) {
    if (n == null || n === "") return "—";
    if (Number.isInteger(n)) return String(n);
    const s = String(n);
    return s;
  }

  function formatInch(mm) {
    if (mm == null) return "";
    const inches = mm / 25.4;
    return `${inches.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")} in`;
  }

  return {
    DATA: D,
    TYPES,
    lookup,
    parseDesignation,
    identify,
    search,
    seriesList,
    boreList,
    greaseQty,
    recommendFits,
    fitDeviations,
    iso286Range,
    sourcesFor,
    typeInfo,
    dimensionsOf,
    compact,
    formatMm,
    formatInch,
    toMm,
    typeRank,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { BearingLogic };
}
