const fs = require('fs');
require('./vendor_hygiene_browser.js');

const js = fs.readFileSync('assets/app/intelligence.js', 'utf8');
const css = fs.readFileSync('assets/app/intelligence.css', 'utf8');

for (const token of [
  'data/public/manifest.json', 'ensureSection', 'ensureViewData', 'clients_public',
  'clients_private', 'reorderColumn', 'columnChooser', 'currentColumnWidth', 'App v6.6.0',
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
if (!/assets\/app\/intelligence\.js\?v=\d{8}-[a-z0-9-]+["']/.test(html))
  throw new Error('the methodology release must bust the published cache');
if (!/assets\/app\/vendor-hygiene\.js\?v=\d{8}[a-z0-9-]*["']/.test(html))
  throw new Error('published app does not load vendor hygiene guard');
if (!js.includes('WestconVendorHygiene.quarantinePublicRows'))
  throw new Error('published data sections bypass browser vendor hygiene');
if (!js.includes('WestconVendorHygiene.downgradeUnboundVendorItems'))
  throw new Error('published manufacturer badges bypass individual source binding');
if (html.includes('data-view="observatorio"')) throw new Error('legacy Hoy en Westcon tab is still primary navigation');
for (const label of ['Fabricantes','Mayoristas','Integradores','Clientes','Tendencias y arquitecturas','Metodología']) {
  if (!html.includes('>'+label+'</button>')) throw new Error('missing primary observatory area: '+label);
}

// Historic candidates remain usable by the server research jobs, but neither
// the browser nor the Pages artifact may load or promote them.
for (const token of [
  'SHOW_UNACCREDITED_RESEARCH',
  "fetch('data/public/historical/current/'+section",
  'GIT_HISTORICAL_LEADS_NOT_ACCREDITED',
  'state.historicalVerifiedRecords=new Map',
]) if(js.includes(token)) throw new Error('unaccredited research reached browser: '+token);
if(!js.includes('state.data[section]=hydrateEvidence(payload.rows||[],payload.evidence||{})'))
  throw new Error('browser must hydrate preverified public projection');

// Layered SASE/SSE architecture fits show only certified capabilities.
for(const token of [
  "const heading=layerItem&&atomicCurrentProof(layerItem.evidence)",
  "const vendors=Array.isArray(x.vendors)?x.vendors:[]",
  "class=\"tag-list layer-heading\"",
  "class=\"tag-list layer-vendors\"",
  "Encajes acreditados (\u0027+count+\u0027)",
  "const displayLayers=[...distinctLayers.values()]"
]) if(!js.includes(token))throw new Error("architecture layer confidence tabs missing: "+token);
if(js.includes("Hipótesis sin acreditar ("))throw new Error('Unproven architecture vendors are displayed');

console.log('UI smoke v4.4.0 PASS');

// Diagnostic goals are tracked internally; the public view prioritizes
// architecture, concrete search criteria and verified research activity.
if (js.includes('Meta ≤999 huecos') || js.includes('objetivo incumplido'))
  throw new Error('self-justificatory gap target leaked into the public UI');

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
for (const token of ['function atomicCurrentProof(', 'function pendingTagHtml(', 'elements=value.map(', "if(!sourcedScalarForTable(field))return '';", 'f&&hasValue(f.value)?renderValue(']) {
  if (!js.includes(token)) throw new Error('business-evidence UI regression: '+token);
}
if (js.includes('unverified-clues')) throw new Error('legacy disclosure remains instead of uniform tags');
if (!['manufacturerNews','integratorNews','clientNews','distributorNews','trendNews','manufacturerNewsSearch','integratorNewsSearch','clientNewsSearch','distributorNewsSearch','trendNewsSearch','procurementDownloadCsv'].every(id => html.includes('id="'+id+'"'))) throw new Error('v6.1 news or procurement downloads missing');

for(const label of [
 "CATEGORICAL_FIELDS=new Set(['domain'",
 "CATEGORICAL_FIELDS.has(columnId)",
 "renderValue(f,null,'table',col.id)",
 "renderEntityNews('distributors',relevant)",
 "distributorOverlap(row).items.length>0",
 "matches.length>0",
]){
 if(!js.includes(label))throw new Error('v6.3 business curation/category badge regression: '+label);
}
for(const label of ['.categorical-tags .confidence-tag','.distributor-curation-controls']){
 if(!css.includes(label))throw new Error('v6.3 category/curation visual regression: '+label);
}

// Both technical views must survive the thematic grouping, including future
// architecture-only entries. A search matching a layer must retain its trend.
{
  const assert = require('node:assert/strict');
  const vm = require('node:vm');
  const nodes = {'#trendGrid': {}, '#trendSearch': {value: ''}};
  const sandbox = {window: {}, localStorage: {getItem: () => null},
    document: {querySelector: selector => nodes[selector]}, URL};
  const source = js.slice(0, js.indexOf('  load().catch(err =>'));
  vm.runInNewContext(source + 'window.check={state,renderTrends,privateClientHasContent};})();', sandbox);
  const api = sandbox.window.check;
  const row = name => ({name, fields: {}});
  api.state.data = {schemas: {trends: [], architectures: [], clients_private: [{id:'project_amount'}]},
    trends: [row('SASE / SSE / Zero Trust')], architectures: [row('SASE / SSE'), row('Zero Trust'), row('Nueva arquitectura')]};
  api.state.data.schemas.trends.push({id:'recent_signals',feed_only:true});
  api.state.data.trends[0].fields.recent_signals = {
    value:'Noticia exclusiva del feed', evidence:[]
  };
  api.renderTrends();
  assert.ok(!nodes['#trendGrid'].innerHTML.includes('Noticia exclusiva del feed'));
  assert.ok(!nodes['#trendGrid'].innerHTML.includes('class="card-evidence-group"></div>'));
  assert.equal((nodes['#trendGrid'].innerHTML.match(/class="topic-group"/g)||[]).length, 2);
  assert.equal((nodes['#trendGrid'].innerHTML.match(/class="topic-field"/g)||[]).length, 16);
  assert.ok(nodes['#trendGrid'].innerHTML.includes('Nueva arquitectura'));
  nodes['#trendSearch'].value = 'Zero Trust';
  api.renderTrends();
  assert.equal((nodes['#trendGrid'].innerHTML.match(/class="topic-field"/g)||[]).length, 8);
  assert.ok(nodes['#trendGrid'].innerHTML.includes('SASE / SSE'));
  assert.ok(!nodes['#trendGrid'].innerHTML.includes('Nueva arquitectura'));
  assert.equal(api.privateClientHasContent(row('Solo identidad')), false);
  assert.equal(api.privateClientHasContent({fields:{project_amount:{value:0,evidence:[]}}}), false);
}
