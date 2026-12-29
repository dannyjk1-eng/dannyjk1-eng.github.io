/* =====================================================================
 * lube-data.js  —  THE LUBRICANT AND FITTING DATA  (Lubricants Reference)
 * ---------------------------------------------------------------------
 * Pure data, no logic. Logic lives in lube-logic.js.
 * Everything is inside ONE global object, LUBE_DATA, so this file can
 * sit on the same page as Flange ID or Pipe Reference without clashes.
 *
 *   LUBE_DATA.sources       id -> { title, url, read, note? }
 *   LUBE_DATA.terms         spec-decoder vocabulary (CLP, HLP, NLGI, …)
 *   LUBE_DATA.isoVg         ISO 3448 grades (mid / min / max at 40 °C)
 *   LUBE_DATA.saeGear       SAE J306 grades
 *   LUBE_DATA.agma          historical AGMA 9005-D94 numbers -> ISO VG
 *   LUBE_DATA.nlgi          consistency grades and penetration bands
 *   LUBE_DATA.din51502      letters and temperature / water-resistance codes
 *   LUBE_DATA.thickeners    ids used by the compatibility matrix
 *   LUBE_DATA.compat        SKF thickener compatibility: + / test / -
 *   LUBE_DATA.machines      plant types and the specs / products that suit them
 *   LUBE_DATA.products      UK-available oils and greases, each cited
 *   LUBE_DATA.wras          WRAS section 5160 listings (read 8 Dec 2026)
 *   LUBE_DATA.oilIndex      searchable oil names, including sourced legacy names
 *   LUBE_DATA.oilGaps       known gaps for the Equivalent oil section
 *   LUBE_DATA.fittings      grease nipples: threads, hex, tap / die, coupler
 *   LUBE_DATA.calc          SKF quantity and interval constants
 *
 * DATA RULES
 *   Only sourced values. Typical physical characteristics are taken from
 *   the cited maker data sheet and are labelled "typical", not guarantees.
 *   A product is flagged WRAS only if it appears in LUBE_DATA.wras.
 *   A product is flagged NSF H1 only if the registration was read in the
 *   NSF White Book extract of 28 Nov 2026.
 *   Uncertain or approximate figures carry unverified: true and a reason.
 * ===================================================================== */

