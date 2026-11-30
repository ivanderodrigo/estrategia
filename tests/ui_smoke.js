const fs = require('fs');
require('./vendor_hygiene_browser.js');

const js = fs.readFileSync('assets/app/intelligence.js', 'utf8');
const css = fs.readFileSync('assets/app/intelligence.css', 'utf8');

for (const token of [
  'data/public/manifest.json', 'ensureSection', 'ensureViewData', 'clients_public',
  'clients_private', 'reorderColumn', 'columnChooser', 'currentColumnWidth', 'App v6.5.0',
  'atomic-evidence-missing', 'Sin fuente actual acreditada para esta afirmación',
  'analysisPanel', 'WestconFilters.apply', 'sessionStorage', 'savedFilters',
  'openFilteredReport', 'WestconReports.build', 'generateFilteredCsv', 'window.print',
  'Pendiente de verificación', 'Fuente documental Westcon', 'Fuente pública primaria',
]) {
  if (!js.includes(token)) throw new Error(`missing JS capability: ${token}`);
}
if (js.includes('data/current/intelligence.json')) throw new Error('frontend exposes internal intelligence');
if (js.includes('items[index]')) throw new Error('traceability can fall back to an unrelated list item');
if (js.includes('historicalBlock')) throw new Error('historical lineage is mixed into the normal source UI');

for (const token of [
  'table.data-table thead{position:sticky;top:0;z-index:20}',
  'table.data-table thead th{position:sticky;top:0;z-index:21',
  'table.data-table th.name-col{z-index:24',
  '.column-menu label[data-column-option]:has(input:checked)',
  '.column-menu label[data-column-option]:focus-within',
  '.analysis-panel',
  '.filter-rule',
  '@media(max-width:560px)',
  'body.filtered-report-print>.filtered-report-sheet.ready',
]) {
  if (!css.includes(token)) throw new Error(`sticky table regression: ${token}`);
}

if (js.includes('data-col-toggle data-view=')) throw new Error('column chooser contains duplicate data-col-toggle attribute');
if (!js.includes('data-view="${esc(view)}" data-col-toggle="${esc(c.id)}"')) throw new Error('column chooser does not expose the selected column id');

const html = fs.readFileSync('index.html', 'utf8');
if (!html.includes('assets/app/intelligence.js?v=20261130-tender-history'))
  throw new Error('the corrected status script must bust the published cache');
if (!html.includes('assets/app/vendor-hygiene.js?v=20261127-v2'))
  throw new Error('published app does not load vendor hygiene guard');
if (!js.includes('WestconVendorHygiene.quarantinePublicRows'))
  throw new Error('published data sections bypass browser vendor hygiene');
if (!js.includes('WestconVendorHygiene.downgradeUnboundVendorItems'))
  throw new Error('published manufacturer badges bypass individual source binding');
if (html.includes('data-view="observatorio"')) throw new Error('legacy Hoy en Westcon tab is still primary navigation');
for (const label of ['Fabricantes','Mayoristas','Integradores','Clientes','Tendencias','Arquitecturas']) {
  if (!html.includes('>'+label+'</button>')) throw new Error('missing primary observatory area: '+label);
}

// Historical lineage must remain visible on the titles of both topic cards
// without promoting a thematic link into a claim-specific accreditation.
for (const token of [
  'function identityWithHistoricalContext(row,context)',
  "row._section==='architectures'||context==='architecture'",
  "['analyst_basis','principles','context','vendors']",
  "['sources','drivers','domain','evolution','observed']",
  'traceable(identityWithHistoricalContext(row,context)',
  'const archaeology=sourceArchaeology(field,item)'
]) if (!js.includes(token)) throw new Error('historical title lineage regression: '+token);

// The deploy must hydrate additional Git-history source leads in the same
// blue field trace, without crediting an archived URL as current proof.
for (const token of [
  "git_'+section+'.json",
  "GIT_HISTORICAL_LEADS_NOT_ACCREDITED",
  "historicalEntities[key]||{},archiveEntities[key]||{}",
  "state.historicalSections[section]=historicalEntities",
  "_historical:row._historical?.__identity__||[]"
]) if(!js.includes(token)) throw new Error("archived evidence UI missing: "+token);

