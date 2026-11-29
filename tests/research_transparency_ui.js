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
  const listeners = {};
  const panel = {innerHTML: '', addEventListener: (name, callback) => {listeners[name]=callback;}};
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
    research_campaign: {eligible_entities:624, selected_entities:120,
      selected_first_visits:82,started_first_visits:35, cooldown_rescue_entities:6},
    coverage_slo: {status:'breach',target_max_empty_pct:10,expected_fields:19405,
      populated_fields:9503,empty_fields:9902,empty_pct:51.03,
      fields_to_research_target:7962,open_gap_tasks:17153,
      open_tasks_per_declared_field_pct:88.39,tasks_to_research_target:15213,
      claims_awaiting_evidence:5400,derived_support_tasks:4055},
    search_provider_health: {bing_rss:{attempts:13,failures_total:3,empty_total:2,
      yield_total:8,circuit_open:true}},
    top_source_hosts: [{host:'example.org',attempts:7,pages_relevant:3,
      accepted_evidences:1,pages_unavailable:2}],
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
  assert(panel.innerHTML.includes('Campañas y fuentes'));
  assert(panel.innerHTML.includes('Qué investigar'));
  assert(panel.innerHTML.includes('Radar tecnológico'));
  assert(panel.innerHTML.includes('Alertas de cobertura'));
  assert(panel.innerHTML.includes('624'));
  assert(panel.innerHTML.includes('objetivo incumplido'));
  assert(/7\.962|7962/.test(panel.innerHTML));
  assert(/15\.213|15213/.test(panel.innerHTML));
  assert(panel.innerHTML.includes('DOBLE OBJETIVO'));
  assert(context.window.WestconResearchUIModel.issues(report).some(a=>a.severity==='high'));
  assert(context.window.WestconResearchUIModel.searchUrl('"Econocom" partners').includes('Econocom'));
  listeners.click({target:{closest:() => ({dataset:{rtoTab:'campaign'}})}});
  assert(panel.innerHTML.includes('Primeras visitas previstas'));
  assert(panel.innerHTML.includes('example.org'));
  assert(panel.innerHTML.includes('bing_rss'));
  delete report.research_campaign;
  delete report.top_source_hosts;
  listeners.click({target:{closest:() => ({dataset:{rtoTab:'campaign'}})}});
  assert(panel.innerHTML.includes('próxima ejecución de investigación'));
  console.log('RESEARCH_TRANSPARENCY_UI PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});
