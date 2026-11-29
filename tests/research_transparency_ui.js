const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

(async () => {
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(html.includes('id="researchObservatory"'));
  assert(html.includes('research-transparency.js'));
  const source = fs.readFileSync(path.join(root, 'assets/app/research-transparency.js'), 'utf8');
  const panel = {innerHTML: '', addEventListener: () => {}};
  const report = {
    snapshot_generated_at: '2026-11-29T10:00:00Z', stop_reason: 'deadline',
    funnel: {entities_planned: 624, entities_processed: 35, processing_coverage_pct: 5.6,
      search_queries_attempted: 395, search_queries_succeeded: 316,
      accepted_evidences: 329, values_added: 428, pages_relevant: 244},
    search_strategy: {providers: ['bing_rss'], verification_steps: ['Contrastar la fuente'],
      source_lanes: {partners: ['vendor.example.org']}},
    executed_query_log_available: true,
    executed_query_examples: [{section:'integrators',entity:'Econocom',
      query:'"Econocom" partner site:vendor.example.org',selected_urls:1,outcome:'found',providers:['bing_rss']}],
    backlog: {tiers: {P0:84,P1:489}},
    priorities: [], technology_radar: [],
  };
  const context = {
    window: {},
    document: {getElementById: id => id === 'researchObservatory' ? panel : null,
      querySelector: () => null},
    fetch: async () => ({ok:true,json:async()=>report}),
    URL, console,
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert(panel.innerHTML.includes('Entidades realmente investigadas'));
  assert(panel.innerHTML.includes('Cómo buscamos'));
  assert(panel.innerHTML.includes('Qué investigar'));
  assert(panel.innerHTML.includes('Radar tecnológico'));
  assert(panel.innerHTML.includes('Alertas de cobertura'));
  assert(panel.innerHTML.includes('624'));
  assert(context.window.WestconResearchUIModel.issues(report).some(a=>a.severity==='high'));
  assert(context.window.WestconResearchUIModel.searchUrl('"Econocom" partners').includes('Econocom'));
  console.log('RESEARCH_TRANSPARENCY_UI PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});
