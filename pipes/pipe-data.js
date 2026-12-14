/* =====================================================================
 * pipe-data.js  —  THE PIPE AND COUPLING DATA  (Pipe Reference app)
 * ---------------------------------------------------------------------
 * Pure data, no logic. Logic lives in pipe-logic.js.
 * Everything is inside ONE global object, PIPE_DATA, so this file can
 * sit on the same page as Flange ID (flange-data.js) without clashes.
 *
 *   PIPE_DATA.sources    id -> { title, url }   (every value cites one)
 *   PIPE_DATA.materials  pipe materials: coatings, linings, suitability
 *   PIPE_DATA.series     one entry = one standard + one class/schedule/SDR
 *                       each material and series has ukCommon: { ok, reason }
 *   PIPE_DATA.peDnEquiv  PE OD -> "matching" DN (equivalent bore)
 *   PIPE_DATA.couplings  couplings and flange adaptors with OD ranges
 *   PIPE_DATA.services   the suitability headings
 *   PIPE_DATA.families   All / Plastics / Metals filter and its sub-chips
 *   PIPE_DATA.plastics   PVC / ABS system groups for the Plastics tab
 *   PIPE_DATA.galvanised galvanised-steel notes (EN 10255 + EN 10240)
 *
 * SERIES ROWS
 *   columns   names the values in each row, e.g. ['dn','od','wall']
 *     dn    nominal size DN (mm). OD-sized plastics have no dn column;
 *           pipe-logic.js works out a matching / similar DN instead.
 *     nps   imperial nominal size text, e.g. '4"'
 *     nom   nominal label for OD-sized pipe where the name is not the OD
 *           (e.g. ABS waste '32 mm' really has a 36 mm OD)
 *     od    outside diameter, mm
 *     wall  wall thickness, mm (null = the standard does not fix one)
 *   wallBasis  'nominal' | 'minimum' | 'derived'  — what the wall means
 *   wallMax  optional map, same keys as unverified: the standard’s maximum wall
 *   wallNom  optional map: a manufacturer’s published product / mean wall
 *   unverified { key: why }  key = dn (or od for OD-sized series). These
 *           rows get a ⚠ in the app. Never guess: null + a note instead.
 *           Do not ⚠ a minimum just because a retailer quotes a thicker
 *           wall that sits inside the standard min–max band.
 *
 * ID (bore) is never stored: the app calculates OD − 2 × wall and labels
 * it "nominal". Linings (e.g. cement mortar) make the real bore smaller.
 * ===================================================================== */