// Layered SASE/SSE architecture fits must separate certified capabilities
// from expandable unsupported hypotheses without discarding their history.
for(const token of [
  "const heading=layerItem&&atomicCurrentProof(layerItem.evidence)",
  "pendingTagHtml(layerField,x.layer,0)",
  "const vendors=Array.isArray(x.vendors)?x.vendors:[]",
  "const pendingTags=vendors.map((vendor,i)=>{",
  "pendingTagHtml(vendorField,vendor,i)",
  "class=\"tag-list layer-heading\"",
  "class=\"tag-list layer-vendors\"",
  "Encajes acreditados (\u0027+count+\u0027)",
  "Por verificar (",
  "const displayLayers=[...distinctLayers.values()]"
]) if(!js.includes(token))throw new Error("architecture layer confidence tabs missing: "+token);
if(js.includes("vendors.filter((v,i)=>atomicCurrentProof(itemFor(layerField"))
  throw new Error("architecture hides unverified vendors");

console.log('UI smoke v4.4.0 PASS');

// The target indicator executes from global update/status paths, outside
// renderObservatorio() where its local formatter is defined. Catch runtime
// ReferenceErrors instead of merely checking that the source parses.
const goalBlock = js.slice(js.indexOf('function gapGoalLabel('), js.indexOf('function renderUpdateStatus(')).trim();
if (!goalBlock.startsWith('function gapGoalLabel('))
  throw new Error('research gap target indicator missing');
const gapGoalLabel = new Function('return (' + goalBlock + ')')();
if (!gapGoalLabel(17629).includes('16.630'))
  throw new Error('research gap target does not render a scoped, localized count');
if (!gapGoalLabel(999).includes('alcanzada numéricamente'))
  throw new Error('research gap target reached state is incorrect');
if (!gapGoalLabel(undefined).includes('no comprobable'))
  throw new Error('research gap target silently treats unknown as zero');

// Directly confirmed portfolio statements have no public URL. They must be
// recognized as exact proof without accepting an untyped or unrelated claim.
const proofFunction = js.slice(js.indexOf('function atomicCurrentProof('), js.indexOf('function sourcedScalarForTable(')).trim();
const acceptsProof = new Function('return (' + proofFunction + ')')();
const statement = {provenance_origin:'WESTCON_FIRST_PARTY_CURRENT', statement_id:'confirmed-portfolio',
  accrediting:true, atomic:true, source_binding:'claim-specific', westcon_claim_scope:'portfolio-membership', field:'westcon_portugal'};
if (!acceptsProof([statement])) throw new Error('Confirmed portfolio statement incorrectly pending');
if (acceptsProof([{...statement,field:'capabilities'}])) throw new Error('Portfolio statement leaks to technical capability');
if (acceptsProof([{...statement,accrediting:false}])) throw new Error('Rejected statement accepted');
if (acceptsProof([{...statement,atomic:false}])) throw new Error('Unbound statement accepted');

// v6.1: all data values use badges; unsupported ones must never inherit proof.
for (const token of ['function atomicCurrentProof(', 'function pendingTagHtml(', 'confidence-tag unverified', 'elements=value.map(', 'if(!sourcedScalarForTable(field))return pendingTagHtml(field,value,0)', 'f&&hasValue(f.value)?renderValue(']) {
  if (!js.includes(token)) throw new Error('business-evidence UI regression: '+token);
}
if (js.includes('unverified-clues')) throw new Error('legacy disclosure remains instead of uniform tags');
if (!['manufacturerNews','integratorNews','clientNews','distributorNews','trendNews','architectureNews','manufacturerNewsSearch','integratorNewsSearch','clientNewsSearch','distributorNewsSearch','trendNewsSearch','architectureNewsSearch','distributorIncludeUnconfirmed','procurementDownloadCsv'].every(id => html.includes('id="'+id+'"'))) throw new Error('v6.1 news or procurement downloads missing');

for(const label of [
 "CATEGORICAL_FIELDS=new Set(['domain'",
 "CATEGORICAL_FIELDS.has(columnId)",
 "renderValue(f,null,'table',col.id)",
 "renderEntityNews('distributors',relevant)",
 "distributorIncludeUnconfirmed",
 "context(row,manufacturers)",
]){
 if(!js.includes(label))throw new Error('v6.3 business curation/category badge regression: '+label);
}
for(const label of ['.categorical-tags .confidence-tag','.distributor-curation-controls']){
 if(!css.includes(label))throw new Error('v6.3 category/curation visual regression: '+label);
}
