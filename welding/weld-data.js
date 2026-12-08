/* weld-data.js — every number in the Welding & Fabrication app, with its source.
 * Rule: nothing here is estimated. Each table row carries a `src` id that points at
 * WELD_DATA.sources. Values marked `flag` are shown with ⚠ in the app.
 * Global: WELD_DATA (also module.exports for the Node tests).
 */
(function (root) {
  const S = {
    paton: { t: 'PATON ProMIG-160/200/250/270/350 DC MMA/TIG/MIG/MAG user manual (ProMIG_UNI_160-350, 2025), technical parameters and function menus, pp. 35–38', u: 'https://www.rapidwelding.com/files/ProMIG-160-350-User-Manual.pdf' },
    boc425: { t: 'BOC Smootharc Advance III MIG 425R & 555R operating manual (BOC Australia, 2022): 11.6 tungsten selection, 12.4 electrode selection, 12.7 defects, 13 indicative MIG parameters', u: 'https://static.prd.echannel.linde.com/wcsstore/AU_BOC_Industrial_Store/pdf/product/en_AU/26140%20BOC%20Smootharc%20Advance%20III%20MIG%20425R-555R%20Op%20Manual%20D7.pdf' },
    boc180: { t: 'BOC Smootharc MIG 180 operating manual (BOC Australia), 3.1 recommended MIG/MAG parameters', u: 'https://www.boc.com.au/wcsstore/AU_BOC_Industrial_Store/pdf/product/en_AU/Smootharc_MIG_180_OP_Manual_D5.pdf' },
    boc250c: { t: 'BOC Smootharc Advance II MIG 200C & 250C operating manual (BOC Australia), 13.1 recommended parameters and torch/gas troubleshooting', u: 'https://static.prd.echannel.linde.com/wcsstore/AU_BOC_Industrial_Store/pdf/product/en_AU/User%20Guide%20-%20ADVANCEII%20200C-250C%20updated.pdf' },
    boctig: { t: 'BOC Smootharc TIG 200 AC/DC operating manual (BOC Australia), 17 TIG welding of materials, 18.5 joint types, 18.6 fillet welds', u: 'https://static.prd.echannel.linde.com/wcsstore/AU_BOC_Industrial_Store/pdf/product/en_AU/Smootharc_TIG_200_ACDC_Operating_Manual.pdf' },
    bocsg: { t: 'BOC (UK) Shielding gas brochure, GAS/403435/CST/1222', u: 'https://www.bocgases.co.uk/files/shielding_gas_brochure.pdf' },
    bocarg: { t: 'BOC (UK) ARGOSHIELD factsheet, BOC/501345/Arg_Rev3/CST/0322', u: 'https://www.bocgases.co.uk/files/Argoshield_factsheet_uk.pdf' },
    bocalu: { t: 'BOC (UK) ALUSHIELD factsheet, BOC/501345/Alu_Rev2/CST/0923', u: 'https://www.bocgases.co.uk/files/Alushield_factsheet_uk.pdf' },
    boccyl: { t: 'BOC (UK) Industrial Gas Cylinder Identification Chart', u: 'https://www.bocgases.co.uk/files/industrial_gas_cylinder_data_chart.pdf' },
    esab4600: { t: 'ESAB OK 46.00 product data sheet (E6013)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_4600_PDS.pdf' },
    esab4800: { t: 'ESAB OK 48.00 product data sheet (E7018)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_4800_PDS.pdf' },
    esab5370: { t: 'ESAB OK 53.70 product data sheet (E7016-1)', u: 'https://www.cigweld.com.au/wp-content/uploads/ESAB-OK-53.70-PDS-V1-2024.pdf' },
    esab6130: { t: 'ESAB OK 61.30 product data sheet (E308L-17)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_6130_PDS.pdf' },
    esab6330: { t: 'ESAB OK 63.30 product data sheet (E316L-17)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_6330_PDS.pdf' },
    esab1250: { t: 'ESAB OK AristoRod 12.50 product data sheet (ER70S-6)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_AristoRod_1250_PDS.pdf' },
    esab308: { t: 'ESAB OK Autrod 308LSi product data sheet (ER308LSi)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_Autrod_308LSi_PDS.pdf' },
    esab316: { t: 'ESAB OK Autrod 316LSi product data sheet (ER316LSi)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_Autrod_316LSi_PDS.pdf' },
    esab4043: { t: 'ESAB OK Autrod 4043 product data sheet (ER4043)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_Autrod_4043_PDS.pdf' },
    esab5356: { t: 'ESAB OK Autrod 5356 product data sheet (ER5356)', u: 'https://www.elmdale.co.uk/files/ESAB_OK_Autrod_5356_PDS.pdf' },
    hobart7018: { t: 'Hobart 7018 XLM data sheet: "Reduce optimum amperage by 15% when welding out of position"', u: 'https://www.hobartbrothers.com/wp-content/uploads/hobart-catalog/datasheets/7018XLM.pdf' },
    esabangle: { t: 'ESAB University, "The art and science of stick electrode angle control" (vertical-up: reduce amperage about 10% from flat)', u: 'https://esab.com/ae/mea_en/esab-university/articles/the-art-and-science-of-stick-electrode-angle-control/' },
    millertig: { t: 'Miller GTAW (TIG) handbook, 4-2 selecting a tungsten electrode', u: 'https://manuals.chudov.com/Miller/Miller-TIG-Handbook.pdf' },
    iso6848: { t: 'ISO 6848:2015 Tungsten electrodes for inert gas shielded arc welding — Table 1 colour codes (iTeh public preview)', u: 'https://cdn.standards.iteh.ai/samples/64570/43db3455534840b9984f579e428d858d/ISO-6848-2015.pdf' },
    hsewl3: { t: 'HSE COSHH essentials WL3: Welding fume control', u: 'https://www.hse.gov.uk/pubns/guidance/wl3.pdf' },
    hserisks: { t: 'HSE: Health risks from welding', u: 'https://www.hse.gov.uk/welding/health-risks-welding.htm' },
    hsectl: { t: 'HSE: Controlling the risks from welding', u: 'https://www.hse.gov.uk/welding/welding-controls.htm' },
    hse668: { t: 'HSE 668/25 Personal protective equipment for welding and allied processes, Appendix 5 optical filters (see BS EN 169 / BS EN 379)', u: 'https://www.cambridgesafety.co.uk/wp-content/uploads/2018/02/weldingppe.pdf' },
    aga: { t: 'American Galvanizers Association: Welding galvanized steel', u: 'https://galvanizeit.org/design-and-fabrication/fabrication-considerations/welding/welding-galvanized-steel' },
    twih2: { t: 'TWI Job Knowledge: Defects — hydrogen cracks in steels, prevention and best practice', u: 'https://www.twi-global.com/technical-knowledge/job-knowledge/defects-hydrogen-cracks-in-steels-prevention-and-best-practice-046' },
    twice: { t: 'TWI FAQ: Carbon equivalent formulae in relation to hydrogen cracking (IIW CE as used in EN 1011-2)', u: 'https://www.twi-global.com/technical-knowledge/faqs/faq-what-is-the-difference-between-the-various-carbon-equivalent-formulae-used-in-relation-to-hydrogen-cracking' },
    wermac: { t: 'Wermac: Calculation method for the carbon equivalent of steel (CE IIW formula)', u: 'https://www.wermac.org/others/welding_calc_steel.html' },
    twicmn: { t: 'TWI Job Knowledge: Weldability of materials — carbon manganese and low alloy steels', u: 'https://www.twi-global.com/technical-knowledge/job-knowledge/weldability-of-materials-carbon-manganese-and-low-alloy-steels-019' },
    twimig: { t: 'TWI Job Knowledge: Equipment for MIG welding', u: 'https://www.twi-global.com/technical-knowledge/job-knowledge/equipment-for-mig-welding-015' },
    twicons: { t: 'TWI Job Knowledge: Welding consumables part 3 (EN ISO 2560 and AWS A5.1 electrode classification)', u: 'https://www.twi-global.com/technical-knowledge/job-knowledge/welding-consumables-part-3-084' },
    hobartcls: { t: 'Hobart Brothers: Basics of AWS filler metal and stick electrode classification', u: 'https://www.hobartbrothers.com/resources/technical-articles/electrode-classification/' },
    esat: { t: 'E. Kostak (IWE): How to read a welding wire spool label — G 42 4 M21 3Si1 (EN ISO 14341-A)', u: 'https://esatkostak.com/en/how-to-read-welding-wire-spool-label/' },
    metalary: { t: 'Metalary: ISO 14175 shielding gas classification table', u: 'https://metalary.app/en/references/shielding-gases-iso-14175' },
    iso14175: { t: 'ISO 14175:2008 Shielding gases — classification examples (iTeh public preview)', u: 'https://cdn.standards.iteh.ai/samples/39569/bbf13bcb1fe84666b65b7ca3a7dd9800/ISO-14175-2008.pdf' },
    twisym: { t: 'TWI Job Knowledge: A review of the application of weld symbols on drawings', u: 'https://www.twi-global.com/technical-knowledge/job-knowledge/weld-symbols' },
    iso4063: { t: 'ISO 4063:2023 Welding — nomenclature of processes and reference numbers (iTeh public preview)', u: 'https://cdn.standards.iteh.ai/samples/75108/1efa2a2198b64f12b224136d7035f34b/ISO-4063-2023.pdf' },
    swg: { t: 'Standard Wire Gauge (Imperial, 1883 Order in Council) table — Wikipedia', u: 'https://en.wikipedia.org/wiki/Standard_wire_gauge' },
    nist: { t: 'NIST SP 811 Appendix B and the 1959 international inch and pound: 1 in = 25.4 mm, 1 lb = 0.45359237 kg, g = 9.80665 m/s², 1 bar = 100 000 Pa (exact definitions)', u: 'https://www.nist.gov/pml/special-publication-811' },
  };

  /* ---------------- MIG/MAG solid wire ----------------
   * t = [min,max] mm, pos: 'all' | 'hv' (horizontal / vertical) | 'h' (horizontal only, as printed)
   * w = wire mm [min,max], wfs m/min, v volts, a amps, flow l/min, travel mm/min, tr transfer (only where the table says)
   */
  const MIG = {
    steel: [
      { src: 'boc180', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [1, 1.6], pos: 'hv', w: [0.8, 0.9], a: [45, 80], v: [14, 16], wfs: [3.5, 5.0], flow: 15, travel: [350, 500] },
      { src: 'boc180', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [2, 2], pos: 'hv', w: [0.8, 0.9], a: [60, 100], v: [16, 17], wfs: [4.0, 7.0], flow: 15, travel: [350, 500] },
      { src: 'boc180', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [3, 3], pos: 'hv', w: [0.8, 0.9], a: [80, 120], v: [16, 18], wfs: [4.0, 7.0], flow: 15, travel: [320, 500] },
      { src: 'boc180', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [4, 4], pos: 'hv', w: [0.9, 1.0], a: [80, 150], v: [16, 18], wfs: [4.0, 7.0], flow: 15, travel: [280, 450] },
      { src: 'boc180', gas: 'Argoshield Light (BOC Australia)', tr: 'spray', t: [3, 3], pos: 'h', w: [0.8, 0.8], a: [160, 180], v: [23, 25], wfs: [7.5, 9.0], flow: 15, travel: [800, 1000] },
      { src: 'boc425', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [1, 1.6], pos: 'all', w: [0.8, 0.8], a: [50, 80], v: [14, 16], wfs: [6, 8], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [3, 3], pos: 'all', w: [0.9, 0.9], a: [100, 140], v: [16, 18], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Light (BOC Australia)', tr: 'dip', t: [6, 6], pos: 'all', w: [0.9, 0.9], a: [140, 180], v: [19, 21], wfs: [12, 14], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Light (BOC Australia)', tr: 'spray', t: [6, 6], pos: 'h', w: [0.9, 0.9], a: [140, 180], v: [21, 22], wfs: [12, 14], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Light (BOC Australia)', tr: 'spray', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [180, 220], v: [23, 25], wfs: [13, 15], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [3, 3], pos: 'all', w: [0.9, 0.9], a: [100, 140], v: [16, 18], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [6, 6], pos: 'all', w: [0.9, 0.9], a: [130, 170], v: [17, 19], wfs: [11, 13], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [10, 10], pos: 'all', w: [0.9, 0.9], a: [150, 180], v: [18, 20], wfs: [12, 14], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'spray', t: [6, 6], pos: 'h', w: [0.9, 0.9], a: [150, 200], v: [24, 26], wfs: [12, 14], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'spray', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [200, 250], v: [23, 26], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Argoshield Universal (BOC Australia)', tr: 'spray', t: [12, 12], pos: 'h', w: [1.2, 1.2], a: [230, 260], v: [24, 27], wfs: [9, 11], flow: 15 },
      { src: 'boc250c', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [4, 4], pos: 'hv', w: [0.9, 1.0], a: [120, 160], v: [17, 19], wfs: [4.0, 5.2], flow: 15 },
      { src: 'boc250c', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [6, 6], pos: 'hv', w: [0.9, 1.0], a: [140, 160], v: [17, 18], wfs: [4.0, 5.0], flow: 15 },
      { src: 'boc250c', gas: 'Argoshield Universal (BOC Australia)', tr: 'dip', t: [8, 8], pos: 'hv', w: [1.2, 1.2], a: [140, 160], v: [17, 18], wfs: [3.2, 4.0], flow: 15 },
    ],
    stainless: [
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [1, 1.6], pos: 'all', w: [0.9, 0.9], a: [50, 70], v: [14, 16], wfs: [5, 7], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [2, 2], pos: 'all', w: [0.9, 0.9], a: [60, 80], v: [15, 17], wfs: [6, 8], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [3, 3], pos: 'h', w: [1.2, 1.2], a: [160, 200], v: [17, 19], wfs: [6, 8], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [6, 6], pos: 'h', w: [1.2, 1.2], a: [170, 220], v: [19, 21], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [170, 220], v: [19, 21], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Light (BOC Australia)', t: [10, 10], pos: 'h', w: [1.2, 1.2], a: [240, 280], v: [19, 21], wfs: [10, 12], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [1, 1.6], pos: 'all', w: [0.9, 0.9], a: [50, 70], v: [14, 16], wfs: [5, 7], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [2, 2], pos: 'all', w: [0.9, 0.9], a: [90, 120], v: [16, 18], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [3, 3], pos: 'h', w: [1.2, 1.2], a: [160, 200], v: [16, 18], wfs: [6, 8], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [6, 6], pos: 'h', w: [1.2, 1.2], a: [190, 240], v: [21, 23], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [190, 240], v: [21, 23], wfs: [8, 10], flow: 15 },
      { src: 'boc425', gas: 'Stainshield Heavy (BOC Australia)', t: [10, 10], pos: 'h', w: [1.2, 1.2], a: [240, 280], v: [23, 25], wfs: [10, 12], flow: 15 },
      { src: 'boc180', gas: 'Stainshield (BOC Australia)', tr: 'dip', t: [4, 4], pos: 'hv', w: [0.9, 1.0], a: [100, 125], v: [17, 19], wfs: [5.0, 6.5], flow: 15, travel: [400, 600] },
      { src: 'boc180', gas: 'Stainshield (BOC Australia)', tr: 'dip', t: [6, 6], pos: 'hv', w: [0.9, 1.0], a: [120, 150], v: [18, 20], wfs: [6.0, 7.5], flow: 15, travel: [280, 500] },
      { src: 'boc180', gas: 'Stainshield (BOC Australia)', tr: 'dip', t: [8, 8], pos: 'hv', w: [0.9, 1.0], a: [120, 150], v: [18, 20], wfs: [6.0, 8.0], flow: 18, travel: [280, 450] },
      { src: 'boc250c', gas: 'Stainshield (BOC Australia)', tr: 'spray', t: [4, 4], pos: 'h', w: [1.0, 1.0], a: [180, 220], v: [24, 28], wfs: [7.0, 9.0], flow: 18 },
      { src: 'boc250c', gas: 'Stainshield (BOC Australia)', tr: 'spray', t: [6, 6], pos: 'h', w: [1.2, 1.2], a: [260, 280], v: [26, 30], wfs: [8.0, 10.0], flow: 18 },
      { src: 'boc250c', gas: 'Stainshield (BOC Australia)', tr: 'spray', t: [10, 10], pos: 'h', w: [1.2, 1.2], a: [260, 310], v: [28, 32], wfs: [9.0, 11.0], flow: 18 },
    ],
    alu: [
      { src: 'boc425', gas: 'Argon (pure)', t: [1, 1.6], pos: 'all', w: [1.0, 1.0], a: [60, 80], v: [15, 17], wfs: [7, 9], flow: 15 },
      { src: 'boc425', gas: 'Argon (pure)', t: [2, 2.5], pos: 'all', w: [1.0, 1.0], a: [100, 130], v: [15, 17], wfs: [9, 11], flow: 15 },
      { src: 'boc425', gas: 'Argon (pure)', t: [3, 3], pos: 'h', w: [1.2, 1.2], a: [110, 140], v: [15, 17], wfs: [9, 11], flow: 15 },
      { src: 'boc425', gas: 'Argon (pure)', t: [6, 6], pos: 'h', w: [1.2, 1.2], a: [130, 160], v: [19, 21], wfs: [10, 12], flow: 15 },
      { src: 'boc425', gas: 'Argon (pure)', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [130, 160], v: [19, 21], wfs: [10, 12], flow: 15 },
      { src: 'boc425', gas: 'Argon (pure)', t: [10, 10], pos: 'h', w: [1.2, 1.2], a: [170, 200], v: [20, 22], wfs: [13, 15], flow: 15 },
      { src: 'boc425', gas: 'Alushield Light (Ar + 30% He)', tr: 'spray', t: [3, 3], pos: 'h', w: [1.2, 1.2], a: [120, 160], v: [15, 17], wfs: [10, 12], flow: 15 },
      { src: 'boc425', gas: 'Alushield Light (Ar + 30% He)', tr: 'spray', t: [6, 6], pos: 'h', w: [1.2, 1.2], a: [150, 170], v: [18, 20], wfs: [11, 13], flow: 15 },
      { src: 'boc425', gas: 'Alushield Light (Ar + 30% He)', tr: 'spray', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [180, 220], v: [20, 22], wfs: [14, 16], flow: 15 },
      { src: 'boc425', gas: 'Alushield Light (Ar + 30% He)', tr: 'spray', t: [10, 10], pos: 'h', w: [1.2, 1.2], a: [180, 220], v: [20, 22], wfs: [14, 16], flow: 15 },
      { src: 'boc250c', gas: 'Argon (pure)', t: [4, 4], pos: 'h', w: [1.2, 1.2], a: [160, 180], v: [21, 23], wfs: [8.0, 9.0], flow: 18 },
      { src: 'boc250c', gas: 'Argon (pure)', t: [5, 5], pos: 'h', w: [1.2, 1.2], a: [210, 220], v: [22, 24], wfs: [10.0, 10.6], flow: 18 },
      { src: 'boc250c', gas: 'Argon (pure)', t: [8, 8], pos: 'h', w: [1.2, 1.2], a: [215, 225], v: [22.5, 24.5], wfs: [10.2, 10.8], flow: 18 },
    ],
  };

  /* ---------------- TIG ---------------- */
  const TIG = {
    steel: {
      src: 'boctig', current: 'DC electrode negative (DC−)', gas: 'Argon', filler: 'ER70S-6', note: 'BOC: position downhand. BOC publishes carbon-steel TIG rows only up to 2 mm and says TIG is mainly used on carbon steel for sheet, small parts and root runs.',
      rows: [
        { t: [0.8, 0.8], joint: 'fillet', tung: '1.6', fill: '1.5', a: [70, 70], speedCm: 30, flow: [5, 5] },
        { t: [1, 1], joint: 'fillet', tung: '1.6', fill: '1.5', a: [90, 90], speedCm: 30, flow: [5, 5] },
        { t: [1.5, 1.5], joint: 'fillet', tung: '1.6', fill: '2', a: [110, 110], speedCm: 30, flow: [6, 6] },
        { t: [2, 2], joint: 'fillet', tung: '2.4', fill: '2.5', a: [130, 130], speedCm: 25, flow: [6, 6] },
        { t: [1, 1], joint: 'butt', tung: '1.6', fill: '1.5', a: [80, 80], speedCm: 20, flow: [6, 6] },
        { t: [1.5, 1.5], joint: 'butt', tung: '1.6', fill: '2', a: [120, 120], speedCm: 20, flow: [7, 7] },
        { t: [2, 2], joint: 'butt', tung: '2.4', fill: '2.5', a: [140, 140], speedCm: 20, flow: [7, 7] },
      ],
    },
    stainless: {
      src: 'boctig', current: 'DC electrode negative (DC−)', gas: 'Argon (see the Gas tab for argon/hydrogen and argon/helium options)', filler: 'matching austenitic filler (e.g. 308L / 316L)', note: 'BOC general welding parameters for stainless steel. Joint type and position are not stated.',
      rows: [
        { t: [1, 1], tung: '1.0', fill: '1', a: [30, 60], flow: [3, 4] },
        { t: [1.5, 1.5], tung: '1.6', fill: '1.5', a: [70, 100], flow: [3, 4] },
        { t: [2, 2], tung: '1.6', fill: '1.5–2.0', a: [90, 110], flow: [4, 4] },
        { t: [3, 3], tung: '1.6–2.4', fill: '2.0–3.0', a: [120, 150], flow: [4, 5] },
        { t: [5, 5], tung: '2.4–3.2', fill: '3.0–4.0', a: [190, 250], flow: [4, 6] },
        { t: [6, 6], tung: '3.2–4.0', fill: '4.0–6.0', a: [220, 340], flow: [5, 6] },
        { t: [8, 8], tung: '4.0', fill: '4.0–6.0', a: [300, 360], flow: [5, 6] },
        { t: [12, 12], tung: '4.8–6.4', fill: '4.0–6.0', a: [350, 450], flow: [5, 7] },
      ],
    },
    alu: {
      src: 'boctig', current: 'AC', gas: 'Argon', filler: '4043 or 5356 type (see Decoder)', note: 'BOC aluminium table: AC, downhand, pure aluminium. The travel-speed row is printed as "mm/min" with values 8–26; that unit looks wrong, so it is shown as printed with ⚠.',
      rows: [
        { t: [1, 1], joint: 'butt', prep: 'Square butt', tung: '1.6', fill: '1.6', a: [75, 75], speedPrinted: 26, flow: [5, 5] },
        { t: [2, 2], joint: 'butt', prep: 'Square butt', tung: '1.6', fill: '3.2', a: [110, 110], speedPrinted: 21, flow: [6, 6] },
        { t: [3, 3], joint: 'butt', prep: 'Square butt', tung: '2.4', fill: '3.2', a: [125, 125], speedPrinted: 17, flow: [6, 6] },
        { t: [4, 4], joint: 'butt', prep: 'Square butt', tung: '2.4', fill: '3.2', a: [160, 160], speedPrinted: 15, flow: [8, 8] },
        { t: [5, 5], joint: 'butt', prep: 'Square butt', tung: '2.4', fill: '3.2', a: [185, 185], speedPrinted: 14, flow: [10, 10] },
        { t: [5, 5], joint: 'butt', prep: 'V-butt (70°)', tung: '3.2', fill: '3.2', a: [165, 165], speedPrinted: 14, flow: [12, 12] },
        { t: [6, 6], joint: 'butt', prep: 'Square butt', tung: '3.2', fill: '3.2', a: [210, 210], speedPrinted: 8, flow: [12, 12] },
        { t: [6, 6], joint: 'butt', prep: 'V-butt (70°)', tung: '3.2', fill: '3.2', a: [185, 185], speedPrinted: 10, flow: [12, 12] },
      ],
    },
  };

  /* ---------------- MMA ---------------- */
  const MMA = {
    // BOC 12.4 "Recommended electrode sizes" (maximum recommended diameter). 3.15 mm is printed; the 3.2 mm electrode is the sold size.
    sizeByThickness: { src: 'boc425', rows: [
      { t: [0, 1.5], d: 2.0 }, { t: [1.5, 2.0], d: 2.5 }, { t: [2.0, 5.0], d: 3.2, printed: '3.15' }, { t: [5.0, 8.0], d: 4.0 },
    ] },
    // BOC TIG manual 18.6 fillet weld data: above 8 mm plate BOC lists 4.0 mm electrodes (multi-run for large fillets).
    fillet: { src: 'boctig', rows: [
      { leg: 5.0, throat: 3.5, plate: '5.0–6.3', d: 3.2 }, { leg: 6.3, throat: 4.5, plate: '6.3–12', d: 4.0 },
      { leg: 8.0, throat: 5.5, plate: '8.0–12 & over', d: 4.0 }, { leg: 10.0, throat: 7.0, plate: '10 & over', d: 4.0 },
    ], note: 'BOC: the largest fillet to try in one pass with a large electrode is 8.0 mm; bigger legs need multi-run fillets.' },
    electrodes: [
      { id: 'e6013', aws: 'E6013', en: 'EN ISO 2560-A: E 38 0 RC 11', product: 'ESAB OK 46.00', src: 'esab4600', current: 'AC, DC+ or DC−', mats: ['steel', 'galv'],
        use: 'Rutile, easy to strike and restrike, all positions including vertical down; tolerant of rust and surface contamination.',
        sizes: { 1.6: [30, 60, 26], 2.0: [50, 70, 25], 2.5: [60, 100, 22], 3.2: [80, 150, 22], 4.0: [100, 200, 26], 5.0: [150, 290, 24] } },
      { id: 'sm13', aws: 'E6013', en: '', product: 'BOC Smootharc 13', src: 'boc425', current: 'AC or DC', mats: ['steel', 'galv'],
        use: 'BOC: general structural and sheet-metal work in all positions including vertical down.',
        sizes: { 2.5: [60, 95], 3.2: [110, 130], 4.0: [140, 165], 5.0: [170, 260] } },
      { id: 'e7018', aws: 'E7018 H4 R', en: 'EN ISO 2560-A: E 42 4 B 42 H5', product: 'ESAB OK 48.00', src: 'esab4800', current: 'DC+ (DC−)', mats: ['steel', 'galv'],
        use: 'Basic low-hydrogen electrode for carbon and carbon-manganese steels; BOC lists E7018-1 for pressure work and high-integrity welds.',
        sizes: { 1.6: [30, 55, 24], 2.0: [55, 80, 22], 2.5: [70, 110, 24], 3.2: [90, 140, 23], 4.0: [120, 190, 24], 5.0: [190, 260, 24], 6.0: [220, 340, 26] } },
      { id: 'e7016', aws: 'E7016-1', en: 'EN ISO 2560-A: E 42 5 B 12 H5', product: 'ESAB OK 53.70', src: 'esab5370', current: 'AC, DC+ (DC−)', mats: ['steel', 'galv'],
        use: 'Low-hydrogen AC/DC electrode for one-side welding of pipes and general structures; all positions, good root penetration.',
        sizes: { 2.0: [50, 90, 27], 2.5: [60, 85, 26], 3.2: [80, 130, 24], 4.0: [115, 190, 24], 5.0: [150, 250, 24] } },
      { id: 'e308l', aws: 'E308L-17', en: 'EN ISO 3581-A: E 19 9 L R 1 2', product: 'ESAB OK 61.30', src: 'esab6130', current: 'DC+, AC', mats: ['stainless'],
        use: 'Extra-low-carbon electrode for 19 Cr 10 Ni type stainless (304/304L family).',
        sizes: { 1.6: [35, 45, 27], 2.0: [35, 65, 29], 2.5: [50, 90, 31], 3.2: [70, 130, 31], 4.0: [90, 180, 32], 5.0: [140, 250, 33] } },
      { id: 'e316l', aws: 'E316L-17', en: 'EN ISO 3581-A: E 19 12 3 L R 1 2', product: 'ESAB OK 63.30', src: 'esab6330', current: 'DC+, AC', mats: ['stainless'],
        use: 'Low-carbon molybdenum-bearing electrode for 316/316L type stainless.',
        sizes: { 1.6: [30, 45, 29], 2.0: [45, 65, 29], 2.5: [45, 90, 29], 3.2: [60, 125, 30], 4.0: [70, 190, 32], 5.0: [100, 280, 32] } },
    ],
    travel: { src: 'boctig', mmMin: [125, 375], note: 'BOC: correct travel speed for normal MMA work is roughly 125–375 mm per minute, depending on electrode size, run size and amperage.' },
    runLength: { src: 'boctig', rows: [{ d: 2.5, len: 350, run: [100, 225] }, { d: 3.2, len: 350, run: [125, 225] }, { d: 4.0, len: 350, run: [175, 300] }], note: 'Run length per electrode, BOC Smootharc 13, downhand.' },
    arc: { src: 'boc425', note: 'BOC: for downhand welding the arc length should be no greater than the core-wire diameter; overhead needs a very short arc. Optimum current is about the middle of the range on the electrode packet.' },
    positionRule: { pct: [10, 15], srcs: ['esabangle', 'hobart7018'], note: 'Vertical-up and overhead: reduce current about 10% (ESAB) to 15% (Hobart) from the flat-position setting.' },
    bigElectrode: { src: 'boc425', note: 'BOC: electrodes larger than 4.0 mm are not generally used for vertical or overhead butt welds.' },
  };

  const JOINTS = { src: 'boctig', butt: [
    'Square butt: edges not prepared but set slightly apart; suitable for plate up to 6 mm.',
    'Single V butt: commonly used up to 16 mm, and on thicker metal where only one side can be reached.',
    'Double V butt: 12 mm and over when both sides can be welded; less weld metal and less distortion than a single V.',
    'Single U: an alternative to a single V on thick plate, most suitable over 40 mm (needs machining).',
    'Horizontal butt: lower plate bevelled about 15°, upper 45° (60° included) so the lower plate holds the pool.',
    'Single V, single U and square butts should have a backing run on the underside; otherwise BOC says 50% may be deducted from the permissible working stress.',
  ], fillet: [
    'Parts clean, close-fitting, with square edges; remove any "false cut" on sheared plate.',
    'Corner joints: a 1.0–2.5 mm gap helps root penetration; keep any overlap to a minimum (1.0–2.5 mm).',
    'Lap joints: overlap not less than five times the thickness of the thinner part.',
  ] };

  /* ---------------- Galvanised ---------------- */
  const GALV = {
    hazard: [
      { s: 'hserisks', x: 'HSE: metal fume fever (flu-like symptoms starting a few hours after exposure) is usually linked to welding or hot work on galvanised metal.' },
      { s: 'hserisks', x: 'HSE: IARC classes all welding fume, including mild steel fume, as a Group 1 carcinogen (2019).' },
      { s: 'hsewl3', x: 'HSE WL3: remove grease and all surface coatings before welding. Regular or high-intensity MMA/MIG/MAG welding needs LEV (on-torch or a capture hood at the arc), with RPE considered as well; sporadic welding still needs LEV where reasonably practicable, otherwise good general ventilation and RPE.' },
      { s: 'hsectl', x: 'HSE: capturing fume at source is the most effective control; filter LEV air that discharges back into the work area.' },
      { s: 'aga', x: 'AGA: grind the zinc back 1–4 in (2.5–10 cm) either side of the weld and on both sides of the piece (AWS D19.0 asks for welds on zinc-free areas).' },
    ],
    technique: [
      { s: 'aga', x: 'MIG: travel slower than on bare steel so the zinc burns off ahead of the pool; more current may be needed for thick coatings.' },
      { s: 'aga', x: 'Penetration is reduced, so butt welds need larger gaps; a slight side-to-side torch motion gives even penetration.' },
      { s: 'aga', x: 'Spatter increases with CO₂ shielding gas, in proportion to the zinc thickness (worse on hot-dip than sheet).' },
      { s: 'aga', x: 'MMA: weld slower than normal with a whipping action (forward ahead of the pool, then back) so the zinc burns off; short arc; avoid weaving and keep heat input low.' },
    ],
  };

  /* ---------------- Gas guide ---------------- */
  const GAS = {
    mig: {
      steel: [
        { gas: 'Argoshield Light', mix: 'Ar + 5% CO₂ + 2% O₂', iso: 'M14', range: '0.6–4 mm', why: 'For thinner material. Oxygen steadies the arc and keeps spatter low (good before painting); faster travel and low heat input cut distortion. Can give lack of sidewall fusion and inter-run porosity on thick work.', s: ['bocsg', 'bocarg'] },
        { gas: 'Argoshield Universal', mix: 'Ar + 12% CO₂ + 2% O₂', iso: 'M24', range: '4–8 mm', why: 'General purpose: smooth flat welds, good penetration and sidewall fusion, low spatter, high travel speeds over a wide range of settings.', s: ['bocsg', 'bocarg'] },
        { gas: 'Argoshield Heavy', mix: 'Ar + 20% CO₂ + 2% O₂', iso: 'M26', range: '8–12+ mm', why: 'Thicker material where strength matters: good penetration and sidewall fusion. Oxygen lowers surface tension, so less reinforcement and undercut.', s: ['bocsg', 'bocarg'] },
        { gas: 'Specshield 20% CO₂', mix: 'Ar + 20% CO₂', iso: 'M21', range: '4–12+ mm', why: 'Very good penetration on thick work and copes with oil, moisture and rust. More spatter and slag islands; easier to burn through sheet.', s: ['bocsg', 'metalary'] },
        { gas: 'Carbon dioxide', mix: '100% CO₂', iso: 'C1', range: '—', why: 'ESAB lists pure CO₂ as an approved gas for ER70S-6 wire (OK AristoRod 12.50), as well as M20 and M21 mixes.', s: ['esab1250'] },
      ],
      stainless: [
        { gas: 'Specshield 2.5% CO₂', mix: 'Ar + 2.5% CO₂', iso: 'M12', range: '1–8 mm', why: 'General-purpose stainless MIG gas: good wetting, smooth welds with little spatter and low surface oxidation, so less pickling. Works in dip, pulse and spray.', s: ['bocsg', 'metalary'] },
        { gas: 'Stainshield Light / Universal / Heavy', mix: 'Ar + He + CO₂ (BOC does not print the percentages here)', iso: '—', range: 'Light 1–5, Universal 1–12, Heavy 3–15+ mm', why: 'Helium mixes: Light suits dip and pulse in all positions; Universal gives good toughness, corrosion resistance and penetration; Heavy is for spray and pulse on thicker work.', s: ['bocsg'] },
        { gas: 'Rule for L-grade wire', mix: 'CO₂ ≤ about 3%', iso: 'M12 / M13', range: '', why: 'Carbon pick-up limits CO₂ to about 3% for low-carbon ("L") stainless. ESAB lists M12 (Ar + 0.5–5% CO₂) and M13 (Ar + 0.5–3% O₂) for 308LSi and 316LSi wire.', s: ['bocsg', 'esab308', 'esab316', 'metalary'] },
      ],
      alu: [
        { gas: 'Pureshield argon', mix: '100% Ar', iso: 'I1', range: 'MIG 1–4 mm', why: 'Best for thin sections. On thicker sections MIG with argon can give high reinforcement, poor fusion and porosity.', s: ['bocsg'] },
        { gas: 'Alushield Light', mix: 'Ar + 30% He', iso: 'I3', range: 'MIG 1–6 mm', why: 'Better fusion, penetration and gap bridging than argon (less burn-through) and less porosity.', s: ['bocsg', 'bocalu'] },
        { gas: 'Alushield Universal', mix: 'Ar + 50% He', iso: 'I3', range: 'MIG 3–10 mm', why: 'More fluid pool for thicker parts; little or no preheat needed on thicker aluminium.', s: ['bocsg', 'bocalu'] },
        { gas: 'Alushield Heavy', mix: 'Ar + 75% He (factsheet) ⚠ the brochure says 70% He', iso: 'I3', range: 'MIG 6–12+ mm', why: 'Mostly automatic welding of thick sections; very fluid pool, excellent fusion and penetration.', flag: true, s: ['bocalu', 'bocsg'] },
        { gas: 'Inert only', mix: '', iso: 'I1 / I3', range: '', why: 'Only inert gases are suitable as the main gas for aluminium. ESAB lists I1 and I3 for 4043 and 5356 wire.', s: ['bocsg', 'esab4043', 'esab5356'] },
      ],
      galv: [
        { gas: 'As for mild steel', mix: 'Argoshield range', iso: 'M14 / M24 / M26', range: 'by thickness', why: 'Use the mild-steel gases. AGA notes spatter rises when galvanised steel is welded under CO₂, and in proportion to the zinc thickness.', s: ['aga', 'bocsg'] },
      ],
    },
    tig: {
      steel: [
        { gas: 'Pureshield argon', mix: '100% Ar', iso: 'I1', range: '0–8 mm', why: 'The most common TIG gas for carbon and low-alloy steel: easy arc starts, but slow welding. Only inert or reducing gases are used, as oxidising gases damage the tungsten.', s: ['bocsg', 'boctig'] },
        { gas: 'Alushield Light / Universal', mix: 'Ar + 30% / 50% He', iso: 'I3', range: '1.6–10+ / 3–10+ mm', why: 'Helium makes the pool more fluid, with better penetration, fusion and speed. Use the higher-helium mix on thicker sections.', s: ['bocsg'] },
      ],
      stainless: [
        { gas: 'Pureshield argon', mix: '100% Ar', iso: 'I1', range: '0–3 mm', why: 'Simplest gas, suits every grade with a clean arc. The arc is relatively cold, so fusion and porosity problems grow with thickness.', s: ['bocsg'] },
        { gas: 'Stainshield TIG', mix: 'Ar + H₂', iso: 'R1', range: '0–8 mm, austenitic only', why: 'BOC’s preferred gas for manual TIG of austenitic stainless: fluid pool, clean bright weld. Hydrogen mixes suit austenitic grades only.', s: ['bocsg'] },
        { gas: 'Specshield 5% H₂', mix: 'Ar + 5% H₂', iso: 'R1', range: '1–10+ mm, austenitic only', why: 'More hydrogen for thicker joints; best suited to automatic TIG.', s: ['bocsg', 'iso14175'] },
        { gas: 'Alushield Light / Universal', mix: 'Ar + 30% / 50% He', iso: 'I3', range: '0–10 / 3–10+ mm', why: 'All grades of stainless, with better speed and penetration than argon.', s: ['bocsg'] },
        { gas: 'Specshield 2.5% N₂', mix: 'Ar + 2.5% N₂', iso: '—', range: '0–10 mm, duplex', why: 'For duplex stainless: nitrogen balances the weld microstructure and improves pitting resistance.', s: ['bocsg'] },
        { gas: 'Back purge', mix: 'inert gas', iso: '', range: 'pipe and sealed roots', why: 'BOC: pipe welds need an inert-gas purge inside to stop the underside oxidising; purging can also protect plate roots.', s: ['boctig'] },
      ],
      alu: [
        { gas: 'Pureshield argon', mix: '100% Ar', iso: 'I1', range: 'TIG 0–3 mm', why: 'Thin sections. AC is the usual TIG current for aluminium: the positive half-cycle cleans the oxide film.', s: ['bocsg', 'boctig'] },
        { gas: 'Alushield Light', mix: 'Ar + 30% He', iso: 'I3', range: 'TIG 1–6 mm', why: 'Better fusion, penetration and gap bridging; less porosity.', s: ['bocsg'] },
        { gas: 'Alushield Universal', mix: 'Ar + 50% He', iso: 'I3', range: 'TIG 3–9 mm', why: 'Hotter, more fluid pool for thicker sections.', s: ['bocsg'] },
        { gas: 'Alushield Heavy', mix: 'Ar + 75% He (factsheet) ⚠ the brochure says 70% He', iso: 'I3', range: 'TIG 6–12+ mm', why: 'Automatic TIG of thick sections.', flag: true, s: ['bocalu', 'bocsg'] },
      ],
      galv: [],
    },
    flow: {
      mig: [
        { s: 'boc425', x: 'BOC parameter tables use 15 l/min for most MIG rows, and 18 l/min for some thicker stainless and aluminium rows (BOC 180 / 250C).' },
        { s: 'twimig', x: 'TWI: gas flow is set by the nozzle diameter and the torch-to-work distance, and is typically 10–30 l/min.' },
        { s: 'twimig', x: 'Clean the nozzle regularly; spatter build-up in the nozzle causes porosity.' },
        { s: 'boc250c', x: 'Porosity or poor cover can come from leaking hoses or fittings (air drawn into the gas), a blocked gas distributor, a nozzle that is too big or too small, or an empty or closed cylinder.' },
        { s: 'twicmn', x: 'Protect the arc from draughts when using gas-shielded processes.' },
      ],
      tig: [
        { s: 'boctig', x: 'BOC TIG tables use 3–12 l/min and raise the flow with thickness and current, e.g. aluminium 5 l/min at 1 mm (75 A) up to 12 l/min at 6 mm.' },
        { s: 'millertig', x: 'Miller: typical argon flow is 15–35 cfh (about 7–16.5 l/min).' },
        { s: 'boc425', x: 'Tungsten stick-out: about 3 × diameter for general work; up to 6 × diameter only in draught-free areas.' },
        { s: 'twicmn', x: 'Protect the arc from draughts when using gas-shielded processes.' },
      ],
    },
    cylinders: [
      { gas: 'Argoshield Light', s: 'bocarg', sizes: { X: 2.42, G20: 6.20, E33: 10.23, W: 11.27, E50: 15.50 } },
      { gas: 'Argoshield Universal', s: 'bocarg', sizes: { X: 2.51, G20: 6.42, E33: 10.60, W: 11.71, E50: 16.60 } },
      { gas: 'Argoshield Heavy', s: 'bocarg', sizes: { E33: 11.09, W: 11.84, E50: 16.80 } },
      { gas: 'Pureshield argon', s: 'boccyl', sizes: { X: 2.36, G20: 6.06, W: 11.01, E50: 15.14 }, flagSizes: ['X'], flagNote: 'The chart prints 2.36 m³ under a combined X/V column.' },
      { gas: 'Alushield Light', s: 'bocalu', sizes: { L: 10.80 } },
      { gas: 'Alushield Universal', s: 'bocalu', sizes: { L: 10.38 } },
      { gas: 'Alushield Heavy', s: 'bocalu', sizes: { L: 10.38 } },
    ],
  };

  /* ---------------- Machines ---------------- */
  const MACHINES = [
    { id: 'paton-promig-250', preset: true, name: 'PATON ProMIG-250', src: 'paton',
      processes: ['mma', 'tigdc', 'mig'], amps: [12, 250], volts: [12, 28], wfs: [1.0, 16.0],
      wire: [0.6, 1.2], electrode: [1.6, 6.0], dutyFullA: 193,
      notes: [
        'DC machine: MMA, TIG (lift) and MIG/MAG. No AC output, so no AC TIG on aluminium.',
        'MMA and TIG current 12–250 A (1 A steps). MIG voltage 12.0–28.0 V (0.1 V steps).',
        'Wire feed 1.0–16.0 m/min in the MIG menu. ⚠ The technical table prints 2.0–16 m/min.',
        'Rated current 250 A, maximum operating current 335 A. Duty cycle 60% at 250 A, 100% at 193 A.',
        'Wire 0.6–1.2 mm; MMA electrodes 1.6–6.0 mm. MIG menu has a Steel / Alum wire-type setting and pulse mode.',
      ] },
  ];

  /* ---------------- Tungsten ---------------- */
  const TUNGSTEN = {
    iso: [ // ISO 6848:2015 Table 1 (colour as RGB value in the standard)
      { code: 'WP', oxide: 'none (pure)', pct: '—', colour: 'Green', rgb: '#008000' },
      { code: 'WCe20', oxide: 'CeO₂', pct: '1.8–2.2', colour: 'Grey', rgb: '#808080' },
      { code: 'WLa10', oxide: 'La₂O₃', pct: '0.8–1.2', colour: 'Black', rgb: '#000000' },
      { code: 'WLa15', oxide: 'La₂O₃', pct: '1.3–1.7', colour: 'Gold', rgb: '#FFD700' },
      { code: 'WLa20', oxide: 'La₂O₃', pct: '1.8–2.2', colour: 'Blue', rgb: '#0000FF' },
      { code: 'WTh10', oxide: 'ThO₂', pct: '0.8–1.2', colour: 'Yellow', rgb: '#FFFF00' },
      { code: 'WTh20', oxide: 'ThO₂', pct: '1.7–2.2', colour: 'Red', rgb: '#FF0000' },
      { code: 'WTh30', oxide: 'ThO₂', pct: '2.8–3.2', colour: 'Violet', rgb: '#EE82EE' },
      { code: 'WZr3', oxide: 'ZrO₂', pct: '0.15–0.50', colour: 'Brown', rgb: '#A52A2A' },
      { code: 'WZr8', oxide: 'ZrO₂', pct: '0.7–0.9', colour: 'White', rgb: '#FFFFFF' },
    ],
    choose: [
      { s: 'boc425', x: 'DC− on steel and stainless: thoriated, ceriated or lanthanated tungsten. BOC rates 2% lanthanated as lowest erosion, widest DC range and best DC arc starts.' },
      { s: 'boc425', x: 'Thoriated, ceriated and lanthanated tungstens do not ball as readily as pure or zirconiated, so they are mainly used on DC. On AC, thoriated and lanthanated often spit.' },
      { s: 'millertig', x: 'Miller: 2% ceriated is a non-radioactive substitute for AC and DC; 1.5% lanthanated also works on AC and DC.' },
      { s: 'boctig', x: 'BOC: thoriated was normal for stainless, but health concerns have moved users to ceriated or lanthanated.' },
    ],
    grind: [
      { s: 'boc425', x: 'Grind lengthways along the electrode, never round it. Leave a small flat on the point: its diameter sets the current it can carry.' },
      { s: 'boc425', x: 'Use a medium (60 grit or finer) aluminium oxide wheel. A larger included angle gives more penetration and a narrower bead.' },
      { s: 'millertig', x: 'Miller: grind on a fine-grit hard wheel kept only for tungsten, or the tungsten gets contaminated.' },
      { s: 'boc425', x: 'AC: form a ball by arcing on clean metal at low current, then increase current slowly to the ball size wanted (max ball about 1 × diameter).' },
    ],
    tip: { s: 'boc425', rows: [ // diameter, tip flat, included angle, current range
      { d: '1.0', flat: 0.125, ang: 12, a: [2, 15] }, { d: '1.0', flat: 0.25, ang: 20, a: [5, 30] },
      { d: '1.6', flat: 0.5, ang: 25, a: [8, 50] }, { d: '1.6', flat: 0.8, ang: 30, a: [10, 70] },
      { d: '2.3', flat: 0.8, ang: 35, a: [12, 90] }, { d: '2.3', flat: 1.1, ang: 45, a: [15, 150] },
      { d: '3.2', flat: 1.1, ang: 60, a: [20, 200] }, { d: '3.2', flat: 1.5, ang: 90, a: [25, 250] },
    ], note: 'BOC tip preparation guide (diameter printed as 2.3 mm).' },
    miller: { s: 'millertig', note: '2% thoriated (red band), argon. Composite of AWS and maker recommendations.', rows: [
      { inch: '1/16', mm: 1.6, dcen: [50, 160], dcep: [10, 20], ac: [50, 150], acBal: [60, 120] },
      { inch: '3/32', mm: 2.4, dcen: [135, 235], dcep: [15, 30], ac: [130, 250], acBal: [100, 180] },
      { inch: '1/8', mm: 3.2, dcen: [250, 400], dcep: [25, 40], ac: [225, 360], acBal: [160, 250] },
      { inch: '5/32', mm: 4.0, dcen: [400, 500], dcep: [40, 55], ac: [300, 450], acBal: [200, 320] },
      { inch: '3/16', mm: 4.8, dcen: [500, 750], dcep: [55, 80], ac: [400, 500], acBal: [290, 390] },
    ] },
  };

  /* ---------------- Decoder ---------------- */
  const DECODER = {
    list: [
      { code: 'E6013', en: 'E 38 0 RC 11 (ESAB OK 46.00)', type: 'MMA, rutile', s: ['esab4600', 'boc425'], note: 'General structural and sheet work, all positions including vertical down; AC or DC.' },
      { code: 'E7018', en: 'E 42 4 B 42 H5 (ESAB OK 48.00)', type: 'MMA, basic low-hydrogen', s: ['esab4800', 'boc425'], note: 'Hydrogen-controlled electrode for high-integrity and pressure work; DC+.' },
      { code: 'E7016', en: 'E 42 5 B 12 H5 (ESAB OK 53.70)', type: 'MMA, basic low-hydrogen', s: ['esab5370'], note: 'AC/DC low-hydrogen; one-side pipe and structural welding, all positions.' },
      { code: 'ER70S-6', en: 'EN ISO 14341-A: G 42 4 M21 3Si1 / G 38 3 C1 3Si1; wire G 3Si1 (ESAB OK AristoRod 12.50)', type: 'MIG/TIG wire, carbon steel', s: ['esab1250'], note: 'Mn-Si alloyed solid wire for unalloyed and fine-grained C-Mn steels; mixed gas or pure CO₂.' },
      { code: 'ER308L / ER308LSi', en: 'EN ISO 14343-A: G 19 9 L Si (ESAB OK Autrod 308LSi)', type: 'MIG wire, stainless', s: ['esab308'], note: '18% Cr–8% Ni type. Low carbon (L) against intergranular corrosion; higher silicon (Si) improves wetting. The plain ER308L is the same family without the extra silicon.' },
      { code: 'ER316L / ER316LSi', en: 'EN ISO 14343-A: G 19 12 3 L Si (ESAB OK Autrod 316LSi)', type: 'MIG wire, stainless', s: ['esab316'], note: 'For 18Cr-8Ni and 18Cr-10Ni-3Mo (316) types.' },
      { code: 'ER4043', en: 'EN ISO 18273: S Al 4043 (AlSi5)', type: 'MIG/TIG wire, aluminium', s: ['esab4043'], note: 'General purpose; silicon improves fluidity; not sensitive to weld cracking; bright welds; not recommended where the part will be anodised.' },
      { code: 'ER5356', en: 'EN ISO 18273: S Al 5356 (AlMg5Cr(A))', type: 'MIG/TIG wire, aluminium', s: ['esab5356'], note: 'Chosen for higher shear strength. With weld Mg above 3% and service above 65 °C, 5xxx welds are prone to stress-corrosion cracking.' },
    ],
    note14341: 'EN ISO 14343 (stainless) and EN ISO 18273 (aluminium) are the wire standards for those metals; EN ISO 14341 covers carbon-steel wire only.',
    yield: { 35: [355, '440–570', 22], 38: [380, '470–600', 20], 42: [420, '500–640', 20], 46: [460, '530–680', 20], 50: [500, '560–720', 18] },
    impact: { Z: 'no requirement', A: '+20 °C', 0: '0 °C', 2: '−20 °C', 3: '−30 °C', 4: '−40 °C', 5: '−50 °C', 6: '−60 °C' },
    coating: { A: 'acid', C: 'cellulosic', R: 'rutile', RR: 'thick rutile', RC: 'rutile-cellulosic', RA: 'rutile-acid', RB: 'rutile-basic', B: 'basic' },
    alloy: { Mo: 'Mn ≤1.4, Mo 0.3–0.6', MnMo: 'Mn 1.4–2.0, Mo 0.3–0.6', '1Ni': 'Mn ≤1.4, Ni 0.6–1.2', Mn1Ni: 'Mn 1.4–2.0, Ni 0.6–1.2', '2Ni': 'Mn ≤1.4, Ni 1.8–2.6', Mn2Ni: 'Mn 1.4–2.0, Ni 1.2–2.6', '3Ni': 'Mn ≤1.4, Ni 2.6–3.8', '1NiMo': 'Mn ≤1.4, Mo 0.3–0.6, Ni 0.6–1.2' },
    recovery: { 1: ['≤105%', 'AC/DC'], 2: ['≤105%', 'DC'], 3: ['105–125%', 'AC/DC'], 4: ['105–125%', 'DC'], 5: ['125–160%', 'AC/DC'], 6: ['125–160%', 'DC'], 7: ['>160%', 'AC/DC'], 8: ['>160%', 'DC'] },
    position: { 1: 'all positions (PA, PB, PC, PD, PE, PF, PG)', 2: 'all positions except vertical down (PA, PB, PC, PD, PE, PF)', 3: 'PA, PB', 4: 'PA only', 5: 'PA, PB, PG' },
    hydrogen: { H5: '≤5 ml/100 g', H10: '≤10 ml/100 g', H15: '≤15 ml/100 g' },
    aws: { strength: { 60: 'UTS 60 ksi, yield 48 ksi', 70: 'UTS 70 ksi, yield 58 ksi' },
      cellulosic: ['10', '11'], rutile: ['12', '13', '14', '19', '24'], basic: ['15', '16', '18', '28', '48'], ironPowder: ['18', '28', '48'] },
  };

  /* ---------------- Preheat ---------------- */
  const PREHEAT = {
    bands: [
      { max: 0.4, label: 'Mild steel (CE < 0.4)', text: 'Readily weldable. Preheat generally not needed with low-hydrogen processes or electrodes; may be needed on thick sections, high restraint or higher-hydrogen processes.' },
      { max: 0.5, label: 'C-Mn, medium carbon, low alloy (CE 0.4–0.5)', text: 'Thin sections can be welded without preheat; thicker sections need low preheat, and low-hydrogen processes or electrodes should be used.' },
      { max: Infinity, label: 'Higher carbon and alloyed steels (CE > 0.5)', text: 'Preheat, low-hydrogen processes or electrodes, post-weld heating and slow cooling are required.' },
    ],
    s: 'twih2',
    tips: [
      'Clean joint faces: remove paint, cutting oil and grease.',
      'Use a low-hydrogen process if possible; bake MMA electrodes and store them warm or limit their exposure, per the maker.',
      'Reduce stress on the weld: avoid large root gaps and high restraint.',
      'Hold the preheat for a period after welding (typically 2–3 hours on susceptible steels) so hydrogen can diffuse out. TWI notes preheat can be as high as 200 °C on thick, high-CE steel.',
    ],
  };

  /* ---------------- Defects ---------------- */
  const DEFECTS = [
    { id: 'porosity', name: 'Porosity', what: 'Gas pockets trapped in the solidifying weld. Wormholes are a severe form.', causes: [
      ['twicmn', 'Poor gas shielding, draughts, rust, grease or primer on the joint, or too little deoxidant in the wire or electrode.'],
      ['twicmn', 'Wormholes: gross surface contamination or damp electrodes.'],
      ['boc250c', 'MIG: cylinder empty or closed, leaking hose or fittings drawing in air, blocked gas distributor, wrong-size nozzle.'],
      ['twimig', 'MIG: spatter built up in the nozzle.'],
    ], fixes: [
      ['twicmn', 'Clean and degrease the joint; remove primers unless approved for welding; grind or machine, then degrease again for gas-shielded work.'],
      ['twicmn', 'Shield the arc from draughts.'],
      ['boc250c', 'Check the cylinder, regulator, hoses and gas distributor; fit the right nozzle and keep it clean.'],
      ['twih2', 'Bake or dry electrodes as the maker says.'],
    ] },
    { id: 'undercut', name: 'Undercut', what: 'A groove melted into the base metal at the toe or root that the weld metal does not fill. It weakens the joint and can start cracks.', causes: [
      ['boc425', 'Too much current, too long an arc, weaving too fast, travelling too fast.'],
      ['boc425', 'On vertical and horizontal welds: electrode too large or wrong electrode angles.'],
    ], fixes: [
      ['boc425', 'Use the right current for the electrode size and position; keep the arc short.'],
      ['boc425', 'Pause at each side when weaving; travel slowly enough to fill all the melted area.'],
      ['bocsg', 'MIG steel: gases with oxygen (e.g. Argoshield Heavy) lower surface tension and reduce undercut.'],
    ] },
    { id: 'lof', name: 'Lack of fusion', what: 'Weld metal not fused to the base metal, or between passes.', causes: [
      ['boc425', 'Travel too fast, electrode too large, current too low, poor joint preparation, weld metal running ahead of the arc.'],
      ['bocsg', 'MIG: low-CO₂ thin-sheet gases (Argoshield Light) can give lack of sidewall fusion on thicker material.'],
    ], fixes: [
      ['boc425', 'Slow down, use a smaller electrode, raise the current, improve the preparation and use the right electrode angle.'],
      ['bocsg', 'On thicker steel use Argoshield Universal, Heavy or Specshield 20% CO₂.'],
    ] },
    { id: 'spatter', name: 'Spatter', what: 'Droplets thrown out of the arc that stick around the weld.', causes: [
      ['boc425', 'MMA: current too high or arc too long.'],
      ['boc250c', 'MIG: wrong polarity selected; wrong contact tip size or tip-to-nozzle distance.'],
      ['bocsg', 'Higher-CO₂ gases give more spatter; oxygen additions steady the arc and reduce it.'],
      ['aga', 'Galvanised steel under CO₂: spatter rises with zinc thickness.'],
    ], fixes: [
      ['boc425', 'Set current to the middle of the electrode range; keep the arc no longer than the core-wire diameter.'],
      ['boc250c', 'Check polarity and the contact tip.'],
      ['bocsg', 'Use an argon-rich mix (e.g. Argoshield Light/Universal) instead of high CO₂ where spatter matters.'],
    ] },
    { id: 'cracking', name: 'Cracking', what: 'Hydrogen (cold) cracks in the HAZ or weld, or solidification (hot) cracks along the weld centre.', causes: [
      ['twih2', 'Hydrogen cracking needs hydrogen from the process, a hard crack-sensitive microstructure and stress. It usually appears once the weld is back at room temperature.'],
      ['twicmn', 'Solidification cracking: sulphur, phosphorus and carbon picked up from the parent metal, a poor depth-to-width ratio, high welding speed, or bridging wide gaps.'],
      ['esab5356', 'Aluminium 5356 welds with over 3% Mg in service above 65 °C are prone to stress-corrosion cracking.'],
    ], fixes: [
      ['twih2', 'Preheat (see Preheat), use low-hydrogen consumables, bake electrodes, clean the joint, reduce restraint.'],
      ['twicmn', 'Use low-carbon, low-impurity consumables with relatively high Mn and Si; get an adequate depth-to-width ratio or throat; good fit-up; remove cutting oils.'],
      ['esab4043', 'For crack-sensitive aluminium joints ESAB describes 4043 as not sensitive to weld cracking.'],
    ] },
    { id: 'burn', name: 'Burn-through', what: 'The arc melts right through the material, leaving a hole or excess penetration.', causes: [
      ['boc425', 'Excessive current causes burning through, undercut and spatter.'],
      ['bocsg', 'High-CO₂ gas (Specshield 20% CO₂) makes sheet easier to burn through.'],
    ], fixes: [
      ['boc425', 'Lower the current; on light sheet use an electrode only slightly larger than the sheet (e.g. 2.0 mm on 1.5 mm sheet).'],
      ['bocsg', 'Steel sheet: Argoshield Light (low heat input). Aluminium: Alushield Light bridges gaps better and reduces burn-through.'],
      ['boc180', 'Use the thin-sheet rows in the Settings tab (e.g. 1–1.6 mm at 45–80 A).'],
    ] },
    { id: 'slag', name: 'Slag inclusions (MMA)', what: 'Slag trapped inside the weld metal.', causes: [
      ['boc425', 'Erratic travel speed, too wide a weave, slag left on the previous pass, electrode too large, slag running ahead of the arc.'],
    ], fixes: [
      ['boc425', 'Even travel, tighter weave, remove all slag between runs, smaller electrode; keep the slag behind the arc (shorter arc, faster travel or a changed angle).'],
    ] },
  ];

  /* ---------------- Shade (HSE 668/25 Appendix 5) ---------------- */
  const SHADE = {
    s: 'hse668',
    rows: {
      mma: { name: 'Covered electrodes (MMA)', bands: [[40, 9], [80, 10], [175, 11], [300, 12], [500, 13], [Infinity, 14]] },
      migHeavy: { name: 'MIG on heavy metals (steels, alloy steels, copper)', bands: [[100, 10], [175, 11], [300, 12], [500, 13], [Infinity, 14]] },
      migLight: { name: 'MIG on light alloys', bands: [[100, 10], [175, 11], [250, 12], [350, 13], [500, 14], [Infinity, 15]] },
      mag: { name: 'MAG (active-gas shield)', bands: [[80, 10], [125, 11], [175, 12], [300, 13], [450, 14], [Infinity, 16]] },
      tig: { name: 'TIG on all metals and alloys', bands: [[20, 9], [40, 10], [100, 11], [175, 12], [250, 13], [400, 14]] },
    },
  };

  const DATA = { version: 1, sources: S, MIG, TIG, MMA, JOINTS, GALV, GAS, MACHINES, TUNGSTEN, DECODER, PREHEAT, DEFECTS, SHADE,
    processes: [
      { id: 'mma', name: 'MMA (stick)', iso: '111' },
      { id: 'mig', name: 'MIG/MAG solid wire', iso: '131 MIG / 135 MAG' },
      { id: 'tig', name: 'TIG (DC steel & stainless, AC aluminium)', iso: '141' },
    ],
    materials: [
      { id: 'steel', name: 'Mild / carbon steel' }, { id: 'stainless', name: 'Stainless steel' },
      { id: 'alu', name: 'Aluminium' }, { id: 'galv', name: 'Galvanised steel' },
    ],
    positions: [
      { id: 'flat', name: 'Flat' }, { id: 'horiz', name: 'Horizontal' }, { id: 'vert', name: 'Vertical up' }, { id: 'over', name: 'Overhead' },
    ],
    swg: [['7/0', 0.500], ['6/0', 0.464], ['5/0', 0.432], ['4/0', 0.400], ['3/0', 0.372], ['2/0', 0.348], ['0', 0.324],
      ['1', 0.300], ['2', 0.276], ['3', 0.252], ['4', 0.232], ['5', 0.212], ['6', 0.192], ['7', 0.176], ['8', 0.160], ['9', 0.144],
      ['10', 0.128], ['11', 0.116], ['12', 0.104], ['13', 0.092], ['14', 0.080], ['15', 0.072], ['16', 0.064], ['17', 0.056],
      ['18', 0.048], ['19', 0.040], ['20', 0.036], ['21', 0.032], ['22', 0.028], ['23', 0.024], ['24', 0.022], ['25', 0.020],
      ['26', 0.018], ['27', 0.0164], ['28', 0.0148], ['29', 0.0136], ['30', 0.0124]],
  };
  root.WELD_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof self !== 'undefined' ? self : this);
