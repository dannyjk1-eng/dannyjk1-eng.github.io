/* tests.js — run with:  node tests.js
 * Data sanity plus the Equivalent oil matching rules.
 */
const { LUBE_DATA } = require('./lube-data.js');
const { LubeLogic: L } = require('./lube-logic.js');

let passed = 0, failed = 0;
function check(name, ok, detail = '') {
  if (ok) { passed++; console.log('  PASS  ' + name); }
  else { failed++; console.log('  FAIL  ' + name + (detail ? '  ' + detail : '')); }
}

console.log('\nData sanity');
check('oilIndex is present', Array.isArray(LUBE_DATA.oilIndex) && LUBE_DATA.oilIndex.length > 20);
check('every oilIndex source exists', LUBE_DATA.oilIndex.every((o) => (o.sources || []).every((id) => LUBE_DATA.sources[id])));
check('every catalogueId exists', LUBE_DATA.oilIndex.every((o) => !o.catalogueId || L.PRODUCTS[o.catalogueId]));
check('every replacementId exists', LUBE_DATA.oilIndex.every((o) => !o.replacementId || L.oilById(o.replacementId)));
check('every mapping has a source', LUBE_DATA.oilIndex.filter((o) => o.discontinued).every((o) => (o.sources || []).length > 0));

console.log('\nSearch');
check('Mobilgear 630 exact', L.findEquivalent('Mobilgear 630').best && L.findEquivalent('Mobilgear 630').best.id === 'idx-mobilgear-630');
check('mobilgear  630 spacing/case', L.findEquivalent('mobilgear  630').best.id === 'idx-mobilgear-630');
check('Mobilgear™ 630 trademark', L.findEquivalent('Mobilgear™ 630').best.id === 'idx-mobilgear-630');
check('Omala 220 prefers current GX', L.findEquivalent('Omala 220').best.name.indexOf('Omala S2 GX 220') >= 0);
check('Alpha SP 220', L.findEquivalent('Alpha SP 220').best.id === 'idx-alpha-sp-220');
check('Tellus 46 finds Tellus Oil 46 or current', /Tellus/.test(L.findEquivalent('Tellus 46').best.name));
check('unknown name returns no best', L.findEquivalent('not-an-oil-xyz').best == null);

console.log('\nMobilgear 630 worked example');
const mg = L.findEquivalent('Mobilgear 630');
check('630 is discontinued', mg.best.discontinued === true);
check('630 replacement is 600 XP 220', mg.replacement && mg.replacement.id === 'idx-mobilgear-600-xp-220');
check('630 replacement is ISO VG 220 mineral EP CLP', mg.replacement.isoVg === 220 && mg.replacement.baseOil === 'mineral' && mg.replacement.standards.some((s) => /CLP/.test(s)));
const matchNames = mg.matches.map((m) => m.name);
check('matches Omala S2 GX 220', matchNames.includes('Omala S2 GX 220'));
check('matches Alpha SP 220', matchNames.includes('Alpha SP 220'));
check('matches Carter EP 220', matchNames.includes('Carter EP 220'));
check('matches Renolin CLP 220', matchNames.includes('Renolin CLP 220'));
check('does not match PAG Omala S4 WE 220', !matchNames.includes('Omala S4 WE 220'));
check('does not match PAG Glygoyle 220', !matchNames.includes('Glygoyle 220'));
check('does not match H1 Cassida GL 220', !matchNames.includes('Cassida Fluid GL 220'));
check('does not match hydraulic Tellus', !matchNames.includes('Tellus S2 MX 46'));
check('630 mapping is flagged', /⚠/.test(mg.best.warn || ''));
check('always warns to check OEM list and flush', mg.warnings.some((w) => /approved-lubricant list/.test(w) && /flush/.test(w)));

console.log('\nPAG / H1 / WRAS / application rules');
const pag = L.findEquivalent('Omala S4 WE 220');
check('PAG search warns PAG not miscible', pag.warnings.some((w) => /PAG/.test(w) && /mineral/.test(w)));
check('PAG matches other PAG VG 220', pag.matches.some((m) => m.baseOil === 'pag'));
check('PAG does not match mineral Omala S2 GX 220', !pag.matches.some((m) => m.name === 'Omala S2 GX 220'));
const h1 = L.findEquivalent('Cassida Fluid GL 220');
check('H1 gear matches only H1', h1.matches.length > 0 && h1.matches.every((m) => L.oilIsH1(m)));
check('H1 gear does not match mineral CLP', !h1.matches.some((m) => m.name === 'Omala S2 GX 220'));
const hyd = L.findEquivalent('Tellus S2 MX 46');
check('hydraulic does not match gear', hyd.matches.every((m) => m.app === 'hydraulic'));
check('Tellus matches Hyspin AWS 46', hyd.matches.some((m) => m.name === 'Hyspin AWS 46'));
const turb = L.findEquivalent('Turbo Oil T 46');
check('turbine does not match hydraulic', turb.matches.every((m) => m.app === 'turbine'));
check('turbine matches Perfecto T 46', turb.matches.some((m) => m.name === 'Perfecto T 46'));
const hv = L.findEquivalent('DTE 10 Excel 46');
check('HVLP query does not fall back to plain HLP only', hv.matches.every((m) => m.specFamily === 'hvlp' || (m.standards || []).some((s) => /HVLP|HV/.test(s))));

console.log('\nExisting catalogue still loads');
check('Omala S2 GX 220 still in catalogue', !!L.PRODUCTS['omala-s2-gx-220']);
check('decoder still reads CLP 220', L.decode('CLP 220').hits.some((h) => h.termId === 'clp'));

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
