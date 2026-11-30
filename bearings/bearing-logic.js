/* bearing-logic.js
 * Look-ups, designation parsing, measurement matching, grease and fits.
 * Global: BearingLogic
 */
const BearingLogic = (() => {
  const D = (typeof BEARING_DATA !== "undefined") ? BEARING_DATA : require("./bearing-data.js").BEARING_DATA;
  if (!D.brands) {
    try { require("./bearing-guide.js"); } catch (e) { /* guide optional only if data already has brands */ }
  }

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
    const brandFilter = meas.brand || "";
    for (const rec of D.bearings) {
      if (typeFilter && rec.type !== typeFilter) continue;
      if (brandFilter && brandFilter !== "all" && !brandMakes(rec, brandFilter)) continue;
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
    if (f.brand && f.brand !== "all") list = list.filter((r) => brandMakes(r, f.brand));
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

  function seriesList(type, brand) {
    const set = new Map();
    for (const r of D.bearings) {
      if (type && r.type !== type) continue;
      if (brand && brand !== "all" && !brandMakes(r, brand)) continue;
      if (r.series == null) continue;
      const k = String(r.series);
      if (!set.has(k)) set.set(k, 0);
      set.set(k, set.get(k) + 1);
    }
    return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
      .map(([id, n]) => ({ id, n }));
  }

  function boreList(type, brand) {
    const set = new Set();
    for (const r of D.bearings) {
      if (type && r.type !== type) continue;
      if (brand && brand !== "all" && !brandMakes(r, brand)) continue;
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


  function brandList() {
    return D.brands || [];
  }

  function brandById(id) {
    return (D.brands || []).find((b) => b.id === id) || null;
  }

  function brandMakes(rec, brandId) {
    if (!rec) return false;
    if (!brandId || brandId === "all") return true;
    const b = brandById(brandId);
    if (!b || b.id === "all") return true;
    if (b.types && !b.types.includes(rec.type)) return false;
    if (b.series) {
      const allowed = b.series[rec.type];
      if (!allowed) return false;
      if (!allowed.map(String).includes(String(rec.series))) return false;
    }
    return true;
  }

  /** Bare ISO / catalogue size, with maker execution suffixes stripped. */
  function isoBase(rec) {
    if (!rec) return "";
    if (rec.type === "housing" || rec.type === "inch") return rec.desig;
    if (rec.type === "insert") {
      if (/^UC/i.test(rec.desig)) return rec.desig;
      if (rec.also && rec.also.find((a) => /^UC/i.test(a))) return rec.also.find((a) => /^UC/i.test(a));
      return rec.skfDesig || rec.desig;
    }
    let s = String(rec.desig || "").trim();
    s = s.replace(/[-\s]+(2RSH|2RS1|2RSL|2RSR|2RS2|2RS|2ZNR|2Z|2RZ|RSH|RS1|ZNR)?$/i, "");
    const cut = [
      "BECBP", "BECBM", "BECBY", "BEP", "BEY", "BE",
      "ATN9", "ETN9", "EKTN9", "ECP", "ECM", "ECJ",
      "PHAS", "TN9", "TNH", "TVP", "TVP2",
      "E1", "XL", "/VT143", "VT143"
    ];
    let prev;
    do {
      prev = s;
      for (const w of cut) {
        const re = new RegExp("[\\s-]+" + w.replace("/", "\\/") + "$", "i");
        s = s.replace(re, "");
      }
      s = s.replace(/[\s-]+(E|B|A|MA|MB|ML|MP|J2\/Q|J2|Q)$/i, "");
    } while (s !== prev);
    return s.replace(/\s+/g, " ").trim();
  }

  function BEARING_GUIDE_TOKENS() {
    if (typeof BEARING_GUIDE !== "undefined" && BEARING_GUIDE.STYLE_TOKENS) return BEARING_GUIDE.STYLE_TOKENS;
    return [
      { re: /^(2RSH|2RS1|2RSL|2RSR|2RS2|2RS|DDU|LLU|2NSE|2NSL|2NSE9)/, style: "seals2" },
      { re: /^(RSH|RS1|RSL|RSR|RS|DU|LU|NSE|NSL)/, style: "seals1" },
      { re: /^(2ZNR|2Z|ZZ|2ZR|ZZE)/, style: "shields2" },
      { re: /^(ZNR|ZR|ZE|Z)/, style: "shields1" },
      { re: /^(2RZ|2RU|2RSD|2BRS|LLB|VV|2NKE|2NK)/, style: "low2" },
      { re: /^(C2)/, style: "C2" },
      { re: /^(C3)/, style: "C3" },
      { re: /^(C4)/, style: "C4" },
      { re: /^(CN|C0)/, style: "CN" },
      { re: /^(NR)/, style: "NR" }
    ];
  }

  function stylesFromText(text, rec) {
    const found = [];
    let r = compact(text);
    if (rec) {
      const bases = [isoBase(rec), rec.desig, rec.skfDesig, ...(rec.also || [])]
        .filter(Boolean).map(compact).sort((a, b) => b.length - a.length);
      for (const b of bases) {
        if (b && r.startsWith(b) && r.length > b.length) { r = r.slice(b.length); break; }
      }
    }
    const tokens = BEARING_GUIDE_TOKENS()
      .map((tok) => ({ style: tok.style, re: new RegExp(tok.re.source.replace(/^\^/, "") + "$", "i") }))
      .sort((a, b) => (b.re.source.length - a.re.source.length));
    let g = 0;
    while (r && g++ < 10) {
      let hit = false;
      for (const tok of tokens) {
        const m = r.match(tok.re);
        if (!m) continue;
        if (!found.includes(tok.style)) found.unshift(tok.style);
        r = r.slice(0, r.length - m[0].length);
        hit = true;
        break;
      }
      if (!hit) break;
    }
    return found;
  }

  function stylesOf(rec, variant, extraText) {
    const bits = [];
    if (variant && variant.desig) bits.push(variant.desig);
    else if (rec && rec.desig) bits.push(rec.desig);
    if (extraText) bits.push(extraText);
    return stylesFromText(bits.join(" "), rec);
  }

  function joinCode(brand, base, styleIds) {
    const prefer = brand.preferSuffix || {};
    const caps = [];
    const clearance = [];
    const other = [];
    for (const id of styleIds || []) {
      const token = prefer[id];
      if (!token) continue;
      if (id === "C2" || id === "C3" || id === "C4" || id === "CN") clearance.push(token);
      else if (id === "NR" || id === "N") other.push(token);
      else caps.push(token);
    }
    const b = String(base || "").trim();
    if (!b) return "";
    const join = brand.join || "skf";
    const cap = caps[0] || "";
    const clr = clearance[0] || "";
    const rest = other[0] || "";
    if (join === "plain") return [b, cap, rest, clr].filter(Boolean).join(" ");
    if (join === "nsk" || join === "ntn") {
      const body = b.replace(/\s+/g, "") + (cap || "") + (rest || "");
      return clr ? body + " " + clr : body;
    }
    if (join === "fag") {
      const parts = [b.replace(/\s+/g, "")];
      if (cap) parts.push(cap);
      if (rest) parts.push(rest);
      if (clr) parts.push(clr);
      return parts.join("-");
    }
    if (join === "nachi") {
      const compactBase = b.replace(/\s+/g, "");
      if (cap && cap.charAt(0) === "2") return clr ? compactBase + "-" + cap + " " + clr : compactBase + "-" + cap;
      return [compactBase + (cap || "") + (rest || ""), clr].filter(Boolean).join(" ");
    }
    if (join === "timken") {
      const compactBase = b.replace(/\s+/g, "");
      const mid = cap ? ((cap.charAt(0) === "2") ? compactBase + "-" + cap : compactBase + " " + cap) : compactBase;
      return [mid, rest, clr].filter(Boolean).join(" ");
    }
    let out = b;
    if (cap) out += (cap.charAt(0) === "2" || /^2/.test(cap) ? "-" : " ") + cap;
    if (rest) out += " " + rest;
    if (clr) out += " " + clr;
    return out.replace(/\s+/g, " ").trim();
  }

  function insertCode(rec, brand) {
    const uc = /^UC/i.test(rec.desig) ? rec.desig : (rec.also || []).find((a) => /^UC/i.test(a));
    if (brand.id === "skf") return rec.skfDesig || rec.desig;
    if ((brand.id === "nsk" || brand.id === "ntn") && uc) return uc;
    return rec.skfDesig || rec.desig;
  }

  function brandCode(rec, brandId, variant, extraText) {
    const brand = typeof brandId === "string" ? brandById(brandId) : brandId;
    if (!rec || !brand || brand.id === "all") return null;
    if (!brandMakes(rec, brand.id)) {
      return { ok: false, code: "", note: notMadeNote(rec, brand) };
    }
    const styles = stylesOf(rec, variant, extraText);
    if (rec.type === "insert") {
      return { ok: true, code: insertCode(rec, brand), styles, note: rec.note || brand.insertNote || "" };
    }
    if (rec.type === "housing") {
      return { ok: true, code: rec.desig, styles, note: "" };
    }
    if (rec.type === "inch") {
      const also = (rec.also || []).join(", ");
      return { ok: true, code: rec.desig + (also ? "  /  " + also : ""), styles, note: rec.note || brand.inchNote || "" };
    }
    if (brand.id === "skf" && variant && variant.desig) {
      return { ok: true, code: variant.desig, styles, note: "" };
    }
    if (brand.id === "skf" && !variant && !extraText) {
      return { ok: true, code: rec.desig, styles, note: "" };
    }
    const base = isoBase(rec);
    const code = joinCode(brand, base, styles);
    let note = "";
    if (rec.desig && isoBase(rec) && rec.desig.replace(/\s+/g, " ") !== isoBase(rec) && brand.id !== "skf") {
      note = "The ISO size is " + isoBase(rec) + ". Maker-specific execution suffixes (E, E1, BEP, TVP, TN9, …) differ — check the current " + brand.name + " catalogue.";
    }
    if (brand.id === "timken" && rec.type === "trb") {
      note = (note ? note + " " : "") + "Metric ISO 355 numbers (30205, …) are used by Timken. Many other Timken tapered rollers keep inch cone/cup numbers, which are a different part.";
    }
    return { ok: true, code, styles, note };
  }

  function notMadeNote(rec, brand) {
    if (rec.type === "housing" && brand.housingNote) return brand.housingNote;
    if (rec.type === "inch" && brand.inchNote) return brand.inchNote;
    if (rec.type === "insert" && brand.insertNote) return brand.insertNote;
    return brand.name + " is not listed in this app as making this series (" + (rec.series || rec.type) + "). The ISO envelope may still exist from another maker.";
  }

  function brandEquivalents(rec, variant, extraText) {
    const out = [];
    for (const b of brandList()) {
      if (b.id === "all") continue;
      const eq = brandCode(rec, b.id, variant, extraText);
      if (!eq || !eq.ok) continue;
      out.push({ brand: b, ...eq });
    }
    return out;
  }

  function ratingsLabel(rec, brandId) {
    const brand = brandById(brandId);
    if (rec && rec.C != null && rec.ratingsMaker === "SKF") {
      if (!brand || brand.id === "all" || brand.id === "skf") {
        return { show: true, maker: "SKF", value: rec.C, label: "SKF" };
      }
      return { show: false, maker: rec.ratingsMaker, value: null, label: "— see maker" };
    }
    if (rec && rec.C != null && rec.ratingsMaker && brand && rec.ratingsMaker.toLowerCase().includes((brand.short || "").toLowerCase())) {
      return { show: true, maker: rec.ratingsMaker, value: rec.C, label: rec.ratingsMaker };
    }
    if (rec && rec.C != null && (!brand || brand.id === "all")) {
      return { show: true, maker: rec.ratingsMaker || "SKF", value: rec.C, label: rec.ratingsMaker || "SKF" };
    }
    return { show: false, maker: rec && rec.ratingsMaker, value: null, label: rec && rec.C != null ? "— see maker" : "—" };
  }


  /** Example designations for the usual cap / clearance styles, per brand, for this size. */
  function brandStyleMatrix(rec) {
    if (!rec) return null;
    if (!["dgb", "acbb", "sabb", "inch"].includes(rec.type)) return null;
    const styles = [
      { id: "open", label: "Open", extra: "" },
      { id: "seals2", label: "Contact seals, both sides", extra: "2RS" },
      { id: "shields2", label: "Shields, both sides", extra: "2Z" },
      { id: "seals2c3", label: "Contact seals both sides + C3", extra: "2RS C3" }
    ];
    const makers = brandList().filter((b) => b.id !== "all" && b.group !== "inch" && brandMakes(rec, b.id));
    if (!makers.length) return null;
    const rows = styles.map((s) => {
      const cells = {};
      for (const b of makers) {
        const eq = brandCode(rec, b.id, null, s.extra);
        cells[b.id] = eq && eq.ok ? eq.code : "—";
      }
      return { label: s.label, cells };
    });
    return { makers, rows };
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
    brandById,
    brandList,
    brandMakes,
    isoBase,
    stylesFromText,
    brandCode,
    brandEquivalents,
    ratingsLabel,
    brandStyleMatrix,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { BearingLogic };
}
