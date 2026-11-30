/* bearing-guide.js
 * Brand coverage, suffix equivalents and the fitting & removal guide.
 * Not generated. Attaches to BEARING_DATA (brands, fitting, extra sources).
 */
const BEARING_GUIDE = (() => {
  const sources = {
    skf17000_mount: {
      title: "SKF Rolling bearings, General Catalogue PUB BU/P1 17000/1 EN, October 2018, section B.8 (Mounting and dismounting, printed pp. 201–211)",
      url: "https://www.skf.com/go/17000",
      note: "Cold and hot mounting, tapered-bore drive-up, hydraulic methods, dismounting, and the open-flame warning."
    },
    schaeffler_mh1: {
      title: "Schaeffler Mounting Handbook MH 1, Thermal and mechanical mounting of rolling bearings",
      url: "https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/catalogue_1/downloads_6/mh1_de_en.pdf",
      note: "Heating-temperature chart, +120 °C usual maximum, +80 °C for sealed, greased or polyamide-cage bearings, and the rule that force must be applied only to the ring with the tight fit."
    },
    schaeffler_tpi200: {
      title: "Schaeffler TPI 200, Induction heating devices HEATER",
      url: "https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/tpi/downloads_8/tpi_200_de_en.pdf",
      note: "States that a temperature differential of +80 °C to +120 °C is normally enough for a tight fit, and that the bearing must not be heated above +120 °C."
    },
    fag_wl43163: {
      title: "Schaeffler / FAG, Deep groove ball bearings (publication WL 43 163), suffix table",
      url: "https://www.schaeffler.com/remotemedien/media/_shared_media/08_media_library/01_publications/schaeffler_2/publication/downloads_18/wl_43163_de_en.pdf",
      note: "FAG 2RSR = seals both sides; 2ZR = shields both sides; C3 = clearance greater than Normal."
    },
    nsk_ref_guide: {
      title: "NSK Bearing and Linear Reference Guide (Americas), nomenclature and interchange",
      url: "https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Bearing-and-Linear-Reference-Guide.pdf",
      note: "NSK DDU / ZZ / VV suffixes and a published interchange with SKF, FAG, NTN and Timken (Fafnir) codes."
    },
    ntn_nomenclature: {
      title: "NTN Numbering System Quick Reference Guide, CAT. A-22NTNQREF",
      url: "https://ntnamericas.com/wp-content/uploads/2025/12/UPDATED-NTN-Catalog-Gen-NomenclatureQRG-A-22NTNQREF.pdf",
      note: "NTN LLU / ZZ / LLB suffix system and a published interchange table."
    },
    timken_dgb: {
      title: "Timken Deep Groove Ball Bearings catalogue (order no. 10857 / 10858)",
      url: "https://www.timken.com/resources/10857_deep-groove-ball-brgs-catalog/",
      note: "Timken metric suffixes 2RS, ZZ and 2RZ, and the listed ISO series (60, 62, 63, 64, 160, 618, 619, 62200, 62300, 63000)."
    },
    nachi_dgbb: {
      title: "NACHI Deep-groove Ball Bearings (product details / designation table)",
      url: "https://www.nachi-bearings.de/media/dgbb_details_web.pdf",
      note: "NACHI 2NSE (contact seals), ZZE / ZZ (shields) and 2NKE (non-contact seals). Series follow the JIS / ISO dimension plan."
    },
    nsk_rhp_inch: {
      title: "NSK / RHP inch-series (RLS / RMS, also LJ / MJ) table",
      url: "https://www.nsk.com/",
      note: "Inch RLS/RMS designations used in this app come from the NSK-RHP and Panta sheets already cited on those records."
    },
    panta_inch: {
      title: "Panta inch RLS / RMS dimension sheet",
      url: "https://www.panta.de/",
      note: "Independent UK/EU stock sheet for RLS/RMS dimensions (already cited on the inch records)."
    },
    jis1559: {
      title: "JIS B 1559 / ISO 3228 — plummer block and flanged housings (UCP, UCF, UCFL)",
      url: "https://www.jisc.go.jp/",
      note: "UCP / UCF / UCFL mounting dimensions are a JIS / ISO housing plan, widely stocked as NSK, NTN and Asahi units. SKF and Schaeffler use their own housed-unit codes (SY/FY, etc.), whose dimensions may differ."
    }
  };

  /* Canonical cap / style keys used to translate suffixes. */
  const STYLES = [
    { id: "open", label: "Open (no cap)" },
    { id: "seals2", label: "Contact seals, both sides" },
    { id: "seals1", label: "Contact seal, one side" },
    { id: "shields2", label: "Shields, both sides" },
    { id: "shields1", label: "Shield, one side" },
    { id: "low2", label: "Low-friction / non-contact seals, both sides" },
    { id: "C2", label: "C2 clearance (less than Normal)" },
    { id: "CN", label: "Normal clearance (often unmarked)" },
    { id: "C3", label: "C3 clearance" },
    { id: "C4", label: "C4 clearance" },
    { id: "NR", label: "Snap ring (groove + ring)" },
    { id: "N", label: "Snap-ring groove only" }
  ];

  /* Tokens that map a typed or SKF suffix onto a style id. Longer first when matching. */
  const STYLE_TOKENS = [
    { re: /^(2RSH|2RS1|2RSL|2RSR|2RS2|2RS|DDU|LLU|2NSE|2NSL|2NSE9)/, style: "seals2" },
    { re: /^(RSH|RS1|RSL|RSR|RS|DU|LU|NSE|NSL)/, style: "seals1" },
    { re: /^(2ZNR|2Z|ZZ|2ZR|ZZE)/, style: "shields2" },
    { re: /^(ZNR|ZR|ZE|Z)/, style: "shields1" },
    { re: /^(2RZ|2RU|2RSD|2BRS|LLB|VV|2NKE|2NK)/, style: "low2" },
    { re: /^(C2)/, style: "C2" },
    { re: /^(C3)/, style: "C3" },
    { re: /^(C4)/, style: "C4" },
    { re: /^(CN|C0)/, style: "CN" },
    { re: /^(NR)/, style: "NR" },
    { re: /^(N1|N)$/, style: "N" }
  ];

  const ISO_DGB = ["60", "62", "63", "64", "160", "618", "619"];
  const ISO_DGB_WIDE = ["622", "623", "6300w", "dgb"]; // 62200 / 62300 / 63000 / 16100 — confirm per brand
  const ISO_ACBB = ["70", "72", "73", "32", "33"];
  const ISO_SABB = ["12", "13", "22", "23"];
  const ISO_SRB = ["213", "222", "223", "230", "231", "232", "239", "240", "241"];
  const ISO_CRB = ["NJ", "NU", "NU10", "NU2", "NU22", "NU23", "NU3"];
  const ISO_TRB = ["302", "303", "313", "320", "322", "323", "329", "330", "331", "332"];

  const brands = [
    {
      id: "all",
      name: "All makers",
      short: "All",
      group: "all"
    },
    {
      id: "skf",
      name: "SKF",
      short: "SKF",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb", "insert"],
      series: {
        dgb: ISO_DGB.concat(ISO_DGB_WIDE),
        acbb: ISO_ACBB.concat(["QJ"]),
        sabb: ISO_SABB,
        srb: ISO_SRB.concat(["BS2"]),
        crb: ISO_CRB,
        trb: ISO_TRB.concat(["trb"]),
        insert: ["UC", "Y"]
      },
      housings: false,
      housingNote: "SKF housed units use SY (pillow block), FY and FYT (flange) designations, not the JIS UCP / UCF / UCFL numbers. Mounting dimensions may differ — do not treat a UCP as an SY of the same shaft size without checking the sheet.",
      inch: false,
      suffixes: {
        open: "(none)",
        seals2: "2RSH / 2RS1",
        seals1: "RSH / RS1",
        shields2: "2Z",
        shields1: "Z",
        low2: "2RZ / 2RSL",
        C2: "C2", CN: "(none) / CN", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "2RSH", seals1: "RSH", shields2: "2Z", shields1: "Z", low2: "2RZ", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "skf",
      sources: ["skf17000"]
    },
    {
      id: "schaeffler",
      name: "Schaeffler (FAG / INA)",
      short: "FAG",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb"],
      series: {
        dgb: ISO_DGB,
        acbb: ISO_ACBB.concat(["QJ"]),
        sabb: ISO_SABB,
        srb: ISO_SRB,
        crb: ISO_CRB,
        trb: ISO_TRB
      },
      housings: false,
      housingNote: "Schaeffler housed units use FAG / INA codes (for example SNS, SNV plummer blocks and flanged units), not the JIS UCP / UCF / UCFL plan. Dimensions may differ.",
      inch: false,
      insertNote: "Schaeffler insert / housed-unit designations are not the JIS UC number. A UC205 listed here is the JIS insert of that size, not a confirmed FAG part code.",
      suffixes: {
        open: "(none)",
        seals2: "2RSR",
        seals1: "RSR",
        shields2: "2ZR",
        shields1: "ZR",
        low2: "2RSD / 2BRS",
        C2: "C2", CN: "(none)", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "2RSR", seals1: "RSR", shields2: "2ZR", shields1: "ZR", low2: "2RSD", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "fag",
      sources: ["fag_wl43163", "nsk_ref_guide"]
    },
    {
      id: "nsk",
      name: "NSK",
      short: "NSK",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb", "insert", "housing", "inch"],
      series: {
        dgb: ISO_DGB,
        acbb: ISO_ACBB,
        sabb: ISO_SABB,
        srb: ISO_SRB,
        crb: ISO_CRB,
        trb: ISO_TRB,
        insert: ["UC"],
        housing: ["UCP", "UCF", "UCFL"],
        inch: ["RLS", "RMS"]
      },
      housings: true,
      inch: true,
      inchNote: "Inch RLS / RMS (also LJ / MJ) are NSK-RHP designations.",
      suffixes: {
        open: "(none)",
        seals2: "DDU",
        seals1: "DU",
        shields2: "ZZ",
        shields1: "Z",
        low2: "VV",
        C2: "C2", CN: "(none)", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "DDU", seals1: "DU", shields2: "ZZ", shields1: "Z", low2: "VV", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "nsk",
      sources: ["nsk_ref_guide", "nsk_rhp_inch", "jis1559"]
    },
    {
      id: "ntn",
      name: "NTN",
      short: "NTN",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb", "insert", "housing"],
      series: {
        dgb: ISO_DGB,
        acbb: ISO_ACBB,
        sabb: ISO_SABB,
        srb: ISO_SRB,
        crb: ISO_CRB,
        trb: ISO_TRB,
        insert: ["UC"],
        housing: ["UCP", "UCF", "UCFL"]
      },
      housings: true,
      inch: false,
      suffixes: {
        open: "(none)",
        seals2: "LLU",
        seals1: "LU",
        shields2: "ZZ",
        shields1: "Z",
        low2: "LLB",
        C2: "C2", CN: "(none)", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "LLU", seals1: "LU", shields2: "ZZ", shields1: "Z", low2: "LLB", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "ntn",
      sources: ["ntn_nomenclature", "jis1559"]
    },
    {
      id: "timken",
      name: "Timken",
      short: "Timken",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb"],
      series: {
        dgb: ISO_DGB.concat(["622", "623", "6300w", "dgb"]),
        acbb: ISO_ACBB,
        sabb: ISO_SABB,
        srb: ISO_SRB,
        crb: ISO_CRB,
        trb: ISO_TRB
      },
      housings: false,
      housingNote: "Timken housed units use their own series (Type E, S2000 and others), not the JIS UCP / UCF numbers.",
      inch: false,
      inchNote: "Many Timken tapered rollers are inch cone/cup numbers, which are not in this ISO 355 list. Metric 302 / 303 / 320… sizes are listed under their ISO designation.",
      suffixes: {
        open: "(none)",
        seals2: "2RS",
        seals1: "RS",
        shields2: "ZZ",
        shields1: "Z",
        low2: "2RZ",
        C2: "C2", CN: "C0 / (none)", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "2RS", seals1: "RS", shields2: "ZZ", shields1: "Z", low2: "2RZ", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "timken",
      sources: ["timken_dgb"],
      note: "Older Fafnir (FAF) codes used PP for two contact seals and DD for two shields. Current Timken metric deep-groove catalogues use 2RS and ZZ."
    },
    {
      id: "nachi",
      name: "Nachi",
      short: "Nachi",
      group: "metric",
      types: ["dgb", "acbb", "sabb", "srb", "crb", "trb"],
      series: {
        dgb: ISO_DGB,
        acbb: ISO_ACBB,
        sabb: ISO_SABB,
        srb: ISO_SRB,
        crb: ISO_CRB,
        trb: ISO_TRB
      },
      housings: false,
      inch: false,
      suffixes: {
        open: "(none)",
        seals2: "2NSE",
        seals1: "NSE",
        shields2: "ZZE / ZZ",
        shields1: "ZE / Z",
        low2: "2NKE",
        C2: "C2", CN: "(none)", C3: "C3", C4: "C4",
        NR: "NR", N: "N"
      },
      preferSuffix: { seals2: "2NSE", seals1: "NSE", shields2: "ZZE", shields1: "ZE", low2: "2NKE", C3: "C3", C4: "C4", C2: "C2", NR: "NR", N: "N" },
      join: "nachi",
      sources: ["nachi_dgbb"]
    },
    {
      id: "rhp",
      name: "NSK-RHP (inch)",
      short: "RHP",
      group: "inch",
      types: ["inch"],
      series: { inch: ["RLS", "RMS"] },
      housings: false,
      inch: true,
      suffixes: { open: "(none)", seals2: "— see maker", shields2: "— see maker", C3: "C3" },
      preferSuffix: { C3: "C3" },
      join: "plain",
      sources: ["nsk_rhp_inch"]
    },
    {
      id: "panta",
      name: "Panta (inch)",
      short: "Panta",
      group: "inch",
      types: ["inch"],
      series: { inch: ["RLS", "RMS"] },
      housings: false,
      inch: true,
      suffixes: { open: "(none)", seals2: "— see maker", shields2: "— see maker", C3: "C3" },
      preferSuffix: {},
      join: "plain",
      sources: ["panta_inch"]
    }
  ];

  const suffixTable = {
    title: "Same physical seal or clearance, different maker codes",
    note: "These are suffix equivalents only, taken from each maker's own designation table. The ISO envelope (d × D × B) of a standard metric series is interchangeable; load ratings, internal design, cage, grease and exact seal lip form still differ. Load ratings in this app are SKF figures and are labelled as SKF. Other-brand ratings are shown only where they were read from that maker's catalogue; otherwise the card says “— see maker”.",
    rows: STYLES.filter((s) => ["open", "seals2", "seals1", "shields2", "shields1", "low2", "C3"].includes(s.id)).map((s) => {
      const row = { style: s.label, styleId: s.id };
      for (const b of brands) {
        if (b.id === "all" || b.group === "inch") continue;
        row[b.short] = (b.suffixes && b.suffixes[s.id]) || "—";
      }
      return row;
    }),
    columns: ["Style", "SKF", "FAG", "NSK", "NTN", "Timken", "Nachi"],
    sources: ["skf17000", "fag_wl43163", "nsk_ref_guide", "ntn_nomenclature", "timken_dgb", "nachi_dgbb"]
  };

  const fitting = {
    title: "Fitting and removal",
    intro: "A brief workshop method for mounting and dismounting rolling bearings, taken from the SKF 17000 mounting chapter and the Schaeffler Mounting Handbook. It is guidance only — always follow the current maker's instructions for the bearing and the arrangement in front of you.",
    disclaimer: "Temperatures and methods below are the figures printed in those two sources. They are not a substitute for the full mounting procedure, the residual-clearance or drive-up tables, or a risk assessment. If a value could not be read from those sources it is omitted or flagged ⚠.",
    sections: [
      {
        id: "prep",
        title: "Before you start",
        paras: [
          "Leave the bearing in its original package until immediately before mounting, so it stays clean. Do not wash a sealed or shielded bearing before fitting — it is already greased and the cap is not meant to be cleaned out.",
          "Check that the shaft and housing seats are clean, undamaged and to the specified size and form (see the fits section). A thin film of light oil on an interference seat is the usual SKF recommendation; a loose seat can take an anti-fretting compound.",
          "Have the right tools ready: a bearing fitting-tool kit or a press with the correct sleeves, an induction heater with a thermometer for hot mounting, and, for tapered seats, a hydraulic nut and/or oil-injection kit plus a means of measuring drive-up or residual clearance."
        ],
        sources: ["skf17000_mount"]
      },
      {
        id: "cold",
        title: "Cold mounting (cylindrical bore)",
        paras: [
          "If the fit is not too tight, a small bearing can be driven into position with light hammer blows on a bearing fitting tool (a sleeve and a dolly that bears evenly on the ring). The tool applies the force centrally. Do not strike the rings, cage, seals or rolling elements with any hard object, and never send the mounting force through the rolling elements.",
          "The rule for a non-separable bearing is: press only on the ring that has the interference fit. If the inner ring is tight on the shaft, push on the inner ring. If the outer ring is tight in the housing, push on the outer ring. If both rings have to be pressed home at once, the tool must bear on both rings in the same plane.",
          "Separable bearings (cylindrical and tapered roller, some angular-contact) let you mount each ring on its own seat first, which is easier when both rings have an interference fit. When you then bring the parts together, align them carefully so the rolling elements do not score the raceway.",
          "SKF groups sizes, as a rule of thumb, as small (d ≤ 80 mm), medium (80 mm < d < 200 mm) and large (d ≥ 200 mm). Cold driving is for small bearings with a modest interference; larger or tighter fits need a press or heat."
        ],
        sources: ["skf17000_mount", "schaeffler_mh1"]
      },
      {
        id: "hot",
        title: "Hot mounting",
        paras: [
          "Larger bearings, or a tighter shaft fit, usually have to be heated (or the housing warmed) because the force needed to press them on cold becomes too high. Heat the bearing evenly. SKF and Schaeffler both recommend an electric induction heater; the bearing is demagnetised at the end of the cycle. If a hot plate is used, turn the bearing over several times, and never let the seals sit directly on the plate.",
          "SKF 17000: open bearings must not be heated to more than 120 °C (250 °F). SKF does not recommend heating bearings capped with seals or shields above 80 °C (175 °F). If a higher temperature is unavoidable, do not exceed the limit of the seal or of the grease, whichever is lower.",
          "Schaeffler Mounting Handbook / TPI 200: a temperature differential of +80 °C to +120 °C is normally enough to expand the inner ring for a tight shaft fit. The heating temperature must not normally exceed +120 °C, to avoid changing the structure and hardness of the steel. Bearings with a glass-fibre-reinforced polyamide cage, and bearings that are sealed or already greased, may be heated to a maximum of +80 °C, and must not be heated in an oil bath.",
          "After heating, slide the bearing up to its abutment in one movement, without tilting, and hold it against the shoulder until it has cooled so that it does not shrink back and leave a gap. Wear heat-resistant gloves."
        ],
        flags: [
          "⚠ Some workshop notes quote a 125 °C ceiling. The two sources used here both give 120 °C as the usual maximum for a standard open bearing, and 80 °C for sealed, shielded or pre-greased bearings (and for polyamide cages, Schaeffler). Use 120 °C / 80 °C unless the current datasheet for that exact bearing says otherwise.",
          "⚠ Never use an open flame to heat a bearing for mounting or dismounting. SKF prints this as a fire-hazard warning for hot dismounting; a flame also heats the ring unevenly and will ruin seals and grease."
        ],
        sources: ["skf17000_mount", "schaeffler_mh1", "schaeffler_tpi200"]
      },
      {
        id: "taper",
        title: "Tapered bore, adapter and withdrawal sleeves",
        paras: [
          "A bearing with a tapered bore (suffix K, taper 1:12, or K30, taper 1:30) is always mounted with interference. The interference is set by how far the inner ring is driven up the taper — either a tapered shaft seat, an adapter sleeve (H 3xx, H 23xx) or a withdrawal sleeve (AH).",
          "Two practical checks are used: the reduction in radial internal clearance, and the axial drive-up distance. SKF publishes recommended values in the product section for each series, and also the SKF Drive-up Method (a hydraulic-nut pressure and displacement procedure). Use the table for that bearing; do not guess a drive-up.",
          "Small tapered-bore bearings (SKF: d ≤ 80 mm) can often be driven up with a lock nut and a hook or impact spanner. Larger sizes need a hydraulic nut. Where the shaft or sleeve has the oil ducts, the oil-injection method reduces the force needed for both mounting and removal.",
          "On an adapter sleeve, the sleeve is pushed into the bore as the nut is tightened, expanding the inner ring. On a withdrawal sleeve, the sleeve is drawn between the shaft and the bearing. Always leave a means of backing the nut off, and do not start from a cocked sleeve."
        ],
        sources: ["skf17000_mount"]
      },
      {
        id: "removal",
        title: "Removal",
        paras: [
          "Pull the ring that has the interference fit. A mechanical jaw puller (or a strong-back puller) should bear on that ring, or on a withdrawal slot in the housing, not on the cage or through the rolling elements. Hydraulic pullers and hydraulic nuts do the same job with less shock on larger sizes.",
          "For an inner ring that is tight on a plain shaft, oil injection (if the shaft has the grooves) or a special fixed induction heater / aluminium heating ring can expand the ring so it can be withdrawn. Apply heat to the inner ring only, as evenly as you can.",
          "Adapter-sleeve bearings: slacken the lock nut a few turns, then tap evenly on the inner-ring face (small, plain shafts) or use a fitting tool against the nut, or a hydraulic nut with a stop. Withdrawal sleeves are usually driven or pulled out with a nut or a hydraulic nut.",
          "SKF warning: when a bearing is being forced off a taper or a sleeve, fit a lock nut or an end plate on the shaft end as a stop, so the bearing cannot travel off the shaft and cause injury when it suddenly comes free.",
          "Never use an open flame for hot dismounting (SKF fire-hazard warning)."
        ],
        sources: ["skf17000_mount"]
      },
      {
        id: "align",
        title: "Alignment",
        paras: [
          "Misaligned seats, a shaft that is bent, or housings that are not co-planar put a moment through the bearing and shorten its life. Check shaft and housing alignment, and the squareness of abutments, before you press or heat anything on.",
          "When a non-separable self-aligning bearing is being introduced into a housing, an intermediate mounting ring stops the outer ring tilting. When a separable cylindrical or needle roller bearing is assembled, turn the ring as you slide it on so the rollers do not scrape the raceway.",
          "Pillow blocks and flanged housings must sit on a flat, stiff support. Tighten the pedestal bolts evenly. Do not pull a housing into line with the bolt holes — pack or re-machine the seat instead."
        ],
        sources: ["skf17000_mount", "schaeffler_mh1"]
      },
      {
        id: "mistakes",
        title: "Common mistakes",
        paras: [
          "Pressing or hammering on the wrong ring, so the force goes through the rolling elements and brinells the raceway.",
          "Striking the ring, cage or seals directly with a hammer or drift, instead of a fitting sleeve.",
          "Heating with an open flame, or letting seals sit on a hot plate.",
          "Overheating a sealed, shielded or polyamide-cage bearing (above 80 °C) or any standard open bearing above 120 °C.",
          "Heating a sealed or greased bearing in an oil bath, or washing a capped bearing out before mounting.",
          "Unpacking the bearing early and leaving it open to swarf and moisture.",
          "Not holding a hot-mounted inner ring against its shoulder until it cools, so it shrinks away and leaves a gap.",
          "Guessing the drive-up on a tapered bore instead of measuring residual clearance or using the published drive-up / SKF Drive-up figures.",
          "Dismounting a tapered or sleeve-mounted bearing with no stop on the shaft, so it can fly off when it comes free.",
          "Using a torch or a poor puller setup that pulls on the outer ring to remove a tight inner ring."
        ],
        sources: ["skf17000_mount", "schaeffler_mh1"]
      }
    ]
  };

  return { sources, brands, STYLES, STYLE_TOKENS, suffixTable, fitting };
})();

function applyBearingGuide(D) {
  if (!D) return D;
  D.brands = BEARING_GUIDE.brands;
  D.brandSuffixTable = BEARING_GUIDE.suffixTable;
  D.fitting = BEARING_GUIDE.fitting;
  D.sources = Object.assign({}, D.sources || {}, BEARING_GUIDE.sources);
  return D;
}

if (typeof BEARING_DATA !== "undefined") applyBearingGuide(BEARING_DATA);

if (typeof module !== "undefined" && module.exports) {
  try {
    const dataMod = require("./bearing-data.js");
    applyBearingGuide(dataMod.BEARING_DATA);
  } catch (e) { /* loaded in the browser after bearing-data.js */ }
  module.exports = { BEARING_GUIDE, applyBearingGuide };
}
