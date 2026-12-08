/* rig-data.js — every number in Rigging & Lifting, each tagged with a source id (see RIG_DATA.sources).
 * Nothing here is interpolated or estimated. ⚠ marks a value that is uncertain, maker-specific, or derived.
 * Values marked calc:true are plain geometry/statics worked out by the app, not taken from a table.
 */
(function (root) {
  const L = 'https://copsule.leeaint.com/copsule/en-GB/latest/';
  const sources = {
    en1492_1: { t: 'EN 1492-1:2000+A1:2008 Textile slings — Flat woven webbing slings (Table 3 WLL and colour code, 7.2.2 label colours, Annex D use and inspection). Copy hosted by a sling maker', u: 'https://www.lifting-sling.com/wp-content/uploads/sites/152/2019/03/EN-1492-1.pdf' },
    leea_web_modes: { t: 'LEEA COPSULE (Code of Practice for the Safe Use of Lifting Equipment) ed. 10, 16.5.2 Webbing slings — rating for modes of use', u: L + 'id-f128c31d-b332-436d-b3f0-f571855cfdbb.html' },
    leea_web_temp: { t: 'LEEA COPSULE 16.5.5 Webbing slings — temperature and chemicals', u: L + 'id-10d8e037-e082-4c00-b376-f84d379f6e18.html' },
    leea_web_pre: { t: 'LEEA COPSULE 16.9.1 Webbing slings — pre-use inspection', u: L + 'id-18d5a9f1-026d-4b55-ea7a-b9e1208760f3.html' },
    leea_rs_modes: { t: 'LEEA COPSULE 17.5.2 Roundslings — rating for modes of use', u: L + 'id-ec70f5a1-4e20-4c49-9679-1f8e626d5cfc.html' },
    leea_rs_temp: { t: 'LEEA COPSULE 17.5.4 Roundslings — temperature and chemicals', u: L + 'id-c8856ed9-de99-4de6-a904-842a34caf9eb.html' },
    leea_rs_pre: { t: 'LEEA COPSULE 17.9.1 Roundslings — pre-use inspection', u: L + 'id-46b0e23b-84e3-4294-f5b9-14f253e318fb.html' },
    leea_chain_modes: { t: 'LEEA COPSULE 14.5.2 Chain slings — method of use (choke 0.8, basket, multi-leg)', u: L + 'id-a8972192-b165-4627-bea3-5bddf04957c4.html' },
    leea_chain_temp: { t: 'LEEA COPSULE 14.5.3 Chain slings — high/low temperature and acidic conditions', u: L + 'id-de18b1af-8e68-4175-cc28-02a4aebb18ef.html' },
    leea_chain_pre: { t: 'LEEA COPSULE 14.9.1 Chain slings — pre-use inspection', u: L + 'id-11552752-680a-43fa-a90f-a5ac2ecd9042.html' },
    leea_wr_modes: { t: 'LEEA COPSULE 15.5.2 Wire rope slings — method of use (choke 0.8, basket)', u: L + 'id-0ea79277-7e61-4f55-c11c-fed920403488.html' },
    leea_wr_temp: { t: 'LEEA COPSULE 15.5.3 Wire rope slings — temperature, acids, classified atmospheres', u: L + 'id-dfed7417-58f8-4a2a-8d0d-fb1e49ac4b36.html' },
    leea_wr_pre: { t: 'LEEA COPSULE 15.9.1 Wire rope slings — pre-use inspection', u: L + 'id-f47e4ab2-774d-473b-f764-9e75cc15d5e1.html' },
    leea_fr_mat: { t: 'LEEA COPSULE 18.5.1 Fibre rope slings — materials (chemicals, strength, deterioration)', u: L + 'id-59936462-7ff1-48b0-d189-f857fa16b983.html' },
    leea_fr_wll: { t: 'LEEA COPSULE 18.5.5 Fibre rope slings — WLL and assembly factors', u: L + 'id-d0c030fb-dd65-4a57-e9f8-97521b6e66e8.html' },
    leea_fr_modes: { t: 'LEEA COPSULE 18.5.6 Fibre rope slings — rating for modes of use', u: L + 'id-da9c732e-3042-4924-ae48-903ee8c21bd6.html' },
    leea_fr_temp: { t: 'LEEA COPSULE 18.5.7 Fibre rope slings — temperature', u: L + 'id-b3a175fd-c580-4f31-bf76-db3fc89b1f5a.html' },
    leea_choke: { t: 'LEEA COPSULE 1.A5.5.4 Choke hitch (0.8 for all sling types, 120° natural angle)', u: L + 'id-b00033d7-1613-4daf-d531-03d2776da124.html' },
    leea_multi: { t: 'LEEA COPSULE 1.A5.4.2 Sling configurations (two single slings rated as a two-leg sling, 1.4 at 0–45°)', u: L + 'id-3cb996a1-acca-4c6d-95a8-136d5c1ea596.html' },
    leea_sh_pin: { t: 'LEEA COPSULE 19.5.3 Shackles — choice of pin type', u: L + 'id-ae4f5dc3-b392-49aa-ca38-c1553946b34a.html' },
    leea_sh_use: { t: 'LEEA COPSULE 19.10 Safe use of shackles', u: L + 'id-3d7cf8a3-55a2-4fb1-cdc4-71c3247a3ab1.html' },
    leea_sh_pre: { t: 'LEEA COPSULE 19.9.1 Shackles — pre-use inspection', u: L + 'id-da398de7-2b36-4b05-8ee7-401878367377.html' },
    leea_eb_types: { t: 'LEEA COPSULE 20.5.4–20.5.6 Eyebolt with link, collar eyebolt, dynamo eyebolt', u: L + 'id-20fa2ad2-bdd4-4a27-a112-c73f6706a370.html' },
    leea_eb_attach: { t: 'LEEA COPSULE 20.10.3 Eyebolts — attaching the lifting accessory', u: L + 'id-6d1775de-e501-49fc-8e1f-acbddb574645.html' },
    leea_eb_pre: { t: 'LEEA COPSULE 20.9.1 Eyebolts — pre-use inspection', u: L + 'id-bd1448d8-9031-4ac1-857d-5fb1501b9a36.html' },
    leea_pc_sel: { t: 'LEEA COPSULE 22.5.1 Plate clamps — selection (minimum load note)', u: L + 'id-9a0b5ca9-71db-447e-ace2-0a8bbd49e135.html' },
    leea_pc_use: { t: 'LEEA COPSULE 22.10.1 Safe use of plate handling clamps', u: L + 'id-f04fb011-6227-4b89-eb8a-4221a5d10a03.html' },
    leea_bc_use: { t: 'LEEA COPSULE 9.11 Safe use of beam clamps', u: L + 'id-210eb7d3-87ba-44dd-d15b-55615f4fbd5f.html' },
    leea_beam_app: { t: 'LEEA COPSULE 21.5.1 Application of lifting beams', u: L + 'id-b84ea40e-b840-46b4-ab59-8e78e1acca23.html' },
    leea_beam_use: { t: 'LEEA COPSULE 21.10 Safe use of lifting beams, spreaders and frames', u: L + 'id-0de8b26e-959e-492e-f463-c6da18449d64.html' },
    leea_hoist: { t: 'LEEA COPSULE 3.11 Safe use of hand operated chain hoists', u: L + 'id-9dc93e14-353e-47f6-ce83-9dc3f327b9e0.html' },
    leea_lever: { t: 'LEEA COPSULE 4.11 Safe use of hand operated chain lever hoists', u: L + 'id-4c1fe1cb-99a8-4750-96ef-499de1381211.html' },
    leea_weight: { t: 'LEEA COPSULE 1.A2.2 Load estimation — weight (Table 1, weights of materials, rounded)', u: L + 'id-614e4a3e-6da0-45fa-8f46-806688bcce68.html' },
    leea_cog: { t: 'LEEA COPSULE 1.A2.4 Centre of gravity (moments method)', u: L + 'id-0624d5e7-efcf-42f7-b728-06c059400919.html' },
    leea_marking: { t: 'LEEA COPSULE 1.7.1 Marking (verified marking, illegible marks, kg below 1 t, grade marks)', u: L + 'id-24a04131-b025-4efd-9380-b5c3ad41b0bb.html' },
    leea_general: { t: 'LEEA COPSULE 1.9.1 Safe use of lifting equipment — general procedure', u: L + 'id-c3f84268-6adf-4590-987e-f39af1416a01.html' },
    leea_fewer: { t: 'LEEA COPSULE 1.A5.5.3.4 Multi-leg slings with less than the full number of legs in use', u: L + 'id-b00033d7-1613-4daf-d531-03d2776da124.html' },
    en13414_1: { t: 'BS EN 13414-1:2003+A2:2008 Steel wire rope slings — Tables 3 and 4 (grade 1770, ferrule-secured eyes) and leg factors', u: 'https://www.qualitycontrol-iraq.com/wp-content/uploads/2024/09/BS-EN-13414-1-2003A2-2008-Steel-wire-rope-slings-Safety-Slings-for-general-lifting-service.pdf' },
    certex_wr: { t: 'CERTEX Svenska, Steel wire rope slings manual (to EN 13414-1/-2): temperature table, choke 80%, discard criteria', u: 'https://pimcore-prod-endpoint-c4c6d4gmbsgecvhg.a03.azurefd.net/assets/sites/certex-se/documents/Manuals/CX%20manuals/CXSE-Steel_Wire_Rope_Sling_u5_eng.pdf' },
    durham_g8: { t: 'Durham Lifting, LINX-8 G8 chain slings (BS EN 818-4) user guide: WLL table, demanding conditions, elimination criteria', u: 'https://www.durhamlifting.co.uk/wp-content/uploads/2023/03/Grade-8-Chain-Slings.pdf' },
    rht_chain: { t: 'RHT / XONA, Standard uniform load method of rating for grade 80 chain slings EN 818-4, user instructions', u: 'https://www.rhtltd.co.uk/wp-content/uploads/nc/User%20Info.pdf' },
    jdt_chain: { t: 'JDT (J. D. Theile), Operating instructions chain slings grade 8 and grade 10: factors, temperature, discard criteria', u: 'https://www.jdt.de/fileadmin/Mediathek/Downloads/BA_EN_Manual_Chain_Slings_grade_8_and_10_EN.pdf' },
    greenpin_sh: { t: 'Van Beest Green Pin, Shackles catalogue chapter: applications, side-load reduction, 120° rule, temperature', u: 'https://www.bilcogroup.com/download/pdfs/VanBeest%20Shackles.pdf' },
    crosby_sh: { t: 'The Crosby Group, Shackles application information (side-loading reduction for screw pin and bolt type; no side load on round pin)', u: 'https://www.thecrosbygroup.com/wp-content/uploads/catalog/2022/en-US/364.pdf' },
    gp_swivel: { t: 'Green Pin, Swivels catalogue chapter (positioning swivels vs bearing swivels)', u: 'https://www.greenpin.com/sites/default/files/2019-11/Chapter%208%20-%20Swivels.pdf' },
    eyebolt_leea: { t: 'LiftingSafety, Safe use of eyebolts (BS 4278 angle factors as published by LEEA)', u: 'https://www.liftingsafety.co.uk/site/safe_use_of_eyebolts' },
    eyebolt_furley: { t: 'Furley Engineering, Eyebolt capacity per LEEA “Lifting Equipment — A User’s Pocket Guide” (2011) Table 5', u: 'https://www.furleyengineering.co.uk/toolkit/lifting/Lifting-LEEA-Eyebolt-Capacity.html' },
    bs4278: { t: 'BS 4278:1984 Eyebolts for lifting purposes, Appendix B and Tables 7–9 (copy viewed online)', u: 'https://pdfcoffee.com/bs-4278pdf-pdf-free.html' },
    ssr1996: { t: 'Health and Safety (Safety Signs and Signals) Regulations 1996 (SI 1996/341), Schedule 1 Parts VIII and IX', u: 'https://www.legislation.gov.uk/uksi/1996/341/schedule/1/made' },
    loler9: { t: 'Lifting Operations and Lifting Equipment Regulations 1998 (SI 1998/2307), regulation 9', u: 'https://www.legislation.gov.uk/uksi/1998/2307/regulation/9/made' },
    l113: { t: 'HSE L113 (2nd ed.) Safe use of lifting equipment — LOLER ACOP and guidance, regulation 7 marking', u: 'https://www.hse.gov.uk/pubns/priced/l113.pdf' },
    indg290: { t: 'HSE INDG290 Lifting equipment at work — a brief guide', u: 'https://www.hse.gov.uk/pubns/indg290.pdf' },
    pulo: { t: 'PULO Compliance, “LOLER colour code 2026: is there an official one?” (site inspection colour schemes; example only)', u: 'https://www.pulocompliance.co.uk/post/loler-colour-code-2026' },
    wolff: { t: 'WOLFF Onsite, Tower crane lifting accessories guide (sling types, hooks, beams, UKCA/CE)', u: 'https://wolffonsite.co.uk/tower-crane-lifting-equipment-accessories-the-complete-guide/' },
    mennens: { t: 'Mennens, Plate clamps, tilting clamps and beam clamps (maker guidance)', u: 'https://www.mennens.nl/en/lifting-knowhow/safe-lifting/lifting-clamps' },
    mesteel: { t: 'MESteel, Steel plate weights (theoretical mass at 7.85 kg/dm³)', u: 'https://mesteel.com/product-info/carbon-steel/hot-rolled-plates/plate-weights' },
    pam: { t: 'Saint-Gobain PAM UK pipes and fittings product guide, Table 1 Standard offer, water — System CL (Natural), weight kg/m', u: 'https://cdn.asp.events/CLIENT_Faversha_14AAB726_5056_B733_496B31AB7696273A/sites/UWL-2023/media/libraries/brochures/21283-pipes_fittings_productguide-(4).pdf' },
    en1991: { t: 'EN 1991-1-1:2002 Annex A, Table A.1 (concrete 24 kN/m³, +1 kN/m³ for normal reinforcement)', u: 'https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.1.2002.pdf' },
  };

  // ---------- Colour code (EN 1492-1 Table 3; LEEA 16.5.2 and 17.5.2 for roundslings) ----------
  const colours = [
    { wll: 1, name: 'Violet', hex: '#7b3fa0' }, { wll: 2, name: 'Green', hex: '#2e8b3a' },
    { wll: 3, name: 'Yellow', hex: '#f2c500' }, { wll: 4, name: 'Grey', hex: '#8c939b' },
    { wll: 5, name: 'Red', hex: '#c62828' }, { wll: 6, name: 'Brown', hex: '#7a4a24' },
    { wll: 8, name: 'Blue', hex: '#1f5fbf' }, { wll: 10, name: 'Orange', hex: '#ef7d00' },
  ];
  const coloursNote = 'Over 10 t is also orange, so read the label for the exact WLL. Sewn components of any other WLL must not use these colours.';
  const labelColours = [
    { mat: 'Polyester (PES)', label: 'Blue', hex: '#1f5fbf' },
    { mat: 'Polyamide (PA, nylon)', label: 'Green', hex: '#2e8b3a' },
    { mat: 'Polypropylene (PP)', label: 'Brown', hex: '#7a4a24' },
  ];

  // ---------- Mode factors (uniform load method), by sling type ----------
  // key: hitch|legs|band  band: 'v' vertical/parallel, 'a' 0–45°, 'b' >45–60°
  // null = not given in the sources we fetched for that sling type (the app will say so).
  const modes = {
    web: { name: 'Flat webbing sling (EN 1492-1)', src: ['en1492_1', 'leea_web_modes'], f: {
      'straight|1|v': 1, 'choke|1|v': 0.8, 'basket|1|v': 2.0, 'basket|1|a': 1.4, 'basket|1|b': 1.0,
      'straight|2|a': 1.4, 'straight|2|b': 1.0, 'straight|34|a': 2.1, 'straight|34|b': 1.5 } },
    round: { name: 'Roundsling (EN 1492-2)', src: ['leea_rs_modes'], f: {
      'straight|1|v': 1, 'choke|1|v': 0.8, 'basket|1|v': 2.0, 'basket|1|a': 1.4, 'basket|1|b': null,
      'straight|2|a': 1.4, 'straight|2|b': null, 'straight|34|a': 2.1, 'straight|34|b': null } },
    chain: { name: 'Chain sling, grade 8 (EN 818-4) or grade 10', src: ['leea_chain_modes', 'durham_g8', 'rht_chain', 'jdt_chain'], f: {
      'straight|1|v': 1, 'choke|1|v': 0.8, 'basketBoth|1|a': 1.4, 'basketBack|1|a': 1.0, 'basketBoth|1|v': 1.4, 'basketBack|1|v': 1.0,
      'straight|2|a': 1.4, 'straight|2|b': 1.0, 'straight|34|a': 2.1, 'straight|34|b': 1.5, 'endless|1|v': 1.6 } },
    wire: { name: 'Wire rope sling (EN 13414-1)', src: ['en13414_1', 'leea_wr_modes', 'certex_wr'], f: {
      'straight|1|v': 1, 'choke|1|v': 0.8, 'basketBoth|1|a': 1.4, 'basketBack|1|a': 1.0, 'basketBoth|1|v': 1.4, 'basketBack|1|v': 1.0,
      'straight|2|a': 1.4, 'straight|2|b': 1.0, 'straight|34|a': 2.1, 'straight|34|b': 1.5, 'endless|1|v': 1.6 } },
    fibre: { name: 'Fibre rope sling (EN 1492-4)', src: ['leea_fr_modes', 'leea_fr_wll'], f: {
      'straight|1|v': 1, 'choke|1|v': 0.8, 'basket|1|v': 2.0, 'basket|1|a': 1.4, 'basket|1|b': 'no',
      'straight|2|a': 1.4, 'straight|2|b': null, 'straight|34|a': 2.1, 'straight|34|b': null } },
  };
  const chokeMulti = { factor: 0.8, src: ['leea_choke', 'leea_chain_modes', 'leea_wr_modes'],
    note: 'Choke hitch on a multi-leg sling: 0.8 × the multi-leg rating. LEEA uses the same 0.8 choke factor for every sling type.' };
  const textileVerticalTol = { deg: 6, src: 'en1492_1', note: 'EN 1492-1 Table 3: handling tolerance for slings indicated as vertical = 6°.' };

  // ---------- WLL tables (single leg, straight pull) ----------
  // Grade 8 chain, EN 818-4 (Durham LINX-8 table; 19 mm from RHT table)
  const chainG8 = [
    { d: 6, wll: 1.12 }, { d: 7, wll: 1.5 }, { d: 8, wll: 2.0 }, { d: 10, wll: 3.15 }, { d: 13, wll: 5.3 },
    { d: 16, wll: 8.0 }, { d: 19, wll: 11.2, src: 'rht_chain' }, { d: 20, wll: 12.5 }, { d: 22, wll: 15.0 }, { d: 26, wll: 21.2 }, { d: 32, wll: 31.5 },
  ];
  // Wire rope, EN 13414-1 Table 3 (fibre core 6x19/6x36, grade 1770, ferrule-secured eyes) and Table 4 (steel core 6x19/6x36/8x36)
  const wireFC = [[8,0.7],[9,0.85],[10,1.05],[11,1.3],[12,1.55],[13,1.8],[14,2.12],[16,2.7],[18,3.4],[20,4.35],[22,5.2],[24,6.3],[26,7.2],[28,8.4],[32,11.0],[36,14.0],[40,17.0],[44,21.0],[48,25.0],[52,29.0],[56,33.5],[60,39.0]];
  const wireSC = [[8,0.75],[9,0.95],[10,1.15],[11,1.4],[12,1.7],[13,2.0],[14,2.25],[16,3.0],[18,3.7],[20,4.6],[22,5.65],[24,6.7],[26,7.8],[28,9.0],[32,11.8],[36,15.0],[40,18.5],[44,22.5],[48,26.0],[52,31.5],[56,36.0],[60,42.0]];

  // ---------- Temperatures ----------
  const temps = {
    web: { text: 'Polyester and polyamide −40 °C to 100 °C; polypropylene −40 °C to 80 °C. Ice forms if wet and acts as a cutting agent. Ranges change in chemical environments — ask the supplier.', src: ['en1492_1', 'leea_web_temp'] },
    round: { text: 'Polyester and polyamide −40 °C to 100 °C; polypropylene −40 °C to 80 °C. Keep dry in frost. Ranges change in chemical environments — ask the supplier.', src: ['leea_rs_temp'] },
    chain: { rows: [['−40 °C to 200 °C', '100 % of WLL'], ['200 °C to 300 °C', '90 %'], ['300 °C to 400 °C', '75 %'], ['Over 400 °C', 'Do not use — discard']],
      text: 'Grade 8 and grade 10 (JDT). Back to full WLL after cooling below 200 °C; slings exposed above 400 °C must be discarded. Some chain grades are only good down to −20 °C — check the maker.', src: ['leea_chain_temp', 'durham_g8', 'rht_chain', 'jdt_chain'] },
    wire: { rows: [['Fibre core (any eye)', 'Not above 100 °C'], ['Steel core, aluminium ferrule', 'Not above 150 °C'], ['Steel core, steel ferrule or hand splice: to 100 °C', 'No reduction'], ['100 °C to 200 °C', '−10 %'], ['200 °C to 300 °C', '−25 %'], ['300 °C to 400 °C', '−35 %'], ['Over 400 °C', 'Not recommended']],
      text: 'LEEA table. Down to −40 °C needs no reduction. ⚠ Maker tables differ: CERTEX gives 90 % at 151–200 °C, 75 % at 201–300 °C and 65 % at 301–400 °C for steel-core ferrule or splice slings, and allows aluminium ferrules on steel core only to 150 °C.', src: ['leea_wr_temp', 'certex_wr'] },
    fibre: { text: 'Polyester and polyamide −40 °C to 100 °C. ⚠ The source we read gives no range for polypropylene or natural fibre (manila, sisal, hemp) rope slings — check the maker’s instructions.', src: ['leea_fr_temp'] },
  };

  // ---------- Sling types ----------
  const slingTypes = [
    { id: 'web', name: 'Flat webbing slings', std: 'BS EN 1492-1',
      build: 'Flat woven webbing of high-tenacity multifilament polyester, polyamide or polypropylene, 25 mm to 450 mm wide, made as single slings with soft eyes or fittings, endless slings, or multi-leg assemblies. The sewn webbing component is colour coded by WLL; the label colour shows the material.',
      pros: ['Light and kind to finished surfaces.', 'Insulates the work piece from the crane, so often used for welding work (but weld spatter burns it).', 'Colour code gives a quick WLL check.'],
      cons: ['Cut by sharp edges under tension — a small cut in the selvedge means serious strength loss.', 'Damaged by heat, friction, UV light and the wrong chemicals.', 'Polyamide loses up to about 15 % strength when wet.'],
      uses: 'General lifting where the load surface must be protected; choke hitch for bundles; basket for rounded loads.',
      care: 'Protect from edges, friction and abrasion — fit the sling’s own sleeves and add more protection if needed. Never knot or twist; keep stitching off the hook. Soft eyes on a hook: eye length at least 3.5 × hook thickness and eye angle not over 20°. Store dry, off the floor, out of sunlight.',
      chem: 'Polyester resists most mineral acids but is damaged by alkalis. Polyamide is virtually immune to alkalis but attacked by mineral acids. Polypropylene resists both but is damaged by solvents, tars and paints. Grade 8 fittings should not be used in acidic conditions (hydrogen embrittlement).',
      src: ['en1492_1', 'leea_web_temp', 'leea_web_pre'] },
    { id: 'round', name: 'Roundslings', std: 'BS EN 1492-2',
      build: 'An endless load-bearing core of man-made fibre yarn enclosed in a protective woven cover. The cover carries the WLL colour code (same colours as webbing). The core does the lifting; the cover only protects it.',
      pros: ['Flexible and kind to surfaces.', 'Same colour code as webbing slings.'],
      cons: ['Core damage can be hidden — any cut in the cover or exposed core means withdraw.', 'Heat, friction and weld spatter can penetrate the cover and damage the core.', 'Same chemical and UV limits as webbing.'],
      uses: 'Choke, basket or straight lifts of awkward or finished loads; multi-leg assemblies (each roundsling is colour coded for its own WLL, not the assembly).',
      care: 'Protect from edges and abrasion. Keep dry in frost. Wash with clean water only, or the maker’s approved cleaner.',
      chem: 'As webbing: polyester resists moderate acids but not alkalis; polyamide resists alkalis but not acids and loses about 15 % strength when wet; polypropylene resists both but not solvents, tars or paints.',
      src: ['leea_rs_modes', 'leea_rs_temp', 'leea_rs_pre'] },
    { id: 'chain', name: 'Chain slings (grade 8 / grade 10)', std: 'BS EN 818-4 (grade 8)',
      build: 'Short-link alloy chain (grade 8 to BS EN 818-2) assembled with a master link at the top, connecting links, chain legs and hooks (sling hooks with spring safety catches, or self-locking hooks). Shortening clutches allow leg length adjustment. Grade 10 gives about 25 % more capacity than grade 8 for the same chain size.',
      pros: ['Durable and abrasion resistant.', 'Full WLL from −40 °C up to 200 °C, reduced use up to 400 °C.', 'Adjustable leg length with shortening clutches.'],
      cons: ['Must not be used in acid or acid fumes, and must not be galvanised — hydrogen embrittlement can cause brittle failure.', 'Edges reduce capacity: Durham give 0.7 for edge radius above the chain diameter, 0.5 for a radius below it.', 'Shock loads reduce capacity (Durham: 0.7 for medium shocks; strong shocks not permitted).'],
      uses: 'Heavy, hot or abrasive loads; multi-leg lifts from lifting points; repeated site and workshop lifting.',
      care: 'Do not knot or twist legs. Seat the load in the bowl of the hook, not on the point. Hook unused legs back onto the master link. Asymmetric loads: in case of doubt, rate a multi-leg sling as a single leg.',
      chem: 'Grades 8 and 10 (and S, T, 12): no acids, acid fumes or galvanising. LEEA allows grade 4/M in such conditions only at 50 % WLL with daily thorough examination.',
      src: ['leea_chain_modes', 'leea_chain_temp', 'durham_g8', 'rht_chain', 'jdt_chain', 'wolff'] },
    { id: 'wire', name: 'Wire rope slings', std: 'BS EN 13414-1',
      build: 'Stranded steel wire rope, usually 6×19 class (6 strands of 19 wires, better abrasion resistance) or 6×36 class (36 wires per strand, more flexible). Fibre core or steel core. Eyes are ferrule-secured (aluminium or steel ferrule) or hand spliced, with or without thimbles.',
      pros: ['Strong for its size; tables cover 8 mm to 60 mm.', 'Steel-core rope with steel ferrules or splices can be used hot (with reductions) up to 400 °C.'],
      cons: ['Kinks, crushing and birdcaging are permanent damage.', 'Broken wires injure hands.', 'Soft eyes need a pin or hook at least twice the rope diameter.', 'Not for acidic conditions; aluminium ferrules are restricted in some classified (explosive) atmospheres.'],
      uses: 'General lifting from lifting points, choke hitch to bind loads together, crane and hoist work.',
      care: 'Never hammer a choke down — let it take its natural angle. Use packing on sharp corners. Use a tag line to stop swing. Do not wrap rope round the crane hook.',
      chem: 'Do not use in acid or acid fumes; ask the maker about other chemicals, especially with heat.',
      src: ['en13414_1', 'leea_wr_modes', 'leea_wr_temp', 'certex_wr', 'wolff'] },
    { id: 'fibre', name: 'Fibre rope slings', std: 'BS EN 1492-4',
      build: 'Rope of man-made fibre (polyamide, polyester, polypropylene) or natural fibre (manila, sisal, hemp), spliced into eyes or endless slings. Size for size, polyamide is strongest, then polyester, then polypropylene; manila is the strongest natural fibre but weaker than man-made rope.',
      pros: ['Light and easy to handle; man-made ropes are lighter than natural ropes size for size.', 'Man-made fibres do not rot like natural fibres.'],
      cons: ['Natural fibre rope has little or no chemical resistance and is weakened by mould and mildew when damp.', 'Man-made rope degrades in strong sunlight (UV).', 'Polyamide loses up to 15 % strength when wet.'],
      uses: 'Light general lifting and handling. Fibre rope is also the usual tag line material.',
      care: 'In basket hitch, no part of the sling more than 45° from vertical. Protect from edges with packing.',
      chem: 'Polyamide resists alkalis, not moderate acids. Polyester resists moderate acids, not alkalis. Polypropylene resists both but not solvents, tars or paints.',
      src: ['leea_fr_mat', 'leea_fr_modes', 'leea_fr_temp', 'leea_fr_wll'] },
  ];

  // ---------- Pre-use inspection and discard ----------
  const inspect = {
    web: { title: 'Webbing slings', src: ['leea_web_pre', 'en1492_1'], items: [
      'Missing or illegible label or marking.',
      'Surface chafe beyond the surface fibres, or any local abrasion (as opposed to general wear).',
      'Cuts — longitudinal or cross cuts, and any cut or chafe to the selvedge (edge).',
      'Chemical attack: local softening, surface fibres that flake or rub off.',
      'Heat or friction damage: glazed fibres, or fusion in extreme cases; weld spatter burns.',
      'Damaged or loose stitching; webbing loose and soft so the weft can be split with fingers.',
      'Damaged eyes, eye protection or metal fittings (cracks, bruising, deformation).',
      'Heavy soiling that hides damage and will not clean off — withdraw and refer to a competent person.'],
      discard: 'If in doubt, or any marking is lost, remove from service for examination by a competent person. Never repair a sling yourself.' },
    round: { title: 'Roundslings', src: ['leea_rs_pre'], items: [
      'Exposed core (some scuffing of the cover is acceptable only if the core is not exposed).',
      'Cuts in the outer protective cover.',
      'Failure of the stitching.',
      'Heat or friction damage: smooth shiny areas on the cover, fused fibres.',
      'Weld spatter burns (can penetrate the cover and damage the core).',
      'Chemical attack: surface powdering, loss of cover colour.',
      'Illegible marking or missing label.',
      'Heavy soiling that hides damage.'],
      discard: 'Slings exposed to chemicals: wash in water and withdraw for examination by a competent person.' },
    chain: { title: 'Chain slings', src: ['leea_chain_pre', 'durham_g8', 'jdt_chain'], items: [
      'Illegible marking (ID and SWL, including the angle range).',
      'Distorted master link or top fittings.',
      'Stretched chain — noticeably longer links or links that do not articulate freely.',
      'Bent or twisted links (check choke points more often).',
      'Wear, mostly at the interlink seats.',
      'Hooks opening out (any noticeable increase in throat opening) or other distortion; safety catch missing or not working.',
      'Cuts, nicks, gouges, cracks, heavy corrosion, heat discolouration, signs of welding.',
      'Mechanical joining links assembled wrongly.'],
      limits: [
        ['Link elongation (inside length, pitch)', 'Discard at +5 % of nominal (master and joining links +10 %)', 'durham_g8'],
        ['Link wear (mean of two diameters at right angles at the crown)', 'Discard at −10 % of nominal (master and joining links −15 %)', 'durham_g8'],
        ['Hook throat opening', 'Must not exceed +10 % of nominal', 'durham_g8'],
        ['Hook base wear (catalogue dimension h)', 'Discard at ≥5 % reduction', 'jdt_chain'],
        ['Bolt / pin diameter', 'Discard at 10 % reduction', 'jdt_chain'],
        ['Other components', 'Replace if deformed by 3 % of original dimension', 'rht_chain'],
      ],
      discard: 'JDT: replace the whole chain leg even if only one link is discarded. Cracks visible to the naked eye mean discard.' },
    wire: { title: 'Wire rope slings', src: ['leea_wr_pre', 'certex_wr'], items: [
      'Illegible marking (ID and SWL including angle range).',
      'Damaged or worn terminal fittings, thimbles closing up, hooks opening out.',
      'Ferrule cracks or slippage; a splice pulling out.',
      'Kinks, crushing, birdcaging, core protrusion or any distortion of the rope structure.',
      'Corrosion (pitting, loss of flexibility) or the lubricant drying out.',
      'Heat damage: melted lubricant, blued wires, weld spatter, arcing marks.',
      'Ineffective hook safety catches.'],
      limits: [
        ['Randomly distributed broken outer wires', '6 in a length of 6 × d, but no more than 14 in 30 × d (d = rope diameter)', 'certex_wr'],
        ['Concentrated broken wires', '3 adjacent broken outer wires in one strand', 'certex_wr'],
        ['Rope wear', '10 % of nominal rope diameter', 'certex_wr'],
        ['Fitting damage removed by grinding', 'Not below maker’s minimum, and not more than 10 % of nominal section', 'certex_wr'],
      ],
      discard: 'Protruding broken wires may be snapped off in the strand valleys with pliers (record it); that does not reset the broken-wire count.' },
    fibre: { title: 'Fibre rope slings', src: ['leea_fr_mat'], items: [
      'Natural fibre: brittleness, mould or mildew, chemical contact (natural fibre has little or no chemical resistance).',
      'Man-made fibre: UV degradation from sunlight, chemical attack for the fibre type.'],
      discard: '⚠ We did not fetch LEEA’s fibre-rope pre-use list (18.9.1), so this list is short. Follow the maker’s instructions and refer any doubt to a competent person.' },
    shackle: { title: 'Shackles', src: ['leea_sh_pre', 'leea_sh_use'], items: [
      'SWL or ID missing or unreadable.', 'Wrong pin, or body and pin not the same grade.', 'Damaged thread on pin or in the tapped eye.',
      'Distorted or worn body or pin.', 'Nicks, gouges, cracks, corrosion.'], discard: 'Never replace a shackle pin with an ordinary bolt.' },
    eyebolt: { title: 'Eyebolts', src: ['leea_eb_pre'], items: [
      'Bent shank, deformed eye, reduced diameter at the undercut.', 'Thread worn, corroded, damaged or wrongly formed.',
      'Nicks, cracks, gouges, corrosion.', 'SWL, thread size or ID marking missing or illegible.'], discard: '' },
  };

  // ---------- Angles: included vs vertical ----------
  const angleRule = { max: 60, src: ['en1492_1', 'rht_chain', 'leea_chain_modes'],
    text: 'Ratings stop at 60° to the vertical (120° included). RHT: never use a chain sling over 60° to the vertical. LEEA: for two separate single slings, over 45° to the vertical is not recommended.' };

  // ---------- Shackles ----------
  const shackles = {
    types: [
      { t: 'Bow (anchor) shackle', d: 'Rounder bow. Mainly used on multi-leg systems. When joining two slings to a hook, use a bow shackle with the slings in the bow and the pin in the hook; keep the angle between the slings within 120° — symmetrically loaded it can then be used to full WLL. Green Pin: no more than two legs in a bow.', src: ['greenpin_sh'] },
      { t: 'Dee (chain) shackle', d: 'Narrow D body. Mainly used on one-leg (in-line) systems.', src: ['greenpin_sh'] },
      { t: 'Screw collar pin', d: 'For general, non-permanent use where the pin will not tend to unscrew and the shackle can be watched. Tighten finger tight, then nip up with a small tommy bar so the collar seats on the eye.', src: ['leea_sh_pin', 'leea_sh_use', 'greenpin_sh'] },
      { t: 'Safety bolt (bolt, nut and split pin)', d: 'For permanent or long-term rigging, where the pin could unscrew, where the load can slide on the pin, or where the shackle cannot be watched. Never use without the securing (cotter) pin.', src: ['leea_sh_pin', 'greenpin_sh'] },
      { t: 'Round pin (no thread)', d: 'Crosby: do not side load round pin shackles.', src: ['crosby_sh'] },
    ],
    sideGP: { src: 'greenpin_sh', rows: [[0, 100], [45, 70], [90, 50]], note: 'Green Pin standard shackles; angle measured from the in-line direction in the plane of the bow.' },
    sideCrosby: { src: 'crosby_sh', rows: [['0–10°', 100], ['11–20°', 85], ['21–30°', 75], ['31–45°', 70], ['46–55°', 60], ['56–70°', 55], ['71–90°', 50]], note: 'Crosby screw pin and bolt type shackles 3/16"–3" (up to 120 t) only. Applies to Crosby products only.' },
    leeaSide: 'LEEA: unless the maker’s instructions allow side loading (with a reduction), assume a shackle cannot be side loaded.',
    tips: ['Load along the centre line of the body; avoid bending.', 'Use loose spacers on the pin to centre a load — never weld washers in or close the jaws.', 'On the top block of rope blocks, the shackle load includes the hoisting effort.', 'Avoid arrangements where a moving rope or load can roll the pin and unscrew it.'],
    tipsSrc: ['leea_sh_use', 'greenpin_sh'],
  };

  // ---------- Eyebolts (BS 4278) ----------
  const eyebolts = {
    types: [
      { t: 'Collar eyebolt', d: 'Axial lifting to full SWL; inclined loading only with the reduction factors below, applied within ±5° of the plane of the eye. Not for direct connection to a hook — use a shackle. May be used for trunnion lifting at not more than 25 % of the axial SWL per eyebolt.', src: ['bs4278', 'leea_eb_types'] },
      { t: 'Eyebolt with link', d: 'Takes a sling hook directly. Higher factors for inclined loading. May be used for trunnion lifting.', src: ['leea_eb_types', 'eyebolt_leea'] },
      { t: 'Dynamo eyebolt', d: 'Takes a hook of similar capacity directly. AXIAL LIFT ONLY. Must not be used for trunnion lifting; if used in pairs a lifting beam MUST be used.', src: ['leea_eb_types', 'leea_eb_attach', 'bs4278'] },
    ],
    // Maximum load W to be lifted by a PAIR = factor × SWL of the pair (2 × axial SWL of one eyebolt), by included angle between sling legs (BS 4278 Tables 7–9)
    pairFactors: { src: ['eyebolt_furley', 'eyebolt_leea', 'bs4278'], bands: ['0°–30°', 'over 30°–60°', 'over 60°–90°'],
      rows: [['Eyebolt with link', 1.0, 0.8, 0.63], ['Collar eyebolt', 0.63, 0.4, 0.25], ['Dynamo eyebolt', null, null, null]] },
    rules: ['Factors apply only when the eyebolt axes are parallel to each other and to the load direction; otherwise get a competent person to rate it.',
      'Align the eye plane within ±5° of the plane through both eyebolts, using shims (not over half the thread pitch) — never over-tighten to line it up.',
      'Never reeve one sling through two eyebolts — it greatly increases the eyebolt load.',
      'Use the longest legs possible, or a lifting beam to get full axial SWL. Three or more eyebolts: ask a competent person.'],
    rulesSrc: ['bs4278', 'leea_eb_attach'],
  };

  // ---------- Other accessories ----------
  const accessories = [
    { t: 'Swivels', d: 'Plain eye–eye or jaw–eye swivels are positioning devices only — turn them by hand to line up the load before taking the weight; they are not designed to rotate under load. For rotation under load use a thrust-bearing or needle-bearing swivel.', src: ['gp_swivel'] },
    { t: 'Hooks and safety catches', d: 'Sling hooks have a spring-loaded safety catch for general use; self-locking hooks close under load and need a trigger to open. Seat the load in the saddle (bowl) of the hook, never on the point. Do not overcrowd a hook — join sling tops with a shackle or link. Discard on any noticeable opening out of the throat (Durham: not over +10 % of nominal) or a missing or ineffective catch.', src: ['wolff', 'leea_hoist', 'leea_chain_pre', 'durham_g8'] },
    { t: 'Master links', d: 'The top link of a sling that goes on the crane hook; multi-leg slings gather to one master link (or a master link with intermediate links). Textile multi-leg slings carry their marking on a durable tag on the master link, including the maximum angle of use. Durham discard limits for master links: +10 % elongation, −15 % wear.', src: ['wolff', 'en1492_1', 'durham_g8'] },
    { t: 'Spreader beams vs lifting beams', d: 'Spreader bars hang from a top sling arrangement, putting the bar in compression — lighter, but they need more headroom. Lifting beams hang directly from the hook by a central lug or pin, so the beam is in bending — less headroom, but heavier. Both give multiple lifting points, handle long or out-of-balance loads, give a vertical pull on eyebolts and stop crushing. Add the beam’s weight to the load on the hook.', src: ['wolff', 'leea_beam_app', 'leea_beam_use'] },
    { t: 'Plate clamps', d: 'Lift one plate at a time; no packing between jaws and plate; put the clamp on as far as it will go, at right angles to the plate edge unless the maker allows otherwise. Hard or polished plate only with maker approval. Screw-type clamps used in pairs: max 15° to the vertical (30° included) unless the maker says otherwise. Use a short length of chain between clamp and hook. Minimum load: follow the maker (Mennens: at least 10 % of WLL); with no maker guidance LEEA says not less than 20 % of SWL and plate thickness not less than 20 % of the maximum.', src: ['leea_pc_use', 'leea_pc_sel', 'mennens'] },
    { t: 'Beam clamps', d: 'Two kinds: clamps for lifting or turning beams, and clamps that create a temporary lifting point on a structural beam to hang a hoist. A temporary-lifting-point clamp is not for lifting the beam itself. Where two or more clamps share a lift, no clamp may take more than its own SWL — a spreader beam may be needed.', src: ['mennens', 'leea_bc_use'] },
    { t: 'Chain blocks (hand chain hoists)', d: 'Do not wrap the load chain round the load and back-hook it. Attach the bottom hook so no part of the load touches the point. Most hoists are designed for one person — if it takes more, suspect overload or a fault and investigate. Avoid shock loads; do not leave loads hanging. Hung from a power crane: maker must approve, and reduce the hoist SWL by 15 %.', src: ['leea_hoist'] },
    { t: 'Lever hoists (pull-lifts)', d: 'Same chain rules as chain blocks: no back-hooking or choking with the load chain, load in the hook saddle, no overcrowded hook. Designed so one person can operate it to SWL — needing more effort means overload or a fault. Keep within the maker’s temperature limits. Reduce SWL by 15 % when hung from a power operated crane. If dropped, have it checked by a competent person.', src: ['leea_lever'] },
  ];

  // ---------- Hand signals (SSR 1996 Sch 1 Part IX para 3) ----------
  const signals = [
    { id: 'start', g: 'General', name: 'START', alt: 'Attention / start of command', desc: 'Both arms are extended horizontally with the palms facing forwards.' },
    { id: 'stop', g: 'General', name: 'STOP', alt: 'Interruption / end of movement', desc: 'The right arm points upwards with the palm facing forwards.' },
    { id: 'end', g: 'General', name: 'END', alt: 'End of the operation', desc: 'Both hands are clasped at chest height.' },
    { id: 'raise', g: 'Vertical movements', name: 'RAISE', alt: '', desc: 'The right arm points upwards with the palm facing forward and slowly makes a circle.' },
    { id: 'lower', g: 'Vertical movements', name: 'LOWER', alt: '', desc: 'The right arm points downwards with the palm facing inwards and slowly makes a circle.' },
    { id: 'vdist', g: 'Vertical movements', name: 'VERTICAL DISTANCE', alt: '', desc: 'The hands indicate the relevant distance.' },
    { id: 'fwd', g: 'Horizontal movements', name: 'MOVE FORWARDS', alt: '', desc: 'Both arms are bent with the palms facing upwards, and the forearms make slow movements towards the body.' },
    { id: 'back', g: 'Horizontal movements', name: 'MOVE BACKWARDS', alt: '', desc: 'Both arms are bent with the palms facing downwards, and the forearms make slow movements away from the body.' },
    { id: 'right', g: 'Horizontal movements', name: 'RIGHT', alt: 'To the signaller’s right', desc: 'The right arm is extended more or less horizontally with the palm facing downwards and slowly makes small movements to the right.' },
    { id: 'left', g: 'Horizontal movements', name: 'LEFT', alt: 'To the signaller’s left', desc: 'The left arm is extended more or less horizontally with the palm facing downwards and slowly makes small movements to the left.' },
    { id: 'hdist', g: 'Horizontal movements', name: 'HORIZONTAL DISTANCE', alt: '', desc: 'The hands indicate the relevant distance.' },
    { id: 'danger', g: 'Danger', name: 'DANGER', alt: 'Emergency stop', desc: 'Both arms point upwards with the palms facing forwards.' },
    { id: 'quick', g: 'Danger', name: 'QUICK', alt: '', desc: 'All movements faster.', nofig: true },
    { id: 'slow', g: 'Danger', name: 'SLOW', alt: '', desc: 'All movements slower.', nofig: true },
  ];
  const signalRules = [
    'Signals must be precise, simple, expansive, easy to make and understand, and clearly distinct from each other. Where both arms are used, move them symmetrically and give one sign only.',
    'The signaller must be able to watch all manoeuvres without being endangered, and does nothing else but direct manoeuvres and keep people nearby safe. If that is not possible, add extra signallers.',
    'The operator must stop and ask for new instructions if an order cannot be carried out safely.',
    'The signaller must be easy to recognise: wear distinctive items (jacket, helmet, sleeves or armbands) or carry bats — brightly coloured, preferably all one colour, used only by signallers.',
  ];
  const voiceWords = [['START', 'start of a command'], ['STOP', 'interrupt or end a movement'], ['END', 'stop the operation'], ['RAISE', 'raise a load'], ['LOWER', 'lower a load'],
    ['FORWARDS / BACKWARDS / RIGHT / LEFT', 'co-ordinated with the matching hand signals'], ['DANGER', 'emergency stop'], ['QUICKLY', 'speed up a movement for safety reasons']];
  const voiceRules = ['Keep spoken messages as short, simple and clear as possible.', 'Everyone involved must know the language well enough to say and understand the message correctly.', 'Communication can be direct (voice) or indirect (radio or other broadcast). When voice is used instead of, or with, gestures, use the code words.'];

  // ---------- LOLER ----------
  const loler = {
    intervals: [
      ['Lifting accessories (slings, shackles, eyebolts, clamps, beams…)', 'At least every 6 months'],
      ['Lifting equipment for lifting people', 'At least every 6 months'],
      ['Other lifting equipment (cranes, hoists, chain blocks, lever hoists…)', 'At least every 12 months'],
      ['Any of the above', 'Or at intervals set by an examination scheme drawn up by a competent person'],
      ['Before first use', 'Unless it has not been used before and comes with an EC declaration of conformity made not more than 12 months before it goes into service. Equipment from another business must come with evidence of its last thorough examination'],
      ['Where safety depends on installation', 'After installation and before first use, and after assembly at a new site or location'],
      ['After exceptional circumstances', 'Each time exceptional circumstances liable to jeopardise its safety have occurred'],
      ['Between examinations', 'Inspected by a competent person at suitable intervals, if appropriate'],
    ],
    intervalsSrc: ['loler9', 'indg290'],
    marking: [
      'Machinery and accessories are clearly marked with their safe working load (reg 7(a)); where the SWL depends on configuration, each configuration’s SWL is marked or the information kept with the machine (7(b)).',
      'Accessories are marked so the characteristics needed for safe use can be identified (7(c)) — e.g. their own weight, plate-thickness range for a plate clamp, or that they must only be used with one identified piece of equipment.',
      'Equipment for lifting people is marked accordingly; equipment not designed for people but which might be used for them in error is marked that it is not for lifting people (7(d), 7(e)).',
      'Where the SWL cannot be marked on the item, a coding system such as colour coding or a label may be used — taking colour blindness and dirt into account.',
    ],
    markingSrc: ['l113'],
    tags: [
      ['WLL / SWL', 'Maximum load in straight pull (single slings) or for the stated angle range (multi-leg). Below 1 t usually marked in kg.', 'leea_marking'],
      ['ID number', 'Unambiguous identification that cross-refers to the certificate and thorough examination records.', 'leea_marking'],
      ['Grade mark', 'Shown where needed for safe use — e.g. shackle body and pin grade marks such as 4, 04, 06, 8, M, S, T must match.', 'leea_marking'],
      ['Standard and legal marks', 'Other marks required by the product standard and legislation. New equipment should be CE marked with a Declaration of Conformity and English instructions (HSE INDG290); UK makers may use UKCA marking.', 'indg290'],
      ['Textile label colour', 'Blue = polyester, green = polyamide, brown = polypropylene (EN 1492-1).', 'en1492_1'],
      ['Multi-leg tag', 'Textile multi-leg slings: durable tag on the master link giving the max angle of use; the label on each leg must not show the WLL.', 'en1492_1'],
      ['Changeable info (dates, location)', 'Put on a tag, not stamped into load-bearing parts.', 'leea_marking'],
      ['Illegible or missing marks', 'Withdraw from service and refer to a competent person for re-marking or re-verification.', 'leea_marking'],
    ],
    report: 'After a thorough examination or inspection, the competent person reports to the employer so they can act on any defects.',
    reportSrc: ['indg290'],
  };
  const siteSchemes = {
    text: 'There is no statutory colour code for inspection periods — LOLER does not require one. Sites and contractors run their own schemes (cable ties, tags or paint) showing the period in which an item last passed its thorough examination; anything still showing an old colour stands out and must not be used. Some change colour every 6 months, some every quarter. Always use your site’s scheme.',
    example: [['Jan–Jun 2026', 'Blue', '#1f5fbf'], ['Jul–Dec 2026', 'Yellow', '#f2c500'], ['Jan–Jun 2027', 'Green', '#2e8b3a'], ['Jul–Dec 2027', 'White', '#ffffff']],
    exampleNote: 'Example 6-monthly scheme published by PULO Compliance — not an official code. Many sites use red for “quarantined — do not use”, so it is best avoided as an inspection colour.',
    src: ['pulo', 'l113'],
  };

  // ---------- Densities (kg/m³) ----------
  const densities = [
    { id: 'steel', name: 'Carbon steel', rho: 7850, src: 'mesteel', note: 'Theoretical plate mass at 7.85 kg/dm³ (EN 10029 practice).' },
    { id: 'ironsteel', name: 'Iron / steel (LEEA rounded)', rho: 7700, src: 'leea_weight', note: 'LEEA table, rounded average.' },
    { id: 'alu', name: 'Aluminium', rho: 2700, src: 'leea_weight' },
    { id: 'brass', name: 'Brass', rho: 8500, src: 'leea_weight' },
    { id: 'copper', name: 'Copper', rho: 8800, src: 'leea_weight' },
    { id: 'lead', name: 'Lead', rho: 11200, src: 'leea_weight' },
    { id: 'concrete', name: 'Concrete (plain)', rho: 2400, src: 'leea_weight' },
    { id: 'rconc', name: 'Reinforced concrete ⚠', rho: 2500, src: 'en1991', flag: true, note: '⚠ Derived: EN 1991-1-1 adds 1 kN/m³ (≈ 100 kg/m³) to 24 kN/m³ concrete for normal reinforcement. Rounded.' },
    { id: 'brick', name: 'Brick', rho: 2100, src: 'leea_weight' },
    { id: 'earth', name: 'Earth', rho: 1600, src: 'leea_weight' },
    { id: 'water', name: 'Water', rho: 1000, src: 'leea_weight' },
    { id: 'oil', name: 'Oil', rho: 800, src: 'leea_weight' },
    { id: 'wood', name: 'Wood', rho: 800, src: 'leea_weight', note: 'Varies widely with species and moisture.' },
  ];
  const densityNote = 'LEEA: figures are averages and rounded; actual weight varies with composition and water content. Check whether hollow items contain anything, and whether it can move.';

  // Ductile iron pipe, Saint-Gobain PAM UK Natural (System CL), weight kg/m, spigot OD mm, class
  const diPipe = [[80,98,'C40',12.0],[100,118,'C40',15.0],[150,170,'C40',22.0],[200,222,'C40',30.0],[250,274,'C40',42.0],[300,326,'C40',55.5],[350,378,'C30',69.0],[400,429,'C30',79.5],[450,480,'C30',94.0],[500,532,'C30',111.0],[600,635,'C30',150.5]];
  const diNote = 'Saint-Gobain PAM UK Natural pipe (BS EN 545), 6 m lengths. The maker says lengths and weights are for estimation only. Flanged, fabricated or other makers’ pipe will differ.';

  // ---------- Lift plan checklist ----------
  const plan = [
    { g: 'Plan', items: [
      ['Weight of the load known (drawing, plate, weighbridge or estimate) — includes all parts and any contents', 'leea_general'],
      ['Centre of gravity found and marked; hook will be directly above it', 'leea_general'],
      ['Lift planned by a competent person, supervised and carried out safely (appointed person where the job needs one)', 'indg290'],
      ['Route checked for obstacles: overhead power lines, pipework, other lifting operations', 'leea_general'],
      ['Landing site prepared, big enough and strong enough (watch for cellars, ducts, suspended floors)', 'leea_general'],
      ['Method of communication agreed; signaller identified', 'leea_general'] ] },
    { g: 'Equipment', items: [
      ['Lifting equipment and accessories have a current thorough examination (6 months for accessories)', 'loler9'],
      ['SWL marked and enough for the load in the chosen hitch and angle (use the Calc tab)', 'l113'],
      ['Pre-use inspection done on every sling, shackle, eyebolt and hook', 'leea_general'],
      ['Leg angle within 60° to vertical (preferably 45°)', 'en1492_1'],
      ['Edge protection and packing in place where slings touch corners', 'en1492_1'],
      ['Weight of beams and accessories added to the load on the hook', 'leea_beam_use'] ] },
    { g: 'Before lifting', items: [
      ['Load free to lift — not bolted down; seals or joints separated first', 'leea_general'],
      ['Loose parts secured or removed', 'leea_general'],
      ['Tag lines fitted if needed (long loads); tag lines are not used to balance the load', 'leea_beam_use'],
      ['Area cleared; nobody under the suspended load', 'leea_general'],
      ['Trial lift a short distance to check balance, stability and security', 'leea_general'] ] },
    { g: 'Landing', items: [
      ['Load stopped just above the landing, steadied and checked, people clear', 'leea_general'],
      ['Slings pulled out by hand — never dragged out with the crane', 'leea_general'],
      ['Spare legs hooked back; equipment returned to proper storage', 'leea_general'] ] },
  ];

  const disclaimer = 'This app is a pocket reference, not a substitute for training, competence or a lift plan. The WLL marked on the equipment, the manufacturer’s instructions, your site lift plan and the appointed person always take precedence. Ratings assume the uniform load method, symmetrical loading and no adverse conditions (heat, edges, shock, chemicals).';

  const D = { sources, colours, coloursNote, labelColours, modes, chokeMulti, textileVerticalTol, chainG8, wireFC, wireSC, temps, slingTypes, inspect, angleRule,
    shackles, eyebolts, accessories, signals, signalRules, voiceWords, voiceRules, loler, siteSchemes, densities, densityNote, diPipe, diNote, plan, disclaimer };
  if (typeof module === 'object' && module.exports) module.exports = D; else root.RIG_DATA = D;
})(typeof self !== 'undefined' ? self : this);