const LUBE_DATA = (() => {
  const sources = {
    "iso3448": {
      "title": "ISO 3448 viscosity grades: mid-point equals the VG number in mm²/s at 40 °C, with a ±10% band (VG 2, 3, 5 and 7 use mid-points 2.2, 3.2, 4.6 and 6.8)",
      "url": "https://www.werktuigbouw.nl/engineering-abc/abc/viscosity.htm",
      "read": "30 Nov 2026",
      "note": "Values match ISO 3448. The full ISO text is paywalled and was not read; the mid/min/max table is the widely published ISO 3448 set."
    },
    "agma9005": {
      "title": "AGMA 9005-D94 lubricant numbers mapped to ISO VG; ANSI/AGMA 9005-E02 and 9005-F16 use ISO VG directly and dropped the old AGMA numbers for new specifications",
      "url": "https://www.stle.org/files/TLTArchives/2024/07_July/Lubrication_Fundamentals.aspx",
      "read": "30 Nov 2026"
    },
    "saeJ306": {
      "title": "SAE J306 automotive gear-oil viscosity grades (viscosity at 100 °C and maximum temperature for 150 000 cP)",
      "url": "https://viscol.com.tr/en/technical-support/technical-tables",
      "read": "30 Nov 2026",
      "note": "Secondary published table of SAE J306. The full SAE standard is paywalled and was not read."
    },
    "viscCross": {
      "title": "Comparative ISO / AGMA / SAE viscosity chart — approximate only, because SAE grades are defined at 100 °C (or at a low-temperature cranking point) and ISO/AGMA at 40 °C",
      "url": "https://cougar-lubricantsint.com/comparative-viscosity-classifications/",
      "read": "30 Nov 2026"
    },
    "nlgi": {
      "title": "NLGI consistency grades and worked-penetration bands (DIN ISO 2137 / ASTM D217), as published in the FUCHS DIN 51502 grease classification page",
      "url": "https://www.fuchs.com/es/en/products/product-program/lubricating-greases/din-51502-classification-of-lubricating-greases/",
      "read": "30 Nov 2026"
    },
    "din51502": {
      "title": "DIN 51502 grease short codes (K, G, OG, M; P and F additives; NLGI number; upper-temperature / water-resistance letter; lower-temperature number). DIN 51825 is the requirement standard for K greases. FUCHS classification page.",
      "url": "https://www.fuchs.com/es/en/products/product-program/lubricating-greases/din-51502-classification-of-lubricating-greases/",
      "read": "30 Nov 2026",
      "note": "DIN 51502:1990-08 has been reported as withdrawn and replaced in March 2026 by DIN 51502-1 to -8; the familiar short codes (e.g. KP2K-20) are still the ones printed on packs and data sheets."
    },
    "din51517": {
      "title": "DIN 51517 industrial gear oils: C (Part 1), CL (Part 2), CLP (Part 3, EP). ISO 12925-1 types CKC / CKD are the ISO counterparts commonly cited on European data sheets.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/1a37aeea-2b28-4747-b62b-bb8fe8ade6b3.pdf",
      "read": "30 Nov 2026",
      "note": "The full DIN text is paywalled. The letter meanings are those used on current Shell, Mobil and Castrol CLP data sheets (ISO 12925-1 CKC/CKD and DIN 51517-3 CLP)."
    },
    "din51524": {
      "title": "DIN 51524 hydraulic oils: HL (Part 1), HLP (Part 2, anti-wear), HVLP (Part 3, high viscosity index). ISO 11158 / ISO 6743-4 type HM ≈ HLP; type HV ≈ HVLP.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/501f7656-a31d-47e4-b853-8fd06ae0b72f.pdf",
      "read": "30 Nov 2026"
    },
    "skfQty": {
      "title": "SKF Rolling Bearings Catalogue PUB BU/P1 17000 EN (2018), section B.4: grease replenishment Gp = 0.005 D B (from the side) or 0.002 D B (through the ring); initial fill 40% / 20% of housing free volume; free-volume formula",
      "url": "https://www.skf.com/us/products/rolling-bearings/principles-of-rolling-bearing-selection/bearing-selection-process/lubrication/determining-grease-quantities",
      "read": "30 Nov 2026",
      "note": "Figures and formulae also read from the SKF catalogue PDF (PUB BU/P1 17000) held locally, pages 112–115 of the printed book."
    },
    "skfInterval": {
      "title": "SKF catalogue PUB BU/P1 17000 EN, Diagram 2 (relubrication interval tf at 70 °C vs ndm bf), Table 1 (bearing factor bf and ndm limits) and Table 2 (interval adjustments)",
      "url": "https://www.skf.com/group/products/rolling-bearings/principles-of-rolling-bearing-selection/bearing-selection-process/lubrication/grease-life-and-relubrication",
      "read": "30 Nov 2026",
      "note": "Base hours are an approximate reading of Diagram 2, not a substitute for the SKF Bearing Calculator. Intervals above 30 000 h are not considered reliable (SKF)."
    },
    "skfCompat": {
      "title": "SKF grease thickener compatibility chart (ASTM D6185 mechanical-stability method). + compatible, • test required, − incompatible. Footnote on LGHP 2 / LGHQ 2 di-urea vs common polyurea.",
      "url": "https://www.skf.com/group/products/lubrication-management/lubricants/grease-compatibility",
      "read": "30 Nov 2026"
    },
    "skfGreases": {
      "title": "SKF Rolling Bearings Catalogue PUB BU/P1 17000 EN, 'Technical specifications for SKF greases' and the bearing grease selection chart (LGMT, LGEP, LGWA, LGFP, LGHP, etc.)",
      "url": "https://www.skf.com/group/products/lubrication-management/lubricants",
      "read": "30 Nov 2026"
    },
    "omalaS2GX220": {
      "title": "Shell Omala S2 GX 220 technical data sheet v 2.8, 5 Dec 2025 (ISO 12925-1 CKC/CKD/CKSMP, DIN 51517-3 CLP, DIN 51517-4 CLPX, AGMA 9005-F16; typ. 220 / 19.4 mm²/s, VI 98, pour −18 °C)",
      "url": "https://www.shell-livedocs.com/data/published/en-US/1a37aeea-2b28-4747-b62b-bb8fe8ade6b3.pdf",
      "read": "30 Nov 2026"
    },
    "mobilgear600xp": {
      "title": "Mobilgear 600 XP Series technical data sheet (ISO VG 68–320; 220 grade typ. 220 / 19.0 mm²/s, VI 97, pour −18 °C; DIN 51517-3)",
      "url": "https://www.perma-tec.com/_Resources/Lubricants/Exxon%20Mobil/MOBILGEAR_600_XP_Series_TDS_en.pdf",
      "read": "30 Nov 2026"
    },
    "alphaSP": {
      "title": "Castrol Alpha SP Range product data sheet, 5 Jul 2019 (DIN 51517 Part 3 CLP, AGMA 9005-E02; SP 220 typ. 220 / 18.7 mm²/s, VI >95, pour −15 °C)",
      "url": "https://www.castrol.com/content/dam/castrol/master-site/en/global-ia/home/africa/documents/industries/alpha-sp-range-pds.pdf",
      "read": "30 Nov 2026"
    },
    "tellusS2MX46": {
      "title": "Shell Tellus S2 MX 46 technical data sheet v 4.4, 18 Sep 2026 (ISO 11158 HM, DIN 51524 Part 2 HLP; typ. 46 / 6.9 mm²/s, VI 105, pour −30 °C)",
      "url": "https://www.shell-livedocs.com/data/published/en-US/501f7656-a31d-47e4-b853-8fd06ae0b72f.pdf",
      "read": "30 Nov 2026"
    },
    "hyspinAWS": {
      "title": "Castrol Hyspin AWS Range product data sheet (DIN 51502 HLP, ISO 6743/4 HM, DIN 51524 Part 2; AWS 46 typ. 46 / 6.7 mm²/s, VI >95, pour −24 °C)",
      "url": "https://www.castrol.com/content/dam/castrol/country-sites-new/en_us/united-states/home/documents/product/castrol-hyspin-aws-range-pds.pdf",
      "read": "30 Nov 2026"
    },
    "gadusS2V220": {
      "title": "Shell Gadus S2 V220 2 technical data sheet v 3.5 (lithium, mineral, NLGI 2, base-oil 220 / 19 cSt, dropping point 180 °C, recommended −20 to +130 °C). Formerly Alvania EP(LF) 2 / Retinax EP 2.",
      "url": "https://www.shell-livedocs.com/data/published/en-GB/fd5727e0-bd2d-4010-bc95-caea782b222c.pdf",
      "read": "30 Nov 2026"
    },
    "wrasDir": {
      "title": "WRAS Approvals Directory, section 5160 Lubricants — 129 current listings read from the official WRAS directory on 8 Dec 2026 (the earlier 28 Nov 2026 snapshot held 90)",
      "url": "https://www.wrasapprovals.co.uk/approvals-directory/",
      "read": "8 Dec 2026",
      "note": "Approvals expire. Always re-check the live directory before using a product on a potable-water fitting. Only products in this extract are flagged WRAS in the app."
    },
    "nsfWhite": {
      "title": "NSF White Book (Nonfood Compounds Listing Directory), official listings current as of 28 Nov 2026, 00:15 Eastern Time",
      "url": "https://info.nsf.org/USDA/Listings.asp",
      "read": "28 Nov 2026",
      "note": "NSF H1 means the product is registered for incidental food contact. That is not the same as a WRAS drinking-water approval."
    },
    "din71412": {
      "title": "DIN 71412:1987 hydraulic (cone-type) lubricating nipples — Form A/B/C thread, length and hex-across-flats dimensions, as tabulated from the standard by Fasten.it",
      "url": "https://www.fasten.it/en/norms/norm/din_71412",
      "read": "30 Nov 2026",
      "note": "The full DIN text is paywalled. Metric Form A/B/C figures used here are those published from the 1987 edition. Hex sizes for R 1/8, R 1/4 and M12 × 1.5 Form A are taken from a multi-catalogue compilation (see din71412hex)."
    },
    "din71412hex": {
      "title": "DIN 71412 hex-across-flats by thread and head type, compiled from the DIN 71412 form tables, KIPP K1132, Würth and Kingfisher Lubrication catalogues",
      "url": "https://vesselcore.eu/grease-nipple-identifier",
      "read": "30 Nov 2026"
    },
    "iso7tap": {
      "title": "BSPT (R / Rc, ISO 7-1) and BSPP (G, ISO 228-1) tap-drill sizes; metric fine tap drills following the D − P / DIN 336 workshop rule",
      "url": "https://teravin.tools/charts/teravin-chart-01-tapping-drill-sizes.pdf",
      "read": "30 Nov 2026"
    },
    "saeJ534": {
      "title": "SAE J534 / automotive grease-fitting threads 1/4-28 SAE-LT (short taper into a 1/4-28 UNF hole) and 1/8-27 PTF (NPTF). Identification notes vs M6 × 1 and R 1/8.",
      "url": "https://utilunit.com/grease-fittings/",
      "read": "30 Nov 2026"
    },
    "unfTap": {
      "title": "Unified UNF tap-drill practice: 1/4-28 UNF cutting-tap drill #3 (0.2130 in / 5.41 mm), commonly rounded to 5.4 mm",
      "url": "https://teravin.tools/charts/teravin-chart-01-tapping-drill-sizes.pdf",
      "read": "30 Nov 2026"
    },
    "nptTap": {
      "title": "NPT tap-drill practice (ASME B1.20.1): 1/8-27 NPT drill R (8.61 mm / 0.339 in), commonly 8.7 mm; 1/4-18 NPT 11.36 mm (7/16 in)",
      "url": "https://teravin.tools/charts/teravin-chart-01-tapping-drill-sizes.pdf",
      "read": "30 Nov 2026"
    },
    "guidance": {
      "title": "General field guidance only — not a substitute for the equipment maker's lubrication schedule or the current product data sheet",
      "url": "",
      "read": "30 Nov 2026"
    },
    "iso67433": {
      "title": "ISO 6743-3:2003 Table 1 — classification of lubricants for air compressors (family D). DAA/DAB: reciprocating or rotary drip-feed (vane), normal / severe duty. DAG/DAH/DAJ: oil-flooded rotary vane and screw, by lubricant drain cycle (≤ 2 000 h; > 2 000 to ≤ 4 000 h; > 4 000 h). The first letter D identifies the family; the second and third letters have no meaning on their own (cl. 3.2 note).",
      "url": "https://cdn.standards.iteh.ai/samples/26482/74a3f3913c9e4412841dff5ba91a2a82/ISO-6743-3-2003.pdf",
      "read": "30 Nov 2026",
      "note": "Official ISO 6743-3:2003 preview (iTeh sample of the published standard). Table 1 was read in full. Annex A (duty-cycle definitions) was not fully available in the preview. The standard was confirmed current in 2025 (ISO page)."
    },
    "din51506hexol": {
      "title": "HEXOL Industrial Oil Guide: DIN 51506 VBL up to 140 °C, VCL up to 160 °C, VDL up to 220 °C (compression / operating temperature of the class).",
      "url": "https://hexol.com/wp-content/uploads/2025/10/HEXOL-Industrial-Oil-Guide-EN.pdf",
      "read": "30 Nov 2026",
      "note": "Vendor guide, not the DIN text. Used only for the three temperature bands, which agree with Acol (below). The full DIN 51506 is paywalled and was not read."
    },
    "din51506chevron": {
      "title": "Chevron industrial compressor-oils whitepaper (2018): DIN 51506 VB and VC are uninhibited mineral oils; VBL and VCL are additivated ('mineral oil based engine oil'); VDL is inhibited oil with increased ageing resistance.",
      "url": "https://www.chevronlubricants.com/content/dam/external/industrial/en_us/sales-material/all-other/Whitepaper_CompressorOils.pdf",
      "read": "30 Nov 2026",
      "note": "Does not state the 140/160/220 °C bands. Letter meanings only."
    },
    "din51506acol": {
      "title": "Acol (Beerse) compressor-oil article, last updated 18 June 2026: DIN 51506 VB = untreated mineral oil, no additives (no temperature given); VBL = mineral oil with corrosion and oxidation inhibitors, up to 140 °C; VCL = improved inhibitors, up to 160 °C; VDL = high oxidation / ageing stability and low carbon formation, up to 220 °C. States that a VDL oil may be used where VBL or VCL is specified, but not the reverse.",
      "url": "https://www.acol.be/kenniscentrum/compressorolie",
      "read": "30 Nov 2026",
      "note": "Independent of HEXOL; the temperature bands agree. The article's ISO 6743-3 commentary (including a DAC class and pressure limits) does not match ISO 6743-3:2003 Table 1 and is not used."
    },
    "morrisAirforceTds": {
      "title": "Morris Lubricants, Product Information: AIRFORCE 2000 ISO VG 68 and 150 rotary vane compressor oils (TDS Airforce 2000 – 161215 Issue 4). Typical figures, VBL / DAH (68) / DAA (150), Hydrovane DTP-1, 2 000 h life limit, and part numbers.",
      "url": "https://www.morrislubricants.co.uk/products/273_5f1ff1e72f134.pdf",
      "read": "30 Nov 2026"
    },
    "morrisAirforceSds": {
      "title": "Morris Lubricants, Airforce 2000 ISO VG 68 Safety Data Sheet, SDS 21472, issue date 16/08/2023, revision 09/06/2025, version 2.0. Identifies the product as a petroleum / mineral-oil mixture (hydrotreated heavy paraffinic distillates).",
      "url": "https://www.morrislubricants.co.uk/products/273_6846a7ea82f64.pdf",
      "read": "30 Nov 2026",
      "note": "Used only for the mineral / petroleum base-oil type, which the TDS does not state in words."
    },
    "morrisIndustrial2024": {
      "title": "Morris Lubricants Industrial Products brochure, issue 6, July 2024: Air Force 2000 ISO VG 68 parts ASE 005 (4 × 5 L) and ASE 025 (25 L), VBL, ISO 6743-3 DAH, Hydrovane DTP-1; ISO VG 150 parts AIR 025 / AIR 205, VBL, ISO 6743-3 DAA, Hydrovane DTP-1.",
      "url": "https://morrislubricants.co.uk/application/files/3717/2060/1293/Industrial_8pp_brochure_iss_6_-_JULY_2024.pdf",
      "read": "30 Nov 2026",
      "note": "The Issue 4 TDS lists 68 as ASE025 and ASE205 only (no ASE005) and 150 as AIR005, AIR025 and AIR205."
    },
    "lubetechComp": {
      "title": "Lubricant Technology (Lubetech), Northampton, shop pages for Lubetech Compressor Oils ISO 68 and ISO 150: mineral, ash-free, minimum 2 000 hour service life, DIN 51506 VD-L, ISO 6743-3 / ISO-L-DAH; VG 68 also for piston compressors, VG 150 for vane compressors such as Hydrovane.",
      "url": "https://www.lubetechshop.co.uk/product/lubetech-compressor-oil-iso-vg-68-5-litre-a-compressor-oil-suitable-for-reciprocating-piston-compressors/",
      "read": "30 Nov 2026",
      "note": "No product data sheet with typical physical characteristics was found on the shop site or by web search on 30 Nov 2026. The VG 150 page is https://www.lubetechshop.co.uk/product/lubetech-compressor-oil-vg-150-5ltr-hydrovane-2000-hour-oil/ and carries the same description. SKU for the 68 listing is COMP 68."
    },
    "corenaS3R46": {
      "title": "Shell Corena S3 R 46 Technical Data Sheet, v 1.6, 20.06.2024: premium rotary sliding-vane and screw compressor oil, ISO 6743-3 L-DAH, typ. characteristics, up to 4 000 h where the maker allows (discharge up to 100 °C).",
      "url": "https://www.shell-livedocs.com/data/published/en-US/dc6df9c2-06a8-4400-9ee2-fb21567f3405.pdf",
      "read": "30 Nov 2026"
    },
    "corenaS4R46": {
      "title": "Shell Corena S4 R 46 Technical Data Sheet, v 2.7, 20.06.2024: advanced synthetic rotary sliding-vane and screw compressor oil, ISO 6743-3 L-DAJ, typ. characteristics.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/ebfcfd1d-2444-4e4f-b0e6-ee2cb48e7110.pdf",
      "read": "30 Nov 2026"
    },
    "corenaS4P100": {
      "title": "Shell Corena S4 P 100 Technical Data Sheet, v 1.4, 14.10.2024: advanced synthetic ester reciprocating (piston) compressor oil, DIN 51506 VDL 100 and ISO 6743-3 L-DAB severe duty, typ. characteristics.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/8e002433-b665-4674-b326-94a6abf8c61e.pdf",
      "read": "30 Nov 2026"
    },
    "corenaS2P100": {
      "title": "Shell Corena S2 P 100 Technical Data Sheet, v 2.5, 20.06.2024 (formerly Shell Corena P): reciprocating (piston) compressor oil for discharge temperatures up to 220 °C; DIN 51506 VBL; ISO 6743-3-L DAA Normal Duty; typ. characteristics (flash point is a COC minimum).",
      "url": "https://www.shell-livedocs.com/data/published/en-SG/dc95b8e4-2363-4401-b7dd-6a2546296fbe.pdf",
      "read": "30 Nov 2026"
    },
    "mobiluxEp": {
      "title": "Mobilux EP Series product data sheet (Mobil Belgium): lithium hydroxystearate greases; Mobilux EP 2 is NLGI 2, DIN 51825:2004-06 KP2K-20, typ. penetration 280, dropping point 190 °C, base-oil viscosity 160 / 14.8 cSt, recommended operating range −20 to 130 °C, four-ball weld 250 kgf, Timken OK 40 lb.",
      "url": "https://www.mobil.com/en-be/grease/pds/gl-xx-mobilux-ep-series",
      "read": "30 Nov 2026"
    },
    "mobilRarus400": {
      "title": "Mobil Rarus 400 Series product data sheet (Mobil Belgium): premium ashless air-compressor lubricants on mineral base oils; Rarus 427 is ISO VG 100; typ. KV40 104.6 cSt, KV100 11.6 cSt, density 0.879 kg/l at 15 °C, flash (COC) 264 °C; recommended for reciprocating and rotary machines; series text cites a maximum compressed air temperature of 220 °C according to DIN 51506.",
      "url": "https://www.mobil.com/en-be/industrial/pds/gl-xx-mobil-rarus-400-series",
      "read": "30 Nov 2026",
      "note": "The approvals table lists DIN 51506:1985-09 VDL for the series, but the extracted grade-by-grade tick marks were not clear enough to attach VDL to 427 alone, so that class is not claimed against this grade."
    },
    "mobilRarus800": {
      "title": "Mobil Rarus 800 Series product data sheet (Mobil Belgium): supreme-performance synthetic air-compressor lubricants, primarily for severe-duty reciprocating machines; Rarus 827 is ISO 100; typ. KV40 107.5 cSt, KV100 10.12 cSt, VI 66, flash (COC) 270 °C, pour −36 °C. Discharge temperatures up to 200 °C. Meets China GB/T 12691-2021 L-DAB.",
      "url": "https://www.mobil.com/en-be/industrial/pds/gl-xx-mobil-rarus-800-series",
      "read": "30 Nov 2026"
    },
    "mobilDte10Excel": {
      "title": "Mobil DTE 10 Excel Series product data sheet (Mobil Belgium): synthetic-technology anti-wear hydraulic oils; DTE 10 Excel 46 typ. KV40 45.7 cSt, KV100 8.4 cSt, VI 163, density 0.851 kg/l at 15 °C, pour −45 °C. The series meets or exceeds DIN 51524-2:2017-06, DIN 51524-3:2017-06, and ISO 11158:2023 L-HM and L-HV.",
      "url": "https://www.mobil.com/en-be/industrial/pds/gl-xx-mobil-dte-10-excel-series",
      "read": "30 Nov 2026",
      "note": "Flash point was not taken from the extracted table (the row was blank in the copy read). Not claimed here."
    },
    "omalaS4WE220": {
      "title": "Shell Omala S4 WE 220 technical data sheet v 4.4 (21.07.2021; still the version on Shell livedocs in July 2025): polyalkylene glycol worm-drive gear oil, ISO VG 220, typ. 222 / 34.4 mm²/s, VI 203, flash (COC) 278 °C, pour −39 °C, density 1 074 kg/m³ at 15 °C, FZG >12; DIN 51517-3 (CLP); fully approved by Bonfiglioli; not compatible with mineral oils or most other synthetics; not recommended for aluminium components.",
      "url": "https://www.shell-livedocs.com/data/published/en-GB/1c7d0ddb-4486-47ee-9849-ea5323a4e7a2.pdf",
      "read": "8 Dec 2026"
    },
    "gadusS3V220C2": {
      "title": "Shell Gadus S3 V220C 2 technical data sheet v 3.4 (26.11.2026): red lithium-complex grease on mineral base oil, NLGI 2, base-oil viscosity 220 / 19 cSt, worked penetration 265–295, dropping point 260 °C, four-ball weld 315 kg minimum, operating −20 to 140 °C (peak 150 °C). Meets NLGI GC-LB, SEB 181 253, MB 267.1 and DTFR 33B130. Formerly Shell Albida Grease EP 2 / Shell Retinax LX 2.",
      "url": "https://www.shell-livedocs.com/data/published/en/9859a8f8-c1bf-41ff-89dc-046c2c390f8f.pdf",
      "read": "8 Dec 2026"
    },
    "mobilgreaseXhp220": {
      "title": "Mobilgrease XHP 220 Series product page (Mobil EU, en-gb): lithium-complex greases, ISO VG 220 base-oil viscosity; XHP 222 is NLGI 2, dark blue, penetration 280, dropping point 290 °C, base oil 220 / 18.6 mm²/s, VI 94, four-ball weld 315 kgf, maximum recommended operating temperature 140 °C. Meets or exceeds DIN 51825:2004-06 KP 2 N -20, NLGI GA and NLGI HPM+WR.",
      "url": "https://www.mobil.eu/en-gb/lubricants/product-series/mobilgrease-xhp-220-series",
      "read": "8 Dec 2026",
      "note": "The current series page does not state the base-oil type, so no base oil is recorded for XHP 222 here."
    },
    "proteanChainGear220": {
      "title": "Tygris PROTEAN Chain & Gear 220 technical data sheet (TF7120, Version 2): NSF H1 registered fully synthetic oil for conveyor and drive chains needing an ISO 220 oil, also suitable for gearboxes; base oil blend of synthetic oils; 218 cSt at 40 °C, 23.7 cSt at 100 °C; flash (COC) 280 °C; operating −30 to +240 °C; NSF Registration No 148572.",
      "url": "https://tygrisindustrial.com/content/TECHDATA/Current/TF7120.pdf",
      "read": "8 Dec 2026"
    },
    "proteanAirline": {
      "title": "Tygris PROTEAN Airline Oil technical data sheet (TF7905, Version 2): food-grade airline oil for pneumatic airline systems; synthetic oil; ISO grade 22; operating −20 to 150 °C; NSF Registration No 162787.",
      "url": "https://tygrisindustrial.com/content/TECHDATA/Current/TF7905.pdf",
      "read": "8 Dec 2026"
    },
    "mobilgear600xpSeries": {
      "title": "Mobilgear 600 XP Series product page and PDS (Mobil, read 29 Dec 2026): mineral-based extra-high-performance enclosed-gear oils, ISO VG 68–680; 220 grade typ. 220 / 19.0 mm²/s, VI 97, pour −24 °C, flash 240 °C; DIN 51517-3:2018-09; ISO L-CKD (ISO 12925-1:2024) on VG 68–460; VG 680 is L-CKC.",
      "url": "https://www.mobil.com/en/lubricants/for-businesses/industrial/lubricants/product-series/mobilgear-600-xp-series",
      "read": "29 Dec 2026"
    },
    "mobilgear600LegacyPds": {
      "title": "Mobilgear 600 Series product data sheet (hosted copy of the maker sheet): grades 626, 627, 629, 630, 632, 634 and 636; ISO VG 68, 100, 150, 220, 320, 460 and 680; DIN 51517 Part 3 CLP; ISO 12925-1 Type CKC. Typical 630: 220 / 19.5 mm²/s, VI 98, pour −24 °C.",
      "url": "http://asm-mexico.com.mx/sitio/administrador/descargables/archivos/i16_20140912104421.pdf",
      "read": "29 Dec 2026",
      "note": "Hosted copy of an older Mobil PDS, not a current mobil.com page. Used only for the discontinued 600-series identity (name, ISO VG, CLP / CKC, mineral EP gear oil)."
    },
    "mobilgear630XrefSwantek": {
      "title": "SwanTek product listing: MobilGear 600 XP 220 (ex MobilGear 630).",
      "url": "https://www.swantek.com/html/products/dtf83305.htm",
      "read": "29 Dec 2026",
      "note": "Distributor listing, not an ExxonMobil supersession notice. Mapping is flagged ⚠."
    },
    "mobilgear630XrefPsc": {
      "title": "Petroleum Service Company: Mobilgear 600 XP 220 (Formerly: Mobilgear 630).",
      "url": "https://petroleumservicecompany.com/mobilgear-600-xp-220/",
      "read": "29 Dec 2026",
      "note": "Distributor listing, not an ExxonMobil supersession notice. Mapping is flagged ⚠."
    },
    "mobilgear600XrefMullen": {
      "title": "Mullen Oil industrial cross-reference (Mobil column): 626 with 600XP68, 627 with 600XP100, 629 with 600XP150, 630 with 600XP220, 632 with 600XP320, 634 with 600XP460, 636 with 600XP680.",
      "url": "http://www.mullen oil.com/images/1701-xref-Mobil.pdf".replace(" ", ""),
      "read": "29 Dec 2026",
      "note": "Distributor cross-reference chart, not an ExxonMobil supersession notice. Mapping is flagged ⚠."
    },
    "omalaS2G220": {
      "title": "Shell Omala S2 G 220 technical data sheet v 4.2, 16 May 2016. Previous Name: Shell Omala Oils. ISO VG 220, DIN 51517-3 CLP, ISO 12925-1 CKD; typ. 220 / 19.4 mm²/s, VI 100, density 899 kg/m³.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/d89dff22-e693-4fb4-ae47-1fc6a7e8dc1a.pdf",
      "read": "29 Dec 2026"
    },
    "omalaS2GxFromS2G": {
      "title": "OlieOnline Shell Omala S2 G page: Omala S2 GX described as Previous Omala S2 G; S2 GX 220 previously Omala 220, S2 G 220 or F 220.",
      "url": "https://www.olieonline.co.uk/shell-oil/omala/s2-g",
      "read": "29 Dec 2026",
      "note": "Distributor page, not a Shell supersession notice. S2 G / Omala F → S2 GX mapping is flagged ⚠. Shell Omala Oils → Omala S2 G is taken from the Shell S2 G data sheet."
    },
    "tellusS2M46": {
      "title": "Shell Tellus S2 M 46 technical data sheet v 3.5, 27 Dec 2016. Previous Name: Shell Tellus Oils. ISO VG 46, ISO HM, DIN 51524 Part 2 HLP; typ. 46 / 6.7 mm²/s, VI 98.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/7aabe8c2-f28f-4e57-8b5b-309474ae25e1.pdf",
      "read": "29 Dec 2026"
    },
    "tellusS2MxReplace": {
      "title": "Shell Tellus S2 MX French product sheet (Maagtechnic / Eriks copy, 01.06.2017): Tellus S2 MX, Remplace Tellus S2 M; DIN 51524-2 HLP, ISO 11158 HM; VG 46 typ. 46 / 6.9 mm²/s, VI 105.",
      "url": "https://eriksdigitalcdn.azureedge.net/hlr-system/shell/documents/shell%20tellus%20s2%20mx_f.pdf",
      "read": "29 Dec 2026",
      "note": "Maker-branded sheet hosted by a distributor. Current English Tellus S2 MX 46 TDS (v 4.4, 18 Sep 2026) does not print the previous name."
    },
    "carterEp": {
      "title": "TotalEnergies Carter EP technical data sheet V.01/2023: mineral oil for enclosed gear drives; DIN 51517 Part 3 CLP, ISO 12925-1 CKD/CKSMP; not compatible with PAG. EP 220 typ. 220 / 19 mm²/s, VI 97, density 894 kg/m³, pour < −12 °C.",
      "url": "https://evosupplygroupcatalog.sfo3.digitaloceanspaces.com/brands/files/Total/227720-PDS.pdf",
      "read": "29 Dec 2026"
    },
    "renolinClp220": {
      "title": "FUCHS RENOLIN CLP 220 product page (fuchs.com, read 29 Dec 2026): mineral-oil-based CLP gear oil; DIN 51517-3, ISO 12925-1 CKC/CKD/CKSMP; typ. 220 / 18.9 mm²/s, VI 96, density 892 kg/m³, pour −21 °C, flash >240 °C.",
      "url": "https://www.fuchs.com/de/en/product/product/149099-RENOLIN-CLP-220/",
      "read": "29 Dec 2026"
    },
    "kluberoilGem1N": {
      "title": "Klüberoil GEM 1 N product information, edition 14.11.2024 (hosted copy of the Klüber PI): mineral-oil gear and multipurpose oils; GEM 1-220 N ISO VG 220, DIN 51502 CLP 220, ISO 12925-1 CKC 220; typ. 220 / 19 mm²/s, VI ≥90, density approx. 890 kg/m³, pour ≤ −10 °C.",
      "url": "https://euro-industry.com/mdf/pdf/Kl%C3%BCber/GEM%201/klueberoil-gem-1-n-tds-datasheet.pdf",
      "read": "29 Dec 2026",
      "note": "Klüber.com product page confirms mineral oil and DIN 51517-3 CLP; the numeric table was read from this hosted PI because the Klüber download requires a login."
    },
    "kluberoilGem1NPage": {
      "title": "Klüberoil GEM 1-220 N product page (klueber.com): high-performance gear and multipurpose oil based on mineral oil; exceeds DIN 51517-3 CLP.",
      "url": "https://www.klueber.com/us/en/products-service/products/klueberoil-gem-1-220-n/10730/",
      "read": "29 Dec 2026"
    },
    "glygoyleSeries": {
      "title": "Mobil Glygoyle Series product page (Mobil, read 29 Dec 2026): fully synthetic PAG gear, bearing and compressor oils; Glygoyle 220 typ. 220 / 38.1 mm²/s, VI 225, pour −33 °C, flash 265 °C, density 1.077 g/cm³; DIN 51517-3; ISO L-CKPG; not compatible with mineral oils and most other synthetics. NSF H1 is listed by Mobil for ISO VG 150–1000; this app does not badge H1 unless the White Book extract already holds that registration.",
      "url": "https://www.mobil.com/en/lubricants/for-businesses/industrial/lubricants/product-series/mobil-glygoyle-series-oils",
      "read": "29 Dec 2026"
    },
    "klubersynthGh6": {
      "title": "Klübersynth GH 6 product information, edition 01.09.2022 (hosted copy): polyglycol gear oils; GH 6-220 ISO VG 220, DIN 51502 CLP PG 220, ISO 12925-1 CKC 220; typ. 220 / 40 mm²/s, VI ≥220, density ca. 1060 kg/m³, pour ≤ −35 °C.",
      "url": "https://eurohandler.com/wp-content/uploads/pmedia/ID9b72a6bdb6_DL_01.pdf",
      "read": "29 Dec 2026"
    },
    "klubersynthGh6Page": {
      "title": "Klübersynth GH 6-220 product page (klueber.com): synthetic gear oil based on polyglycol; exceeds DIN 51517-3 CLP.",
      "url": "https://www.klueber.com/us/en/products-service/products/kluebersynth-gh-6-220/327888/",
      "read": "29 Dec 2026"
    },
    "renolinUnisynClp220": {
      "title": "FUCHS RENOLIN UNISYN CLP 220 product page: fully synthetic PAO industrial gear oil; DIN 51517-3 CLP, ISO 12925-1 CKC/CKD/CKE/CKSMP; typ. 220 / 26.7 mm²/s, VI 155, density 854 kg/m³, pour −42 °C, flash 260 °C.",
      "url": "https://www.fuchs.com/ch/en/product/product/157110-RENOLIN-UNISYN-CLP-220/",
      "read": "29 Dec 2026"
    },
    "mobilDte20": {
      "title": "Mobil DTE 20 Series product page (Mobil, read 29 Dec 2026): anti-wear hydraulic oils; DTE 25 is ISO VG 46, typ. 44.2 / 6.7 mm²/s, VI 98, pour −27 °C, flash 232 °C; series meets DIN 51524-2:2006-09.",
      "url": "https://www.mobil.com/en/lubricants/for-businesses/industrial/lubricants/product-series/mobil-dte-20-series",
      "read": "29 Dec 2026",
      "note": "The current series page does not name the base-oil type in words. DTE 25 is treated as a mineral-type HM/HLP hydraulic oil only for matching against other HM/HLP products; confirm the current PDS."
    },
    "azollaZs": {
      "title": "TotalEnergies Azolla ZS technical data sheet V.11/2024: anti-wear hydraulic oils; ISO 11158 HM, DIN 51524 P2 HLP. ZS 46 typ. 46 / 7.2 mm²/s, VI 113, density 858 kg/m³, pour −36 °C, flash 248 °C.",
      "url": "https://www.oliehandel.nl/pub/media/files/product-information/TDS_TOTAL_AZOLLA-ZS-46_161_EN.pdf",
      "read": "29 Dec 2026"
    },
    "renolinB15Vg46": {
      "title": "FUCHS RENOLIN B 15 VG 46 product page: HLP 46 / ISO HM hydraulic oil; typ. 46 / 6.9 mm²/s, VI 105, density 875 kg/m³, pour −24 °C, flash 210 °C.",
      "url": "https://www.fuchs.com/de/en/product/product/149041-RENOLIN-B-15-VG-46/",
      "read": "29 Dec 2026"
    },
    "mobilDte700": {
      "title": "Mobil DTE 700 Series product page (Mobil, read 29 Dec 2026): zinc-free turbine oils; DTE 746 is ISO VG 46, typ. 44.1 / 6.9 mm²/s, VI 113; DIN 51515-1 and -2; ISO 8068 L-TSA on 732 only in the table read — 746 meets ASTM D4304 Type I and III, DIN 51515-1/-2, JIS K-2213 Type 2.",
      "url": "https://www.mobil.com/en/lubricants/for-businesses/industrial/lubricants/product-series/mobil-dte-700-series",
      "read": "29 Dec 2026"
    },
    "turboT46": {
      "title": "Shell Turbo Oil T 46 technical data sheet (Shell livedocs): hydrotreated base oils, zinc-free R&O turbine oil; ISO 8068 L-TGA/L-TSA; DIN 51515-1 L-TD; typ. 46.0 / 6.90 cSt, VI 105, density 858 kg/m³, pour max −27 °C, flash min 220 °C.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/0867bc99-73a1-4aee-86da-71d584ac4375.pdf",
      "read": "29 Dec 2026"
    },
    "perfectoT": {
      "title": "Castrol Perfecto T Range product data sheet, 4 Jul 2019: mineral turbine oils; Perfecto T 46 typ. 46 / 6.7 mm²/s, VI 102, density 877 kg/m³, pour −12 °C; DIN 51515 Part 1 (L-TD).",
      "url": "https://dfsi.co.nz/wp-content/uploads/2020/09/Perfecto-T-TDS.pdf",
      "read": "29 Dec 2026"
    },
    "preslia46": {
      "title": "TotalEnergies Preslia technical data sheet, 17 Jul 2023: turbine oils; Preslia 46 typ. 46 / 6.94 mm²/s, VI 107, density 857 kg/m³, pour −15 °C, flash 230 °C; ISO 8068, DIN 51515 Parts I and II.",
      "url": "https://www.oliehandel.nl/pub/media/files/product-information/TDS_TOTAL_PRESLIA-46_693_EN.pdf",
      "read": "29 Dec 2026"
    },
    "aircolPd": {
      "title": "Castrol Aircol PD product data sheet, 20 Jun 2016: mineral compressor oils; Aircol PD 46 typ. 46 / 6.7 mm²/s, VI 100, density 880 kg/m³, pour −21 °C, flash 232 °C; DIN 51506 VDL; ISO 6743-3 DAG for rotary, DAA/DAB for reciprocating. PD 32 and 46 are the rotary grades on that sheet.",
      "url": "https://www.unilub.eu/cloud/castrol_aircol_pd_tds-en.pdf",
      "read": "29 Dec 2026"
    },
    "dacnisSh": {
      "title": "TotalEnergies Dacnis SH technical data sheet V.06/2024: PAO synthetic oils mainly for rotary screw air compressors (VG 32/46/68); ISO 6743-3 DAJ, DIN 51506 VDL. SH 46 typ. 46 mm²/s at 40 °C, VI 140, density 838 kg/m³, pour −58 °C, flash 240 °C.",
      "url": "https://olejspol.cz/media/35/00/bc/1759922870/TDS_TOTAL_DACNIS-SH-32_H0M_EN.pdf?ts=1759922870",
      "read": "29 Dec 2026"
    },
    "renolinUnisynOl46": {
      "title": "FUCHS RENOLIN UNISYN OL 46 product page: PAO compressor oil, DIN 51506 VDL, also DIN 51524-2/3 HLP/HVLP; typ. 46 / 7.9 mm²/s, VI 141, density 841 kg/m³, pour < −60 °C, flash 260 °C.",
      "url": "https://www.fuchs.com/de/en/product/product/149367-RENOLIN-UNISYN-OL-46/",
      "read": "29 Dec 2026"
    },
    "kluberSummitPs": {
      "title": "Klüber Lubrication brochure 'Lubrication solutions for air compressors', edition 07.17: Klüber Summit PS 200 is ISO VG 46, typ. 46 / 6.8 mm²/s, VI ≥90, flash ≥210 °C, pour ≤ −30 °C; PS oils based on hydrogenated mineral oil and synthetic ester, for screw, piston and vane compressors.",
      "url": "https://www.klueber.com/ecoma/files/Lubrication_solutions_for__air_compressors.pdf",
      "read": "29 Dec 2026"
    },
    "omalaS2Gx150": {
      "title": "Shell Omala S2 GX 150 technical data sheet (AU) v 1.0, 18 Mar 2026: ISO VG 150, typ. 150 / 15 mm²/s, VI 98, pour −24 °C, density 897 kg/m³; ISO 12925-1 CKD.",
      "url": "https://www.shell-livedocs.com/data/published/en-AU/4aacb5dc-0c12-4bc6-b77c-640ddb742c7e.pdf",
      "read": "29 Dec 2026"
    },
    "alphaSpRange": {
      "title": "Castrol Alpha SP Range product data sheet, 5 Jul 2019: mineral EP gear oils; DIN 51517 Part 3 CLP. SP 150 typ. 150 / 14.5 mm²/s; SP 320 typ. 320 / 24.0 mm²/s.",
      "url": "https://www.castrol.com/content/dam/castrol/master-site/en/global-ia/home/africa/documents/industries/alpha-sp-range-pds.pdf",
      "read": "29 Dec 2026"
    },
    "tellusS2Mx32": {
      "title": "Shell Tellus S2 MX 32 technical data sheet: ISO HM, DIN 51524 Part 2 HLP; typ. 32 / 5.4 mm²/s, VI 105.",
      "url": "https://www.shell-livedocs.com/data/published/en-US/97977144-c33d-47ab-bbdb-0084cfbdb60e.pdf",
      "read": "29 Dec 2026"
    }
  };

  const terms = [
    {
      "id": "iso-vg",
      "keys": [
        "ISO VG",
        "ISO VG",
        "VG",
        "ISO 3448"
      ],
      "title": "ISO VG (ISO 3448)",
      "text": "International viscosity grade for industrial oils. The number is the mid-point kinematic viscosity in mm²/s (cSt) at 40 °C, and the oil must sit in a ±10% band around that mid-point (ISO VG 2, 3, 5 and 7 use mid-points 2.2, 3.2, 4.6 and 6.8). So ISO VG 46 means 41.4–50.6 cSt at 40 °C.",
      "sources": [
        "iso3448"
      ]
    },
    {
      "id": "clp",
      "keys": [
        "CLP"
      ],
      "title": "CLP (DIN 51517-3)",
      "text": "The usual European designation for an industrial enclosed-gear oil. C = mineral-oil-type lubricating oil (DIN 51517 family), L = with additives for ageing resistance and corrosion protection, P = with extreme-pressure (EP) / anti-wear additives for mixed-friction conditions. The number is the ISO VG, so CLP 220 is a DIN 51517-3 gear oil of ISO VG 220. Data sheets often also cite ISO 12925-1 types CKC or CKD.",
      "sources": [
        "din51517"
      ]
    },
    {
      "id": "cl",
      "keys": [
        "CL"
      ],
      "title": "CL (DIN 51517-2)",
      "text": "Gear oil with ageing and corrosion additives but without the EP (P) additives of a CLP. Less common than CLP for loaded industrial gearboxes.",
      "sources": [
        "din51517"
      ]
    },
    {
      "id": "clpx",
      "keys": [
        "CLPX",
        "CLP-X"
      ],
      "title": "CLPX (DIN 51517-4)",
      "text": "A higher-performance DIN 51517 classification cited on some modern gear-oil data sheets (for example Shell Omala S2 GX, which also claims DIN 51517-3 CLP). Check the data sheet for the exact claim.",
      "sources": [
        "omalaS2GX220",
        "din51517"
      ]
    },
    {
      "id": "ckc",
      "keys": [
        "CKC",
        "CKD",
        "CKSMP",
        "ISO 12925"
      ],
      "title": "ISO 12925-1 gear-oil types (CKC, CKD, CKSMP, …)",
      "text": "ISO 12925-1 (and ISO 6743-6) classifies enclosed-gear lubricants. CKC and CKD are the types most often claimed by mineral CLP oils in the UK (CKD is the more severe specification). CKSMP is a micropitting-related type cited on some data sheets, including Shell Omala S2 GX.",
      "sources": [
        "din51517",
        "omalaS2GX220"
      ]
    },
    {
      "id": "hlp",
      "keys": [
        "HLP"
      ],
      "title": "HLP (DIN 51524-2)",
      "text": "The usual European anti-wear hydraulic oil. H = hydraulic, L = ageing and corrosion additives, P = anti-wear additives. The number is the ISO VG, so HLP 46 is the common workshop and plant hydraulic grade. The ISO equivalent is ISO 11158 / ISO 6743-4 type HM.",
      "sources": [
        "din51524"
      ]
    },
    {
      "id": "hl",
      "keys": [
        "HL"
      ],
      "title": "HL (DIN 51524-1)",
      "text": "Hydraulic oil with rust and oxidation (R&O) inhibitors but without the anti-wear (P) additives of HLP. Used where anti-wear performance is not required.",
      "sources": [
        "din51524"
      ]
    },
    {
      "id": "hvlp",
      "keys": [
        "HVLP",
        "HV"
      ],
      "title": "HVLP (DIN 51524-3) / ISO HV",
      "text": "A high viscosity-index hydraulic oil (a 'multigrade') for plant that sees a wide temperature range, for example outdoor or mobile hydraulics. ISO 11158 / ISO 6743-4 type HV is the ISO counterpart. The number is still the ISO VG at 40 °C (e.g. HVLP 46).",
      "sources": [
        "din51524"
      ]
    },
    {
      "id": "hm",
      "keys": [
        "HM"
      ],
      "title": "HM (ISO 11158 / ISO 6743-4)",
      "text": "ISO classification for anti-wear hydraulic fluids. In practice this is the ISO counterpart of DIN 51524-2 HLP. Shell Tellus S2 MX is specified as ISO HM and DIN HLP.",
      "sources": [
        "din51524",
        "tellusS2MX46"
      ]
    },
    {
      "id": "ep",
      "keys": [
        "EP",
        "EP2",
        "EP 2",
        "AW"
      ],
      "title": "EP and AW additives",
      "text": "EP (extreme pressure) additives protect metal surfaces when the oil film is squeezed out under heavy or shock load — essential in most industrial gearboxes (the 'P' in CLP). AW (anti-wear) is the related term used for hydraulic oils (the 'P' in HLP). 'EP2' on a grease tin is informal shop language for an NLGI 2 grease with EP additives (a DIN 51825 KP2… grease), not a formal standard grade on its own.",
      "sources": [
        "din51517",
        "din51524",
        "din51502",
        "nlgi"
      ]
    },
    {
      "id": "nlgi",
      "keys": [
        "NLGI",
        "NLGI 2",
        "NLGI2"
      ],
      "title": "NLGI grade",
      "text": "Consistency (stiffness) of a grease, measured as worked penetration in 0.1 mm (ASTM D217 / ISO 2137). NLGI 2 (265–295) is the everyday multi-purpose bearing grease that suits a standard grease gun. Softer grades (1, 0, 00, 000) are used in centralised systems and some gearboxes; NLGI 3 is firmer and is sometimes specified for larger bearings or vertical shafts.",
      "sources": [
        "nlgi"
      ]
    },
    {
      "id": "din51502",
      "keys": [
        "KP2K",
        "KP2K-20",
        "KP2K-30",
        "K2K-30",
        "DIN 51502",
        "DIN 51825"
      ],
      "title": "DIN 51502 / DIN 51825 grease code (e.g. KP2K-20)",
      "text": "A compact German grease designation still printed on European cartridges. Example KP2K-20: K = grease for rolling and plain bearings (DIN 51825), P = EP / anti-wear additives, 2 = NLGI 2, K = upper operating temperature +120 °C with good water resistance, −20 = lower operating temperature −20 °C. Other first letters: G = enclosed-gear grease, OG = open gear, M = plain bearings and seals (less demanding than K). F after P means solid lubricants (graphite, MoS2). DIN 51825 is the requirement standard; DIN 51502 is the short-code system.",
      "sources": [
        "din51502",
        "nlgi"
      ]
    },
    {
      "id": "h1",
      "keys": [
        "H1",
        "NSF H1",
        "food grade",
        "food-grade",
        "3H",
        "HT1",
        "H2"
      ],
      "title": "NSF H1 (and related food-grade codes)",
      "text": "NSF H1 means the product is registered for incidental food contact — it may be used where a lubricant could accidentally touch food. It is not a drinking-water approval. H2 is for equipment with no food contact. 3H is for direct food-contact release agents. HT1 is for heat-transfer fluids in food plants. Always check the current NSF White Book registration number. H1 is not the same as WRAS.",
      "sources": [
        "nsfWhite"
      ]
    },
    {
      "id": "wras",
      "keys": [
        "WRAS",
        "Reg 31",
        "Regulation 31"
      ],
      "title": "WRAS approval",
      "text": "A WRAS approval means a specific product has been assessed for use in contact with public water supplies in the UK, under a stated temperature limit, and has a listed approval number and expiry date. Only the approved product (and sometimes only a named grade) is covered — not a whole brand. NSF H1 food-grade registration is a different scheme and does not imply WRAS approval. Regulation 31 is the drinking-water approval scheme used in England and Wales for products in public water-supply systems; it is also not the same as WRAS. Always check the live WRAS directory: approvals expire.",
      "sources": [
        "wrasDir"
      ]
    },
    {
      "id": "pao",
      "keys": [
        "PAO",
        "PAG",
        "ester",
        "synthetic"
      ],
      "title": "Base-oil types (mineral, PAO, PAG, ester, silicone)",
      "text": "Mineral oils are the everyday industrial base. PAO (polyalphaolefin) synthetics generally offer wider temperature range and longer life and are usually mixable with mineral oils (still confirm). PAG (polyalkylene glycol) oils — often used in worm gears and some compressors — are not mixable with mineral or PAO oils; a thorough flush is required. Ester oils appear in some high-temperature or biodegradable products. Silicone greases and oils are common on drinking-water valves and elastomers (and many WRAS listings are silicones); they are not general bearing greases.",
      "sources": [
        "guidance"
      ]
    },
    {
      "id": "din51506",
      "keys": [
        "DIN 51506",
        "VB",
        "VBL",
        "VC",
        "VCL",
        "VD",
        "VDL",
        "VD-L",
        "VD L"
      ],
      "title": "DIN 51506 compressor oils (VB, VBL, VC, VCL, VDL)",
      "text": "DIN 51506 classifies lubricating oils for air compressors with oil-lubricated pressure chambers (mainly reciprocating / piston machines, though data sheets also cite it on some rotary oils). The second letter (B, C or D) is the ageing and coking band. Published guides give typical maximum compression-end temperatures of about 140 °C for VBL, 160 °C for VCL and 220 °C for VDL (HEXOL Industrial Oil Guide; Acol, June 2026). The full DIN text is paywalled and was not read, so those figures are from those guides, which agree. The letter L marks an additivated (inhibited) oil: VB and VC are uninhibited mineral oils; VBL and VCL have corrosion and oxidation inhibitors; VDL is inhibited with increased ageing resistance and is the class most often specified for hot piston discharge (Chevron compressor-oils whitepaper, 2018). VD-L is the same class as VDL, written with a hyphen by some makers. A VDL oil is commonly treated as acceptable where VBL or VCL is specified, but not the other way around (Acol). Always follow the compressor maker's named oil and ISO VG — screw, vane and piston duties are not interchangeable.",
      "sources": [
        "din51506hexol",
        "din51506chevron",
        "din51506acol"
      ]
    },
    {
      "id": "iso6743-3",
      "keys": [
        "ISO 6743-3",
        "ISO 6743",
        "DAA",
        "DAB",
        "DAG",
        "DAH",
        "DAJ",
        "ISO-L-DAA",
        "ISO-L-DAB",
        "ISO-L-DAG",
        "ISO-L-DAH",
        "ISO-L-DAJ",
        "L-DAA",
        "L-DAB",
        "L-DAG",
        "L-DAH",
        "L-DAJ"
      ],
      "title": "ISO 6743-3 family D (air-compressor lubricants)",
      "text": "ISO 6743-3:2003 classifies compressor lubricants as family D. A product is written ISO-L-DAH 68 (or L-DAH 68): the number is the ISO 3448 viscosity grade. Clause 3.2 note: the first letter D identifies the family; the second and third letters have no meaning on their own. From Table 1: DAA and DAB are for reciprocating compressors (crosshead and trunk piston) or rotary drip-feed (vane) machines — DAA normal duty, typically highly refined mineral oils (may be semi- or fully synthetic); DAB severe duty, typically specially formulated semi- or fully synthetic fluids (may be specially formulated highly refined mineral oils). DAG, DAH and DAJ are for oil-flooded rotary vane and screw compressors, split by lubricant drain cycle: DAG ≤ 2 000 h (mineral oils, may be highly refined); DAH more than 2 000 h and up to 4 000 h (normally specially formulated highly refined mineral oils or semi-synthetic fluids); DAJ more than 4 000 h (normally specially formulated semi- or fully synthetic fluids).",
      "sources": [
        "iso67433"
      ]
    },
    {
      "id": "vi",
      "keys": [
        "VI",
        "viscosity index"
      ],
      "title": "Viscosity index (VI)",
      "text": "A measure of how little the viscosity changes with temperature (ISO 2909). A higher VI oil thins out less as it heats up. Standard mineral industrial oils are often around VI 95–105; HVLP hydraulic oils are formulated for a higher VI.",
      "sources": [
        "iso3448",
        "din51524"
      ]
    }
  ];

  const isoVg = [
    {
      "vg": 2,
      "mid": 2.2,
      "min": 1.98,
      "max": 2.42
    },
    {
      "vg": 3,
      "mid": 3.2,
      "min": 2.88,
      "max": 3.52
    },
    {
      "vg": 5,
      "mid": 4.6,
      "min": 4.14,
      "max": 5.06
    },
    {
      "vg": 7,
      "mid": 6.8,
      "min": 6.12,
      "max": 7.48
    },
    {
      "vg": 10,
      "mid": 10,
      "min": 9,
      "max": 11
    },
    {
      "vg": 15,
      "mid": 15,
      "min": 13.5,
      "max": 16.5
    },
    {
      "vg": 22,
      "mid": 22,
      "min": 19.8,
      "max": 24.2
    },
    {
      "vg": 32,
      "mid": 32,
      "min": 28.8,
      "max": 35.2
    },
    {
      "vg": 46,
      "mid": 46,
      "min": 41.4,
      "max": 50.6
    },
    {
      "vg": 68,
      "mid": 68,
      "min": 61.2,
      "max": 74.8
    },
    {
      "vg": 100,
      "mid": 100,
      "min": 90,
      "max": 110
    },
    {
      "vg": 150,
      "mid": 150,
      "min": 135,
      "max": 165
    },
    {
      "vg": 220,
      "mid": 220,
      "min": 198,
      "max": 242
    },
    {
      "vg": 320,
      "mid": 320,
      "min": 288,
      "max": 352
    },
    {
      "vg": 460,
      "mid": 460,
      "min": 414,
      "max": 506
    },
    {
      "vg": 680,
      "mid": 680,
      "min": 612,
      "max": 748
    },
    {
      "vg": 1000,
      "mid": 1000,
      "min": 900,
      "max": 1100
    },
    {
      "vg": 1500,
      "mid": 1500,
      "min": 1350,
      "max": 1650
    }
  ];

  const agma = [
    {
      "number": 0,
      "isoVg": 32,
      "ep": null
    },
    {
      "number": 1,
      "isoVg": 46,
      "ep": null
    },
    {
      "number": 2,
      "isoVg": 68,
      "ep": "2 EP"
    },
    {
      "number": 3,
      "isoVg": 100,
      "ep": "3 EP"
    },
    {
      "number": 4,
      "isoVg": 150,
      "ep": "4 EP"
    },
    {
      "number": 5,
      "isoVg": 220,
      "ep": "5 EP"
    },
    {
      "number": 6,
      "isoVg": 320,
      "ep": "6 EP"
    },
    {
      "number": 7,
      "isoVg": 460,
      "ep": "7 EP"
    },
    {
      "number": 8,
      "isoVg": 680,
      "ep": "8 EP"
    },
    {
      "number": "8A",
      "isoVg": 1000,
      "ep": "8A EP"
    }
  ];

  const saeGear = [
    {
      "grade": "70W",
      "brookfieldMaxC": -55,
      "vis100Min": 4.1,
      "vis100Max": null
    },
    {
      "grade": "75W",
      "brookfieldMaxC": -40,
      "vis100Min": 4.1,
      "vis100Max": null
    },
    {
      "grade": "80W",
      "brookfieldMaxC": -26,
      "vis100Min": 7,
      "vis100Max": null
    },
    {
      "grade": "85W",
      "brookfieldMaxC": -12,
      "vis100Min": 11,
      "vis100Max": null
    },
    {
      "grade": "80",
      "brookfieldMaxC": null,
      "vis100Min": 7,
      "vis100Max": 11
    },
    {
      "grade": "85",
      "brookfieldMaxC": null,
      "vis100Min": 11,
      "vis100Max": 13.5
    },
    {
      "grade": "90",
      "brookfieldMaxC": null,
      "vis100Min": 13.5,
      "vis100Max": 18.5
    },
    {
      "grade": "110",
      "brookfieldMaxC": null,
      "vis100Min": 18.5,
      "vis100Max": 24,
      "unverified": "110 is in later SAE J306 editions; confirm against the current standard if it matters."
    },
    {
      "grade": "140",
      "brookfieldMaxC": null,
      "vis100Min": 24,
      "vis100Max": 32.5
    },
    {
      "grade": "190",
      "brookfieldMaxC": null,
      "vis100Min": 32.5,
      "vis100Max": 41,
      "unverified": "190 is in later SAE J306 editions; confirm against the current standard if it matters."
    },
    {
      "grade": "250",
      "brookfieldMaxC": null,
      "vis100Min": 41,
      "vis100Max": null
    }
  ];

  const saeIsoApprox = [
    {
      "sae": "75W",
      "isoApprox": [
        22,
        32
      ],
      "note": "W-grades are defined by low-temperature flow, not by a 40 °C viscosity. Overlap is rough."
    },
    {
      "sae": "80W",
      "isoApprox": [
        46,
        68,
        100
      ],
      "note": "W-grades are defined by low-temperature flow, not by a 40 °C viscosity. Overlap is rough."
    },
    {
      "sae": "85W",
      "isoApprox": [
        150
      ],
      "note": "W-grades are defined by low-temperature flow, not by a 40 °C viscosity. Overlap is rough."
    },
    {
      "sae": "80",
      "isoApprox": [
        46,
        68
      ],
      "note": "SAE 80 is 7–11 cSt at 100 °C."
    },
    {
      "sae": "90",
      "isoApprox": [
        150,
        220
      ],
      "note": "SAE 90 is 13.5–18.5 cSt at 100 °C. ISO 150 typ. ~14.5–14.7; ISO 220 typ. ~18.7–19.4 sits at the top of the SAE 90 band (Shell Omala S2 GX 220 is 19.4, just above 18.5)."
    },
    {
      "sae": "140",
      "isoApprox": [
        320,
        460
      ],
      "note": "SAE 140 is 24–32.5 cSt at 100 °C. ISO 320 typ. ~24.0–24.1; ISO 460 typ. ~30.5."
    },
    {
      "sae": "250",
      "isoApprox": [
        1000,
        1500
      ],
      "note": "Very approximate."
    }
  ];

  const nlgi = [
    {
      "grade": "000",
      "penMin": 445,
      "penMax": 475,
      "feel": "Very fluid",
      "use": "Centralised systems and enclosed gears that specify a fluid grease."
    },
    {
      "grade": "00",
      "penMin": 400,
      "penMax": 430,
      "feel": "Fluid",
      "use": "Centralised systems and some gearbox greases."
    },
    {
      "grade": "0",
      "penMin": 355,
      "penMax": 385,
      "feel": "Semi-fluid",
      "use": "Centralised lubrication and cold-weather grease systems."
    },
    {
      "grade": "1",
      "penMin": 310,
      "penMax": 340,
      "feel": "Very soft",
      "use": "Centralised systems and low-temperature or oscillating bearings."
    },
    {
      "grade": "2",
      "penMin": 265,
      "penMax": 295,
      "feel": "Soft",
      "use": "The usual multi-purpose rolling-bearing grease in industry."
    },
    {
      "grade": "3",
      "penMin": 220,
      "penMax": 250,
      "feel": "Firm",
      "use": "Larger bearings, vertical shafts, or where a stiffer grease is specified (e.g. SKF LGMT 3)."
    },
    {
      "grade": "4",
      "penMin": 175,
      "penMax": 205,
      "feel": "Moderately hard",
      "use": "Special applications; not a general bearing grease."
    },
    {
      "grade": "5",
      "penMin": 130,
      "penMax": 160,
      "feel": "Hard",
      "use": "Rare in modern plant."
    },
    {
      "grade": "6",
      "penMin": 85,
      "penMax": 115,
      "feel": "Very hard (block grease)",
      "use": "Block or brick greases; not for a grease gun."
    }
  ];

  const din51502temp = [
    {
      "letter": "C",
      "maxC": 60,
      "water": "Good water resistance (DIN 51807-1 rating 0-40 or 1-40)"
    },
    {
      "letter": "D",
      "maxC": 60,
      "water": "Poorer water resistance (rating 2-40 or 3-40)"
    },
    {
      "letter": "E",
      "maxC": 80,
      "water": "Good water resistance (0-40 or 1-40)"
    },
    {
      "letter": "F",
      "maxC": 80,
      "water": "Poorer water resistance (2-40 or 3-40)"
    },
    {
      "letter": "G",
      "maxC": 100,
      "water": "Good water resistance (0-40 or 1-40)"
    },
    {
      "letter": "H",
      "maxC": 100,
      "water": "Poorer water resistance (2-40 or 3-40)"
    },
    {
      "letter": "K",
      "maxC": 120,
      "water": "Good water resistance (0-40 or 1-40)"
    },
    {
      "letter": "M",
      "maxC": 120,
      "water": "Poorer water resistance (2-40 or 3-40)"
    },
    {
      "letter": "N",
      "maxC": 140,
      "water": "Water behaviour by agreement"
    },
    {
      "letter": "P",
      "maxC": 160,
      "water": "Water behaviour by agreement"
    },
    {
      "letter": "R",
      "maxC": 180,
      "water": "Water behaviour by agreement"
    },
    {
      "letter": "S",
      "maxC": 200,
      "water": "Water behaviour by agreement"
    },
    {
      "letter": "T",
      "maxC": 220,
      "water": "Water behaviour by agreement"
    },
    {
      "letter": "U",
      "maxC": 240,
      "water": "Upper temperature above 240 °C; water behaviour by agreement"
    }
  ];

  const thickeners = [
    {
      "id": "lithium",
      "name": "Lithium soap",
      "note": "The most common multi-purpose industrial thickener (e.g. Shell Gadus S2 V220, SKF LGMT 2, LGEP 2)."
    },
    {
      "id": "calcium",
      "name": "Calcium soap",
      "note": "Good water resistance; traditionally limited high-temperature capability."
    },
    {
      "id": "sodium",
      "name": "Sodium soap",
      "note": "Older type; poor water resistance. Rare in new UK plant greases."
    },
    {
      "id": "lithiumComplex",
      "name": "Lithium complex",
      "note": "Higher dropping point than plain lithium (e.g. SKF LGWA 2, Mobilgrease XHP). A common 'upgraded' EP grease."
    },
    {
      "id": "calciumComplex",
      "name": "Calcium complex",
      "note": "Good water and temperature resistance."
    },
    {
      "id": "sodiumComplex",
      "name": "Sodium complex",
      "note": "Uncommon in current UK general-purpose greases."
    },
    {
      "id": "bariumComplex",
      "name": "Barium complex",
      "note": "Specialist; check safety data (barium)."
    },
    {
      "id": "aluminiumComplex",
      "name": "Aluminium complex",
      "note": "Often used in food-grade greases (e.g. SKF LGFP 2)."
    },
    {
      "id": "clay",
      "name": "Clay (bentonite)",
      "note": "Non-melt thickener for high temperature. Compatibility with soap greases is poor — clean out fully."
    },
    {
      "id": "polyurea",
      "name": "Common polyurea",
      "note": "Often used in electric-motor greases. SKF's chart treats 'common polyurea' as incompatible with lithium complex. See the LGHP 2 footnote."
    },
    {
      "id": "calciumSulfonate",
      "name": "Calcium sulphonate complex",
      "note": "Good in wet, heavily loaded or vibrating applications. Generally a compatible thickener on the SKF chart."
    }
  ];

  const compatIds = [
    "lithium",
    "calcium",
    "sodium",
    "lithiumComplex",
    "calciumComplex",
    "sodiumComplex",
    "bariumComplex",
    "aluminiumComplex",
    "clay",
    "polyurea",
    "calciumSulfonate"
  ];

  const compat = {
    "lithium": {
      "lithium": "+",
      "calcium": "test",
      "sodium": "-",
      "lithiumComplex": "+",
      "calciumComplex": "-",
      "sodiumComplex": "test",
      "bariumComplex": "test",
      "aluminiumComplex": "-",
      "clay": "test",
      "polyurea": "test",
      "calciumSulfonate": "+"
    },
    "calcium": {
      "lithium": "test",
      "calcium": "+",
      "sodium": "test",
      "lithiumComplex": "+",
      "calciumComplex": "-",
      "sodiumComplex": "test",
      "bariumComplex": "test",
      "aluminiumComplex": "-",
      "clay": "test",
      "polyurea": "test",
      "calciumSulfonate": "+"
    },
    "sodium": {
      "lithium": "-",
      "calcium": "test",
      "sodium": "+",
      "lithiumComplex": "test",
      "calciumComplex": "test",
      "sodiumComplex": "+",
      "bariumComplex": "+",
      "aluminiumComplex": "-",
      "clay": "test",
      "polyurea": "test",
      "calciumSulfonate": "-"
    },
    "lithiumComplex": {
      "lithium": "+",
      "calcium": "+",
      "sodium": "test",
      "lithiumComplex": "+",
      "calciumComplex": "+",
      "sodiumComplex": "test",
      "bariumComplex": "test",
      "aluminiumComplex": "+",
      "clay": "-",
      "polyurea": "-",
      "calciumSulfonate": "+"
    },
    "calciumComplex": {
      "lithium": "-",
      "calcium": "-",
      "sodium": "test",
      "lithiumComplex": "+",
      "calciumComplex": "+",
      "sodiumComplex": "test",
      "bariumComplex": "-",
      "aluminiumComplex": "test",
      "clay": "test",
      "polyurea": "+",
      "calciumSulfonate": "+"
    },
    "sodiumComplex": {
      "lithium": "test",
      "calcium": "test",
      "sodium": "+",
      "lithiumComplex": "test",
      "calciumComplex": "test",
      "sodiumComplex": "+",
      "bariumComplex": "+",
      "aluminiumComplex": "-",
      "clay": "-",
      "polyurea": "test",
      "calciumSulfonate": "test"
    },
    "bariumComplex": {
      "lithium": "test",
      "calcium": "test",
      "sodium": "+",
      "lithiumComplex": "test",
      "calciumComplex": "-",
      "sodiumComplex": "+",
      "bariumComplex": "+",
      "aluminiumComplex": "+",
      "clay": "test",
      "polyurea": "test",
      "calciumSulfonate": "test"
    },
    "aluminiumComplex": {
      "lithium": "-",
      "calcium": "-",
      "sodium": "-",
      "lithiumComplex": "+",
      "calciumComplex": "test",
      "sodiumComplex": "-",
      "bariumComplex": "+",
      "aluminiumComplex": "+",
      "clay": "-",
      "polyurea": "test",
      "calciumSulfonate": "-"
    },
    "clay": {
      "lithium": "test",
      "calcium": "test",
      "sodium": "test",
      "lithiumComplex": "-",
      "calciumComplex": "test",
      "sodiumComplex": "-",
      "bariumComplex": "test",
      "aluminiumComplex": "-",
      "clay": "+",
      "polyurea": "test",
      "calciumSulfonate": "-"
    },
    "polyurea": {
      "lithium": "test",
      "calcium": "test",
      "sodium": "test",
      "lithiumComplex": "-",
      "calciumComplex": "+",
      "sodiumComplex": "test",
      "bariumComplex": "test",
      "aluminiumComplex": "test",
      "clay": "test",
      "polyurea": "+",
      "calciumSulfonate": "+"
    },
    "calciumSulfonate": {
      "lithium": "+",
      "calcium": "+",
      "sodium": "-",
      "lithiumComplex": "+",
      "calciumComplex": "+",
      "sodiumComplex": "test",
      "bariumComplex": "test",
      "aluminiumComplex": "-",
      "clay": "-",
      "polyurea": "+",
      "calciumSulfonate": "+"
    }
  };

  const products = [
    {
      "id": "omala-s2-gx-220",
      "brand": "Shell",
      "name": "Omala S2 GX 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [
        "CLP 220",
        "CLPX"
      ],
      "isoSpec": [
        "ISO 12925-1 CKC",
        "ISO 12925-1 CKD",
        "ISO 12925-1 CKSMP",
        "AGMA 9005-F16"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 220,
      "vis100": 19.4,
      "vi": 98,
      "pourC": -18,
      "flashC": 240,
      "flashNote": "COC, greater than 240 °C",
      "density15": 899,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 100,
      "tempNote": "Data sheet cites extended oil life at bulk oil temperatures up to 100 °C.",
      "wras": null,
      "nsf": null,
      "use": "Enclosed industrial gearboxes with steel-on-steel spur, helical or planetary gears, including highly loaded splash or forced-circulation systems. Also used for some oil-lubricated bearings. Not the Shell recommendation for worm wheels (see Omala S4 WE / S1 W / Morlina S4 B on the same data sheet).",
      "sources": [
        "omalaS2GX220"
      ],
      "ukCommon": true
    },
    {
      "id": "mobilgear-600-xp-220",
      "brand": "Mobil",
      "name": "Mobilgear 600 XP 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [
        "CLP 220"
      ],
      "isoSpec": [
        "DIN 51517-3"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 220,
      "vis100": 19,
      "vi": 97,
      "pourC": -18,
      "flashC": 240,
      "density15": 890,
      "densityUnit": "kg/m3",
      "densityNote": "Data sheet 0.89 kg/l at 15.6 °C.",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Enclosed industrial gearboxes requiring a DIN 51517-3 CLP ISO VG 220 oil. Typical UK counterpart to CLP 220 specifications.",
      "sources": [
        "mobilgear600xp"
      ],
      "ukCommon": true
    },
    {
      "id": "alpha-sp-220",
      "brand": "Castrol",
      "name": "Alpha SP 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [
        "CLP 220"
      ],
      "isoSpec": [
        "DIN 51517 Part 3",
        "AGMA 9005-E02"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 220,
      "vis100": 18.7,
      "vi": 95,
      "viNote": "Data sheet VI >95.",
      "pourC": -15,
      "flashC": 225,
      "density15": 890,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Enclosed industrial gears requiring a CLP 220 oil. The Alpha SP range is classified DIN 51517 Part 3 CLP; the 2019 data sheet also cites Siemens MD Rev 13 for Flender units on VG 150–680.",
      "sources": [
        "alphaSP"
      ],
      "ukCommon": true
    },
    {
      "id": "tellus-s2-mx-46",
      "brand": "Shell",
      "name": "Tellus S2 MX 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [
        "HLP 46"
      ],
      "isoSpec": [
        "ISO 11158 HM",
        "DIN 51524 Part 2 HLP"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 46,
      "vis100": 6.9,
      "vi": 105,
      "pourC": -30,
      "flashC": 230,
      "density15": 856,
      "densityUnit": "kg/m3",
      "densityNote": "Data sheet 0.856 kg/l at 15 °C.",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Industrial hydraulic systems that specify an ISO HM / DIN HLP 46 anti-wear oil. Compatible with most other mineral hydraulic oils; do not mix with environmentally acceptable or fire-resistant fluids (Shell data sheet).",
      "sources": [
        "tellusS2MX46"
      ],
      "ukCommon": true
    },
    {
      "id": "hyspin-aws-46",
      "brand": "Castrol",
      "name": "Hyspin AWS 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [
        "HLP 46"
      ],
      "isoSpec": [
        "DIN 51524 Part 2",
        "ISO 11158 HM",
        "ISO 6743/4 HM"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 46,
      "vis100": 6.7,
      "vi": 95,
      "viNote": "Data sheet VI >95.",
      "pourC": -24,
      "flashC": 215,
      "density15": 880,
      "densityUnit": "kg/m3",
      "densityNote": "Data sheet 0.880 g/ml at 15 °C.",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Industrial hydraulic systems requiring anti-wear HLP / HM 46, including systems with lightly loaded gears, variable-speed units and bearings (Castrol data sheet).",
      "sources": [
        "hyspinAWS"
      ],
      "ukCommon": true
    },
    {
      "id": "gadus-s2-v220-2",
      "brand": "Shell",
      "name": "Gadus S2 V220 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [],
      "isoSpec": [],
      "thickener": "lithium",
      "baseOil": "mineral",
      "vis40": 220,
      "vis100": 19,
      "vi": null,
      "pourC": null,
      "flashC": null,
      "dropPointC": 180,
      "penetration": "265-295",
      "fourBallWeldKg": 315,
      "tempMin": -20,
      "tempMax": 130,
      "wras": null,
      "nsf": null,
      "use": "Multi-purpose EP grease for heavy-duty plain and rolling bearings, including shock load and wet conditions. Formerly sold as Shell Alvania EP(LF) 2 and Shell Retinax EP 2. Keep away from hydraulic-brake rubber components (Shell data sheet).",
      "sources": [
        "gadusS2V220"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lgmt-2",
      "brand": "SKF",
      "name": "LGMT 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "K2K-30"
      ],
      "isoSpec": [
        "DIN 51825 K2K-30"
      ],
      "thickener": "lithium",
      "baseOil": "mineral",
      "vis40": 110,
      "vis100": null,
      "dropPointC": 180,
      "dropPointNote": "DIN ISO 2176, greater than 180 °C.",
      "tempMin": -30,
      "tempMax": 120,
      "wras": null,
      "nsf": null,
      "use": "SKF general-purpose industrial and automotive grease. Catalogue examples: conveyors, fans and small electric motors. Medium temperature / medium speed on the SKF selection chart.",
      "sources": [
        "skfGreases"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lgmt-3",
      "brand": "SKF",
      "name": "LGMT 3",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "3",
      "din": [
        "K3K-30"
      ],
      "isoSpec": [
        "DIN 51825 K3K-30"
      ],
      "thickener": "lithium",
      "baseOil": "mineral",
      "vis40": 125,
      "dropPointC": 180,
      "dropPointNote": "DIN ISO 2176, greater than 180 °C.",
      "tempMin": -30,
      "tempMax": 120,
      "wras": null,
      "nsf": null,
      "use": "Firmlier general-purpose SKF grease (NLGI 3). Catalogue examples: bearings with bore over 100 mm, vertical shafts or outer-ring rotation, and vehicle wheel bearings.",
      "sources": [
        "skfGreases"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lgep-2",
      "brand": "SKF",
      "name": "LGEP 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "KP2G-20"
      ],
      "isoSpec": [
        "DIN 51825 KP2G-20"
      ],
      "thickener": "lithium",
      "baseOil": "mineral",
      "vis40": 200,
      "dropPointC": 180,
      "dropPointNote": "DIN ISO 2176, greater than 180 °C.",
      "tempMin": -20,
      "tempMax": 110,
      "wras": null,
      "nsf": null,
      "use": "SKF extreme-pressure grease for heavy machinery and vibrating screens, forming and press sections, and steel-industry work-roll bearings. High load, low-to-medium speed on the SKF chart.",
      "sources": [
        "skfGreases"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lgwa-2",
      "brand": "SKF",
      "name": "LGWA 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "KP2N-30"
      ],
      "isoSpec": [
        "DIN 51825 KP2N-30"
      ],
      "thickener": "lithiumComplex",
      "baseOil": "mineral",
      "vis40": 185,
      "dropPointC": 250,
      "dropPointNote": "DIN ISO 2176, greater than 250 °C.",
      "tempMin": -30,
      "tempMax": 140,
      "wras": null,
      "nsf": null,
      "use": "Wide-temperature EP lithium-complex grease. Catalogue examples include vehicle wheel bearings and washing machines. Low-to-high speed on the SKF chart.",
      "sources": [
        "skfGreases"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lghp-2",
      "brand": "SKF",
      "name": "LGHP 2",
      "kind": "motor-grease",
      "isoVg": null,
      "nlgi": "2-3",
      "din": [
        "K2N-40"
      ],
      "isoSpec": [
        "DIN 51825 K2N-40"
      ],
      "thickener": "diurea",
      "thickenerNote": "Di-urea, not 'common polyurea'. SKF has tested LGHP 2 as compatible with lithium and lithium-complex greases, unlike common polyurea on the compatibility chart.",
      "baseOil": "mineral",
      "vis40": 96,
      "vis100": 10.5,
      "dropPointC": 240,
      "dropPointNote": "DIN ISO 2176, greater than 240 °C.",
      "penetration": "245-275",
      "tempMin": -40,
      "tempMax": 150,
      "wras": null,
      "nsf": null,
      "use": "SKF high-performance, high-temperature bearing grease, widely used for electric-motor bearings. Blue in colour in the SKF table.",
      "sources": [
        "skfGreases",
        "skfCompat"
      ],
      "ukCommon": true
    },
    {
      "id": "skf-lgfp-2",
      "brand": "SKF",
      "name": "LGFP 2",
      "kind": "food-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "K2G-20"
      ],
      "isoSpec": [
        "DIN 51825 K2G-20"
      ],
      "thickener": "aluminiumComplex",
      "baseOil": "medical white oil",
      "vis40": 150,
      "dropPointC": 250,
      "dropPointNote": "DIN ISO 2176, greater than 250 °C.",
      "tempMin": -20,
      "tempMax": 110,
      "wras": null,
      "nsf": null,
      "nsfNote": "SKF describes this as a food-compatible grease. An NSF registration number was not found under the exact name 'LGFP 2' in the 28 Nov 2026 White Book extract, so it is not flagged H1 here. Confirm the current NSF listing before use in a food plant.",
      "foodCompatible": true,
      "use": "SKF food-compatible grease (aluminium complex / medical white oil). Catalogue example: wrapping machines. Treat as a food-plant candidate only after checking the current NSF listing — it is not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "skfGreases",
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "cassida-gl-220",
      "brand": "Fuchs Cassida",
      "name": "Cassida Fluid GL 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": null,
      "baseOilNote": "Food-grade gear oil; see the current Fuchs Cassida data sheet for the base-oil type.",
      "wras": null,
      "nsf": {
        "num": "144690",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": "Fuchs Lubricants Germany GmbH",
        "also": "Also listed as 144843 (Bremer & Leguil GmbH)."
      },
      "use": "NSF H1 gear oil, ISO VG 220, for enclosed gears in food and beverage plants where incidental food contact is possible. Not WRAS-listed in the 28 Nov 2026 extract — H1 is not a drinking-water approval.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "cassida-hf-46",
      "brand": "Fuchs Cassida",
      "name": "Cassida Fluid HF 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": null,
      "wras": null,
      "nsf": {
        "num": "144698",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": "Fuchs Lubricants Germany GmbH",
        "also": "Also listed as 144855 (Bremer & Leguil GmbH)."
      },
      "use": "NSF H1 hydraulic oil, ISO VG 46, for food-plant hydraulics. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "cassida-rls-2",
      "brand": "Fuchs Cassida",
      "name": "Cassida Grease RLS 2",
      "kind": "food-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": null,
      "wras": null,
      "nsf": {
        "num": "144707",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": "Fuchs Lubricants Germany GmbH",
        "also": "Also listed as 144874 (Bremer & Leguil GmbH)."
      },
      "use": "NSF H1 NLGI 2 grease for food-plant bearings. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true,
      "foodCompatible": true
    },
    {
      "id": "cassida-md-2",
      "brand": "Fuchs Cassida",
      "name": "Cassida Grease MD 2",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": "silicone",
      "wras": {
        "num": "251055028",
        "exp": "31/10/2030",
        "holder": "FUCHS LUBRICANTS GERMANY GmbH.",
        "desc": "White coloured (opaque), silicone grease. For use with water up to 85 °C."
      },
      "nsf": {
        "num": "144806",
        "categories": [
          "H1"
        ],
        "holder": "Fuchs Lubricants Germany GmbH",
        "also": "Also listed as 144885 (Bremer & Leguil GmbH)."
      },
      "tempMaxWaterC": 85,
      "use": "One of the few products in this catalogue that is both NSF H1 and WRAS-approved (approval 251055028, water up to 85 °C, expires 31 Oct 2030). WRAS describes it as a white opaque silicone grease. Suitable where a food-grade or drinking-water-contact grease is required, subject to the current listings and the maker's data sheet.",
      "sources": [
        "wrasDir",
        "nsfWhite"
      ],
      "ukCommon": true,
      "foodCompatible": true
    },
    {
      "id": "optileb-gt-220",
      "brand": "Castrol",
      "name": "Optileb GT 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "wras": null,
      "nsf": {
        "num": "134148",
        "categories": [
          "H1"
        ],
        "holder": null
      },
      "use": "NSF H1 gear oil, ISO VG 220, Castrol's food-grade counterpart to a CLP 220 industrial gear oil. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "optileb-hy-46",
      "brand": "Castrol",
      "name": "Optileb HY 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "wras": null,
      "nsf": {
        "num": "134152",
        "categories": [
          "H1"
        ],
        "holder": null
      },
      "use": "NSF H1 hydraulic oil, ISO VG 46. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "optileb-gr-823-2",
      "brand": "Castrol",
      "name": "Optileb GR 823-2",
      "kind": "food-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [],
      "isoSpec": [],
      "wras": null,
      "nsf": {
        "num": "125521",
        "categories": [
          "H1"
        ],
        "holder": null
      },
      "use": "NSF H1 NLGI 2 food-grade grease. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true,
      "foodCompatible": true
    },
    {
      "id": "shc-cibus-220",
      "brand": "Mobil",
      "name": "SHC Cibus 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "wras": null,
      "nsf": {
        "num": "141503",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": null
      },
      "use": "NSF H1 ISO VG 220 oil in Mobil's food-grade SHC Cibus range (used for gears and other ISO VG 220 duties in food plants — confirm the current data sheet for the exact application). Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "shc-cibus-46",
      "brand": "Mobil",
      "name": "SHC Cibus 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "wras": null,
      "nsf": {
        "num": "141498",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": null
      },
      "use": "NSF H1 ISO VG 46 oil in Mobil's food-grade SHC Cibus range. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "foodlube-hi-torque-220",
      "brand": "Rocol",
      "name": "FOODLUBE Hi-Torque 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "wras": null,
      "nsf": {
        "num": "144615",
        "categories": [
          "H1"
        ],
        "holder": null,
        "also": "Also listed as FOODLUBE® Hi-Torque 220, 122185-range under Rocol Lubricants in some White Book entries."
      },
      "use": "UK-made Rocol NSF H1 gear oil, ISO VG 220. Not WRAS-listed in the 28 Nov 2026 extract (Rocol's WRAS listings are SAPPHIRE Aqua-Sil / Aqua Hi-Load and SAPPHIRE Endure).",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "foodlube-hi-power-46",
      "brand": "Rocol",
      "name": "FOODLUBE Hi-Power 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "wras": null,
      "nsf": {
        "num": "144610",
        "categories": [
          "H1"
        ],
        "holder": null
      },
      "use": "Rocol NSF H1 hydraulic / circulating oil, ISO VG 46. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "foodlube-universal-2",
      "brand": "Rocol",
      "name": "FOODLUBE Universal 2",
      "kind": "food-grease",
      "isoVg": null,
      "nlgi": "2",
      "wras": null,
      "nsf": {
        "num": "160806",
        "categories": [
          "H1",
          "21469"
        ],
        "holder": "ITW CHEMICAL PRODUCTS LTDA",
        "note": "White Book entry read under ROCOL FOODLUBE UNIVERSAL 2. Confirm the current UK listing number on the NSF site or the Rocol data sheet before audit use."
      },
      "use": "Rocol NSF H1 multi-purpose NLGI 2 food grease, widely stocked in the UK. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true,
      "foodCompatible": true
    },
    {
      "id": "sapphire-aqua-sil",
      "brand": "Rocol",
      "name": "SAPPHIRE Aqua-Sil (and Aqua Hi-Load)",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": null,
      "thickener": null,
      "baseOil": "silicone",
      "wras": {
        "num": "2208582",
        "exp": "31/08/2027",
        "holder": "ROCOL, A Division of ITW Limited",
        "desc": "'Sapphire Aqua Sil' (translucent, white) and 'Sapphire Aqua Hi Load' (grey). Silicone oil based lubricants. For use with water up to 85 °C."
      },
      "nsf": null,
      "tempMaxWaterC": 85,
      "use": "WRAS-approved Rocol silicone lubricants for water-industry fittings, water up to 85 °C (approval 2208582, expires 31 Aug 2027). Aqua-Sil is the white translucent grade; Aqua Hi-Load is the grey grade on the same approval. Not found as NSF H1 under these names in the 28 Nov 2026 extract.",
      "sources": [
        "wrasDir",
        "nsfWhite"
      ],
      "ukCommon": true
    },
    {
      "id": "sapphire-endure",
      "brand": "Rocol",
      "name": "SAPPHIRE Endure Bearing Grease",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": null,
      "wras": {
        "num": "240855032",
        "exp": "31/08/2029",
        "holder": "ITW Rocol",
        "desc": "White coloured grease. For use with water up to 85 °C."
      },
      "nsf": null,
      "tempMaxWaterC": 85,
      "use": "WRAS-approved Rocol bearing grease (approval 240855032, water up to 85 °C, expires 31 Aug 2029). Check the current Rocol data sheet for NLGI grade, thickener and whether it is also NSF registered — it was not flagged H1 from the 28 Nov 2026 White Book extract under this exact name.",
      "sources": [
        "wrasDir",
        "nsfWhite"
      ],
      "ukCommon": true
    },
    {
      "id": "molykote-111",
      "brand": "MOLYKOTE (DuPont)",
      "name": "MOLYKOTE 111 (and 7508)",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": null,
      "thickener": null,
      "baseOil": "silicone",
      "wras": {
        "num": "2208504",
        "exp": "31/08/2027",
        "holder": "DuPont Specialty Products GmbH",
        "desc": "Molykote 111 & Molykote 7508. Translucent white silicone greases. For use with water up to 85 °C."
      },
      "nsf": null,
      "nsfNote": "A White Book H1 entry under the exact name 'Molykote 111' was not identified in the 28 Nov 2026 extract, so it is not flagged H1 here. It is widely used on potable-water valves and elastomers; confirm any NSF or EN 14814 claim on the current DuPont TDS.",
      "tempMaxWaterC": 85,
      "use": "The classic WRAS-approved silicone valve and tap grease in UK water work (approval 2208504, with Molykote 7508, water up to 85 °C, expires 31 Aug 2027). For seals, O-rings, tap and valve stems — not a substitute for a rolling-bearing EP grease.",
      "sources": [
        "wrasDir",
        "nsfWhite"
      ],
      "ukCommon": true
    },
    {
      "id": "molykote-g5511",
      "brand": "MOLYKOTE",
      "name": "MOLYKOTE G-5511",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": null,
      "baseOil": "silicone",
      "wras": {
        "num": "250755020",
        "exp": "31/07/2030",
        "holder": "Specialty Electronic Materials Switzerland GmbH.",
        "desc": "White coloured (opaque), silicone based grease. For use with water up to 85 °C."
      },
      "nsf": null,
      "tempMaxWaterC": 85,
      "use": "WRAS-approved silicone grease (approval 250755020, water up to 85 °C, expires 31 Jul 2030).",
      "sources": [
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "unisilkon-l250l",
      "brand": "Klüber",
      "name": "UNISILKON L 250 L",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": null,
      "baseOil": "silicone",
      "wras": {
        "num": "250355003",
        "exp": "31/03/2030",
        "holder": "Klüber Lubrication München GmbH & Co. KG",
        "desc": "White coloured (opaque) lubricant grease. For use with water up to 85 °C."
      },
      "nsf": null,
      "tempMaxWaterC": 85,
      "use": "WRAS-approved Klüber silicone grease (approval 250355003, water up to 85 °C, expires 31 Mar 2030). Klüber also has several other Unisilkon and Klüberbeta WRAS listings in section 5160 — see the WRAS directory tab.",
      "sources": [
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "protean-silicone",
      "brand": "Tygris / Protean",
      "name": "PROTEAN Silicone Paste",
      "kind": "valve-grease",
      "isoVg": null,
      "nlgi": null,
      "baseOil": "silicone",
      "wras": {
        "num": "2302561",
        "exp": "29/02/2028",
        "holder": "Tygris Ltd.",
        "desc": "White coloured (translucent) silicone grease. For use with water up to 65 °C."
      },
      "nsf": null,
      "tempMaxWaterC": 65,
      "use": "WRAS-approved silicone paste (approval 2302561, water up to 65 °C — note the lower water-temperature limit than many 85 °C approvals — expires 29 Feb 2028). The wider Protean range is NSF H1 for food plant (Classic 2, Gear 220, etc.) but those food grades are separate listings, not this WRAS paste.",
      "sources": [
        "wrasDir",
        "nsfWhite"
      ],
      "ukCommon": true
    },
    {
      "id": "protean-classic-2",
      "brand": "Tygris / Protean",
      "name": "PROTEAN Classic 2",
      "kind": "food-grease",
      "isoVg": null,
      "nlgi": "2",
      "wras": null,
      "nsf": {
        "num": "154136",
        "categories": [
          "H1"
        ],
        "holder": "TYGRIS Ltd."
      },
      "use": "UK NSF H1 NLGI 2 food grease. Not WRAS-listed in the 28 Nov 2026 extract (the WRAS Tygris product is PROTEAN Silicone Paste).",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true,
      "foodCompatible": true
    },
    {
      "id": "protean-gear-220",
      "brand": "Tygris / Protean",
      "name": "PROTEAN Gear 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "wras": null,
      "nsf": {
        "num": "162771",
        "categories": [
          "H1"
        ],
        "holder": "TYGRIS Ltd."
      },
      "use": "UK NSF H1 ISO VG 220 gear oil. Not WRAS-listed in the 28 Nov 2026 extract.",
      "sources": [
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "airforce-2000-68",
      "brand": "Morris Lubricants",
      "name": "Airforce 2000 ISO VG 68",
      "kind": "compressor-oil",
      "isoVg": 68,
      "nlgi": null,
      "din": [
        "VBL"
      ],
      "isoSpec": [
        "ISO 6743-3 DAH",
        "Hydrovane DTP-1"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 67.8,
      "vis100": 9.3,
      "vi": 110,
      "pourC": -39,
      "flashC": 210,
      "flashNote": "closed flash",
      "density15": 865,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 90,
      "tempNote": "The TDS says the 2 000 hour design life holds only if bulk oil stays at or below 90 °C and ambient at or below 35 °C; change the oil more often if either is exceeded.",
      "wras": null,
      "nsf": null,
      "use": "Rotary-vane compressor oil, developed for Hydrovane and similar vane compressors. Meets Hydrovane DTP-1. DIN 51506 VBL and ISO 6743-3 DAH. Typical UK parts: ASE005 (4 × 5 L, July 2024 brochure), ASE025 (25 L) and ASE205 (205 L, Issue 4 TDS). Not WRAS-approved or NSF H1. Follow the compressor plate if it specifies a different grade.",
      "sources": [
        "morrisAirforceTds",
        "morrisAirforceSds",
        "morrisIndustrial2024"
      ],
      "ukCommon": true
    },
    {
      "id": "airforce-2000-150",
      "brand": "Morris Lubricants",
      "name": "Airforce 2000 ISO VG 150",
      "kind": "compressor-oil",
      "isoVg": 150,
      "nlgi": null,
      "din": [
        "VBL"
      ],
      "isoSpec": [
        "ISO 6743-3 DAA",
        "Hydrovane DTP-1"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 147.2,
      "vis100": 15.1,
      "vi": 100,
      "pourC": -15,
      "flashC": 225,
      "flashNote": "closed flash",
      "density15": 880,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 90,
      "tempNote": "The same 2 000 hour design-life limit as the VG 68 grade: bulk oil at or below 90 °C and ambient at or below 35 °C.",
      "wras": null,
      "nsf": null,
      "use": "Recommended by the TDS for sliding-vane compressors, or for reciprocating compressors operating at higher ambient temperatures. DIN 51506 VBL and ISO 6743-3 DAA. The July 2024 brochure also cites Hydrovane DTP-1. Typical parts: AIR005, AIR025, AIR205 (Issue 4 TDS). Not WRAS-approved or NSF H1.",
      "sources": [
        "morrisAirforceTds",
        "morrisAirforceSds",
        "morrisIndustrial2024"
      ],
      "ukCommon": true
    },
    {
      "id": "lubetech-comp-68",
      "brand": "Lubetech",
      "name": "Compressor Oil ISO VG 68",
      "kind": "compressor-oil",
      "isoVg": 68,
      "nlgi": null,
      "din": [
        "VD-L"
      ],
      "isoSpec": [
        "ISO-L-DAH"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": null,
      "vis100": null,
      "vi": null,
      "pourC": null,
      "flashC": null,
      "density15": null,
      "densityUnit": null,
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "unverified": "no datasheet figures published",
      "use": "Mineral, ash-free compressor oil from Lubricant Technology, Northampton (shop SKU COMP 68). The shop page recommends the 68 and 150 grades for rotary-vane and reciprocating compressors, and says the 68 is also suitable for piston compressors. Claimed: DIN 51506 VD-L and ISO-L-DAH; minimum 2 000 hour service life if excessive temperatures are not encountered. The compressor maker's manual takes precedence when grades conflict — Hydrovane, for example, typically specifies a VG 68 DTP-1 oil rather than a shop VG 150. Not WRAS-approved or NSF H1.",
      "sources": [
        "lubetechComp"
      ],
      "ukCommon": true
    },
    {
      "id": "lubetech-comp-150",
      "brand": "Lubetech",
      "name": "Compressor Oil ISO VG 150",
      "kind": "compressor-oil",
      "isoVg": 150,
      "nlgi": null,
      "din": [
        "VD-L"
      ],
      "isoSpec": [
        "ISO-L-DAH"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": null,
      "vis100": null,
      "vi": null,
      "pourC": null,
      "flashC": null,
      "density15": null,
      "densityUnit": null,
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "unverified": "no datasheet figures published",
      "use": "Same Lubetech mineral ash-free compressor-oil range as the VG 68. The shop page says 150 is suitable for vane compressors such as Hydrovane, and that both 68 and 150 are recommended for rotary-vane and reciprocating compressors. Claimed: DIN 51506 VD-L and ISO-L-DAH. The compressor maker's manual takes precedence when this conflicts with the usual Hydrovane specification (typically a VG 68 DTP-1 oil, for example Morris Airforce 2000 68). Not WRAS-approved or NSF H1.",
      "sources": [
        "lubetechComp"
      ],
      "ukCommon": true
    },
    {
      "id": "corena-s3-r-46",
      "brand": "Shell",
      "name": "Corena S3 R 46",
      "kind": "compressor-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [],
      "isoSpec": [
        "ISO 6743-3 L-DAH"
      ],
      "thickener": null,
      "baseOil": null,
      "vis40": 46,
      "vis100": 6.9,
      "vi": 105,
      "pourC": -30,
      "flashC": 230,
      "flashNote": "COC",
      "density15": 868,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 100,
      "tempNote": "Data sheet: oil-maintenance intervals up to 4 000 hours where the maker allows, even at discharge temperatures up to 100 °C; shorter intervals in hot, humid climates.",
      "wras": null,
      "nsf": null,
      "use": "Premium oil for oil-flooded / oil-injected single- or two-stage rotary sliding-vane and screw air compressors. ISO 6743-3 L-DAH. The June 2024 data sheet does not name the base-oil type in words (seals are described as those specified for use with mineral oils). Not WRAS-approved or NSF H1.",
      "sources": [
        "corenaS3R46"
      ],
      "ukCommon": true
    },
    {
      "id": "corena-s4-r-46",
      "brand": "Shell",
      "name": "Corena S4 R 46",
      "kind": "compressor-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [],
      "isoSpec": [
        "ISO 6743-3 L-DAJ"
      ],
      "thickener": null,
      "baseOil": "synthetic",
      "vis40": 46,
      "vis100": 7.5,
      "vi": 135,
      "pourC": -48,
      "flashC": 230,
      "flashNote": "COC",
      "density15": 843,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Advanced synthetic oil for rotary sliding-vane and screw air compressors, including severe service. ISO 6743-3 L-DAJ. Fully miscible with mineral oils, though dilution reduces its performance. Not WRAS-approved or NSF H1. There is no Shell Corena S3 P line; the mineral piston oil is Corena S2 P.",
      "sources": [
        "corenaS4R46"
      ],
      "ukCommon": true
    },
    {
      "id": "corena-s2-p-100",
      "brand": "Shell",
      "name": "Corena S2 P 100",
      "kind": "compressor-oil",
      "isoVg": 100,
      "nlgi": null,
      "din": [
        "VBL"
      ],
      "isoSpec": [
        "ISO 6743-3 L-DAA"
      ],
      "thickener": null,
      "baseOil": null,
      "vis40": 100,
      "vis100": 9.2,
      "vi": null,
      "pourC": -33,
      "flashC": 205,
      "flashNote": "COC minimum",
      "density15": 899,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 220,
      "tempNote": "Data sheet: suitable for industrial reciprocating compressors with air discharge temperatures of up to 220 °C. The classification on this June 2024 sheet is DIN 51506 VBL, not VDL.",
      "wras": null,
      "nsf": null,
      "use": "Reciprocating (piston) air-compressor oil, formerly Shell Corena P. DIN 51506 VBL and ISO 6743-3 L-DAA (normal duty) on the June 2024 data sheet. May be used in breathing-air compressors only with subsidiary clean-up apparatus so that the air is fit to breathe. Not WRAS-approved or NSF H1.",
      "sources": [
        "corenaS2P100"
      ],
      "ukCommon": true
    },
    {
      "id": "corena-s4-p-100",
      "brand": "Shell",
      "name": "Corena S4 P 100",
      "kind": "compressor-oil",
      "isoVg": 100,
      "nlgi": null,
      "din": [
        "VDL 100"
      ],
      "isoSpec": [
        "ISO 6743-3 L-DAB"
      ],
      "thickener": null,
      "baseOil": "synthetic ester",
      "vis40": 100,
      "vis100": 10.2,
      "vi": null,
      "pourC": -39,
      "flashC": 260,
      "flashNote": "COC",
      "density15": 988,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Advanced synthetic ester oil for reciprocating (piston) air compressors on severe duty. DIN 51506 VDL 100 and ISO 6743-3 L-DAB. Miscible with mineral oils, though dilution reduces performance. Not WRAS-approved or NSF H1.",
      "sources": [
        "corenaS4P100"
      ],
      "ukCommon": true
    },
    {
      "id": "mobilux-ep-2",
      "brand": "Mobil",
      "name": "Mobilux EP 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "KP2K-20"
      ],
      "isoSpec": [
        "DIN 51825:2004-06 KP2K-20"
      ],
      "thickener": "lithium",
      "baseOil": null,
      "vis40": 160,
      "vis100": 14.8,
      "vi": 91,
      "pourC": null,
      "flashC": null,
      "dropPointC": 190,
      "penetration": "280 typ. (worked)",
      "fourBallWeldKg": 250,
      "tempMin": -20,
      "tempMax": 130,
      "wras": null,
      "nsf": null,
      "use": "General-purpose lithium hydroxystearate EP grease for antifriction and plain bearings, bushings and pins under normal industrial conditions, including heavy-duty or wet service. Recommended operating range −20 to 130 °C (higher temperatures if you re-grease more often). DIN 51825:2004-06 KP2K-20. Typ. worked penetration 280; four-ball weld 250 kgf; Timken OK load 40 lb. Not WRAS-approved or NSF H1.",
      "sources": [
        "mobiluxEp"
      ],
      "ukCommon": true
    },
    {
      "id": "rarus-427",
      "brand": "Mobil",
      "name": "Rarus 427",
      "kind": "compressor-oil",
      "isoVg": 100,
      "nlgi": null,
      "din": [],
      "isoSpec": [
        "China GB/T 12691-2021 L-DAB"
      ],
      "thickener": null,
      "baseOil": "mineral",
      "vis40": 104.6,
      "vis100": 11.6,
      "vi": null,
      "pourC": null,
      "flashC": 264,
      "flashNote": "COC",
      "density15": 879,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": 220,
      "tempNote": "The series PDS states the maximum compressed air temperature, according to DIN 51506, is 220 °C. DIN 51506 VDL is listed among series specifications, but is not claimed against the 427 grade alone here because the grade-by-grade tick marks were not clear in the copy read.",
      "wras": null,
      "nsf": null,
      "use": "Premium ashless mineral air-compressor oil, ISO VG 100, in the Mobil Rarus 400 Series. Recommended for single- and multistage reciprocating machines (crankcases and cylinders) and also used in rotary screw and vane compressors (lower-viscosity grades of the series are the more usual rotary choice). Not for breathing-air compressors. Not WRAS-approved or NSF H1.",
      "sources": [
        "mobilRarus400"
      ],
      "ukCommon": true
    },
    {
      "id": "rarus-827",
      "brand": "Mobil",
      "name": "Rarus 827",
      "kind": "compressor-oil",
      "isoVg": 100,
      "nlgi": null,
      "din": [],
      "isoSpec": [
        "China GB/T 12691-2021 L-DAB"
      ],
      "thickener": null,
      "baseOil": "synthetic",
      "vis40": 107.5,
      "vis100": 10.12,
      "vi": 66,
      "pourC": -36,
      "flashC": 270,
      "flashNote": "COC",
      "density15": null,
      "densityUnit": null,
      "tempMin": null,
      "tempMax": 200,
      "tempNote": "Series PDS: particularly effective for continuous high-temperature operation with discharge temperatures up to 200 °C.",
      "wras": null,
      "nsf": null,
      "use": "Supreme-performance synthetic air-compressor oil, ISO 100, primarily for severe-duty reciprocating compressors (the 800 Series is specifically recommended for reciprocating machines). Also described as suitable for rotary types, with lower-viscosity grades the more usual rotary choice. Not for breathing-air compressors. Not WRAS-approved or NSF H1.",
      "sources": [
        "mobilRarus800"
      ],
      "ukCommon": true
    },
    {
      "id": "dte-10-excel-46",
      "brand": "Mobil",
      "name": "DTE 10 Excel 46",
      "kind": "hydraulic-oil",
      "isoVg": 46,
      "nlgi": null,
      "din": [
        "HLP 46",
        "HVLP 46"
      ],
      "isoSpec": [
        "ISO 11158 L-HM",
        "ISO 11158 L-HV"
      ],
      "thickener": null,
      "baseOil": "synthetic technology",
      "vis40": 45.7,
      "vis100": 8.4,
      "vi": 163,
      "pourC": -45,
      "flashC": null,
      "density15": 851,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "High-performance anti-wear hydraulic oil for industrial and mobile systems, including wide-temperature and high-pressure service. The series meets or exceeds DIN 51524-2 (HLP) and DIN 51524-3 (HVLP), and ISO 11158:2023 L-HM and L-HV. Zinc-free anti-wear system according to the PDS. Not WRAS-approved or NSF H1.",
      "sources": [
        "mobilDte10Excel"
      ],
      "ukCommon": true
    },
    {
      "id": "omala-s4-we-220",
      "brand": "Shell",
      "name": "Omala S4 WE 220",
      "kind": "gear-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [
        "CLP 220"
      ],
      "isoSpec": [
        "DIN 51517-3"
      ],
      "thickener": null,
      "baseOil": "polyalkylene glycol",
      "vis40": 222,
      "vis100": 34.4,
      "vi": 203,
      "pourC": -39,
      "flashC": 278,
      "flashNote": "COC",
      "density15": 1074,
      "densityUnit": "kg/m3",
      "tempMin": null,
      "tempMax": null,
      "wras": null,
      "nsf": null,
      "use": "Advanced synthetic worm-drive gear oil on polyalkylene glycol (PAG) base fluids, ISO VG 220. Shell recommends it for enclosed industrial worm gear reductions under severe conditions (high load, very low or elevated temperatures). DIN 51517-3 (CLP); fully approved by Bonfiglioli. PAG is not compatible with mineral oils or most other synthetic lubricants, so drain and flush before changing over. Not recommended for aluminium or aluminium-alloy components. Formerly Shell Tivela S. Not WRAS-listed (8 Dec 2026 directory) or NSF H1.",
      "sources": [
        "omalaS4WE220"
      ],
      "ukCommon": true
    },
    {
      "id": "gadus-s3-v220c-2",
      "brand": "Shell",
      "name": "Gadus S3 V220C 2",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [],
      "isoSpec": [
        "NLGI GC-LB",
        "SEB 181 253",
        "MB 267.1",
        "DTFR 33B130"
      ],
      "thickener": "lithiumComplex",
      "baseOil": "mineral",
      "vis40": 220,
      "vis100": 19,
      "vi": null,
      "pourC": null,
      "flashC": null,
      "dropPointC": 260,
      "penetration": "265-295",
      "fourBallWeldKg": 315,
      "tempMin": -20,
      "tempMax": 140,
      "tempNote": "Peak 150 °C (Shell TDS).",
      "wras": null,
      "nsf": null,
      "use": "Premium multi-purpose EP lithium-complex grease (red) on mineral base oil, NLGI 2, for heavy-duty bearings at high temperature and under load, e.g. vibrating sieves, quarries, continuous casting and roller conveyors. Operating −20 to 140 °C (peak 150 °C); dropping point 260 °C. Meets NLGI GC-LB, SEB 181 253, MB 267.1 and DTFR 33B130. The TDS gives no DIN 51825 KP code. Formerly Shell Albida Grease EP 2 / Shell Retinax LX 2. Not WRAS-listed (8 Dec 2026 directory) or NSF H1.",
      "sources": [
        "gadusS3V220C2"
      ],
      "ukCommon": true
    },
    {
      "id": "mobilgrease-xhp-222",
      "brand": "Mobil",
      "name": "Mobilgrease XHP 222",
      "kind": "bearing-grease",
      "isoVg": null,
      "nlgi": "2",
      "din": [
        "KP2N-20"
      ],
      "isoSpec": [
        "DIN 51825:2004-06 KP 2 N -20",
        "NLGI HPM+WR",
        "NLGI GA"
      ],
      "thickener": "lithiumComplex",
      "baseOil": null,
      "vis40": 220,
      "vis100": 18.6,
      "vi": 94,
      "pourC": null,
      "flashC": null,
      "dropPointC": 290,
      "penetration": "280 (worked)",
      "fourBallWeldKg": 315,
      "tempMin": null,
      "tempMax": 140,
      "tempNote": "Maximum recommended operating temperature 140 °C (Mobil).",
      "wras": null,
      "nsf": null,
      "unverified": "Base oil type not stated on the current Mobil series page (read 8 Dec 2026).",
      "use": "Extended-service lithium-complex grease (dark blue), NLGI 2, with an ISO VG 220 base-oil viscosity, for industrial and marine applications, chassis components and farm equipment under high temperature, water contamination, shock loading or extended relubrication. Meets or exceeds DIN 51825:2004-06 KP 2 N -20, NLGI GA and NLGI HPM+WR. Maximum recommended operating temperature 140 °C; dropping point 290 °C. Not WRAS-listed (8 Dec 2026 directory) or NSF H1.",
      "sources": [
        "mobilgreaseXhp220"
      ],
      "ukCommon": true
    },
    {
      "id": "protean-chain-gear-220",
      "brand": "Tygris / Protean",
      "name": "PROTEAN Chain & Gear 220",
      "kind": "chain-oil",
      "isoVg": 220,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": "blend of synthetic oils",
      "vis40": 218,
      "vis100": 23.7,
      "vi": null,
      "pourC": null,
      "flashC": 280,
      "flashNote": "COC",
      "tempMin": -30,
      "tempMax": 240,
      "wras": null,
      "nsf": {
        "num": "148572",
        "categories": [
          "H1"
        ],
        "holder": "TYGRIS Ltd."
      },
      "use": "UK-made NSF H1 fully synthetic chain oil for conveyor and drive chains that need an ISO 220 oil, in food, beverage, packaging and pharmaceutical plants; also suitable for gearboxes and reduction units rated for an ISO 220 gear oil. Adhesive, with good water wash-off resistance. Operating −30 to +240 °C. Not WRAS-listed (8 Dec 2026 directory) — H1 is not a drinking-water approval.",
      "sources": [
        "proteanChainGear220",
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
      "id": "protean-airline-oil",
      "brand": "Tygris / Protean",
      "name": "PROTEAN Airline Oil",
      "kind": "airline-oil",
      "isoVg": 22,
      "nlgi": null,
      "din": [],
      "isoSpec": [],
      "thickener": null,
      "baseOil": "synthetic",
      "tempMin": -20,
      "tempMax": 150,
      "wras": null,
      "nsf": {
        "num": "162787",
        "categories": [
          "H1"
        ],
        "holder": "TYGRIS Ltd."
      },
      "use": "UK-made NSF H1 synthetic airline oil, ISO VG 22, for pneumatic airline lubricators and air tools on food, drink and pharmaceutical plant. Protects against air moisture and internal corrosion. Operating −20 to 150 °C. Not WRAS-listed (8 Dec 2026 directory) — H1 is not a drinking-water approval.",
      "sources": [
        "proteanAirline",
        "nsfWhite",
        "wrasDir"
      ],
      "ukCommon": true
    },
    {
          "id": "mobilgear-600-xp-150",
          "brand": "Mobil",
          "name": "Mobilgear 600 XP 150",
          "kind": "gear-oil",
          "isoVg": 150,
          "din": [
                "CLP 150"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKD"
          ],
          "baseOil": "mineral",
          "vis40": 150,
          "vis100": 14.7,
          "vi": 97,
          "pourC": -24,
          "flashC": 230,
          "density15": 890,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Mineral EP enclosed-gear oil, ISO VG 150, DIN 51517-3. Mobil lists VG 150 among the 600 XP grades that meet ISO L-CKD.",
          "sources": [
                "mobilgear600xpSeries"
          ],
          "ukCommon": true
    },
    {
          "id": "mobilgear-600-xp-320",
          "brand": "Mobil",
          "name": "Mobilgear 600 XP 320",
          "kind": "gear-oil",
          "isoVg": 320,
          "din": [
                "CLP 320"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKD"
          ],
          "baseOil": "mineral",
          "vis40": 320,
          "vis100": 24.1,
          "vi": 97,
          "pourC": -24,
          "flashC": 240,
          "density15": 900,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Mineral EP enclosed-gear oil, ISO VG 320, DIN 51517-3.",
          "sources": [
                "mobilgear600xpSeries"
          ],
          "ukCommon": true
    },
    {
          "id": "omala-s2-gx-150",
          "brand": "Shell",
          "name": "Omala S2 GX 150",
          "kind": "gear-oil",
          "isoVg": 150,
          "din": [
                "CLP 150"
          ],
          "isoSpec": [
                "ISO 12925-1 CKD"
          ],
          "baseOil": "mineral",
          "vis40": 150,
          "vis100": 15,
          "vi": 98,
          "pourC": -24,
          "density15": 897,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Shell mineral EP industrial gear oil, ISO VG 150.",
          "sources": [
                "omalaS2Gx150"
          ],
          "ukCommon": true
    },
    {
          "id": "alpha-sp-150",
          "brand": "Castrol",
          "name": "Alpha SP 150",
          "kind": "gear-oil",
          "isoVg": 150,
          "din": [
                "CLP 150"
          ],
          "isoSpec": [
                "DIN 51517 Part 3"
          ],
          "baseOil": "mineral",
          "vis40": 150,
          "vis100": 14.5,
          "wras": null,
          "nsf": null,
          "use": "Castrol mineral EP industrial gear oil, ISO VG 150, DIN 51517-3 CLP.",
          "sources": [
                "alphaSpRange"
          ],
          "ukCommon": true
    },
    {
          "id": "alpha-sp-320",
          "brand": "Castrol",
          "name": "Alpha SP 320",
          "kind": "gear-oil",
          "isoVg": 320,
          "din": [
                "CLP 320"
          ],
          "isoSpec": [
                "DIN 51517 Part 3"
          ],
          "baseOil": "mineral",
          "vis40": 320,
          "vis100": 24,
          "wras": null,
          "nsf": null,
          "use": "Castrol mineral EP industrial gear oil, ISO VG 320, DIN 51517-3 CLP.",
          "sources": [
                "alphaSpRange"
          ],
          "ukCommon": true
    },
    {
          "id": "carter-ep-220",
          "brand": "TotalEnergies",
          "name": "Carter EP 220",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP 220"
          ],
          "isoSpec": [
                "DIN 51517-3 CLP",
                "ISO 12925-1 CKD",
                "ISO 12925-1 CKSMP"
          ],
          "baseOil": "mineral",
          "vis40": 220,
          "vis100": 19,
          "vi": 97,
          "pourC": -12,
          "pourNote": "TDS: pour point < −12 °C.",
          "flashC": 220,
          "flashNote": "Open cup > 220 °C",
          "density15": 894,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "TotalEnergies mineral EP oil for enclosed gear drives, ISO VG 220. TDS: not compatible with PAG lubricants.",
          "sources": [
                "carterEp"
          ],
          "ukCommon": true
    },
    {
          "id": "renolin-clp-220",
          "brand": "Fuchs",
          "name": "Renolin CLP 220",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP 220"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKC",
                "ISO 12925-1 CKD",
                "ISO 12925-1 CKSMP"
          ],
          "baseOil": "mineral",
          "vis40": 220,
          "vis100": 18.9,
          "vi": 96,
          "pourC": -21,
          "flashC": 240,
          "flashNote": ">240 °C",
          "density15": 892,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "FUCHS mineral CLP gear oil, ISO VG 220.",
          "sources": [
                "renolinClp220"
          ],
          "ukCommon": true
    },
    {
          "id": "kluberoil-gem-1-220-n",
          "brand": "Klüber",
          "name": "Klüberoil GEM 1-220 N",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP 220"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKC 220"
          ],
          "baseOil": "mineral",
          "vis40": 220,
          "vis100": 19,
          "vi": 90,
          "viNote": "PI: VI ≥ 90.",
          "pourC": -10,
          "pourNote": "PI: pour point ≤ −10 °C.",
          "flashC": 200,
          "flashNote": "≥ 200 °C",
          "density15": 890,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Klüber mineral gear and multipurpose oil, ISO VG 220. Exceeds DIN 51517-3 CLP; ISO 12925-1 CKC 220.",
          "sources": [
                "kluberoilGem1N",
                "kluberoilGem1NPage"
          ],
          "ukCommon": true
    },
    {
          "id": "glygoyle-220",
          "brand": "Mobil",
          "name": "Glygoyle 220",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP 220"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKPG"
          ],
          "baseOil": "polyalkylene glycol",
          "vis40": 220,
          "vis100": 38.1,
          "vi": 225,
          "pourC": -33,
          "flashC": 265,
          "density15": 1077,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Mobil PAG gear, bearing and compressor oil, ISO VG 220. Not compatible with mineral oils or PAO. Drain and flush before a change-over. Mobil lists NSF H1 for ISO VG 150–1000; this catalogue does not badge H1 without a White Book number from the existing extract.",
          "sources": [
                "glygoyleSeries"
          ],
          "ukCommon": true
    },
    {
          "id": "klubersynth-gh-6-220",
          "brand": "Klüber",
          "name": "Klübersynth GH 6-220",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP PG 220"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKC 220"
          ],
          "baseOil": "polyalkylene glycol",
          "vis40": 220,
          "vis100": 40,
          "vi": 220,
          "viNote": "PI: VI ≥ 220.",
          "pourC": -35,
          "pourNote": "PI: pour point ≤ −35 °C.",
          "flashC": 250,
          "flashNote": "≥ 250 °C",
          "density15": 1060,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Klüber polyglycol (PAG) gear oil, ISO VG 220, CLP PG 220. PAG is not mixed with mineral or PAO oils.",
          "sources": [
                "klubersynthGh6",
                "klubersynthGh6Page"
          ],
          "ukCommon": true
    },
    {
          "id": "renolin-unisyn-clp-220",
          "brand": "Fuchs",
          "name": "Renolin Unisyn CLP 220",
          "kind": "gear-oil",
          "isoVg": 220,
          "din": [
                "CLP 220"
          ],
          "isoSpec": [
                "DIN 51517-3",
                "ISO 12925-1 CKD"
          ],
          "baseOil": "PAO",
          "vis40": 220,
          "vis100": 26.7,
          "vi": 155,
          "pourC": -42,
          "flashC": 260,
          "density15": 854,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "FUCHS PAO synthetic industrial gear oil, ISO VG 220, DIN 51517-3 CLP.",
          "sources": [
                "renolinUnisynClp220"
          ],
          "ukCommon": true
    },
    {
          "id": "tellus-s2-mx-32",
          "brand": "Shell",
          "name": "Tellus S2 MX 32",
          "kind": "hydraulic-oil",
          "isoVg": 32,
          "din": [
                "HLP 32"
          ],
          "isoSpec": [
                "ISO 11158 HM",
                "DIN 51524 Part 2 HLP"
          ],
          "baseOil": "mineral",
          "vis40": 32,
          "vis100": 5.4,
          "vi": 105,
          "wras": null,
          "nsf": null,
          "use": "Shell Group II anti-wear hydraulic oil, ISO VG 32, HM / HLP.",
          "sources": [
                "tellusS2Mx32"
          ],
          "ukCommon": true
    },
    {
          "id": "dte-25",
          "brand": "Mobil",
          "name": "DTE 25",
          "kind": "hydraulic-oil",
          "isoVg": 46,
          "din": [
                "HLP 46"
          ],
          "isoSpec": [
                "DIN 51524-2"
          ],
          "baseOil": "mineral",
          "vis40": 44.2,
          "vis100": 6.7,
          "vi": 98,
          "pourC": -27,
          "flashC": 232,
          "wras": null,
          "nsf": null,
          "unverified": "Base-oil type is not named on the current Mobil DTE 20 Series page (read 29 Dec 2026). Treated as a mineral-type HM/HLP oil for matching only.",
          "use": "Mobil DTE 20 Series anti-wear hydraulic oil, ISO VG 46. Meets DIN 51524-2.",
          "sources": [
                "mobilDte20"
          ],
          "ukCommon": true
    },
    {
          "id": "azolla-zs-46",
          "brand": "TotalEnergies",
          "name": "Azolla ZS 46",
          "kind": "hydraulic-oil",
          "isoVg": 46,
          "din": [
                "HLP 46"
          ],
          "isoSpec": [
                "ISO 11158 HM",
                "ISO 6743/4 HM",
                "DIN 51524 P2 HLP"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 7.2,
          "vi": 113,
          "pourC": -36,
          "flashC": 248,
          "density15": 858,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "TotalEnergies anti-wear hydraulic oil, ISO VG 46, HM / HLP.",
          "sources": [
                "azollaZs"
          ],
          "ukCommon": true
    },
    {
          "id": "renolin-b-15-vg-46",
          "brand": "Fuchs",
          "name": "Renolin B 15 VG 46",
          "kind": "hydraulic-oil",
          "isoVg": 46,
          "din": [
                "HLP 46"
          ],
          "isoSpec": [
                "DIN 51524-2 HLP",
                "ISO 6743-4 HM"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 6.9,
          "vi": 105,
          "pourC": -24,
          "flashC": 210,
          "density15": 875,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "FUCHS HLP 46 hydraulic oil.",
          "sources": [
                "renolinB15Vg46"
          ],
          "ukCommon": true
    },
    {
          "id": "dte-746",
          "brand": "Mobil",
          "name": "DTE 746",
          "kind": "turbine-oil",
          "isoVg": 46,
          "din": [],
          "isoSpec": [
                "DIN 51515-1",
                "DIN 51515-2",
                "ASTM D4304 Type I",
                "ASTM D4304 Type III"
          ],
          "baseOil": "mineral",
          "vis40": 44.1,
          "vis100": 6.9,
          "vi": 113,
          "pourC": -21,
          "density15": 860,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Mobil DTE 700 Series zinc-free turbine oil, ISO VG 46, for steam and gas turbines.",
          "sources": [
                "mobilDte700"
          ],
          "ukCommon": true
    },
    {
          "id": "turbo-t-46",
          "brand": "Shell",
          "name": "Turbo Oil T 46",
          "kind": "turbine-oil",
          "isoVg": 46,
          "din": [],
          "isoSpec": [
                "ISO 8068 L-TSA",
                "ISO 8068 L-TGA",
                "DIN 51515-1 L-TD"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 6.9,
          "vi": 105,
          "pourC": -27,
          "pourNote": "TDS: pour point maximum −27 °C.",
          "flashC": 220,
          "flashNote": "COC minimum",
          "density15": 858,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Shell hydrotreated R&O turbine oil, ISO VG 46, for industrial steam and light-duty gas turbines.",
          "sources": [
                "turboT46"
          ],
          "ukCommon": true
    },
    {
          "id": "perfecto-t-46",
          "brand": "Castrol",
          "name": "Perfecto T 46",
          "kind": "turbine-oil",
          "isoVg": 46,
          "din": [],
          "isoSpec": [
                "DIN 51515 Part 1 L-TD"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 6.7,
          "vi": 102,
          "pourC": -12,
          "flashC": 220,
          "flashNote": "Closed cup",
          "density15": 877,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Castrol mineral R&O turbine oil, ISO VG 46.",
          "sources": [
                "perfectoT"
          ],
          "ukCommon": true
    },
    {
          "id": "preslia-46",
          "brand": "TotalEnergies",
          "name": "Preslia 46",
          "kind": "turbine-oil",
          "isoVg": 46,
          "din": [],
          "isoSpec": [
                "ISO 8068",
                "DIN 51515 Parts I and II"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 6.94,
          "vi": 107,
          "pourC": -15,
          "flashC": 230,
          "density15": 857,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "TotalEnergies turbine oil, ISO VG 46, for steam, gas and hydraulic turbines.",
          "sources": [
                "preslia46"
          ],
          "ukCommon": true
    },
    {
          "id": "aircol-pd-46",
          "brand": "Castrol",
          "name": "Aircol PD 46",
          "kind": "compressor-oil",
          "isoVg": 46,
          "din": [
                "VDL"
          ],
          "isoSpec": [
                "DIN 51506 VDL",
                "ISO 6743-3 DAG"
          ],
          "baseOil": "mineral",
          "vis40": 46,
          "vis100": 6.7,
          "vi": 100,
          "pourC": -21,
          "flashC": 232,
          "density15": 880,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "Castrol mineral compressor oil. The 2016 PDS recommends PD 32 and 46 for oil-flooded rotary compressors (ISO 6743-3 DAG) and classifies the range DIN 51506 VDL.",
          "sources": [
                "aircolPd"
          ],
          "ukCommon": true
    },
    {
          "id": "dacnis-sh-46",
          "brand": "TotalEnergies",
          "name": "Dacnis SH 46",
          "kind": "compressor-oil",
          "isoVg": 46,
          "din": [
                "VDL"
          ],
          "isoSpec": [
                "ISO 6743-3 DAJ",
                "DIN 51506 VDL"
          ],
          "baseOil": "PAO",
          "vis40": 46,
          "vi": 140,
          "pourC": -58,
          "flashC": 240,
          "density15": 838,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "TotalEnergies PAO compressor oil, ISO VG 46, for rotary screw air compressors. ISO 6743-3 DAJ.",
          "sources": [
                "dacnisSh"
          ],
          "ukCommon": true
    },
    {
          "id": "renolin-unisyn-ol-46",
          "brand": "Fuchs",
          "name": "Renolin Unisyn OL 46",
          "kind": "compressor-oil",
          "isoVg": 46,
          "din": [
                "VDL",
                "HLP 46",
                "HVLP 46"
          ],
          "isoSpec": [
                "DIN 51506 VDL",
                "DIN 51524-2 HLP",
                "DIN 51524-3 HVLP"
          ],
          "baseOil": "PAO",
          "vis40": 46,
          "vis100": 7.9,
          "vi": 141,
          "pourC": -60,
          "pourNote": "Page: pour point < −60 °C.",
          "flashC": 260,
          "density15": 841,
          "densityUnit": "kg/m3",
          "wras": null,
          "nsf": null,
          "use": "FUCHS PAO oil for screw compressors, also claimed as HLP/HVLP hydraulic fluid. Matching uses the compressor application when the search is a compressor oil.",
          "sources": [
                "renolinUnisynOl46"
          ],
          "ukCommon": true
    },
    {
          "id": "summit-ps-200",
          "brand": "Klüber",
          "name": "Summit PS 200",
          "kind": "compressor-oil",
          "isoVg": 46,
          "din": [],
          "isoSpec": [],
          "baseOil": "mineral/ester",
          "vis40": 46,
          "vis100": 6.8,
          "vi": 90,
          "viNote": "Brochure: VI ≥ 90.",
          "pourC": -30,
          "pourNote": "Brochure: pour point ≤ −30 °C.",
          "flashC": 210,
          "flashNote": "≥ 210 °C",
          "wras": null,
          "nsf": null,
          "use": "Klüber Summit PS 200 compressor oil, ISO VG 46, hydrogenated mineral oil with synthetic ester, for screw, piston and vane compressors.",
          "sources": [
                "kluberSummitPs"
          ],
          "ukCommon": true
    }
  ];

  const machines = [
    {
      "id": "bearings",
      "name": "Rolling bearings (general)",
      "group": "Bearings",
      "blurb": "Most industrial rolling bearings are grease-lubricated with an NLGI 2 lithium or lithium-complex EP grease. Oil is used when the relubrication interval would be too short, when heat must be carried away, or when the housing is designed for an oil bath or circulation system.",
      "typical": [
        "NLGI 2 lithium EP grease (a DIN 51825 KP2K-20 or similar) for everyday duties",
        "A firmer NLGI 3 grease (e.g. SKF LGMT 3) for some larger bores or vertical shafts",
        "A heavier EP grease (e.g. SKF LGEP 2) for shock load, vibration or very heavy load"
      ],
      "products": [
        "gadus-s2-v220-2",
        "mobilux-ep-2",
        "skf-lgmt-2",
        "skf-lgep-2",
        "skf-lgwa-2",
        "gadus-s3-v220c-2",
        "mobilgrease-xhp-222"
      ],
      "foodProducts": [
        "cassida-rls-2",
        "foodlube-universal-2",
        "optileb-gr-823-2",
        "protean-classic-2",
        "skf-lgfp-2"
      ],
      "wrasProducts": [
        "sapphire-endure",
        "cassida-md-2"
      ],
      "notes": [
        "Use the grease calculator for a starting replenishment quantity (SKF Gp = 0.005 × D × B grams from the side).",
        "Do not mix incompatible thickeners — check the compatibility chart and clean out as much old grease as you can.",
        "WRAS-approved greases for drinking-water fittings are usually silicones and are not automatic substitutes for an EP bearing grease. Only use a WRAS product in a bearing if the maker states that duty."
      ],
      "sources": [
        "skfGreases",
        "skfQty",
        "gadusS2V220",
        "mobiluxEp",
        "skfCompat",
        "guidance",
        "gadusS3V220C2",
        "mobilgreaseXhp220"
      ]
    },
    {
      "id": "motor-bearings",
      "name": "Electric motor bearings",
      "group": "Bearings",
      "blurb": "Motor bearings often run faster and warmer than general machine bearings and are commonly specified with a high-performance grease (polyurea or di-urea, or a wide-temperature lithium complex). Many motors arrive pre-greased; over-greasing is a frequent cause of failure.",
      "typical": [
        "A high-performance motor grease such as SKF LGHP 2 (di-urea, −40 to +150 °C)",
        "SKF LGMT 2 is listed by SKF for small electric motors on lighter duty",
        "Follow the motor maker's grease and interval — sealed motors are often lubricated for life"
      ],
      "products": [
        "skf-lghp-2",
        "skf-lgmt-2",
        "skf-lgwa-2"
      ],
      "foodProducts": [
        "cassida-rls-2",
        "foodlube-universal-2",
        "optileb-gr-823-2"
      ],
      "wrasProducts": [],
      "notes": [
        "SKF LGHP 2 is a di-urea grease, not 'common polyurea'. SKF has tested it as compatible with lithium and lithium-complex greases.",
        "If you change thickener type, clean the bearing out. Common polyurea and lithium complex are incompatible on the SKF chart."
      ],
      "sources": [
        "skfGreases",
        "skfCompat",
        "guidance"
      ]
    },
    {
      "id": "gearbox-enclosed",
      "name": "Enclosed gearboxes (spur, helical, bevel, planetary)",
      "group": "Gears",
      "blurb": "The everyday UK industrial specification is a DIN 51517-3 CLP gear oil, with the ISO VG taken from the gearbox maker's plate. CLP 220 (ISO VG 220) is a very common mid-range grade for medium-speed industrial boxes; lighter boxes may specify 150 or 68, slower or heavier boxes 320 or 460.",
      "typical": [
        "CLP 220 (DIN 51517-3 / ISO 12925-1 CKC or CKD, ISO VG 220) — the usual starting point if the plate says CLP 220 or AGMA 5 EP",
        "CLP 150 or CLP 320 where the maker specifies those grades",
        "A PAO synthetic (e.g. a 'S4' / SHC-type gear oil) when the maker specifies a synthetic or the temperature range is wide"
      ],
      "products": [
        "omala-s2-gx-220",
        "mobilgear-600-xp-220",
        "alpha-sp-220"
      ],
      "foodProducts": [
        "cassida-gl-220",
        "optileb-gt-220",
        "shc-cibus-220",
        "foodlube-hi-torque-220",
        "protean-gear-220"
      ],
      "wrasProducts": [],
      "notes": [
        "These mineral CLP 220 oils are not WRAS- or NSF H1-listed. On food or potable-water plant use a listed H1 gear oil of the same ISO VG, or a WRAS product only if one is specified for that gearbox (unusual).",
        "Shell's Omala S2 GX data sheet points worm wheels to different products (Omala S4 WE, Morlina S4 B, Omala S1 W) — see the worm-gear section.",
        "Do not assume ISO VG 220 and SAE 90 are identical; they only roughly overlap. Use the grade the gearbox plate states."
      ],
      "sources": [
        "omalaS2GX220",
        "mobilgear600xp",
        "alphaSP",
        "din51517",
        "guidance"
      ]
    },
    {
      "id": "gearbox-worm",
      "name": "Worm gearboxes",
      "group": "Gears",
      "blurb": "Worm gears (steel worm, bronze wheel) have sliding contact and often need a different oil from a spur or helical box of the same size. Some makers specify a compounded or PAG synthetic oil rather than a standard EP CLP. EP additives can be discouraged for some bronze wheels — follow the gearbox plate.",
      "typical": [
        "The oil written on the gearbox plate or in the maker's manual — do not assume CLP 220 is correct",
        "Where a mineral residual or 'compounded' worm oil is specified, use that type (e.g. the Shell Omala S1 W / Morlina family cited on the Omala S2 GX sheet)",
        "Where a PAG synthetic is specified, use a PAG — PAG is not mixable with mineral or PAO oils"
      ],
      "products": [
        "omala-s4-we-220"
      ],
      "foodProducts": [
        "cassida-gl-220",
        "optileb-gt-220"
      ],
      "wrasProducts": [],
      "notes": [
        "Shell Omala S4 WE 220 is a PAG synthetic worm-drive oil (DIN 51517-3 CLP) listed from its Shell data sheet. PAG is not mixable with mineral or PAO oils. Confirm the exact product against the gearbox maker and the oil data sheet.",
        "AGMA 9005 historically used a 'C' (compounded) designation for some worm oils; later editions moved to ISO VG and changed the worm-gear advice. Use the current maker specification."
      ],
      "sources": [
        "omalaS2GX220",
        "agma9005",
        "guidance",
        "omalaS4WE220"
      ]
    },
    {
      "id": "compressor-screw",
      "name": "Rotary-screw compressors",
      "group": "Compressors",
      "blurb": "Oil-flooded rotary-screw compressors usually specify a dedicated compressor oil (often ISO VG 46 or 68), not a CLP gear oil or an HLP hydraulic oil. The wrong oil wrecks separators and warranties. Oil-free screws do not use oil in the compression chamber.",
      "typical": [
        "The compressor maker's named oil, commonly ISO VG 46 or 68 compressor fluid",
        "Do not substitute a hydraulic HLP 46 or an engine oil unless the maker expressly allows it"
      ],
      "products": [
        "corena-s3-r-46",
        "corena-s4-r-46",
        "rarus-427"
      ],
      "foodProducts": [
        "cassida-hf-46",
        "optileb-hy-46",
        "foodlube-hi-power-46"
      ],
      "wrasProducts": [],
      "notes": [
        "Use the oil the compressor maker names. A hydraulic HLP 46 or an engine oil is not a substitute unless the maker expressly allows it.",
        "Rarus 427 is ISO VG 100; many screw compressors specify VG 46 or 68 — the lower-viscosity grades of the Rarus 400 Series are the more usual rotary choice if you are following that family.",
        "Food-plant air systems that can contaminate product need an NSF H1 compressor or hydraulic-type oil of the specified ISO VG — and that is still not a WRAS approval."
      ],
      "sources": [
        "corenaS3R46",
        "corenaS4R46",
        "mobilRarus400",
        "guidance",
        "nsfWhite"
      ]
    },
    {
      "id": "compressor-vane",
      "name": "Rotary-vane compressors",
      "group": "Compressors",
      "blurb": "Vane compressors are sensitive to the oil's lubricity and viscosity — makers often specify a particular vane oil (sometimes ISO VG 100 or a branded fluid). Using a general hydraulic oil can stick or wear the vanes.",
      "typical": [
        "Only the oil named by the compressor maker",
        "Hydrovane-type machines often specify a VG 68 vane oil meeting DTP-1 (for example Airforce 2000 68)"
      ],
      "products": [
        "airforce-2000-68",
        "airforce-2000-150",
        "lubetech-comp-68",
        "lubetech-comp-150",
        "corena-s3-r-46",
        "corena-s4-r-46"
      ],
      "foodProducts": [],
      "wrasProducts": [],
      "notes": [
        "Substitution is a common cause of vane damage. The compressor maker's manual takes precedence when a shop grade conflicts with the plate — for example some retailers suggest VG 150 for Hydrovane, while Hydrovane DTP-1 oils such as Airforce 2000 are typically VG 68.",
        "Airforce 2000's 2 000 hour life holds only if bulk oil stays at or below 90 °C and the room at or below 35 °C.",
        "Lubetech figures are flagged ⚠ because no maker data sheet with typical physical characteristics was published with the shop listing."
      ],
      "sources": [
        "morrisAirforceTds",
        "lubetechComp",
        "corenaS3R46",
        "corenaS4R46",
        "guidance"
      ]
    },
    {
      "id": "compressor-piston",
      "name": "Reciprocating (piston) compressors",
      "group": "Compressors",
      "blurb": "Oil-lubricated piston compressors typically specify a DIN 51506 VDL oil, often ISO VG 100, because the oil sees a hot discharge valve. This is a different product from a screw-compressor oil or an engine oil, even if the viscosity number looks familiar.",
      "typical": [
        "DIN 51506 VDL, often ISO VG 100, or the named compressor oil on the plate",
        "Some mineral piston oils (for example Shell Corena S2 P 100) are classified VBL / ISO-L-DAA on the current data sheet while still being offered for discharge temperatures up to 220 °C — follow the named oil, not the class letter alone"
      ],
      "products": [
        "corena-s2-p-100",
        "corena-s4-p-100",
        "airforce-2000-150",
        "lubetech-comp-68",
        "rarus-427",
        "rarus-827"
      ],
      "foodProducts": [],
      "wrasProducts": [],
      "notes": [
        "This is a different product from a screw-compressor oil or an engine oil, even if the viscosity number looks familiar.",
        "Airforce 2000 VG 150 is the Morris grade the TDS recommends for reciprocating compressors at higher ambient temperatures (the VG 68 grade is the usual Hydrovane / vane oil).",
        "The compressor maker's manual takes precedence when a shop grade conflicts with the plate.",
        "Lubetech figures are flagged ⚠ because no maker data sheet with typical physical characteristics was published with the shop listing."
      ],
      "sources": [
        "corenaS2P100",
        "corenaS4P100",
        "morrisAirforceTds",
        "lubetechComp",
        "mobilRarus400",
        "mobilRarus800",
        "din51506hexol",
        "iso67433",
        "guidance"
      ]
    },
    {
      "id": "pumps-general",
      "name": "Pumps — bearings and frames (non-potable)",
      "group": "Pumps",
      "blurb": "Most centrifugal and many positive-displacement pump frames use either an NLGI 2 bearing grease or an oil bath of the grade on the pump plate. Treat this as a bearing or gearbox decision, not a special 'pump oil', unless the maker says otherwise.",
      "typical": [
        "NLGI 2 lithium EP grease for grease-lubricated pump bearings",
        "The oil grade stamped on the bearing frame or in the manual for oil-bath designs"
      ],
      "products": [
        "gadus-s2-v220-2",
        "mobilux-ep-2",
        "skf-lgmt-2",
        "skf-lgep-2"
      ],
      "foodProducts": [
        "cassida-rls-2",
        "foodlube-universal-2",
        "optileb-gr-823-2"
      ],
      "wrasProducts": [],
      "notes": [
        "If the pumped fluid is drinking water, or a seal leak could reach the water, see 'Pumps and valves on potable water' — a general EP grease is usually not WRAS-approved."
      ],
      "sources": [
        "gadusS2V220",
        "mobiluxEp",
        "skfGreases",
        "guidance"
      ]
    },
    {
      "id": "pumps-potable",
      "name": "Pumps and valves on potable water",
      "group": "Pumps",
      "blurb": "Where a lubricant can touch drinking water — pump seals, valve stems, hydrant fittings, tap spindles, pipe joints — use a product that is currently WRAS-approved for that duty and temperature. NSF H1 food-grade registration alone is not a WRAS approval.",
      "typical": [
        "A current WRAS section 5160 lubricant, within its listed water-temperature limit (often 23 °C, 65 °C or 85 °C)",
        "MOLYKOTE 111 is the widely used UK silicone valve grease (WRAS 2208504, water up to 85 °C, expires 31 Aug 2027)"
      ],
      "products": [
        "molykote-111",
        "molykote-g5511",
        "sapphire-aqua-sil",
        "unisilkon-l250l",
        "cassida-md-2",
        "sapphire-endure",
        "protean-silicone"
      ],
      "foodProducts": [
        "cassida-md-2"
      ],
      "wrasProducts": [
        "molykote-111",
        "molykote-g5511",
        "sapphire-aqua-sil",
        "unisilkon-l250l",
        "cassida-md-2",
        "sapphire-endure",
        "protean-silicone"
      ],
      "notes": [
        "Check the approval number and expiry in the WRAS tab before use. The listing is the product as named, not the whole brand.",
        "Most WRAS lubricants are silicones or assembly gels for fittings. They are not automatic substitutes for gearbox CLP oils or EP bearing greases.",
        "Cassida Grease MD 2 is both WRAS-approved and NSF H1 in the extracts used for this app.",
        "Barrier fluids for seal systems are a separate duty (one WRAS example is Royal Purple Barrier Fluid FDA 22, listed to Bedford Pumps). Use only the fluid the seal maker names."
      ],
      "sources": [
        "wrasDir",
        "nsfWhite",
        "guidance"
      ]
    },
    {
      "id": "hydraulics",
      "name": "Hydraulic systems",
      "group": "Hydraulics",
      "blurb": "The everyday UK industrial grade is a DIN 51524-2 HLP anti-wear hydraulic oil, most often ISO VG 46 (HLP 46). Outdoor or mobile plant may specify HVLP (high viscosity index) of the same VG. Cleanliness and the right viscosity matter as much as the brand.",
      "typical": [
        "HLP 46 (DIN 51524-2 / ISO 11158 HM) for most indoor industrial systems",
        "HLP 32 or HLP 68 where the maker or the climate calls for a lighter or heavier grade",
        "HVLP 46 (DIN 51524-3 / ISO HV) when a high viscosity-index oil is specified"
      ],
      "products": [
        "tellus-s2-mx-46",
        "hyspin-aws-46",
        "dte-10-excel-46"
      ],
      "foodProducts": [
        "cassida-hf-46",
        "optileb-hy-46",
        "shc-cibus-46",
        "foodlube-hi-power-46"
      ],
      "wrasProducts": [],
      "notes": [
        "Do not mix mineral hydraulic oil with fire-resistant or environmentally acceptable fluids unless the data sheet allows it.",
        "These mineral HLP 46 oils are not WRAS- or NSF H1-listed. Use an H1 hydraulic oil of the same ISO VG on food plant."
      ],
      "sources": [
        "tellusS2MX46",
        "hyspinAWS",
        "mobilDte10Excel",
        "din51524",
        "guidance"
      ]
    },
    {
      "id": "chains",
      "name": "Drive chains",
      "group": "Other",
      "blurb": "Open drive chains need an adhesive chain oil or a dry-film lubricant, not a bearing grease packed into the rollers and then slung off. Food plants should use an NSF H1 chain oil.",
      "typical": [
        "A dedicated chain oil of the viscosity the maker specifies",
        "NSF H1 chain oil on food plant (many Cassida, FOODLUBE and Protean chain oils are H1-listed)"
      ],
      "products": [],
      "foodProducts": [
        "foodlube-hi-torque-220",
        "protean-chain-gear-220"
      ],
      "wrasProducts": [],
      "notes": [
        "PROTEAN Chain & Gear 220 is an NSF H1 (148572) chain oil, ISO 220, listed from its Tygris data sheet. No standard (non-food) industrial chain oil is listed yet. FOODLUBE Hi-Torque 220 is an H1 gear/chain-type oil; confirm the data sheet for chain use."
      ],
      "sources": [
        "nsfWhite",
        "guidance",
        "proteanChainGear220"
      ]
    },
    {
      "id": "pneumatic",
      "name": "Pneumatic tools and airlines",
      "group": "Other",
      "blurb": "Airline lubricators and pneumatic tools use a light, typically ISO VG 22 or 32, airline oil. Hydraulic HLP 46 is usually too heavy. Food plants should use an NSF H1 airline oil.",
      "typical": [
        "The airline oil specified by the tool or FRL maker, often ISO VG 22 or 32"
      ],
      "products": [],
      "foodProducts": [
        "protean-airline-oil"
      ],
      "wrasProducts": [],
      "notes": [
        "PROTEAN Airline Oil is an NSF H1 (162787) ISO VG 22 airline oil, listed from its Tygris data sheet. Follow the tool or FRL maker’s specified grade."
      ],
      "sources": [
        "nsfWhite",
        "guidance",
        "proteanAirline"
      ]
    }
  ];

  const fittingTypes = [
    {
      "id": "hyd-a",
      "name": "Hydraulic nipple, straight (DIN 71412 Form A)",
      "standard": "DIN 71412 Form A",
      "coupler": "hydraulic",
      "use": "The standard industrial grease point on UK and European plant. A four-jaw hydraulic coupler on a grease gun snaps onto the cone head. All DIN 71412 heads, regardless of thread, take this same coupler.",
      "sources": [
        "din71412",
        "din71412hex"
      ]
    },
    {
      "id": "hyd-b",
      "name": "Hydraulic nipple, 45° (DIN 71412 Form B)",
      "standard": "DIN 71412 Form B",
      "coupler": "hydraulic",
      "use": "Same head and coupler as Form A, with a 45° angle for points that a straight gun cannot reach.",
      "sources": [
        "din71412",
        "din71412hex"
      ]
    },
    {
      "id": "hyd-c",
      "name": "Hydraulic nipple, 90° (DIN 71412 Form C)",
      "standard": "DIN 71412 Form C",
      "coupler": "hydraulic",
      "use": "Same head and coupler as Form A, bent 90° for tight access.",
      "sources": [
        "din71412",
        "din71412hex"
      ]
    },
    {
      "id": "button",
      "name": "Button-head nipple (DIN 3404)",
      "standard": "DIN 3404",
      "coupler": "button",
      "use": "Larger flat head for a button-head coupler. Used where a high volume of grease is delivered or a hydraulic head would be damaged in a dirty or knocked environment. Will not accept a standard hydraulic coupler.",
      "sources": [
        "guidance"
      ],
      "unverified": "Type and application confirmed from common UK merchant practice; detailed DIN 3404 dimensions were not read from the standard in this issue, so no thread table is given beyond 'see the merchant drawing'."
    },
    {
      "id": "flush",
      "name": "Flush / recessed nipple",
      "standard": null,
      "coupler": "flush",
      "use": "Sits level with or below the housing so it cannot be sheared off. Needs a flush-type coupler, not a standard hydraulic coupler.",
      "sources": [
        "guidance"
      ],
      "unverified": "Several flush designs exist (merchant-specific). Identify the head before ordering a coupler."
    },
    {
      "id": "drive-in",
      "name": "Drive-in (hammer-in) nipple",
      "standard": null,
      "coupler": "hydraulic",
      "use": "A hydraulic head on a plain shank, driven into a drilled hole in a thin housing when you cannot tap a thread. The hole size must match the shank; this is not a substitute for a tapped hole in thick material.",
      "sources": [
        "saeJ534",
        "guidance"
      ]
    }
  ];

  const threads = [
    {
      "id": "m6x1",
      "label": "M6 × 1",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric fine",
      "majorMm": 6,
      "pitchMm": 1,
      "tpi": null,
      "hexA": 7,
      "hexB": 9,
      "hexC": 9,
      "L1": 5.5,
      "LA": 15,
      "tap": "M6 × 1",
      "die": "M6 × 1",
      "drillMm": 5,
      "drillNote": "DIN 336 / D − P for a cutting tap.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "Small housings, instruments, and many European machines. Very close to 1/4-28 UNF — do not force one into the other or you will strip the thread.",
      "conflictWith": [
        "unf14"
      ],
      "sources": [
        "din71412",
        "din71412hex",
        "iso7tap",
        "saeJ534"
      ]
    },
    {
      "id": "m8x1",
      "label": "M8 × 1",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric fine",
      "majorMm": 8,
      "pitchMm": 1,
      "tpi": null,
      "hexA": 9,
      "hexB": 9,
      "hexC": 9,
      "L1": 5.5,
      "LA": 15,
      "tap": "M8 × 1",
      "die": "M8 × 1",
      "drillMm": 7,
      "drillNote": "DIN 336 / D − P for a cutting tap.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "A very common European grease-nipple thread on pumps, motors and gearboxes.",
      "sources": [
        "din71412",
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "m8x125",
      "label": "M8 × 1.25",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric coarse",
      "majorMm": 8,
      "pitchMm": 1.25,
      "tpi": null,
      "hexA": 9,
      "hexB": 9,
      "hexC": null,
      "hexCNote": "Catalogues disagree on the Form C hex (9 or 10 mm).",
      "L1": 5.5,
      "LA": 15,
      "tap": "M8 × 1.25",
      "die": "M8 × 1.25",
      "drillMm": 6.8,
      "drillNote": "D − P = 6.75 mm; 6.8 mm is the usual drill.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "Less common than M8 × 1. Check the pitch: 1.25 mm is the coarse ISO pitch for M8.",
      "sources": [
        "din71412",
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "m10x1",
      "label": "M10 × 1",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric fine",
      "majorMm": 10,
      "pitchMm": 1,
      "tpi": null,
      "hexA": 11,
      "hexB": 11,
      "hexC": 11,
      "L1": 5.5,
      "LA": 15,
      "tap": "M10 × 1",
      "die": "M10 × 1",
      "drillMm": 9,
      "drillNote": "DIN 336 / D − P for a cutting tap.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "Common on larger European housings. Diameter is close to R 1/8 (major ≈ 9.7 mm) — use the pitch to tell them apart (1 mm vs 28 TPI).",
      "conflictWith": [
        "r18"
      ],
      "sources": [
        "din71412",
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "m10x15",
      "label": "M10 × 1.5",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric coarse",
      "majorMm": 10,
      "pitchMm": 1.5,
      "tpi": null,
      "hexA": 11,
      "hexB": 11,
      "hexC": 11,
      "L1": 5.5,
      "LA": 15,
      "tap": "M10 × 1.5",
      "die": "M10 × 1.5",
      "drillMm": 8.5,
      "drillNote": "DIN 336 / D − P for a cutting tap.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "The coarse M10 pitch. Confirm with a thread gauge; do not assume M10 is always × 1.",
      "sources": [
        "din71412",
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "m12x15",
      "label": "M12 × 1.5",
      "family": "metric",
      "standard": "DIN 71412 / ISO metric fine",
      "majorMm": 12,
      "pitchMm": 1.5,
      "tpi": null,
      "hexA": 14,
      "hexB": null,
      "hexC": null,
      "L1": null,
      "LA": null,
      "dimNote": "Form A hex 14 mm is from the multi-catalogue compilation. Thread length was not taken from the DIN extract used here.",
      "tap": "M12 × 1.5",
      "die": "M12 × 1.5",
      "drillMm": 10.5,
      "drillNote": "DIN 336 / D − P for a cutting tap.",
      "forms": [
        "A"
      ],
      "use": "Larger housings. Form B and C are not confirmed for this thread in the compilation used here.",
      "sources": [
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "r18",
      "label": "R 1/8 (BSPT)",
      "family": "bspt",
      "standard": "DIN 71412 / ISO 7-1 (R / Rc 1/8)",
      "majorMm": 9.728,
      "pitchMm": 0.907,
      "tpi": 28,
      "hexA": 11,
      "hexB": 11,
      "hexC": 11,
      "L1": null,
      "LA": null,
      "dimNote": "Hex sizes from the multi-catalogue compilation. Thread is a 1-in-16 taper, 55° Whitworth form.",
      "tap": "Rc 1/8 (1/8 BSPT taper tap)",
      "die": "R 1/8 (1/8 BSPT die)",
      "drillMm": 8.4,
      "drillNote": "Usual cutting-tap drill for Rc 1/8 (ISO 7-1).",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "The most common pipe-thread grease nipple on UK and Commonwealth plant. Tapered 55° thread; it is not the same as 1/8 NPT (60°, 27 TPI) or M10 × 1.",
      "conflictWith": [
        "m10x1",
        "npt18"
      ],
      "sources": [
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "r14",
      "label": "R 1/4 (BSPT)",
      "family": "bspt",
      "standard": "DIN 71412 / ISO 7-1 (R / Rc 1/4)",
      "majorMm": 13.157,
      "pitchMm": 1.337,
      "tpi": 19,
      "hexA": 14,
      "hexB": null,
      "hexC": null,
      "L1": null,
      "LA": null,
      "dimNote": "Form A hex 14 mm from the multi-catalogue compilation. Form B/C were not confirmed there for R 1/4.",
      "tap": "Rc 1/4 (1/4 BSPT taper tap)",
      "die": "R 1/4 (1/4 BSPT die)",
      "drillMm": 11.2,
      "drillNote": "Usual cutting-tap drill for Rc 1/4 (ISO 7-1).",
      "forms": [
        "A"
      ],
      "use": "Larger UK/Commonwealth grease points. 19 TPI, 55° taper — not interchangeable with 1/4 NPT (18 TPI, 60°).",
      "conflictWith": [
        "npt14"
      ],
      "sources": [
        "din71412hex",
        "iso7tap"
      ]
    },
    {
      "id": "unf14",
      "label": "1/4-28 UNF (SAE-LT)",
      "family": "unf",
      "standard": "SAE J534 (SAE-LT short taper)",
      "majorMm": 6.35,
      "pitchMm": 0.907,
      "tpi": 28,
      "hexA": null,
      "hexB": null,
      "hexC": null,
      "L1": null,
      "LA": null,
      "tap": "1/4-28 UNF",
      "die": "1/4-28 UNF",
      "drillMm": 5.41,
      "drillNote": "Cutting-tap drill #3 (0.2130 in / 5.41 mm). The SAE-LT nipple is a short taper that seals in a straight 1/4-28 UNF hole, so a standard UNF tap is used for repairs.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "The standard automotive and North-American industrial grease-fitting thread. Very close to M6 × 1 (6.0 mm, 1 mm pitch vs 6.35 mm, 0.91 mm pitch). Forcing the wrong one strips the hole.",
      "conflictWith": [
        "m6x1"
      ],
      "sources": [
        "saeJ534",
        "unfTap"
      ]
    },
    {
      "id": "npt18",
      "label": "1/8-27 NPT",
      "family": "npt",
      "standard": "SAE J534 / ASME B1.20.1",
      "majorMm": 10.287,
      "pitchMm": null,
      "tpi": 27,
      "majorNote": "Nominal 1/8 NPT outside diameter is about 10.3 mm (0.405 in).",
      "hexA": null,
      "hexB": null,
      "hexC": null,
      "tap": "1/8-27 NPT",
      "die": "1/8-27 NPT",
      "drillMm": 8.61,
      "drillNote": "Letter-R drill (0.339 in / 8.61 mm); 8.7 mm is often used.",
      "forms": [
        "A",
        "B",
        "C"
      ],
      "use": "US pipe-taper grease fittings. 27 TPI and a 60° thread angle — not interchangeable with R 1/8 BSPT (28 TPI, 55°).",
      "conflictWith": [
        "r18"
      ],
      "sources": [
        "saeJ534",
        "nptTap"
      ]
    },
    {
      "id": "npt14",
      "label": "1/4-18 NPT",
      "family": "npt",
      "standard": "ASME B1.20.1",
      "majorMm": 13.716,
      "pitchMm": null,
      "tpi": 18,
      "hexA": null,
      "hexB": null,
      "hexC": null,
      "tap": "1/4-18 NPT",
      "die": "1/4-18 NPT",
      "drillMm": 11.36,
      "drillNote": "7/16 in (11.36 mm) is the usual drill (ASME B1.20.1 practice).",
      "forms": [
        "A"
      ],
      "use": "Larger US pipe-taper grease fittings. Not interchangeable with R 1/4 BSPT (19 TPI, 55°).",
      "conflictWith": [
        "r14"
      ],
      "sources": [
        "nptTap",
        "saeJ534"
      ]
    }
  ];

  const calc = {
    "gpSide": 0.005,
    "gpCentre": 0.002,
    "initialFillSide": 0.4,
    "initialFillCentre": 0.2,
    "lowSpeedFill": [
      0.7,
      1
    ],
    "freeVolumeNote": "For a metallic cage, SKF gives V (cm³) = (π/4) * B * (D² − d²) * 10⁻³ − M / 7.8 * 10⁻³, with B, D, d in mm and M (bearing mass) in kg. For a standard grease, mass in grams ≈ 0.9 × V; for a fluorinated grease, ≈ 2 × V. Non-metallic cages: the formula slightly overestimates V.",
    "tfCapH": 30000,
    "tfBaseTempC": 70,
    "tfHalfStepC": 15,
    "tfDoubleOnceC": 15,
    "bearingFactors": [
      {
        "id": "dgb",
        "name": "Deep groove ball",
        "bf": 1,
        "ndm": [
          500000,
          400000,
          300000
        ]
      },
      {
        "id": "acbb",
        "name": "Angular contact ball",
        "bf": 1,
        "ndm": [
          500000,
          400000,
          300000
        ]
      },
      {
        "id": "sabb",
        "name": "Self-aligning ball",
        "bf": 1,
        "ndm": [
          500000,
          400000,
          300000
        ]
      },
      {
        "id": "crb-nl",
        "name": "Cylindrical roller, non-locating",
        "bf": 1.5,
        "ndm": [
          450000,
          300000,
          150000
        ]
      },
      {
        "id": "crb-loc-alt",
        "name": "Cylindrical roller, locating, no or light alternating axial load",
        "bf": 2,
        "ndm": [
          300000,
          200000,
          100000
        ]
      },
      {
        "id": "crb-loc-ax",
        "name": "Cylindrical roller, locating, constant light axial load",
        "bf": 4,
        "ndm": [
          200000,
          120000,
          60000
        ]
      },
      {
        "id": "crb-full",
        "name": "Cylindrical roller, full complement (no cage)",
        "bf": 4,
        "ndm": [
          null,
          null,
          20000
        ],
        "noExtend": true
      },
      {
        "id": "needle",
        "name": "Needle roller, with cage",
        "bf": 3,
        "ndm": [
          350000,
          200000,
          100000
        ]
      },
      {
        "id": "taper",
        "name": "Tapered roller (use T for width)",
        "bf": 2,
        "ndm": [
          350000,
          300000,
          200000
        ],
        "widthIsT": true
      },
      {
        "id": "srb-213",
        "name": "Spherical roller, Fa/Fr ≤ e, dm ≤ 800 mm, series 213/222/238/239",
        "bf": 2,
        "ndm": [
          350000,
          200000,
          100000
        ]
      },
      {
        "id": "srb-223",
        "name": "Spherical roller, Fa/Fr ≤ e, dm ≤ 800 mm, series 223/230/231/232/240/248/249",
        "bf": 2,
        "ndm": [
          250000,
          150000,
          80000
        ]
      },
      {
        "id": "srb-241",
        "name": "Spherical roller, Fa/Fr ≤ e, dm ≤ 800 mm, series 241",
        "bf": 2,
        "ndm": [
          150000,
          80000,
          50000
        ]
      },
      {
        "id": "thrust",
        "name": "Thrust bearing (use height H for width; do not extend the interval below 70 °C)",
        "bf": null,
        "ndm": null,
        "useH": true,
        "noExtend": true,
        "unverified": "Table 1 in the SKF catalogue continues with further spherical-roller and thrust cases. This first issue only encodes the rows fully read above; for thrust and other spherical-roller cases use the SKF Bearing Calculator or the catalogue diagram."
      }
    ],
    "diagram2": {
      "note": "Approximate reading of SKF PUB BU/P1 17000 Diagram 2 (tf at 70 °C, good-quality lithium soap mineral grease, rotating inner ring, horizontal shaft, clean conditions). Not a substitute for the printed diagram or the SKF Bearing Calculator. Treat as guidance and cap at 30 000 h.",
      "unverified": true,
      "cp15": [
        [
          0,
          32000
        ],
        [
          200000,
          12500
        ],
        [
          400000,
          5200
        ],
        [
          600000,
          1700
        ],
        [
          800000,
          420
        ]
      ],
      "cp8": [
        [
          0,
          13500
        ],
        [
          200000,
          5000
        ],
        [
          400000,
          1750
        ],
        [
          600000,
          520
        ],
        [
          800000,
          150
        ]
      ],
      "cp4": [
        [
          0,
          6200
        ],
        [
          200000,
          2100
        ],
        [
          400000,
          700
        ],
        [
          600000,
          220
        ],
        [
          750000,
          100
        ]
      ]
    }
  };

  const wras = [
    {
      "num": "240255023",
      "holder": "Alfa Al Arab Chemicals Est.",
      "desc": "'Somatex Lubricant Jelly'. White coloured, translucent lubricant jelly. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "28/02/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208589",
      "holder": "Arctic Hayes Ltd.",
      "desc": "'Silicone Greases PH041, 665016-TUB, 665016, PHCB041, 665017 & ASG50'. White coloured silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555041",
      "holder": "Arctic Hayes Ltd.",
      "desc": "'Arctic Hayes Silicone Spray (code: PH040)'. Clear, Silicone Lubricant Spray. Apply as per manufacturer's packaging instructions. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355006",
      "holder": "Arctic Hayes Ltd.",
      "desc": "‘Silicone Grease A665016, 665016-TUB, A665017, ASG50, AHPSG50, PH041, PHCB041/F15220 & PHCB042/F15222’. Off-white coloured (opaque) silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "261055016",
      "holder": "Badger Meter Inc.",
      "desc": "'Super Lube'. Colourless (transparent) lubricant. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/10/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260255025",
      "holder": "Bedford Pumps Ltd",
      "desc": "'Royal Purple Barrier Fluid FDA 22 - BBF 3.02'. Clear, uncoloured lubricating oil. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "28/02/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251255032",
      "holder": "Biodeg Chemical Company Limited",
      "desc": "'Biodeg Soft Soap Lubricant'. Amber coloured (translucent) lubricant. Apply as per manufacturer's instructions. For use with water up to 23°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "31/12/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260855045",
      "holder": "Bison International",
      "desc": "'Griffon Blue Gel'. Blue coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "31/08/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208523",
      "holder": "BRB International",
      "desc": "'Silicopaste 312500'. White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302504",
      "holder": "Brett Martin Plumbing & Drainage",
      "desc": "'Brett Martin B9333 & B9444'. Blue coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260155059",
      "holder": "Brit-Lube Ltd.",
      "desc": "'Silicone Valve Seal 11513'. Uncoloured (translucent) silicone oil/grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/01/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302551",
      "holder": "Brugarolas SA",
      "desc": "'G. BESLUX BESSIL 6001'. White coloured, opaque silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250855023",
      "holder": "Brugarolas SA",
      "desc": "'G. Beslux Bessil EH-3'. White coloured silicone grease. For use with water up to 85°C.",
      "exp": "31/08/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2310512",
      "holder": "Brugarolas SA",
      "desc": "‘BESLUX FLUOR FLUID 06’. Transparent, colourless PFPE lubricating fluid. Apply as per manufacturer’s instructions. For use with water up to 85°C.",
      "exp": "31/10/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240155029",
      "holder": "Brugarolas SA",
      "desc": "‘G. BESLUX BESSIL EHV-00’. White coloured silicone grease. Apply as per manufacturer’s instructions. For use with water up to 85°C.",
      "exp": "31/01/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260155044",
      "holder": "Brugarolas SA",
      "desc": "'G.A Bessil 25 Lubricating Grease'. Uncoloured (translucent) silicone oil/grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/01/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260855076",
      "holder": "Brugarolas SA",
      "desc": "'G.Beslux Bessil EH-00 Silicone Paste'. White coloured, opaque silicone grease/paste. Apply as per manufacturer's instructions dated '25/10/2019'. For use with water up to 85°C.",
      "exp": "31/08/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208547",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berulub FO 34'. White coloured lubricant. For use with water up to 85°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240455044",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berulub FU 5'. White coloured (opaque) lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/04/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240555018",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berulub Sihaf 1'. White coloured lubricant.  Apply as per manufacturer's instructions. No cure required. For use with water up to 85°C.",
      "exp": "31/05/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250655019",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berulub Sihaf 2'. White coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 85°C.",
      "exp": "30/06/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250955038",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berulub Sihaf 2-2'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250455023",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berusil CDG 352'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/04/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251055059",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berusil SM 2000'. Clear, liquid lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/10/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2209519",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berusoft 30'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260755056",
      "holder": "Carl Bechem GmbH",
      "desc": "'Berusil FO 26'. White coloured (opaque), Silicone Grease. Apply as per manufacturer's Technical Product Information 'Revision: 2024_04_10, 08:23'. For use with water up to 85°C.",
      "exp": "31/07/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260455042",
      "holder": "Chemours International Operations Sàrl,",
      "desc": "'Krytox™ Oils; GPL 104, 143AB, VPF 1525, VPF 1531, AUT 1045, GPL 105, GPL 106, 143AC, 143AD & GPL 107'. Clear (colourless), perfluoropolyether oils. 'Krytox™ Greases; GPL 204, 240AB, AUT 2045, GPL 205, GPL 206, 240AC, 240AD & GPL 207'. White coloured, Polytetrafluoroethylene thickened perfluoropolyether greases. All are suitable for use with water up to 85°C.",
      "exp": "30/04/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251255017",
      "holder": "CHT UK Bridgwater Limited",
      "desc": "'SG M494'. White coloured (opaque) silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/12/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240755061",
      "holder": "Compagnia Italiana Lubrificanti Spa",
      "desc": "'MOLYguard HVG'. Clear silicone lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/07/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240255013",
      "holder": "CRC Industries UK Ltd.",
      "desc": "'Ambersil Silicone Anti-Stick' and 'Ambersil Silicone Lubricant'. Clear liquid lubricants. Apply as per manufacturer`s instructions 'version 2.0' dated June 2018. For use with water up to 85°C",
      "exp": "28/02/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "261255021",
      "holder": "Disha Super Glues",
      "desc": "'L900 Universal Pipe Joint Rubber Lubricant'. Beige coloured (translucent) water miscible lubricant. Apply as per manufacturer's IFU 'DS-900', Version '1.0', dated '2026-12-04'. For use with water up to 65°C.",
      "exp": "31/12/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250955026",
      "holder": "Dongguan Baoxing Lubricating Oil Co., Ltd.",
      "desc": "'BX-455'. White coloured (opaque) Silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208504",
      "holder": "DuPont Specialty Products GmbH",
      "desc": "'Molykote® 111 & Molykote® 7508'. Translucent white silicone greases. For use with water up to 85°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2201513",
      "holder": "E. Martin & Co. Silicones",
      "desc": "'PlumbSil & PlumbSil HT'. Colourless silicone greases. Apply as per manufacturer's instructions dated 18th Jan 2022. For use with water up to 65°C.",
      "exp": "31/01/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260155057",
      "holder": "Emanuele Mascherpa SpA",
      "desc": "'TECNITE SC 250 W Lubricating Grease'. Uncoloured (translucent) silicone oil/grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/01/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208599",
      "holder": "Everbuild Building Products Ltd- a Sika Company",
      "desc": "'Everbuild Plumber's P12 Silicone Grease (Barcode: 5055492703842)'. White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240455049",
      "holder": "Facot Chemicals S.r.l.",
      "desc": "'Kolgas Uni'. White coloured putty paste intended for use as a lubricant. Apply as per manufacturer's instructions dated 18.01.2017. For use with water up to 23°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "30/04/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240555024",
      "holder": "Facot Chemicals S.r.l.",
      "desc": "'SCIV-O-Ring'. White coloured, silicon oil intended for use as a lubricant. Apply as per manufacturer's instructions dated 20.01.2017. For use with water up to 23°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "31/05/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355037",
      "holder": "FAPA S.A.S.",
      "desc": "'Grasso L. 100 Lubricating Grease'. White coloured grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250655028",
      "holder": "FAPA S.A.S.",
      "desc": "'SILICOMPOUND FCA 125'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "30/06/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302505",
      "holder": "FloPlast Limited",
      "desc": "'FloPlast SG800'. Blue coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "261155030",
      "holder": "Flowserve",
      "desc": "'DuraClear 206-G'. White coloured (opaque) lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/11/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555017",
      "holder": "Fluortek AB",
      "desc": "'PTFE grease TP58'. White coloured PTFE grease/lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250955074",
      "holder": "Flühs Drehtechnik GmbH",
      "desc": "'F10 Grease'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251055028",
      "holder": "FUCHS LUBRICANTS GERMANY GmbH.",
      "desc": "'Cassida Grease MD 2'. White coloured (opaque), silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/10/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240555051",
      "holder": "Georg Fischer Piping Systems Ltd.",
      "desc": "'WACKER® AK 350'. Colourless, transparent lubricant. For use with water up to 60°C.",
      "exp": "31/05/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355009",
      "holder": "Global Lubricants",
      "desc": "'Silvina Grease'. Off-white coloured (opaque) silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208522",
      "holder": "Grease Branch, Sinopec Lubricant Co,. Ltd.",
      "desc": "'Sinopec Drinking Water Pipeline Sealing Lubricant (Product Code: 523478)'. White coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250255040",
      "holder": "Grease Branch, Sinopec Lubricant Co,. Ltd.",
      "desc": "'Sinopec Water Pipeline Joint Lubricant (Si) (product code: 509164)'. Clear, translucent silicone base lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "28/02/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251155068",
      "holder": "Guangdong Zhuoyue New Materials Technology Co., Ltd.",
      "desc": "'PT-100' Grease. White coloured (opaque), non-miscible grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/11/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555013",
      "holder": "H.B. Fuller UK Ltd.",
      "desc": "'H.B. Fuller UK Silicone Spray'. Clear, Silicone Lubricant Spray. Apply as per manufacturer's TDS, 'issue 4', dated '23/05/2025'. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240955069",
      "holder": "H.BLOCH a.s.",
      "desc": "'Bonline LY S 5000'. Colourless, translucent silicone oil. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2309529",
      "holder": "Hefei Bozhi Sealing Material Co., Ltd.",
      "desc": "'Pan-Century Water Soluble Lubricating Oil'. Yellow coloured lubricating oil. Apply as per manufacturer's instructions For use with water up to 23°C.",
      "exp": "30/09/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240955061",
      "holder": "Holdwell Components Private Ltd.",
      "desc": "'HW Lubrex/009'. Amber coloured (translucent) lubricant. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "30/09/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2201534",
      "holder": "IKV Tribology Ltd.",
      "desc": "'IKV Tribosil MHL 40'. Clear silicone liquid lubricant. Apply as per manufacturer's technical data sheet. No cure required. For use with water up to 85°C.",
      "exp": "31/01/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240855032",
      "holder": "ITW Rocol",
      "desc": "'SAPPHIRE Endure Bearing Grease'. White coloured grease. For use with water up to 85°C.",
      "exp": "31/08/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208609",
      "holder": "Kingfisher International Products Ltd",
      "desc": "'Flomasta Silicone Grease (Product Number 684RM)'. White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555055",
      "holder": "Kingfisher International Products Ltd",
      "desc": "'flomasta Silicone Spray'. Clear, Silicone Lubricant Spray. Apply as per manufacturer's TDS, 'issue 4', dated '23/05/2025'. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2311503",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Klüberbeta VR 67-17002'. Cream coloured silicone grease intended for use as a lubricant. For use with water up to 85°C.",
      "exp": "30/11/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240755063",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Klüberbeta VR 67-3500'. Cream coloured silicone grease intended for use as a lubricant. For use with water up to 85°C.",
      "exp": "31/07/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250355002",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Syntheso LM 220'. White coloured (opaque) lubricant grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/03/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250355003",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'UNISILKON L 250 L'. White coloured (opaque) lubricant grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/03/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250355004",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'UNISILKON L 641'. White coloured (opaque) lubricant grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/03/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250155064",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'UNISILKON TK 002/1000'. Clear lubricant, to be applied as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/01/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2311504",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Unisilkon L200'. White coloured silicone grease intended for use as a lubricant. For use with water up to 85°C.",
      "exp": "30/11/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250255003",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Unisilkon TK 002/500'. Colourless lubricating oil. Apply as per manufacturer's data sheet. For use with water up to 60°C.",
      "exp": "28/02/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2202515",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Unisilkon M2000'. Clear, colourless silicone lubricant aerosol. For use with water up to 23°C.",
      "exp": "28/02/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2212507",
      "holder": "Klüber Lubrication München GmbH & Co. KG",
      "desc": "'Kluberbeta VR 87-883'.  White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/12/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2305506",
      "holder": "KUBOTA Corporation",
      "desc": "'SURU Lubricant'. Yellow coloured lubricant. Apply as per manufacturer's instructions dated '18th Feb 2015'. For use with water up to 60°C.",
      "exp": "31/05/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250755041",
      "holder": "Kuhbier Lubrication+Packaging GmbH & Co. KG",
      "desc": "'Neutrex'. White coloured (opaque), water based lubricant. For use with water up to 23°C.",
      "exp": "31/07/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "261155029",
      "holder": "Kuhbier Lubrication+Packaging GmbH & Co. KG",
      "desc": "'Neutrex T'. Grey coloured, water based lubricant. Apply as per manufacturer's instructions. For use with water up to 23°C. This material may fall under the scope of the GB Biocidal Products Regulations and EU Biocidal Products Regulations.",
      "exp": "30/11/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2310565",
      "holder": "Kurt Obermeier GmbH",
      "desc": "'KORASILON® Paste hochviskos' & 'KORASILON® Paste M-S 2-200'. White coloured (translucent) lubricants. Apply as per manufacturer's Product Data Sheet '30.01.2023'. For use with water up to 85°C.",
      "exp": "31/10/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250755004",
      "holder": "Loxeal Srl",
      "desc": "'Loxeal Olio 1000'. Clear, silicone oil based lubricant. For use with water up to 70°C.",
      "exp": "31/07/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "241055012",
      "holder": "Lubricant Consult GmbH",
      "desc": "'Turmsilon GL 320-G'. White coloured silicone grease/lubricant. For use with water up to 85°C.",
      "exp": "31/10/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2312501",
      "holder": "MacDermid Enthone Ltd.",
      "desc": "'Vinoleo SO350'. White coloured (translucent), silicone oil lubricant. For use with water up to 85°C.",
      "exp": "31/12/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240555010",
      "holder": "MacDermid Enthone Ltd.",
      "desc": "'Vinoleo SS'. Colourless lubricant to be applied in accordance with manufacturer's TDS reference '163460 version 2'. For use with water up to 85°C.",
      "exp": "31/05/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2307505",
      "holder": "MacDermid Ltd.",
      "desc": "'Vinoleo 77/14'. Amber coloured, soap based lubricant. Apply as per manufacturer's instructions. For use with water up to 23°C.",
      "exp": "31/07/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2203526",
      "holder": "MacDermid Ltd.",
      "desc": "'Vinoleo ME'. Amber coloured lubricant to be applied as per manufacturer's instructions '163771', dated April 2016. For use with water up to 60°C.",
      "exp": "31/03/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2306508",
      "holder": "Macon Research S.R.L.",
      "desc": "'GPB2, GPB3, GPB4 & GPB6'. White coloured, liquid lubricants. For use with water up to 85°C.",
      "exp": "30/06/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260655011",
      "holder": "MACON RESEARCH S.R.L.",
      "desc": "'MACONFLUID GP 052'. Colourless liquid oil. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/06/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251255046",
      "holder": "MACON RESEARCH S.R.L.",
      "desc": "'MACONSIL 2312 E'. White coloured (opaque) silicone-based lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/12/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260755013",
      "holder": "MACON RESEARCH S.R.L.",
      "desc": "'MACONGREASE ADP 10'. White coloured (opaque), soft lubricant. Apply as per manufacturer's technical data sheet. For use with water up to 85°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "31/07/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260955015",
      "holder": "Metalube Group Ltd.",
      "desc": "'Arvina SG3'. White coloured (opaque), silicone oil based lubricant. Apply as per manufacturer's technical data sheet. For use with water up to 85°C.",
      "exp": "30/09/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355008",
      "holder": "New Tech Lubes Ltd",
      "desc": "'FS Sill Tech '. Off-white coloured (opaque) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2311558",
      "holder": "Novagard",
      "desc": "'Novagard Versilube G662'. Colourless (translucent) silicone lubricant. Apply as per packaging instructions. For use with water up to 65°C.",
      "exp": "30/11/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240655034",
      "holder": "ODSi Lubricant Technology Co.,Ltd",
      "desc": "'ODSi-PUMP111'. White coloured silicone grease. For use with water up to 85°C.",
      "exp": "30/06/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240655035",
      "holder": "ODSi Lubricant Technology Co.,Ltd",
      "desc": "'ODSi-PUMP227'. White coloured fluorinated polymer grease. For use with water up to 85°C.",
      "exp": "30/06/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240355023",
      "holder": "OKS Spezialschmierstoffe GmbH",
      "desc": "'OKS 1035/1'. Colourless (transparent) Silicone Oil lubricant. Apply as per manufacturer's Product Information dated '13.02.2024'. Between March 2024 and July 2024, the material is for use with water up to 60°C. Between August 2024 and March 2029, the material is for use with water up to 85°C.",
      "exp": "31/03/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251055006",
      "holder": "Pennwhite Ltd",
      "desc": "'Greasil 4000'. White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/10/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355030",
      "holder": "Polypipe Limited (Trading as Polypipe Building Products)",
      "desc": "'SG100'. Off-white coloured (opaque) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2211519",
      "holder": "Polypipe Limited (trading as Polypipe Building Products)",
      "desc": "'SG300'. Clear (colourless) silicone spray lubricant. Apply as per manufacturer's datasheet 'issue 1' dated January 2022. For use with water up to 85°C.",
      "exp": "30/11/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355031",
      "holder": "Polypipe Limited (Trading as Polypipe Building Products)",
      "desc": "'SIL500'. Off-white coloured (opaque) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555018",
      "holder": "Polypipe Limited (Trading as Polypipe Building Products)",
      "desc": "'Polypipe Silicone Spray Lubricant SG 300'. Clear, Silicone Lubricant Spray. Apply as per manufacturer's TDS, 'issue 2', dated 'November 2022'. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302508",
      "holder": "Proventus UK Ltd.",
      "desc": "'Profood High Temp 2'. white coloured (translucent) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302575",
      "holder": "Regin Products Limited",
      "desc": "'REGZ40 & REGZ41'. white coloured (translucent) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240255015",
      "holder": "Regin Products Limited",
      "desc": "'REGZ09 - Premier Giant Silicone Spray'. Clear liquid lubricant. Apply as per manufacturer`s instructions which appear on the spray packaging. For use with water up to 85°C",
      "exp": "28/02/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208582",
      "holder": "ROCOL, A Division of ITW Limited",
      "desc": "'Sapphire Aqua Sil' (translucent, white coloured) & 'Sapphire Aqua Hi Load' (grey coloured).  Silicone oil based lubricants. Apply as per manufacturer's technical data sheet. For use with water up to 85°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355001",
      "holder": "Rutpen Ltd.",
      "desc": "'RP380s & RP361'. Off-white coloured (opaque) silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302567",
      "holder": "Saint-Gobain PAM Canalisation",
      "desc": "'BLUPAM'. Blue coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2211516",
      "holder": "Sanglier Ltd",
      "desc": "'Sanglier SIlicone Spray (1-1)'. Clear (colourless) silicone spray lubricant. Apply as per manufacturer's TDS 'issue 1' dated 28/01/2022. For use with water up to 85°C.",
      "exp": "30/11/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2205550",
      "holder": "Sarco Stopper Ltd.",
      "desc": "'Hydro 90'. Clear, silicone lubricant aerosol. Apply as per manufacturer's instructions 'version 1.0' dated 'June 2022'. For use with water up to 85°C.",
      "exp": "31/05/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302574",
      "holder": "Sealants International Ltd.",
      "desc": "'Silicone Grease WA'. white coloured (translucent) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2205519",
      "holder": "Selden Research Ltd.",
      "desc": "'K422'. Clear, silicone lubricant aerosol. Apply as per manufacturer's instructions 'version 1.0' dated 'May 2022'. For use with water up to 85°C.",
      "exp": "31/05/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "241055045",
      "holder": "SHENZHEN EUBO NEW MATERIAL TECHNOLOGY CO.,LTD",
      "desc": "'T100M'. White coloured (translucent) grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/10/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2212566",
      "holder": "Shenzhen Runwanxin Lubricating Material Co., Ltd.",
      "desc": "'SYL-8668'. White coloured (opaque) grease. For use with water up to 70°C.",
      "exp": "31/12/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2311508",
      "holder": "Shenzhen Sunyouhe Lubricate Material Co.,Ltd",
      "desc": "'SYH-PH215'. White coloured grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/11/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260755004",
      "holder": "Shenzhen Volyke Technology Co. Ltd.",
      "desc": "'SAGITTA VP 763 Silicone Grease'. White coloured, opaque silicone grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/07/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250755020",
      "holder": "Specialty Electronic Materials Switzerland GmbH.",
      "desc": "'Molykote® G-5511'. White coloured (opaque), silicone based grease. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/07/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2307544",
      "holder": "STL Trading Company t/a ProSolve",
      "desc": "'ProSolve Pipe Jointing Lubricant'. Amber coloured, soap based lubricant. Apply as per manufacturer's instructions. For use with water up to 23°C.",
      "exp": "31/07/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208500",
      "holder": "Superior Seals Ltd.",
      "desc": "'S350 Silicone Fluid'. Colourless (transparent) silicone lubricant. Apply as per manufacturer's instructions for use 'LDAP-009', issue 1 dated May 2021. For use with water up to 85°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "241255074",
      "holder": "Tecnolubeseal S.p.A",
      "desc": "'7740 WPG'. White coloured, silicone based lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "31/12/2029",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2209552",
      "holder": "Tecnolubeseal S.p.A",
      "desc": "'Carbonfluortec 9720'. White coloured (opaque) lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/09/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355068",
      "holder": "The Highbourne Group, City Plumbing Supplies",
      "desc": "'665017/CPS' & '304763 - Tradesave'. Off-white coloured (opaque) silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2203503",
      "holder": "Thomas Grozier and Son Pty. Ltd.",
      "desc": "'BK Standard Lubricant'. Clear (colourless), translucent, soap based lubricant paste. For use with water up to 60°C.",
      "exp": "31/03/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302561",
      "holder": "Tygris Ltd.",
      "desc": "'PROTEAN Silicone Paste'. white coloured (translucent) silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2206514",
      "holder": "Unipak A/S",
      "desc": "'Glidex Silicone Paste'. White coloured lubricant. For use with water up to 60°C.",
      "exp": "30/06/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2206513",
      "holder": "Unipak A/S",
      "desc": "'Glidex Tap Lubricant'. White coloured silicone lubricant. For use with water up to 60°C.",
      "exp": "30/06/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2302571",
      "holder": "Unipak A/S",
      "desc": "'Unipak Glidex Blue Gel'. Blue coloured lubricant. Apply as per manufacturer's instructions. No cure required. For use with water up to 23°C.",
      "exp": "29/02/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2308516",
      "holder": "Vanzon (Sino Hong Kong) Co. Ltd.",
      "desc": "'Rubber Lub-A3'. Orange/amber coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2028",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251055035",
      "holder": "Vapurcu Kimya Bitkisel Sabun ve Ins. San. Tic. Ltd. Sti.",
      "desc": "'WL1225 Lubricant Soft Soap'. Amber coloured (translucent) lubricant. Apply as per manufacturer's IFU dated 22nd April 2025. For use with water up to 65°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "31/10/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2211549",
      "holder": "Victaulic Europe BV",
      "desc": "'Victaulic Lubricant'. Beige coloured lubricant. Apply as per manufacturer's instructions. For use with water up to 85°C.",
      "exp": "30/11/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250755061",
      "holder": "VIP Polymers Ltd.",
      "desc": "'VPL500T/VPL500B VIP Seal Lubricant'. White coloured (opaque), water based lubricant. For use with water up to 23°C.",
      "exp": "31/07/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251255062",
      "holder": "VIP Polymers Ltd.",
      "desc": "'VIP Universal Pipe Lubricant'. Amber coloured (translucent) lubricant. Apply as per manufacturer's instructions. For use with water up to 23°C. This material incorporates a natural ingredient. Please note that water companies will evaluate the evidence provided and may ask for more information and they reserve the right to refuse installation.",
      "exp": "31/12/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250755074",
      "holder": "Weld-On Europe B.V.",
      "desc": "'Weld-On, E-Z Weld & Weld-All'. White coloured (opaque), water based lubricants. For use with water up to 23°C.",
      "exp": "31/07/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "2208590",
      "holder": "Wolseley UK Ltd.",
      "desc": "'F15220 Center Silicone Lubricant'. White coloured silicone grease. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/08/2027",
      "sec": "5160 Lubricants"
    },
    {
      "num": "250555040",
      "holder": "Wolseley UK Ltd.",
      "desc": "'CB Silicone Lubricant Spray (code: F15215)'. Clear, Silicone Lubricant Spray. Apply as per manufacturer's packaging instructions. For use with water up to 85°C.",
      "exp": "31/05/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "260355005",
      "holder": "Wolseley UK Ltd.",
      "desc": "'F15222 Center & PHCB042 Center'. Off-white coloured (opaque) silicone greases. Apply as per manufacturer's instructions. For use with water up to 65°C.",
      "exp": "31/03/2031",
      "sec": "5160 Lubricants"
    },
    {
      "num": "251055009",
      "holder": "Xinxing Ductile Iron pipes Co., Ltd.",
      "desc": "'SH Special Seal grease'. Opaque, white coloured silicone grease. Apply as per manufacturer's instructions. No cure required. For use with water up to 65°C.",
      "exp": "31/10/2030",
      "sec": "5160 Lubricants"
    },
    {
      "num": "240455043",
      "holder": "Yuchen Tech (HK) Co. Ltd.",
      "desc": "'LUBKOTE® E352, LUBKOTE® SG96(N96), LUBKOTE® SG98(N98)'. White coloured lubricants. Apply as per manufacturer's product data sheet 'YC20231201-1'. For use with water up to 85°C.",
      "exp": "30/04/2029",
      "sec": "5160 Lubricants"
    }
  ];


  const oilIndex = [
    { id: "idx-mobilgear-626", brand: "Mobil", name: "Mobilgear 626", aliases: ["Mobilgear 600 626", "Mobil Gear 626"], discontinued: true, app: "gear", isoVg: 68, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 68", "ISO 12925-1 CKC 68"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-68", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-627", brand: "Mobil", name: "Mobilgear 627", aliases: ["Mobilgear 600 627"], discontinued: true, app: "gear", isoVg: 100, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 100", "ISO 12925-1 CKC 100"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-100", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-629", brand: "Mobil", name: "Mobilgear 629", aliases: ["Mobilgear 600 629"], discontinued: true, app: "gear", isoVg: 150, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 150", "ISO 12925-1 CKC 150"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-150", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-630", brand: "Mobil", name: "Mobilgear 630", aliases: ["Mobilgear 600 630", "Mobil Gear 630", "Mobilgear630"], discontinued: true, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 220", "ISO 12925-1 CKC 220"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-220", sources: ["mobilgear600LegacyPds", "mobilgear630XrefSwantek", "mobilgear630XrefPsc", "mobilgear600XrefMullen"], warn: "⚠ Several distributor listings state that Mobilgear 600 XP 220 replaces Mobilgear 630. An ExxonMobil supersession notice was not found on 29 Dec 2026." },
    { id: "idx-mobilgear-632", brand: "Mobil", name: "Mobilgear 632", aliases: ["Mobilgear 600 632"], discontinued: true, app: "gear", isoVg: 320, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 320", "ISO 12925-1 CKC 320"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-320", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-634", brand: "Mobil", name: "Mobilgear 634", aliases: ["Mobilgear 600 634"], discontinued: true, app: "gear", isoVg: 460, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 460", "ISO 12925-1 CKC 460"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-460", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-636", brand: "Mobil", name: "Mobilgear 636", aliases: ["Mobilgear 600 636"], discontinued: true, app: "gear", isoVg: 680, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP 680", "ISO 12925-1 CKC 680"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-mobilgear-600-xp-680", sources: ["mobilgear600LegacyPds", "mobilgear600XrefMullen"], warn: "⚠ Old→new mapping is from a distributor cross-reference, not an ExxonMobil supersession notice found on 29 Dec 2026." },
    { id: "idx-mobilgear-600-xp-68", brand: "Mobil", name: "Mobilgear 600 XP 68", aliases: ["Mobilgear 600XP 68", "Mobilgear XP 68"], discontinued: false, app: "gear", isoVg: 68, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: null, replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-100", brand: "Mobil", name: "Mobilgear 600 XP 100", aliases: ["Mobilgear 600XP 100"], discontinued: false, app: "gear", isoVg: 100, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: null, replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-150", brand: "Mobil", name: "Mobilgear 600 XP 150", aliases: ["Mobilgear 600XP 150"], discontinued: false, app: "gear", isoVg: 150, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "mobilgear-600-xp-150", replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-220", brand: "Mobil", name: "Mobilgear 600 XP 220", aliases: ["Mobilgear 600XP 220", "Mobil Gear 600 XP 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "mobilgear-600-xp-220", replacementId: null, sources: ["mobilgear600xp", "mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-320", brand: "Mobil", name: "Mobilgear 600 XP 320", aliases: ["Mobilgear 600XP 320"], discontinued: false, app: "gear", isoVg: 320, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "mobilgear-600-xp-320", replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-460", brand: "Mobil", name: "Mobilgear 600 XP 460", aliases: ["Mobilgear 600XP 460"], discontinued: false, app: "gear", isoVg: 460, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: null, replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-mobilgear-600-xp-680", brand: "Mobil", name: "Mobilgear 600 XP 680", aliases: ["Mobilgear 600XP 680"], discontinued: false, app: "gear", isoVg: 680, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKC"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: null, sources: ["mobilgear600xpSeries"] },
    { id: "idx-omala-oil-220", brand: "Shell", name: "Omala Oil 220", aliases: ["Shell Omala Oils 220", "Shell Omala 220"], discontinued: true, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: null, replacementId: "idx-omala-s2-g-220", sources: ["omalaS2G220"] },
    { id: "idx-omala-s2-g-220", brand: "Shell", name: "Omala S2 G 220", aliases: ["Shell Omala S2 G 220"], discontinued: true, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: null, replacementId: "idx-omala-s2-gx-220", sources: ["omalaS2G220", "omalaS2GxFromS2G"], warn: "⚠ Omala S2 G 220 → Omala S2 GX 220 is from a distributor page, not a Shell supersession notice found on 29 Dec 2026." },
    { id: "idx-omala-f-220", brand: "Shell", name: "Omala F 220", aliases: ["Shell Omala F 220"], discontinued: true, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-omala-s2-gx-220", sources: ["omalaS2GxFromS2G"], warn: "⚠ Omala F 220 → Omala S2 GX 220 is from a distributor page, not a Shell supersession notice found on 29 Dec 2026." },
    { id: "idx-omala-s2-gx-150", brand: "Shell", name: "Omala S2 GX 150", aliases: ["Shell Omala S2 GX 150"], discontinued: false, app: "gear", isoVg: 150, typeLabel: "enclosed gear EP", standards: ["ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "omala-s2-gx-150", replacementId: null, sources: ["omalaS2Gx150"] },
    { id: "idx-omala-s2-gx-220", brand: "Shell", name: "Omala S2 GX 220", aliases: ["Shell Omala S2 GX 220", "Omala 220 GX", "Omala 220", "Shell Omala 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "DIN 51517-4 CLPX", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "omala-s2-gx-220", replacementId: null, sources: ["omalaS2GX220"] },
    { id: "idx-omala-s4-we-220", brand: "Shell", name: "Omala S4 WE 220", aliases: ["Shell Omala S4 WE 220", "Shell Tivela S 220", "Tivela S 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear PAG (worm)", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "pag", catalogueId: "omala-s4-we-220", replacementId: null, sources: ["omalaS4WE220"] },
    { id: "idx-tivela-s", brand: "Shell", name: "Tivela S 220", aliases: ["Shell Tivela S", "Tivela S"], discontinued: true, app: "gear", isoVg: 220, typeLabel: "enclosed gear PAG (worm)", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "pag", catalogueId: null, replacementId: "idx-omala-s4-we-220", sources: ["omalaS4WE220"] },
    { id: "idx-alpha-sp-150", brand: "Castrol", name: "Alpha SP 150", aliases: ["Castrol Alpha SP 150"], discontinued: false, app: "gear", isoVg: 150, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: "alpha-sp-150", replacementId: null, sources: ["alphaSpRange"] },
    { id: "idx-alpha-sp-220", brand: "Castrol", name: "Alpha SP 220", aliases: ["Castrol Alpha SP 220", "AlphaSP 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: "alpha-sp-220", replacementId: null, sources: ["alphaSP"] },
    { id: "idx-alpha-sp-320", brand: "Castrol", name: "Alpha SP 320", aliases: ["Castrol Alpha SP 320"], discontinued: false, app: "gear", isoVg: 320, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: "alpha-sp-320", replacementId: null, sources: ["alphaSpRange"] },
    { id: "idx-carter-ep-220", brand: "TotalEnergies", name: "Carter EP 220", aliases: ["Total Carter EP 220", "TotalEnergies Carter EP 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "carter-ep-220", replacementId: null, sources: ["carterEp"] },
    { id: "idx-renolin-clp-220", brand: "Fuchs", name: "Renolin CLP 220", aliases: ["FUCHS RENOLIN CLP 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "mineral", catalogueId: "renolin-clp-220", replacementId: null, sources: ["renolinClp220"] },
    { id: "idx-gem-1-220-n", brand: "Klüber", name: "Klüberoil GEM 1-220 N", aliases: ["Kluberoil GEM 1-220 N", "GEM 1-220 N"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKC 220"], specFamily: "clp", specRank: 1, baseOil: "mineral", catalogueId: "kluberoil-gem-1-220-n", replacementId: null, sources: ["kluberoilGem1N", "kluberoilGem1NPage"] },
    { id: "idx-glygoyle-220", brand: "Mobil", name: "Glygoyle 220", aliases: ["Mobil Glygoyle 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear PAG", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKPG"], specFamily: "clp", specRank: 1, baseOil: "pag", catalogueId: "glygoyle-220", replacementId: null, sources: ["glygoyleSeries"] },
    { id: "idx-gh-6-220", brand: "Klüber", name: "Klübersynth GH 6-220", aliases: ["Klubersynth GH 6-220", "GH 6-220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear PAG", standards: ["DIN 51502 CLP PG 220", "ISO 12925-1 CKC 220"], specFamily: "clp", specRank: 1, baseOil: "pag", catalogueId: "klubersynth-gh-6-220", replacementId: null, sources: ["klubersynthGh6", "klubersynthGh6Page"] },
    { id: "idx-unisyn-clp-220", brand: "Fuchs", name: "Renolin Unisyn CLP 220", aliases: ["RENOLIN UNISYN CLP 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear EP", standards: ["DIN 51517-3 CLP", "ISO 12925-1 CKD"], specFamily: "clp", specRank: 2, baseOil: "pao", catalogueId: "renolin-unisyn-clp-220", replacementId: null, sources: ["renolinUnisynClp220"] },
    { id: "idx-tellus-oil-46", brand: "Shell", name: "Tellus Oil 46", aliases: ["Shell Tellus Oils 46", "Shell Tellus 46", "Tellus 46"], discontinued: true, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["ISO 11158 HM", "DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-tellus-s2-m-46", sources: ["tellusS2M46"] },
    { id: "idx-tellus-s2-m-46", brand: "Shell", name: "Tellus S2 M 46", aliases: ["Shell Tellus S2 M 46"], discontinued: true, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["ISO 11158 HM", "DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: null, replacementId: "idx-tellus-s2-mx-46", sources: ["tellusS2M46", "tellusS2MxReplace"] },
    { id: "idx-tellus-s2-mx-32", brand: "Shell", name: "Tellus S2 MX 32", aliases: ["Shell Tellus S2 MX 32"], discontinued: false, app: "hydraulic", isoVg: 32, typeLabel: "hydraulic HM / HLP", standards: ["ISO 11158 HM", "DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "tellus-s2-mx-32", replacementId: null, sources: ["tellusS2Mx32"] },
    { id: "idx-tellus-s2-mx-46", brand: "Shell", name: "Tellus S2 MX 46", aliases: ["Shell Tellus S2 MX 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["ISO 11158 HM", "DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "tellus-s2-mx-46", replacementId: null, sources: ["tellusS2MX46"] },
    { id: "idx-hyspin-aws-46", brand: "Castrol", name: "Hyspin AWS 46", aliases: ["Castrol Hyspin AWS 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["DIN 51524-2 HLP", "ISO 11158 HM"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "hyspin-aws-46", replacementId: null, sources: ["hyspinAWS"] },
    { id: "idx-dte-25", brand: "Mobil", name: "DTE 25", aliases: ["Mobil DTE 25", "Mobil DTE 20 Series 25"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "dte-25", replacementId: null, sources: ["mobilDte20"] },
    { id: "idx-dte-10-excel-46", brand: "Mobil", name: "DTE 10 Excel 46", aliases: ["Mobil DTE 10 Excel 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HV / HVLP", standards: ["DIN 51524-2 HLP", "DIN 51524-3 HVLP", "ISO 11158 L-HM", "ISO 11158 L-HV"], specFamily: "hvlp", specRank: 2, baseOil: "synthetic", catalogueId: "dte-10-excel-46", replacementId: null, sources: ["mobilDte10Excel"] },
    { id: "idx-azolla-zs-46", brand: "TotalEnergies", name: "Azolla ZS 46", aliases: ["Total Azolla ZS 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["ISO 11158 HM", "DIN 51524-2 HLP"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "azolla-zs-46", replacementId: null, sources: ["azollaZs"] },
    { id: "idx-renolin-b-46", brand: "Fuchs", name: "Renolin B 15 VG 46", aliases: ["RENOLIN B 46", "Fuchs Renolin B 15"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic HM / HLP", standards: ["DIN 51524-2 HLP", "ISO 6743-4 HM"], specFamily: "hlp", specRank: 1, baseOil: "mineral", catalogueId: "renolin-b-15-vg-46", replacementId: null, sources: ["renolinB15Vg46"] },
    { id: "idx-corena-s3-r-46", brand: "Shell", name: "Corena S3 R 46", aliases: ["Shell Corena S3 R 46"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "rotary compressor", standards: ["ISO 6743-3 L-DAH"], specFamily: "dah", specRank: 2, baseOil: "unknown", catalogueId: "corena-s3-r-46", replacementId: null, sources: ["corenaS3R46"] },
    { id: "idx-corena-s4-r-46", brand: "Shell", name: "Corena S4 R 46", aliases: ["Shell Corena S4 R 46"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "rotary compressor", standards: ["ISO 6743-3 L-DAJ"], specFamily: "daj", specRank: 3, baseOil: "synthetic", catalogueId: "corena-s4-r-46", replacementId: null, sources: ["corenaS4R46"] },
    { id: "idx-corena-p-100", brand: "Shell", name: "Corena P 100", aliases: ["Shell Corena P", "Shell Corena P 100"], discontinued: true, app: "compressor-piston", isoVg: 100, typeLabel: "piston compressor", standards: ["DIN 51506 VBL", "ISO 6743-3 L-DAA"], specFamily: "vbl", specRank: 1, baseOil: "unknown", catalogueId: null, replacementId: "idx-corena-s2-p-100", sources: ["corenaS2P100"] },
    { id: "idx-corena-s2-p-100", brand: "Shell", name: "Corena S2 P 100", aliases: ["Shell Corena S2 P 100"], discontinued: false, app: "compressor-piston", isoVg: 100, typeLabel: "piston compressor", standards: ["DIN 51506 VBL", "ISO 6743-3 L-DAA"], specFamily: "vbl", specRank: 1, baseOil: "unknown", catalogueId: "corena-s2-p-100", replacementId: null, sources: ["corenaS2P100"] },
    { id: "idx-corena-s4-p-100", brand: "Shell", name: "Corena S4 P 100", aliases: ["Shell Corena S4 P 100"], discontinued: false, app: "compressor-piston", isoVg: 100, typeLabel: "piston compressor", standards: ["DIN 51506 VDL 100", "ISO 6743-3 L-DAB"], specFamily: "vdl", specRank: 3, baseOil: "ester", catalogueId: "corena-s4-p-100", replacementId: null, sources: ["corenaS4P100"] },
    { id: "idx-rarus-427", brand: "Mobil", name: "Rarus 427", aliases: ["Mobil Rarus 427"], discontinued: false, app: "compressor-piston", isoVg: 100, typeLabel: "piston compressor", standards: ["China GB/T 12691-2021 L-DAB"], specFamily: "dab", specRank: 2, baseOil: "mineral", catalogueId: "rarus-427", replacementId: null, sources: ["mobilRarus400"] },
    { id: "idx-aircol-pd-46", brand: "Castrol", name: "Aircol PD 46", aliases: ["Castrol Aircol PD 46"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "rotary compressor", standards: ["DIN 51506 VDL", "ISO 6743-3 DAG"], specFamily: "dag", specRank: 1, baseOil: "mineral", catalogueId: "aircol-pd-46", replacementId: null, sources: ["aircolPd"] },
    { id: "idx-dacnis-sh-46", brand: "TotalEnergies", name: "Dacnis SH 46", aliases: ["Total Dacnis SH 46"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "rotary compressor", standards: ["ISO 6743-3 DAJ", "DIN 51506 VDL"], specFamily: "daj", specRank: 3, baseOil: "pao", catalogueId: "dacnis-sh-46", replacementId: null, sources: ["dacnisSh"] },
    { id: "idx-unisyn-ol-46", brand: "Fuchs", name: "Renolin Unisyn OL 46", aliases: ["RENOLIN UNISYN OL 46"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "rotary compressor", standards: ["DIN 51506 VDL"], specFamily: "vdl", specRank: 3, baseOil: "pao", catalogueId: "renolin-unisyn-ol-46", replacementId: null, sources: ["renolinUnisynOl46"] },
    { id: "idx-summit-ps-200", brand: "Klüber", name: "Summit PS 200", aliases: ["Klüber Summit PS 200", "Kluber Summit PS 200"], discontinued: false, app: "compressor-rotary", isoVg: 46, typeLabel: "compressor", standards: [], specFamily: "compressor", specRank: 1, baseOil: "ester", catalogueId: "summit-ps-200", replacementId: null, sources: ["kluberSummitPs"] },
    { id: "idx-dte-746", brand: "Mobil", name: "DTE 746", aliases: ["Mobil DTE 746", "Mobil DTE Light"], discontinued: false, app: "turbine", isoVg: 46, typeLabel: "turbine", standards: ["DIN 51515-1", "DIN 51515-2"], specFamily: "turbine", specRank: 1, baseOil: "mineral", catalogueId: "dte-746", replacementId: null, sources: ["mobilDte700"] },
    { id: "idx-turbo-t-46", brand: "Shell", name: "Turbo Oil T 46", aliases: ["Shell Turbo T 46", "Shell Turbo Oil T 46"], discontinued: false, app: "turbine", isoVg: 46, typeLabel: "turbine", standards: ["ISO 8068 L-TSA", "DIN 51515-1 L-TD"], specFamily: "turbine", specRank: 1, baseOil: "mineral", catalogueId: "turbo-t-46", replacementId: null, sources: ["turboT46"] },
    { id: "idx-perfecto-t-46", brand: "Castrol", name: "Perfecto T 46", aliases: ["Castrol Perfecto T 46"], discontinued: false, app: "turbine", isoVg: 46, typeLabel: "turbine", standards: ["DIN 51515-1 L-TD"], specFamily: "turbine", specRank: 1, baseOil: "mineral", catalogueId: "perfecto-t-46", replacementId: null, sources: ["perfectoT"] },
    { id: "idx-preslia-46", brand: "TotalEnergies", name: "Preslia 46", aliases: ["Total Preslia 46"], discontinued: false, app: "turbine", isoVg: 46, typeLabel: "turbine", standards: ["ISO 8068", "DIN 51515"], specFamily: "turbine", specRank: 1, baseOil: "mineral", catalogueId: "preslia-46", replacementId: null, sources: ["preslia46"] },
    { id: "idx-cassida-gl-220", brand: "Fuchs Cassida", name: "Cassida Fluid GL 220", aliases: ["Cassida GL 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear, NSF H1", standards: [], specFamily: "h1-gear", specRank: 1, baseOil: "unknown", catalogueId: "cassida-gl-220", replacementId: null, sources: ["nsfWhite"] },
    { id: "idx-optileb-gt-220", brand: "Castrol", name: "Optileb GT 220", aliases: ["Castrol Optileb GT 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear, NSF H1", standards: [], specFamily: "h1-gear", specRank: 1, baseOil: "unknown", catalogueId: "optileb-gt-220", replacementId: null, sources: ["nsfWhite"] },
    { id: "idx-shc-cibus-220", brand: "Mobil", name: "SHC Cibus 220", aliases: ["Mobil SHC Cibus 220"], discontinued: false, app: "gear", isoVg: 220, typeLabel: "enclosed gear, NSF H1", standards: [], specFamily: "h1-gear", specRank: 1, baseOil: "unknown", catalogueId: "shc-cibus-220", replacementId: null, sources: ["nsfWhite"] },
    { id: "idx-cassida-hf-46", brand: "Fuchs Cassida", name: "Cassida Fluid HF 46", aliases: ["Cassida HF 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic, NSF H1", standards: [], specFamily: "h1-hyd", specRank: 1, baseOil: "unknown", catalogueId: "cassida-hf-46", replacementId: null, sources: ["nsfWhite"] },
    { id: "idx-optileb-hy-46", brand: "Castrol", name: "Optileb HY 46", aliases: ["Castrol Optileb HY 46"], discontinued: false, app: "hydraulic", isoVg: 46, typeLabel: "hydraulic, NSF H1", standards: [], specFamily: "h1-hyd", specRank: 1, baseOil: "unknown", catalogueId: "optileb-hy-46", replacementId: null, sources: ["nsfWhite"] }
  ];

  const oilGaps = [
    "Not every legacy or regional oil name is listed. If a search finds nothing, use the equipment plate and the current maker data sheet.",
    "Grease equivalents are not in this section yet.",
    "The equipment maker's approved-lubricant list wins over any match shown here.",
    "Old→new names are taken from maker data sheets where those sheets print a previous name. Distributor cross-references are marked ⚠."
  ];

  const wrasRead = "8 Dec 2026";

  const nsfRead = "28 Nov 2026, 00:15 Eastern Time";

  return { sources, terms, isoVg, agma, saeGear, saeIsoApprox, nlgi, din51502temp,
    thickeners, compatIds, compat, products, machines, fittingTypes, threads, calc,
    wras, wrasRead, nsfRead, oilIndex, oilGaps };
})();

if (typeof module !== "undefined") module.exports = { LUBE_DATA };
