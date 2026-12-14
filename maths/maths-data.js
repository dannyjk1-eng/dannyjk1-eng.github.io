/* maths-data.js — Field Maths: material densities and sources (global MATHS_DATA).
 * Densities in kg/m³. Every value cites a source; ⚠ marks a value that is a rounded average or a chosen point in a range.
 */
(function (root) {
  const sources = {
    mesteel: { t: 'MESteel, Steel plate weights (theoretical mass at 7.85 kg/dm³)', u: 'https://mesteel.com/product-info/carbon-steel/hot-rolled-plates/plate-weights' },
    en1991: { t: 'BS EN 1991-1-1:2002 Annex A, Tables A.1 and A.4 (nominal densities of concrete and metals, kN/m³)', u: 'https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.1.2002.pdf' },
    leea: { t: 'LEEA COPSULE 1.A2.2 Load estimation — weight (Table 1, weights of materials, rounded)', u: 'https://copsule.leeaint.com/copsule/en-GB/latest/id-614e4a3e-6da0-45fa-8f46-806688bcce68.html' },
    bssa: { t: 'British Stainless Steel Association, Ambient temperature physical properties of stainless steels to BS EN 10088-1', u: 'https://bssa.org.uk/bssa_articles/ambient-temperature-physical-properties-of-stainless-steels-to-bs-en-10088-1/' },
    en1563: { t: 'DIN EN 1563:2012 Spheroidal graphite cast irons, guideline values of physical properties (mass density by grade)', u: 'https://asremavad.com/wp-content/uploads/2019/01/DIN-EN-1563-2012-ductile.pdf' },
    iso1127: { t: 'ISO 1127 Stainless steel tubes, note on mass per unit length (average density 7.97 kg/dm³)', u: '' },
    fasoplast: { t: 'Fasoplast, PVC sewage pipe technical data (PVC-U density 1.4 g/cm³, DIN 53479)', u: 'https://fasoplast.gr/wp-content/uploads/2020/01/PVC-Sewage-2010-english.pdf' },
    gf: { t: 'Georg Fischer, Technical Manual — Piping Systems in Utilities (2023), 1.1 Polyethylene properties (PE 80 0.93, PE 100 0.95 g/cm³, EN ISO 1183-1)', u: 'https://www.gfps.com/content/dam/gfps/com/planning-fundamentals/en/gfps-planning-fundamentals-utility-en.pdf' },
  };
  // g = unit weight in kN/m³ converted at g = 9.81 m/s²
  const materials = [
    { id: 'steel', name: 'Mild / carbon steel', rho: 7850, src: 'mesteel', note: 'Theoretical mass at 7.85 kg/dm³. EN 1991-1-1 gives steel 77.0–78.5 kN/m³ (about 7 850–8 000 kg/m³).' },
    { id: 'ss304', name: 'Stainless steel 304', rho: 7900, src: 'bssa' },
    { id: 'ss316', name: 'Stainless steel 316', rho: 8000, src: 'bssa' },
    { id: 'ssavg', name: 'Stainless steel tube (average)', rho: 7970, src: 'iso1127', note: 'ISO 1127 average for stainless tube mass per unit length.' },
    { id: 'cast', name: 'Cast iron ⚠', rho: 7238, src: 'en1991', flag: true, range: [7238, 7391], note: '⚠ EN 1991-1-1 gives cast iron 71.0–72.5 kN/m³ (≈ 7 240–7 390 kg/m³). Uses the lower end; choose custom for another value.' },
    { id: 'ductile', name: 'Ductile iron ⚠', rho: 7100, src: 'en1563', flag: true, range: [7000, 7200], note: '⚠ EN 1563 gives 7.0–7.2 kg/dm³ depending on grade. Uses 7.1 as the middle value.' },
    { id: 'alu', name: 'Aluminium', rho: 2700, src: 'en1991', note: '27.0 kN/m³.' },
    { id: 'copper', name: 'Copper ⚠', rho: 8800, src: 'leea', flag: true, note: '⚠ LEEA rounded average. EN 1991-1-1 gives 87.0–89.0 kN/m³.' },
    { id: 'brass', name: 'Brass ⚠', rho: 8500, src: 'leea', flag: true, note: '⚠ LEEA rounded average. EN 1991-1-1 gives 83.0–85.0 kN/m³.' },
    { id: 'lead', name: 'Lead', rho: 11200, src: 'leea', note: 'LEEA rounded average.' },
    { id: 'pvc', name: 'PVC-U', rho: 1400, src: 'fasoplast' },
    { id: 'pe100', name: 'Polyethylene PE 100', rho: 950, src: 'gf', note: 'PE 80 is listed at 0.93 g/cm³ (930 kg/m³).' },
    { id: 'concrete', name: 'Concrete (normal weight)', rho: 2400, src: 'en1991', note: '24.0 kN/m³. Add about 100 kg/m³ for normal reinforcement.' },
    { id: 'rconc', name: 'Reinforced concrete ⚠', rho: 2500, src: 'en1991', flag: true, note: '⚠ Derived: EN 1991-1-1 adds 1 kN/m³ (≈ 100 kg/m³) to 24 kN/m³ for normal reinforcement.' },
    { id: 'water', name: 'Water (fresh)', rho: 1000, src: 'leea', note: 'Fresh water 10.0 kN/m³ in EN 1991-1-1.' },
    { id: 'oil', name: 'Oil ⚠', rho: 800, src: 'leea', flag: true, note: '⚠ LEEA rounded average; oils vary.' },
    { id: 'custom', name: 'Custom density…', rho: null, src: '' },
  ];
  const D = { sources, materials };
  if (typeof module === 'object' && module.exports) module.exports = D; else root.MATHS_DATA = D;
})(typeof self !== 'undefined' ? self : this);