const PIPE_DATA = (() => {

  /* ------------------------------------------------------------------
   * SOURCES — every table and product below points at one of these.
   * All were opened and read on 26 Nov 2026.
   * ------------------------------------------------------------------ */
  const sources = {
    en545: { title: 'BS EN 545:2010 Tables 9, 16, 17 and clause 4.5.2 (ductile iron, water)',
      url: 'https://www.hawsd.com/d/files/bs-en-545-2010-ductile-iron-pipes,fittings,accessories-and-their-joints-for-water-pipelines-requirements-and-test-methods.pdf' },
    eadips: { title: 'EADIPS handbook ch. 5, Table 5.1 — EN 545 minimum wall by C-class (cross-check)',
      url: 'https://media.eadips.org/wp-content/downloads/handbuch-en/chap-05-wall-thickness-calculation.pdf' },
    en598: { title: 'EN 598:2007+A1:2009 Table 11 (ductile iron, sewerage)',
      url: 'https://www.gxpipetech.com/uploads/file/20250724/piping-solutions-bs-en-598-2007a1-2009.pdf' },
    k9: { title: 'K9 class wall e = 9 × (0.5 + 0.001 DN), min 6 mm (ISO 2531 / EN 545:2006) — MESteel table',
      url: 'https://mesteel.com/product-info/carbon-steel/ductile-iron-pipes/ductile-iron-pipe-diameters' },
    k9b: { title: 'Electrotherm K7/K9 table (IS 8329) — K9 cross-check',
      url: 'https://www.electrothermdipipe.com/technical-specification.html' },
    b3610: { title: 'ASME B36.10M wall thickness table (LF Piping)',
      url: 'https://www.lfpiping.com/wp-content/uploads/2023/07/Wall-Thickness-and-unit-weight-of-welded-and-seamless-wrought-steel-pipe-ASME-B36.10M.pdf' },
    b3619: { title: 'ASME B36.19-2022 stainless pipe chart (Raykam)',
      url: 'https://raykamalloys.com/wp-content/uploads/2023/02/ASME-B36.19-2022-Pipe-Size-Chart.pdf' },
    en10255: { title: 'BS EN 10255 medium/heavy tube table (CMT Engineering)',
      url: 'https://www.cmt-engineering.co.uk/wp-content/uploads/2019/04/BS-EN10255-dimensions.pdf' },
    wask: { title: 'WASK Standard Outside Diameter Chart (EN 10220, imperial CI/AC BS 78/1211/486, GRP BS 5480, metric AC)',
      url: 'https://www.wask-uk.com/app/uploads/2024/09/WASK-Standard-Outside-Diameter-Chart.pdf' },
    iso1127: { title: 'DIN EN ISO 1127 Table 3 dimensions (RFF)',
      url: 'https://www.rff.de/_uploads/files/produkte/Datenblaetter/rff_pipes_DIN-EN-ISO-1127_dimensions_stainless.pdf' },
    en12201: { title: 'PE100 EN 12201-2 / ISO 4427 dimension table (Kontihidroplast)',
      url: 'https://nmtester.com/kontihidroplast/wp-content/uploads/2024/08/pe-100-tabela-za-dimenzii-i-pritisoci-en.pdf' },
    peDn: { title: 'PE OD → equivalent DN (HK WSD Table 22.09-2, via Mill-Pro)',
      url: 'https://www.mill-pro.com.hk/water/od-dn-conversion-table/' },
    en1452: { title: 'EN 1452 PVC-U dimensions (Engineering ToolBox)',
      url: 'https://www.engineeringtoolbox.com/EN-1452-PVC-U-pipes-d_2142.html' },
    en1401: { title: 'UNI EN 1401-1 PVC-U sewer pipe table (Lareter)',
      url: 'https://lareter.it/pdf/tubi%20pvc%20fognatura/DisciplinareUNIEN1401.pdf' },
    bspRoymech: { title: 'RoyMech — BSP pipe thread sizes to BS EN ISO 228-1 (G) and BS EN 10226-1 (R / Rp): TPI and major diameter',
      url: 'https://www.roymech.co.uk/Useful_Tables/Flanges/Pipe_Threads.html' },
    hoseGriflexHN: { title: 'Griflex HN clear braided PVC hose datasheet (polyester fibre braid, BS EN ISO 6224 / 5774)',
      url: 'https://www.griflex.com/wp-content/uploads/2019/04/Griflex_Datasheet_HN.pdf' },
    hoseCopelyPVK: { title: 'Copely PVK Glass clear PVC hose datasheet (polyester fibre braid, BS EN ISO 6224)',
      url: 'https://copely.com/wp-content/uploads/2025-Copely-Datasheets_09-PVK-v1.pdf' },
    hoseGriflexCU: { title: 'Griflex CU medium suction and delivery hose (PVC helix)',
      url: 'https://www.griflex.com/product/cu/' },
    hosePar6306: { title: 'PAR Group 6306 rubber water suction and delivery hose (EPDM, steel helix)',
      url: 'https://www.par-group.co.uk/hose-and-ducting/rubber-hose/rubber-water-hose/6306-rubber-water-suction-and-delivery-hose/' },
    hepworth: { title: 'Hepworth (Wavin) clay pipe weights and dimensions, Mar 2020',
      url: 'https://mediahub.wavin.com/m/4ec71850569904d4/original/Hepworth-Clay-pipe-weights-and-dimensions.pdf' },
    vjMaxiFit: { title: 'Viking Johnson MaxiFit & MaxiFitXtra couplings datasheet (DN40–300)',
      url: 'https://www.vikingjohnson.com/hr-hr/wp-content/uploads/2026/07/maxifit-xtra-ds-cec-011024-2.pdf' },
    vjMaxiFitBrochure: { title: 'Viking Johnson MaxiFit brochure issue 9.1 (pipe materials, PE repair rule)',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/MaxiFit_Brochure_ISSUE-9-1_0926_GB.pdf' },
    vjMaxiFitLarge: { title: 'Viking Johnson MaxiFit large diameter couplings datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/MaxiFit-Large-Dia-DS-C-011024.pdf' },
    vjMaxiDaptor: { title: 'Viking Johnson MaxiDaptor flange adaptors datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/MaxiDaptor-DS-FA-011024.pdf' },
    vjUltraGripC: { title: 'Viking Johnson UltraGrip couplings datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/UltraGrip-Couplings-DS-011024-3.pdf' },
    vjUltraGripCPage: { title: 'Viking Johnson UltraGrip couplings product page (material caveats)',
      url: 'https://www.vikingjohnson.com/product/ultragrip-couplings/' },
    vjUltraGripFA: { title: 'Viking Johnson UltraGrip flange adaptors datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/UltraGrip-FA-DS-011024.pdf' },
    vjUltraGripFAPage: { title: 'Viking Johnson UltraGrip flange adaptors product page (material caveats)',
      url: 'https://www.vikingjohnson.com/product/ultragrip-flange-adaptors/' },
    vjAquaFastC: { title: 'Viking Johnson AquaFast couplings 63–315 mm datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/AquaFast-Couplings-63mm-315mm-DS-011024.pdf' },
    vjAquaFastFA: { title: 'Viking Johnson AquaFast flange adaptors 63–315 mm datasheet',
      url: 'https://www.vikingjohnson.com/wp-content/uploads/2026/07/AquaFast-FA-63mm-315mm-DS-011024.pdf' },
    avk601: { title: 'AVK UK Series 601 Universal Supa® straight coupling (601/A-006)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/couplings/601-a-006' },
    avk603: { title: 'AVK UK Series 603 Universal Supa® flange adaptor (603/A-002)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/flange-adaptors/603-a-002' },
    avk621: { title: 'AVK UK Series 621 Supa Plus® coupling, PE (621/48-001)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/couplings/621-48-001' },
    avk623: { title: 'AVK UK Series 623 Supa Plus™ flange adaptor, PE/PVC (623/10-001)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/flange-adaptors/623-10-001' },
    avk631: { title: 'AVK UK Series 631 Supa Maxi™ straight coupling (631/00-001)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/couplings/631-00-001' },
    avk633: { title: 'AVK UK Series 633 Supa Maxi™ flange adaptor (633/00-001)',
      url: 'https://www.avkuk.co.uk/en-gb/product-finder/couplings-adaptors/flange-adaptors/633-00-001' },
    avkRange: { title: 'AVK UK fittings measuring & technical information (range overview incl. 602 step couplings)',
      url: 'https://www.avkuk.co.uk/-/media/websites/local-websites/avk-uk/files/downloads/product-information-and-cases/avk-fittings-measuring-and-technical-information.pdf?rev=aae9434eda2c43ee9d11cbf50300ea2a' },
    straubGrip: { title: 'STRAUB-GRIP datasheet ø21.3–711.2 (Technical Manual 2019)',
      url: 'https://www.straub.ch/fileadmin/Straub/Downloads/EN/Produkte/Grip-L/Datenblaetter/Datenblatt_TM2019_STRAUB-GRIP_21.3-711.2_stepped_48.3-168.3_en.pdf' },
    straubFlex: { title: 'STRAUB-FLEX 1 / FLEX 2 datasheet',
      url: 'https://straub.co.uk/pdf/datasheets/STRAUB%20Flex.pdf' },
    teekay: { title: 'Teekay pipe couplings brochure (heco, 06.25): Axilock-S, Axilock, stepped coupling',
      url: 'https://www.heco.de/cms/fileadmin/heco/Seiten/Wissenswertes/Downloads/Teekay_Prospekt_EN_06.25_WEB.pdf' },
    durapipePvc: { title: 'Durapipe PVC-U specification guide (imperial BS 3505 / BS 3506 min walls, metric EN 1452-2, ID tables, cements)',
      url: 'https://aliaxis.co.uk/website/aliaxis-uk/Downloads/Specification%20guides/Durapipe%20PVC_Specification%20guide.pdf' },
    durapipeAbs: { title: 'Durapipe SuperFLO ABS specification guide (imperial BS 5391, metric ISO 15493, temperature, WRAS, interchangeability)',
      url: 'https://www.aliaxis.co.uk/website/aliaxis-uk/Downloads/Specification%20guides/SuperFlo%20ABS%20_%20Specification%20guide.pdf' },
    eriksAbs: { title: 'ERIKS / Durapipe SuperFLO ABS metric pipe sheet (nominal wall, PN8/10)',
      url: 'https://shop.eriks.nl/GetPIMDocuments?catalogId=1000&language=en&mediaType=ProductOverview&productNumber=PR_EC010882_0014&storeId=100001' },
    bs3505np: { title: 'National Plastic: uPVC pressure pipe BS 3505 imperial range (mean OD and min/max wall by class C/D/E)',
      url: 'https://www.national-plastic.com/media/docs/np-Pressure-Pipe-System.pdf' },
    bs3505zen: { title: 'Zenith: BS 3505 / BS 3506 table (classes B, C, D, E, 6, 7; mean OD and wall)',
      url: 'https://www.zenithirrigation.com/bs-3505-3506.html' },
    wavinWaste: { title: 'Wavin OsmaSoil (PVC-U) and OsmaWaste (ABS, PP) technical specification',
      url: 'https://promo.wavin.com/hubfs/UK/ABM/Wavin-OsmaSoil-Ring-Seal-Solvent-Weld-OsmaWaste-ABS-and-PP-Technical-Specification.pdf' },
    floplastAbs: { title: 'FloPlast 32/40/50 mm ABS solvent-weld waste tech sheet (OD / ID, temperature, cement)',
      url: 'https://media.wickes.co.uk/is/content/wickes/H9504_431986_TECH_1' },
    floplastKM: { title: 'FloPlast BSI Kitemark KM 548614 — ABS waste to BS EN 1455-1',
      url: 'https://www.floplast.co.uk/uploads/related-documents/km-548614-001.pdf' },
    harvelSch: { title: 'Harvel (GF) PVC Schedule 40 / 80 dimensions to ASTM D1785 (inches)',
      url: 'https://woe.kendallgroup.com/woeb/pdwimages/jogattachments/Harvel_PVC_80_Pipe.pdf' },
    gfPvc2012: { title: 'Georg Fischer PVC-U technical information 2012 (BS inch, metric and ASTM Sch 80 in mm; inch vs metric note)',
      url: 'https://www.hccl.ie/uploads/1/4/7/3/1473854/2012_pvc_catalog__n_1_.pdf' },
    plasticpipeshop: { title: 'The Plastic Pipe Shop — PVC pipe measurements OD, ID, wall (retailer table, re-read 27 Nov 2026; SECONDARY only). The page warns that, due to supplier shortages, walls may not match the table.',
      url: 'https://www.plasticpipeshop.co.uk/PVC-Pipe-Measurements-OD-ID-Wall_ep_53-1.html' },
    iso1452pipes: { title: 'ISO 1452-2:2009 — PVC-U pipes: Table 2 nominal (minimum) walls and Table 3 one-sided wall tolerance (+x / 0), e_max = e_n + x',
      url: 'https://cdn.standards.iteh.ai/samples/50362/2acb8dac5016465698c0ce99b8049311/ISO-1452-2-2009.pdf' },
    wrasCements: { title: 'WRAS Approvals Directory, section 5560 Solvent Cements (Tangit PVC-U Plus 2202517, Tangit PVC-U Special Adhesive 2209535, Tangit ABS 2212513, Durapipe FIP & Astore PVCu Clear 2212568, Griffon UNI-100 XT 2311523) — read 27 Nov 2026',
      url: 'https://www.wrasapprovals.co.uk/approvals-directory/?section=5560' },
    tangitPvcU: { title: 'Henkel Tangit PVC-U technical data sheet (gap-filling, thixotropic, EN 14814 / EN 14680, open time 4 min at 20 °C)',
      url: 'https://datasheets.tdx.henkel.com/TANGIT-PVC-U-en_GL.pdf' },
    tangitPvcC: { title: 'Henkel Tangit PVC-C Special Adhesive technical data sheet (PVC-C pressure systems, gap filling up to +0.6 mm, EN 14814, Tangit Cleaner PVC-U/C/ABS)',
      url: 'https://datasheets.tdx.henkel.com/TANGIT-PVC-C-en_GL.pdf' },
    gfAbsPvcUnion: { title: 'Georg Fischer adaptor union ABS/PVC-U Inch BS (ABS solvent socket + PVC-U solvent socket, EPDM O-ring, ½"–2" PN15) — data sheet valid from 2 Apr 2026',
      url: 'https://assets.georgfischer.com/is/content/georgfischerag/8LpDDPpdBpdf?filename=gfps-datasheet-Adaptor+union+ABS%2FPVC-U++Inch+BS-106340' },
    iso161: { title: 'ISO 161-1:2018 Thermoplastics pipes — Nominal outside diameters and nominal pressures — Part 1: Metric series (dn equals the minimum mean OD)',
      url: 'https://cdn.standards.iteh.ai/samples/65253/e6de084cc2624dca8945373461aff650/ISO-161-1-2018.pdf' },
    iso6708: { title: 'ISO 6708:1995 / EN ISO 6708 Pipework components — Definition and selection of DN (the number after DN is not a measurable value)',
      url: 'https://cdn.standards.iteh.ai/samples/21274/215f10da5d6a44ebb74e667e68ac1cbe/ISO-6708-1995.pdf' },
    iso1452def: { title: 'ISO 1452-1:2009 clause 3.1.2 — DN, DN/OD and nominal diameter dn (equals the minimum mean outside diameter)',
      url: 'https://preview.sist.si/sist-preview/50361/ac6cd86714cc433a8f5ef39a4c1ea004/ISO-1452-1-2009.pdf' },
    gfValveDn: { title: 'FIP / GF Dual Block PVC-U valve tables: d 25 = DN 20, d 32 = DN 25 (KWERK datasheet)',
      url: 'https://en.kwerk.de/datenblaetter/pvc_u-manuael_valves_001.pdf' },
    bafsa: { title: 'BAFSA information file — steel tubes and fittings for sprinklers (galvanised: not above 60 °C, not with copper alloys)',
      url: 'https://www.bafsa.org.uk/assets/Downloads/BIF8e_SteelTubes.pdf' },
    zvm: { title: 'Pancera TUBI ZVM — galvanised screwed tube to EN 10255, hot-dip galvanised to EN 10240 A.1 (drinking-water use)',
      url: 'https://www.panceratubi.com/site/wp-content/uploads/2018/10/TUBI-ZVM.pdf' },
    galvprice: { title: 'EN 10240 coating classes: A1 ≥ 400 g/m² (≈ 55 µm) inside and out, standard for EN 10255 pipe',
      url: 'https://galvanizedsteelprice.com/hot-dip-galvanizing/pipes-and-profiles/' },
    kalkpl: { title: 'KalkulatorPro — steel pipes in sanitary installations (galvanised: thread only, ≈60 °C limit)',
      url: 'https://kalkulatorpro.pl/en/wiedza/rury-stalowe-w-instalacjach-sanitarnych/' },
    wrasDir: { title: 'WRAS Approved Products Directory — guide (approval is per product, not per standard)',
      url: 'https://www.wrasapprovals.co.uk/approvals/products_and_materials_directory/?cms=true' },
    guidance: { title: 'General guidance compiled for this app from the manufacturer pages above, EN 545/598 and common UK water-industry practice — not a standard',
      url: '' },
  };

  /* Suitability headings (keys used in every material's `suit`). */
  const services = [
    { key: 'potable',      label: 'Drinking water (WRAS)' },
    { key: 'raw',          label: 'Raw water' },
    { key: 'sewage',       label: 'Sewage / wastewater' },
    { key: 'abrasive',     label: 'Abrasive / slurry' },
    { key: 'chemical',     label: 'Chemical / aggressive' },
    { key: 'buried',       label: 'Buried' },
    { key: 'aboveGround',  label: 'Above ground / UV' },
    { key: 'contaminated', label: 'Contaminated land' },
  ];

  /* ------------------------------------------------------------------
   * MATERIALS. suit: { key: [rating, note] }, rating = good|caution|bad
   * Ratings are GENERAL GUIDANCE (source 'guidance') — always check the
   * manufacturer's data and the WRAS / Reg 31 listing for the product.
   * ------------------------------------------------------------------ */
  const materials = [
    { id: 'steel', name: 'Carbon steel', short: 'Steel', colour: '#5d6b7a', sizing: 'DN', family: 'metal', sub: 'steel',
      coatings: ['Hot-dip galvanised (EN 10255 tube to EN 10240)', 'Fusion-bonded epoxy (FBE)', '3-layer PE / PP factory coating for buried mains',
        'Paint systems to ISO 12944 above ground', 'Legacy: bitumen / coal-tar enamel and wrapping'],
      linings: ['Cement mortar lining', 'WRAS-listed epoxy / FBE lining', 'Unlined (process, air, sludge)'],
      suit: {
        potable: ['caution', 'Only with a WRAS-listed lining; bare steel corrodes and discolours water.'],
        raw: ['caution', 'Needs a lining; check how aggressive the water is.'],
        sewage: ['caution', 'Common in pumping stations, but septic sewage / H₂S corrodes it — coat and line it.'],
        abrasive: ['good', 'Hard and thick-walled; can be rubber or PU lined for slurry.'],
        chemical: ['caution', 'Depends on the chemical; usually needs a lining.'],
        buried: ['caution', 'Needs a sound external coating, and cathodic protection on long mains.'],
        aboveGround: ['good', 'UV is not a problem; keep the paint system maintained.'],
        contaminated: ['good', 'Metal wall is impermeable to hydrocarbons; protect the coating.'],
      },
      notes: ['DN65 and DN125 differ between EN (76.1 / 139.7 mm) and ASME (73.0 / 141.3 mm) — measure the OD.'],
      sources: ['guidance'] },

    { id: 'stainless', name: 'Stainless steel (304 / 316)', short: 'Stainless', colour: '#7f97a8', sizing: 'DN', family: 'metal', sub: 'stainless',
      coatings: ['Normally none — pickled and passivated', 'Wrapping / tape where buried'],
      linings: ['None'],
      suit: {
        potable: ['good', 'Widely used in treatment works; use WRAS-listed fittings and seals.'],
        raw: ['good', 'Good; watch high-chloride water (use 316).'],
        sewage: ['caution', '316 usually fine; 304 can pit in septic / chloride-rich sewage.'],
        abrasive: ['caution', 'Thin walls (10S, ISO 1127) wear through quickly.'],
        chemical: ['caution', 'Good with many chemicals, poor with chlorides and strong hypochlorite.'],
        buried: ['caution', 'Wrap it; chloride-bearing soils cause pitting.'],
        aboveGround: ['good', 'No UV issue.'],
        contaminated: ['good', 'Impermeable metal wall.'],
      },
      notes: ['Thin-wall stainless needs a coupling rated for it (e.g. AVK 601: 304/316 only with OD ≤ 304 mm and wall ≥ 2 mm).'],
      sources: ['guidance', 'avk601'] },

    { id: 'di', name: 'Ductile iron — water (EN 545)', short: 'DI water', colour: '#2f5d9a', sizing: 'DN', family: 'metal', sub: 'iron',
      coatings: ['Zinc ≥ 200 g/m² + finishing layer ≥ 70 µm (EN 545:2010 cl. 4.5.2.2)',
        'Zinc-aluminium ≥ 400 g/m² + finishing layer for more aggressive soils (EN 545:2010)',
        'Loose PE sleeving on site for aggressive ground', 'Factory PE or PU coating for very aggressive soils'],
      linings: ['Cement mortar lining, nominal 4 mm DN40–300, 5 mm DN350–600, 6 mm DN700–1200 (EN 545:2010 Table 9)',
        'Sulphate-resisting / blast-furnace cement mortar for soft or aggressive water'],
      suit: {
        potable: ['good', 'Standard UK water main material with cement-mortar lining (WRAS-listed products).'],
        raw: ['good', 'Good; specify the lining for soft or aggressive water.'],
        sewage: ['caution', 'Standard mortar lining can be attacked by septic sewage — use EN 598 sewer pipe.'],
        abrasive: ['caution', 'Mortar lining erodes; use PU-lined pipe for grit or slurry.'],
        chemical: ['caution', 'Check the lining and gasket against the chemical.'],
        buried: ['good', 'Designed for burial; add PE sleeving or upgraded coating in aggressive soils.'],
        aboveGround: ['caution', 'Needs a paint system; the standard finishing layer is not meant for UV.'],
        contaminated: ['caution', 'Iron is impermeable, but EPDM joint gaskets let hydrocarbons through — use NBR / permeation-resistant gaskets.'],
      },
      notes: ['EN 545 C-class walls are MINIMUM iron thickness; real pipes are usually a little thicker.',
        'Same OD (DE) series as EN 598 and ISO 2531, so DI pipes and fittings match by OD.'],
      sources: ['en545', 'guidance'] },

    { id: 'dis', name: 'Ductile iron — sewer (EN 598)', short: 'DI sewer', colour: '#8b3a3a', sizing: 'DN', family: 'metal', sub: 'iron',
      coatings: ['Zinc + red/brown epoxy finishing layer (typical maker practice)', 'PE sleeving for aggressive ground'],
      linings: ['High-alumina cement mortar (typical)', 'Polyurethane lining for aggressive effluent or abrasion'],
      suit: {
        potable: ['bad', 'Sewer pipe — not for drinking water.'],
        raw: ['caution', 'Not normally used for raw water mains.'],
        sewage: ['good', 'Made for gravity and pressure sewers.'],
        abrasive: ['caution', 'PU lining recommended for grit / abrasive flows.'],
        chemical: ['caution', 'High-alumina mortar resists normal sewage; use PU lining for industrial effluent.'],
        buried: ['good', 'Designed for burial.'],
        aboveGround: ['caution', 'Needs paint for UV / appearance.'],
        contaminated: ['caution', 'As DI water pipe — check gasket permeation.'],
      },
      notes: ['Coatings / linings listed are typical maker practice, not quoted from EN 598 — check the manufacturer.'],
      sources: ['en598', 'guidance'] },

    { id: 'ci', name: 'Cast iron — imperial (BS 78 / BS 1211)', short: 'Imperial CI', colour: '#6b4f3a', sizing: 'DN', family: 'metal', sub: 'iron',
      coatings: ['Coal-tar / bitumen dip (historical)'],
      linings: ['Usually unlined or bitumen — often tubercled', 'Some mains relined in situ (cement or epoxy)'],
      suit: {
        potable: ['caution', 'Legacy main still in service — repair / connect only; unlined pipe gives discoloured water.'],
        raw: ['caution', 'Legacy only.'],
        sewage: ['caution', 'Legacy sewers and rising mains; corrosion from septic sewage.'],
        abrasive: ['caution', 'Brittle grey iron — avoid.'],
        chemical: ['caution', 'Grey iron corrodes in acids.'],
        buried: ['caution', 'Graphitic corrosion and brittle fracture; do not over-torque couplings.'],
        aboveGround: ['caution', 'Legacy only.'],
        contaminated: ['caution', 'Old lead-run or rubber joints may let contaminants in.'],
      },
      notes: ['Class A/B and Class C/D have different ODs from 12" upward — measure the OD before ordering.',
        'Wall thickness is not listed here (class-dependent; no reliable source found).'],
      sources: ['wask', 'guidance'] },

    { id: 'ac', name: 'Asbestos cement (AC)', short: 'AC', colour: '#8f8f7a', sizing: 'DN', family: 'other', sub: null,
      coatings: ['None / bitumen dip'], linings: ['None'],
      suit: {
        potable: ['caution', 'Legacy only — no new installation (asbestos banned in the UK since 1999).'],
        raw: ['caution', 'Legacy only.'],
        sewage: ['caution', 'Attacked by acidic / septic sewage.'],
        abrasive: ['bad', 'Erodes.'],
        chemical: ['bad', 'Attacked by acids and soft water.'],
        buried: ['caution', 'Softens in acidic soils and soft water; brittle.'],
        aboveGround: ['caution', 'Legacy only.'],
        contaminated: ['caution', 'Legacy only.'],
      },
      notes: ['ASBESTOS: work to the Control of Asbestos Regulations 2012 — no power cutting, wet methods, licensed disposal.',
        'Turned ends on imperial AC match imperial cast iron ODs (Class A/B, C/D); metric AC (BS 486) uses Class 15/20/25 ODs.',
        'UltraGrip on AC: remove the grippers — it becomes a flexible (unrestrained) joint.'],
      sources: ['wask', 'vjUltraGripCPage', 'guidance'] },

    { id: 'pe', name: 'Polyethylene PE100 / PE80', short: 'PE', colour: '#1f6fd1', sizing: 'OD', family: 'plastic', sub: 'pe',
      coatings: ['None (blue = water, black = other, black/brown = sewer, yellow = gas)', 'Peelable PP protective skin for trenchless / sand-free laying',
        'Barrier pipe (PE / aluminium / PE) for contaminated land'],
      linings: ['None'],
      suit: {
        potable: ['good', 'Blue PE to EN 12201 is widely WRAS / Reg 31 approved.'],
        raw: ['good', 'Good.'],
        sewage: ['good', 'Black or brown PE for pressure sewers and rising mains.'],
        abrasive: ['good', 'PE has very good abrasion resistance for slurries.'],
        chemical: ['good', 'Wide chemical resistance; check the chemical resistance tables.'],
        buried: ['good', 'Flexible; fused joints are end-load resistant.'],
        aboveGround: ['caution', 'Blue PE is not UV-stable — sleeve or cover it; black PE is UV-stabilised.'],
        contaminated: ['bad', 'Hydrocarbons permeate standard PE — use barrier pipe.'],
      },
      notes: ['PE is sized by OUTSIDE diameter; walls are set by the SDR (SDR11 ≈ OD ÷ 11).',
        'PE80 pipe of the same OD and SDR has the same dimensions as PE100 but a lower pressure rating.',
        'In mechanical couplings PE usually needs an insert / support liner and an end-load-resistant (gripping) design.'],
      sources: ['en12201', 'guidance'] },

    { id: 'pvc', name: 'PVC-U pressure (EN 1452 / BS 3505 / ASTM)', short: 'PVC-U', colour: '#6a7480', sizing: 'OD', family: 'plastic', sub: 'pvc',
      coatings: ['None'], linings: ['None'],
      suit: {
        potable: ['good', 'Long-established for water mains; WRAS-listed products available.'],
        raw: ['good', 'Good.'],
        sewage: ['caution', 'Used for rising mains, but surge / fatigue cracking is a risk.'],
        abrasive: ['caution', 'Moderate abrasion resistance.'],
        chemical: ['good', 'Good with many acids and alkalis; attacked by some solvents.'],
        buried: ['good', 'Good with correct bedding; brittle when cold or damaged.'],
        aboveGround: ['caution', 'UV embrittlement — protect it.'],
        contaminated: ['caution', 'Some solvents (chlorinated, aromatic) attack PVC.'],
      },
      notes: ['Metric PVC-U is OD-sized like PE; UK BS 3505 / BS 3506 "imperial" pipe is named by nominal BORE in inches and has different ODs (114.3, 168.3 …) — the two are not interchangeable except 2½" / 75 mm and 5" / 140 mm.',
        'Solvent-weld PVC-U needs PVC-U cement (and cleaner) — NOT ABS cement. Durapipe: its own PVC-U one-step cement (or HCR-36 for strong chemicals) must be used; do not share brushes between cements.',
        'Temperature 0 to 60 °C (derate above 20 °C). Durapipe PVC-U is WRAS approved and DWI listed — check the listing for the exact product.',
        'UltraGrip: only PVC-U 10–16 bar classes. AquaFast: metric PVC-U (10 bar) without a liner.'],
      sources: ['en1452', 'wask', 'durapipePvc', 'bs3505np', 'vjUltraGripCPage', 'vjAquaFastC', 'guidance'] },

    { id: 'pvcw', name: 'PVC-U soil (EN 1329 / EN 1453)', short: 'PVC soil', colour: '#8a8f99', sizing: 'OD', family: 'plastic', sub: 'pvc',
      coatings: ['None (black / grey / white)'], linings: ['None'],
      suit: {
        potable: ['bad', 'Soil and waste pipe — not for drinking water.'],
        raw: ['bad', 'Not a pressure pipe.'],
        sewage: ['good', 'Soil and vent stacks and waste inside buildings.'],
        abrasive: ['caution', 'Moderate.'],
        chemical: ['caution', 'Domestic effluent only; some solvents attack PVC.'],
        buried: ['caution', 'EN 1329 / 1453 cover pipe inside the building structure — use EN 1401 pipe for underground drains.'],
        aboveGround: ['good', 'Standard above-ground soil stack material; Wavin states good UV resistance (may fade).'],
        contaminated: ['caution', 'Some solvents attack PVC.'],
      },
      notes: ['82 / 110 / 160 mm are nominal ODs. Wavin: up to 60 °C constant, intermittent discharges to 90 °C. Ring-seal (push-fit) or solvent weld (110 / 160).',
        'Solvent-weld soil needs PVC-U solvent cement, not ABS cement.'],
      sources: ['wavinWaste', 'guidance'] },

    { id: 'abs', name: 'ABS pressure (BS 5391 inch / ISO 15493 metric)', short: 'ABS', colour: '#3f7f6f', sizing: 'OD', family: 'plastic', sub: 'abs',
      coatings: ['None (grey)'], linings: ['None'],
      suit: {
        potable: ['good', 'Durapipe SuperFLO ABS (inch and metric) is WRAS approved for COLD water services — check the listing; not for hot.'],
        raw: ['good', 'Process and cold water.'],
        sewage: ['caution', 'Not a sewer pipe; pressure rating drops above 20 °C.'],
        abrasive: ['caution', 'Moderate.'],
        chemical: ['caution', 'Resists moderately strong mineral acids, caustic and ammoniacal solutions, most inorganic salts. NOT for solvents, bleaches or flammables (Durapipe).'],
        buried: ['caution', 'Check the maker’s buried-pipe guidance for the system.'],
        aboveGround: ['caution', 'UV damages ABS — insulate or paint outdoors (Durapipe).'],
        contaminated: ['caution', 'Solvents attack ABS.'],
      },
      notes: ['Chilled / cold water and low-temperature brine, −40 to +60 °C (Durapipe SuperFLO). Not for domestic hot water or applications over 60 °C.',
        'Solvent-weld ABS needs ABS cement (Durapipe: its own ABS one-step cement + Eco-cleaner) — NOT PVC cement.',
        'Inch and metric ABS fittings are not interchangeable except 2½" / 75 mm and 5" / 140 mm (Durapipe). Phthalate mastics attack ABS.'],
      sources: ['durapipeAbs', 'eriksAbs', 'guidance'] },

    { id: 'absw', name: 'ABS waste (EN 1455 / BS 5255)', short: 'ABS waste', colour: '#5a9a8a', sizing: 'OD', family: 'plastic', sub: 'abs',
      coatings: ['None (black / grey / white / anthracite)'], linings: ['None'],
      suit: {
        potable: ['bad', 'Waste pipe — not for drinking water.'],
        raw: ['bad', 'Not a pressure pipe.'],
        sewage: ['good', 'Sink, basin, bath and shower waste inside buildings.'],
        abrasive: ['caution', 'Moderate.'],
        chemical: ['caution', 'Domestic waste only.'],
        buried: ['caution', 'EN 1455 covers waste inside the building structure.'],
        aboveGround: ['caution', 'ABS fades / degrades in sunlight — protect outdoors.'],
        contaminated: ['caution', 'Solvents attack ABS.'],
      },
      notes: ['The “32 / 40 / 50 mm” waste size is the BORE: OD is about 36 / 43 / 56 mm. It does not match 32 / 40 / 50 mm PVC pressure pipe or 34.6 / 40.9 / 54.1 mm PP push-fit waste.',
        'Temperature: Wavin 60 °C constant / 90 °C intermittent; FloPlast 76 °C continuous / 100 °C intermittent (< 2 min). Makers differ — use the product’s own limit.',
        'Use the maker’s ABS solvent cement (FloPlast SC125 / SC250); 5 min to handle, 12 h before testing (FloPlast).'],
      sources: ['wavinWaste', 'floplastAbs', 'floplastKM', 'guidance'] },


    { id: 'pvcs', name: 'PVC-U sewer (EN 1401)', short: 'PVC sewer', colour: '#b5652a', sizing: 'OD', family: 'plastic', sub: 'pvc',
      coatings: ['None (orange-brown)'], linings: ['None'],
      suit: {
        potable: ['bad', 'Non-pressure drainage pipe.'],
        raw: ['bad', 'Non-pressure pipe.'],
        sewage: ['good', 'Gravity sewers and drains.'],
        abrasive: ['caution', 'Moderate.'],
        chemical: ['good', 'Good with normal domestic effluent.'],
        buried: ['good', 'Flexible pipe; needs granular bedding.'],
        aboveGround: ['caution', 'UV embrittlement.'],
        contaminated: ['caution', 'Some solvents attack PVC.'],
      },
      notes: ['SN4 = SDR41, SN8 = SDR34 (ring stiffness). Walls listed are EN 1401 minimums.'],
      sources: ['en1401', 'guidance'] },

    { id: 'grp', name: 'GRP (glass-reinforced plastic)', short: 'GRP', colour: '#c9a227', sizing: 'DN', family: 'plastic', sub: 'grp',
      coatings: ['Resin-rich outer layer / UV gel coat'], linings: ['Resin-rich liner'],
      suit: {
        potable: ['good', 'WRAS-listed GRP pressure pipe is available.'],
        raw: ['good', 'Good.'],
        sewage: ['good', 'Corrosion resistant; used for large sewers and rising mains.'],
        abrasive: ['caution', 'Depends on the liner.'],
        chemical: ['good', 'Depends on the resin system.'],
        buried: ['good', 'Flexible pipe — needs the specified bedding and compaction.'],
        aboveGround: ['caution', 'Needs UV protection.'],
        contaminated: ['caution', 'Check with the maker.'],
      },
      notes: ['UK GRP comes in more than one OD series (GRP series and DI-matching series) — measure the OD.',
        'Wall depends on stiffness class (SN) and pressure class (PN), so no wall is listed here.',
        'UltraGrip on GRP: remove the grippers — flexible joint only.'],
      sources: ['wask', 'vjUltraGripCPage', 'guidance'] },

    { id: 'clay', name: 'Vitrified clay (EN 295)', short: 'Clay', colour: '#a0522d', sizing: 'DN', family: 'other', sub: null,
      coatings: ['None (salt-glazed or unglazed)'], linings: ['None'],
      suit: {
        potable: ['bad', 'Drainage only.'],
        raw: ['bad', 'Drainage only.'],
        sewage: ['good', 'Gravity sewers and drains.'],
        abrasive: ['good', 'Very hard and abrasion resistant.'],
        chemical: ['good', 'Inert to almost all chemicals in sewage.'],
        buried: ['good', 'Rigid pipe — bedding is critical.'],
        aboveGround: ['caution', 'Brittle; easily broken.'],
        contaminated: ['good', 'Inert pipe wall.'],
      },
      notes: ['Clay pipe ODs vary by maker and range; the values here are Hepworth SuperSleve / HepLine plain-ended pipe.'],
      sources: ['hepworth', 'guidance'] },

    { id: 'concrete', name: 'Concrete (EN 1916)', short: 'Concrete', colour: '#7a7a7a', sizing: 'DN', family: 'other', sub: null,
      coatings: ['None'], linings: ['Sacrificial concrete or plastic liners in aggressive sewers'],
      suit: {
        potable: ['bad', 'Not used for drinking water in the UK.'],
        raw: ['caution', 'Large culverts only.'],
        sewage: ['caution', 'H₂S from septic sewage attacks the crown — specify liners.'],
        abrasive: ['caution', 'Erodes with grit over time.'],
        chemical: ['caution', 'Attacked by acids and sulphates.'],
        buried: ['good', 'Rigid pipe — designed for burial.'],
        aboveGround: ['caution', 'Not normally used above ground.'],
        contaminated: ['caution', 'Check the sulphate class of the ground.'],
      },
      notes: ['No dimensions listed: concrete pipe ODs and walls vary by maker and strength class — measure the OD on site.'],
      sources: ['guidance'] },
  ];

  /* ------------------------------------------------------------------
   * SERIES (dimension tables)
   * ------------------------------------------------------------------ */
  const series = [];

  // ----- Ductile iron EN 545 (water). DE values and MINIMUM walls from
  // EN 545:2010 Table 17, cross-checked with EADIPS Table 5.1 (0 differences).
  const DE = { 40: 56, 50: 66, 60: 77, 65: 82, 80: 98, 100: 118, 125: 144, 150: 170, 200: 222, 250: 274, 300: 326,
    350: 378, 400: 429, 450: 480, 500: 532, 600: 635, 700: 738, 800: 842, 900: 945, 1000: 1048, 1100: 1152, 1200: 1255 };
  //   DN    C25   C30   C40   C50   C64   C100
  const en545 = [
    [40,   null, null, 3.0, 3.5, 4.0, 4.7], [50, null, null, 3.0, 3.5, 4.0, 4.7], [60, null, null, 3.0, 3.5, 4.0, 4.7],
    [65,   null, null, 3.0, 3.5, 4.0, 4.7], [80, null, null, 3.0, 3.5, 4.0, 4.7], [100, null, null, 3.0, 3.5, 4.0, 4.7],
    [125,  null, null, 3.0, 3.5, 4.0, 5.0], [150, null, null, 3.0, 3.5, 4.0, 5.9], [200, null, null, 3.1, 3.9, 5.0, 7.7],
    [250,  null, null, 3.9, 4.8, 6.1, 9.5], [300, null, null, 4.6, 5.7, 7.3, 11.2],
    [350,  null, 4.7, 5.3, 6.6, 8.5, 13.0], [400, null, 4.8, 6.0, 7.5, 9.6, 14.8], [450, null, 5.1, 6.8, 8.4, 10.7, 16.6],
    [500,  null, 5.6, 7.5, 9.3, 11.9, 18.3], [600, null, 6.7, 8.9, 11.1, 14.2, 21.9],
    [700,  6.8, 7.8, 10.4, 13.0, 16.5, null], [800, 7.5, 8.9, 11.9, 14.8, 18.8, null], [900, 8.4, 10.0, 13.3, 16.6, null, null],
    [1000, 9.3, 11.1, 14.8, 18.4, null, null], [1100, 10.2, 12.2, 16.2, 20.2, null, null], [1200, 11.1, 13.3, 17.7, 22.0, null, null],
  ];
  const preferred = { C40: [40, 300], C30: [350, 600], C25: [700, 1200] }; // EN 545 Table 16
  ['C25', 'C30', 'C40', 'C50', 'C64', 'C100'].forEach((cls, i) => {
    const rows = en545.filter((r) => r[i + 1] != null).map((r) => [r[0], DE[r[0]], r[i + 1]]);
    const pref = preferred[cls];
    series.push({ id: 'EN545_' + cls, material: 'di', standard: 'EN 545:2010', cls,
      label: `Class ${cls}` + (pref ? ` (preferred class DN${pref[0]}–${pref[1]})` : ''),
      columns: ['dn', 'od', 'wall'], wallBasis: 'minimum', rows, lining: 'en545', preferredRange: pref || null,
      notes: ['Wall = minimum iron thickness (EN 545:2010 Table 17). Cement-mortar lining reduces the bore further.'],
      sources: ['en545', 'eadips'] });
  });

  // ----- K9 (old EN 545:2006 / ISO 2531 thickness class). Nominal wall.
  const k9 = { 80: 6.0, 100: 6.0, 125: 6.0, 150: 6.0, 200: 6.3, 250: 6.8, 300: 7.2, 350: 7.7, 400: 8.1, 450: 8.6,
    500: 9.0, 600: 9.9, 700: 10.8, 800: 11.7, 900: 12.6, 1000: 13.5, 1100: 14.4, 1200: 15.3 };
  series.push({ id: 'K9', material: 'di', standard: 'EN 545:2006 / ISO 2531', cls: 'K9', label: 'Class K9 (legacy thickness class)',
    columns: ['dn', 'od', 'wall'], wallBasis: 'nominal', rows: Object.keys(k9).map((dn) => [+dn, DE[dn], k9[dn]]), lining: 'en545',
    unverified: { 450: 'Sources differ — 8.5 (MESteel) vs 8.6 (Electrotherm; formula gives 8.55). 8.6 shown.' },
    notes: ['Nominal wall e = 9 × (0.5 + 0.001 DN), never below 6 mm. Most UK DI laid before ~2010 is K9.'],
    sources: ['k9', 'k9b'] });

  // ----- Ductile iron EN 598 (sewer). Table 11 nominal walls.
  const en598p = { 80: 4.8, 100: 4.8, 125: 4.8, 150: 4.8, 200: 4.9, 250: 5.3, 300: 5.6, 350: 6.0, 400: 6.3, 450: 6.7,
    500: 7.0, 600: 7.7, 700: 9.6, 800: 10.4, 900: 11.2, 1000: 12.0, 1100: 14.4, 1200: 15.3 };
  const en598g = { 80: 3.4, 100: 3.4, 125: 3.4, 150: 3.4, 200: 3.4, 250: 4.1, 300: 4.8, 350: 5.5 };
  const en598warn = 'Scanned table: above DN350 the pressure and gravity columns could not be separated with certainty — check EN 598 Table 11.';
  series.push({ id: 'EN598_P', material: 'dis', standard: 'EN 598:2007+A1', cls: 'Pressure', label: 'Pressure sewer pipe',
    columns: ['dn', 'od', 'wall'], wallBasis: 'nominal', rows: Object.keys(en598p).map((dn) => [+dn, DE[dn], en598p[dn]]),
    unverified: Object.fromEntries([400, 450, 500, 600, 700, 800, 900, 1000, 1100, 1200].map((dn) => [dn, en598warn])),
    notes: ['EN 598 Table 11 nominal iron thickness, pressure pipes.'], sources: ['en598'] });
  series.push({ id: 'EN598_G', material: 'dis', standard: 'EN 598:2007+A1', cls: 'Gravity', label: 'Gravity sewer pipe',
    columns: ['dn', 'od', 'wall'], wallBasis: 'nominal', rows: Object.keys(en598g).map((dn) => [+dn, DE[dn], en598g[dn]]),
    notes: ['EN 598 Table 11 nominal iron thickness, gravity pipes (DN80–350 captured).'], sources: ['en598'] });

  // ----- Carbon steel ASME B36.10M
  //   DN   NPS       OD     Sch10  Sch40   Sch80   STD
  const b3610 = [
    [15,  '1/2"',   21.3,  2.11,  2.77,  3.73,  2.77], [20, '3/4"', 26.7, 2.11, 2.87, 3.91, 2.87],
    [25,  '1"',     33.4,  2.77,  3.38,  4.55,  3.38], [32, '1 1/4"', 42.2, 2.77, 3.56, 4.85, 3.56],
    [40,  '1 1/2"', 48.3,  2.77,  3.68,  5.08,  3.68], [50, '2"', 60.3, 2.77, 3.91, 5.54, 3.91],
    [65,  '2 1/2"', 73.0,  3.05,  5.16,  7.01,  5.16], [80, '3"', 88.9, 3.05, 5.49, 7.62, 5.49],
    [100, '4"',    114.3,  3.05,  6.02,  8.56,  6.02], [125, '5"', 141.3, 3.40, 6.55, 9.53, 6.55],
    [150, '6"',    168.3,  3.40,  7.11, 10.97,  7.11], [200, '8"', 219.1, 3.76, 8.18, 12.70, 8.18],
    [250, '10"',   273.1,  4.19,  9.27, 15.09,  9.27], [300, '12"', 323.9, 4.57, 10.31, 17.48, 9.53],
    [350, '14"',   355.6,  6.35, 11.13, 19.05,  9.53], [400, '16"', 406.4, 6.35, 12.70, 21.44, 9.53],
    [450, '18"',   457.2,  6.35, 14.27, 23.83,  9.53], [500, '20"', 508.0, 6.35, 15.09, 26.19, 9.53],
    [600, '24"',   610.0,  6.35, 17.48, 30.96,  9.53], [700, '28"', 711.0, 7.92, null, null, 9.53],
    [800, '32"',   813.0,  7.92, 17.48, null,  9.53], [900, '36"', 914.0, 7.92, 19.05, null, 9.53],
    [1000, '40"', 1016.0,  null,  null,  null,  9.53], [1200, '48"', 1219.0, null, null, null, 9.53],
  ];
  [['Sch10', 3], ['Sch40', 4], ['Sch80', 5], ['STD', 6]].forEach(([cls, i]) => {
    const rows = b3610.filter((r) => r[i] != null && (cls !== 'STD' || r[0] >= 300)).map((r) => [r[0], r[1], r[2], r[i]]);
    series.push({ id: 'B3610_' + cls, material: 'steel', standard: 'ASME B36.10M', cls,
      label: cls === 'STD' ? 'STD (standard weight, where it differs from Sch 40)' : cls.replace('Sch', 'Schedule '),
      columns: ['dn', 'nps', 'od', 'wall'], wallBasis: 'nominal', rows,
      notes: cls === 'STD' ? ['From 12" up, STD (9.53 mm) is lighter than Sch 40.'] : [], sources: ['b3610'] });
  });

  // ----- EN 10255 (threaded / general purpose tube) medium & heavy
  const en10255 = [[15, 21.3, 2.6, 3.2], [20, 26.9, 2.6, 3.2], [25, 33.7, 3.2, 4.0], [32, 42.4, 3.2, 4.0], [40, 48.3, 3.2, 4.0],
    [50, 60.3, 3.6, 4.5], [65, 76.1, 3.6, 4.5], [80, 88.9, 4.0, 5.0], [100, 114.3, 4.5, 5.4], [125, 139.7, 5.0, 5.4], [150, 165.1, 5.0, 5.4]];
  [['Medium', 2], ['Heavy', 3]].forEach(([cls, i]) => series.push({ id: 'EN10255_' + cls, material: 'steel', standard: 'EN 10255',
    cls, label: `${cls} series (old BS 1387 ${cls.toLowerCase()})`, columns: ['dn', 'od', 'wall'], wallBasis: 'nominal',
    rows: en10255.map((r) => [r[0], r[1], r[i]]),
    finishes: ['black', 'galvanised'],
    notes: ['DN150 EN 10255 tube is 165.1 mm OD — not the 168.3 mm of EN 10220 / ASME.',
      'Supplied black or hot-dip galvanised (EN 10240) with the same size — the walls shown are for the tube before galvanising.'], sources: ['en10255'] }));

  // ----- EN 10220 series 1 ODs (EN 10216 seamless / EN 10217 welded). Wall to order.
  const en10220 = [[15, 21.3], [20, 26.9], [25, 33.7], [32, 42.4], [40, 48.3], [50, 60.3], [65, 76.1], [80, 88.9], [100, 114.3],
    [125, 139.7], [150, 168.3], [200, 219.1], [250, 273.0], [300, 323.9], [350, 355.6], [400, 406.4], [450, 457.0],
    [500, 508.0], [600, 610.0], [700, 711.0], [800, 813.0], [900, 914.0], [1000, 1016.0], [1200, 1219.0]];
  series.push({ id: 'EN10220', material: 'steel', standard: 'EN 10220 (EN 10216 / 10217)', cls: 'Series 1 OD',
    label: 'Series 1 OD — wall chosen to order', columns: ['dn', 'od', 'wall'], wallBasis: null,
    rows: en10220.map((r) => [r[0], r[1], null]),
    notes: ['EN 10220 lists many walls per OD; the wall is set by the order / project spec, so none is shown.'],
    sources: ['wask'] });

  // ----- Stainless ASME B36.19 10S / 40S
  const b3619 = [[15, '1/2"', 21.34, 2.11, 2.77], [20, '3/4"', 26.67, 2.11, 2.87], [25, '1"', 33.40, 2.77, 3.38],
    [32, '1 1/4"', 42.16, 2.77, 3.56], [40, '1 1/2"', 48.26, 2.77, 3.68], [50, '2"', 60.32, 2.77, 3.91],
    [65, '2 1/2"', 73.02, 3.05, 5.16], [80, '3"', 88.90, 3.05, 5.49], [100, '4"', 114.30, 3.05, 6.02],
    [125, '5"', 141.30, 3.40, 6.55], [150, '6"', 168.28, 3.40, 7.11], [200, '8"', 219.08, 3.76, 8.18],
    [250, '10"', 273.00, 4.19, 9.27], [300, '12"', 323.80, 4.57, 9.52], [350, '14"', 355.60, 4.78, 9.52],
    [400, '16"', 406.40, 4.78, 9.52], [450, '18"', 457.20, 4.78, 9.52], [500, '20"', 508.00, 5.54, 9.52],
    [600, '24"', 609.6, 6.35, 9.52]];
  [['10S', 3], ['40S', 4]].forEach(([cls, i]) => series.push({ id: 'B3619_' + cls, material: 'stainless',
    standard: 'ASME B36.19', cls, label: 'Schedule ' + cls, columns: ['dn', 'nps', 'od', 'wall'], wallBasis: 'nominal',
    rows: b3619.map((r) => [r[0], r[1], r[2], r[i]]), sources: ['b3619'] }));

  // ----- Stainless EN ISO 1127 — 2.0 and 2.6 mm walls where Table 3 lists them.
  // (Walls identified by matching the Table 3 masses to the listed wall sizes.)
  const iso1127 = { 15: [21.3, [1.0, 1.6]], 20: [26.9, [1.6, 2.0, 2.6, 2.9, 3.2]], 25: [33.7, [1.6, 2.0, 2.6, 3.2]],
    32: [42.4, [1.6, 2.0, 2.6, 3.2]], 40: [48.3, [1.6, 2.0, 2.6, 3.2]], 50: [60.3, [1.6, 2.0, 2.6, 2.9, 3.2]],
    65: [76.1, [1.6, 2.0, 2.6, 2.9]], 80: [88.9, [1.6, 2.0, 2.6, 2.9, 3.2]], 100: [114.3, [1.6, 2.0, 2.6, 2.9, 3.6]],
    125: [139.7, [1.6, 2.0, 2.6, 3.2, 4.0]], 150: [168.3, [1.6, 2.0, 2.6, 3.2, 4.0]], 200: [219.1, [2.0, 2.6, 3.2, 4.0]],
    250: [273.0, [2.0, 2.6, 3.2, 4.0]], 300: [323.9, [2.6, 3.2, 4.0]], 350: [355.6, [2.6, 3.2, 4.0]], 400: [406.4, [2.6, 3.2, 4.0]] };
  [2.0, 2.6].forEach((w) => series.push({ id: 'ISO1127_' + w.toFixed(1), material: 'stainless', standard: 'EN ISO 1127',
    cls: w.toFixed(1) + ' mm', label: `${w.toFixed(1)} mm wall (common thin-wall)`, columns: ['dn', 'od', 'wall'], wallBasis: 'nominal',
    rows: Object.keys(iso1127).filter((dn) => iso1127[dn][1].includes(w)).map((dn) => [+dn, iso1127[dn][0], w]),
    notes: ['Same ODs as EN 10220 series 1. Other walls listed for the OD are shown in the row details.'],
    wallsListed: Object.fromEntries(Object.keys(iso1127).map((dn) => [dn, iso1127[dn][1]])),
    sources: ['iso1127'] }));

  // ----- PE100 EN 12201-2 (rows: OD, wall). Source table read right-aligned.
  //   OD    SDR26  SDR21  SDR17  SDR11
  const pe = [
    [20,  null, null, null, 1.9], [25, null, null, null, 2.3], [32, null, null, null, 2.9],
    [40,  1.8, 2.0, 2.4, 3.7], [50, 2.0, 2.4, 3.0, 4.6], [63, 2.5, 3.0, 3.8, 5.8], [75, 2.9, 3.6, 4.5, 6.8],
    [90,  3.5, 4.3, 5.4, 8.2], [110, 4.2, 5.3, 6.6, 10.0], [125, 4.8, 6.0, 7.4, 11.4], [140, 5.4, 6.7, 8.3, 12.7],
    [160, 6.2, 7.7, 9.5, 14.6], [180, 6.9, 8.6, 10.7, 16.4], [200, 7.7, 9.6, 11.9, 18.2], [225, 8.6, 10.8, 13.4, 20.5],
    [250, 9.6, 11.9, 14.8, 22.7], [280, 10.7, 13.4, 16.6, 25.4], [315, 12.1, 15.0, 18.7, 28.6], [355, 13.6, 16.9, 21.1, 32.2],
    [400, 15.3, 19.1, 23.7, 36.3], [450, 17.2, 21.5, 26.7, 40.9], [500, 19.1, 23.9, 29.7, 45.4], [560, 21.4, 26.7, 33.2, 50.8],
    [630, 24.1, 30.0, 37.4, 57.2], [710, 27.2, 33.9, 42.1, 64.5], [800, 30.6, 38.1, 47.4, 72.6],
  ];
  [['SDR26', 1, 'PN6'], ['SDR21', 2, 'PN8'], ['SDR17', 3, 'PN10'], ['SDR11', 4, 'PN16']].forEach(([cls, i, pn]) => series.push({
    id: 'PE100_' + cls, material: 'pe', standard: 'EN 12201-2 PE100', cls, label: `${cls} (PE100 ${pn})`,
    columns: ['od', 'wall'], wallBasis: 'nominal', rows: pe.filter((r) => r[i] != null).map((r) => [r[0], r[i]]),
    unverified: cls === 'SDR11' ? { 20: 'Sources differ for 20 mm SDR11 (1.9 vs 2.0 mm). UK 20 mm MDPE is often SDR9 (2.3 mm).' }
      : cls === 'SDR26' ? { 40: 'Small SDR26 sizes are not normally made for water — check availability.' } : {},
    notes: [`PE80 ${cls} has the same dimensions (lower pressure rating).`], sources: ['en12201'] }));

  // PE OD -> matching DN (equivalent bore) — HK WSD Table 22.09-2.
  const peDnEquiv = { 20: 15, 25: 20, 32: 25, 50: 40, 63: 50, 90: 80, 125: 100, 180: 150, 250: 200, 315: 250, 355: 300,
    450: 350, 500: 400, 560: 450, 630: 500, 710: 600, 800: 700 };

  // ISO 1452-2:2009 Table 3 — one-sided tolerance x on the nominal (minimum)
  // wall e_n (grade W of ISO 11922-1). Bands are e_n > lo up to hi inclusive.
  // e_max = e_n + x. Used only for EN 1452 / ISO 1452 metric PVC-U.
  function iso1452WallMax(en) {
    if (en == null || !(en > 1.0)) return null;
    const x = en <= 2 ? 0.4 : en <= 3 ? 0.5 : en <= 4 ? 0.6 : en <= 5 ? 0.7
      : en <= 6 ? 0.8 : en <= 7 ? 0.9 : en <= 8 ? 1.0 : en <= 9 ? 1.1
      : en <= 10 ? 1.2 : en <= 11 ? 1.3 : en <= 12 ? 1.4 : en <= 13 ? 1.5
      : en <= 14 ? 1.6 : en <= 15 ? 1.7 : en <= 16 ? 1.8 : en <= 17 ? 1.9
      : en <= 18 ? 2.0 : en <= 19 ? 2.1 : en <= 20 ? 2.2 : en <= 21 ? 2.3
      : en <= 22 ? 2.4 : en <= 23 ? 2.5 : en <= 24 ? 2.6 : en <= 25 ? 2.7
      : en <= 26 ? 2.8 : en <= 27 ? 2.9 : en <= 28 ? 3.0 : en <= 29 ? 3.1
      : en <= 30 ? 3.2 : en <= 31 ? 3.3 : en <= 32 ? 3.4 : en <= 33 ? 3.5
      : en <= 34 ? 3.6 : en <= 35 ? 3.7 : en <= 36 ? 3.8 : en <= 37 ? 3.9
      : en <= 38 ? 4.0 : null;
    return x == null ? null : Math.round((en + x) * 10) / 10;
  }
  const wallMaxMap = (rows) => Object.fromEntries(rows.map(([od, w]) => [od, iso1452WallMax(w)]).filter((x) => x[1] != null));

  // ----- PVC-U EN 1452 pressure (rows: OD, wall). Minimum walls.
  // dn 63–90: design coefficient 2.5 → PN10 = SDR21, PN16 = SDR13.6
  // dn ≥110:  design coefficient 2.0 → PN10 = SDR26, PN16 = SDR17
  const pvc10 = [[32, 1.6], [40, 1.9], [50, 2.4], [63, 3.0], [75, 3.6], [90, 4.3], [110, 4.2], [125, 4.8], [140, 5.4], [160, 6.2], [180, 6.9], [200, 7.7],
    [225, 8.6], [250, 9.6], [280, 10.7], [315, 12.1], [355, 13.6], [400, 15.3], [450, 17.2], [500, 19.1], [560, 21.4], [630, 24.1]];
  const pvc16 = [[20, 1.5], [25, 1.9], [32, 2.4], [40, 3.0], [50, 3.7], [63, 4.7], [75, 5.6], [90, 6.7], [110, 6.6], [125, 7.4], [140, 8.3], [160, 9.5], [180, 10.7], [200, 11.9],
    [225, 13.4], [250, 14.8], [280, 16.6], [315, 18.7], [355, 21.1], [400, 23.7], [450, 26.7], [500, 29.7]];
  series.push({ id: 'EN1452_PN10', material: 'pvc', standard: 'EN 1452-2', cls: 'PN10', label: 'PN10',
    columns: ['od', 'wall'], wallBasis: 'minimum', rows: pvc10, wallMax: wallMaxMap(pvc10),
    unverified: { 400: 'Source shows "45.3" (typo); 15.3 mm used — the same SDR26 value appears in the EN 12201 table.' },
    notes: ['20–90 mm = SDR21 (design coefficient 2.5); 110 mm and up = SDR26. EN 1452 / ISO 1452-2 Table 2 lists no PN10 wall for 16, 20 or 25 mm (16 mm is PN20 only; 20 / 25 mm start at PN16).',
      'Wall is the standard minimum. ISO 1452-2 Table 3 gives a one-sided plus tolerance (e.g. 32 mm PN10: 1.6 min, 2.0 max). A retailer table shows 1.8 mm for 32 mm at 10 bar — that sits inside the 1.6–2.0 band, so it is treated as a mid-range / typical figure, not a replacement for the 1.6 mm minimum. The same retailer table lists 16 mm / 20 mm / 25 mm at 10 bar (1.5 / 1.0 / 1.25 mm), which the standard does not — those rows are not included.',
      'Durapipe’s own ID table gives 28.8 (32), 36.2 (40), 45.2 (50), 57.0 (63) … 101.6 (110) mm for PN10 — the same as OD − 2 × min wall.'],
    sources: ['en1452', 'durapipePvc', 'iso1452pipes'] });
  series.push({ id: 'EN1452_PN16', material: 'pvc', standard: 'EN 1452-2', cls: 'PN16', label: 'PN16',
    columns: ['od', 'wall'], wallBasis: 'minimum', rows: pvc16, wallMax: wallMaxMap(pvc16),
    notes: ['20–90 mm = SDR13.6 (design coefficient 2.5); 110 mm and up = SDR17. Wall is the standard minimum; max = min + ISO 1452-2 Table 3 tolerance.',
      'Durapipe PVC-U pipe: PN16 20–225 mm; PN10 160–315 mm (Durapipe range statement).'],
    sources: ['en1452', 'durapipePvc', 'iso1452pipes'] });

  // ----- PVC-U imperial, BS 3505 (classes C, D, E — cold water) and BS 3506 (classes B and 7 — industrial).
  // Walls are the standard's MINIMUM walls (Durapipe comparison table; the same numbers appear in the National Plastic and
  // Zenith BS 3505 / 3506 tables). OD is Durapipe's nominal d1 (the controlled dimension); the standard allows a mean-OD band.
  //   DN  nps     OD     B    C    D    E    7
  const bs3505 = [
    [15, '1/2"', 21.4, null, null, null, 1.7, 3.7], [20, '3/4"', 26.7, null, null, null, 1.9, 3.9],
    [25, '1"', 33.6, null, null, null, 2.2, 4.5], [32, '1 1/4"', 42.2, null, null, 2.2, 2.7, 4.8],
    [40, '1 1/2"', 48.3, null, null, 2.5, 3.1, 5.1], [50, '2"', 60.3, null, 2.5, 3.1, 3.9, 5.5],
    [65, '2 1/2"', 75.2, null, 3.0, 3.9, 4.8, null], [80, '3"', 88.9, 2.9, 3.5, 4.6, 5.7, null],
    [100, '4"', 114.3, 3.4, 4.5, 6.0, 7.3, null], [125, '5"', 140.0, 3.8, 5.5, 7.3, 9.0, null],
    [150, '6"', 168.3, 4.5, 6.6, 8.8, 10.8, null], [200, '8"', 218.8, 5.3, 7.8, 10.3, 12.6, null],
    [250, '10"', 272.6, 6.6, 9.7, 12.8, 15.7, null], [300, '12"', 323.4, 7.8, 11.5, 15.2, 18.7, null],
  ];
  const bsBand = 'BS 3505 mean-OD limits (mm): ½" 21.2–21.5 · ¾" 26.6–26.9 · 1" 33.4–33.7 · 1¼" 42.1–42.4 · 1½" 48.1–48.4 · 2" 60.2–60.5 · 2½" 75.0–75.3 · 3" 88.7–89.1 · 4" 114.1–114.5 · 5" 140.0–140.4 · 6" 168.0–168.5 · 8" 218.8–219.4 · 10" 272.6–273.4 · 12" 323.4–324.3.';
  // Standard maximum walls (National Plastic and Zenith BS 3505 / 3506 tables, which agree). Keyed by DN.
  const bsMax = {
    B: { 80: 3.4, 100: 4.0, 125: 4.4, 150: 5.2, 200: 6.1, 250: 7.6, 300: 9.0 },
    C: { 50: 3.0, 65: 3.5, 80: 4.1, 100: 5.2, 125: 6.4, 150: 7.6, 200: 9.0, 250: 11.2, 300: 13.3 },
    D: { 32: 2.7, 40: 3.0, 50: 3.7, 65: 4.5, 80: 5.3, 100: 6.9, 125: 8.4, 150: 10.2, 200: 11.9, 250: 14.8, 300: 17.5 },
    E: { 15: 2.1, 20: 2.5, 25: 2.7, 32: 3.2, 40: 3.7, 50: 4.5, 65: 5.5, 80: 6.6, 100: 8.4, 125: 10.4, 150: 12.5, 200: 14.5, 250: 18.1, 300: 21.6 },
    7: { 15: 4.3, 20: 4.5, 25: 5.2, 32: 5.5, 40: 5.9, 50: 6.3 },
  };
  // Durapipe published product walls (t in the imperial pipe tables, Optima and standard). Between min and max.
  // Durapipe does not list 2½" Class E, or 8"/10"/12" Class E (Class E pipe is ½"–6" except 2½" and 5").
  const bsNom = {
    C: { 50: 2.8, 80: 3.8, 100: 4.9, 125: 5.9, 150: 7.1, 200: 8.4, 250: 9.7, 300: 11.5 },
    D: { 32: 2.5, 40: 2.8, 50: 3.4, 80: 5.0, 100: 6.5, 125: 7.3, 150: 9.5, 200: 11.1 },
    E: { 15: 1.9, 20: 2.2, 25: 2.5, 32: 3.0, 40: 3.4, 50: 4.2, 80: 6.2, 100: 7.9, 150: 11.7 },
    7: { 15: 4.0, 20: 4.2, 25: 4.8, 32: 5.2, 40: 5.5, 50: 5.9 },
  };
  // Retailer table (plasticpipeshop.co.uk, secondary). Official min is always used. ⚠ only where the
  // retailer figure is not a published max or a manufacturer nominal (it sits outside the standard band,
  // or is a typo / mislabel).
  const ret = 'Retailer table (plasticpipeshop.co.uk) shows ';
  const bsFlags = {
    C: { 65: ret + '3.6 mm for 2½" Class C; the standard is 3.0 mm min / 3.5 mm max (National Plastic / Zenith). 3.6 is 0.1 mm above the standard maximum, so it is not used as a max wall — 3.0 min / 3.5 max shown.' },
    D: {},
    E: { 65: ret + '5.6 mm for 2½" Class E; the standard is 4.8 mm min / 5.5 mm max (National Plastic / Zenith). Durapipe does not list 2½" Class E in its product table. 5.6 is 0.1 mm above the standard maximum, so it is not used as a max wall — 4.8 min / 5.5 max shown.' },
  };
  const bsPress = { B: '6 bar', C: '9 bar', D: '12 bar', E: '15 bar', 7: 'for threading (12 bar after threading, Durapipe)' };
  [['B', 3, 'BS3506', 'BS 3506 (industrial PVC-U)'], ['C', 4, 'BS3505', 'BS 3505 (imperial PVC-U)'], ['D', 5, 'BS3505', 'BS 3505 (imperial PVC-U)'],
   ['E', 6, 'BS3505', 'BS 3505 (imperial PVC-U)'], ['7', 7, 'BS3506', 'BS 3506 (imperial PVC-U)']].forEach(([cls, i, pre, std]) => {
    const rows = bs3505.filter((r) => r[i] != null).map((r) => [r[0], r[1], r[2], r[i]]);
    const extraNotes = {
      C: 'No Class C exists below 2" (and no Class D below 1¼"). A retailer table lists "Class C" walls of 1.7 / 1.9 / 2.2 / 2.2 / 2.5 mm for ½"–1½" — those walls are really Class E (½"–1") and Class D (1¼"–1½"). Those sizes are not added as Class C.',
      E: 'A retailer table shows 12.1 mm for 6" Class E and 14.1 mm for 8" Class E. Those sit inside the standard bands (6": 10.8–12.5, Durapipe product wall 11.7; 8": 12.6–14.5, no Durapipe Class E 8" product listed) — they are not used in place of the minimum.',
      7: 'A retailer table lists the ¾" Class 7 ID as 14.1 mm with a 3.9 mm wall. That ID is a typo: 26.7 − 2 × 3.9 = 18.9 mm. The wall itself matches the standard minimum.',
    };
    series.push({ id: pre + '_' + cls, material: 'pvc', standard: std, cls: 'Class ' + cls, label: `Class ${cls} (${bsPress[cls]}) — imperial`,
      columns: ['dn', 'nps', 'od', 'wall'], wallBasis: 'minimum', rows,
      wallMax: bsMax[cls] || {}, wallNom: bsNom[cls] || {},
      unverified: bsFlags[cls] || {},
      notes: [bsBand, extraNotes[cls] || null,
        'Walls in the table are the standard’s minimums. Max walls are from the National Plastic / Zenith BS 3505 / 3506 tables (which agree). Where shown, “nom” is Durapipe’s published product wall t (always between min and max).',
        cls === 'B' ? 'Class B and Class 7 are BS 3506 (industrial); Class B pressure 6 bar is from the Zenith table, not Durapipe.' : 'Rated at 20 °C; reduce the working pressure as temperature rises.'].filter(Boolean),
      sources: ['durapipePvc', 'bs3505np', 'bs3505zen'] });
  });

  // ----- PVC-U / PVC ASTM D1785 Schedule 40 and 80 (inch IPS). Harvel inch tables converted at × 25.4 mm
  // (cross-checked against GF's Sch 80 mm table: ½" 3.7, 2" 5.5, 4" 8.6, 6" 11.0, 8" 12.7, 10" 15.1, 12" 17.4 mm).
  //   DN  nps   OD mm  Sch40"  Sch80"
  const astmPvc = [[15, '1/2"', 21.3, .109, .147], [20, '3/4"', 26.7, .113, .154], [25, '1"', 33.4, .133, .179],
    [32, '1 1/4"', 42.2, .140, .191], [40, '1 1/2"', 48.3, .145, .200], [50, '2"', 60.3, .154, .218], [65, '2 1/2"', 73.0, .203, .276],
    [80, '3"', 88.9, .216, .300], [100, '4"', 114.3, .237, .337], [125, '5"', 141.3, .258, .375], [150, '6"', 168.3, .280, .432],
    [200, '8"', 219.1, .322, .500], [250, '10"', 273.1, .365, .593], [300, '12"', 323.9, .406, .687]];
  [['Sch 40', 3], ['Sch 80', 4]].forEach(([cls, i]) => series.push({ id: 'ASTM_PVC_' + cls.replace(' ', ''), material: 'pvc',
    standard: 'ASTM D1785 (PVC)', cls, label: cls + ' PVC (US IPS)', columns: ['dn', 'nps', 'od', 'wall'], wallBasis: 'minimum',
    rows: astmPvc.map((r) => [r[0], r[1], r[2], Math.round(r[i] * 25.4 * 100 + 1e-6) / 100]),
    notes: ['US iron-pipe-size PVC: ODs equal ASME steel NPS ODs (e.g. 114.3 mm for 4") — NOT the same as BS 3505 inch PVC. Walls converted from the inch table.',
      'ID here is OD − 2 × min wall; Harvel’s own average ID is a little different (e.g. Sch 40 2": 52.0 mm average).'],
    sources: ['harvelSch', 'gfPvc2012'] }));

  // ----- ABS imperial, BS 5391 (Durapipe SuperFLO ABS). 't' is the minimum wall. Class T = thick wall for threading.
  //   DN  nps    OD     C    D    E    T
  const absImp = [
    [10, '3/8"', 17.1, null, null, 1.7, 3.5], [15, '1/2"', 21.4, null, null, 2.0, 3.6], [20, '3/4"', 26.7, null, null, 2.5, 3.6],
    [25, '1"', 33.6, 2.0, null, 3.1, 4.3], [32, '1 1/4"', 42.2, 2.5, null, 3.9, 5.3], [40, '1 1/2"', 48.3, 2.8, null, 4.5, 6.0],
    [50, '2"', 60.3, 3.6, null, 5.6, 7.2], [65, '2 1/2"', 75.2, 5.0, null, null, null], [80, '3"', 88.9, 5.2, null, 8.3, null],
    [100, '4"', 114.3, 6.6, null, 10.6, null], [125, '5"', 140.2, 9.3, null, null, null], [150, '6"', 168.3, 9.9, 12.8, null, null],
    [200, '8"', 219.1, 12.7, null, null, null]];
  const absPress = { C: '9 bar', D: '12 bar', E: '15 bar', T: '12 bar after threading' };
  [['C', 3], ['D', 4], ['E', 5], ['T', 6]].forEach(([cls, i]) => series.push({ id: 'ABS5391_' + cls, material: 'abs', standard: 'BS 5391 (imperial ABS)',
    cls: 'Class ' + cls, label: `Class ${cls} (${absPress[cls]}) — imperial`, columns: ['dn', 'nps', 'od', 'wall'], wallBasis: 'minimum',
    rows: absImp.filter((r) => r[i] != null).map((r) => [r[0], r[1], r[2], r[i]]),
    unverified: cls === 'C' ? { 65: 'Durapipe’s ID table gives 65.0 mm for 2½" Class C, but 75.2 − 2 × 5.0 = 65.2 mm (the ID table seems to use OD 75.0).',
      125: 'Durapipe’s ID table gives 121.8 mm for 5" Class C, but 140.2 − 2 × 9.3 = 121.6 mm — rounding or OD differs.' } : {},
    notes: ['Durapipe SuperFLO ABS (Kitemark KM07961 to BS 5391 Part 1). Imperial ABS ODs differ from imperial PVC at 5" and 8" (140.2 / 219.1 vs 140.0 / 218.8).',
      cls === 'T' ? 'Class T is the thick-wall pipe for cutting threads (up to 2"); it is 12 bar after threading.' : '2½" and 5" Class C are PN10 rated and match 75 mm / 140 mm metric (Durapipe).'],
    sources: ['durapipeAbs'] }));

  // ----- ABS metric, ISO 15493 (Durapipe SuperFLO ABS). PN10 for 16–250 mm; 315 mm is PN8. Minimum walls.
  const absMet = [[16, 1.5], [20, 1.5], [25, 1.5], [32, 1.9], [40, 2.4], [50, 3.0], [63, 3.8], [75, 4.5], [90, 5.4], [110, 6.6],
    [125, 7.4], [140, 8.3], [160, 9.5], [200, 11.9], [225, 13.4], [250, 14.8]];
  series.push({ id: 'ABS15493_PN10', material: 'abs', standard: 'ISO 15493 (metric ABS)', cls: 'PN10', label: 'PN10 — metric', columns: ['od', 'wall'],
    wallBasis: 'minimum', rows: absMet,
    notes: ['Durapipe’s own ID table (based on the nominal wall) gives 13.0 (16) · 16.8 (20) · 21.2 (25) · 27.8 (32) · 34.6 (40) · 43.2 (50) · 54.6 (63) · 65.0 (75) · 78.0 (90) · 95.4 (110) · 108.6 (125) · 121.6 (140) · 139.0 (160) · 173.6 (200) · 195.4 (225) · 217.8 (250) mm — a little smaller than OD − 2 × min wall.',
      'ERIKS’ sheet for the same Durapipe pipe quotes NOMINAL walls (e.g. 110 mm 7.3, 160 mm 10.5, 250 mm 16.1) — not a conflict, a different basis.',
      'Metric ABS is not suitable for threading.'], sources: ['durapipeAbs', 'eriksAbs'] });
  series.push({ id: 'ABS15493_PN8', material: 'abs', standard: 'ISO 15493 (metric ABS)', cls: 'PN8', label: 'PN8 — metric (315 mm)', columns: ['od', 'wall'],
    wallBasis: 'minimum', rows: [[315, 18.7]], notes: ['315 mm is rated PN8, not PN10 (Durapipe). Durapipe’s ID table gives 273.4 mm.'], sources: ['durapipeAbs', 'eriksAbs'] });

  // ----- PVC-U soil, BS EN 1329-1 / EN 1453-1 (Wavin OsmaSoil). Minimum walls; OD = minimum mean OD.
  series.push({ id: 'EN1329_SOIL', material: 'pvcw', standard: 'EN 1329-1 / EN 1453-1 (soil)', cls: '82 / 110 / 160', label: 'PVC-U soil pipe (Wavin)',
    columns: ['od', 'wall', 'nom'], wallBasis: 'minimum', rows: [[82.4, 3.3, '82 mm'], [110.0, 3.2, '110 mm'], [160.0, 3.2, '160 mm']],
    notes: ['OD is the minimum mean OD (max 82.8 / 110.3 / 160.4 mm); wall max 3.5 / 3.5 / 3.8 mm (Wavin).', '110 mm is the UK standard soil pipe size.'],
    sources: ['wavinWaste'] });

  // ----- ABS waste, BS EN 1455-1 / BS 5255 (Wavin OsmaWaste, FloPlast). Nominal size = bore.
  series.push({ id: 'EN1455_WASTE', material: 'absw', standard: 'EN 1455-1 / BS 5255 (ABS waste)', cls: '32 / 40 / 50', label: 'ABS solvent-weld waste',
    columns: ['od', 'wall', 'nom'], wallBasis: 'minimum', rows: [[36.1, 1.8, '32 mm'], [42.7, 1.9, '40 mm'], [55.7, 2.0, '50 mm']],
    unverified: { 55.7: 'FloPlast quotes OD 56 / ID 51 mm (implied wall 2.5 mm); Wavin gives min wall 2.0 and max 2.4 mm — check the maker.' },
    notes: ['“32 / 40 / 50 mm” is the nominal bore. OD is the minimum mean OD (Wavin; max 36.5 / 43.1 / 56.1 mm). FloPlast quotes OD / ID of 36 / 32, 43 / 39, 56 / 51 mm.',
      'Wavin PP push-fit waste has different ODs (34.4–34.8, 40.8–41.2, 53.9–54.3 mm).'], sources: ['wavinWaste', 'floplastAbs', 'floplastKM'] });

  // ----- PVC-U sewer EN 1401 (rows: OD, wall). Minimum walls.
  const en1401 = [[110, 3.2, 3.2], [125, 3.2, 3.7], [160, 4.0, 4.7], [200, 4.9, 5.9], [250, 6.2, 7.3], [315, 7.7, 9.2],
    [355, 8.7, 10.4], [400, 9.8, 11.7], [450, 11.0, 13.2], [500, 12.3, 14.6], [630, 15.4, 18.4]];
  [['SN4', 1, 'SDR41'], ['SN8', 2, 'SDR34']].forEach(([cls, i, sdr]) => series.push({ id: 'EN1401_' + cls, material: 'pvcs',
    standard: 'EN 1401-1', cls, label: `${cls} (${sdr})`, columns: ['od', 'wall'], wallBasis: 'minimum',
    rows: en1401.map((r) => [r[0], r[i]]), sources: ['en1401'] }));

  // ----- Imperial cast iron & AC turned ends (BS 78 / BS 1211 / BS 486), OD only.
  //   DN   NB          A/B OD  C/D OD
  const ci = [[40, '1 1/2"', 55.9, 55.9], [50, '2"', 69.1, 69.1], [65, '2 1/2"', 82.3, 82.3], [80, '3"', 95.5, 95.5],
    [100, '4"', 121.9, 121.9], [125, '5"', 149.9, 149.9], [150, '6"', 177.3, 177.3], [175, '7"', 204.7, 204.7],
    [200, '8"', 232.2, 232.2], [225, '9"', 259.1, 259.1], [250, '10"', 286.0, 286.0], [300, '12"', 333.8, 345.4],
    [350, '14"', 387.0, 399.3], [375, '15"', 413.0, 426.2], [400, '16"', 439.0, 453.1], [450, '18"', 492.0, 506.9],
    [500, '20"', 545.0, 560.3], [525, '21"', 572.0, 587.2], [550, '22"', 598.0, 613.7], [600, '24"', 650.0, 667.0],
    [650, '26"', 703.0, 720.3], [675, '27"', 729.0, 746.8], [700, '28"', 755.0, 773.2], [750, '30"', 807.0, 826.0],
    [800, '32"', 860.0, 879.3], [825, '33"', 886.0, 905.8], [900, '36"', 964.0, 984.5], [1000, '40"', 1068.0, 1090.2],
    [1050, '42"', 1121.0, 1143.0], [1200, '48"', 1277.0, 1300.5]];
  [['Class A/B', 2, 'AB'], ['Class C/D', 3, 'CD']].forEach(([cls, i, tag]) => {
    series.push({ id: 'IMP_CI_' + tag, material: 'ci', standard: 'BS 78 / BS 1211 (imperial cast iron)', cls,
      label: `${cls} OD`, columns: ['dn', 'nps', 'od', 'wall'], wallBasis: null,
      rows: ci.map((r) => [r[0], r[1], r[i], null]), notes: ['OD only — wall depends on class and is not listed.'], sources: ['wask'] });
    const acRows = ci.filter((r) => r[0] <= 600);
    series.push({ id: 'IMP_AC_' + tag, material: 'ac', standard: 'BS 486 imperial AC (turned end)', cls,
      label: `${cls} OD — turned spigot end`, columns: ['dn', 'nps', 'od', 'wall'], wallBasis: null,
      rows: acRows.map((r) => [r[0], r[1], r[i], null]),
      unverified: Object.fromEntries(acRows.filter((r) => r[0] > 300).map((r) => [r[0],
        'The chart groups imperial CI and AC turned ends in one column; large AC sizes may not exist — check on site.'])),
      notes: ['OD of the TURNED end only; the barrel between turned ends is larger and rougher.'], sources: ['wask'] });
  });

  // ----- Metric AC (BS 486:1990) turned-end ODs, Class 15 / 20 / 25.
  const acm = [[50, null, null, 69], [80, null, null, 96], [100, null, null, 122], [150, 177, null, 177], [200, 232, 232, 240],
    [225, 259, 259, 268], [250, 286, 286, 295], [300, 334, 345, 356], [350, 392, 405, 419], [400, 448, 463, 478],
    [450, 498, 515, 532], [500, 568, 586, 605], [600, 654, 672, 691], [700, 761, 780, 801], [750, 808, 830, 852],
    [800, 882, 904, 915], [850, 927, 952, 977], [900, 970, 996, 1024]];
  [['Class 15', 1], ['Class 20', 2], ['Class 25', 3]].forEach(([cls, i]) => series.push({ id: 'AC486_' + cls.slice(-2),
    material: 'ac', standard: 'BS 486:1990 metric AC (turned end)', cls, label: cls + ' OD',
    columns: ['dn', 'od', 'wall'], wallBasis: null, rows: acm.filter((r) => r[i] != null).map((r) => [r[0], r[i], null]),
    notes: ['OD of the turned end only.'], sources: ['wask'] }));

  // ----- GRP typical UK sizes (BS 5480), OD only.
  const grp = [[200, 220], [250, 272], [300, 324], [350, 376], [400, 427], [450, 478], [500, 530], [600, 633], [700, 718],
    [800, 820], [900, 924], [1000, 1027], [1200, 1228]];
  series.push({ id: 'GRP5480', material: 'grp', standard: 'BS 5480 (typical UK sizes)', cls: 'GRP series OD',
    label: 'GRP series OD (OD only)', columns: ['dn', 'od', 'wall'], wallBasis: null, rows: grp.map((r) => [r[0], r[1], null]),
    notes: ['Some GRP is made to ductile-iron ODs instead — measure the OD.'], sources: ['wask'] });

  // ----- Clay: Hepworth SuperSleve / HepLine plain-ended (maker OD; wall derived).
  const clay = [[100, 122], [150, 178], [225, 263], [300, 357]];
  series.push({ id: 'CLAY_SS', material: 'clay', standard: 'EN 295 — Hepworth SuperSleve / HepLine', cls: 'Plain ended',
    label: 'SuperSleve / HepLine plain-ended', columns: ['dn', 'od', 'wall'], wallBasis: 'derived',
    rows: clay.map((r) => [r[0], r[1], (r[1] - r[0]) / 2]),
    unverified: { 100: 'Wall derived as (OD − nominal bore) ÷ 2 — the maker gives OD and nominal bore only.',
      150: 'Wall derived from OD and nominal bore.', 225: 'Wall derived from OD and nominal bore.',
      300: 'Wall derived from OD and nominal bore. 2020 sheet gives OD 358, later sheet 357.' },
    sources: ['hepworth'] });

  /* ------------------------------------------------------------------
   * COUPLINGS AND FLANGE ADAPTORS
   *   type      'coupling' | 'flangeAdaptor'
   *   kind      'wide'   — one fitting covers a band of ODs (min–max)
   *             'exact'  — made for one nominal plastic OD (min = max)
   *             'narrow' — a few mm of tolerance around one OD
   *   restraint 'none' | 'restrained' | 'restrained*' (* depends on material)
   *   ranges    [ label, min, max, extra ]   extra = flange options / note
   *   materials { materialId: [rating, note] } as stated by the maker.
   *             A material that is not listed = "not listed by the maker".
   * Every range below was copied from the cited datasheet / product page.
   * ------------------------------------------------------------------ */
  const METAL = ['steel', 'stainless', 'di', 'dis', 'ci'];
  const ok = (ids, note = '') => Object.fromEntries(ids.map((id) => [id, ['good', note]]));
  const exactOD = (list) => list.map((x) => (Array.isArray(x) ? [x[0] + ' mm', x[0], x[0], x[1]] : [x + ' mm', x, x]));
  const narrow = (list) => list.map(([nom, a, b]) => [nom.toFixed(1) + ' mm', a, b]);
  const PE_LINER_VJ = 'Restrained, but a Viking Johnson stainless-steel support liner is REQUIRED.';
  const NO_GRIP = 'Grippers must be removed — flexible (unrestrained) joint only.';

  const couplings = [
    { id: 'vj-maxifit', maker: 'Viking Johnson', name: 'MaxiFit coupling', type: 'coupling', kind: 'wide', restraint: 'none',
      pressure: 'Water 16 bar, gas 6 bar',
      ranges: [['DN40', 47.9, 59.5], ['DN50', 57.0, 74.0], ['DN65', 63.0, 85.0], ['DN80', 85.0, 107.0], ['DN100', 107.0, 132.0],
        ['DN125', 132.0, 158.0], ['DN150', 158.0, 184.0], ['DN175', 189.0, 212.0], ['DN200', 218.0, 244.0], ['DN225', 243.0, 269.0],
        ['DN250', 266.0, 295.0], ['DN300', 315.0, 349.0],
        ...[[351.0, 368.0], [374.5, 391.5], [386.0, 403.0], [394.3, 411.3], [404.8, 421.8], [412.0, 429.0], [418.2, 435.2],
          [425.0, 442.0], [434.5, 451.5], [439.0, 456.0], [447.2, 464.2], [455.0, 472.0], [467.0, 484.0], [476.0, 493.0],
          [487.0, 504.3], [492.0, 509.0], [501.9, 518.9], [510.0, 527.0], [515.0, 532.0], [527.0, 544.0], [540.1, 557.1],
          [546.0, 563.0], [555.3, 572.3], [565.0, 582.0], [582.2, 599.2], [593.0, 610.0], [601.0, 618.0], [613.0, 630.0],
          [618.0, 635.0], [630.0, 647.0], [645.2, 662.2], [654.0, 671.0], [662.0, 679.0], [675.0, 692.0], [689.0, 706.0],
          [695.0, 712.0], [710.0, 727.0]].map(([a, b]) => ['Large dia', a, b])],
      materials: { ...ok([...METAL, 'pvc', 'ac', 'grp']),
        pe: ['caution', 'Repairs only: a short PE insert (≤ 1 m standard, ≤ 2 m MaxiFitXtra) in a rigid main, with a close-fit support liner. Never to join long lengths of PE.'] },
      notes: ['Does NOT resist end load — thrust must be restrained externally.', 'Also made as MaxiFitXtra (long sleeve) and MaxiCap end cap.'],
      sources: ['vjMaxiFit', 'vjMaxiFitLarge', 'vjMaxiFitBrochure'] },

    { id: 'vj-maxidaptor', maker: 'Viking Johnson', name: 'MaxiDaptor flange adaptor', type: 'flangeAdaptor', kind: 'wide', restraint: 'none',
      pressure: 'Water 16 bar, gas 6 bar',
      ranges: [['DN50', 57.0, 74.0, 'DN50 PN10/16; 2" ANSI 125/150; 2.5" BS10 A/D/E'],
        ['DN65', 63.0, 85.0, 'DN60/65/80 PN10/16; 2.5"/3" BS10 or ANSI'], ['DN80', 85.0, 107.0, 'DN80 PN10/16; 3"/3.5" BS10; ANSI'],
        ['DN100', 107.0, 132.0, 'DN100 PN10/16; 4" BS10 A/D/E; ANSI 125/150'], ['DN125', 132.0, 158.0, 'DN125 or DN150 PN10/16; 5"/6" BS10'],
        ['DN150', 158.0, 184.0, 'DN150 PN10/16; 6" BS10 A/D; ANSI'], ['DN175', 189.0, 212.0, 'DN150 or DN200 PN10/16; 8" BS10'],
        ['DN200', 218.0, 244.0, 'DN200 PN10/16; 8" BS10 A/D; ANSI'], ['DN225', 243.0, 269.0, 'DN250 PN10/16; 10" BS10 E'],
        ['DN250', 266.0, 295.0, 'DN250 PN10/16; 10" BS10 E'], ['DN300', 315.0, 349.0, 'DN300 PN10/16']],
      materials: { ...ok([...METAL, 'pvc', 'ac', 'grp']),
        pe: ['caution', 'Not end-load resistant — as MaxiFit, PE only with a support liner and external restraint; prefer UltraGrip / AquaFast.'] },
      notes: ['Does NOT resist end load. Several drillings per size — check the flange you are mating to.'],
      sources: ['vjMaxiDaptor', 'vjMaxiFitBrochure'] },

    { id: 'vj-ultragrip-c', maker: 'Viking Johnson', name: 'UltraGrip coupling', type: 'coupling', kind: 'wide', restraint: 'restrained*',
      pressure: 'Water 16 bar DN40–300, 10 bar DN350–600; gas 5 bar to DN400. Below ground only, max 30 °C.',
      ranges: [['DN40', 43.5, 63.5], ['DN50', 48.0, 71.0], ['DN65', 63.0, 83.7], ['DN80', 85.7, 107.0], ['DN100', 107.0, 133.2],
        ['DN125', 132.2, 160.2], ['DN150', 158.2, 192.2], ['DN175', 192.2, 226.9], ['DN200', 218.1, 256.0], ['DN250', 266.0, 310.0],
        ['DN300', 315.0, 356.0], ['DN350', 352.2, 396.0], ['DN400', 398.2, 442.0], ['DN450', 448.0, 492.0], ['DN500', 498.0, 552.0],
        ['DN500', 558.0, 608.0], ['DN600', 604.0, 648.0], ['DN600', 676.0, 726.0]],
      materials: { ...ok(['di', 'dis', 'ci', 'steel'], 'Restrained (end-load resistant).'),
        pe: ['caution', PE_LINER_VJ], pvc: ['caution', 'Restrained — PVC-U pressure classes 10–16 bar only.'],
        ac: ['caution', NO_GRIP], grp: ['caution', NO_GRIP] },
      notes: ['Coated steel is listed by the maker as flexible-only.'], sources: ['vjUltraGripC', 'vjUltraGripCPage'] },

    { id: 'vj-ultragrip-fa', maker: 'Viking Johnson', name: 'UltraGrip flange adaptor', type: 'flangeAdaptor', kind: 'wide', restraint: 'restrained*',
      pressure: 'Water 16 bar DN40–300, 10 bar DN350–600; gas 5 bar to DN400. Below ground only, max 30 °C.',
      ranges: [['DN40', 43.5, 63.5, 'DN40 or DN50 PN10/16'], ['DN50', 48.0, 71.0, 'DN50 PN10/16'],
        ['DN65', 63.0, 83.7, 'DN60/65 or DN65 PN10/16'], ['DN80', 85.7, 107.0, 'DN80 PN10/16'],
        ['DN100', 107.0, 133.2, 'DN100 PN10/16'], ['DN125', 132.2, 160.2, 'DN100, DN125 or DN150 PN10/16'],
        ['DN150', 158.2, 192.2, 'DN150 PN10/16'], ['DN175', 192.2, 226.9, 'DN200 PN10/16'],
        ['DN200', 218.1, 256.0, 'DN200 PN10/16'], ['DN250', 266.0, 310.0, 'DN250 PN10/16'],
        ['DN300', 315.0, 356.0, 'DN300 PN10/16'], ['DN350', 352.2, 396.0, 'DN350 PN10/16'],
        ['DN400', 398.2, 442.0, 'DN400 PN10/16'], ['DN450', 448.0, 492.0, 'DN400 or DN450 PN10/16'],
        ['DN500', 498.0, 552.0, 'DN500 PN10/16'], ['DN500', 558.0, 608.0, 'DN500 PN10/16'],
        ['DN600', 604.0, 648.0, 'DN600 PN10/16'], ['DN600', 676.0, 726.0, 'DN600 PN10/16']],
      materials: { ...ok(['di', 'dis', 'ci', 'steel'], 'Restrained (end-load resistant).'),
        pe: ['caution', PE_LINER_VJ], pvc: ['caution', 'Restrained — PVC-U pressure classes 10–16 bar only.'],
        ac: ['caution', NO_GRIP], grp: ['caution', NO_GRIP] },
      notes: ['Flanges drilled to EN 1092 PN10/16.'], sources: ['vjUltraGripFA', 'vjUltraGripFAPage'] },

    { id: 'vj-aquafast-c', maker: 'Viking Johnson', name: 'AquaFast coupling (PE / PVC)', type: 'coupling', kind: 'exact', restraint: 'restrained',
      pressure: 'Water 16 bar; not approved for gas; −20 to +40 °C',
      ranges: exactOD([63, 75, 90, 110, 125, 140, 160, 180, 200, 225, 250, 280, 315]),
      materials: { pe: ['good', 'PE80 / PE100 SDR11 and SDR17: no support liner needed. Fully end-load resistant.'],
        pvc: ['good', 'Metric PVC-U (10 bar) and PVC-O (16 bar) without a liner.'] },
      notes: ['Made for one nominal plastic OD — not for metal pipes.'], sources: ['vjAquaFastC'] },

    { id: 'vj-aquafast-fa', maker: 'Viking Johnson', name: 'AquaFast flange adaptor (PE / PVC)', type: 'flangeAdaptor', kind: 'exact', restraint: 'restrained',
      pressure: 'Water 16 bar; not approved for gas',
      ranges: exactOD([[63, 'DN50/65 PN10/16'], [75, 'DN65/80 PN10/16'], [90, 'DN65/80 PN10/16'], [110, 'DN100 PN10/16'],
        [125, 'DN100/125 PN10/16'], [140, 'DN125 PN10/16'], [160, 'DN150 PN10/16'], [180, 'DN150 PN10/16'], [200, 'DN200 PN10/16'],
        [225, 'DN200 PN10/16'], [250, 'DN250 PN10/16'], [280, 'DN250 PN10/16'], [315, 'DN300 PN10/16']]),
      materials: { pe: ['good', 'PE80 / PE100 SDR11 and SDR17: no support liner needed. Fully end-load resistant.'],
        pvc: ['good', 'Metric PVC-U (10 bar) and PVC-O (16 bar) without a liner.'] },
      notes: ['Flanges drilled to EN 1092-1 PN10/16.'], sources: ['vjAquaFastFA', 'vjAquaFastC'] },

    { id: 'avk-601', maker: 'AVK', name: 'Series 601 Universal Supa® coupling', type: 'coupling', kind: 'wide', restraint: 'none',
      pressure: 'PN16; −10 to +70 °C',
      ranges: [['DN40', 46, 63], ['DN50', 57, 74], ['DN65', 68, 85], ['DN80', 84, 106], ['DN80', 99, 119], ['DN100', 109, 133],
        ['DN125', 132, 157], ['DN150', 157, 183], ['DN150', 176, 201], ['DN200', 193, 215], ['DN200', 218, 242], ['DN225', 242, 268],
        ['DN250', 266, 292], ['DN300', 301, 327], ['DN300', 324, 350], ['DN350', 352, 378], ['DN350', 372, 397], ['DN350', 384, 410],
        ['DN400', 410, 436], ['DN400', 436, 462]],
      materials: { ...ok(['steel', 'di', 'dis', 'ci', 'pvc', 'ac']),
        stainless: ['caution', '304/316 stainless only with OD ≤ 304 mm and wall ≥ 2 mm.'] },
      notes: ['Not designed for end-load-resistant applications.',
        'AVK also makes Series 602 Supa step couplings for two different ODs — ranges not captured here; ask AVK UK.'],
      sources: ['avk601', 'avkRange'] },

    { id: 'avk-603', maker: 'AVK', name: 'Series 603 Universal Supa® flange adaptor', type: 'flangeAdaptor', kind: 'wide', restraint: 'none',
      pressure: 'Max working pressure 16 bar; max 70 °C',
      ranges: [['DN40/50', 46, 63, 'DN40/50'], ['DN50', 57, 74, 'DN50'], ['DN50/65', 68, 85, 'DN50/65'],
        ['DN80', 84, 106, 'DN80'], ['DN100', 99, 119, 'DN100'], ['DN100', 109, 133, 'DN100'],
        ['DN125/150', 132, 157, 'DN125/150'], ['DN150', 157, 183, 'DN150'], ['DN150', 176, 201, 'DN150'],
        ['DN200', 193, 215, 'DN200'], ['DN200', 218, 242, 'DN200'], ['DN250', 242, 268, 'DN250'],
        ['DN250', 266, 292, 'DN250'], ['DN250', 280, 306, 'DN250'], ['DN300', 301, 327, 'DN300'],
        ['DN300', 324, 350, 'DN300'], ['DN350', 352, 378, 'DN350'], ['DN350', 372, 396, 'DN350'],
        ['DN350', 384, 410, 'DN350'], ['DN400', 410, 436, 'DN400'], ['DN400', 436, 462, 'DN400']],
      materials: ok(['steel', 'di', 'dis', 'ci', 'pvc', 'ac']),
      notes: ['Flange drilling EN 1092 PN10/16 (variant 603/A-003 adds BS 10 / ANSI drillings for DN80–200).', 'Not end-load resistant.'],
      sources: ['avk603'] },

    { id: 'avk-621', maker: 'AVK', name: 'Series 621 Supa Plus® coupling (PE)', type: 'coupling', kind: 'exact', restraint: 'restrained',
      pressure: 'PN16; max 70 °C',
      ranges: exactOD([40, 50, 63, 75, 90, 110, 125, 140, 160, 180, 200, 225, 250, 280, 315]),
      materials: { pe: ['good', 'PE only. Add an AVK series 05 support bush for a BS 8561 type 2 joint (type 1 with the heavy-duty bush, OD ≤ 250).'],
        pvc: ['bad', 'Not for PVC (maker: "PE pipes only").'] },
      notes: ['OD 280 and 315: BS 8561 type 2 only.'], sources: ['avk621'] },

    { id: 'avk-623', maker: 'AVK', name: 'Series 623 Supa Plus™ flange adaptor (PE / PVC)', type: 'flangeAdaptor', kind: 'exact', restraint: 'restrained',
      pressure: 'PN10/16; max 70 °C',
      ranges: exactOD([[40, 'DN40'], [50, 'DN40'], [63, 'DN50/65'], [75, 'DN60/65'], [90, 'DN80'], [110, 'DN100'], [125, 'DN125 PN10/16 or DN100 PN16'],
        [140, 'DN125'], [160, 'DN150'], [180, 'DN150'], [200, 'DN200 PN10 or PN16'], [225, 'DN200 PN10 or PN16'], [250, 'DN250 PN10/16'], [280, 'DN250 PN16'], [315, 'DN300']]),
      materials: { pe: ['good', 'Tensile, for PE.'], pvc: ['good', 'Tensile, for uPVC.'] },
      notes: ['Flange drilling EN 1092 PN10/16 (some sizes PN10 or PN16 only).'], sources: ['avk623'] },

    { id: 'avk-631', maker: 'AVK', name: 'Series 631 Supa Maxi™ coupling', type: 'coupling', kind: 'wide', restraint: 'restrained',
      pressure: 'PN16 (DN700 tensile to 16 bar; DN800 tensile to 10 bar); −10 to +70 °C',
      ranges: [['DN50', 48, 71], ['DN65', 69, 91], ['DN80', 82, 106], ['DN100', 104, 133], ['DN125', 132, 159], ['DN150', 159, 188],
        ['DN200', 193, 227], ['DN225', 224, 257], ['DN250', 266, 301], ['DN300', 314, 356], ['DN350', 352, 396], ['DN400', 392, 442],
        ['DN450', 448, 508], ['DN500', 498, 552], ['DN600', 604, 652], ['DN700', 700, 745], ['DN800', 800, 842, 'Metal / AC pipes only']],
      materials: { ...ok(['steel', 'stainless', 'di', 'dis', 'ci', 'grp', 'ac', 'pvc'], 'Universal and tensile.'),
        pe: ['caution', 'Tensile on PE, but a support bush must be used.'] },
      notes: ['Gunmetal grip segments for PE/PVC, hardened stainless for metal / GRP / AC pipes.'], sources: ['avk631'] },

    { id: 'avk-633', maker: 'AVK', name: 'Series 633 Supa Maxi™ flange adaptor', type: 'flangeAdaptor', kind: 'wide', restraint: 'restrained',
      pressure: 'PN16 (DN800 tensile to 10 bar)',
      ranges: [['DN40-50', 48, 71, 'DN40-50'], ['DN50-65', 69, 91, 'DN50-65'], ['DN80', 82, 106, 'DN80'],
        ['DN100', 104, 133, 'DN100'], ['DN100/125', 132, 159, 'DN100/125 or DN150'], ['DN150', 159, 188, 'DN150'],
        ['DN200', 193, 227, 'DN200'], ['DN250', 224, 257, 'DN250 or DN200'], ['DN250', 266, 301, 'DN250'],
        ['DN300', 314, 356, 'DN300'], ['DN350', 352, 396, 'DN350'], ['DN400', 392, 442, 'DN400'],
        ['DN450', 448, 508, 'DN450'], ['DN500', 498, 552, 'DN500'], ['DN600', 604, 652, 'DN600'],
        ['DN700', 700, 745, 'DN700'], ['DN800', 800, 842, 'DN800 — metal / AC pipes only']],
      materials: { ...ok(['steel', 'stainless', 'di', 'dis', 'ci', 'grp', 'ac', 'pvc'], 'Universal and tensile.'),
        pe: ['caution', 'Tensile on PE, but a support bush must be used.'] },
      notes: ['Universal flange drilling EN 1092 PN10/16.'], sources: ['avk633'] },

    { id: 'straub-grip', maker: 'Straub', name: 'STRAUB-GRIP (axially restrained)', type: 'coupling', kind: 'narrow', restraint: 'restrained',
      pressure: 'Pressure rating falls with size — read the PN columns on the datasheet',
      ranges: narrow([
        [21.3, 21.0, 21.6], [25.0, 24.5, 25.5], [26.9, 26.4, 27.4], [28.0, 27.5, 28.5], [30.0, 29.5, 30.5], [33.7, 33.2, 34.2],
        [35.0, 34.5, 35.5], [38.0, 37.5, 38.5], [40.0, 39.5, 40.5], [42.4, 41.9, 42.9], [44.5, 44.0, 45.0], [48.3, 47.8, 48.8],
        [54.0, 53.5, 54.5], [57.0, 56.4, 57.6], [60.3, 59.7, 60.9], [63.0, 62.4, 63.6], [66.6, 64.9, 67.3], [70.0, 68.9, 70.7],
        [73.0, 72.3, 73.7], [76.1, 75.3, 76.9], [79.5, 78.7, 80.3], [84.0, 83.2, 84.8], [88.9, 88.0, 89.8], [95.0, 94.0, 96.0],
        [98.0, 97.0, 99.0], [100.6, 99.6, 101.6], [101.6, 100.6, 102.6], [104.0, 103.0, 105.0], [104.8, 103.8, 105.8], [108.0, 106.9, 109.1],
        [114.3, 113.2, 115.4], [118.0, 116.9, 119.1], [122.0, 120.6, 123.4], [125.0, 123.7, 126.3], [127.0, 125.7, 128.3], [129.0, 127.7, 130.3],
        [130.2, 128.9, 131.5], [133.0, 131.7, 134.3], [139.7, 138.3, 141.1], [141.3, 139.9, 142.7], [144.0, 142.6, 145.4], [154.0, 152.5, 155.5],
        [159.0, 157.4, 160.6], [165.0, 163.4, 166.6], [168.3, 166.6, 170.0], [180.0, 178.0, 182.0], [193.7, 192.0, 195.5], [200.0, 198.0, 202.0],
        [204.0, 202.0, 206.0], [206.0, 204.0, 208.0], [219.1, 216.9, 221.3], [244.5, 242.0, 247.0], [250.0, 247.5, 252.5], [254.0, 251.5, 256.5],
        [256.0, 253.5, 258.5], [267.0, 264.5, 269.5], [273.0, 270.5, 275.5], [306.0, 303.0, 309.0], [323.9, 320.5, 327.0], [355.6, 352.0, 359.0],
        [406.4, 402.5, 410.5], [457.2, 452.5, 461.5], [508.0, 503.5, 512.5], [558.8, 554.5, 563.5], [609.6, 605.5, 614.0], [711.2, 707.0, 715.0]]),
      materials: ok(['steel', 'stainless', 'di', 'dis'], 'Ratings are for rigid metal pipe.'),
      notes: ['Narrow tolerance — for that exact OD only. Straub makes PLAST-GRIP for plastic pipes (not listed here).'],
      sources: ['straubGrip'] },

    { id: 'straub-flex', maker: 'Straub', name: 'STRAUB-FLEX 1 / FLEX 2 (not restrained)', type: 'coupling', kind: 'narrow', restraint: 'none',
      pressure: 'Pressure rating depends on size and casing — read the PN columns on the datasheet',
      ranges: narrow([
        [48.3, 47.0, 49.5], [54.0, 52.5, 55.5], [57.0, 55.5, 58.5], [60.3, 59.0, 61.5], [70.0, 69.5, 71.0], [73.0, 71.5, 75.0],
        [76.1, 74.5, 77.5], [80.0, 79.5, 81.5], [84.0, 82.5, 85.5], [88.9, 87.5, 90.5], [100.6, 99.0, 102.5], [101.6, 100.0, 103.5],
        [104.0, 102.5, 105.5], [104.8, 103.0, 106.5], [108.0, 106.5, 110.0], [114.3, 112.5, 116.0], [127.0, 125.0, 129.0], [129.0, 127.0, 131.0],
        [130.2, 128.5, 132.0], [133.0, 131.0, 135.0], [139.7, 138.0, 141.5], [141.3, 139.5, 143.0], [154.0, 152.0, 156.0], [159.0, 157.0, 161.0],
        [168.3, 166.0, 170.5], [172.0, 170.0, 174.0], [180.0, 178.0, 182.0], [200.0, 198.0, 202.0], [219.1, 217.0, 222.0], [250.0, 248.0, 253.0],
        [267.0, 264.0, 270.0], [273.0, 270.0, 276.0], [304.0, 301.0, 307.0], [323.9, 321.0, 327.0], [355.6, 353.0, 358.0], [406.4, 404.0, 409.0],
        [457.2, 454.0, 460.0], [508.0, 505.0, 511.0], [558.8, 556.0, 562.0], [609.6, 606.0, 613.0], [711.2, 708.0, 715.0], [762.0, 758.0, 766.0],
        [812.8, 809.0, 817.0], [914.4, 910.0, 918.0], [1016.0, 1012.0, 1020.0], [1117.6, 1114.0, 1122.0], [1219.2, 1215.0, 1224.0], [1320.8, 1316.0, 1325.0],
        [1422.4, 1418.0, 1427.0], [1524.0, 1519.0, 1529.0], [1600.0, 1595.0, 1605.0], [1625.6, 1621.0, 1631.0], [1727.2, 1722.0, 1732.0], [1828.8, 1824.0, 1834.0],
        [1930.4, 1925.0, 1935.0], [2032.0, 2027.0, 2037.0]]),
      materials: ok(['steel', 'stainless', 'di', 'dis']),
      notes: ['Does not resist end load. Narrow tolerance per size.'], sources: ['straubFlex'] },

    { id: 'teekay-axilock', maker: 'Teekay', name: 'Axilock-S / Axilock (axially restrained)', type: 'coupling', kind: 'narrow', restraint: 'restrained',
      pressure: 'Rated for steel pipe; pressure falls with size — read the brochure table',
      ranges: narrow([
        [21.3, 21.0, 21.6], [26.9, 26.6, 27.3], [28.0, 27.7, 28.4], [30.0, 29.7, 30.4], [33.7, 33.3, 34.1], [35.0, 34.7, 35.4],
        [38.0, 37.0, 39.0], [42.4, 41.4, 43.4], [44.5, 43.5, 45.5], [48.3, 47.3, 49.3], [54.0, 53.0, 55.0], [57.0, 56.0, 58.0],
        [60.3, 59.0, 62.0], [63.0, 62.0, 65.0], [67.0, 66.0, 69.0], [70.0, 69.0, 72.0], [73.0, 72.0, 75.0], [76.1, 75.0, 78.0],
        [84.0, 83.0, 86.0], [88.9, 88.0, 91.0], [98.0, 97.0, 100.0], [101.6, 100.5, 103.5], [104.0, 103.0, 106.0], [108.0, 107.0, 110.0],
        [110.0, 109.0, 112.0], [114.3, 113.0, 116.0], [118.0, 117.0, 120.0], [127.0, 126.0, 129.0], [129.0, 128.0, 131.0], [133.0, 132.0, 135.0],
        [139.7, 139.0, 142.0], [141.3, 140.5, 143.5], [144.0, 143.0, 146.0], [154.0, 153.0, 156.0], [159.0, 158.0, 161.0], [165.0, 164.0, 167.0],
        [168.3, 167.0, 170.0], [170.0, 169.0, 172.0], [193.7, 193.0, 196.0], [219.1, 218.0, 221.0], [222.0, 221.0, 224.0], [244.5, 243.5, 245.5],
        [267.0, 266.0, 269.0], [273.0, 272.0, 275.0], [323.9, 323.0, 326.0], [326.0, 325.0, 328.0], [355.6, 354.5, 357.5], [378.0, 377.0, 380.0],
        [406.4, 405.0, 408.0], [429.0, 428.0, 431.0], [457.2, 456.0, 459.0], [508.0, 507.0, 510.0], [558.8, 558.0, 561.0], [609.6, 608.5, 611.5],
        [660.4, 659.5, 662.5], [711.0, 710.0, 713.0]]),
      materials: { ...ok(['steel', 'stainless', 'di', 'dis'], 'Designed for metal pipes.'),
        pe: ['caution', 'Only with a supporting ring inserted; tensile capacity limited.'],
        pvc: ['caution', 'Hard plastics only with a supporting ring inserted; tensile capacity limited.'],
        grp: ['caution', 'Only with a supporting ring inserted; tensile capacity limited.'] },
      notes: ['Narrow tolerance per size. Above 429 mm the brochure gives only reduced industrial pressures.'],
      sources: ['teekay'] },
  ];

  /* Teekay Axiflex stepped coupling (made to order): band of the SMALLER
   * pipe OD and the largest OD step available in that band (brochure p.18). */
  const steppedTeekay = { maker: 'Teekay', name: 'Axiflex stepped coupling (made to order)', restraint: 'none', source: 'teekay',
    bands: [[48.3, 82.5, 5], [83.0, 99.0, 12], [100.0, 150.0, 15], [151.0, 200.0, 20], [201.0, 286.0, 25], [287.0, 349.0, 25],
      [350.0, 453.0, 25], [454.0, 950.0, 25], [951.0, 1150.0, 25], [1151.0, 1650.0, 25]],
    materials: ['steel', 'stainless', 'di', 'dis', 'ci', 'ac', 'grp', 'concrete'],
    note: 'Band = OD of the smaller pipe; increment = largest OD difference one casing can take (brochure p.18). Axiflex is listed for carbon steel, stainless, cast iron, concrete, asbestos cement, GRP and composite pipes. Not end-load resistant.' };

  // EN 545:2010 Table 9 cement-mortar lining, nominal mm: [DN from, DN to, thickness]
  const liningEN545 = [[40, 300, 4], [350, 600, 5], [700, 1200, 6]];


  /* ------------------------------------------------------------------
   * UK-COMMON FLAGS
   * Judgement is UK water / wastewater site practice, not a formal
   * approved list. { ok: true/false, reason } is attached to every
   * material and every series (standard + class). ASME B36.10 / B36.19
   * are the non-UK tables; everything else listed here is commonly met
   * on UK networks, including legacy CI/AC still found on repairs.
   * ------------------------------------------------------------------ */
  const ukMat = {
    steel: [true, 'Carbon steel tube and pipe are common on UK sites; ASME schedule tables are listed separately and hidden by the UK filter.'],
    stainless: [true, 'Stainless is common in treatment works and process plant; ISO 1127 is the usual UK/EN sizing, ASME 10S/40S is hidden by the UK filter.'],
    di: [true, 'EN 545 ductile iron is the usual UK clean-water main.'],
    dis: [true, 'EN 598 ductile iron is the usual UK pressure and gravity sewer iron pipe.'],
    ci: [true, 'Legacy imperial cast iron (BS 78 / BS 1211) is still widely met on UK repairs.'],
    ac: [true, 'Legacy asbestos cement (BS 486) is still widely met on UK repairs — measure the OD; do not cut dry.'],
    pe: [true, 'PE80 / PE100 to EN 12201 is the usual UK plastic water and pressure pipe.'],
    pvc: [true, 'PVC-U to EN 1452, and BS 3505 / 3506 imperial sizes, are common on UK pressure mains, services and industrial pipework. ASTM Sch 40 / 80 PVC is a US standard.'],
    pvcw: [true, 'PVC-U soil pipe to EN 1329 / EN 1453 (110 mm) is the UK standard soil stack.'],
    abs: [true, 'Durapipe SuperFLO ABS (BS 5391 inch and ISO 15493 metric) is a UK-made chilled / cold water system.'],
    absw: [true, 'ABS solvent-weld waste (32 / 40 / 50 mm) is a standard UK waste system.'],
    pvcs: [true, 'EN 1401 PVC-U is the usual UK gravity sewer plastic pipe.'],
    grp: [true, 'GRP (BS 5480 / later EN 1796 and EN 14364) is used on UK large-diameter water and sewer mains.'],
    clay: [true, 'Vitrified clay to EN 295 is still common in UK gravity drainage.'],
    concrete: [true, 'EN 1916 concrete pipe is common in UK sewers and culverts; ODs vary by maker so no size table is listed.'],
  };
  for (const m of materials) {
    const f = ukMat[m.id];
    if (!f) throw new Error('missing ukCommon for material ' + m.id);
    m.ukCommon = { ok: f[0], reason: f[1] };
  }
  function ukSeriesFlag(s) {
    if (s.id.startsWith('B3610_') || /^ASME B36\.10/.test(s.standard))
      return [false, 'ASME B36.10 schedule pipe is a US standard. UK water and process sites usually specify EN 10220 / EN 10216 / EN 10217, or EN 10255 for tube.'];
    if (s.id.startsWith('B3619_') || s.standard === 'ASME B36.19')
      return [false, 'ASME B36.19 (10S / 40S) is a US stainless schedule. UK sites usually use EN ISO 1127.'];
    if (s.id.startsWith('EN545_'))
      return [true, 'EN 545 ductile iron is the usual UK clean-water main; all C-classes are available (preferred class varies by DN).'];
    if (s.id === 'K9')
      return [true, 'K9 is the legacy ISO 2531 / EN 545:2006 thickness class; most UK DI laid before about 2010 is K9.'];
    if (s.id.startsWith('EN598_'))
      return [true, 'EN 598 ductile iron is the usual UK sewer iron pipe (pressure and gravity).'];
    if (s.id.startsWith('EN10255_'))
      return [true, 'EN 10255 (old BS 1387 medium/heavy) is the usual UK screwed and general-purpose steel tube.'];
    if (s.id === 'EN10220')
      return [true, 'EN 10220 series 1 ODs (EN 10216 seamless / EN 10217 welded) are the usual UK metric steel pipe sizes.'];
    if (s.id.startsWith('ISO1127_'))
      return [true, 'EN ISO 1127 is the usual UK/European stainless pipe sizing.'];
    if (s.id.startsWith('PE100_'))
      return [true, 'EN 12201 PE100 (and PE80 of the same OD and SDR) is the usual UK PE water and pressure pipe.'];
    if (s.id.startsWith('EN1452_'))
      return [true, 'EN 1452 PVC-U is the usual UK metric pressure PVC.'];
    if (s.id.startsWith('BS3505_') || s.id.startsWith('BS3506_'))
      return [true, 'BS 3505 / 3506 imperial PVC-U (Durapipe Class C / D / E) is still the usual UK inch-size PVC-U pressure and industrial pipe.'];
    if (s.id === 'ASTM_PVC_Sch40')
      return [false, 'ASTM D1785 Schedule 40 PVC is a US standard (IPS sizes); UK systems normally use BS 3505 inch or EN 1452 metric.'];
    if (s.id === 'ASTM_PVC_Sch80')
      return [true, 'ASTM Schedule 80 PVC-U is sold in Europe by Georg Fischer for industrial systems; judged UK-common for industrial and chemical work, though less common than BS inch / metric (not a formal list).'];
    if (s.id.startsWith('ABS5391_') || s.id.startsWith('ABS15493_'))
      return [true, 'Durapipe SuperFLO ABS (BS 5391 inch / ISO 15493 metric) is made in the UK for chilled and cold water.'];
    if (s.id === 'EN1329_SOIL')
      return [true, 'EN 1329 / EN 1453 PVC-U soil pipe — 110 mm is the UK standard soil stack.'];
    if (s.id === 'EN1455_WASTE')
      return [true, 'EN 1455 ABS 32 / 40 / 50 mm solvent-weld waste is a standard UK waste system.'];
    if (s.id.startsWith('EN1401_'))
      return [true, 'EN 1401 PVC-U is the usual UK gravity sewer plastic pipe.'];
    if (s.id.startsWith('IMP_CI_'))
      return [true, 'Imperial cast iron (BS 78 / BS 1211) is legacy, but still common on UK repairs.'];
    if (s.id.startsWith('IMP_AC_') || s.id.startsWith('AC486_'))
      return [true, 'Asbestos cement (imperial and later metric BS 486) is legacy, but still common on UK repairs — measure the OD.'];
    if (s.id === 'GRP5480')
      return [true, 'BS 5480 GRP sizes are typical of UK large-diameter water and sewer mains (some GRP is made to DI ODs instead).'];
    if (s.id === 'CLAY_SS')
      return [true, 'EN 295 vitrified clay (e.g. Hepworth SuperSleve) is still common in UK gravity drainage.'];
    return null;
  }
  for (const s of series) {
    const f = ukSeriesFlag(s);
    if (!f) throw new Error('missing ukCommon for series ' + s.id);
    s.ukCommon = { ok: f[0], reason: f[1] };
  }

  /* ------------------------------------------------------------------
   * MATERIAL FAMILIES — the All / Plastics / Metals filter.
   * Each material has family ('plastic' | 'metal' | 'other') and sub.
   * 'other' (asbestos cement, vitrified clay, concrete) shows only under All.
   * GRP is glass-reinforced thermoset plastic, so it counts as a plastic.
   * Galvanised is a finish, not a material: it selects series tagged
   * finishes: ['galvanised'] (EN 10255 tube).
   * ------------------------------------------------------------------ */
  const families = [
    { id: 'all', label: 'All', subs: [] },
    { id: 'plastic', label: 'Plastics', subs: [
      { id: 'pvc', label: 'PVC' }, { id: 'abs', label: 'ABS' }, { id: 'pe', label: 'PE' }, { id: 'grp', label: 'GRP' }] },
    { id: 'metal', label: 'Metals', subs: [
      { id: 'steel', label: 'Steel' }, { id: 'galv', label: 'Galvanised' }, { id: 'stainless', label: 'Stainless' }, { id: 'iron', label: 'Iron' }] },
  ];

  /* ------------------------------------------------------------------
   * PLASTICS TAB — one group per system. seriesIds point at series above.
   * ------------------------------------------------------------------ */
  const CEMENT = 'PVC-U and ABS use DIFFERENT solvent cements — they are not interchangeable. Durapipe: its ABS cement (with Eco-cleaner) must be used on ABS, its PVC-U one-step cement (or HCR-36 for strong chemicals) on PVC-U, and brushes must not be shared between cements.';
  const plastics = {
    cementWarning: CEMENT,
    dnVsOd: 'Metric plastic is sold by outside diameter: a 25 mm pipe is 25.0 mm OD. Steel DN25 is 33.7 mm OD.',
    dnVsOdSources: ['iso161', 'iso6708', 'iso1452def', 'durapipePvc'],
    mixNote: 'Metric and imperial plastic ODs only match at 2½" / 75 mm and 5" / 140 mm; other sizes need an adaptor fitting.',
    mixNoteSources: ['durapipeAbs', 'durapipePvc', 'gfPvc2012'],
    jointMethods: [

      { id: 'solvent', label: 'Solvent-weld socket' },
      { id: 'pushfit', label: 'Ring-seal / push-fit' },
      { id: 'butt', label: 'Butt fusion' },
      { id: 'electro', label: 'Electrofusion' },
      { id: 'socketfus', label: 'Socket fusion' },
      { id: 'mech', label: 'Compression / mechanical coupling' },
      { id: 'flange', label: 'Flanged (stub + backing ring)' },
      { id: 'thread', label: 'Threaded' },
    ],
    jointMaterials: [
      { id: 'pvc-u', name: 'PVC-U',
        methods: {
          solvent: ['yes', 'Standard joint for pressure and soil (solvent-weld sizes). Use PVC-U cement only.'],
          pushfit: ['yes', 'Ring-seal (push-fit) sockets are standard on PVC-U soil (82 / 110 / 160 mm, Wavin) and typical on EN 1401 sewer.'],
          butt: ['no', 'Not a solvent or fusion-weld material in the usual UK pressure systems — use solvent weld, mechanical or flanged joints.'],
          electro: ['no', 'Not used on PVC-U.'],
          socketfus: ['no', 'Not used on PVC-U.'],
          mech: ['yes', 'Wide-range couplings and flange adaptors (see Couplings) where the OD is in range. Support liners may be required on thinner walls — check the maker.'],
          flange: ['yes', 'Stub flange (or serrated stub) with a backing ring and gasket. Do not mix metric and imperial flanges or backing rings (Durapipe).'],
          thread: ['caution', 'Only heavy wall: BS 3506 Class 7 (BSP, 12 bar after threading, Durapipe) or ASTM Schedule 80. Metric PVC-U is not produced with an OD suitable for threading. Do not thread Class C/D/E or Sch 40 — the wall is too thin.'],
        }, sources: ['durapipePvc', 'wavinWaste', 'harvelSch'] },
      { id: 'pvc-c', name: 'PVC-C (chlorinated PVC)',
        methods: {
          solvent: ['yes', 'Use a PVC-C solvent cement (e.g. Tangit PVC-C), not PVC-U or ABS cement. Tangit PVC-C is gap-filling up to +0.6 mm (EN 14814).'],
          pushfit: ['no', 'Not listed in this app’s sources as a push-fit pressure system.'],
          butt: ['no', 'Not listed in this app’s sources.'],
          electro: ['no', 'Not listed in this app’s sources.'],
          socketfus: ['no', 'Not listed in this app’s sources.'],
          mech: ['yes', 'Mechanical couplings can be used where the maker lists PVC and the OD is in range — check the product.'],
          flange: ['yes', 'Flanged joints are used on industrial PVC-C systems; use the maker’s stub and backing ring.'],
          thread: ['caution', 'Only where the maker states the wall is suitable for threading (typically Schedule 80 / heavy wall). Check the product.'],
        }, sources: ['tangitPvcC', 'durapipePvc'] },
      { id: 'abs', name: 'ABS (pressure)',
        methods: {
          solvent: ['yes', 'Standard joint. Use ABS cement and cleaner only — not PVC-U cement. Durapipe SuperFLO: one-step cement (no abrasion unless joining onto old ABS).'],
          pushfit: ['no', 'Not the usual joint for pressure ABS.'],
          butt: ['no', 'Not used on ABS pressure systems in this app’s sources.'],
          electro: ['no', 'Not used on ABS.'],
          socketfus: ['no', 'Not used on ABS.'],
          mech: ['yes', 'Wide-range couplings and flange adaptors where the OD is in range (see Couplings).'],
          flange: ['yes', 'Stub flange + backing ring. Do not mix metric and imperial flanges or backing rings (Durapipe).'],
          thread: ['caution', 'Class T only, and only up to 2" (Durapipe); 12 bar after threading. Metric ABS is not suitable for threading.'],
        }, sources: ['durapipeAbs'] },
      { id: 'pe', name: 'PE (PE80 / PE100)',
        methods: {
          solvent: ['no', 'PE cannot be solvent welded — it does not dissolve in the cements used for PVC and ABS.'],
          pushfit: ['no', 'Not a ring-seal soil/waste system.'],
          butt: ['yes', 'Standard joint for larger PE (butt fusion to EN 12201 practice). Use the pipe maker’s procedure.'],
          electro: ['yes', 'Standard joint, especially for services and fittings (electrofusion couplers).'],
          socketfus: ['caution', 'Used on some smaller PE systems; follow the fitting maker. Not as common in UK water as electrofusion / butt fusion.'],
          mech: ['yes', 'PE-specific couplings (AVK 621 / 623, VJ AquaFast) and some wide-range couplings with a support liner or bush — see Couplings.'],
          flange: ['yes', 'PE stub flange (or stub + backing ring) made for the pipe SDR. Do not mix with PVC imperial/metric rings by habit — use the PE maker’s set.'],
          thread: ['no', 'PE pipe is not threaded.'],
        }, sources: ['en12201', 'durapipeAbs'] },
      { id: 'pp', name: 'PP (polypropylene)',
        methods: {
          solvent: ['no', 'PP cannot be solvent welded with PVC or ABS cements.'],
          pushfit: ['yes', 'Wavin PP push-fit waste is a standard UK waste system, but its ODs differ from ABS solvent-weld waste (34.4–34.8, 40.8–41.2, 53.9–54.3 mm) — they do not push together.'],
          butt: ['yes', 'Used on industrial PP pressure pipe.'],
          electro: ['yes', 'Used on industrial PP pressure pipe.'],
          socketfus: ['yes', 'Common on smaller industrial PP.'],
          mech: ['yes', 'Mechanical couplings where the maker lists PP and the OD is in range.'],
          flange: ['yes', 'Stub + backing ring on industrial PP systems.'],
          thread: ['no', 'Not a standard joint for PP pipe.'],
        }, sources: ['wavinWaste'] },
      { id: 'waste', name: 'Soil / waste push-fit and solvent systems',
        methods: {
          solvent: ['yes', 'PVC-U soil: solvent weld 110 / 160 mm with PVC-U cement (Wavin). ABS waste 32 / 40 / 50 mm: ABS cement (FloPlast SC125 / SC250). Do not mix the two cements.'],
          pushfit: ['yes', 'PVC-U soil ring-seal 82 / 110 / 160 mm (Wavin). PP push-fit waste is a different OD — do not mix with ABS solvent-weld waste.'],
          butt: ['no', 'Not used on soil / waste systems.'],
          electro: ['no', 'Not used on soil / waste systems.'],
          socketfus: ['no', 'Not used on soil / waste systems.'],
          mech: ['caution', 'Repair couplings are used on site; measure the real OD (ABS waste is 36 / 43 / 56 mm, not 32 / 40 / 50).'],
          flange: ['no', 'Not a usual soil / waste joint.'],
          thread: ['no', 'Not used on soil / waste pipe.'],
        }, sources: ['wavinWaste', 'floplastAbs'] },
    ],
    cements: [
      { id: 'durapipe-pvc', brand: 'Durapipe', name: 'PVC-U one-step solvent cement (FIP & Astore PVCu Clear)',
        for: ['pvc-u'], gapFilling: 'Yes — Durapipe describes good gap filling. The cement is made with PVC-U resin.',
        cleaner: 'Durapipe cleaner / Eco-cleaner (and HCR-36 Cleaner with HCR-36 cement).',
        wras: 'WRAS approved: “Durapipe FIP & Astore PVCu Clear Solvent Cement”, approval 2212568. WRAS condition: cure/dry 24 hours at 5 °C; water up to 23 °C. Check the current listing.',
        cure: 'Durapipe: wherever possible, at least 24 hours for joints up to 8"/225 mm, and 48 hours for 10"–12" / 250–315 mm (ambient 10–40 °C). A shorter “hour per bar” guide is given for early pressurisation; never less than 1 hour. Do not joint below 5 °C with HCR-36; follow the one-step instructions for the standard cement.',
        sources: ['durapipePvc', 'wrasCements'] },
      { id: 'durapipe-hcr', brand: 'Durapipe', name: 'HCR-36 chemically resistant PVC-U cement + HCR-36 Cleaner',
        for: ['pvc-u'], gapFilling: 'Yes — a second (or third) coat can be applied after 30 seconds if a gap must be filled. Maximum gap 0.3 mm.',
        cleaner: 'HCR-36 Chemically Resistant Cleaner (code 03 467 395).',
        wras: 'Not claimed in this app — check the WRAS listing for the exact product.',
        cure: 'Durapipe advises 48 hours drying time when using HCR-36. Not suitable for jointing below 5 °C. Recommended for strong chemicals (e.g. sulphuric acid > 70 %, nitric acid > 20 %, hydrofluoric acid, sodium hypochlorite > 7.5 % active chlorine, caustic soda > 35 %).',
        sources: ['durapipePvc'] },
      { id: 'tangit-pvc-u', brand: 'Tangit (Henkel / GF)', name: 'Tangit PVC-U (and Tangit PVC-U Plus)',
        for: ['pvc-u'], gapFilling: 'Yes — gap filling and thixotropic (Tangit PVC-U TDS). Open time about 4 minutes at 20 °C.',
        cleaner: 'Tangit Cleaner PVC-U/C/ABS (as specified on the TDS).',
        wras: 'Tangit PVC-U Plus, approval 2202517: cure 24 hours at 7 °C, water up to 23 °C. A separate product, Tangit PVC-U Special Adhesive (approval 2209535, held by George Fischer Sales Ltd), has a WRAS condition of 20 days at 23 °C. Use the product named on the approval and check the current listing.',
        cure: 'Follow the TDS and the WRAS conditions above. Approved for PVC-U pressure systems to EN 1452 and EN ISO 15493, and non-pressure EN 1329. Complies with EN 14814 and EN 14680.',
        sources: ['tangitPvcU', 'wrasCements'] },
      { id: 'tangit-pvc-c', brand: 'Tangit (Henkel)', name: 'Tangit PVC-C Special Adhesive',
        for: ['pvc-c'], gapFilling: 'Yes — gap filling and thixotropic, up to +0.6 mm in accordance with EN 14814.',
        cleaner: 'Tangit Cleaner PVC-U/C/ABS.',
        wras: 'Not listed in the WRAS section 5560 extract used for this app — check the current WRAS listing.',
        cure: 'For PVC-C pressure systems (EN ISO 15493 / EN 1566). Open time about 1 minute. Follow the TDS. Do not use this cement on PE, PP, PVC-U or ABS as a substitute for the correct cement.',
        sources: ['tangitPvcC'] },
      { id: 'durapipe-abs', brand: 'Durapipe', name: 'SuperFLO ABS one-step solvent cement + Eco-cleaner',
        for: ['abs'], gapFilling: 'Use as a one-step cement; do not try to increase the clearance between pipe and fitting (Durapipe).',
        cleaner: 'Durapipe Eco-cleaner. Abrasion is not required unless joining onto old ABS pipe.',
        wras: 'Durapipe: SuperFLO ABS one-step solvent cement is UK WRAS approved (check the current listing for the exact product).',
        cure: 'Wherever possible, at least 24 hours for joints up to 8"/225 mm, and 48 hours for 250–315 mm (ambient 10–40 °C). A shorter “hour per bar” guide is given for early pressurisation; never less than 1 hour. Do not make solvent joints below 0 °C.',
        sources: ['durapipeAbs'] },
      { id: 'tangit-abs', brand: 'Tangit (Henkel / GF)', name: 'Tangit ABS',
        for: ['abs'], gapFilling: 'Follow the Tangit ABS TDS (not reproduced in full here).',
        cleaner: 'Tangit Cleaner PVC-U/C/ABS, as specified by the maker.',
        wras: 'WRAS approval 2212513 (held by George Fischer Sales Ltd). WRAS condition: cure 20 days at 23 °C; water up to 23 °C. Check the current listing.',
        cure: 'The WRAS approval is only for the stated cure (20 days at 23 °C). Follow the TDS for handling time; do not assume a shorter WRAS cure.',
        sources: ['wrasCements'] },
      { id: 'griffon-uni100', brand: 'Griffon (Bison)', name: 'Griffon UNI-100 XT',
        for: ['pvc-u'], gapFilling: 'Follow the maker’s instructions (sheet 6300427).',
        cleaner: 'Use the cleaner named by Griffon for this cement.',
        wras: 'WRAS approval 2311523. WRAS condition: cure 24 hours at 7 °C; water up to 35 °C. Intended to join PVC pipe and fittings. Check the current listing.',
        cure: 'WRAS: 24 hours at 7 °C. Follow the maker’s instructions for handling time.',
        sources: ['wrasCements'] },
      { id: 'floplast-abs', brand: 'FloPlast', name: 'FloPlast SC125 / SC250 ABS solvent cement',
        for: ['abs', 'waste'], gapFilling: 'For ABS solvent-weld waste (32 / 40 / 50 mm). Follow the tech sheet.',
        cleaner: 'As specified on the FloPlast sheet.',
        wras: 'Not for drinking water (waste system).',
        cure: 'FloPlast: 5 minutes to handle, 12 hours before testing.',
        sources: ['floplastAbs'] },
    ],
    jointRules: [
      'PVC-U and ABS cements are not interchangeable. Do not share brushes between them (Durapipe).',
      'PE and PP cannot be solvent welded.',
      'ABS-to-PVC-U: do not solvent-weld one material into a fitting of the other. Use a purpose-made transition union (Georg Fischer adaptor union ABS/PVC-U, inch, ½"–2" PN15 — ABS cement on the ABS socket, PVC-U cement on the PVC-U socket) or a mechanical coupling.',
      'Threaded joints are only for heavy wall (BS 3506 Class 7, ABS Class T up to 2", or ASTM Schedule 80). Metric PVC-U and metric ABS are not suitable for threading (Durapipe). Pressure is reduced after threading (Class 7 / Class T: 12 bar).',
    ],
    groups: [

      { id: 'pvc-metric', make: 'pvc', system: 'metric', title: 'PVC-U pressure — metric (EN 1452)', seriesIds: ['EN1452_PN10', 'EN1452_PN16'],
        uses: 'Potable water mains and services, industrial and process water, chemical (with HCR-36 cement for strong chemicals).',
        joining: 'Solvent weld (Durapipe PVC-U one-step cement) or ring-seal / mechanical couplings.', cement: 'PVC-U cement — not ABS',
        temp: '0 to 60 °C (Durapipe); reduce the working pressure above 20 °C.', wras: 'Durapipe PVC-U is WRAS approved and DWI listed; check the listing for the exact product.',
        sources: ['en1452', 'durapipePvc'] },
      { id: 'pvc-imperial', make: 'pvc', system: 'imperial', title: 'PVC-U pressure — imperial / inch (BS 3505, BS 3506)',
        seriesIds: ['BS3506_B', 'BS3505_C', 'BS3505_D', 'BS3505_E', 'BS3506_7'],
        uses: 'Cold water (BS 3505) and industrial fluids (BS 3506). Class C 9 bar, D 12 bar, E 15 bar; Class 7 is the thick wall for threading.',
        joining: 'Solvent weld (Durapipe PVC-U one-step cement); Class 7 can be threaded (BSP).', cement: 'PVC-U cement — not ABS',
        temp: '0 to 60 °C (Durapipe).', wras: 'Durapipe PVC-U is WRAS approved; check the listing.', sources: ['durapipePvc', 'bs3505np', 'bs3505zen'] },
      { id: 'pvc-astm', make: 'pvc', system: 'imperial', title: 'PVC — ASTM Schedule 40 / 80 (US inch IPS)', seriesIds: ['ASTM_PVC_Sch40', 'ASTM_PVC_Sch80'],
        uses: 'Industrial, chemical dosing, pools — imported / Georg Fischer systems. ODs equal ASME steel NPS ODs.',
        joining: 'Solvent weld (PVC cement), threaded Sch 80, or flanged.', cement: 'PVC cement — not ABS',
        temp: 'Up to 140 °F (60 °C) for D1785 PVC (Harvel).', wras: 'Not assumed — check the product’s WRAS listing.', sources: ['harvelSch', 'gfPvc2012'] },
      { id: 'pvcs-metric', make: 'pvc', system: 'metric', title: 'PVC-U sewer / underground drain — metric (EN 1401)', seriesIds: ['EN1401_SN4', 'EN1401_SN8'],
        uses: 'Underground gravity sewers and drains.', joining: 'Not listed in this app’s sources (typically ring-seal sockets).', cement: '—',
        temp: 'Not listed in this app’s sources.', wras: 'Not for drinking water.', sources: ['en1401'] },
      { id: 'pvcw-metric', make: 'pvc', system: 'metric', title: 'PVC-U soil — 82 / 110 / 160 mm (EN 1329 / 1453)', seriesIds: ['EN1329_SOIL'],
        uses: 'Soil and vent stacks and waste inside buildings.', joining: 'Ring-seal (push-fit) 82 / 110 / 160; solvent weld 110 / 160 (Wavin).', cement: 'PVC-U cement — not ABS',
        temp: '60 °C constant, intermittent discharges to 90 °C (Wavin).', wras: 'Not for drinking water.', sources: ['wavinWaste'] },
      { id: 'abs-imperial', make: 'abs', system: 'imperial', title: 'ABS pressure — imperial / inch (BS 5391)', seriesIds: ['ABS5391_C', 'ABS5391_D', 'ABS5391_E', 'ABS5391_T'],
        uses: 'Chilled and cold water, low-temperature brine, potable, process water. Class C 9 bar, D 12 bar, E 15 bar (Class T 12 bar after threading).',
        joining: 'Solvent weld (Durapipe ABS one-step cement + Eco-cleaner); Class T can be threaded up to 2".', cement: 'ABS cement — not PVC',
        temp: '−40 to +60 °C (Durapipe); not for domestic hot water.', wras: 'SuperFLO ABS inch pipe and fittings are WRAS approved for cold water services.', sources: ['durapipeAbs'] },
      { id: 'abs-metric', make: 'abs', system: 'metric', title: 'ABS pressure — metric (ISO 15493)', seriesIds: ['ABS15493_PN10', 'ABS15493_PN8'],
        uses: 'Chilled and cold water, low-temperature brine, potable, process water. PN10 16–250 mm, PN8 315 mm.',
        joining: 'Solvent weld (Durapipe ABS one-step cement + Eco-cleaner). Not suitable for threading.', cement: 'ABS cement — not PVC',
        temp: '−40 to +60 °C (Durapipe).', wras: 'SuperFLO ABS metric pipe and fittings are WRAS approved for cold water services.', sources: ['durapipeAbs', 'eriksAbs'] },
      { id: 'absw-metric', make: 'abs', system: 'metric', title: 'ABS waste — 32 / 40 / 50 mm (EN 1455 / BS 5255)', seriesIds: ['EN1455_WASTE'],
        uses: 'Sink, basin, bath and shower waste inside buildings. Size names are the bore: OD is 36 / 43 / 56 mm.',
        joining: 'Solvent weld, ABS cement (FloPlast SC125 / SC250); 5 min to handle, 12 h before testing.', cement: 'ABS cement — not PVC',
        temp: 'Wavin 60 °C constant / 90 °C intermittent; FloPlast 76 °C continuous / 100 °C intermittent (< 2 min).', wras: 'Not for drinking water.',
        sources: ['wavinWaste', 'floplastAbs', 'floplastKM'] },
    ],
  };

  /* Galvanised steel (EN 10255 tube + EN 10240 zinc coating) — shown with any EN 10255 row. */
  const galvanised = {
    name: 'Galvanised steel tube (EN 10255, hot-dip to EN 10240)',
    coatings: ['Hot-dip zinc to EN 10240 class A1: at least 400 g/m² (≈ 55 µm) inside and out — the standard for EN 10255 tube'],
    linings: ['Zinc inside the bore (same dip); threads are cut afterwards, so cut threads are bare — seal and paint them'],
    suit: {
      potable: ['caution', 'EN 10255 / EN 10240 A.1 galvanised tube is described by makers as suitable for drinking water, but approval is per product: check the WRAS listing. Corrosion failures after 10–15 years are reported with aggressive water.'],
      raw: ['caution', 'Depends on the water; zinc is consumed in soft or aggressive water.'],
      sewage: ['bad', 'Not used for sewage.'],
      abrasive: ['caution', 'Thin zinc layer wears off quickly.'],
      chemical: ['caution', 'Zinc is attacked by acids and strong alkalis.'],
      buried: ['caution', 'Needs wrapping or sleeving.'],
      aboveGround: ['good', 'Standard for above-ground services.'],
      contaminated: ['good', 'Impermeable metal wall; protect the coating.'],
    },
    notes: ['NOT above 60 °C and not in contact with copper-alloy tube, fittings or washers (galvanic corrosion) — BAFSA.',
      'Jointed by threading only: do not weld or hot-bend galvanised tube (it destroys the zinc and gives off fumes).',
      'The EN 10255 sizes (and walls) are the same for black and galvanised tube.'],
    sources: ['galvprice', 'zvm', 'bafsa', 'kalkpl', 'wrasDir', 'en10255'],
  };

  /* ------------------------------------------------------------------
   * IDENTIFY / BSP / HOSE (v10)
   * ------------------------------------------------------------------ */

  /* Nominal vs actual size — facts already used elsewhere in this app. */
  const nominalNote = {
    lines: [
      'DN is a label, not a measurement: the number after DN is not a measurable value (ISO 6708). DN50 steel pipe is not 50 mm across — it is 60.3 mm OD.',
      'Steel tube and valves: the nominal size (DN, or inches such as 2") is roughly the bore of older, thick-walled tube. The OD is fixed for each size, and the bore changes with the wall. Example: DN50 / 2" EN 10255 is 60.3 mm OD, with a 53.1 mm bore (medium) or 51.3 mm (heavy).',
      'BSP threads are named by the same nominal size as the pipe they fit: a 2" BSP thread is about 59.6 mm across the thread, not 2 inches.',
      'Metric plastic is named by outside diameter: a 63 mm (d63) plastic pipe is 63 mm OD (ISO 161-1).',
      'Imperial plastic is named by bore, like steel: 2" imperial PVC-U is 60.3 mm OD, the same OD as 2" steel.',
      'So a valve marked 2" takes 2" steel, galvanised or imperial plastic (60.3 mm OD), but not 50 mm plastic (50 mm OD). Always measure the OD.',
    ],
    sources: ['iso6708', 'iso161', 'en10255', 'bspRoymech', 'durapipePvc'],
  };

  /* BSP pipe threads. major = basic major diameter (mm). iso228 = G parallel;
   * en10226 = R taper / Rp parallel (pressure-tight). Basic diameters are the
   * same in both tables on the source page. dn = the pipe DN the app already
   * pairs with that inch size (null where the app has no such pairing). */
  const bsp = {
    note: 'Measure across the crests of a male thread with a calliper. On a taper (R) thread the diameter changes along the thread, so measure near the middle; worn or damaged threads read small.',
    notNpt: 'BSP is not NPT: American NPT threads have a 60° form and different sizes, and are not interchangeable with BSP.',
    rows: [
      // size, tpi, major, dn, iso228, en10226
      ['1/16"', 28, 7.723, null, true, true],
      ['1/8"', 28, 9.728, null, true, true],
      ['1/4"', 19, 13.157, null, true, true],
      ['3/8"', 19, 16.662, 10, true, true],
      ['1/2"', 14, 20.955, 15, true, true],
      ['5/8"', 14, 22.911, null, true, false],
      ['3/4"', 14, 26.411, 20, true, true],
      ['7/8"', 14, 30.201, null, true, false],
      ['1"', 11, 33.249, 25, true, true],
      ['1 1/8"', 11, 37.897, null, true, false],
      ['1 1/4"', 11, 41.910, 32, true, true],
      ['1 1/2"', 11, 47.803, 40, true, true],
      ['1 3/4"', 11, 53.746, null, true, false],
      ['2"', 11, 59.614, 50, true, true],
      ['2 1/4"', 11, 65.710, null, true, false],
      ['2 1/2"', 11, 75.184, 65, true, true],
      ['2 3/4"', 11, 81.534, null, true, false],
      ['3"', 11, 87.884, 80, true, true],
      ['3 1/2"', 11, 100.83, null, true, false],
      ['4"', 11, 113.030, 100, true, true],
      ['4 1/2"', 11, 125.730, null, true, false],
      ['5"', 11, 138.430, 125, true, true],
      ['5 1/2"', 11, 151.130, null, true, false],
      ['6"', 11, 163.830, 150, true, true],
    ].map(([size, tpi, major, dn, iso228, en10226]) => ({ size, tpi, major, dn, iso228, en10226 })),
    flags: { '3 1/2"': 'Shown as printed on the source page: 100,83 mm. Other references usually give 100.330 mm, so this may be a misprint.' },
    sources: ['bspRoymech'],
  };

  /* Hose — typical maker figures, not standards: sizes vary by maker.
   * row: [ref, inch (as printed, or null), bore mm, OD mm, working bar, burst bar, min bend radius mm] */
  const hose = {
    label: 'Typical, varies by maker',
    categories: [
      { id: 'braided', name: 'Nylon / polyester braided PVC hose',
        note: 'Clear reinforced PVC hose. Both makers below use a polyester fibre braid; nylon-braided hose is sold too, with maker-specific sizes.',
        products: [
          { id: 'HN', maker: 'Griflex', name: 'HN clear braided PVC hose (polyester fibres)', source: 'hoseGriflexHN',
            rows: [
              ['HN10', '3/16"', 5.0, 10.0, 25, null, 33],
              ['HN30', '1/4"', 6.3, 11.4, 22, null, 41],
              ['HN40', '5/16"', 8.0, 13.2, 21, null, 52],
              ['HN45', '3/8"', 10.0, 16.0, 20, null, 65],
              ['HN50', '1/2"', 12.5, 18.2, 16, null, 81],
              ['HN70', '5/8"', 16.0, 23.0, 15, null, 104],
              ['HN80', '3/4"', 19.0, 25.6, 15, null, 124],
              ['HN85', '7/8"', 22.0, 29.0, 14, null, 143],
              ['HN90', '1"', 25.0, 32.6, 13, null, 163],
              ['HN100', '1 1/4"', 32.0, 41.6, 8, null, 208],
              ['HN110', '1 1/2"', 38.0, 48.0, 8, null, 247],
              ['HN160', '2"', 50.0, 61.6, 7, null, 325],
            ] },
          { id: 'PVK', maker: 'Copely', name: 'PVK Glass clear PVC hose (polyester fibre braid)', source: 'hoseCopelyPVK',
            rows: [
              ['PVK06', null, 6.3, 10.5, 10, 30, 30],
              ['PVK08', null, 8, 12, 10, 30, 40],
              ['PVK10', null, 10, 14, 10, 30, 50],
              ['PVK12', null, 12.5, 17.5, 10, 30, 60],
              ['PVK16', null, 16, 20, 10, 30, 80],
              ['PVK19', null, 19, 24, 10, 30, 95],
              ['PVK25', null, 25, 31, 10, 30, 125],
              ['PVK32', null, 32, 40, 8, 24, 175],
              ['PVK38', null, 38, 46, 8, 24, 250],
              ['PVK50', null, 50, 60, 6, 18, 400],
            ] },
        ] },
      { id: 'suction', name: 'Suction & delivery hose (PVC helix and rubber)',
        note: 'Helix-reinforced hose for suction and delivery on pumps and tankers.',
        products: [
          { id: 'CU', maker: 'Griflex', name: 'CU medium suction & delivery hose (PVC helix)', source: 'hoseGriflexCU',
            rows: [
              ['CU10', '1"', 25.4, 33.8, 9.3, null, 113],
              ['CUM28', null, 28.0, 36.6, 8.4, null, 120],
              ['CUM30', null, 30.0, 38.6, 8.2, null, 130],
              ['CU12', '1 1/4"', 32.0, 40.8, 8, null, 144],
              ['CUM35', null, 35.0, 43.8, 8, null, 160],
              ['CU15', '1 1/2"', 38.0, 47.0, 8, null, 171],
              ['CUM40', null, 40.0, 49.0, 7.3, null, 200],
              ['CUM45', null, 45.0, 54.2, 7.3, null, 215],
              ['CU20', '2"', 51.6, 61.0, 7.3, null, 230],
              ['CUM60', null, 60.0, 70.0, 6.7, null, 260],
              ['CU25', '2 1/2"', 63.5, 73.4, 6.7, null, 284],
              ['CU30', '3"', 76.0, 87.6, 6, null, 342],
              ['CUM80', null, 80.0, 92.0, 5, null, 360],
              ['CU35', '3 1/2"', 90.0, 102.4, 5, null, 401],
              ['CU40', '4"', 102.0, 115.6, 4.7, null, 459],
              ['CU50', '5"', 127.0, 141.4, 4, null, 572],
              ['CUM140', '5 1/2"', 140.0, 155.2, 3.3, null, 646],
              ['CU60', '6"', 152.0, 169.4, 3.3, null, 684],
              ['CU80', '8"', 204.0, 229.4, 2.7, null, 914],
              ['CU100', '10"', 254.0, 280.0, 2, null, 1143],
            ] },
          { id: '6306', maker: 'PAR Group', name: '6306 rubber water suction & delivery hose (EPDM, steel helix)', source: 'hosePar6306',
            rows: [
              [null, null, 25, 35, 10, 30, 125],
              [null, null, 30, 40, 10, 30, 150],
              [null, null, 32, 42, 10, 30, 160],
              [null, null, 35, 45, 10, 30, 175],
              [null, null, 38, 48, 10, 30, 190],
              [null, null, 40, 50, 10, 30, 200],
              [null, null, 45, 55, 10, 30, 225],
              [null, null, 51, 61, 10, 30, 250],
              [null, null, 60, 71, 10, 30, 300],
              [null, null, 63, 74, 10, 30, 315],
              [null, null, 76, 88, 10, 30, 380],
              [null, null, 80, 92, 10, 30, 400],
              [null, null, 90, 103, 10, 30, 450],
              [null, null, 102, 118, 10, 30, 500],
              [null, null, 114, 131, 10, 30, 570],
              [null, null, 127, 144, 10, 30, 625],
              [null, null, 152, 170, 10, 30, 750],
            ] },
        ] },
    ],
  };

  return { sources, services, materials, series, peDnEquiv, couplings, steppedTeekay, liningEN545, families, plastics, galvanised,
    nominalNote, bsp, hose };
})();

if (typeof module !== 'undefined') module.exports = { PIPE_DATA };
