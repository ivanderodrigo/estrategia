// App v6.6.0
(() => {
  'use strict';
  const APP_VERSION = '6.5.1';
  const state = {historicalSummary:null, data:null, manifest:null, loadedSections:new Set(), lastRun:null, view:'fabricantes', fontScale:Number(localStorage.getItem('westcon-font-scale')||1), sort:{}, columnOrder:{}, columnHidden:{}, columnWidths:{}, filters:{}, filteredRows:{}, baseRows:{}, headerCriteria:{}, analysisOpen:{}, filterTimers:{}, reportView:null, dragCol:null, resize:null, traceSource:null, helpSource:null};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const hasValue = v => {
    if(v == null || v === '' || v === false || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length)) return false;
    return !['—','n/d','nd','pendiente','pendiente de evidencia','por investigar'].includes(norm(v).trim());
  };
  const toast = msg => { const el=$('#toast'); if(!el) return; el.textContent=msg; el.classList.add('show'); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),2600); };

  // The manufacturer dataset includes rivals for competitive intelligence.
  // Only current Westcon members belong in vendor lists, selectors and reports.
  const isCurrentWestcon=row=>row?.fields?.westcon_spain?.value===true || row?.fields?.westcon_portugal?.value===true;
  const activeManufacturers=()=> (state.data?.manufacturers||[]).filter(isCurrentWestcon);
  const PUBLIC_SECTIONS=['manufacturers','distributors','integrators','clients_public','clients_private','trends','architectures'];
  const VIEW_SECTIONS={fabricantes:['manufacturers','integrators','distributors'],mayoristas:['distributors','manufacturers'],integradores:['integrators','manufacturers'],clientes:['manufacturers','clients_public','clients_private'],tendencias:['trends','architectures','manufacturers']};
  const CRITERIA_VIEW_SECTIONS={fabricantes:['manufacturers'],mayoristas:['distributors'],integradores:['integrators'],clientes:['clients_public','clients_private'],tendencias:['trends','architectures']};
  const CRITERIA_SECTION_LABELS={manufacturers:'Fabricantes',distributors:'Mayoristas',integrators:'Integradores',clients_public:'Clientes públicos',clients_private:'Clientes privados',trends:'Tendencias',architectures:'Arquitecturas'};
  const RESEARCH_CRITERIA_PLAYBOOKS={
    partners:{families:['partners','cases','careers','official'],sources:['vendor partner locator','entity line card / alliances','official case study','careers'],rationale:'Las relaciones de canal se acreditan mejor en directorios oficiales del fabricante y páginas de alianzas del partner.'},
    procurement:{families:['procurement','official','news'],sources:['TED','PLACSP','BASE.gov.pt','portal oficial del comprador'],rationale:'Importes, adjudicatarios, fechas y necesidades priorizan contratación pública estructurada y portales oficiales.'},
    cases:{families:['cases','official','partners'],sources:['official case study','customer story','success story'],rationale:'Casos y clientes requieren atribución explícita de entidad, tecnología y relación en una fuente pública.'},
    careers:{families:['careers','technology','official'],sources:['career portal','vacante oficial','perfil técnico público'],rationale:'Las ofertas de empleo se usan como señal de tecnologías, perfiles y áreas de inversión activas.'},
    financial:{families:['financial','official','news'],sources:['annual report','investor relations','registro / cuentas públicas','nota oficial'],rationale:'Facturación y escala exigen entidad, importe, moneda y periodo claramente identificados.'},
    services:{families:['services','cases','official'],sources:['service catalogue','solution page','case study'],rationale:'Capacidades y servicios deben proceder de catálogos o páginas de solución de la propia entidad.'},
    analyst:{families:['analyst','news','official'],sources:['analyst report','market report','official market material'],rationale:'Métricas y posición de mercado requieren contexto, periodo, geografía y metodología.'},
    technology:{families:['technology','services','cases','official'],sources:['product / technology page','architecture page','case study'],rationale:'Tecnologías y plataformas se validan mejor en páginas técnicas y casos de uso explícitos.'},
    news:{families:['news','official','cases'],sources:['press release','official news','reliable trade press'],rationale:'Movimientos recientes necesitan fuentes fechadas y atribuibles.'},
    official:{families:['official','services','news'],sources:['official website','official documentation'],rationale:'Se prioriza una fuente primaria explícita antes de recurrir a fuentes secundarias.'}
  };
  const RESEARCH_FAMILY_BY_FIELD={
    vendor_relations:'partners',westcon_overlap:'partners',competitor_vendor_overlap:'partners',competitors:'partners',integrators:'partners',distributors:'partners',specializations:'partners',
    services:'services',capabilities:'services',differential_capabilities:'services',managed_services:'services',msp_mssp:'services',
    public_cases:'cases',known_customers:'cases',verticals:'cases',job_profiles:'careers',job_vendors:'careers',hiring_signals:'careers',
    revenue:'financial',market_share:'analyst',market_position:'analyst',
    estimated_amount:'procurement',procurement_stage:'procurement',milestone_date:'procurement',notice_id:'procurement',request_or_need:'procurement',identified_integrators:'procurement',
    technology_signals:'technology',identified_vendors:'technology',known_architectures:'technology',strategic_programs:'technology',
    investment_signals:'news',public_projects:'news',contracts:'news',analyst_signals:'analyst',trend_market_metrics:'analyst',adjacent_market_metrics:'analyst',
    market_players:'analyst',analyst_basis:'analyst',recent_signals:'news',iberia_context:'news',layers:'technology',vendors:'technology'
  };
  const PUBLIC_PROCUREMENT_CRITERIA_FIELDS=new Set(['notice_id','request_or_need','technology_signals','identified_vendors','identified_integrators','known_architectures','technology_domains','estimated_amount','milestone_date','procurement_stage','source_portal','cpv_codes','evidenced_needs','opportunity_area']);
  let vendorHygienePolicyPromise=null;
  function hydrateEvidence(obj, registry){
    if(Array.isArray(obj)) return obj.map(x=>hydrateEvidence(x,registry));
    if(!obj || typeof obj!=='object') return obj;
    const out={};
    for(const [k,v] of Object.entries(obj)){
      if(k==='evidence_ids') out.evidence=(v||[]).map(id=>registry[id]).filter(Boolean);
      else out[k]=hydrateEvidence(v,registry);
    }
    return out;
  }
  const compactTables={
    manufacturers:[['domain','Categoría'],['capabilities','Capacidades'],['products_platforms','Productos o plataformas'],['channel_integrators','Integradores'],['channel_distributors','Mayoristas'],['annual_sales','Facturación']],
    distributors:[['distributor_overlap','Fabricantes coincidentes con Westcon'],['linecard_remainder','Resto del catálogo documentado'],['channel_capabilities','Capacidades'],['annual_sales','Facturación']],
    integrators:[['westcon_overlap','Fabricantes del portfolio Westcon'],['linecard_remainder','Otros fabricantes'],['channel_capabilities','Capacidades'],['annual_sales','Facturación']],
    clients_public:[['notice_id','Expediente'],['request_or_need','Necesidad'],['estimated_amount','Importe'],['milestone_date','Fecha'],['portfolio_mentioned','Fabricantes coincidentes con Westcon']],
    clients_private:[['public_projects','Proyecto anunciado'],['evidenced_needs','Necesidad'],['project_amount','Importe del proyecto'],['project_date','Fecha del anuncio o hito'],['portfolio_mentioned','Fabricantes coincidentes con Westcon']]
  };
  function configureSectionSchemas(schemas){
    for(const [section,columns] of Object.entries(compactTables)){
      const originals=schemas[section]||[];
      schemas[section]=columns.map(([id,label])=>({...originals.find(col=>col.id===id),id,label,
        virtual:false,hidden:false,essential:true,show_when_empty:true,default_visible:true}));
    }

  }
  function combineSourcedFields(fields){
    const indexed=new Map();
    for(const field of fields){
      const values=Array.isArray(field?.value)?field.value:[field?.value];
      for(const value of values){
        if(!hasValue(value))continue;
        const item=itemFor(field,value,0);
        const evidence=Array.isArray(field.value)?item.evidence:field.evidence;
        if(!atomicCurrentProof(evidence))continue;
        const key=norm(value);
        if(!indexed.has(key))indexed.set(key,{...item,value,evidence:[...evidence]});
        else {
          const prior=indexed.get(key);
          const unique=new Map([...prior.evidence,...evidence].map(ev=>[JSON.stringify([
            ev.url,ev.statement_id,ev.researched_entity,ev.scope,ev.country,ev.field,ev.item_value,ev.description
          ]),ev]));
          indexed.set(key,{...prior,confidence:Math.max(Number(prior.confidence||0),Number(item.confidence||0)),
            evidence:[...unique.values()]});
        }
      }
    }
    const items=[...indexed.values()];
    return {value:items.map(item=>item.value),items,evidence:items.flatMap(item=>item.evidence)};
  }
  function clientPortfolioField(row){
    const source=hasValue(row.fields?.public_projects?.value)?row.fields?.project_vendors:row.fields?.identified_vendors;
    const aliases={'amazon web services (aws)':'aws','amazon web services':'aws','f5 networks':'f5','cradlepoint':'ericsson cradlepoint','sonarsource':'sonar'};
    const area=row.fields?.scope?.value;
    const active=new Map(activeManufacturers().filter(v=>area==='ES'?v.fields.westcon_spain?.value===true:area==='PT'?v.fields.westcon_portugal?.value===true:true).map(v=>[norm(v.name),v.name]));
    const items=(source?.items||[]).filter(it=>atomicCurrentProof(it.evidence)).flatMap(it=>{
      const key=norm(it.value),name=active.get(aliases[key]||key);
      return name?[{...it,value:name}]:[];
    });
    return combineSourcedFields([{value:items.map(it=>it.value),items}]);
  }
  function privateClientHasContent(row){
    const meaningful=value=>hasValue(value)&&!/^0+(?:[.,]0+)?$/.test(String(value).trim());
    return state.data.schemas.clients_private.some(col=>{
      const field=fieldFor(row,col);
      if(!hasValue(field?.value))return false;
      return Array.isArray(field.value)?supportedListValues(field).some(meaningful):
        meaningful(field.value)&&atomicCurrentProof(field.evidence);
    });
  }
  async function ensureSection(section){
    if(state.loadedSections.has(section)) return;
    const info=state.manifest?.sections?.[section]; if(!info) throw new Error(`Sección pública no disponible: ${section}`);
    const res=await fetch(info.file,{cache:'no-store'}); if(!res.ok) throw new Error(`No se pudo cargar ${info.file} (${res.status})`);
    const payload=await res.json(); state.data[section]=hydrateEvidence(payload.rows||[],payload.evidence||{});
    if(section==='clients_private')state.data.clients_private=state.data.clients_private.filter(privateClientHasContent);
    if((section==='distributors'||section==='integrators')&&window.WestconVendorHygiene){
      vendorHygienePolicyPromise ||= window.WestconVendorHygiene.loadPolicy(fetch);
      const labels=await vendorHygienePolicyPromise;
      // A deployed code fix must also protect an older static JSON snapshot.
      // Historical lead panels are intentionally not modified.
      window.WestconVendorHygiene.quarantinePublicRows(state.data[section],labels);
      window.WestconVendorHygiene.downgradeUnboundVendorItems(state.data[section]);
    }
    state.loadedSections.add(section);
    if(['manufacturers','integrators'].includes(section)&&state.loadedSections.has('integrators')&&state.loadedSections.has('manufacturers')){
      indexIntegratorPortfolio();
      indexManufacturerIntegrators();
    }
    if(['distributors','manufacturers'].includes(section)&&state.loadedSections.has('distributors')&&state.loadedSections.has('manufacturers')){
      const reverse=new Map();
      for(const row of state.data.distributors){
        for(const item of distributorOverlap(row).items){
          const [name,territory]=item.value.split(' · ');
          if(!reverse.has(name))reverse.set(name,[]);
          reverse.get(name).push({...item,value:territory?row.name+' · '+territory:row.name});
        }
      }
      for(const vendor of activeManufacturers()){
        const items=reverse.get(vendor.name)||[];
        vendor.fields.channel_distributors=combineSourcedFields([vendor.fields.distributors,{items,value:items.map(it=>it.value)}]);
      }
    }
    // Accreditation happens on the server before projection. The browser
    // must not ingest, rebind or promote historical candidate claims.
  }
  function indexIntegratorPortfolio(){
    const schema=state.data.schemas.integrators;
    const fieldId='westcon_portfolio_unscoped';
    const local=schema.find(col=>col.id==='westcon_overlap');
    if(!local)return;
    const names=new Map(activeManufacturers().map(row=>[norm(row.name),row.name]));
    const aliases={'amazon web services (aws)':'aws','amazon web services':'aws','f5 networks':'f5','sonarsource':'sonar','cradlepoint':'ericsson cradlepoint'};
    for(const row of state.data.integrators){
      const domestic=new Set(supportedListValues(row.fields.westcon_overlap));
      const matches=new Map();
      for(const item of row.fields.vendor_relations?.items||[]){
        const key=norm(item.value),name=names.get(aliases[key]||key);
        if(!name||domestic.has(name))continue;
        const proof=(item.evidence||[]).filter(ev=>atomicCurrentProof([ev])&&
          (!ev.scope||['GLOBAL','EMEA','EU','EUROPE'].includes(String(ev.scope).toUpperCase())));
        if(!proof.length)continue;
        const previous=matches.get(name);
        if(previous)previous.evidence.push(...proof);
        else matches.set(name,{...item,value:name,evidence:[...proof]});
      }
      const items=[...matches.values()].sort((a,b)=>a.value.localeCompare(b.value,'es'));
      row.fields[fieldId]={value:items.map(item=>item.value),items,evidence:items.flatMap(item=>item.evidence)};
    }
  }
  function indexManufacturerIntegrators(){
    const reverse=new Map();
    for(const row of state.data.integrators){
      for(const item of row.fields.westcon_overlap?.items||[]){
        if(!atomicCurrentProof(item.evidence))continue;
        const items=reverse.get(item.value)||[];
        items.push({...item,value:row.name});
        reverse.set(item.value,items);
      }
    }
    for(const vendor of activeManufacturers()){
      const items=reverse.get(vendor.name)||[];
      vendor.fields.channel_integrators=combineSourcedFields([vendor.fields.integrators,{items,value:items.map(it=>it.value)}]);
    }
  }
  async function ensureViewData(view){for(const section of (VIEW_SECTIONS[view]||[])) await ensureSection(section);}
  async function ensureAllData(){for(const section of PUBLIC_SECTIONS) await ensureSection(section);}
  function migrateBusinessTablePrefs(){
    const revision='westcon-table-pref-revision-v431-hf3';
    if(localStorage.getItem(revision)==='1')return;
    for(const view of ['manufacturers','distributors']){
      localStorage.removeItem(`westcon-cols-${view}`);
      localStorage.removeItem(`westcon-table-hidden-${view}`);
      delete state.columnOrder[view];
      delete state.columnHidden[view];
    }
    localStorage.setItem(revision,'1');
  }
  function observatoryWatch(){try{const x=JSON.parse(localStorage.getItem('westcon-observatory-watch')||'[]');return Array.isArray(x)?x.filter(v=>typeof v==='string'):[];}catch(_){return [];}}
  function exportProcurement(rows,format='csv'){
    const logic=window.WestconBusiness;
    const clean=(rows||[]).filter(row=>logic.classifyNotice(row).fit);
    if(!clean.length){toast('No hay pliegos acreditados con los filtros actuales');return;}
    const records=clean.map(row=>{
      const fit=logic.classifyNotice(row),f=row.fields||{};
      const val=key=>logic.supportedTexts(f[key]).join(' · ');
      return {entidad:row.name,expediente:val('notice_id'),objeto:val('request_or_need'),areas:fit.areas.join(' / '),importe:val('estimated_amount'),fecha_hito:val('milestone_date'),estado:val('procurement_stage'),CPV:val('cpv_codes'),fuente_oficial:fit.official,PDF_verificado:fit.pdf};
    });
    let blob,ext;
    if(format==='json'){blob=new Blob([JSON.stringify({generado:new Date().toISOString(),criterio:'Encaje explícito Westcon + evidencia por dato',expedientes:records},null,2)],{type:'application/json;charset=utf-8'});ext='json';}
    else{
      const head=Object.keys(records[0]),quote=v=>'"'+String(v??'').replace(/"/g,'""').replace(/[\r\n]+/g,' ')+'"';
      const lines=[head.map(quote).join(';'),...records.map(record=>head.map(key=>quote(record[key])).join(';'))];
      blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});ext='csv';
    }
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='Westcon_Iberia_Pliegos_'+records.length+'_'+new Date().toISOString().slice(0,10)+'.'+ext;
    a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast(records.length+' expedientes descargados, con enlace a la documentación oficial');
  }
  function renderDecisionDesk(){
    const host=$('#decisionDesk');if(!host||!window.WestconObservatory)return;
    const O=window.WestconObservatory;
    const sectionOptions=Object.entries(O.sections).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('');
    host.innerHTML=`<section class="decision-desk"><div class="desk-heading"><div><div class="eyebrow">DE LA EVIDENCIA A LA ACCIÓN</div><h2>Tu mesa de observación</h2><p>Busca necesidades, tecnologías y actores. Cada dato conserva su fuente; las próximas acciones son propuestas de trabajo.</p></div><button type="button" id="deskExport">Descargar briefing</button></div><div class="desk-filters"><label>Buscar en el conocimiento acreditado<input id="deskSearch" type="search" placeholder="Ej.: SASE, Extreme, sanidad…"></label><label>Ámbito<select id="deskScope"><option value="">España y Portugal / otros</option><option>ES</option><option>PT</option></select></label><label>Tipo de entidad<select id="deskSection"><option value="">Todos</option>${sectionOptions}</select></label></div><div class="desk-toggles"><label><input type="checkbox" id="deskUpcoming"> Hitos publicados en los próximos 90 días</label><label><input type="checkbox" id="deskWatched"> Solo mi seguimiento</label><span>Seguimiento guardado en este navegador</span></div><p id="deskCount" role="status"></p><div id="deskCards" class="desk-cards"></div><button type="button" id="deskMore" hidden>Mostrar más</button><details class="desk-method"><summary>Cómo se selecciona esta información</summary><p>Se incluyen valores con evidencia acreditativa publicada. Las listas exigen una fuente del valor exacto. Se ordenan primero los hitos futuros de contratación sin estado de cierre explícito y después las fichas con comprobaciones más recientes. Un hito publicado puede no ser un plazo de presentación: confirma su significado y vigencia en el expediente. La fecha de comprobación no es la fecha de una noticia. Las pistas históricas quedan en investigación interna y no aparecen en estas tablas.</p></details></section>`;
    state.deskRows=O.build(state.data);state.deskLimit=12;
    for(const id of ['deskSearch','deskScope','deskSection','deskUpcoming','deskWatched'])$('#'+id).addEventListener(id==='deskSearch'?'input':'change',()=>{state.deskLimit=12;renderDeskCards();});
    $('#deskMore').addEventListener('click',()=>{state.deskLimit+=12;renderDeskCards();});
    $('#deskExport').addEventListener('click',exportDeskBrief);
    $('#deskCards').addEventListener('click',e=>{const b=e.target.closest('[data-watch-id]');if(!b)return;const ids=observatoryWatch(),id=b.dataset.watchId,ix=ids.indexOf(id);if(ix<0)ids.push(id);else ids.splice(ix,1);try{localStorage.setItem('westcon-observatory-watch',JSON.stringify(ids));renderDeskCards();}catch(_){toast('No se pudo guardar el seguimiento en este navegador.');}});
    renderDeskCards();
  }
  function deskSelection(){return window.WestconObservatory.select(state.deskRows||[],{query:$('#deskSearch')?.value,scope:$('#deskScope')?.value,section:$('#deskSection')?.value,upcomingOnly:$('#deskUpcoming')?.checked,watchedOnly:$('#deskWatched')?.checked,watched:observatoryWatch()});}
  function deskAction(r){return r.section==='clients_public'?(r.closed?'Revisar adjudicación y ciclo de renovación con el partner.':'Revisar pliego, alcance, fechas y encaje con el partner antes de cualificar.'):(r.section==='manufacturers'?'Seleccionar una capacidad acreditada y preparar un caso de uso con preventa.':r.section==='integrators'?'Cruzar especialización acreditada con el portfolio y preparar una reunión de desarrollo.':r.section==='distributors'?'Comparar servicios documentados y concretar una propuesta de diferenciación.':r.section==='clients_private'?'Validar la necesidad con el partner y preparar preguntas para la cuenta.':'Evaluar aplicación a una cuenta y definir una prueba con criterio de éxito.');}
  function deskFactHtml(f){const O=window.WestconObservatory;const ev=[...f.evidence].sort((a,b)=>Number(Boolean(O.safeUrl(b.url)))-Number(Boolean(O.safeUrl(a.url))))[0];const url=O.safeUrl(ev?.url);const source=ev?.source||ev?.title||'Fuente documental';return `<li><span>${esc(f.label)}</span><strong>${esc(f.value)}</strong>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source)} ↗</a>`:`<small title="${esc(ev?.title||'')}">${esc(source)} · ${esc(ev?.document||ev?.date||'documentación vigente')}</small>`}</li>`;}
  function renderDeskCards(){
    const rows=deskSelection(),watched=observatoryWatch();state.deskSelected=rows;
    $('#deskCount').textContent=`${rows.length.toLocaleString('es-ES')} fichas con datos acreditados · ${rows.filter(r=>r.upcoming).length} con hito próximo · ${watched.length} en seguimiento`;
    $('#deskCards').innerHTML=rows.slice(0,state.deskLimit).map(r=>{const chosen=r.facts.slice(0,5),rest=r.facts.slice(5);return `<article class="desk-card"><div class="desk-card-top"><span>${esc(r.label)} · ${esc(r.scope)}</span><button type="button" data-watch-id="${esc(r.id)}" aria-pressed="${watched.includes(r.id)}" aria-label="${watched.includes(r.id)?'Dejar de seguir':'Seguir'} ${esc(r.name)}">${watched.includes(r.id)?'★ Siguiendo':'☆ Seguir'}</button></div><h3>${esc(r.name)}</h3><p class="desk-date">${r.upcoming?'Hito próximo · ':r.closed?'Estado de cierre publicado · ':''}${r.checked?'Comprobación más reciente: '+new Date(r.checked).toLocaleDateString('es-ES',{timeZone:'UTC'}):'Sin fecha de comprobación normalizada'}</p><ul class="desk-facts">${chosen.map(deskFactHtml).join('')}</ul>${rest.length?`<details><summary>Ver los ${rest.length} datos restantes</summary><ul class="desk-facts">${rest.map(deskFactHtml).join('')}</ul></details>`:''}<div class="desk-action"><b>Próxima acción propuesta</b><p>${esc(deskAction(r))}</p></div></article>`;}).join('')||'<div class="desk-empty"><h3>No hay resultados con estos filtros</h3><p>Prueba con otro término o amplía el ámbito. Aquí sólo se muestran fichas respaldadas por evidencias específicas.</p></div>';
    $('#deskMore').hidden=rows.length<=state.deskLimit;
  }
  function exportDeskBrief(){
    const O=window.WestconObservatory,rows=deskSelection();if(!rows.length){toast('No hay fichas para exportar con estos filtros.');return;}
    const lines=['# Briefing · Observatorio Westcon Iberia','Generado: '+new Date().toLocaleString('es-ES'),'Publicación de datos: '+(state.lastRun?.finished_at||'sin fecha'),'Búsqueda: '+($('#deskSearch')?.value||'Todas')+' · Ámbito: '+($('#deskScope')?.value||'Todos')+' · Tipo: '+($('#deskSection')?.selectedOptions?.[0]?.text||'Todos'),'Hitos próximos: '+($('#deskUpcoming')?.checked?'sí':'no')+' · Solo seguimiento: '+($('#deskWatched')?.checked?'sí':'no'),'Las acciones son propuestas; los hitos y el estado deben confirmarse en el expediente.',''];
    for(const r of rows){lines.push('## '+r.name,r.label+' · '+r.scope);for(const f of r.facts){lines.push('- '+f.label+': '+f.value);for(const ev of f.evidence)lines.push('  Fuente: '+(ev.source||ev.title||'Documental')+' · '+(O.safeUrl(ev.url)||ev.document||ev.document_id||'Westcon vigente'));}lines.push('Próxima acción propuesta: '+deskAction(r),'');}
    const blob=new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='westcon-briefing-'+new Date().toISOString().slice(0,10)+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function renderObservatorio(){
    const el=$('#observatorioBody');if(!el)return;
    const run=state.lastRun||{},q=run.research_quality||{},g=run.gap_status_summary||{},debt=g.by_status||{};
    const priorities=run.gap_priority?.tiers||{};
    const valid=run.status==='published';
    const count=(v)=>Number.isFinite(Number(v))?Number(v).toLocaleString('es-ES'):'—';
    const counts=state.manifest?.counts||{};
    const historical=state.historicalSummary?.generated_at===state.manifest?.generated_at?state.historicalSummary:null;
    const stat=(title,value,note)=>'<article class="observatorio-card"><span>'+esc(title)+'</span><strong>'+esc(count(value))+'</strong><small>'+esc(note)+'</small></article>';
    const statusLabels=[
      ['not-researched','Sin investigación registrada'],
      ['not-found','Búsqueda sin resultado suficiente'],
      ['historical-validation','Pistas históricas por validar'],
      ['insufficient-support','Evidencias insuficientes'],
      ['derivation-pending','Cálculos pendientes'],
      ['source-unavailable','Problemas con fuentes']
    ];
    const rows=statusLabels.filter(([key])=>Number(debt[key]||0)>0).map(([key,label])=>'<tr><td>'+esc(label)+'</td><td>'+esc(count(debt[key]))+'</td></tr>').join('');
    const nav=[['fabricantes','Fabricantes'],['mayoristas','Mayoristas'],['integradores','Partners e integradores'],['clientes','Clientes y oportunidades'],['tendencias','Tendencias y arquitecturas']];
    el.innerHTML=
      '<div id="commercialDesk"></div><details class="observatorio-audit"><summary>Explorar todas las fichas acreditadas</summary><div id="decisionDesk"></div></details><details class="observatorio-audit"><summary>Estado de los datos y de la investigación</summary><div class="observatorio-ribbon">'+(valid?'Última publicación validada: ':'Última publicación no confirmada: ')+esc(localDateTime(run.finished_at||state.data?.meta?.generated_at||''))+
      ' · Calidad de integridad: '+esc(run.quality_score??'no disponible')+'/100. Esta puntuación NO equivale a cobertura del mercado.</div>'+
      '<div class="observatorio-kpis">'+
      stat('Fabricantes Westcon',run.manufacturers??counts.manufacturers,'Entidades monitorizadas')+
      stat('Integradores',run.integrators??counts.integrators,'Fichas de ecosistema')+
      stat('Mayoristas',run.distributors??counts.distributors,'Comparación competitiva')+
      stat('Clientes',run.clients??(Number(counts.clients_public||0)+Number(counts.clients_private||0)),'Cuentas y contratación')+
      stat('Expedientes abiertos / fecha desconocida',run.procurement_lifecycle?.currently_active_or_date_unknown,'Solo expedientes con número identificable')+
      '</div>'+
      '<div class="observatorio-panels">'+
      '<section class="observatorio-panel"><h2>Qué aportó la última investigación</h2><p>Los hallazgos no equivalen automáticamente a oportunidades de venta.</p>'+
      '<div class="observatorio-kpis observatorio-kpis-small">'+
      stat('Valores añadidos',q.values_added,'Nuevos datos')+
      stat('Evidencias aceptadas',q.accepted_evidences,'Pueden corroborar valores existentes')+
      stat('Entidades añadidas',q.entities_added,'Requieren contexto comercial')+
      stat('Expedientes cerrados o vencidos',run.procurement_lifecycle?.closed_or_deadline_expired,'Solo expedientes; se conserva su historial')+
      '</div></section>'+
      '<section class="observatorio-panel"><h2>Estado de la investigación</h2><p>'+esc(count(run.research_gaps))+' tareas de verificación e investigación abiertas.</p><p>'+esc(methodAuditLabel())+'</p>'+
      (rows?'<table class="observatorio-debt"><tbody>'+rows+'</tbody></table>':'<p>El desglose por estados estará disponible tras la próxima publicación del motor actualizado.</p>')+
      '<p>Prioridad elevada (P0 + P1): '+esc(count(Number(priorities.P0||0)+Number(priorities.P1||0)))+' tareas, sujetas a relevancia y acreditación.</p></section></div>'+
      '<div class="observatorio-panel"><h2>Inteligencia con memoria histórica</h2>'+
      (historical?'<p><strong>'+esc(count(historical.claims))+'</strong> afirmaciones pendientes tienen fuentes históricas enlazadas en su campo. '+esc(count(historical.unique_urls))+' URLs históricas diferentes recuperadas. Son <strong>referencias para revalidar, no hechos confirmados</strong>.</p>':
      '<p>La memoria histórica del dataset actual no está disponible o su fecha no coincide con la publicación.</p>')+
      (run.historical_trails?.claim_review?'<p><strong>Revisión individualizada:</strong> '+
        esc(count(run.historical_trails.claim_review.reviewed))+' afirmaciones contrastadas contra el dataset acreditado actual; '+
        esc(count(run.historical_trails.claim_review.accredited_existing))+' ya tienen soporte actual en el campo exacto; '+
        esc(count(run.historical_trails.claim_review.pending_revalidation))+' requieren lectura de contenido. Este cotejo automático no equivale a validar de nuevo cada fuente externa.</p>':'')+
      ''+
      '<p>El detalle histórico permanece en el repositorio de investigación; sólo se publica este resumen agregado. Una URL accesible no acredita un hecho.</p>'+
      '<p><a href="memoria-historica.html">Por qué no mostramos hipótesis históricas</a></p></div>'+
      '<div class="observatorio-panel"><h2>Explorar el observatorio</h2><p>Consulta la información con sus fuentes y fechas antes de convertir una señal en una propuesta comercial.</p>'+
      '<div class="observatorio-links">'+nav.map(([id,label])=>'<button type="button" data-observatorio-jump="'+esc(id)+'">'+esc(label)+' →</button>').join('')+'</div></div></details>';
    renderDecisionDesk();
    window.WestconCommercial?.mount($('#commercialDesk'),state.deskRows||[]);
  }
  function renderActiveView(){
    ({fabricantes:renderManufacturers,mayoristas:renderDistributors,integradores:renderIntegrators,clientes:renderClients,tendencias:renderTrends}[state.view]||(()=>{}))();
  }
  async function load(){
    const [res, runRes, historyRes, newsDatesRes, pressRes] = await Promise.all([
      fetch('data/public/manifest.json', {cache:'no-store'}),
      fetch('data/public/last_run.json', {cache:'no-store'}).catch(()=>null),
      fetch('data/public/historical/current/summary.json', {cache:'no-store'}).catch(()=>null),
      fetch('data/public/news_publication_dates.json', {cache:'no-store'}).catch(()=>null),
      fetch('assets/app/section-news.json',{cache:'no-store'}).catch(()=>null)
    ]);
    if(!res.ok) throw new Error(`No se pudo cargar data/public/manifest.json (${res.status})`);
    state.manifest = await res.json();
    state.data={meta:state.manifest.meta||{},schemas:state.manifest.schemas||{},source_catalog:state.manifest.source_catalog||{}};
    configureSectionSchemas(state.data.schemas);
    migrateBusinessTablePrefs();
    for(const section of PUBLIC_SECTIONS) state.data[section]=[];
    if(runRes?.ok){ try{ state.lastRun = await runRes.json(); }catch(_){ state.lastRun=null; } }
    state.press=pressRes?.ok?await pressRes.json().catch(()=>[]):[];
    window.WestconPublicationDates={};
    if(newsDatesRes?.ok){try{window.WestconPublicationDates=(await newsDatesRes.json()).dates||{};}catch(_){}}
    if(historyRes?.ok){ try{state.historicalSummary=await historyRes.json();}catch(_){state.historicalSummary=null;} }
    // Historical claim-level reports stay in the research repository. The
    // published browser receives aggregates, not rejected candidate records.
    await ensureViewData(state.view);
    bind();
    window.PartnerGroups?.bind(()=>{populateIntegratorVendorFilter();renderIntegrators()});
    renderAll();
  }

  function bind(){
    $$('#tabs [data-view]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    $('#utilityMenuToggle')?.addEventListener('click', e => { e.stopPropagation(); toggleUtilityMenu(); });
    $('#manufacturerSearch')?.addEventListener('input', renderManufacturers);
    $('#integratorSearch')?.addEventListener('input', renderIntegrators);
    $('#integratorScope')?.addEventListener('change', renderIntegrators);
    $('#integratorVendor')?.addEventListener('change', renderIntegrators);
    $('#distributorSearch')?.addEventListener('input', renderDistributors);
    $('#distributorScope')?.addEventListener('change', renderDistributors);
    $('#publicClientSearch')?.addEventListener('input', renderClients);
    $('#publicClientScope')?.addEventListener('change', renderClients);
    $('#publicClientPeriod')?.addEventListener('change', renderClients);
    for(const [section,selector] of [['manufacturers','#manufacturerNewsSearch'],['distributors','#distributorNewsSearch'],['integrators','#integratorNewsSearch'],['clients','#clientNewsSearch'],['trends','#trendNewsSearch']]){
      $(selector)?.addEventListener('input',()=>renderEntityNews(section,state.newsRows?.[section]||[]));
    }
    $('#procurementDownloadCsv')?.addEventListener('click',()=>exportProcurement(state.downloadableNotices||[],'csv'));
    $('#procurementDownloadJson')?.addEventListener('click',()=>exportProcurement(state.downloadableNotices||[],'json'));
    $('#privateClientSearch')?.addEventListener('input', renderClients);
    $('#privateClientScope')?.addEventListener('change', renderClients);
    $('#trendSearch')?.addEventListener('input', renderTrends);
    $('#dataStatusBtn')?.addEventListener('click', () => { closeUtilityMenu(); openModal('updateModal'); });
    $('#confidenceHelpBtn')?.addEventListener('click', () => { closeUtilityMenu(); openModal('confidenceModal'); });
    $('#btnSources')?.addEventListener('click', () => { closeUtilityMenu(); openModal('sourceModal'); });
    $('#btnResearchCriteria')?.addEventListener('click', () => { closeUtilityMenu(); document.querySelector('#tabs [data-view="metodologia"]')?.click(); });
    $('#btnExport')?.addEventListener('click', () => { closeUtilityMenu(); openModal('exportModal'); });
    $$('[data-close]').forEach(btn => btn.addEventListener('click', () => closeModal(btn.dataset.close)));
    $$('.modal').forEach(modal => modal.addEventListener('click', e => { if(e.target===modal) closeModal(modal.id); }));
    document.addEventListener('keydown', e => { if(e.key==='Escape'){ $$('.modal.open').forEach(m=>closeModal(m.id)); closeUtilityMenu(); hideTracePortal(); hideHelpPortal(); } });
    $('#sourceSearch')?.addEventListener('input', renderSourceCatalog);
    $('#criteriaSearch')?.addEventListener('input', renderResearchCriteria);
    $('#exportPdf')?.addEventListener('click', async()=>{await ensureAllData();await exportPdf();});
    $('#exportPptx')?.addEventListener('click', async()=>{await ensureAllData();await exportPptx();});
    $('#filteredReportPrint')?.addEventListener('click', generateFilteredPrintReport);
    $('#filteredReportCsv')?.addEventListener('click', generateFilteredCsv);
    $('#filteredReportPptx')?.addEventListener('click', generateFilteredPptx);
    $('#textSmaller')?.addEventListener('click', () => changeTextScale(-0.1));
    $('#textLarger')?.addEventListener('click', () => changeTextScale(0.1));
    $('#textReset')?.addEventListener('click', resetTextScale);
    document.addEventListener('click', e=>{
      const noticeDownload=e.target.closest('[data-download-notice]');if(noticeDownload){const row=(state.downloadableNotices||[]).find(x=>String(x.id)===noticeDownload.dataset.downloadNotice);if(row)exportProcurement([row],'json');return;}
      const newsMore=e.target.closest('[data-news-more]');if(newsMore){const section=newsMore.dataset.newsMore;state.newsExpanded=state.newsExpanded||{};state.newsExpanded[section]=!state.newsExpanded[section];renderEntityNews(section,state.newsRows?.[section]||[]);return;}
      const focusToggle=e.target.closest('[data-evidence-first]'); if(focusToggle){toggleEvidenceFirst(focusToggle.dataset.evidenceFirst);return;}
      const more=e.target.closest('[data-more-tags]'); if(more){ const box=more.closest('.tag-list'); box?.classList.toggle('expanded'); more.textContent=box?.classList.contains('expanded')?'Mostrar menos':more.dataset.label; }
      const moreText=e.target.closest('[data-more-text]'); if(moreText){ const box=moreText.closest('.scalar-compact'); box?.classList.toggle('expanded'); moreText.textContent=box?.classList.contains('expanded')?'Ver menos':'Ver más'; e.stopPropagation(); }
      const legend=e.target.closest('[data-trend-index]');
      if(legend){
        const id=legend.dataset.trendIndex;
        $$('[data-trend-index]').forEach(n=>n.classList.toggle('active',n.dataset.trendIndex===id));
        const sheet=document.getElementById('tema-'+legend.dataset.topic);
        if(sheet){sheet.open=true;sheet.scrollIntoView({block:'start'});sheet.querySelector('summary')?.focus({preventScroll:true});}
      }
      const actorLegend=e.target.closest('[data-actor-index]'); if(actorLegend){ const id=actorLegend.dataset.actorIndex; $$('.actor-point').forEach(n=>n.classList.toggle('active',n.dataset.actorIndex===id)); }
      const confidenceHelp=e.target.closest('[data-confidence-help]'); if(confidenceHelp){ openModal('confidenceModal'); e.preventDefault(); e.stopPropagation(); }
      const helpIcon=e.target.closest('.help-icon'); if(helpIcon){const wrap=helpIcon.closest('.help-wrap');if(wrap){showHelpPortal(wrap);e.preventDefault();e.stopPropagation();return;}}
      const traceMark=e.target.closest('.trace-mark'); if(traceMark){const trace=traceMark.closest('.traceable');if(trace){showTracePortal(trace);e.preventDefault();e.stopPropagation();return;}}
      const trace=e.target.closest('.traceable');
      if(trace && !e.target.closest('a,button,input,select,textarea')){showTracePortal(trace);e.preventDefault();e.stopPropagation();return;}
      if(!e.target.closest('#tracePortal')) hideTracePortal();
      if(!e.target.closest('#helpPortal')) hideHelpPortal();
      if(!e.target.closest('.utility-wrap')) closeUtilityMenu();
      const th=e.target.closest('th[data-col]'); if(th && !e.target.closest('.help-icon')){ toggleSort(th.closest('table')?.dataset.view, th.dataset.col); }
    });
    $('#tracePortal')?.addEventListener('wheel', e=>e.stopPropagation(), {passive:true});
    $('#helpPortal')?.addEventListener('wheel', e=>e.stopPropagation(), {passive:true});
    window.addEventListener('scroll', ()=>{ repositionTracePortal(); repositionHelpPortal(); }, true);
    window.addEventListener('resize', ()=>{ repositionTracePortal(); repositionHelpPortal(); });
    document.addEventListener('keydown', e=>{
      if((e.key==='Enter'||e.key===' ') && e.target.matches('.traceable')){showTracePortal(e.target);e.preventDefault();}
      if((e.key==='Enter'||e.key===' ') && e.target.matches('.help-icon')){const wrap=e.target.closest('.help-wrap');if(wrap)showHelpPortal(wrap);e.preventDefault();}
      if(e.key==='Escape'){hideTracePortal();hideHelpPortal();}
    });
    document.addEventListener('dragstart', e=>{ if(e.target.closest('.col-resizer')){e.preventDefault();return;} const th=e.target.closest('th[data-col]'); if(th){state.dragCol=th.dataset.col; e.dataTransfer.effectAllowed='move';}});
    document.addEventListener('dragover', e=>{if(e.target.closest('th[data-col]')) e.preventDefault();});
    document.addEventListener('drop', e=>{ const th=e.target.closest('th[data-col]'); if(!th||!state.dragCol)return; e.preventDefault(); reorderColumn(th.closest('table')?.dataset.view,state.dragCol,th.dataset.col); state.dragCol=null;});
    document.addEventListener('change', e=>{
      const cb=e.target.closest('[data-col-toggle]');if(cb)setColumnVisible(cb.dataset.view,cb.dataset.colToggle,cb.checked);
      if(e.target.matches('[data-column-search]'))filterColumnMenu(e.target);
      if(e.target.closest('[data-filter-control]'))handleFilterControl(e.target,true);
    });
    document.addEventListener('input', e=>{
      if(e.target.matches('[data-column-search]'))filterColumnMenu(e.target);
      if(e.target.closest('[data-filter-value]'))handleFilterControl(e.target,false);
    });
    document.addEventListener('toggle',e=>{const panel=e.target.closest?.('[data-analysis-panel]');if(panel)state.analysisOpen[panel.dataset.analysisPanel]=panel.open;},true);
    document.addEventListener('click', e=>{
      const b=e.target.closest('[data-table-reset]');if(b){resetTablePrefs(b.dataset.tableReset);e.preventDefault();return;}
      const action=e.target.closest('[data-column-action]');if(action){handleColumnAction(action);e.preventDefault();return;}
      const filterAction=e.target.closest('[data-filter-action]');if(filterAction){handleFilterAction(filterAction);e.preventDefault();return;}
      const reportAction=e.target.closest('[data-report-action]');if(reportAction){handleReportColumnAction(reportAction);e.preventDefault();return;}
    });
    document.addEventListener('pointerdown', e=>{const h=e.target.closest('.col-resizer');if(!h)return;const th=h.closest('th[data-col]'),table=th?.closest('table');if(!th||!table)return;e.preventDefault();state.resize={view:table.dataset.view,col:th.dataset.col,startX:e.clientX,startW:th.getBoundingClientRect().width};document.body.classList.add('resizing-cols');});
    document.addEventListener('pointermove', e=>{if(!state.resize)return;const w=Math.max(110,Math.min(520,state.resize.startW+(e.clientX-state.resize.startX)));setColumnWidth(state.resize.view,state.resize.col,w,false);});
    document.addEventListener('pointerup', ()=>{if(state.resize){setColumnWidth(state.resize.view,state.resize.col,currentColumnWidth(state.resize.view,state.resize.col),true);state.resize=null;document.body.classList.remove('resizing-cols');}});
    applyTextScale();
  }

  function applyTextScale(){
    state.fontScale=Math.max(0.9,Math.min(1.5,Number(state.fontScale)||1));
    document.documentElement.style.setProperty('--font-scale', String(state.fontScale));
    const pct=$('#textReset'); if(pct) pct.textContent=`${Math.round(state.fontScale*100)}%`;
    localStorage.setItem('westcon-font-scale', String(state.fontScale));
  }
  function changeTextScale(delta){ state.fontScale=Math.round((state.fontScale+delta)*10)/10; applyTextScale(); }
  function resetTextScale(){ state.fontScale=1; applyTextScale(); }

  function populateIntegratorVendorFilter(){
    const sel=$('#integratorVendor'); if(!sel||!state.data) return;
    const current=sel.value||'all';
    const names=[...new Set([...activeManufacturers().map(x=>x.name).filter(Boolean),...(window.PartnerGroups?.brands()||[])])].sort((a,b)=>a.localeCompare(b,'es'));
    sel.innerHTML='<option value="all">Todos los fabricantes Westcon</option>'+names.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
    if([...sel.options].some(o=>o.value===current)) sel.value=current;
  }

  async function switchView(id){
    state.view=id;
    $$('.view').forEach(v=>v.classList.toggle('active',v.id===id));
    $$('#tabs [data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));
    closeUtilityMenu(); hideTracePortal();
    try{await ensureViewData(id); if(id==='integradores') populateIntegratorVendorFilter(); renderActiveView();}
    catch(err){console.error(err);toast('No se pudo cargar la sección seleccionada');}
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function openModal(id){ hideTracePortal(); const el=$('#'+id); if(el){ el.classList.add('open'); el.setAttribute('aria-hidden','false'); } }
  function closeModal(id){ const el=$('#'+id); if(el){ el.classList.remove('open'); el.setAttribute('aria-hidden','true'); } }

  function toggleUtilityMenu(){
    const menu=$('#utilityMenu'),btn=$('#utilityMenuToggle'); if(!menu||!btn)return;
    const open=!menu.classList.contains('open');
    menu.classList.toggle('open',open); menu.setAttribute('aria-hidden',String(!open)); btn.setAttribute('aria-expanded',String(open));
  }
  function closeUtilityMenu(){ const menu=$('#utilityMenu'),btn=$('#utilityMenuToggle'); if(menu){menu.classList.remove('open');menu.setAttribute('aria-hidden','true');} if(btn)btn.setAttribute('aria-expanded','false'); }

  let traceHideTimer=null, helpHideTimer=null;
  function cancelTraceHide(){ if(traceHideTimer){clearTimeout(traceHideTimer);traceHideTimer=null;} }
  function scheduleTraceHide(){ cancelTraceHide(); traceHideTimer=setTimeout(hideTracePortal,420); }
  function hideTracePortal(){ cancelTraceHide(); const portal=$('#tracePortal'); if(portal){portal.classList.remove('open');portal.setAttribute('aria-hidden','true');portal.innerHTML='';} state.traceSource=null; }
  function positionPortal(portal, source){
    if(!portal||!source||!portal.classList.contains('open'))return;
    const rect=source.getBoundingClientRect(),pr=portal.getBoundingClientRect(),pad=12,gap=9;
    let left=rect.left; if(left+pr.width>window.innerWidth-pad)left=window.innerWidth-pr.width-pad; left=Math.max(pad,left);
    let top=rect.bottom+gap; if(top+pr.height>window.innerHeight-pad)top=Math.max(pad,rect.top-pr.height-gap);
    portal.style.left=`${Math.round(left)}px`;portal.style.top=`${Math.round(top)}px`;
  }
  function showTracePortal(trace){
    const source=trace?.querySelector(':scope > .trace-popover'),portal=$('#tracePortal');if(!source||!portal)return;
    cancelTraceHide();state.traceSource=trace;portal.innerHTML=`<button class="floating-close" type="button" aria-label="Cerrar">×</button>${source.innerHTML}`;portal.classList.add('open');portal.setAttribute('aria-hidden','false');
    portal.querySelector('.floating-close')?.addEventListener('click',hideTracePortal);positionPortal(portal,trace);
  }
  function repositionTracePortal(){if(state.traceSource)positionPortal($('#tracePortal'),state.traceSource);}
  function cancelHelpHide(){if(helpHideTimer){clearTimeout(helpHideTimer);helpHideTimer=null;}}
  function scheduleHelpHide(){cancelHelpHide();helpHideTimer=setTimeout(hideHelpPortal,360);}
  function hideHelpPortal(){cancelHelpHide();const portal=$('#helpPortal');if(portal){portal.classList.remove('open');portal.setAttribute('aria-hidden','true');portal.textContent='';}state.helpSource=null;}
  function showHelpPortal(wrap){const source=wrap?.querySelector('.help-tip'),portal=$('#helpPortal');if(!source||!portal)return;cancelHelpHide();state.helpSource=wrap;portal.textContent=source.textContent||'';portal.classList.add('open');portal.setAttribute('aria-hidden','false');positionPortal(portal,wrap);}
  function repositionHelpPortal(){if(state.helpSource)positionPortal($('#helpPortal'),state.helpSource);}

  function valueText(value){
    if(Array.isArray(value)) return value.map(v => typeof v==='object' ? JSON.stringify(v) : String(v)).join(' · ');
    if(typeof value==='object') return JSON.stringify(value);
    return String(value ?? '');
  }
  function rowBlob(row){
    return norm([row.name,...Object.values(row.fields||{}).flatMap(f=>{
      if(Array.isArray(f.value))return supportedListValues(f).map(valueText);
      return sourcedScalarForTable(f)?[valueText(f.value)]:[];
    })].join(' '));
  }
  function confidencePct(x){const n=Number(x??0);return Math.round((n<=1?n*100:n));}
  function bandLabel(b){return b==='high'?'VERDE · evidencia fuerte':b==='medium'?'AMARILLO · evidencia parcial':'ROJO · señal o indicio';}
  function sourceItem(ev, score, band){
    const title=esc(ev.title||ev.source||'Evidencia'), source=esc(ev.source||'Fuente pública');
    const provenance=String(ev.provenance_origin||'').toUpperCase();
    const tier=String(ev.intelligence_tier||'');
    const role=ev.source_role||({A1:'Fuente documental Westcon',A2:'Fuente pública primaria',B:'Analista / fuente especializada',C:'Fuente pública secundaria'})[tier]||'Fuente acreditativa';
    const isWestconDoc=provenance==='WESTCON_DOCUMENT'||String(ev.source_type||'').toLowerCase().includes('westcon-document');
    const fresh=ev.freshness_status?`Vigencia: ${ev.freshness_status}${Number.isFinite(Number(ev.age_days))?` · ${ev.age_days} días`:''}`:'';
    const doc=ev.document?`Documento: ${ev.document}${ev.slide?` · slide ${ev.slide}`:''}`:'';
    const atomic=ev.atomic&&ev.item_value?`Dato documentado: ${ev.item_value}`:'';
    const revalidation=ev.revalidation?`Revalidación: ${ev.revalidation}`:'';
    const meta=[`Clase: ${role}`,isWestconDoc?'Tipo: Documento Westcon':(ev.type||ev.source_type),ev.date,ev.country||ev.scope,doc,atomic,fresh].filter(Boolean).map(esc).join(' · ');
    const noLink=isWestconDoc&&!ev.url?'<small class="source-document-note">Documento aportado al proyecto · sin URL pública</small>':'';
    return `<div class="source-item ${isWestconDoc?'westcon-document-source':''}"><div class="source-confidence ${esc(band||'low')}"><b>${confidencePct(score)}%</b><span>dato</span></div><div><b>${source}</b><span>${title}</span>${ev.description?`<p>${esc(ev.description)}</p>`:''}${meta?`<small>${meta}</small>`:''}${revalidation?`<small>${esc(revalidation)}</small>`:''}${noLink}${ev.url?`<a href="${esc(ev.url)}" target="_blank" rel="noopener">Abrir fuente ↗</a>`:''}</div></div>`;
  }

  function deriveConfidenceFactors(field,item,band,evidence){
    const stored=item?.confidence_factors||field?.confidence_factors; if(Array.isArray(stored)&&stored.length)return stored;
    const factors=[], independent=new Set(evidence.map(ev=>norm(ev.source||ev.url||ev.title)).filter(Boolean)).size;
    const blobs=evidence.map(ev=>norm([ev.type,ev.method,ev.source,ev.source_type,ev.source_grade,ev.provenance_origin,ev.url].join(' ')));
    const official=blobs.filter(b=>/(official|primary|partner-locator|partner-directory|user-provided|vendor-own|integrator-own|westcon-document|a-westcon|document-provenance)/.test(b)).length;
    const indirect=blobs.filter(b=>/(job|career|vacan|aggregator|semantic|discovery|secondary)/.test(b)).length;
    const stale=evidence.filter(ev=>ev.freshness_status==='stale').length, aging=evidence.filter(ev=>ev.freshness_status==='aging').length;
    factors.push(independent>=2?`Corroboración: ${independent} fuentes/evidencias independientes.`:'Corroboración limitada: solo una fuente/evidencia independiente.');
    factors.push(official?`Calidad: ${official} evidencia(s) oficial(es) o primaria(s).`:'Calidad: todavía no hay evidencia oficial/primaria directa enlazada.');
    if(indirect)factors.push(`Tipo de señal: ${indirect} evidencia(s) son indirectas; aportan contexto o indicio, no confirmación aislada.`);
    if(stale)factors.push(`Vigencia: ${stale} evidencia(s) están fuera de ventana y requieren revalidación.`); else if(aging)factors.push(`Vigencia: ${aging} evidencia(s) están envejeciendo.`);
    if(band==='medium')factors.push('Para subir a alta: más corroboración, una fuente oficial/directa o evidencia más reciente.');
    if(band==='low')factors.push('Para subir: corroborar el indicio con fuente oficial/directa o varias evidencias independientes actuales.');
    return factors;
  }

  function traceable(field, inner, item=null){
    const allEvidence=(item===null?(field?.evidence||[]):(item?.evidence||[]));
    const isHistorical=ev=>String(ev?.intelligence_tier||'')==='H'||/HISTORICAL|ARCHIVE|REPORT_CORROBORATION|LEGACY_UNRESOLVED/.test(String(ev?.provenance_origin||'').toUpperCase());
    const currentEvidence=allEvidence.filter(ev=>!isHistorical(ev));
    const evidence=currentEvidence.slice(0,8);
    const score=item?.confidence ?? field?.confidence ?? 0.66;
    const band=atomicCurrentProof(evidence)?(score>=.8?'high':score>=.6?'medium':'low'):'low';
    const reason=item?.confidence_reason || field?.confidence_reason || '';
    const storedQualifier=item?.qualifier||field?.qualifier;
    const qualifier=atomicCurrentProof(evidence)&&storedQualifier==='Dato histórico preservado; procedencia específica pendiente de reconstrucción.'
      ?'Dato acreditado mediante las fuentes específicas mostradas a continuación.':storedQualifier;
    const competitionTargets=Array.isArray(item?.competes_with_westcon)?item.competes_with_westcon.filter(Boolean):[];
    const competitionInfo=item?.competition_mapping_status==='EVIDENCIADO'&&competitionTargets.length?`<div class="confidence-why"><b>Competencia documentada con</b><p>${esc(competitionTargets.join(' · '))}</p></div>`:'';
    const claim=item?.claim_type||field?.claim_type||'fact';
    const factScore=item?.fact_confidence??field?.fact_confidence??score;
    const interpretationScore=item?.interpretation_confidence??field?.interpretation_confidence??Math.min(score,.7);
    const actionRisk=item?.action_risk||field?.action_risk||'medio';
    const claimLabel=claim==='signal'?'Señal':claim==='interpretation'?'Interpretación':'Hecho';
    const levelLabel=bandLabel(band);
    const factors=deriveConfidenceFactors(field,item,band,evidence);
    const why=(band==='medium'||band==='low')?`<div class="confidence-why"><b>Por qué tiene este nivel</b><ul>${factors.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';
    const sources=evidence.length?evidence.map(ev=>sourceItem(ev,factScore,band)).join(''):'<p class="atomic-evidence-missing">Sin fuente actual acreditada para esta afirmación.</p>';
    const pending='';
    const archaeology=sourceArchaeology(field,item);
    return `<div class="traceable ${evidence.length?'':'pending-source'}" tabindex="0"><div class="trace-value">${inner}${pending}</div><span class="trace-mark confidence-dot ${esc(evidence.length?band:'low')}" title="${esc(evidence.length?levelLabel:'Pendiente de verificación')}">i</span><div class="trace-popover"><strong>TRAZABILIDAD DEL DATO</strong><div class="claim-kind">${esc(claimLabel)} · ${esc(evidence.length?levelLabel:'Pendiente de verificación')}</div><div class="confidence-three"><span><b>${confidencePct(factScore)}%</b>Hecho</span><span><b>${confidencePct(interpretationScore)}%</b>Interpretación</span><span><b>${esc(actionRisk)}</b>Riesgo de acción</span></div>${band!=='high'&&reason?`<p class="confidence-explain">${esc(reason)}</p>`:''}${why}${competitionInfo}${qualifier?`<span class="qualifier">${esc(qualifier)}</span>`:''}<div class="trace-source-heading">Fuentes actuales que sostienen este dato</div>${sources}${archaeology}<button type="button" class="confidence-help-link" data-confidence-help>¿Cómo se calcula e interpreta la confianza?</button></div></div>`;
  }

  function itemFor(field,value,index){
    const items=field?.items||[], wanted=norm(typeof value==='object'?JSON.stringify(value):value);
    return items.find(x=>norm(typeof x?.value==='object'?JSON.stringify(x.value):x?.value)===wanted)
      ||{value,evidence:[],confidence:field?.confidence,confidence_band:field?.confidence_band,claim_type:field?.claim_type};
  }
  function atomicCurrentProof(evidence){
    return Array.isArray(evidence)&&evidence.some(ev=>{
      if(!ev||typeof ev!=='object'||ev.accrediting===false||ev.contradicted||['stale','rejected','contradicted'].includes(String(ev.freshness_status||'')))return false;
      const origin=String(ev.provenance_origin||'').toUpperCase();
      if(/HISTORICAL|ARCHIVE|REPORT_CORROBORATION|RESEARCH_SEED|LEGACY_UNRESOLVED/.test(origin))return false;
      if(origin==='WESTCON_DOCUMENT')return false;
      if(origin==='WESTCON_FIRST_PARTY_CURRENT'&&ev.statement_id)return ev.accrediting===true&&ev.atomic===true&&ev.source_binding==='claim-specific'&&ev.westcon_claim_scope==='portfolio-membership'&&['westcon_spain','westcon_portugal','scope','portfolio'].includes(ev.field);
      if(ev.official===true&&ev.source_type==='official-procurement-api'&&String(ev.method||'').startsWith('ted-search-api-v3')&&String(ev.url||'').startsWith('https://ted.europa.eu/en/notice/-/detail/'))return true;
      return ev.atomic===true&&['claim-specific','atomic-item','entity-owned-item'].includes(ev.source_binding)&&
        Boolean(ev.field)&&Object.prototype.hasOwnProperty.call(ev,'item_value')&&
        (/WESTCON_DOCUMENT_CURRENT|WESTCON_FIRST_PARTY_CURRENT/.test(origin)
          ?Boolean(ev.document||ev.document_id||ev.statement_id||ev.url)
          :/^https?:\/\//i.test(String(ev.url||'')));
    });
  }
  function sourcedScalarForTable(field){
    if(!field||!hasValue(field.value))return false;
    // Do not present unsupported individual values as established facts.
    // Retain the underlying record and its research leads unchanged.
    if(Array.isArray(field.value))return true;
    return atomicCurrentProof(field.evidence);
  }
  function supportedListValues(field){
    const values=Array.isArray(field?.value)?field.value:[];
    return values.filter((value,index)=>atomicCurrentProof(itemFor(field,value,index).evidence));
  }
  function tagHtml(field,value,index,extra=''){
    const rawItem=itemFor(field,value,index), item=(!Array.isArray(field?.value)&&!rawItem.evidence?.length)?{...rawItem,evidence:field?.evidence||[]}:rawItem;
    const score=item?.confidence??field?.confidence??.66, band=atomicCurrentProof(item.evidence||field?.evidence)?(score>=.8?'high':score>=.6?'medium':'low'):'low';
    const raw=typeof value==='object'?JSON.stringify(value):String(value??'');
    return traceable(field,`<span class="tag confidence-tag ${esc(band)} ${extra}"><span class="tag-label" title="${esc(raw)}">${esc(raw)}</span><small>${confidencePct(score)}%</small></span>`,item);
  }
  function pendingTagHtml(field,value,index){
    return '';
  }
  function compactScalar(value, max=150){
    const raw=String(value??'');
    if(raw.length<=max) return esc(raw);
    const cut=raw.slice(0,max).replace(/\s+\S*$/,'').trim();
    return `<span class="scalar-compact"><span class="scalar-preview">${esc(cut)}…</span><span class="scalar-full">${esc(raw)}</span><button type="button" class="more-text" data-more-text>Ver más</button></span>`;
  }
  function listLimit(value, context='table'){
    const long=value.filter(v=>String(typeof v==='object'?JSON.stringify(v):v).length>34).length;
    if(context==='trend') return (value.length>=4 || long>=1) ? 2 : 3;
    if(context==='card') return (value.length>=6 || long>=2) ? 3 : 4;
    if(value.length>=5 || long>=1) return 2;
    return 3;
  }
  const CATEGORICAL_FIELDS=new Set(['domain','technology_domains','subcategories','roles','category','vendor_type','scope','westcon_area']);
  function renderValue(field, limit=null, context='table', columnId=''){
    const value=field?.value;
    if(Array.isArray(value)){
      if(value.length&&typeof value[0]==='object'&&value[0].layer){
        // Preserve the original layer structure, but expose every manufacturer
        // as the SAME evidence-colored, clickable tab as an ordinary list.
        // Do not apply listLimit: these are complete architectural mappings.
        // A flat, always-visible manufacturer roster makes the architectural
        // mapping legible even where nested cards are clipped by layout.
        // Each manufacturer preserves its strongest exact per-layer evidence;
        // duplicate appearances without proof do not become accredited.
        // Historical merges sometimes repeat the very same layer several
        // times. Collapse presentation duplicates, retaining the strongest
        // claim-specific proof for each layer/vendor pair.
        // Defence in depth: this also protects a cached/older public snapshot
        // until the server has regenerated its strictly filtered projection.
        const vendorWithExactLayerProof=(layer,vendor,index)=>{
          const item=itemFor({value:layer.vendors||[],items:layer.vendor_items||[],evidence:[]},vendor,index);
          const evidence=(item.evidence||[]).filter(ev=>ev&&ev.atomic===true&&
            ev.source_binding==='claim-specific'&&ev.field==='layers'&&
            norm(ev.item_value)===norm(vendor)&&norm(ev.layer)===norm(layer.layer));
          return {...item,evidence};
        };
        const distinctLayers=new Map();
        for(const layer of value){
          const key=norm(layer.layer);
          if(!distinctLayers.has(key)){
            distinctLayers.set(key,{...layer,vendors:[...(layer.vendors||[])],
              vendor_items:(layer.vendors||[]).map((vendor,i)=>vendorWithExactLayerProof(layer,vendor,i))});
            continue;
          }
          const kept=distinctLayers.get(key);
          for(const [index,vendor] of (layer.vendors||[]).entries()){
            const id=norm(vendor);
            const candidate=vendorWithExactLayerProof(layer,vendor,index);
            const at=kept.vendors.findIndex(x=>norm(x)===id);
            if(at<0){kept.vendors.push(vendor);kept.vendor_items.push(candidate);continue;}
            const previous=itemFor({value:kept.vendors,items:kept.vendor_items||[],evidence:[]},vendor,at);
            if(!atomicCurrentProof(previous.evidence)&&atomicCurrentProof(candidate.evidence)){
              const pos=kept.vendor_items.findIndex(x=>norm(x.value)===id);
              if(pos>=0)kept.vendor_items[pos]=candidate;
            }
          }
        }
        const displayLayers=[...distinctLayers.values()].filter(layer=>
          (layer.vendors||[]).some((vendor,i)=>atomicCurrentProof(
            itemFor({value:layer.vendors,items:layer.vendor_items||[]},vendor,i).evidence)));
        if(!displayLayers.length)return '';
        const vendorIndex=new Map();
        for(const layer of displayLayers){
          const vendors=Array.isArray(layer.vendors)?layer.vendors:[];
          for(const [i,vendor] of vendors.entries()){
            const name=String(vendor||'').trim();
            if(!name)continue;
            const candidate=itemFor({value:vendors,items:layer.vendor_items||[],evidence:[]},vendor,i);
            const key=norm(name);
            const existing=vendorIndex.get(key);
            if(!existing || (!atomicCurrentProof(existing.evidence)&&atomicCurrentProof(candidate.evidence)))
              vendorIndex.set(key,{...candidate,value:name});
          }
        }
        const roster=[...vendorIndex.values()];
        const provenRoster=roster.filter(v=>atomicCurrentProof(v.evidence));
        const rosterField={value:roster.map(v=>v.value),items:roster,evidence:[],_historical:field._historical||[]};
        const rosterHtml=provenRoster.map(vendor=>{
          const i=roster.findIndex(x=>norm(x.value)===norm(vendor.value));
          return '<span class="tag-entry">'+
            tagHtml(rosterField,vendor.value,i)+
            '</span>';
        }).join('');
        const summary='<div class="architecture-vendor-summary"><strong>Fabricantes con encaje acreditado ('+
          provenRoster.length+')</strong><div class="tag-list architecture-vendor-tabs">'+
          rosterHtml+'</div>'+
          '<small>Un encaje funcional no acredita una plataforma SASE completa ni interoperabilidad entre fabricantes.</small></div>';
        return '<div class="architecture-layer-content">'+summary+'<div class="layer-list">'+displayLayers.map(x=>{
          const layerItem=(field.items||[]).find(it=>it?.value?.layer===x.layer);
          const layerField={value:[x.layer],items:layerItem?[{
            ...layerItem,value:x.layer
          }]:[],evidence:[],confidence:layerItem?.confidence??0};
          const heading=layerItem&&atomicCurrentProof(layerItem.evidence)
            ?tagHtml(layerField,x.layer,0,'emphasis')
            :'<b>'+esc(x.layer)+'</b>';
          const vendors=Array.isArray(x.vendors)?x.vendors:[];
          const vendorField={value:vendors,items:x.vendor_items||[],evidence:[],_historical:field._historical||[]};
          const verifiedTags=vendors.map((vendor,i)=>{
            const item=itemFor(vendorField,vendor,i);
            const verified=atomicCurrentProof(item.evidence);
            return verified?'<span class="tag-entry">'+tagHtml(vendorField,vendor,i)+'</span>':'';
          }).join('');
          const count=vendors.filter((vendor,i)=>atomicCurrentProof(itemFor(vendorField,vendor,i).evidence)).length;
          return '<div class="layer"><div class="tag-list layer-heading"><span class="tag-entry">'+
            heading+'</span></div><div class="layer-vendor-caption">Encajes acreditados ('+count+')</div>'+
            '<div class="tag-list layer-vendors">'+
            verifiedTags+'</div></div>';
        }).join('')+'</div></div>';
      }
      // Uniform badges for verified and unverified elements: no mixed dropdowns.
      const elements=value.map((v,i)=>({value:v,index:i,verified:atomicCurrentProof(itemFor(field,v,i).evidence)}))
        .filter(x=>x.verified);
      if(!elements.length)return '';
      const lim=['distributor_overlap','westcon_overlap','westcon_portfolio_unscoped','products_platforms'].includes(columnId)?elements.length:(limit??listLimit(elements.map(x=>x.value),context));
      const tags=elements.map((x,i)=>'<span class="tag-entry '+(i>=lim?'tag-overflow':'')+'">'+
        tagHtml(field,x.value,x.index)+'</span>').join('');
      const more=elements.length>lim?'<button type="button" class="more-tags" data-more-tags data-label="… +'+(elements.length-lim)+'">… +'+(elements.length-lim)+'</button>':'';
      return '<div class="tag-list">'+tags+more+'</div>';
    }
    if(CATEGORICAL_FIELDS.has(columnId)||columnId==='revenue'){
      const verified=atomicCurrentProof(itemFor(field,value,0)?.evidence)||atomicCurrentProof(field?.evidence);
      return verified?'<div class="tag-list categorical-tags"><span class="tag-entry">'+
        tagHtml(field,value,0)+'</span></div>':'';
    }
    if(!sourcedScalarForTable(field))return '';
    const evidence=field?.evidence||[],score=Number(field?.confidence??.85);
    const tone=atomicCurrentProof(evidence)?(score>=.8?'high':score>=.6?'medium':'low'):'unverified';
    return traceable(field,'<span class="tag confidence-tag '+tone+'"><span class="tag-label">'+
      compactScalar(value,context==='table'?110:300)+'</span><small>'+confidencePct(score)+'%</small></span>');

  }
  function allRowEvidence(row){
    const rows=[...(row?.evidence||[])];Object.values(row?.fields||{}).forEach(f=>{rows.push(...(f?.evidence||[]));(f?.items||[]).forEach(it=>rows.push(...(it?.evidence||[])));});
    const map=new Map();rows.forEach(ev=>{if(!ev)return;const k=ev.url||`${ev.document_id||ev.document||''}|${ev.slide||''}|${ev.field||''}|${ev.item_value||''}`;if(k&&!map.has(k))map.set(k,ev);});return [...map.values()];
  }
  function rowConfidence(row){
    // Global confidence is about supported published claims, never the
    // average of numerical estimates stored for unverified fields.
    let supported=0,unsourced=0;const scores=[];
    for(const field of Object.values(row?.fields||{})){
      if(!hasValue(field?.value))continue;
      const value=field.value;
      const items=Array.isArray(value)
        ?value.flatMap(v=>v&&typeof v==='object'&&v.layer
            ?(v.vendors||[]).map((name,i)=>itemFor({
                value:v.vendors||[],items:v.vendor_items||[],evidence:[]},name,i))
            :[itemFor(field,v,0)])
        :[field];
      for(const item of items){
        const proof=atomicCurrentProof(item?.evidence||[]);
        if(proof){
          supported++;
          const strength=Number(item.confidence??field.confidence??.65);
          scores.push(Math.min(1,Math.max(.38,Number.isFinite(strength)?strength:.65)));
        }else{
          unsourced++;
          scores.push(.38);
        }
      }
    }
    const score=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:.38;
    const band=!supported?'low':unsourced?'medium':score>=.8?'high':score>=.6?'medium':'low';
    return {score,band,supported,unsourced};
  }
  function virtualField(row,col){
    const evidence=allRowEvidence(row),confidence=rowConfidence(row);
    if(col.id==='confidence')return {value:confidence.band,confidence:confidence.score,confidence_band:confidence.band,evidence:evidence.filter(ev=>atomicCurrentProof([ev])),claim_type:'interpretation',qualifier:'Resumen de afirmaciones de esta ficha: '+confidence.supported+' acreditadas y '+confidence.unsourced+' sin fuente específica. La confianza global no acredita cada campo por separado.'};
    if(col.id==='last_verified'){
      const dates=evidence.map(ev=>ev.retrieved_at||ev.date).filter(Boolean).map(v=>({raw:v,time:new Date(v).getTime()})).filter(x=>Number.isFinite(x.time)).sort((a,b)=>b.time-a.time);
      return {value:dates[0]?.raw||'',confidence:confidence.score,confidence_band:confidence.band,evidence,claim_type:'fact'};
    }
    if(col.id==='source_summary'){
      const names=[...new Set(evidence.map(ev=>ev.source||ev.title).filter(Boolean))];return {value:names,confidence:confidence.score,confidence_band:confidence.band,evidence,claim_type:'fact'};
    }
    return null;
  }
  function catalogueMatches(row){
    const names=new Map(activeManufacturers().map(v=>[norm(v.name),v.name]));
    const aliases={'amazon web services':'aws','amazon web services (aws)':'aws','f5 networks':'f5','sonarsource':'sonar','cradlepoint':'ericsson cradlepoint'};
    const matches=[];
    for(const item of row.fields?.vendor_relations?.items||[]){
      const key=norm(item.value),name=names.get(aliases[key]||key);
      if(name&&atomicCurrentProof(item.evidence))matches.push({...item,raw:item.value,value:name});
    }
    return matches;
  }
  function distributorOverlap(row){
    const local=row.fields?.westcon_overlap;
    const known=new Set((local?.value||[]).map(norm));
    const extra=(row._channelScope?[]:catalogueMatches(row)).filter(item=>!known.has(norm(item.value))).map(item=>({...item,value:item.value+' · catálogo sin territorio confirmado'}));
    return combineSourcedFields([local,{items:extra,value:extra.map(item=>item.value)}]);
  }
  function linecardRemainderField(row){
    const base=row?.fields?.vendor_relations;if(!base)return null;
    const raw=Array.isArray(base.value)?base.value:(hasValue(base.value)?[base.value]:[]);
    const excluded=new Set((row.fields?.westcon_overlap?.value||[]).map(norm));
    for(const item of catalogueMatches(row))excluded.add(norm(item.raw));
    const value=raw.filter(v=>!excluded.has(norm(typeof v==='object'?JSON.stringify(v):v)));
    const wanted=new Set(value.map(v=>norm(typeof v==='object'?JSON.stringify(v):v)));
    const items=(base.items||[]).filter(it=>wanted.has(norm(typeof it?.value==='object'?JSON.stringify(it.value):it?.value)));
    return {...base,value,items};
  }
  function plausibleRevenueValue(value,globalOnly=false){
    const raw=String(value??'').replace(/\s+/g,' ').trim(),n=norm(raw);
    if(!raw||raw.length>240||!/\d/.test(raw)||!/\b(?:fy\s*)?20\d{2}\b/i.test(raw))return false;
    const currency=/(?:€|£|\$|\b(?:usd|eur|gbp)\b|\beuros?\b|\bdollars?\b|\bdolares?\b|\blibras?\b)/i.test(raw);
    const cue=/(?:\b(?:total |annual |consolidated |group |company )?revenues?\b|\bnet sales\b|\bannual sales\b|\bturnover\b|\bfacturacion\b|\bcifra de negocios\b|\bingresos\b|\bventas\b|\bfaturacao\b|\breceita\b|\bvolume de negocios\b|\bvendas\b)/.test(n);
    if(!currency||!cue)return false;
    if(globalOnly){
      const partial=/(?:\bchannel\b|\bcanal\b|\bpartners?\b|\bspain\b|\bespana\b|\bportugal\b|\biberia\b|\bemea\b|\beurope\b|\beuropa\b|\bsegment\b|\bdivision\b|\bbusiness unit\b|\bunidad de negocio\b|\bmarket\b|\bmercado\b|\bindustry\b|\bindustria\b)/.test(n);
      const total=/(?:\btotal revenue\b|\bconsolidated revenue\b|\bgroup revenue\b|\bcompany revenue\b|\bnet sales\b|\bfacturacion total\b|\bingresos totales\b|\bventas netas\b|\bfaturacao total\b|\breceita total\b|\bvendas liquidas\b)/.test(n);
      if(partial&&!total)return false;
    }
    return true;
  }
  function strictRevenueField(field,col){
    if(!field)return null;
    const isList=Array.isArray(field.value),values=isList?field.value:[field.value],globalOnly=col?.revenue_scope==='global';
    const kept=values.filter(v=>plausibleRevenueValue(v,globalOnly));
    const keys=new Set(kept.map(v=>norm(typeof v==='object'?JSON.stringify(v):v)));
    const items=(field.items||[]).filter(it=>keys.has(norm(typeof it?.value==='object'?JSON.stringify(it.value):it?.value)));
    return {...field,value:isList?kept:(kept[0]??''),items};
  }
  function groupedPublicField(row,col){
    const members=row._members||[row];
    const fields=members.map(member=>publicFieldFor(member,col)).filter(Boolean);
    const combined=combineSourcedFields(fields);
    if(!['westcon_overlap','linecard_remainder'].includes(col.id))return combined;
    // Normalize known aliases for display only; original evidence is retained.
    const aliases={'amazon web services':'aws','amazon web services (aws)':'aws',
      'f5 networks':'f5','sonarsource':'sonar'};
    const labels=new Map(activeManufacturers().map(m=>[norm(m.name),m.name]));
    const items=new Map();
    for(const it of combined.items){
      if(window.WestconVendorHygiene?.nonVendor(it.value,window.WestconVendorHygiene.labelsFromPolicy({})))continue;
      const canonical=aliases[norm(it.value)]||norm(it.value);
      const value=labels.get(canonical)||(canonical==='aws'?'AWS':canonical==='f5'?'F5':it.value);
      const key=norm(value),old=items.get(key);
      if(old){old.evidence.push(...it.evidence);old.confidence=Math.max(old.confidence||0,it.confidence||0);}
      else items.set(key,{...it,value,evidence:[...it.evidence]});
    }
    const overlap=col.id==='linecard_remainder'?groupedPublicField(row,{id:'westcon_overlap'}):null;
    const excluded=new Set((overlap?.value||[]).map(v=>norm(v).replace(/ · (?:país|catalogo|catálogo).*$/,'')));
    const list=[...items.values()].filter(it=>!excluded.has(norm(it.value)));
    return {value:list.map(it=>it.value),items:list,evidence:list.flatMap(it=>it.evidence)};
  }
  function fieldFor(row,col){
    if(row._members){
      const combined=groupedPublicField(row,col);
      const extras=row._members.flatMap(m=>m._partner?window.PartnerGroups.values(m._partner,col.id):[]);
      return {...combined,value:[...new Set([...combined.value,...extras])]};
    }
    const base=publicFieldFor(row,col);
    if(!row._partner)return base;
    const extra=window.PartnerGroups.values(row._partner,col.id);
    if(!extra.length)return base;
    return {...base,value:[...new Set([...(base?.value==null?[]:[base.value].flat()),...extra])]};
  }
  function publicFieldFor(row,col){
    if(col?.id==='notice_id'&&row.fields?.contract_reference?.value)return row.fields.contract_reference;
    if(col?.id==='westcon_overlap'&&row.fields?.westcon_portfolio_unscoped){
      const extra=(row.fields.westcon_portfolio_unscoped.items||[]).map(it=>({...it,value:it.value+' · país sin confirmar'}));
      return combineSourcedFields([row.fields.westcon_overlap,{items:extra,value:extra.map(it=>it.value)}]);
    }
    if(col?.id==='channel_integrators')return row.fields?.channel_integrators||row.fields?.integrators;
    if(col?.id==='annual_sales'){
      const sales=combineSourcedFields(['revenue','revenue_observations'].map(id=>strictRevenueField(row.fields?.[id],{revenue_scope:row.fields?.westcon_spain?'global':undefined})));
      // An undated turnover band is a fallback, never an annual result.
      return sales.value.length||!row.fields?.revenue_bands?sales:combineSourcedFields([row.fields.revenue_bands]);
    }
    if(col?.id==='distributor_overlap')return distributorOverlap(row);
    if(col?.id==='channel_capabilities')return combineSourcedFields(['capabilities','differential_capabilities','services','specializations'].map(id=>row.fields?.[id]));
    if(col?.id==='portfolio_mentioned')return clientPortfolioField(row);
    if(col?.id==='linecard_remainder'||col?.ui_remainder_of_linecard)return linecardRemainderField(row);
    if(col?.id==='mapped_competitor_vendors')return window.WestconBusiness?.verifiedCompetitionFor(row,state.data?.manufacturers||[])||null;
    const base=col?.virtual?virtualField(row,col):(row?.fields?.[col?.id]||null);
    if(col?.id==='revenue_observations')return strictRevenueField(base,col);
    return col?.id==='revenue'?strictRevenueField(base,col):base;
  }
  function filterAccessor(row,fieldId,column){if(fieldId==='entity')return row?.name||'';const col=column||{id:fieldId};return fieldFor(row,col)?.value;}
  function loadTablePref(view,key,fallback){try{return JSON.parse(localStorage.getItem(`westcon-table-${key}-${view}`)||'null')??fallback}catch(_){return fallback}}
  function hiddenCols(view){
    if(!state.columnHidden[view])state.columnHidden[view]=loadTablePref(view,'hidden',[]);
    return state.columnHidden[view];
  }
  function widthMap(view){if(!state.columnWidths[view])state.columnWidths[view]=loadTablePref(view,'widths',{});return state.columnWidths[view];}
  function currentColumnWidth(view,col){return Number(widthMap(view)[col]||180);}
  function setColumnWidth(view,col,w,persist=true){widthMap(view)[col]=Math.round(w);document.querySelectorAll(`table[data-view="${view}"] .col-${CSS.escape(col)}`).forEach(el=>{el.style.width=`${Math.round(w)}px`;el.style.minWidth=`${Math.round(w)}px`;});if(persist)localStorage.setItem(`westcon-table-widths-${view}`,JSON.stringify(widthMap(view)));}
  function setColumnVisible(view,col,visible){const spec=(state.data.schemas[view]||[]).find(c=>c.id===col);if(spec?.essential&&!visible)return;let h=hiddenCols(view).filter(x=>x!==col);if(!visible)h.push(col);state.columnHidden[view]=h;localStorage.setItem(`westcon-table-hidden-${view}`,JSON.stringify(h));renderCurrent(view);}
  function resetTablePrefs(view){delete state.columnOrder[view];delete state.columnHidden[view];delete state.columnWidths[view];delete state.sort[view];['cols','table-hidden','table-widths','table-evidence-first'].forEach(k=>localStorage.removeItem(k==='cols'?`westcon-cols-${view}`:`westcon-${k}-${view}`));renderCurrent(view);toast('Orden de columnas restaurado');}
  function headerCell(col, view){
    const sort=state.sort[view], arrow=sort?.col===col.id?(sort.dir===1?' ↑':' ↓'):'',w=currentColumnWidth(view,col.id);
    return `<th draggable="true" data-col="${esc(col.id)}" class="col-${esc(col.id)}" style="width:${w}px;min-width:${w}px" title="Arrastrar para mover · clic para ordenar"><span class="drag-grip">⋮⋮</span><span class="help-wrap"><span>${esc(col.label)}${arrow}</span>${col.clarify?`<button class="help-icon" type="button" aria-label="Aclaración de ${esc(col.label)}">?</button><span class="help-tip">${esc(col.help||'')}</span>`:''}</span><span class="col-resizer" title="Redimensionar" aria-hidden="true"></span></th>`;
  }
  // A field is worth prominent table space only when the snapshot actually contains
  // substantial information about it. All fields remain in the chooser and reports.
  function fieldCoverage(col,rows){
    if(!rows?.length)return 0;
    let n=0;
    for(const row of rows) if(hasValue(fieldFor(row,col)?.value)) n++;
    return n/rows.length;
  }
  function evidenceFirstMode(view){
    return loadTablePref(view,'evidence-first',false)===true;
  }
  function toggleEvidenceFirst(view){
    const next=!evidenceFirstMode(view);
    localStorage.setItem(`westcon-table-evidence-first-${view}`,JSON.stringify(next));
    renderCurrent(view);
  }
  function prominentColumn(col,rows,view){
    if(evidenceFirstMode(view)&&['distributors','integrators'].includes(view)){
      return col.essential||['scope','westcon_overlap','revenue'].includes(col.id);
    }
    return !evidenceFirstMode(view)||col.essential||fieldCoverage(col,rows)>=.30;
  }
  function coverageOverview(schema,rows,view){
    const visible=schema.filter(c=>c.hidden!==true&&(c.essential||!hiddenCols(view).includes(c.id)));
    const prominent=visible.filter(c=>columnAvailable(c,rows)&&prominentColumn(c,rows,view)).length;
    const snapshot=state.manifest?.meta?.source_coverage?.[view];
    const sourced=Number(snapshot?.sourced),total=Number(snapshot?.claims);
    const sourceSummary=Number.isFinite(sourced)&&Number.isFinite(total)&&total>0
      ?` · Cobertura documental del conjunto: ${sourced.toLocaleString('es-ES')} / ${total.toLocaleString('es-ES')} afirmaciones (${Math.round(sourced*100/total)}%), no equivale a cobertura de mercado`
      :' · Cobertura documental global aún no disponible';
    return `<div class="coverage-overview"><span><b>Vista ${evidenceFirstMode(view)?'esencial':'completa'}</b> · ${prominent} de ${visible.length} columnas seleccionadas${sourceSummary} · corte ${esc((state.manifest?.generated_at||'sin fecha').slice(0,10))}</span><button type="button" data-evidence-first="${esc(view)}">${evidenceFirstMode(view)?'Ver todas las columnas':'Priorizar datos disponibles'}</button></div>`;
  }
  function activeColumns(schema, rows, view){
    let cols=schema.filter(col=>col.hidden!==true&&(col.essential||!hiddenCols(view).includes(col.id))&&(col.show_when_empty===true||rows.some(row=>hasValue(fieldFor(row,col)?.value)))&&prominentColumn(col,rows,view));
    const order=state.columnOrder[view]||JSON.parse(localStorage.getItem(`westcon-cols-${view}`)||'null');
    if(order&&!compactTables[view]){state.columnOrder[view]=order; cols.sort((a,b)=>{let ai=order.indexOf(a.id),bi=order.indexOf(b.id);if(ai<0)ai=999;if(bi<0)bi=999;return ai-bi;});}
    return cols;
  }
  function columnAvailable(col,rows){return col?.show_when_empty===true||rows.some(row=>hasValue(fieldFor(row,col)?.value));}
  function columnChooser(schema,view,rows){
    const hidden=hiddenCols(view),items=schema.filter(c=>c.hidden!==true).map(c=>{const available=columnAvailable(c,rows),locked=Boolean(c.essential);return `<label class="column-option ${available?'':'empty-column'}" data-column-option data-search="${esc(norm(c.label))}"><input type="checkbox" data-view="${esc(view)}" data-col-toggle="${esc(c.id)}" ${hidden.includes(c.id)&&!locked?'':'checked'} ${locked||!available?'disabled':''}><span>${esc(c.label)}</span>${locked?'<small>Esencial</small>':available?'':'<small>Sin datos</small>'}</label>`;}).join('');
    return `<div class="table-controls"><details class="column-picker"><summary>Columnas</summary><div class="column-menu"><div class="column-menu-head"><b>Columnas visibles</b><span>La selección se conserva en este navegador.</span></div><input type="search" data-column-search placeholder="Buscar columna…" aria-label="Buscar columna"><div class="column-actions"><button type="button" data-column-action="all" data-view="${esc(view)}">Seleccionar todas</button><button type="button" data-column-action="none" data-view="${esc(view)}">Solo esenciales</button><button type="button" data-column-action="reset" data-view="${esc(view)}">Restablecer</button></div><div class="column-options">${items}</div></div></details><button type="button" data-table-reset="${esc(view)}">Restablecer tabla</button></div>`;
  }
  function filterColumnMenu(input){const q=norm(input.value);input.closest('.column-menu')?.querySelectorAll('[data-column-option]').forEach(row=>row.hidden=q&&!row.dataset.search.includes(q));}
  function handleColumnAction(button){const view=button.dataset.view,action=button.dataset.columnAction,schema=state.data.schemas[view]||[],rows=state.baseRows[view]||state.data[view]||[];if(action==='reset'){resetTablePrefs(view);return;}const hidden=schema.filter(c=>!c.essential&&(action==='none'||!columnAvailable(c,rows))).map(c=>c.id);state.columnHidden[view]=hidden;localStorage.setItem(`westcon-table-hidden-${view}`,JSON.stringify(hidden));renderCurrent(view);}
  const filterId=prefix=>`${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
  function analysisSchema(schema){return [{id:'entity',label:'Entidad',type:'text',virtual:true,essential:true},...schema.filter(c=>c.hidden!==true)];}
  function filterStorageKey(view){return `westcon-analysis-current-${view}`;}
  function savedFilterKey(view){return `westcon-analysis-saved-${view}`;}
  function encodeFilter(tree){try{return btoa(unescape(encodeURIComponent(window.WestconFilters.serialize(tree)))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')}catch(_){return '';}}
  function decodeFilter(raw){try{const b64=raw.replace(/-/g,'+').replace(/_/g,'/');return window.WestconFilters.deserialize(decodeURIComponent(escape(atob(b64))))}catch(_){return null;}}
  function getFilterTree(view){
    if(state.filters[view])return state.filters[view];let tree=null;
    const params=new URLSearchParams(location.search);if(params.get('analysisView')===view&&params.get('analysis'))tree=decodeFilter(params.get('analysis'));
    if(!tree)tree=window.WestconFilters.deserialize(sessionStorage.getItem(filterStorageKey(view))||'');state.filters[view]=tree;return tree;
  }
  function filterHasRules(tree){return (tree?.groups||[]).some(g=>(g.rules||[]).some(r=>r.field&&r.operator));}
  function persistFilter(view){
    const tree=getFilterTree(view);sessionStorage.setItem(filterStorageKey(view),window.WestconFilters.serialize(tree));const url=new URL(location.href);
    if(filterHasRules(tree)){url.searchParams.set('analysisView',view);url.searchParams.set('analysis',encodeFilter(tree));}else{url.searchParams.delete('analysisView');url.searchParams.delete('analysis');}
    history.replaceState(null,'',url);
  }
  function savedFilters(view){try{return JSON.parse(localStorage.getItem(savedFilterKey(view))||'{}')}catch(_){return {}}}
  function applyDynamicFilters(view,rows,schema){const result=window.WestconFilters.apply(rows,getFilterTree(view),analysisSchema(schema),filterAccessor);state.baseRows[view]=rows;state.filteredRows[view]=result;return result;}
  function filterValueControl(view,group,rule,column){
    const base=`data-filter-control data-filter-value data-view="${esc(view)}" data-group="${esc(group.id)}" data-rule="${esc(rule.id)}"`,op=rule.operator,type=column?.type||'text';
    if(type==='boolean'||type==='confidence'||['empty','not_empty'].includes(op))return '';
    const inputType=type==='number'?'number':type==='date'&&!['last_n_days','last_n_months'].includes(op)?'date':'text',placeholder=type==='list'?'Valor(es), separados por coma':op?.startsWith('last_n_')?'N':'Valor';
    const second=['between'].includes(op)?`<input ${base} data-part="value2" type="${inputType}" value="${esc(rule.value2||'')}" placeholder="Hasta">`:'';
    return `<input ${base} data-part="value" type="${inputType}" value="${esc(rule.value||'')}" placeholder="${placeholder}">${second}`;
  }
  function filterRuleHtml(view,group,rule,schema){
    const column=schema.find(c=>c.id===rule.field)||schema[0],ops=window.WestconFilters.operatorsFor(column);if(!ops.some(([id])=>id===rule.operator))rule.operator=ops[0][0];
    return `<div class="filter-rule"><select data-filter-control data-view="${esc(view)}" data-group="${esc(group.id)}" data-rule="${esc(rule.id)}" data-part="field" aria-label="Campo">${schema.map(c=>`<option value="${esc(c.id)}" ${c.id===rule.field?'selected':''}>${esc(c.label)}</option>`).join('')}</select><select data-filter-control data-view="${esc(view)}" data-group="${esc(group.id)}" data-rule="${esc(rule.id)}" data-part="operator" aria-label="Operador">${ops.map(([id,label])=>`<option value="${id}" ${id===rule.operator?'selected':''}>${esc(label)}</option>`).join('')}</select><div class="filter-rule-values">${filterValueControl(view,group,rule,column)}</div><button type="button" class="filter-remove" data-filter-action="remove-rule" data-view="${esc(view)}" data-group="${esc(group.id)}" data-rule="${esc(rule.id)}" aria-label="Eliminar condición">×</button></div>`;
  }
  function filterGroupHtml(view,group,schema,index,total){
    return `<div class="filter-group"><div class="filter-group-head"><div><b>Grupo ${index+1}</b><select data-filter-control data-view="${esc(view)}" data-group="${esc(group.id)}" data-part="group-logic" aria-label="Lógica del grupo"><option value="AND" ${group.logic!=='OR'?'selected':''}>Cumplir todas (AND)</option><option value="OR" ${group.logic==='OR'?'selected':''}>Cumplir alguna (OR)</option></select></div>${total>1?`<button type="button" data-filter-action="remove-group" data-view="${esc(view)}" data-group="${esc(group.id)}">Eliminar grupo</button>`:''}</div><div class="filter-rules">${(group.rules||[]).map(rule=>filterRuleHtml(view,group,rule,schema)).join('')||'<p class="filter-empty">Añade una condición para empezar.</p>'}</div><button type="button" class="filter-add" data-filter-action="add-rule" data-view="${esc(view)}" data-group="${esc(group.id)}">+ Añadir condición</button></div>`;
  }
  function analysisPanel(view,schema,baseRows,resultRows){
    const tree=getFilterTree(view),fullSchema=analysisSchema(schema),saved=savedFilters(view),open=state.analysisOpen[view]||filterHasRules(tree),savedOptions=Object.keys(saved).sort((a,b)=>a.localeCompare(b,'es')).map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('');
    return `<details class="analysis-panel" data-analysis-panel="${esc(view)}" ${open?'open':''}><summary><span><b>Analizar estos datos</b><small>Filtros dinámicos e informe del subconjunto</small></span><strong>${resultRows.length} resultados</strong></summary><div class="analysis-body"><div class="analysis-top"><label>Lógica entre grupos<select data-filter-control data-view="${esc(view)}" data-part="tree-logic"><option value="AND" ${tree.logic!=='OR'?'selected':''}>AND · todos los grupos</option><option value="OR" ${tree.logic==='OR'?'selected':''}>OR · cualquier grupo</option></select></label><div class="filter-persistence"><input data-filter-save-name data-view="${esc(view)}" placeholder="Nombre del filtro"><button type="button" data-filter-action="save" data-view="${esc(view)}">Guardar</button><select data-filter-saved-select data-view="${esc(view)}"><option value="">Filtros guardados…</option>${savedOptions}</select><button type="button" data-filter-action="load" data-view="${esc(view)}">Recuperar</button></div></div><div class="filter-groups">${tree.groups.map((g,i)=>filterGroupHtml(view,g,fullSchema,i,tree.groups.length)).join('')}</div><div class="analysis-actions"><div><button type="button" data-filter-action="add-group" data-view="${esc(view)}">+ Añadir grupo</button><button type="button" data-filter-action="clear" data-view="${esc(view)}">Limpiar filtros</button></div><span><b>${resultRows.length}</b> de ${baseRows.length} registros</span><button type="button" class="primary" data-filter-action="report" data-view="${esc(view)}" ${resultRows.length?'':'disabled'}>Generar informe</button></div></div></details>`;
  }
  function findRule(view,groupId,ruleId){const tree=getFilterTree(view),group=tree.groups.find(g=>g.id===groupId),rule=group?.rules?.find(r=>r.id===ruleId);return {tree,group,rule};}
  function handleFilterControl(target,immediate){
    const view=target.dataset.view;if(!view)return;const part=target.dataset.part,{tree,group,rule}=findRule(view,target.dataset.group,target.dataset.rule);
    if(part==='tree-logic')tree.logic=target.value;else if(part==='group-logic'&&group)group.logic=target.value;else if(rule){rule[part]=target.value;if(part==='field'){const schema=analysisSchema(state.data.schemas[view]||[]),col=schema.find(c=>c.id===target.value);rule.operator=window.WestconFilters.operatorsFor(col)[0][0];rule.value='';rule.value2='';}}
    persistFilter(view);scheduleFilterRender(view,target,immediate?0:240);
  }
  function scheduleFilterRender(view,target,delay){clearTimeout(state.filterTimers[view]);const focus={group:target.dataset.group,rule:target.dataset.rule,part:target.dataset.part,start:target.selectionStart,end:target.selectionEnd};state.filterTimers[view]=setTimeout(()=>{renderCurrent(view);const selector=`[data-filter-control][data-view="${CSS.escape(view)}"][data-group="${CSS.escape(focus.group||'')}"][data-rule="${CSS.escape(focus.rule||'')}"][data-part="${CSS.escape(focus.part||'')}"]`;const next=document.querySelector(selector);if(next){next.focus();if(typeof next.setSelectionRange==='function'&&focus.start!=null)next.setSelectionRange(focus.start,focus.end);}},delay);}
  function handleFilterAction(button){
    const view=button.dataset.view,action=button.dataset.filterAction,tree=getFilterTree(view),group=tree.groups.find(g=>g.id===button.dataset.group);
    if(action==='add-rule'){const schema=analysisSchema(state.data.schemas[view]||[]),first=schema[0];group.rules.push({id:filterId('r'),field:first.id,operator:window.WestconFilters.operatorsFor(first)[0][0],value:'',value2:''});}
    if(action==='remove-rule'&&group)group.rules=group.rules.filter(r=>r.id!==button.dataset.rule);
    if(action==='add-group')tree.groups.push({id:filterId('g'),logic:'AND',rules:[]});
    if(action==='remove-group')tree.groups=tree.groups.filter(g=>g.id!==button.dataset.group);
    if(action==='clear')state.filters[view]=window.WestconFilters.create();
    if(action==='save'){const input=document.querySelector(`[data-filter-save-name][data-view="${CSS.escape(view)}"]`),name=input?.value.trim();if(!name){toast('Escribe un nombre para el filtro');return;}const saved=savedFilters(view);saved[name]=getFilterTree(view);localStorage.setItem(savedFilterKey(view),JSON.stringify(saved));toast(`Filtro «${name}» guardado`);}
    if(action==='load'){const select=document.querySelector(`[data-filter-saved-select][data-view="${CSS.escape(view)}"]`),name=select?.value,saved=savedFilters(view);if(!name||!saved[name]){toast('Selecciona un filtro guardado');return;}state.filters[view]=window.WestconFilters.deserialize(saved[name]);toast(`Filtro «${name}» recuperado`);}
    if(action==='report'){openFilteredReport(view);return;}
    persistFilter(view);state.analysisOpen[view]=true;renderCurrent(view);
  }
  function missingMarkup(col,row=null){
    return '';
  }
  function sortedRows(rows,view){const s=state.sort[view];if(!s)return view==='manufacturers'?[...rows].sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'es',{numeric:true,sensitivity:'base'})):rows;const col=(state.data.schemas[view]||[]).find(c=>c.id===s.col)||{id:s.col};return [...rows].sort((a,b)=>valueText(filterAccessor(a,s.col,col)??a.name).localeCompare(valueText(filterAccessor(b,s.col,col)??b.name),'es',{numeric:true})*s.dir);}
  function toggleSort(view,col){if(!view)return;const cur=state.sort[view];state.sort[view]={col,dir:cur?.col===col?-cur.dir:1};renderCurrent(view);}
  function reorderColumn(view,from,to){if(!view||from===to)return;const schema=state.data.schemas[view]||[];let order=(state.columnOrder[view]||schema.map(x=>x.id)).filter(x=>schema.some(c=>c.id===x));const a=order.indexOf(from),b=order.indexOf(to);if(a<0||b<0)return;order.splice(b,0,order.splice(a,1)[0]);state.columnOrder[view]=order;localStorage.setItem(`westcon-cols-${view}`,JSON.stringify(order));renderCurrent(view);}
  function renderCurrent(view){({manufacturers:renderManufacturers,integrators:renderIntegrators,distributors:renderDistributors,clients_public:renderClients,clients_private:renderClients}[view]||(()=>{}))();}
  function historicalKey(value){return norm(value).replace(/[^a-z0-9]+/g,' ').trim();}
  function sourceArchaeology(field,item){
    const all=Array.isArray(field?._historical)?field._historical:[];
    if(!all.length)return '';
    const target=item?.value;
    const scoped=target===undefined?all:all.filter(h=>historicalKey(typeof h.value==='object'?JSON.stringify(h.value):h.value)===historicalKey(typeof target==='object'?JSON.stringify(target):target));
    if(!scoped.length)return '';
    const rows=scoped.map(h=>{
      const val=typeof h.value==='object'?JSON.stringify(h.value):String(h.value??'');
      const links=(h.urls||[]).filter(url=>/^https:\/\/[^\s"'<>]+$/i.test(url))
        .map(url=>{
          const check=state.historicalChecks?.[url];
          const exactProof=(item?.evidence||field?.evidence||[]).some(ev=>ev.url===url
             && (ev.item_value ? historicalKey(ev.item_value)===historicalKey(h.value) : !Array.isArray(field?.value)&&historicalKey(field?.value)===historicalKey(h.value))
             && atomicCurrentProof([ev]));
           const otherProof=(item?.evidence||[]).some(ev=>atomicCurrentProof([ev])
             && ev.item_value && historicalKey(ev.item_value)===historicalKey(h.value));
           const status=exactProof?' · acreditado: fuente vinculada al dato exacto':
             (h.verified_urls||[]).includes(url)?' · acreditado: alternativa explícita de producto':
             otherProof?' · relación acreditada mediante otra fuente actual (visible arriba)':
             check?.status==='REACHABLE_TEXT_MATCH'?' · texto localizado, requiere validación':
            check?.status==='REACHABLE_NO_EXACT_TEXT'?' · página accesible, dato no localizado':
            check?' · acceso no comprobado':'';
          return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Fuente original</a>'+
            (status?'<small>'+esc(status)+'</small>':'');
        }).join(' · ');
      const rejected=(h.rejected_urls||[]).filter(item=>/^https:\/\/[^\s"'<>]+$/i.test(item?.url||''))
        .map(item=>'<a href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">Enlace original descartado</a>'+
          '<small> · No acredita este dato: '+esc(item.reason||'fuente de otro fabricante')+'</small>').join(' · ');
      return '<li><span>'+esc(val.slice(0,240))+'</span>'+
        (links?'<div>'+links+'</div>':'')+(rejected?'<div class="historic-quarantine">'+rejected+'</div>':'')+'</li>';
    }).join('');
    return '<section class="trace-history"><strong>Referencias históricas relacionadas</strong>'+
      '<p>Las referencias históricas no acreditan por sí solas. Si el dato tiene prueba actual, esta aparece arriba y se identifica incluso cuando difiere del enlace original.</p>'+
      '<ul>'+rows+'</ul></section>';
  }
  function tableHtml(rows, schema, emptyText, view, baseRows=rows){
    const cols=activeColumns(schema,baseRows,view), ordered=sortedRows(rows,view),body=ordered.length?`<table data-view="${esc(view)}" class="data-table"><thead><tr><th class="entity-head name-col">Entidad</th>${cols.map(c=>headerCell(c,view)).join('')}</tr></thead><tbody>${ordered.map(row=>{const baseIdentityEvidence=(row.evidence||[]).filter(e=>atomicCurrentProof([e]));
const linkedEvidence=(row.fields?.vendor_relations?.items||[]).filter(i=>atomicCurrentProof(i.evidence)).flatMap(i=>i.evidence||[]);
const westconProof=(row.fields?.westcon_overlap?.items||[]).filter(i=>atomicCurrentProof(i.evidence)).flatMap(i=>i.evidence||[]);
// Public projection deliberately retains proof at field/item level, not row level.
const membershipEvidence=['westcon_spain','westcon_portugal'].flatMap(fieldId=>{
  const field=row.fields?.[fieldId];
  if(field?.value!==true)return [];
  return [...(field.evidence||[]),...(field.items||[]).filter(item=>item.value===true).flatMap(item=>item.evidence||[])]
    .filter(ev=>ev.field===fieldId&&ev.item_value===true&&atomicCurrentProof([ev])&&(!ev.researched_entity||norm(ev.researched_entity)===norm(row.name)));
});
const client=view==='clients_public'||view==='clients_private';
const notice=row.fields?.notice_id?.value;
const clientProof=client?Object.values(row.fields||{}).flatMap(f=>f.evidence||[]).filter(ev=>atomicCurrentProof([ev])&&
  (view==='clients_public'?typeof notice==='string'&&ev.url==='https://ted.europa.eu/en/notice/-/detail/'+notice:
    norm(ev.researched_entity)===norm(row.name))):[];
const rawProof=view==='manufacturers'?membershipEvidence:view==='distributors'?distributorOverlap(row).evidence:
  client?clientProof:(baseIdentityEvidence.length?baseIdentityEvidence:(westconProof.length?westconProof:linkedEvidence));
const identityEvidence=row._members?[]:[...new Map(rawProof.filter(ev=>atomicCurrentProof([ev])).map(ev=>[ev.url||ev.statement_id,ev])).values()].slice(0,6);
const score=identityEvidence.some(ev=>ev.official||ev.source_grade==='A'||ev.statement_id) ? .92 : .73;
const identityTone=atomicCurrentProof(identityEvidence)?(score>=.8?'high':'medium'):'neutral';
const identity={value:row.name,evidence:identityEvidence,confidence:score,confidence_band:identityTone,_historical:row._historical?.__identity__||[]};
const label=`<div class="entity-name-line"><span class="tag confidence-tag ${identityTone} entity-pill"><span class="tag-label">${esc(row.name)}</span></span></div>`;
return `<tr data-section="${esc(view)}" data-entity="${esc(row.name)}" data-row-id="${esc(row.id||'')}"><td class="name-cell name-col">${identityEvidence.length?traceable(identity,label):label}</td>${cols.map(col=>{const f=row._members?groupedPublicField(row,col):publicFieldFor(row,col);
          const locals=(row._members||[row]).map(m=>m._partner?window.PartnerGroups.cell(m._partner,col.id,esc):'').filter(Boolean);
          const body=(f&&hasValue(f.value)?renderValue(f,null,'table',col.id):'')+[...new Set(locals)].join(' ');return `<td data-field="${esc(col.id)}" class="col-${esc(col.id)}" style="width:${currentColumnWidth(view,col.id)}px;min-width:${currentColumnWidth(view,col.id)}px">${body||missingMarkup(col,row)}</td>`}).join('')}</tr>`}).join('')}</tbody></table>`:`<div class="empty-state">${esc(emptyText)}</div>`;
    return `<div class="table-shell">${compactTables[view]?'':columnChooser(schema,view,baseRows)+coverageOverview(schema,baseRows,view)}<div class="table-scroll">${body}</div></div>${analysisPanel(view,schema,baseRows,rows)}`;
  }
  function scopeMatch(row, scope){
    if(scope==='all') return true;
    const f=row.fields?.scope?.value;
    return norm(f).includes(norm(scope));
  }
  function setCount(id, shown, total, noun){ const el=$(id); if(el) el.innerHTML=`<b>${shown}</b><span>${esc(noun)}${shown!==total?` · ${total} totales`:''}</span>`; }

  const NEWS_VIEWS={
    distributors:{host:'#distributorNews',search:'#distributorNewsSearch',title:'Noticias de mayoristas tecnológicos',description:'Nuevos fabricantes, acuerdos de distribución y movimientos relevantes respaldados por publicaciones.'},
    manufacturers:{host:'#manufacturerNews',search:'#manufacturerNewsSearch',title:'Noticias y movimientos de los fabricantes',description:'Publicaciones acreditadas de fabricantes, vinculadas con sus fuentes.'},
    integrators:{host:'#integratorNews',search:'#integratorNewsSearch',title:'Actualidad de integradores y partners',description:'Noticias, proyectos y casos publicados con evidencia de cada entidad.'},
    clients:{host:'#clientNews',search:'#clientNewsSearch',title:'Actualidad tecnológica de clientes',description:'Publicaciones específicas de empresas y entidades públicas con fuentes comprobables; se distinguen de licitaciones y simples señales.'},
    trends:{host:'#trendNews',search:'#trendNewsSearch',title:'Noticias de tendencias y arquitecturas',description:'Publicaciones, investigaciones y movimientos acreditados relacionados con las tendencias analizadas.'},
  };
  function renderEntityNews(section,rows){
    const cfg=NEWS_VIEWS[section],node=$(cfg?.host||'');
    if(!node||!window.WestconBusiness)return;
    state.newsRows=state.newsRows||{};
    state.newsRows[section]=rows;
    const q=norm($(cfg.search)?.value||'');
    const topics=section==='trends';
    const primary=window.WestconBusiness.uniqueNews(rows,section);
    const architectures=state.data?.architectures||[];
    const all=topics?[...primary,...window.WestconBusiness.uniqueNews(architectures,'architectures'),
      ...window.WestconBusiness.relatedArchitectureNews(architectures,primary)]:
      section==='clients'?primary.filter(window.WestconBusiness.technicalNews):primary;
    const press=(state.press||[]).flatMap(n=>{
      const labels=[...new Set([...(n.tags?.[section]||[]),...(topics?n.tags?.architectures||[]:[])])];
      if(!labels.length||!/^https:\/\//.test(n.url))return [];
      return [{vendor:labels.join(' · '),url:n.url,title:n.title,summary:'',date:Date.parse(n.date),
        dateLabel:n.date,publicationDateVerified:true,source:n.source}];
    });
    const ownerNames=new Set(rows.map(r=>norm(r.name)));
    const scopedPress=press.filter(n=>{
      if(section==='clients')return window.WestconBusiness.technicalNews(n);
      if(section==='integrators'||section==='distributors')return n.vendor.split(' · ').some(name=>ownerNames.has(norm(name)));
      return true;
    });
    const distinct=[...new Map([...scopedPress,...all].map(n=>[n.url,n])).values()].sort((a,b)=>b.date-a.date);
    const news=q?distinct.filter(n=>norm([n.vendor,n.title,n.summary,n.source].join(' ')).includes(q)):distinct;
    const expanded=Boolean(state.newsExpanded?.[section]);
    const visible=expanded?news:news.slice(0,30);
    const fmt=date=>date?new Date(date).toLocaleDateString('es-ES',{year:'numeric',month:'short',day:'numeric'}):'Sin fecha publicada';
    const cards=visible.map(n=>'<article class="manufacturer-news-card"><div class="news-card-meta"><span>'+esc(n.vendor)+'</span>'+(n.publicationDateVerified?'<time datetime="'+esc(n.dateLabel)+'" title="Fecha de publicación indicada por la fuente">Publicado: '+esc(fmt(n.date))+'</time>':'<small title="La fuente no facilita una fecha de publicación verificable">Fecha no indicada</small>')+'</div><h3>'+esc(n.title)+'</h3>'+(n.related?'<small class="news-source-relation">Relacionado por tema · no acredita implantación</small>':'')+'<p>'+esc(n.summary.length>190?n.summary.slice(0,187)+'…':n.summary)+'</p><div class="news-card-foot"><small>'+esc(n.source)+'</small><a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer">Leer publicación ↗</a></div></article>').join('');
    const datedCount=news.filter(n=>n.publicationDateVerified).length;
    node.innerHTML='<div class="news-heading"><div><span class="eyebrow">ACTUALIDAD ACREDITADA</span><h2>'+esc(cfg.title)+'</h2><p>'+esc(cfg.description)+' La búsqueda de noticias es independiente de la tabla.</p><small>Fechas de publicación comprobadas: '+datedCount+' de '+news.length+' · sin fecha acreditada: '+(news.length-datedCount)+'</small></div><strong>'+news.length+(q?' coincidencias':' publicaciones')+'</strong></div>'+
      (visible.length?'<div class="manufacturer-news-grid">'+cards+'</div>':'<p class="news-empty">No hay publicaciones con evidencia específica para esta búsqueda. Los indicios no acreditados no se publican como noticias.</p>')+
      (news.length>30?'<button class="news-more" data-news-more="'+esc(section)+'" type="button">'+(expanded?'Mostrar menos':'Ver todas las '+news.length+' publicaciones')+'</button>':'');
  }

  function renderManufacturers(){
    const q=norm($('#manufacturerSearch')?.value);
    const all=activeManufacturers();
    const base=all.filter(r=>!q||rowBlob(r).includes(q)),rows=applyDynamicFilters('manufacturers',base,state.data.schemas.manufacturers);state.headerCriteria.manufacturers=q?`Búsqueda general: ${$('#manufacturerSearch').value}`:'Sin filtros de cabecera';
    const schema=(state.data.schemas.manufacturers||[]).filter(c=>c.id!=='recent_signals');
    $('#manufacturerTable').innerHTML=tableHtml(rows,schema,'No hay fabricantes con esos filtros.','manufacturers',base);
    renderEntityNews("manufacturers",rows);
    setCount('#manufacturerCount',rows.length,all.length,'fabricantes');
  }
  function channelRowsInScope(rows,scope){
    if(scope==='all')return rows;
    return rows.flatMap(row=>{
      const field=row.fields?.westcon_overlap;
      const items=(field?.items||[]).map(item=>({...item,evidence:(item.evidence||[]).filter(ev=>{
        const area=String(ev.scope||'').toUpperCase();
        return area===scope||area==='IBERIA'||area==='ES + PT';
      })})).filter(item=>atomicCurrentProof(item.evidence));
      if(!items.length&&!scopeMatch(row,scope))return [];
      return [{...row,_channelScope:scope,fields:{...row.fields,...(row.fields.westcon_portfolio_unscoped?{westcon_portfolio_unscoped:{value:[],items:[],evidence:[]}}:{}),westcon_overlap:{...field,items,value:items.map(item=>item.value),evidence:items.flatMap(item=>item.evidence)}}}];
    });
  }
  function renderIntegrators(){
    const q=norm($('#integratorSearch')?.value), scope=$('#integratorScope')?.value||'all', vendor=$('#integratorVendor')?.value||'all';
    const all=state.data.integrators||[];
    const scoped=channelRowsInScope(all,scope);
    const activeNames=activeManufacturers().map(m=>m.name); const candidates=(window.PartnerGroups?.merge(scoped,scope)||scoped).map(r=>window.PartnerGroups?.enrich?.(r,activeNames,scope)||r);
    const filteredPartners=candidates.filter(r=>{
      const p=r._partner;
      const matches=[...supportedListValues(r.fields?.westcon_overlap),...supportedListValues(r.fields?.westcon_portfolio_unscoped),...(p?.brands.map(b=>b.label)||[])];
      const vendorOk=vendor==='all'?(p||matches.length>0||['services','vendor_relations','revenue_observations'].some(id=>supportedListValues(r.fields?.[id]).length>0)):matches.some(name=>norm(name)===norm(vendor));
      return vendorOk&&(!q||rowBlob(r).includes(q)||(p&&norm([p.name,...p.aliases,p.fact,p.next,...p.other.map(x=>x.label),...p.sources.map(x=>x.label),...matches].join(' ')).includes(q)));
    });
    const base=window.PartnerGroups.groupRows(filteredPartners);
    const rows=applyDynamicFilters('integrators',base,state.data.schemas.integrators);state.headerCriteria.integrators=[q&&`Búsqueda: ${$('#integratorSearch').value}`,scope!=='all'&&`País: ${scope}`,vendor!=='all'&&`Fabricante: ${vendor}`].filter(Boolean).join(' · ')||'Sin filtros de cabecera';
    $('#integratorTable').innerHTML=tableHtml(rows,state.data.schemas.integrators,'No hay partners/integradores con esos filtros.','integrators',base);
    renderEntityNews("integrators",rows.flatMap(r=>r._members||[r]).filter(r=>!r._partner||r.id));
    setCount('#integratorCount',rows.length,window.PartnerGroups.groupRows(candidates).length,'partners / integradores');
  }
  function renderDistributors(){
    const q=norm($('#distributorSearch')?.value),scope=$('#distributorScope')?.value||'all';
    const all=state.data.distributors||[];
    const relevant=channelRowsInScope(all,scope).filter(row=>distributorOverlap(row).items.length>0);
    const base=relevant.filter(row=>!q||rowBlob(row).includes(q));
    const rows=applyDynamicFilters('distributors',base,state.data.schemas.distributors);
    state.headerCriteria.distributors=['Fabricante compartido con fuente',q&&('Búsqueda: '+q),scope!=='all'&&('País: '+scope)].filter(Boolean).join(' · ');
    $('#distributorTable').innerHTML=tableHtml(rows,state.data.schemas.distributors,'No hay coincidencias documentadas para estos filtros.','distributors',base);
    const notice=$('#distributorFocusStatus');
    if(notice)notice.textContent='Cada mayorista comparte al menos un fabricante con el portfolio. Pulsa una marca para ver la fuente.';
    renderEntityNews('distributors',relevant);
    setCount('#distributorCount',rows.length,relevant.length,'mayoristas con fabricantes coincidentes');
  }
  function publicTenderCurrent(row){
    const f=row?.fields||{},status=norm(f.procurement_stage?.value||'');
    if(/cancelad|anulad|adjudicad|desiert|expired|closed|awarded|cancelled|canceled/.test(status))return false;
    const raw=String(f.milestone_date?.value||'').trim();
    if(!raw)return true;
    const iso=/^\d{4}-\d{2}-\d{2}/.test(raw)?raw.slice(0,10):/^\d{2}\/\d{2}\/\d{4}/.test(raw)?raw.slice(6,10)+'-'+raw.slice(3,5)+'-'+raw.slice(0,2):'';
    if(!iso)return true; // Unknown dates must not be guessed.
    const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    return iso>=today;
  }

  function renderClients(){
    const publicQ=norm($('#publicClientSearch')?.value), publicScope=$('#publicClientScope')?.value||'all';
    const privateQ=norm($('#privateClientSearch')?.value), privateScope=$('#privateClientScope')?.value||'all';
    const publicAll=state.data.clients_public||[];
    const privateAll=state.data.clients_private||[];
    const period=$('#publicClientPeriod')?.value||'all',archive=period==='closed';
    const periodRows=publicAll.filter(r=>period==='all'||publicTenderCurrent(r)!==archive);
    const publicPortfolioAll=periodRows.filter(r=>(clientPortfolioField(r).items.length>0||Boolean(window.WestconBusiness?.classifyNotice(r).fit)));
    state.archivedProcurementCount=publicAll.filter(r=>!publicTenderCurrent(r)).length;
    const publicBase=publicPortfolioAll.filter(r=>(!publicQ||rowBlob(r).includes(publicQ))&&scopeMatch(r,publicScope));
    const privateBase=privateAll.filter(r=>(!privateQ||rowBlob(r).includes(privateQ))&&scopeMatch(r,privateScope));
    const publicRows=applyDynamicFilters('clients_public',publicBase,state.data.schemas.clients_public),privateRows=applyDynamicFilters('clients_private',privateBase,state.data.schemas.clients_private);
    state.downloadableNotices=publicRows;state.headerCriteria.clients_public=[period==='all'?'Todos los expedientes':archive?'Histórico de expedientes':'Vigentes o sin fecha de cierre',publicQ&&`Búsqueda: ${$('#publicClientSearch').value}`,publicScope!=='all'&&`País: ${publicScope}`].filter(Boolean).join(' · ')||'Sin filtros de cabecera';state.headerCriteria.clients_private=[privateQ&&`Búsqueda: ${$('#privateClientSearch').value}`,privateScope!=='all'&&`País: ${privateScope}`].filter(Boolean).join(' · ')||'Sin filtros de cabecera';
    $('#publicClientTable').innerHTML=tableHtml(publicRows,state.data.schemas.clients_public,'No hay oportunidades públicas con esos filtros.','clients_public',publicBase);
    const publicMap=new Map(publicRows.map(row=>[String(row.id),row]));
    $('#publicClientTable').querySelectorAll('tr[data-section="clients_public"]').forEach(tr=>{
      const row=publicMap.get(tr.dataset.rowId),cell=tr.querySelector('.name-cell');if(!row||!cell)return;
      const fit=window.WestconBusiness.classifyNotice(row),box=document.createElement('div');box.className='notice-actions';
      const button=document.createElement('button');button.type='button';button.textContent='Descargar ficha';button.dataset.downloadNotice=String(row.id);box.appendChild(button);
      if(fit.pdf||fit.official){
        const link=document.createElement('a');link.href=fit.pdf||fit.official;link.target='_blank';link.rel='noopener noreferrer';link.textContent=fit.pdf?'Descargar PDF oficial ↗':'Expediente oficial ↗';box.appendChild(link);
      }
      cell.appendChild(box);
    });
    $('#privateClientTable').innerHTML=tableHtml(privateRows,state.data.schemas.clients_private,'No hay grandes cuentas privadas con esos filtros.','clients_private',privateBase);
    const status=$('#procurementFilterStatus');if(status)status.textContent=(periodRows.length-publicPortfolioAll.length)+' expedientes del período seleccionado sin encaje tecnológico acreditado. '+publicRows.length+' expedientes disponibles para descargar.';
    setCount('#publicClientCount',publicRows.length,publicPortfolioAll.length,period==='all'?'expedientes con encaje de portfolio':archive?'expedientes históricos con encaje de portfolio':'oportunidades públicas con encaje de portfolio');
    setCount('#privateClientCount',privateRows.length,privateAll.length,'grandes cuentas privadas');
    renderEntityNews("clients",[...publicAll,...privateAll]);
    setCount('#clientCount',publicRows.length+privateRows.length,publicPortfolioAll.length+privateAll.length,'clientes / oportunidades relevantes');
  }

  function reportAvailableColumns(view){const schema=state.data.schemas[view]||[],rows=state.baseRows[view]||[];return schema.filter(c=>c.hidden!==true&&columnAvailable(c,rows));}
  function openFilteredReport(view){
    state.reportView=view;const rows=state.filteredRows[view]||[];if(!rows.length){toast('El filtro actual no devuelve registros');return;}
    const schema=reportAvailableColumns(view),active=activeColumns(state.data.schemas[view]||[],state.baseRows[view]||[],view).map(c=>c.id),ordered=[...active,...schema.map(c=>c.id).filter(id=>!active.includes(id))];
    $('#filteredReportColumns').innerHTML=ordered.map(id=>{const c=schema.find(x=>x.id===id);if(!c)return '';return `<div class="report-column-row" data-report-column="${esc(id)}"><label><input type="checkbox" ${active.includes(id)?'checked':''}> <span>${esc(c.label)}</span></label><div><button type="button" data-report-action="up" aria-label="Subir">↑</button><button type="button" data-report-action="down" aria-label="Bajar">↓</button></div></div>`;}).join('');
    $('#filteredReportName').value=`Westcon Iberia · ${domainCopy[view]?.label||'Informe'} · ${rows.length} resultados`;openModal('filteredReportModal');
  }
  function handleReportColumnAction(button){const row=button.closest('[data-report-column]');if(!row)return;const action=button.dataset.reportAction;if(action==='up'&&row.previousElementSibling)row.parentNode.insertBefore(row,row.previousElementSibling);if(action==='down'&&row.nextElementSibling)row.parentNode.insertBefore(row.nextElementSibling,row);}
  function selectedFilteredReportColumns(view){const ids=$$('#filteredReportColumns [data-report-column]').filter(row=>row.querySelector('input')?.checked).map(row=>row.dataset.reportColumn),schema=state.data.schemas[view]||[];if($('#filteredReportConfidence')?.checked&&!ids.includes('confidence')&&schema.some(c=>c.id==='confidence'))ids.push('confidence');if($('#filteredReportVerified')?.checked&&!ids.includes('last_verified')&&schema.some(c=>c.id==='last_verified'))ids.push('last_verified');return ids;}
  function filteredReportModel(){
    const view=state.reportView;if(!view)return null;const schema=state.data.schemas[view]||[],columns=selectedFilteredReportColumns(view),title=$('#filteredReportName')?.value.trim()||'Westcon Iberia · Informe filtrado';
    const model=window.WestconReports.build({rows:state.baseRows[view]||[],tree:getFilterTree(view),schema:analysisSchema(schema),columns,accessor:filterAccessor,title});model.view=view;model.headerCriteria=state.headerCriteria[view]||'Sin filtros de cabecera';return model;
  }
  function reportCellValue(row,col){const value=filterAccessor(row,col.id,col);return hasValue(value)?valueText(value):'Sin dato acreditado';}
  function derivedSummary(model){
    const candidates=model.columns.filter(c=>!c.virtual).slice(0,5),blocks=[];
    for(const col of candidates){const counts=new Map();for(const row of model.rows)for(const value of (Array.isArray(filterAccessor(row,col.id,col))?filterAccessor(row,col.id,col):[filterAccessor(row,col.id,col)])){if(!hasValue(value))continue;const key=String(value);counts.set(key,(counts.get(key)||0)+1);}const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')).slice(0,4);if(top.length)blocks.push(`<div><b>${esc(col.label)}</b><ul>${top.map(([v,n])=>`<li>${esc(v)} · ${n}</li>`).join('')}</ul></div>`);}return blocks.join('')||'<p>No hay campos seleccionados con valores suficientes para resumir.</p>';
  }
  function reportCriteriaHtml(model){return `<ul><li>${esc(model.headerCriteria)}</li><li>${esc(model.criteria)}</li></ul>`;}
  function filteredReportHtml(model){
    const detail=$('#filteredReportDetail')?.checked,summary=$('#filteredReportSummary')?.checked,includeSources=$('#filteredReportSources')?.checked,bands={high:0,medium:0,low:0};model.rows.forEach(r=>bands[rowConfidence(r).band]++);
    const table=detail?`<div class="filtered-report-table-wrap"><table><thead><tr><th>Entidad</th>${model.columns.map(c=>`<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${model.rows.map(row=>`<tr><td><b>${esc(row.name)}</b></td>${model.columns.map(c=>`<td>${esc(reportCellValue(row,c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
    const sources=includeSources?`<section><h2>Fuentes trazables</h2>${model.sources.length?`<ol class="filtered-source-list">${model.sources.map(ev=>`<li><b>${esc(ev.source||ev.title||'Fuente')}</b> · ${esc(ev.title||'')} · ${esc(ev.date||'sin fecha')}${ev.url?` · <span>${esc(ev.url)}</span>`:ev.document?` · ${esc(ev.document)}${ev.slide?` · slide ${esc(ev.slide)}`:''}`:''}</li>`).join('')}</ol>`:'<p>No hay fuentes acreditativas en el subconjunto.</p>'}</section>`:'';
    const confidence=$('#filteredReportConfidence')?.checked?`<section><h2>Confianza</h2><p>Distribución por entidad: alta ${bands.high}, media ${bands.medium}, baja ${bands.low}. El nivel se calcula por la mejor evidencia relevante, calidad, actualidad, corroboración y contradicciones; no por el número bruto de URLs.</p></section>`:'';
    return `<header><div><span>WESTCON IBERIA · DECISION INTELLIGENCE</span><h1>${esc(model.title)}</h1></div><b>v${esc(state.data.meta.version||'4.3.0')}</b></header><section class="filtered-report-meta"><div><b>Generado</b><span>${esc(localDateTime(model.generatedAt))}</span></div><div><b>Entidades</b><span>${model.entityCount}</span></div><div><b>Pendientes</b><span>${model.pending}</span></div></section><section><h2>Criterios de filtrado</h2>${reportCriteriaHtml(model)}</section>${summary?`<section><h2>Resumen ejecutivo derivado</h2><p>Resumen descriptivo calculado exclusivamente a partir de las ${model.entityCount} filas filtradas.</p><div class="filtered-summary">${derivedSummary(model)}</div></section>`:''}${model.pending?`<section class="filtered-warning"><h2>Advertencia de cobertura</h2><p>${model.pending} celdas incluidas están vacías o no tienen evidencia acreditativa vinculada. Se muestran como «Sin dato acreditado»; el detalle de estado distingue si aún no se investigó, no se encontró evidencia suficiente o la fuente no estuvo disponible.</p></section>`:''}${table}${confidence}${sources}<footer>Westcon Iberia · informe filtrado · ${esc(model.criteria)}</footer>`;
  }
  function generateFilteredPrintReport(){const model=filteredReportModel();if(!model||!model.rows.length){toast('No hay resultados para el informe');return;}const sheet=$('#filteredReportSheet');sheet.innerHTML=filteredReportHtml(model);sheet.setAttribute('aria-hidden','false');sheet.classList.add('ready');closeModal('filteredReportModal');document.body.classList.add('filtered-report-print');requestAnimationFrame(()=>{window.print();document.body.classList.remove('filtered-report-print');});}
  function csvEscape(value){const text=String(value??'').replace(/\r?\n/g,' ');return `"${text.replace(/"/g,'""')}"`;}
  function generateFilteredCsv(){
    const model=filteredReportModel();if(!model||!model.rows.length){toast('No hay resultados para exportar');return;}const includeSources=$('#filteredReportSources')?.checked,headers=['Entidad',...model.columns.map(c=>c.label),...(includeSources?['Fuentes']:[])],lines=[headers.map(csvEscape).join(';')];
    for(const row of model.rows){const rowSources=window.WestconReports.uniqueEvidence([row]).map(ev=>ev.url||`${ev.document||ev.source}${ev.slide?` · slide ${ev.slide}`:''}`).join(' | '),cells=[row.name,...model.columns.map(c=>reportCellValue(row,c)),...(includeSources?[rowSources]:[])];lines.push(cells.map(csvEscape).join(';'));}
    const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Westcon_Iberia_${model.view}_${model.entityCount}_resultados.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('CSV generado con el subconjunto filtrado');
  }
  async function generateFilteredPptx(){
    const model=filteredReportModel();if(!model||!model.rows.length){toast('No hay resultados para exportar');return;}if(!window.PptxGenJS){toast('PptxGenJS no está disponible');return;}
    const pptx=new window.PptxGenJS();pptx.layout='LAYOUT_WIDE';pptx.author='Westcon Iberia';pptx.company='Westcon Iberia';pptx.subject='Informe filtrado y trazable';pptx.title=model.title;pptx.lang='es-ES';
    const addHead=(slide,label)=>{slide.addText('WESTCON IBERIA · DECISION INTELLIGENCE',{x:.55,y:.28,w:8.7,h:.22,fontFace:'Aptos',fontSize:7.5,bold:true,color:'148495',charSpacing:1.2,margin:0});slide.addText(label,{x:.55,y:.58,w:12.15,h:.36,fontFace:'Aptos Display',fontSize:19,bold:true,color:'142B3B',margin:0});slide.addShape(pptx.ShapeType.line,{x:.55,y:1.04,w:12.2,h:0,line:{color:'F09E0D',pt:2.4}});};
    let slide=pptx.addSlide();slide.background={color:'082335'};slide.addText('WESTCON IBERIA · INFORME FILTRADO',{x:.68,y:.55,w:8,h:.3,fontFace:'Aptos',fontSize:9,bold:true,color:'12C7C0',charSpacing:1.3,margin:0});slide.addText(model.title,{x:.68,y:1.35,w:11.6,h:1.25,fontFace:'Aptos Display',fontSize:30,bold:true,color:'FFFFFF',fit:'shrink',margin:0});slide.addText(`${model.entityCount} entidades · ${model.pending} celdas pendientes`,{x:.7,y:3.05,w:6.8,h:.35,fontFace:'Aptos',fontSize:13,color:'D2E0E6',margin:0});slide.addText(`Generado: ${localDateTime(model.generatedAt)}\nFiltros de cabecera: ${model.headerCriteria}\nFiltro dinámico: ${model.criteria}`,{x:.7,y:3.72,w:11.4,h:1.15,fontFace:'Aptos',fontSize:10,color:'C6D7DF',breakLine:false,margin:0,fit:'shrink'});slide.addText('El contenido procede exclusivamente del subconjunto filtrado.',{x:.7,y:6.55,w:8.5,h:.22,fontFace:'Aptos',fontSize:8,bold:true,color:'F09E0D',margin:0});
    const columnGroups=[];for(let i=0;i<model.columns.length;i+=4)columnGroups.push(model.columns.slice(i,i+4));if(!columnGroups.length)columnGroups.push([]);
    for(const columns of columnGroups){for(let start=0;start<model.rows.length;start+=11){const page=model.rows.slice(start,start+11),s=pptx.addSlide();s.background={color:'F3F6F8'};addHead(s,`${model.title} · detalle`);const tableRows=[['Entidad',...columns.map(c=>c.label)],...page.map(row=>[row.name,...columns.map(c=>reportCellValue(row,c))])];s.addTable(tableRows,{x:.55,y:1.25,w:12.2,h:5.65,border:{type:'solid',pt:.5,color:'CBD9E0'},fill:'FFFFFF',color:'203D4C',fontFace:'Aptos',fontSize:7.2,margin:.055,breakLine:false,autoFit:false,bold:false,rowH:.42,colW:[2.25,...columns.map(()=>columns.length?9.95/columns.length:9.95)],headerRows:1,fill:'FFFFFF'});s.addText(`${start+1}–${Math.min(start+page.length,model.rows.length)} de ${model.rows.length} · ${model.criteria}`,{x:.55,y:7.15,w:12.2,h:.17,fontFace:'Aptos',fontSize:5.5,color:'6B7F89',margin:0,fit:'shrink'});}}
    if($('#filteredReportSources')?.checked){const sources=model.sources;for(let start=0;start<sources.length;start+=10){const page=sources.slice(start,start+10),s=pptx.addSlide();s.background={color:'F3F6F8'};addHead(s,'Fuentes trazables del subconjunto');const lines=page.map((ev,i)=>({text:`${start+i+1}. ${ev.source||ev.title||'Fuente'} · ${ev.title||''}\n${ev.url||`${ev.document||''}${ev.slide?` · slide ${ev.slide}`:''}`}`,options:{bullet:false,breakLine:true}}));s.addText(lines,{x:.7,y:1.35,w:11.85,h:5.65,fontFace:'Aptos',fontSize:8,color:'284858',breakLine:false,margin:.04,fit:'shrink',paraSpaceAfterPt:7});}}
    await pptx.writeFile({fileName:`Westcon_Iberia_${model.view}_${model.entityCount}_resultados_v4.3.1.pptx`});closeModal('filteredReportModal');toast('PowerPoint generado con el subconjunto filtrado');
  }

  function cardField(col,f,context='card'){if(!f||!hasValue(f.value))return '';const content=renderValue(f,null,context,col.id);if(!content)return '';const help=col.clarify?`<span class="help-wrap card-help"><span>${esc(col.label)}</span><button class="help-icon" type="button" aria-label="Aclaración de ${esc(col.label)}">?</button><span class="help-tip">${esc(col.help||'')}</span></span>`:esc(col.label);return `<div class="card-field${col.id==='layers'?' architecture-layers-field':''}"><label>${help}</label>${content}</div>`;}
  // Historical articles that describe a trend or an architecture belong in the
  // title's blue trace panel as contextual leads. They do not automatically
  // prove the exact taxonomy name or change its accreditation status.
  function identityWithHistoricalContext(row,context){
    const direct=[...(row._historical?.name||[]),...(row._historical?.__identity__||[])];
    const prefer=row._section==='architectures'||context==='architecture'
      ?['analyst_basis','principles','context','vendors']
      :['sources','drivers','domain','evolution','observed'];
    const seen=new Set();
    const contextual=[];
    for(const fieldId of prefer){
      for(const claim of row._historical?.[fieldId]||[]){
        const urls=(claim.urls||[]).filter(url=>/^https:\/\//i.test(url)&&!seen.has(url));
        if(!urls.length)continue;
        urls.forEach(url=>seen.add(url));
        contextual.push({value:'Referencia temática: '+fieldId+' · '+String(claim.value??'').slice(0,120),urls});
        if(contextual.length>=12)break;
      }
      if(contextual.length>=12)break;
    }
    const nameField=row.fields?.name;
    const evidence=Array.isArray(nameField?.evidence)&&nameField.evidence.length
      ?nameField.evidence:(row.evidence||[]);
    return {value:row.name,evidence,confidence:nameField?.confidence??.9,
      confidence_band:nameField?.confidence_band,
      _historical:direct.length?direct:contextual};
  }

  function topicActors(row){
    return (row?.fields?.market_players?.items||[]).flatMap(item=>{
      const evidence=(item.evidence||[]).filter(ev=>atomicCurrentProof([ev])&&
        (ev.topic_market_match===true||ev.source_type==='reviewed-primary-document'));
      return evidence.length?[{...item,evidence}]:[];
    });
  }
  function functionalRoles(group){
    const active=new Map(activeManufacturers().map(v=>[v.name,v]));
    return (window.WestconTopicReference?.roles||[]).filter(([id,vendor])=>id===group.trend?.id&&active.has(vendor))
      .map(([,vendor,product,role,url])=>({vendor,product,role,url,
        country:[['westcon_spain','ES'],['westcon_portugal','PT']].filter(([key])=>active.get(vendor).fields[key]?.value===true).map(([,label])=>label).join(' · ')}))
      .sort((a,b)=>a.vendor.localeCompare(b.vendor,'es'));
  }
  function topicSheet(name,group,roles,open){
    const trend=group.trend, designs=group.architectures, docs=new Map();
    const records=[trend,...designs].filter(Boolean), narrativeSeen=new Set();
    const claimKey=v=>norm(typeof v==='object'?JSON.stringify(v):String(v)).trim().replace(/[.。]+$/,'');
    const narrativeKey=v=>{const k=claimKey(v);return name==='SASE / SSE / Zero Trust'&&/2030/.test(k)&&/15\s*%/.test(k)&&/(24\s*b\b|24[., ]000\s*millones)/i.test(k)?'sase-market-2030-24b-cagr15':k;};
    function values(rows,keys,shared=false){
      const seen=shared?narrativeSeen:new Set(),parts=[],architectureGroups=new Map();
      const keyOf=shared?narrativeKey:claimKey;
      for(const row of rows.filter(Boolean))for(const id of keys){
        let field=row.fields?.[id];
        if(!hasValue(field?.value))continue;
        if(id==='market_players'){
          const items=topicActors(row);
          field={...field,items,evidence:items.flatMap(item=>item.evidence),value:items.map(item=>item.value)};
        }
        for(const ev of [...(field.evidence||[]),...(field.items||[]).flatMap(i=>i.evidence||[])]){
          if(atomicCurrentProof([ev])&&/^https?:\/\//i.test(ev.url))docs.set(ev.url,ev.source||ev.title||ev.url);
        }
        if(!Array.isArray(field.value)){
          if(!sourcedScalarForTable(field))continue;
          const key=keyOf(field.value);
          if(seen.has(key))continue;
          seen.add(key);
        }
        if(Array.isArray(field.value)){
          const value=field.value.filter(v=>{
            const key=keyOf(v);
            if(seen.has(key)||!atomicCurrentProof(itemFor(field,v).evidence)&&id!=='layers')return false;
            seen.add(key);return true;
          });
          field={...field,value};
        }
        const html=renderValue(field,null,designs.includes(row)?'architecture':'trend',id);
        if(!html)continue;
        if(designs.length>1&&designs.includes(row)){
          const groupKey=norm(row.name);
          if(!architectureGroups.has(groupKey)){
            const section={name:row.name,content:[]};
            architectureGroups.set(groupKey,section);
            parts.push(section);
          }
          architectureGroups.get(groupKey).content.push(html);
        }else parts.push(html);
      }
      return parts.map(part=>typeof part==='string'?part:`<div class="topic-architecture-group"><h4>${esc(part.name)}</h4><div class="topic-architecture-claims">${part.content.join('')}</div></div>`).join('');
    }
    function field(label,content){return content?`<section class="topic-field"><h3>${label}</h3><div class="topic-field-content">${content}</div></section>`:'';}
    const portfolio=new Set(activeManufacturers().map(v=>v.name));
    const f=combineSourcedFields(records.flatMap(row=>[row.fields?.vendors,row.fields?.westcon_vendors]));
    const vendorCards=new Map();
    for(const entry of roles){
      const key=norm(entry.vendor);
      if(!vendorCards.has(key))vendorCards.set(key,{name:entry.vendor,country:entry.country,products:[],item:null});
      const card=vendorCards.get(key);
      if(!card.products.some(p=>p.product===entry.product&&p.url===entry.url))card.products.push(entry);
      docs.set(entry.url,entry.vendor+' · '+entry.product);
    }
    for(const item of f.items.filter(i=>portfolio.has(i.value))){
      const key=norm(item.value);
      if(!vendorCards.has(key))vendorCards.set(key,{name:item.value,country:'',products:[],item:null});
      vendorCards.get(key).item=item;
      for(const ev of item.evidence||[])if(atomicCurrentProof([ev])&&/^https?:\/\//i.test(ev.url))docs.set(ev.url,ev.title||ev.source||ev.url);
    }
    const productList=[...vendorCards.values()].sort((a,b)=>a.name.localeCompare(b.name,'es')).map(card=>{
      const products=card.products.map(p=>`<div class="topic-vendor-product"><span>${esc(p.role)}</span><a class="topic-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.product)}</a></div>`).join('');
      const evidence=card.item?traceable({...card.item,evidence:card.item.evidence},'<span class="topic-vendor-proof">Evidencia del encaje</span>'):'';
      return `<li><strong>${esc(card.name)}</strong> <small>${esc(card.country)}</small>${products||'<span class="topic-vendor-note">Encaje documentado · producto no especificado</span>'}${evidence}</li>`;
    }).join('');
    // Prioritize numerical claims in market metrics, then architecture-specific evidence.
    const metrics=values([trend],['trend_market_metrics','adjacent_market_metrics'],true);
    const layers=values(designs,['context','reference_context','principles','reference_principle','limits','layers','reviewed_layers'],true);
    const technicalNotes=values([trend],['reference_observation','reference_detail'],true);
    const overview=values([trend],['observed','domain','iberia_context','drivers','buyer_priorities','evolution','horizon'],true);
    const marketLinks=(window.WestconTopicReference?.market?.[trend?.id]||[]).map(([vendor,product,url])=>{
      docs.set(url,vendor+' · '+product);
      return `<a class="topic-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(vendor)} · ${esc(product)}</a>`;
    }).join(' ');
    const sections=[
      field('Contexto, demanda y evolución',overview),
      field('Mercado y adopción',metrics),
      field('Arquitectura y encaje técnico',layers+technicalNotes),
      field('Portfolio Westcon', productList?`<ul class="topic-products">${productList}</ul>`:''),
      field('Fabricantes observados en el mercado',values([trend],['market_players'])+marketLinks),
    ];
    const basis=values([...designs,trend],['analyst_basis','sources']);
    const links=[...docs].map(([url,label])=>{let display=label,domain='',detail='';try{const u=new URL(url);domain=u.hostname.replace(/^www\./,'');detail=decodeURIComponent(u.pathname).split('/').filter(Boolean).pop()||'';detail=detail.replace(/[-_]+/g,' ').replace(/\.(html?|pdf)$/i,'');if(!label||/^https?:\/\//i.test(label))display=domain;}catch(_){}return `<li class="topic-source-card"><a class="topic-link" href="${esc(url)}" title="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(display)} <span aria-hidden="true">↗</span></a><small>${esc([domain,detail].filter(Boolean).join(' · '))}</small></li>`;}).join('');
    if(basis||links)sections.push(`<details class="topic-originals topic-documentation"><summary>Fuentes y base analítica · ${docs.size} enlaces</summary>${basis?`<div class="topic-analyst-basis"><h4>Referencias analíticas acreditadas</h4>${basis}</div>`:''}${links?`<h4 class="topic-source-heading">Documentación consultable</h4><ul class="topic-sources">${links}</ul>`:''}</details>`);
    return `<details id="tema-${esc(trend?.id||designs[0]?.id||name)}" class="topic-group"${open?' open':''}><summary><strong>${esc(name)}</strong><small>${roles.length} encajes de producto</small></summary>${sections.join('')}</details>`;
  }
  function renderSectionCoverage(section,selector){
    const el=$(selector);if(!el)return;
    const coverage=state.manifest?.meta?.source_coverage?.[section];
    const total=Number(coverage?.claims),sourced=Number(coverage?.sourced);
    const date=String(state.manifest?.generated_at||'').slice(0,10);
    if(!Number.isFinite(total)||total<1||!Number.isFinite(sourced)){
      el.textContent='Auditoría de evidencia no disponible en el manifiesto publicado.';
      return;
    }
    el.innerHTML='<strong>Auditoría documental</strong> · '+sourced.toLocaleString('es-ES')+
      ' afirmaciones con fuente / '+total.toLocaleString('es-ES')+
      ' ('+Math.round(sourced*100/total)+'%) · '+(total-sourced).toLocaleString('es-ES')+
      ' sin vínculo de fuente · corte '+esc(date)+
      '<small>No es una estimación de cuota ni cobertura del mercado. Cada campo debe conservar su prueba individual.</small>';
  }

  const architectureTopics={
    'AI Security':'AI Security & Agent Governance','SASE / SSE':'SASE / SSE / Zero Trust','Zero Trust':'SASE / SSE / Zero Trust',
    'Modern SOC / SecOps':'SecOps / XDR / MDR / CTEM','Identity Security':'Identity-first Security / ITDR',
    'Network Platform / AIOps':'AI-Native Networking / AIOps','Secure Campus / LAN':'Secure LAN / Campus-Security Convergence',
    'AI-ready Data Center & Edge':'AI-ready Data Center / Fabric / Edge','OT / CPS Security':'OT / XIoT Security & Resilience'
  };
  function renderTrends(){
    const trends=state.data.trends||[], architectures=state.data.architectures||[];
    const groups=new Map(trends.map(row=>[row.name,{trend:row,architectures:[]}]));
    for(const row of architectures){
      const name=architectureTopics[row.name]||row.name;
      if(!groups.has(name))groups.set(name,{architectures:[]});
      groups.get(name).architectures.push(row);
    }
    const query=norm($('#trendSearch')?.value).trim();
    for(const group of groups.values())group.roles=functionalRoles(group);
    const visible=[...groups].filter(([name,g])=>!query||norm(name).includes(query)||
      g.roles.some(r=>norm([r.vendor,r.product,r.role].join(' ')).includes(query))||
      [g.trend,...g.architectures].some(row=>row&&rowBlob(row).includes(query)));
    $('#trendGrid').innerHTML=visible.map(([name,g])=>topicSheet(name,g,g.roles,visible.length===1)).join('')||
      '<p class="empty-state">No hay temas con ese filtro.</p>';
    setCount('#trendCount',visible.length,groups.size,'temas');
    renderSectionCoverage('trends','#trendCoverageAudit');
    renderSectionCoverage('architectures','#architectureCoverageAudit');
    renderTrendAnalytics(visible.flatMap(([,group])=>group.trend?[{...group.trend,analytics:window.WestconTopicReference?.scores?.[group.trend.id]}]:[]));
    renderEntityNews('trends',trends);
  }
  function trendActorData(limit=Infinity,rows=state.data.trends||[]){
    const actors=new Map(), portfolio=new Set(activeManufacturers().map(v=>v.name));
    function record(name,topic,urls){
      const actor=actors.get(name)||{name,trends:new Set(),urls:new Set(),portfolio:portfolio.has(name)};
      actor.trends.add(topic);
      urls.filter(Boolean).forEach(url=>actor.urls.add(url));
      actors.set(name,actor);
    }
    for(const row of rows){
      for(const item of topicActors(row))record(item.value,row.name,item.evidence.map(ev=>ev.url));
      for(const [vendor,,url] of window.WestconTopicReference?.market?.[row.id]||[])record(vendor,row.name,[url]);
      for(const role of functionalRoles({trend:row}))record(role.vendor,row.name,[role.url]);
    }
    return [...actors.values()].map(a=>({...a,evidence:a.urls.size})).sort((a,b)=>b.trends.size-a.trends.size||b.evidence-a.evidence||a.name.localeCompare(b.name,'es')).slice(0,limit);
  }

  function stageKey(maturity){
    const m=+maturity||0; return m<25?'emerging':m<50?'accelerating':m<75?'scaling':'consolidating';
  }
  function stageLabel(maturity){
    return ({emerging:'Emergente',accelerating:'Aceleración',scaling:'Escala',consolidating:'Consolidación'})[stageKey(maturity)];
  }
  function trendLoopPoint(a){
    const m=Math.max(2,Math.min(98,+a.maturity||0)),t=m/100,angle=(-205+t*300)*Math.PI/180;
    const rx=210,ry=105,cx=245,cy=135,momentum=(+a.momentum||50)-50,nudge=Math.max(-16,Math.min(16,momentum*.18));
    return {x:cx+(rx+nudge)*Math.cos(angle),y:cy+(ry+nudge*.35)*Math.sin(angle)};
  }
  function renderTrendAnalytics(rows){
    const life=$('#trendLifecycleChart'),map=$('#vendorTrendMap');if(!life||!map)return;
    const usable=rows.filter(r=>r.analytics&&Number.isFinite(Number(r.analytics.maturity)));
    if(!usable.length)life.innerHTML='<p>Sin valoración histórica para esta selección.</p>';
    const placed=[];
    const nodes=usable.map((r,i)=>{
      const a=r.analytics,p=trendLoopPoint(a),anchor={...p},sz=20+a.buyer_urgency*.09,stage=stageKey(a.maturity);
      for(let step=0;step<90&&placed.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<32);step++){
        const distance=7*Math.sqrt(step+1),angle=step*2.4;
        p.x=Math.max(18,Math.min(472,anchor.x+distance*Math.cos(angle)));
        p.y=Math.max(18,Math.min(252,anchor.y+distance*Math.sin(angle)));
      }
      placed.push(p);return `<button class="trend-loop-node stage-${stage}" data-trend-index="${i+1}" data-topic="${esc(r.id)}" style="left:${p.x/490*100}%;top:${p.y/270*100}%;width:${sz}px;height:${sz}px" title="${esc(r.name)} · fase ${esc(stageLabel(a.maturity))} · madurez ${a.maturity}% · momentum ${a.momentum}% · urgencia ${a.buyer_urgency}%"><b>${i+1}</b></button>`}).join('');
    const legend=usable.map((r,i)=>{const a=r.analytics||{},stage=stageKey(a.maturity);return `<button class="trend-legend-item" data-trend-index="${i+1}" data-topic="${esc(r.id)}"><span class="trend-index">${i+1}</span><span class="trend-legend-name">${esc(r.name)}</span><span class="trend-stage stage-${stage}">${esc(stageLabel(a.maturity))}</span><span class="trend-legend-metrics"><span title="Momentum: velocidad de avance observada"><b>M</b> ${Math.round(+a.momentum||0)}</span><span title="Urgencia: presión de compra/adopción observada"><b>U</b> ${Math.round(+a.buyer_urgency||0)}</span></span></button>`}).join('');
    const howTo=`<div class="chart-howto"><div><b>Posición</b><span>Indica la fase de madurez. Se avanza por el recorrido desde Emergente hasta Consolidación.</span></div><div><b>Momentum (M)</b><span>Velocidad con la que crecen señales, oferta, inversión y conversación de mercado.</span></div><div><b>Tamaño / Urgencia (U)</b><span>El tamaño resume la urgencia editorial. Pulsa un punto o su leyenda para abrir la ficha.</span></div></div>`;
    const stages=`<div class="stage-guide"><div class="emerging"><b>Emergente</b><span>Señales tempranas; casos y oferta todavía fragmentados.</span></div><div class="accelerating"><b>Aceleración</b><span>Crece la demanda y se multiplican productos, proyectos y mensajes de mercado.</span></div><div class="scaling"><b>Escala</b><span>Adopción comercial activa; se consolidan categorías, arquitecturas y compras.</span></div><div class="consolidating"><b>Consolidación</b><span>Mercado más maduro; el valor se desplaza a integración, eficiencia y renovación.</span></div></div>`;
    const curve=Array.from({length:101},(_,m)=>{
      const p=trendLoopPoint({maturity:m,momentum:50});
      return (m?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1);
    }).join(' ');
    if(usable.length)life.innerHTML=`<div class="chart-title"><div><span>WESTCON TREND LOOP</span><h3>¿En qué fase está cada tendencia y con qué velocidad avanza?</h3><p>Valoración editorial histórica del observatorio · <a href="https://github.com/ivanderodrigo/estrategia/blob/a04c739/config/current/knowledge_baseline.json" target="_blank" rel="noopener noreferrer">corte del 1 de septiembre de 2026</a>. Madurez, momentum y urgencia se expresan en una escala de 0 a 100.</p></div></div>${howTo}${stages}<div class="trend-loop-layout"><div class="trend-loop-canvas"><svg viewBox="0 0 490 270" aria-hidden="true"><defs><linearGradient id="trendLoopGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#12c7c0"/><stop offset="46%" stop-color="#3195bb"/><stop offset="76%" stop-color="#f09e0d"/><stop offset="100%" stop-color="#e5007d"/></linearGradient></defs><path class="loop-track-shadow" d="${curve}"/><path class="loop-track" d="${curve}"/><text x="37" y="211">EMERGENTE</text><text x="125" y="48">ACELERACIÓN</text><text x="321" y="64">ESCALA</text><text x="354" y="232">CONSOLIDACIÓN</text></svg>${nodes}</div><div class="trend-loop-legend">${legend}</div></div>`;
    const actors=trendActorData(Infinity,rows),maxT=Math.max(1,...actors.map(a=>a.trends.size)),maxE=Math.max(1,...actors.map(a=>a.evidence));
    if(!actors.length){map.innerHTML='';return;}
    const points=actors.map((a,i)=>{const x=8+84*(a.trends.size/maxT),y=91-80*(a.evidence/maxE),cls=a.portfolio?'westcon':'external';return `<button class="actor-point ${cls}" data-actor-index="${i+1}" style="left:${x}%;top:${y}%" title="${esc(a.name)} · ${a.trends.size} tendencias · ${a.evidence} evidencias"><b>${i+1}</b></button>`}).join('');
    const actorLegend=actors.map((a,i)=>`<button class="actor-legend-item" data-actor-index="${i+1}"><span class="actor-index ${a.portfolio?'westcon':'external'}">${i+1}</span><span class="actor-name">${esc(a.name)}</span><span class="actor-meta">${a.trends.size} tendencias · ${a.evidence} evid.</span></button>`).join('');
    const actorHowTo=`<div class="chart-howto"><div><b>Eje horizontal</b><span>Cuántas tendencias del radar contienen evidencia trazable de ese fabricante.</span></div><div><b>Eje vertical</b><span>Fuentes distintas, deduplicadas por URL, que documentan su presencia en los temas seleccionados.</span></div><div><b>Color</b><span>Azul = portfolio Westcon. Blanco/rosa = otros fabricantes observados.</span></div></div>`;
    map.innerHTML=`<div class="chart-title"><div><span>WESTCON VENDOR ARENA</span><h3>¿Qué fabricantes aparecen de forma más amplia y mejor documentada?</h3><p>Mapa de cobertura temática y evidencia trazable. No representa cuota de mercado, liderazgo comercial ni una clasificación propietaria de Gartner, IDC o Forrester.</p></div><div class="chart-legend"><i class="portfolio-dot"></i> Westcon · <i class="external-dot"></i> otros</div></div>${actorHowTo}<div class="vendor-arena-layout"><div><div class="actor-y">Más evidencia trazable ↑</div><div class="actor-plot actor-plot-clean"><span class="quadrant-label q1">Amplio + documentado</span><span class="quadrant-label q2">Nicho + documentado</span><span class="quadrant-label q3">Nicho + señal limitada</span><span class="quadrant-label q4">Amplio + señal limitada</span>${points}</div><div class="actor-x">Menor amplitud temática ← · → Mayor amplitud temática</div><div class="actor-axis-note"><div><b>Utilidad:</b> identifica actores recurrentes en varias tendencias y separa amplitud de mera cantidad de menciones.</div><div><b>Precaución:</b> una posición alta/derecha significa mayor presencia documentada en este dataset, no «mejor fabricante».</div></div></div><div class="actor-legend-list">${actorLegend}</div></div>`;
  }

  function localDateTime(value){
    if(!value) return 'Sin fecha';
    try{return new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));}catch(_){return String(value);}
  }
  function ageText(value){
    if(!value) return 'antigüedad desconocida';
    const ms=Date.now()-new Date(value).getTime(); if(!Number.isFinite(ms)) return 'antigüedad desconocida';
    const mins=Math.max(0,Math.round(ms/60000)); if(mins<60)return `hace ${mins} min`; const hours=Math.round(mins/60); if(hours<48)return `hace ${hours} h`; return `hace ${Math.round(hours/24)} días`;
  }
  function updateProfileLabel(profile){return ({daily:'diaria',deep:'semanal profunda',exhaustive:'mensual exhaustiva',snapshot:'snapshot incluida'})[profile]||profile||'desconocida';}
  function methodAuditLabel(){
    return 'Detalle de campos y verificaciones disponible en Metodología → Auditoría técnica.';
  }
  function renderUpdateStatus(){
    const run=state.lastRun||{}, meta=state.data?.meta||{}, finished=run.finished_at||meta.generated_at||'', ageHours=finished?Math.max(0,(Date.now()-new Date(finished).getTime())/36e5):9999;
    const btn=$('#dataStatusBtn'),label=$('#dataStatusLabel');
    if(btn){btn.classList.remove('fresh','stale');btn.classList.add(ageHours<=36?'fresh':'stale');}
    if(label) label.textContent=finished?`Datos · ${updateProfileLabel(run.profile)} · ${ageText(finished)}`:`Datos · estado no disponible`;
    const body=$('#updateStatusBody'); if(!body)return;
    const status=run.status==='published'?'Publicado correctamente':(run.status||'Estado no disponible');
    const counts=[['Fabricantes',run.manufacturers??state.manifest?.counts?.manufacturers??state.data?.manufacturers?.length??0],['Mayoristas',run.distributors??state.manifest?.counts?.distributors??state.data?.distributors?.length??0],['Integradores',run.integrators??state.manifest?.counts?.integrators??state.data?.integrators?.length??0],['Clientes',run.clients??((state.manifest?.counts?.clients_public??state.data?.clients_public?.length??0)+(state.manifest?.counts?.clients_private??state.data?.clients_private?.length??0))],['Tendencias',run.trends??state.manifest?.counts?.trends??state.data?.trends?.length??0],['Arquitecturas',run.architectures??state.manifest?.counts?.architectures??state.data?.architectures?.length??0]];
    body.innerHTML=`<div class="update-hero"><div class="update-stat primary"><b>${esc(status)}</b><span>Última publicación: ${esc(localDateTime(finished))} · ${esc(ageText(finished))} · ciclo ${esc(updateProfileLabel(run.profile))}</span></div><div class="update-stat"><b>${esc(run.sources??meta.source_count??0)}</b><span>fuentes / familias activas</span></div><div class="update-stat"><b>${esc(run.traceable_fields??'—')}</b><span>campos trazables publicados</span></div></div><div class="update-scope">${counts.map(([k,v])=>`<div><b>${esc(k)}</b><span>${esc(v)} entidades publicadas</span></div>`).join('')}</div><p class="update-note">Consulta «Metodología» para los criterios, las consultas ejecutadas y la programación del motor.</p>`;
    renderScheduledHealth();
  }

  function renderScheduledHealth(){
    const body=$('#updateStatusBody');
    if(!body)return;
    const slot=document.createElement('section');
    slot.className='update-scope';
    slot.id='scheduledWorkflowStatus';
    slot.innerHTML='<div><b>Estado real de las tareas programadas</b><span>Consultando la auditoría independiente de GitHub Actions…</span></div>';
    body.appendChild(slot);
    if(!state.scheduledHealthPromise){
      state.scheduledHealthPromise=fetch('data/public/scheduled_workflow_health.json',{cache:'no-store'})
        .then(res=>res.ok?res.json():null).catch(()=>null);
    }
    state.scheduledHealthPromise.then(report=>{
      const target=$('#scheduledWorkflowStatus');
      if(!target)return;
      const age=report?.generated_at?(Date.now()-new Date(report.generated_at).getTime())/36e5:Infinity;
      if(!report||!Number.isFinite(age)||age<0||age>24){
        target.innerHTML='<div><b>Estado de tareas no comprobable</b><span>Falta una auditoría operativa reciente. Consultar GitHub Actions antes de asumir que las tareas funcionan.</span></div>';
        return;
      }
      const entries=Object.values(report.workflows||{});
      const descriptions={PASS:'Última programación correcta',FAIL:'Última programación fallida',
        MISSED:'Horario previsto sin ejecución',STALE:'Último éxito antiguo',
        RUNNING:'Ejecución en curso',UNKNOWN:'Sin resultado verificable'};
      target.innerHTML='<div><b>Salud de las tareas · '+esc(localDateTime(report.generated_at))+'</b>'+
        '<span>Se comprueba cada horario UTC con un margen de 14 h para retrasos. Una publicación correcta no oculta los fallos de programación.</span></div>'+
        entries.map(entry=>{
          const outcome=descriptions[entry.status]||'No comprobable';
          const last=entry.scheduled_run||{};
          const safeRun=/^https:\/\/github\.com\/ivanderodrigo\/estrategia\/actions\/runs\/\d+$/.test(last.url||'');
          const link=safeRun?'<a target="_blank" rel="noopener noreferrer" href="'+esc(last.url)+'">Ver ejecución</a>':'Sin ejecución programada';
          const due=entry.status==='MISSED'&&entry.expected_latest_due_at?' · Debía ejecutarse: '+esc(localDateTime(entry.expected_latest_due_at)):'';
          return '<div><b>'+esc(entry.name||'Tarea')+' · '+esc(outcome)+'</b><span>'+
            esc(last.created_at?localDateTime(last.created_at):entry.reason||'Sin datos')+due+' · '+link+'</span></div>';
        }).join('');
    });
  }

  function renderConfidenceGuide(){
    const el=$('#confidenceDistribution'); if(!el||!state.data)return;
    const counts={high:0,medium:0,low:0};
    if(state.manifest?.confidence_distribution){Object.assign(counts,state.manifest.confidence_distribution);const total=Object.values(counts).reduce((a,b)=>a+b,0);const pct=n=>total?Math.round(n*100/total):0;el.innerHTML=`<div><b>Distribución publicada actual</b><span>La mezcla cambia automáticamente cuando se incorporan o revalidan evidencias.</span></div><div class="confidence-dist-bars"><span class="high" style="--pct:${pct(counts.high)}%"><b>${counts.high}</b><small>Verde · fuerte · ${pct(counts.high)}%</small></span><span class="medium" style="--pct:${pct(counts.medium)}%"><b>${counts.medium}</b><small>Amarillo · parcial · ${pct(counts.medium)}%</small></span><span class="low" style="--pct:${pct(counts.low)}%"><b>${counts.low}</b><small>Rojo · señal · ${pct(counts.low)}%</small></span></div>`;return;}
    let total=0;
    for(const section of ['manufacturers','distributors','integrators','clients_public','clients_private','trends','architectures']){
      for(const row of state.data[section]||[]){
        for(const f of Object.values(row.fields||{})){
          const items=f?.items||[];
          if(items.length){ for(const it of items){ const b=it.confidence_band||'low'; counts[b]=(counts[b]||0)+1; total++; } }
          else if(f?.confidence_band){ const b=f.confidence_band; counts[b]=(counts[b]||0)+1; total++; }
        }
      }
    }
    const pct=n=>total?Math.round(n*100/total):0;
    el.innerHTML=`<div><b>Distribución publicada actual</b><span>La mezcla cambia automáticamente cuando se incorporan o revalidan evidencias.</span></div><div class="confidence-dist-bars"><span class="high" style="--pct:${pct(counts.high)}%"><b>${counts.high}</b><small>Verde · fuerte · ${pct(counts.high)}%</small></span><span class="medium" style="--pct:${pct(counts.medium)}%"><b>${counts.medium}</b><small>Amarillo · parcial · ${pct(counts.medium)}%</small></span><span class="low" style="--pct:${pct(counts.low)}%"><b>${counts.low}</b><small>Rojo · señal · ${pct(counts.low)}%</small></span></div>`;
  }

  function renderSourceCatalog(){
    const q=norm($('#sourceSearch')?.value); const all=state.data.source_catalog||[];
    const rows=all.filter(s=>!q||norm([s.name,s.class,(s.scope||[]).join(' '),(s.dimensions||[]).join(' ')].join(' ')).includes(q));
    const classes=new Set(all.map(s=>s.class).filter(Boolean)); const dims=new Set(all.flatMap(s=>s.dimensions||[]));
    $('#sourceSummary').innerHTML=`<div><b>${all.length}</b><span>fuentes / familias</span></div><div><b>${classes.size}</b><span>clases de fuente</span></div><div><b>${dims.size}</b><span>dimensiones de inteligencia</span></div><div><b>ES + PT</b><span>foco geográfico</span></div>`;
    $('#sourceCatalog').innerHTML=rows.slice(0,220).map(s=>`<div class="source-row"><b>${esc(s.name)}</b><small>${esc(s.class||'fuente / procedencia')} · ${(s.scope||[]).map(esc).join(' / ')}</small><div class="dims">${(s.dimensions||[]).slice(0,7).map(d=>`<span class="tag">${esc(d)}</span>`).join('')}</div>${s.url&&!String(s.url).startsWith('dynamic://')?`<a href="${esc(s.url)}" target="_blank" rel="noopener">Abrir ↗</a>`:(String(s.class||'').includes('Westcon') || String(s.class||'').startsWith('WESTCON_DOCUMENT')?'<small>Documento Westcon · sin URL pública necesaria</small>':'<small>Enrutado dinámicamente por entidad</small>')}</div>`).join('') || '<div class="empty-state">Sin coincidencias.</div>';
  }

  function criteriaFamilyFor(section,field){
    if(section==='clients_public'&&PUBLIC_PROCUREMENT_CRITERIA_FIELDS.has(field))return 'procurement';
    return RESEARCH_FAMILY_BY_FIELD[field]||'official';
  }
  function criteriaQueries(family,col){
    const field=String(col?.id||'').replace(/_/g,' '),entity='{Entidad}';
    if(family==='partners')return [`"${entity}" partners vendors`,`"${entity}" alianzas fabricantes`];
    if(family==='procurement')return [`"${entity}" contratación tecnología`,`"${entity}" concurso adjudicación`];
    if(family==='careers')return [`"${entity}" careers ${field}`,`"${entity}" empleo tecnología`];
    if(family==='financial')return [`"${entity}" annual report revenue`,`"${entity}" facturación resultados`];
    if(family==='services'||family==='technology')return [`"${entity}" ${field}`,`"${entity}" solutions services`];
    if(family==='analyst')return [`"${entity}" market share report`,`"${entity}" analyst report`];
    return [`"${entity}" ${field}`];
  }
  function criteriaAcceptance(section,col,family){
    const claim=String(col?.claim_class||'').toUpperCase();
    if(col?.virtual)return 'Campo calculado en la aplicación a partir de evidencias ya publicadas; no se investiga como hecho independiente.';
    if(claim.includes('DERIVED')||claim.includes('INTERNAL'))return 'Dato derivado o clasificación interna: se calcula desde hechos soportados; no se publica como si fuera una afirmación externa literal.';
    if(col?.id==='revenue'&&section==='manufacturers')return 'Solo facturación/ingresos totales del fabricante o grupo. Deben coexistir concepto financiero + importe/moneda + año. Se rechazan canal, región, segmento, mercado y terceros.';
    if(col?.id==='revenue')return 'Debe coexistir concepto financiero + importe/moneda + año y quedar atribuible a la entidad. El ámbito geográfico se conserva explícitamente.';
    if(family==='partners')return 'La relación debe quedar explícita entre las entidades; una simple mención o una página de tercero sin contexto no basta.';
    if(family==='procurement')return 'Se prioriza el registro/expediente público con comprador, fecha, importe/estado o necesidad claramente identificables.';
    if(family==='analyst')return 'La métrica debe conservar periodo, geografía, unidad y contexto metodológico suficiente.';
    return 'El valor debe estar explícitamente atribuido a la entidad/campo y conservar evidencia trazable; las señales débiles no se convierten en confirmación.';
  }
  function renderResearchCriteria(){
    const catalog=$('#criteriaCatalog'),summary=$('#criteriaSummary');if(!catalog||!summary||!state.data)return;
    const q=norm($('#criteriaSearch')?.value),sections=CRITERIA_VIEW_SECTIONS[state.view]||[];
    const rows=[];
    for(const section of sections){
      for(const col of (state.data.schemas?.[section]||[]).filter(c=>c.hidden!==true)){
        const family=criteriaFamilyFor(section,col),play=RESEARCH_CRITERIA_PLAYBOOKS[family]||RESEARCH_CRITERIA_PLAYBOOKS.official;
        const queries=criteriaQueries(family,col),acceptance=criteriaAcceptance(section,col,family);
        const status=col.essential?'Esencial':col.default_visible===false?'Opcional':'Visible por defecto';
        const haystack=norm([CRITERIA_SECTION_LABELS[section],col.label,col.id,family,play.families.join(' '),play.sources.join(' '),play.rationale,queries.join(' '),acceptance].join(' '));
        if(q&&!haystack.includes(q))continue;
        rows.push({section,col,family,play,queries,acceptance,status});
      }
    }
    const families=new Set(rows.map(r=>r.family));
    summary.innerHTML=`<div><b>${rows.length}</b><span>columnas del área actual</span></div><div><b>${families.size}</b><span>familias de investigación</span></div><div><b>${esc((CRITERIA_VIEW_SECTIONS[state.view]||[]).map(s=>CRITERIA_SECTION_LABELS[s]).join(' + '))}</b><span>ámbito mostrado</span></div><div><b>Dinámico</b><span>prioridad según huecos y presupuesto</span></div>`;
    catalog.innerHTML=rows.map(r=>`<div class="source-row"><b>${esc(r.col.label)}</b><small>${esc(CRITERIA_SECTION_LABELS[r.section])} · familia ${esc(r.family)} · ${esc(r.status)}</small><div class="dims">${r.play.sources.slice(0,6).map(s=>`<span class="tag">${esc(s)}</span>`).join('')}</div><small><strong>Criterio:</strong> ${esc(r.play.rationale)}</small><small><strong>Búsquedas tipo:</strong> ${r.queries.map(esc).join(' · ')}</small><small><strong>Aceptación:</strong> ${esc(r.acceptance)}</small></div>`).join('')||'<div class="empty-state">Sin coincidencias.</div>';
  }

  function selectedModules(){ return new Set($$('.export-modules input:checked').map(x=>x.value)); }
  const exportTheme={navy:'082335',navy2:'113A50',ink:'142B3B',muted:'647986',line:'D9E3E8',bg:'F3F6F8',cyan:'12C7C0',orange:'F09E0D',pink:'E5007D',blue:'3195BB',green:'159B7F',white:'FFFFFF'};
  const domainCopy={
    manufacturers:{label:'Fabricantes',eyebrow:'PORTFOLIO WESTCON',desc:'Portfolio Westcon Iberia con competencia, canal, ecosistema y señales de mercado trazables.',accent:'12C7C0'},
    distributors:{label:'Mayoristas de la competencia',eyebrow:'CANAL COMPETITIVO',desc:'Linecards, solape, servicios y capacidades de los mayoristas competidores con evidencia pública.',accent:'E5007D'},
    integrators:{label:'Integradores',eyebrow:'ECOSISTEMA IBERIA',desc:'Partners, integradores, instaladores, VAR, MSP/MSSP, consultoras y service providers vinculados a nuestros fabricantes.',accent:'F09E0D'},
    clients_public:{label:'Clientes públicos',eyebrow:'CLIENTES · ADMINISTRACIÓN PÚBLICA',desc:'Pliegos, perfiles del contratante, estrategias digitales y oportunidades tratadas como pipeline comercial trazable.',accent:'3195BB'},
    clients_private:{label:'Clientes privados',eyebrow:'CLIENTES · GRANDES CUENTAS',desc:'Grandes cuentas ES/PT con señales públicas de tecnología, talento y ventanas de renovación compatibles con Westcon.',accent:'159B7F'},
    trends:{label:'Tendencias',eyebrow:'TENDENCIAS 2026–2030',desc:'Mercado, crecimiento, drivers, demanda y actores relevantes observados en analistas y fuentes sectoriales.',accent:'3195BB'},
    architectures:{label:'Arquitecturas',eyebrow:'ARQUITECTURAS',desc:'Marcos funcionales basados en analistas y estándares, con encaje explícito del portfolio Westcon por capa.',accent:'159B7F'}
  };
  function exportSections(modules){
    const sections=[];
    if(modules.has('manufacturers')) sections.push(['manufacturers',state.data.manufacturers,state.data.schemas.manufacturers]);
    if(modules.has('distributors')) sections.push(['distributors',state.data.distributors,state.data.schemas.distributors]);
    if(modules.has('integrators')) sections.push(['integrators',state.data.integrators,state.data.schemas.integrators]);
    if(modules.has('clients')){
      sections.push(['clients_public',state.data.clients_public||[],state.data.schemas.clients_public]);
      sections.push(['clients_private',state.data.clients_private||[],state.data.schemas.clients_private]);
    }
    if(modules.has('trends')) sections.push(['trends',state.data.trends,state.data.schemas.trends]);
    if(modules.has('architectures')) sections.push(['architectures',state.data.architectures,state.data.schemas.architectures]);
    return sections.filter(([,rows])=>Array.isArray(rows));
  }
  function uniqueEvidence(rows, limit=80){
    const map=new Map();
    rows.forEach(r=>{
      [...(r.evidence||[]),...Object.values(r.fields||{}).flatMap(f=>[...(f.evidence||[]),...(f.items||[]).flatMap(it=>it?.evidence||[])])].forEach(ev=>{
        const k=ev.url||`${ev.provenance_origin||''}|${ev.document||''}|${ev.slide||''}|${ev.field||''}|${ev.item_value||''}|${ev.source}|${ev.title}`;
        if(!map.has(k)) map.set(k,ev);
      });
    });
    return [...map.values()].slice(0,limit);
  }

  function rowEvidenceCount(row){ return uniqueEvidence([row],999).length; }
  function shortText(v,max=165){ const t=valueText(v).replace(/\s+/g,' ').trim(); return t.length>max?`${t.slice(0,max-1)}…`:t; }
  function compactValue(v,maxItems=5,maxChars=175){
    if(Array.isArray(v)){
      if(v.length&&typeof v[0]==='object'&&v[0].layer){
        const parts=v.slice(0,4).map(x=>`${x.layer}: ${(x.vendors||[]).slice(0,5).join(', ')}`); if(v.length>4)parts.push(`+${v.length-4} capas`); return shortText(parts.join(' · '),maxChars);
      }
      const parts=v.slice(0,maxItems).map(x=>typeof x==='object'?JSON.stringify(x):String(x)); if(v.length>maxItems)parts.push(`+${v.length-maxItems}`); return shortText(parts.join(' · '),maxChars);
    }
    if(typeof v==='object') return shortText(JSON.stringify(v),maxChars);
    return shortText(v,maxChars);
  }
  function reportValueHtml(field){
    const v=field?.value;
    if(Array.isArray(v)){
      if(v.length&&typeof v[0]==='object'&&v[0].layer){
        return `<div class="r-layers">${v.slice(0,4).map(x=>`<div><b>${esc(x.layer)}</b><span>${esc((x.vendors||[]).slice(0,6).join(' · '))}</span></div>`).join('')}${v.length>4?`<small>+${v.length-4} capas adicionales en la aplicación</small>`:''}</div>`;
      }
      const shown=v.slice(0,6); return `<div class="r-tags">${shown.map((x,i)=>{const it=itemFor(field,x,i),b=it?.confidence_band||field?.confidence_band||'medium';return `<span class="${esc(b)}">${esc(typeof x==='object'?JSON.stringify(x):x)} · ${confidencePct(it?.confidence??field?.confidence??.66)}%</span>`}).join('')}${v.length>shown.length?`<span class="more">+${v.length-shown.length}</span>`:''}</div>`;
    }
    return `<span>${esc(shortText(v,190))}</span>`;
  }
  function reportBrand(){return `<div class="r-brand"><span class="r-mark"><i></i><i></i><i></i></span><b>WESTCON IBERIA</b><small>BUSINESS INTELLIGENCE</small></div>`;}
  function reportFooter(label){return `<footer class="r-footer"><span>${esc(label)}</span><span>v${esc(state.data.meta.version||'4.0.0')} · ${esc(state.data.meta.scope||'Iberia')} · inteligencia trazable</span></footer>`;}
  function numericAmountMillions(value){
    const raw=valueText(value).replace(/\s/g,'').replace(',','.');const m=raw.match(/(\d+(?:\.\d+)?)([mk])?€/i)||raw.match(/(\d+(?:\.\d+)?)([mk])?/i);if(!m)return 0;let n=Number(m[1])||0;const unit=(m[2]||'').toLowerCase();if(unit==='k')n/=1000;else if(unit!=='m'&&n>1000)n/=1e6;return n;
  }
  function fieldArray(row,id){const v=row?.fields?.[id]?.value;return Array.isArray(v)?v:(hasValue(v)?[v]:[]);}
  function rowSignalScore(row){return Object.values(row?.fields||{}).reduce((sum,f)=>sum+(Array.isArray(f?.value)?f.value.length:(hasValue(f?.value)?1:0))+Math.min(4,(f?.evidence||[]).length),0);}
  function executiveInsights(){
    const publicRows=state.data.clients_public||[],privateRows=state.data.clients_private||[],trends=state.data.trends||[],manufacturers=activeManufacturers(),integrators=state.data.integrators||[],distributors=state.data.distributors||[];
    const publicRank=[...publicRows].map(r=>({...r,_amount:numericAmountMillions(r.fields?.estimated_amount?.value)})).sort((a,b)=>(b._amount-a._amount)||(rowSignalScore(b)-rowSignalScore(a)));
    const privateRank=[...privateRows].sort((a,b)=>rowSignalScore(b)-rowSignalScore(a));
    const trendRank=trends.filter(r=>r.analytics&&Number.isFinite(Number(r.analytics.buyer_urgency))&&Number.isFinite(Number(r.analytics.momentum)))
      .sort((a,b)=>(+(b.analytics.buyer_urgency)+ +(b.analytics.momentum))-(+(a.analytics.buyer_urgency)+ +(a.analytics.momentum)));
    const vendorRank=[...manufacturers].map(r=>({row:r,breadth:fieldArray(r,'integrators').length+fieldArray(r,'competitors').length+fieldArray(r,'distributors').length})).sort((a,b)=>b.breadth-a.breadth);
    const totalAmount=publicRank.reduce((s,r)=>s+r._amount,0),hotTrends=trendRank.filter(r=>+(r.analytics.buyer_urgency)>=70).length;
    return {publicRank,privateRank,trendRank,vendorRank,totalAmount,hotTrends,counts:{manufacturers:manufacturers.length,distributors:distributors.length,integrators:integrators.length,publicClients:publicRows.length,privateClients:privateRows.length,trends:trends.length,architectures:(state.data.architectures||[]).length}};
  }
  function executiveBulletPublic(row){const amount=valueText(row.fields?.estimated_amount?.value||'importe no publicado'),area=compactValue(row.fields?.opportunity_area?.value||'',3,80),date=valueText(row.fields?.milestone_date?.value||'fecha por investigar');return `<li><b>${esc(row.name)}</b> · ${esc(amount)} · ${esc(date)}<br><span>${esc(area)}</span></li>`;}
  function reportExecutivePage(){
    const x=executiveInsights(),amount=x.totalAmount?`${x.totalAmount.toLocaleString('es-ES',{maximumFractionDigits:1})} M€`: 'Por investigar',topPrivate=x.privateRank.slice(0,5),topTrends=x.trendRank.slice(0,5),topVendors=x.vendorRank.slice(0,5);
    return `<section class="report-page r-section-page r-executive-page" style="--accent:#${exportTheme.cyan}"><div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">LECTURA EJECUTIVA</div><h2>Qué destaca en la fotografía actual</h2><p>Síntesis calculada exclusivamente sobre datos respaldados por pruebas específicas.</p></div><div class="r-page-count"><b>${esc(state.data.meta.source_count||0)}</b><span>fuentes/familias</span></div></div><div class="r-executive-grid"><div class="r-executive-kpi"><b>${x.counts.publicClients}</b><span>oportunidades públicas</span></div><div class="r-executive-kpi"><b>${esc(amount)}</b><span>monto observable agregado</span></div><div class="r-executive-kpi"><b>${x.counts.privateClients}</b><span>grandes cuentas privadas</span></div>${topTrends.length?`<div class="r-executive-kpi"><b>${x.hotTrends}</b><span>tendencias con urgencia ≥70</span></div>`:''}</div><div class="r-executive-columns"><div class="r-exec-card"><h3>Oportunidades públicas con mayor señal económica</h3><ol>${x.publicRank.slice(0,5).map(executiveBulletPublic).join('')||'<li>Sin datos suficientes</li>'}</ol></div><div class="r-exec-card"><h3>Grandes cuentas con mayor densidad de señales</h3><ol>${topPrivate.map(r=>`<li><b>${esc(r.name)}</b> · ${esc(compactValue(r.fields?.technology_signals?.value||'',3,95))}</li>`).join('')}</ol></div>${topTrends.length?`<div class="r-exec-card"><h3>Momentum tecnológico</h3><ol>${topTrends.map(r=>`<li><b>${esc(r.name)}</b> · ${esc(stageLabel(r.analytics.maturity))}<br><span>Momentum ${Math.round(+r.analytics.momentum)} · urgencia ${Math.round(+r.analytics.buyer_urgency)}</span></li>`).join('')}</ol></div>`:''}<div class="r-exec-card"><h3>Fabricantes con ecosistema acreditado</h3><ol>${topVendors.map(v=>`<li><b>${esc(v.row.name)}</b> · ${v.breadth} relaciones documentadas</li>`).join('')}</ol></div></div>${reportFooter('Lectura ejecutiva')}</section>`;
  }
  function reportCover(title,modules){
    const stats=[
      ['manufacturers','Fabricantes',state.data.manufacturers.length],['distributors','Mayoristas',state.data.distributors.length],['integrators','Integradores',state.data.integrators.length],['clients','Clientes',((state.data.clients_public||[]).length+(state.data.clients_private||[]).length)],['trends','Tendencias',state.data.trends.length],['architectures','Arquitecturas',state.data.architectures.length]
    ].filter(x=>modules.has(x[0]));
    return `<section class="report-page report-cover">
      <div class="r-cover-top">${reportBrand()}<span class="r-version">v${esc(state.data.meta.version||'4.0.0')}</span></div>
      <div class="r-cover-main"><div class="r-kicker">INTELIGENCIA DE NEGOCIO · ESPAÑA + PORTUGAL</div><h1>${esc(title)}</h1><p>Informe ejecutivo construido desde la evidencia trazable: primero síntesis y hallazgos, después detalle y fuentes.</p></div>
      <div class="r-kpis">${stats.map((x,i)=>`<div style="--accent:#${[exportTheme.cyan,exportTheme.orange,exportTheme.pink,exportTheme.blue,exportTheme.green][i%5]}"><b>${esc(x[2])}</b><span>${esc(x[1])}</span></div>`).join('')}<div style="--accent:#${exportTheme.cyan}"><b>${esc(state.data.meta.source_count||0)}</b><span>fuentes / familias</span></div></div>
      <div class="r-cover-note"><b>Generado</b><span>${esc(state.data.meta.generated_at||'')}</span></div>
      ${reportFooter('Westcon Iberia · Business Intelligence')}
    </section>`;
  }
  function chunk(arr,size){const out=[];for(let i=0;i<arr.length;i+=size)out.push(arr.slice(i,i+size));return out;}
  function reportTablePages(key,rows,schema){
    const info=domainCopy[key], cols=activeColumns(schema,rows), colGroups=chunk(cols,5), rowGroups=chunk(rows,18), pages=[];
    const total=Math.max(1,colGroups.length)*Math.max(1,rowGroups.length); let n=0;
    (colGroups.length?colGroups:[[]]).forEach((cg,ci)=>rowGroups.forEach((rg,ri)=>{
      n++; pages.push(`<section class="report-page r-section-page" style="--accent:#${info.accent}">
        <div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">${esc(info.eyebrow)}</div><h2>${esc(info.label)}</h2><p>${esc(info.desc)}</p></div><div class="r-page-count"><b>${esc(rows.length)}</b><span>entidades</span></div></div>
        <div class="r-page-meta"><span>Bloque ${ci+1}/${Math.max(1,colGroups.length)}</span><span>Página ${n}/${total}</span><span>Resumen visual; detalle completo en la aplicación</span></div>
        <div class="r-table-wrap"><table class="r-table"><thead><tr><th class="r-entity">Entidad</th>${cg.map(c=>`<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rg.map(r=>`<tr><td class="r-entity"><b>${esc(r.name)}</b><small>${rowEvidenceCount(r)} fuentes</small></td>${cg.map(c=>{const f=fieldFor(r,c);return `<td>${f&&hasValue(f.value)?reportValueHtml(f):''}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>
        ${reportFooter(info.label)}
      </section>`);
    })); return pages.join('');
  }
  function reportCardPage(key,row,index,total,schema){
    const info=domainCopy[key], cols=activeColumns(schema,[row]);
    return `<section class="report-page r-section-page r-card-page" style="--accent:#${info.accent}">
      <div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">${esc(info.eyebrow)}</div><h2>${esc(row.name)}</h2><p>${esc(info.desc)}</p></div><div class="r-page-count"><b>${index+1}</b><span>de ${total}</span></div></div>
      <div class="r-intel-card"><div class="r-card-title"><h3>${esc(row.name)}</h3><span>${rowEvidenceCount(row)} fuentes</span></div><div class="r-card-fields">${cols.map(c=>{const f=fieldFor(row,c);return `<div class="r-card-field"><label>${esc(c.label)}</label><div>${reportValueHtml(f)}</div></div>`}).join('')}</div></div>
      ${reportFooter(info.label)}
    </section>`;
  }
  function reportSourcesPages(key,rows){
    const info=domainCopy[key], sources=uniqueEvidence(rows,60); if(!sources.length)return '';
    return chunk(sources,12).map((group,gi)=>`<section class="report-page r-section-page r-source-page" style="--accent:#${info.accent}">
      <div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">TRAZABILIDAD</div><h2>Fuentes · ${esc(info.label)}</h2><p>Principales fuentes utilizadas en los datos incluidos en este informe.</p></div><div class="r-page-count"><b>${sources.length}</b><span>fuentes</span></div></div>
      <div class="r-source-grid">${group.map((s,i)=>`<div class="r-source"><span>${gi*12+i+1}</span><div><b>${esc(s.source||'Fuente / procedencia')}</b><p>${esc(s.title||'Evidencia')}</p><small>${esc([s.date,s.type].filter(Boolean).join(' · '))}</small>${s.url?`<a href="${esc(s.url)}">${esc(shortText(s.url,120))}</a>`:''}</div></div>`).join('')}</div>
      ${reportFooter(`Fuentes · ${info.label}`)}
    </section>`).join('');
  }
  function reportTrendAnalyticsPage(){
    const rows=(state.data.trends||[]).filter(r=>r.analytics),actors=trendActorData(28);
    const maxT=Math.max(1,...actors.map(a=>a.trends.size)),maxE=Math.max(1,...actors.map(a=>a.evidence));
    const trendDots=rows.map((r,i)=>{const p=trendLoopPoint(r.analytics||{}),a=r.analytics||{},sz=4.2+((+a.buyer_urgency||50)/100)*2.2;return `<div class="r-number-dot" style="left:${(p.x/490*100).toFixed(1)}%;top:${(p.y/270*100).toFixed(1)}%;width:${sz}mm;height:${sz}mm">${i+1}</div>`}).join('');
    const trendLegend=rows.map((r,i)=>{const a=r.analytics||{};return `<div class="r-number-row"><b>${i+1}</b><span>${esc(r.name)}</span><small>${esc(stageLabel(a.maturity))} · M ${Math.round(+a.momentum||0)} · U ${Math.round(+a.buyer_urgency||0)}</small></div>`}).join('');
    const pulse=`<section class="report-page r-section-page r-analytics-page" style="--accent:#${exportTheme.blue}"><div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">WESTCON TREND LOOP</div><h2>Estado, velocidad y urgencia de las tendencias</h2><p>Síntesis Westcon propia y trazable. Los números mantienen el gráfico limpio; la leyenda conserva todos los nombres completos.</p></div></div><div class="r-loop-layout"><div class="r-loop-plot"><svg viewBox="0 0 490 270" aria-hidden="true"><path d="${curve}"/><text x="35" y="215">EMERGENTE</text><text x="125" y="45">ACELERACIÓN</text><text x="328" y="61">ESCALA</text><text x="350" y="235">CONSOLIDACIÓN</text></svg>${trendDots}</div><div class="r-number-legend">${trendLegend}</div></div><div class="r-analytics-foot">Posición = madurez · lectura auxiliar = momentum · tamaño = urgencia del comprador. No reproduce metodologías propietarias de Gartner o Forrester.</div>${reportFooter('Tendencias · Trend Loop')}</section>`;
    const actorDots=actors.map((a,i)=>{const x=7+86*(a.trends.size/maxT),y=91-82*(a.evidence/maxE);return `<div class="r-number-dot actor ${a.portfolio?'westcon':'external'}" style="left:${x}%;top:${y}%">${i+1}</div>`}).join('');
    const actorLegend=actors.map((a,i)=>`<div class="r-number-row compact"><b>${i+1}</b><span>${esc(a.name)}</span><small>${a.trends.size} tendencias · ${a.evidence} evid.</small></div>`).join('');
    const actor=`<section class="report-page r-section-page r-analytics-page" style="--accent:#${exportTheme.blue}"><div class="r-page-head"><div>${reportBrand()}<div class="r-eyebrow">WESTCON VENDOR ARENA</div><h2>Actores por amplitud temática y evidencia trazable</h2><p>Presencia documentada, no liderazgo ni cuota. Azul = portfolio Westcon; blanco/rosa = otros actores.</p></div></div><div class="r-loop-layout"><div class="r-actor-plot clean">${actorDots}<div class="r-axis-y">MÁS EVIDENCIA ↑</div><div class="r-axis-x">MENOR AMPLITUD ← &nbsp;&nbsp;&nbsp; → MAYOR AMPLITUD</div></div><div class="r-number-legend dense">${actorLegend}</div></div><div class="r-analytics-foot">Cada punto se calcula únicamente desde tendencias y evidencias publicadas en el dataset.</div>${reportFooter('Tendencias · Vendor Arena')}</section>`;
    return pulse+actor;
  }
  function reportHtml(title,modules){
    const sections=[reportCover(title,modules),reportExecutivePage()];
    const order=exportSections(modules);
    order.forEach(([key,rows,schema])=>{if(!rows?.length)return; if(key==='trends'||key==='architectures') rows.forEach((r,i)=>sections.push(reportCardPage(key,r,i,rows.length,schema))); else sections.push(reportTablePages(key,rows,schema)); if(key==='trends')sections.push(reportTrendAnalyticsPage()); sections.push(reportSourcesPages(key,rows));});
    return `<div class="report-export">${sections.join('')}</div>`;
  }
  function pdfRgb(hex){const h=String(hex||'000000').replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
  function pdfFill(pdf,hex){pdf.setFillColor(...pdfRgb(hex));}
  function pdfStroke(pdf,hex){pdf.setDrawColor(...pdfRgb(hex));}
  function pdfTextColor(pdf,hex){pdf.setTextColor(...pdfRgb(hex));}
  function pdfBrand(pdf,dark=false){
    const base=dark?exportTheme.white:exportTheme.navy,sub=dark?'C9D7DE':exportTheme.muted;
    [exportTheme.orange,exportTheme.pink,exportTheme.cyan].forEach((c,i)=>{pdfFill(pdf,c);pdf.rect(12+i*2.3,9,1.6,8,'F');});
    pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdfTextColor(pdf,base);pdf.text('WESTCON IBERIA',21,13);
    pdf.setFont('helvetica','normal');pdf.setFontSize(6);pdfTextColor(pdf,sub);pdf.text('BUSINESS INTELLIGENCE',21,17);
  }
  function pdfFooter(pdf,label,dark=false){const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight();pdfStroke(pdf,dark?'315267':exportTheme.line);pdf.setLineWidth(.25);pdf.line(12,h-11,w-12,h-11);pdf.setFontSize(6);pdf.setFont('helvetica','normal');pdfTextColor(pdf,dark?'AFC1CA':exportTheme.muted);pdf.text(label,12,h-6);pdf.text(`v${state.data.meta.version||'4.0.0'} · ${state.data.meta.scope||'Iberia'} · inteligencia trazable`,w-12,h-6,{align:'right'});}
  function pdfPageTitle(pdf,title,subtitle='',accent=exportTheme.cyan){pdfBrand(pdf,false);pdfFill(pdf,accent);pdf.rect(12,25,2,15,'F');pdf.setFont('helvetica','bold');pdf.setFontSize(22);pdfTextColor(pdf,exportTheme.navy);pdf.text(title,18,34);pdf.setFont('helvetica','normal');pdf.setFontSize(8);pdfTextColor(pdf,exportTheme.muted);const lines=pdf.splitTextToSize(subtitle,250);pdf.text(lines,18,41);}
  function pdfKpi(pdf,x,y,w,label,value,accent){pdfFill(pdf,exportTheme.white);pdfStroke(pdf,exportTheme.line);pdf.roundedRect(x,y,w,24,3,3,'FD');pdfFill(pdf,accent);pdf.rect(x,y,2,24,'F');pdf.setFont('helvetica','bold');pdf.setFontSize(17);pdfTextColor(pdf,exportTheme.navy);pdf.text(String(value),x+6,y+10);pdf.setFont('helvetica','normal');pdf.setFontSize(6.5);pdfTextColor(pdf,exportTheme.muted);pdf.text(label.toUpperCase(),x+6,y+17);}
  function pdfListCard(pdf,x,y,w,h,title,items,accent){pdfFill(pdf,exportTheme.white);pdfStroke(pdf,exportTheme.line);pdf.roundedRect(x,y,w,h,3,3,'FD');pdfFill(pdf,accent);pdf.rect(x,y,w,1.5,'F');pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdfTextColor(pdf,exportTheme.navy);pdf.text(title,x+5,y+8);let yy=y+15;pdf.setFont('helvetica','normal');pdf.setFontSize(6.4);for(const item of items.slice(0,5)){pdfFill(pdf,accent);pdf.circle(x+6,yy-1.4,1.3,'F');pdf.setFont('helvetica','bold');pdfTextColor(pdf,exportTheme.ink);const titleLines=pdf.splitTextToSize(String(item.title||''),w-16).slice(0,2);pdf.text(titleLines,x+10,yy);yy+=titleLines.length*3.2;pdf.setFont('helvetica','normal');pdfTextColor(pdf,exportTheme.muted);const metaLines=pdf.splitTextToSize(String(item.meta||''),w-16).slice(0,2);pdf.text(metaLines,x+10,yy);yy+=metaLines.length*3.1+3;if(yy>y+h-5)break;}}
  function pdfAddCover(pdf,title,modules){const w=pdf.internal.pageSize.getWidth(),h=pdf.internal.pageSize.getHeight();pdfFill(pdf,exportTheme.navy);pdf.rect(0,0,w,h,'F');pdfBrand(pdf,true);pdfFill(pdf,exportTheme.cyan);pdf.rect(w-17,0,4,h,'F');pdfFill(pdf,exportTheme.pink);pdf.rect(w-12,0,4,h,'F');pdfFill(pdf,exportTheme.orange);pdf.rect(w-7,0,4,h,'F');pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdfTextColor(pdf,exportTheme.cyan);pdf.text('INTELIGENCIA DE NEGOCIO · ESPAÑA + PORTUGAL',16,48);pdf.setFontSize(29);pdfTextColor(pdf,exportTheme.white);const tl=pdf.splitTextToSize(title,230).slice(0,3);pdf.text(tl,16,65);pdf.setFont('helvetica','normal');pdf.setFontSize(11);pdfTextColor(pdf,'D2E0E6');pdf.text('Lectura ejecutiva · oportunidades · cuentas · ecosistema · tendencias · arquitecturas',16,93);const stats=[['manufacturers','FAB',activeManufacturers().length],['distributors','MAY',state.data.distributors.length],['integrators','INT',state.data.integrators.length],['clients','CLI',(state.data.clients_public||[]).length+(state.data.clients_private||[]).length],['trends','TEN',state.data.trends.length],['architectures','ARQ',state.data.architectures.length]].filter(x=>modules.has(x[0]));stats.slice(0,6).forEach((s,i)=>{const x=16+i*30;pdfFill(pdf,'113A50');pdfStroke(pdf,'315267');pdf.roundedRect(x,120,25,18,2,2,'FD');pdf.setFont('helvetica','bold');pdf.setFontSize(13);pdfTextColor(pdf,exportTheme.white);pdf.text(String(s[2]),x+12.5,128,{align:'center'});pdf.setFontSize(5.5);pdfTextColor(pdf,'AFC1CA');pdf.text(s[1],x+12.5,134,{align:'center'});});pdf.setFont('helvetica','normal');pdf.setFontSize(7);pdfTextColor(pdf,'9EB8C5');pdf.text(`${state.data.meta.source_count||0} fuentes/familias públicas · generado ${state.data.meta.generated_at||''}`,16,h-23);pdfFooter(pdf,'Westcon Iberia · Business Intelligence',true);}
  function pdfAddExecutive(pdf){pdf.addPage('a4','landscape');pdfPageTitle(pdf,'Lectura ejecutiva','Qué destaca en la fotografía actual. Síntesis calculada sobre la inteligencia publicada; no es una clasificación comercial automática.',exportTheme.cyan);const x=executiveInsights(),amount=x.totalAmount?`${x.totalAmount.toLocaleString('es-ES',{maximumFractionDigits:1})} M€`: 'Por investigar';pdfKpi(pdf,12,54,62,'Oportunidades públicas',x.counts.publicClients,exportTheme.cyan);pdfKpi(pdf,79,54,62,'Monto observable',amount,exportTheme.orange);pdfKpi(pdf,146,54,62,'Grandes cuentas',x.counts.privateClients,exportTheme.pink);pdfKpi(pdf,213,54,72,'Tendencias urgencia ≥70',x.hotTrends,exportTheme.blue);pdfListCard(pdf,12,84,132,47,'Oportunidades públicas con mayor señal económica',x.publicRank.map(r=>({title:r.name,meta:`${valueText(r.fields?.estimated_amount?.value||'importe por investigar')} · ${valueText(r.fields?.milestone_date?.value||'fecha por investigar')} · ${compactValue(r.fields?.opportunity_area?.value||'',2,70)}`})),exportTheme.cyan);pdfListCard(pdf,151,84,134,47,'Grandes cuentas con mayor densidad de señales',x.privateRank.map(r=>({title:r.name,meta:`${compactValue(r.fields?.technology_signals?.value||'',2,70)} · Encaje: ${compactValue(r.fields?.westcon_fit?.value||'',2,65)}`})),exportTheme.orange);pdfListCard(pdf,12,137,132,47,'Momentum tecnológico',x.trendRank.map(r=>({title:r.name,meta:`${stageLabel(r.analytics?.maturity)} · momentum ${Math.round(+r.analytics?.momentum||0)} · urgencia ${Math.round(+r.analytics?.buyer_urgency||0)}`})),exportTheme.blue);pdfListCard(pdf,151,137,134,47,'Fabricantes con ecosistema más amplio',x.vendorRank.map(v=>({title:v.row.name,meta:`${v.breadth} relaciones/señales · ${fieldArray(v.row,'integrators').length} partners · ${fieldArray(v.row,'competitors').length} peers`})),exportTheme.green);pdfFooter(pdf,'Lectura ejecutiva');}
  function pdfAddDomain(pdf,key,rows){if(!rows?.length)return;const info=domainCopy[key],rank=domainTopRows(key,rows);pdf.addPage('a4','landscape');pdfPageTitle(pdf,info.label,info.desc,info.accent);const avg=Math.round(rows.reduce((s,r)=>s+rowEvidenceCount(r),0)/Math.max(1,rows.length));pdfKpi(pdf,12,54,62,'Entidades',rows.length,info.accent);pdfKpi(pdf,79,54,62,'Evidencias medias',avg,exportTheme.blue);pdfKpi(pdf,146,54,62,'Fuentes/familias',state.data.meta.source_count||0,exportTheme.green);const cleanup=key==='distributors'?(state.data.meta?.distribution_cleanup?.removed_manufacturer_rows||0):0;pdfKpi(pdf,213,54,72,key==='distributors'?'Fabricantes excluidos':'Cobertura',key==='distributors'?cleanup:'ES + PT',exportTheme.orange);const items=rank.slice(0,10).map(r=>({title:r.name,meta:domainMetaLine(key,r)}));pdfListCard(pdf,12,84,132,94,'Principales entidades / elementos',items.slice(0,5),info.accent);pdfListCard(pdf,151,84,134,94,'Continuación',items.slice(5,10),info.accent);pdfFooter(pdf,`${info.label} · lectura ejecutiva`);}
  function pdfAddMethodology(pdf,rows){pdf.addPage('a4','landscape');pdfPageTitle(pdf,'Fuentes, confianza y gobernanza','Cómo leer el informe y entender la solidez de la evidencia trazable.',exportTheme.green);const classes=new Map();for(const s of state.data.source_catalog||[])classes.set(s.class||'otras',(classes.get(s.class||'otras')||0)+1);const top=[...classes.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);pdfListCard(pdf,12,58,132,115,'Principales clases de fuente',top.map(([k,v])=>({title:k,meta:`${v} fuentes / familias`})),exportTheme.green);pdfListCard(pdf,151,58,134,115,'Reglas de lectura',[{title:'Evidencia trazable',meta:'Cada campo conserva fuente/procedencia, fecha, tipo, vigencia y nivel de confianza.'},{title:'Confianza',meta:'Alta 80–99% · Media 60–79% · Baja 35–59% · por debajo de 35% no se publica.'},{title:'Separación de roles',meta:'Fabricantes y mayoristas se clasifican de forma excluyente; la venta directa se marca en Fabricantes.'},{title:'Trazabilidad',meta:`${uniqueEvidence(rows,9999).length} evidencias únicas en las áreas seleccionadas.`}],exportTheme.blue);pdfFooter(pdf,'Metodología y gobernanza');}
  async function exportPdf(){
    const modules=selectedModules();if(!modules.size){toast('Selecciona al menos un área');return;}if(!window.jspdf?.jsPDF){toast('El motor PDF no está disponible');return;}
    const title=$('#reportTitle')?.value.trim()||'Westcon Iberia · Business Intelligence';closeModal('exportModal');toast('Generando PDF ejecutivo…');
    try{const pdf=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});pdf.setProperties({title,subject:'Westcon Iberia Business Intelligence',author:'Westcon Iberia'});pdfAddCover(pdf,title,modules);pdfAddExecutive(pdf);const selected=[];for(const [key,rows] of exportSections(modules)){if(!rows?.length)continue;selected.push(...rows);pdfAddDomain(pdf,key,rows);}pdfAddMethodology(pdf,selected);pdf.save(`Westcon_Iberia_Business_Intelligence_v${state.data.meta.version||'4.0.0'}.pdf`);toast('PDF ejecutivo generado');}catch(err){console.error(err);toast('No se pudo generar el PDF');}
  }
  function pptCompact(v,max=115){return compactValue(v,4,max);}
  function pptEvidenceNames(row,max=2){const names=[];for(const ev of uniqueEvidence([row],12)){const n=ev.source||ev.title;if(n&&!names.includes(n))names.push(n);if(names.length>=max)break;}return names;}
  function pptAddBrand(slide,pptx,dark=false){
    const base=dark?exportTheme.white:exportTheme.navy, sub=dark?'C9D7DE':exportTheme.muted;
    [exportTheme.orange,exportTheme.pink,exportTheme.cyan].forEach((c,i)=>slide.addShape(pptx.ShapeType.rect,{x:.52+i*.11,y:.33,w:.075,h:.32,fill:{color:c},line:{color:c}}));
    slide.addText('WESTCON IBERIA',{x:.92,y:.32,w:2.5,h:.2,fontFace:'Aptos',fontSize:9.5,bold:true,color:base,margin:0,charSpacing:1.1});
    slide.addText('BUSINESS INTELLIGENCE',{x:.92,y:.53,w:2.7,h:.16,fontFace:'Aptos',fontSize:5.8,bold:true,color:sub,margin:0,charSpacing:1.2});
  }
  function pptAddFooter(slide,pptx,label,dark=false){
    const line=dark?'315267':'D9E3E8', color=dark?'AFC1CA':'647986';
    slide.addShape(pptx.ShapeType.line,{x:.55,y:7.05,w:12.2,h:0,line:{color:line,pt:.7}});
    slide.addText(label,{x:.55,y:7.1,w:4.8,h:.14,fontFace:'Aptos',fontSize:6.6,color,margin:0});
    slide.addText(`v${state.data.meta.version||'4.0.0'} · ${state.data.meta.scope||'Iberia'} · trazabilidad en la aplicación`,{x:7.0,y:7.1,w:5.75,h:.14,fontFace:'Aptos',fontSize:6.6,color,align:'right',margin:0});
  }
  function pptAddSlideTitle(slide,pptx,title,sub='',accent=exportTheme.cyan){
    pptAddBrand(slide,pptx,false); slide.addShape(pptx.ShapeType.rect,{x:.55,y:.92,w:.08,h:.63,fill:{color:accent},line:{color:accent}});
    slide.addText(title,{x:.78,y:.92,w:11.6,h:.37,fontFace:'Aptos Display',fontSize:23,bold:true,color:exportTheme.navy,margin:0});
    if(sub)slide.addText(sub,{x:.79,y:1.34,w:11.45,h:.24,fontFace:'Aptos',fontSize:8.5,color:exportTheme.muted,margin:0});
  }
  function pptAddDomainDivider(pptx,key,count){
    const info=domainCopy[key], slide=pptx.addSlide(); slide.background={color:exportTheme.bg}; pptAddBrand(slide,pptx,false);
    slide.addShape(pptx.ShapeType.rect,{x:.55,y:1.52,w:.11,h:3.75,fill:{color:info.accent},line:{color:info.accent}});
    slide.addText(info.eyebrow,{x:.9,y:1.6,w:5.8,h:.22,fontFace:'Aptos',fontSize:8.5,bold:true,color:info.accent,margin:0,charSpacing:1.2});
    slide.addText(info.label,{x:.9,y:2.02,w:7.7,h:.72,fontFace:'Aptos Display',fontSize:34,bold:true,color:exportTheme.navy,margin:0});
    slide.addText(info.desc,{x:.92,y:2.95,w:7.35,h:1.0,fontFace:'Aptos',fontSize:14,color:exportTheme.ink,margin:0,breakLine:true});
    slide.addShape(pptx.ShapeType.roundRect,{x:9.2,y:2.02,w:2.7,h:1.65,rectRadius:.05,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:1}});
    slide.addText(String(count),{x:9.5,y:2.28,w:2.1,h:.55,fontFace:'Aptos Display',fontSize:31,bold:true,color:exportTheme.navy,align:'center',margin:0});
    slide.addText('ENTIDADES / ELEMENTOS',{x:9.45,y:3.0,w:2.2,h:.2,fontFace:'Aptos',fontSize:7.2,bold:true,color:exportTheme.muted,align:'center',margin:0,charSpacing:.8});
    pptAddFooter(slide,pptx,info.label,false);
  }
  function pptBandPalette(band){return band==='high'?{fill:'E5F5EA',line:'79B98A',text:'176332'}:band==='medium'?{fill:'FFF5D6',line:'D6B14A',text:'765500'}:{fill:'FCE8E7',line:'D88B86',text:'8B2E28'};}
  function pptListItems(field,max=3){
    const vals=Array.isArray(field?.value)?field.value:[]; const items=field?.items||[];
    return vals.slice(0,max).map((v,i)=>{const it=items[i]||items.find(x=>String(x.value)===String(v))||{};return{value:String(v),band:it.confidence_band||field?.confidence_band||'medium',confidence:confidencePct(it.confidence??field?.confidence??.66)}});
  }
  function pptAddConfidenceChips(slide,pptx,field,x,y,w,max=3){
    const items=pptListItems(field,max); if(!items.length)return false; let xx=x,yy=y;
    items.forEach(it=>{const pal=pptBandPalette(it.band),label=shortText(it.value,44),cw=Math.min(w,Math.max(.75,Math.min(2.25,.31+label.length*.047))); if(xx+cw>x+w){xx=x;yy+=.27;} slide.addShape(pptx.ShapeType.roundRect,{x:xx,y:yy,w:cw,h:.22,rectRadius:.04,fill:{color:pal.fill},line:{color:pal.line,pt:.55}});slide.addText(`${label} · ${it.confidence}%`,{x:xx+.05,y:yy+.055,w:cw-.1,h:.095,fontFace:'Aptos',fontSize:4.9,bold:true,color:pal.text,margin:0,fit:'shrink'});xx+=cw+.07;});
    const extra=(Array.isArray(field?.value)?field.value.length:0)-items.length;if(extra>0){if(xx+.55>x+w){xx=x;yy+=.27;}slide.addText(`+${extra}`,{x:xx,y:yy+.05,w:.5,h:.11,fontFace:'Aptos',fontSize:5.2,bold:true,color:exportTheme.muted,margin:0});}
    return true;
  }
  function pptAddEntityCard(slide,pptx,row,schema,x,y,w,h,accent){
    slide.addShape(pptx.ShapeType.roundRect,{x,y,w,h,rectRadius:.04,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.8}});
    slide.addShape(pptx.ShapeType.rect,{x,y,w,h:.07,fill:{color:accent},line:{color:accent}});
    slide.addText(row.name,{x:x+.16,y:y+.18,w:w-1.15,h:.25,fontFace:'Aptos Display',fontSize:12.5,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});
    slide.addShape(pptx.ShapeType.roundRect,{x:x+w-.88,y:y+.17,w:.7,h:.27,rectRadius:.05,fill:{color:'EDF3F5'},line:{color:'EDF3F5'}});
    slide.addText(`${rowEvidenceCount(row)} src`,{x:x+w-.84,y:y+.225,w:.62,h:.13,fontFace:'Aptos',fontSize:5.7,bold:true,color:'42606F',align:'center',margin:0});
    const cols=activeColumns(schema,[row]).filter(c=>c.id!=='scope').slice(0,3); let yy=y+.58;
    cols.forEach(c=>{const f=fieldFor(row,c);slide.addText(c.label.toUpperCase(),{x:x+.16,y:yy,w:1.35,h:.13,fontFace:'Aptos',fontSize:5.5,bold:true,color:exportTheme.muted,margin:0,charSpacing:.4});if(!(Array.isArray(f?.value)&&pptAddConfidenceChips(slide,pptx,f,x+1.52,yy-.015,w-1.7,2)))slide.addText(pptCompact(f?.value,92),{x:x+1.52,y:yy-.01,w:w-1.7,h:.28,fontFace:'Aptos',fontSize:7.2,color:exportTheme.ink,margin:0,fit:'shrink',valign:'top'});yy+=.31;});
    const src=pptEvidenceNames(row,2); if(src.length)slide.addText(`Fuentes: ${src.join(' · ')}`,{x:x+.16,y:y+h-.25,w:w-.32,h:.13,fontFace:'Aptos',fontSize:5.6,color:'758994',italic:true,margin:0,fit:'shrink'});
  }
  function pptAddEntitySlides(pptx,key,rows,schema){
    const info=domainCopy[key], groups=chunk(rows,6); groups.forEach((group,gi)=>{const slide=pptx.addSlide(); slide.background={color:exportTheme.bg}; pptAddSlideTitle(slide,pptx,info.label,`${rows.length} entidades · página ${gi+1}/${groups.length} · resumen visual, detalle completo en la aplicación`,info.accent); const pos=[[.55,1.78],[6.92,1.78],[.55,3.48],[6.92,3.48],[.55,5.18],[6.92,5.18]]; group.forEach((r,i)=>pptAddEntityCard(slide,pptx,r,schema,pos[i][0],pos[i][1],5.86,1.48,info.accent)); pptAddFooter(slide,pptx,info.label,false);});
  }
  function pptAddDetailCard(slide,pptx,row,schema,x,y,w,h,accent){
    slide.addShape(pptx.ShapeType.roundRect,{x,y,w,h,rectRadius:.04,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.8}});
    slide.addShape(pptx.ShapeType.rect,{x,y,w:.09,h,fill:{color:accent},line:{color:accent}});
    slide.addText(row.name,{x:x+.25,y:y+.2,w:w-1.45,h:.32,fontFace:'Aptos Display',fontSize:15,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});
    slide.addText(`${rowEvidenceCount(row)} fuentes`,{x:x+w-1.15,y:y+.23,w:.92,h:.17,fontFace:'Aptos',fontSize:6.4,bold:true,color:exportTheme.muted,align:'right',margin:0});
    const cols=activeColumns(schema,[row]).slice(0,8), left=cols.slice(0,4), right=cols.slice(4,8);
    const draw=(list,xx,ww)=>{let yy=y+.72;list.forEach(c=>{const f=fieldFor(row,c);slide.addText(c.label.toUpperCase(),{x:xx,y:yy,w:ww,h:.13,fontFace:'Aptos',fontSize:5.8,bold:true,color:exportTheme.muted,margin:0,charSpacing:.45});if(!(Array.isArray(f?.value)&&pptAddConfidenceChips(slide,pptx,f,xx,yy+.19,ww,5)))slide.addText(pptCompact(f?.value,255),{x:xx,y:yy+.17,w:ww,h:.72,fontFace:'Aptos',fontSize:7.7,color:exportTheme.ink,margin:0,fit:'shrink',valign:'top'});yy+=1.02;});};
    draw(left,x+.25,(w-.7)/2);draw(right,x+w/2+.1,(w-.7)/2);
    const src=pptEvidenceNames(row,3); if(src.length)slide.addText(`Fuentes: ${src.join(' · ')}`,{x:x+.25,y:y+h-.28,w:w-.5,h:.13,fontFace:'Aptos',fontSize:5.8,color:'758994',italic:true,margin:0,fit:'shrink'});
  }
  function pptAddDetailSlides(pptx,key,rows,schema){
    const info=domainCopy[key]; rows.forEach((row,gi)=>{const slide=pptx.addSlide(); slide.background={color:exportTheme.bg}; pptAddSlideTitle(slide,pptx,info.label,`${gi+1}/${rows.length} · ficha completa con el lenguaje visual de la web`,info.accent); pptAddDetailCard(slide,pptx,row,schema,.55,1.78,12.22,4.98,info.accent); pptAddFooter(slide,pptx,info.label,false);});
  }
  function pptAddSources(pptx,selectedRows){
    const all=uniqueEvidence(selectedRows,72); if(!all.length)return; const groups=chunk(all,9); groups.forEach((group,gi)=>{const slide=pptx.addSlide(); slide.background={color:exportTheme.bg}; pptAddSlideTitle(slide,pptx,'Fuentes principales',`${all.length} evidencias únicas seleccionadas · página ${gi+1}/${groups.length}`,exportTheme.cyan); let y=1.78; group.forEach((ev,i)=>{slide.addShape(pptx.ShapeType.roundRect,{x:.55,y,w:12.22,h:.52,rectRadius:.03,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.6}});slide.addShape(pptx.ShapeType.roundRect,{x:.72,y:y+.13,w:.33,h:.25,rectRadius:.04,fill:{color:'E7F4F5'},line:{color:'E7F4F5'}});slide.addText(String(gi*9+i+1),{x:.75,y:y+.19,w:.27,h:.1,fontFace:'Aptos',fontSize:5.8,bold:true,color:'0A7280',align:'center',margin:0});slide.addText(ev.source||'Fuente / procedencia',{x:1.18,y:y+.1,w:2.2,h:.15,fontFace:'Aptos',fontSize:7.4,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});slide.addText(shortText(ev.title||'Evidencia',115),{x:3.42,y:y+.08,w:7.75,h:.18,fontFace:'Aptos',fontSize:6.9,color:exportTheme.ink,margin:0,fit:'shrink'});slide.addText([ev.date,ev.type].filter(Boolean).join(' · '),{x:3.42,y:y+.3,w:6.7,h:.12,fontFace:'Aptos',fontSize:5.5,color:exportTheme.muted,margin:0});if(ev.url)slide.addText('Abrir ↗',{x:11.32,y:y+.18,w:1.05,h:.13,fontFace:'Aptos',fontSize:6.2,bold:true,color:'177E9F',align:'right',margin:0,hyperlink:{url:ev.url}});y+=.58;}); pptAddFooter(slide,pptx,'Fuentes principales',false);});
  }
  function pptAddTrendAnalytics(pptx){
    const rows=state.data.trends||[];
    let slide=pptx.addSlide(); slide.background={color:exportTheme.bg};
    pptAddSlideTitle(slide,pptx,'Westcon Trend Loop','Síntesis propia · madurez, momentum y urgencia · nombres completos en leyenda',exportTheme.blue);
    const px=0.55,py=1.72,pw=8.0,ph=4.95,lx=8.82,lw=3.95;
    slide.addShape(pptx.ShapeType.roundRect,{x:px,y:py,w:pw,h:ph,rectRadius:.04,fill:{color:'FFFFFF'},line:{color:exportTheme.line,pt:.8}});
    const loopPts=[[.07,.68],[.04,.36],[.16,.10],[.39,.08],[.67,.15],[.94,.37],[.91,.68],[.75,.88],[.54,.78],[.37,.60],[.20,.61],[.11,.76],[.22,.86]];
    for(let i=0;i<loopPts.length-1;i++){const a=loopPts[i],b=loopPts[i+1];slide.addShape(pptx.ShapeType.line,{x:px+pw*a[0],y:py+ph*a[1],w:pw*(b[0]-a[0]),h:ph*(b[1]-a[1]),line:{color:'45A9C5',pt:5,transparency:12,beginArrowType:'none',endArrowType:'none'}});}
    [['EMERGENTE',.06,.78],['ACELERACIÓN',.25,.07],['ESCALA',.70,.10],['CONSOLIDACIÓN',.70,.91]].forEach(([t,x,y])=>slide.addText(t,{x:px+pw*x,y:py+ph*y,w:1.35,h:.14,fontFace:'Aptos',fontSize:5.4,bold:true,color:exportTheme.muted,margin:0}));
    rows.forEach((r,i)=>{const p=trendLoopPoint(r.analytics||{}),a=r.analytics||{},x=px+pw*(p.x/490),y=py+ph*(p.y/270),sz=.18+.12*((+a.buyer_urgency||50)/100);slide.addShape(pptx.ShapeType.ellipse,{x:x-sz/2,y:y-sz/2,w:sz,h:sz,fill:{color:exportTheme.navy},line:{color:'FFFFFF',pt:1}});slide.addText(String(i+1),{x:x-sz/2,y:y-.035,w:sz,h:.08,fontFace:'Aptos',fontSize:4.8,bold:true,color:'FFFFFF',align:'center',margin:0,fit:'shrink'});});
    let y=1.78; rows.forEach((r,i)=>{const a=r.analytics||{};slide.addShape(pptx.ShapeType.ellipse,{x:lx,y:y+.02,w:.18,h:.18,fill:{color:'E7F4F5'},line:{color:'9BCDD5',pt:.6}});slide.addText(String(i+1),{x:lx,y:y+.07,w:.18,h:.06,fontSize:4.5,bold:true,color:exportTheme.navy,align:'center',margin:0});slide.addText(r.name,{x:lx+.25,y,w:lw-.25,h:.13,fontFace:'Aptos',fontSize:6.2,bold:true,color:exportTheme.ink,margin:0,fit:'shrink'});slide.addText(`${stageLabel(a.maturity)} · M ${Math.round(+a.momentum||0)} · U ${Math.round(+a.buyer_urgency||0)}`,{x:lx+.25,y:y+.14,w:lw-.25,h:.1,fontFace:'Aptos',fontSize:4.8,color:exportTheme.muted,margin:0});y+=.31;});
    pptAddFooter(slide,pptx,'Tendencias · Trend Loop',false);

    const actors=trendActorData(28),maxT=Math.max(1,...actors.map(a=>a.trends.size)),maxE=Math.max(1,...actors.map(a=>a.evidence));
    slide=pptx.addSlide();slide.background={color:exportTheme.bg};pptAddSlideTitle(slide,pptx,'Westcon Vendor Arena','Amplitud temática × evidencia pública · presencia documentada, no liderazgo ni cuota',exportTheme.blue);
    const ax=.65,ay=1.75,aw=7.85,ah=4.95;slide.addShape(pptx.ShapeType.rect,{x:ax,y:ay,w:aw,h:ah,fill:{color:'FFFFFF'},line:{color:exportTheme.line,pt:.8}});[25,50,75].forEach(v=>{slide.addShape(pptx.ShapeType.line,{x:ax+aw*v/100,y:ay,w:0,h:ah,line:{color:'E2EAED',pt:.5,dash:'dash'}});slide.addShape(pptx.ShapeType.line,{x:ax,y:ay+ah*v/100,w:aw,h:0,line:{color:'E8EEF1',pt:.5,dash:'dash'}});});
    actors.forEach((a,i)=>{const x=ax+aw*(.07+.86*(a.trends.size/maxT)),y=ay+ah*(.91-.82*(a.evidence/maxE)),c=a.portfolio?exportTheme.navy:exportTheme.white,l=a.portfolio?exportTheme.navy:exportTheme.pink;slide.addShape(pptx.ShapeType.ellipse,{x:x-.095,y:y-.095,w:.19,h:.19,fill:{color:c},line:{color:l,pt:1}});slide.addText(String(i+1),{x:x-.095,y:y-.03,w:.19,h:.06,fontFace:'Aptos',fontSize:4.1,bold:true,color:a.portfolio?'FFFFFF':'9C175D',align:'center',margin:0});});
    slide.addText('Más evidencia trazable ↑',{x:.15,y:2.15,w:.65,h:.2,fontSize:5.5,bold:true,color:exportTheme.muted,rotate:270,margin:0});slide.addText('Menor amplitud ←          → Mayor amplitud',{x:2.5,y:6.72,w:4.2,h:.14,fontSize:5.5,bold:true,color:exportTheme.muted,align:'center',margin:0});
    y=1.78; actors.forEach((a,i)=>{slide.addShape(pptx.ShapeType.ellipse,{x:8.78,y:y+.01,w:.15,h:.15,fill:{color:a.portfolio?exportTheme.navy:exportTheme.white},line:{color:a.portfolio?exportTheme.navy:exportTheme.pink,pt:.8}});slide.addText(String(i+1),{x:8.78,y:y+.055,w:.15,h:.045,fontSize:3.6,bold:true,color:a.portfolio?'FFFFFF':'9C175D',align:'center',margin:0});slide.addText(a.name,{x:8.99,y:y,w:2.5,h:.11,fontFace:'Aptos',fontSize:5.2,bold:true,color:exportTheme.ink,margin:0,fit:'shrink'});slide.addText(`${a.trends.size}T · ${a.evidence}E`,{x:11.55,y:y,w:.78,h:.11,fontFace:'Aptos',fontSize:4.5,color:exportTheme.muted,align:'right',margin:0});y+=.17;});
    slide.addShape(pptx.ShapeType.ellipse,{x:11.0,y:1.31,w:.12,h:.12,fill:{color:exportTheme.navy},line:{color:exportTheme.navy}});slide.addText('Westcon',{x:11.16,y:1.30,w:.63,h:.12,fontSize:5.2,bold:true,color:exportTheme.muted,margin:0});slide.addShape(pptx.ShapeType.ellipse,{x:11.85,y:1.31,w:.12,h:.12,fill:{color:exportTheme.white},line:{color:exportTheme.pink,pt:.9}});slide.addText('Otros',{x:12.01,y:1.30,w:.5,h:.12,fontSize:5.2,bold:true,color:exportTheme.muted,margin:0});pptAddFooter(slide,pptx,'Tendencias · Vendor Arena',false);
  }
  function pptAddKpi(slide,pptx,x,y,w,label,value,accent){
    slide.addShape(pptx.ShapeType.roundRect,{x,y,w,h:.86,rectRadius:.05,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.8}});
    slide.addShape(pptx.ShapeType.rect,{x,y,w:.07,h:.86,fill:{color:accent},line:{color:accent}});
    slide.addText(String(value),{x:x+.18,y:y+.17,w:w-.32,h:.28,fontFace:'Aptos Display',fontSize:20,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});
    slide.addText(label.toUpperCase(),{x:x+.18,y:y+.55,w:w-.32,h:.12,fontFace:'Aptos',fontSize:5.8,bold:true,color:exportTheme.muted,margin:0,charSpacing:.5,fit:'shrink'});
  }
  function pptAddExecutiveList(slide,pptx,title,items,x,y,w,h,accent){
    slide.addShape(pptx.ShapeType.roundRect,{x,y,w,h,rectRadius:.04,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.8}});
    slide.addShape(pptx.ShapeType.rect,{x,y,w,h:.065,fill:{color:accent},line:{color:accent}});
    slide.addText(title,{x:x+.18,y:y+.18,w:w-.36,h:.25,fontFace:'Aptos Display',fontSize:12.5,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});
    let yy=y+.58;items.slice(0,5).forEach((it,i)=>{slide.addShape(pptx.ShapeType.ellipse,{x:x+.18,y:yy+.02,w:.22,h:.22,fill:{color:'E8F3F6'},line:{color:'B8D4DF',pt:.5}});slide.addText(String(i+1),{x:x+.18,y:yy+.075,w:.22,h:.07,fontFace:'Aptos',fontSize:4.7,bold:true,color:exportTheme.navy,align:'center',margin:0});slide.addText(it.title,{x:x+.5,y:yy,w:w-.68,h:.16,fontFace:'Aptos',fontSize:7.2,bold:true,color:exportTheme.ink,margin:0,fit:'shrink'});slide.addText(it.meta||'',{x:x+.5,y:yy+.18,w:w-.68,h:.20,fontFace:'Aptos',fontSize:5.8,color:exportTheme.muted,margin:0,fit:'shrink'});yy+=.49;});
  }
  function pptAddExecutiveSummary(pptx,modules){
    const x=executiveInsights(), amount=x.totalAmount?`${x.totalAmount.toLocaleString('es-ES',{maximumFractionDigits:1})} M€`: 'Por investigar';
    let slide=pptx.addSlide();slide.background={color:exportTheme.bg};pptAddSlideTitle(slide,pptx,'Lectura ejecutiva','Síntesis de la fotografía actual · foco en oportunidades, cuentas, tendencias y ecosistema',exportTheme.cyan);
    const kpis=[['Oportunidades públicas',x.counts.publicClients,exportTheme.cyan],['Monto observable',amount,exportTheme.orange],['Grandes cuentas privadas',x.counts.privateClients,exportTheme.pink],['Tendencias urgencia ≥70',x.hotTrends,exportTheme.green]];
    kpis.forEach((k,i)=>pptAddKpi(slide,pptx,.58+i*3.03,1.72,2.75,k[0],k[1],k[2]));
    const pub=x.publicRank.slice(0,5).map(r=>({title:r.name,meta:`${valueText(r.fields?.estimated_amount?.value||'importe por investigar')} · ${valueText(r.fields?.milestone_date?.value||'fecha por investigar')} · ${compactValue(r.fields?.opportunity_area?.value||'',2,55)}`}));
    const tr=x.trendRank.slice(0,5).map(r=>({title:r.name,meta:`${stageLabel(r.analytics?.maturity)} · momentum ${Math.round(+r.analytics?.momentum||0)} · urgencia ${Math.round(+r.analytics?.buyer_urgency||0)}`}));
    pptAddExecutiveList(slide,pptx,'Oportunidades públicas con mayor señal',pub,.58,2.92,6.0,3.75,exportTheme.blue);
    pptAddExecutiveList(slide,pptx,'Momentum tecnológico',tr,6.78,2.92,6.0,3.75,exportTheme.orange);
    pptAddFooter(slide,pptx,'Lectura ejecutiva',false);

    slide=pptx.addSlide();slide.background={color:exportTheme.bg};pptAddSlideTitle(slide,pptx,'Cuentas y ecosistema','Dónde se concentra la densidad de señales públicas del dataset',exportTheme.pink);
    const priv=x.privateRank.slice(0,5).map(r=>({title:r.name,meta:`${compactValue(r.fields?.technology_signals?.value||'',2,58)} · encaje ${compactValue(r.fields?.westcon_fit?.value||'',2,58)}`}));
    const vendors=x.vendorRank.slice(0,5).map(v=>({title:v.row.name,meta:`${fieldArray(v.row,'integrators').length} partners · ${fieldArray(v.row,'competitors').length} peers · ${fieldArray(v.row,'distributors').length} mayoristas`}));
    pptAddExecutiveList(slide,pptx,'Grandes cuentas con más señales',priv,.58,1.82,6.0,4.85,exportTheme.pink);
    pptAddExecutiveList(slide,pptx,'Fabricantes con ecosistema más amplio',vendors,6.78,1.82,6.0,4.85,exportTheme.cyan);
    pptAddFooter(slide,pptx,'Cuentas y ecosistema',false);
  }
  function domainTopRows(key,rows){
    const score=r=>{if(key==='clients_public')return numericAmountMillions(r.fields?.estimated_amount?.value)*10+rowSignalScore(r);if(key==='clients_private')return rowSignalScore(r);if(key==='manufacturers')return fieldArray(r,'integrators').length*3+fieldArray(r,'competitors').length*2+rowEvidenceCount(r);if(key==='integrators')return fieldArray(r,'vendor_relations').length*4+rowEvidenceCount(r);if(key==='distributors')return fieldArray(r,'vendor_relations').length*3+fieldArray(r,'westcon_overlap').length*3+rowEvidenceCount(r);return rowSignalScore(r);};return [...rows].sort((a,b)=>score(b)-score(a));
  }
  function domainMetaLine(key,row){
    if(key==='clients_public')return `${valueText(row.fields?.estimated_amount?.value||'importe por investigar')} · ${valueText(row.fields?.milestone_date?.value||'fecha por investigar')} · ${compactValue(row.fields?.opportunity_area?.value||'',2,55)}`;
    if(key==='clients_private')return `${compactValue(row.fields?.technology_signals?.value||'',2,60)} · ${compactValue(row.fields?.westcon_fit?.value||'',2,60)}`;
    if(key==='manufacturers')return `${fieldArray(row,'integrators').length} partners · ${fieldArray(row,'competitors').length} peers · ${fieldArray(row,'distributors').length} mayoristas alternativos`;
    if(key==='integrators')return `${fieldArray(row,'vendor_relations').length} fabricantes Westcon · ${compactValue(row.fields?.services?.value||'',2,60)}`;
    if(key==='distributors')return `${fieldArray(row,'westcon_overlap').length} fabricantes solapados · ${fieldArray(row,'vendor_relations').length} linecard detectado`;
    return `${rowEvidenceCount(row)} evidencias`;
  }
  function pptAddDomainExecutive(pptx,key,rows){
    if(!rows?.length||key==='trends'||key==='architectures')return;const info=domainCopy[key],rank=domainTopRows(key,rows),avg=Math.round(rows.reduce((s,r)=>s+rowEvidenceCount(r),0)/Math.max(1,rows.length)),direct=key==='manufacturers'?rows.filter(r=>r.direct_sales).length:0;
    const slide=pptx.addSlide();slide.background={color:exportTheme.bg};pptAddSlideTitle(slide,pptx,info.label,info.desc,info.accent);
    pptAddKpi(slide,pptx,.58,1.72,2.65,'Entidades',rows.length,info.accent);pptAddKpi(slide,pptx,3.45,1.72,2.65,'Evidencias medias',avg,exportTheme.blue);pptAddKpi(slide,pptx,6.32,1.72,2.65,key==='manufacturers'?'Venta directa':'Cobertura',key==='manufacturers'?direct:'ES + PT',exportTheme.orange);pptAddKpi(slide,pptx,9.19,1.72,3.58,'Fuentes/familias',state.data.meta.source_count||0,exportTheme.green);
    let y=2.95;rank.slice(0,8).forEach((r,i)=>{const left=i<4,x=left?.58:6.78,yy=2.95+(i%4)*.9,w=6.0;slide.addShape(pptx.ShapeType.roundRect,{x,y:yy,w,h:.72,rectRadius:.04,fill:{color:exportTheme.white},line:{color:exportTheme.line,pt:.65}});slide.addText(`${i+1}`,{x:x+.16,y:yy+.22,w:.28,h:.13,fontFace:'Aptos',fontSize:7,bold:true,color:info.accent,align:'center',margin:0});slide.addText(r.name,{x:x+.52,y:yy+.13,w:w-.72,h:.16,fontFace:'Aptos',fontSize:8.2,bold:true,color:exportTheme.navy,margin:0,fit:'shrink'});slide.addText(domainMetaLine(key,r),{x:x+.52,y:yy+.34,w:w-.72,h:.18,fontFace:'Aptos',fontSize:6,color:exportTheme.muted,margin:0,fit:'shrink'});});
    slide.addText('Orden: densidad de señales y/o magnitud observable según el área. Es una lectura del dataset, no una clasificación comercial automática.',{x:.65,y:6.62,w:11.9,h:.18,fontFace:'Aptos',fontSize:6.1,italic:true,color:exportTheme.muted,align:'center',margin:0});pptAddFooter(slide,pptx,`${info.label} · lectura ejecutiva`,false);
  }
  function pptAddMethodology(pptx,rows){
    const slide=pptx.addSlide();slide.background={color:exportTheme.bg};pptAddSlideTitle(slide,pptx,'Fuentes, confianza y gobernanza','Cómo leer el informe y entender la solidez de la evidencia pública',exportTheme.green);
    const classes=new Map();for(const s of state.data.source_catalog||[])classes.set(s.class||'otras',(classes.get(s.class||'otras')||0)+1);const top=[...classes.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
    pptAddExecutiveList(slide,pptx,'Principales clases de fuente',top.map(([k,v])=>({title:k,meta:`${v} fuentes / familias`})),.58,1.82,5.9,4.95,exportTheme.green);
    const notes=[{title:'Evidencia trazable',meta:'Cada campo conserva fuente/procedencia, fecha, tipo, vigencia y nivel de confianza.'},{title:'Confianza',meta:'Alta 80–99% · Media 60–79% · Baja 35–59% · por debajo de 35% no se publica.'},{title:'Trazabilidad',meta:`${uniqueEvidence(rows,9999).length} evidencias únicas en las áreas seleccionadas.`},{title:'Separación de roles',meta:'Fabricantes y mayoristas se clasifican de forma excluyente; la venta directa se marca en Fabricantes.'}];
    pptAddExecutiveList(slide,pptx,'Reglas de lectura',notes,6.72,1.82,6.05,4.95,exportTheme.blue);pptAddFooter(slide,pptx,'Metodología y gobernanza',false);
  }
  async function exportPptx(){
    if(!window.PptxGenJS){toast('PptxGenJS no está disponible');return;}
    const modules=selectedModules(); if(!modules.size){toast('Selecciona al menos un área');return;}
    const title=$('#reportTitle')?.value.trim()||'Westcon Iberia · Business Intelligence',appendix=Boolean($('#exportDetailedAppendix')?.checked),pptx=new window.PptxGenJS();pptx.layout='LAYOUT_WIDE';pptx.author='Westcon Iberia';pptx.company='Westcon Iberia';pptx.subject='Business Intelligence';pptx.title=title;pptx.lang='es-ES';
    let slide=pptx.addSlide();slide.background={color:exportTheme.navy};pptAddBrand(slide,pptx,true);
    slide.addShape(pptx.ShapeType.rect,{x:12.56,y:0,w:.18,h:7.5,fill:{color:exportTheme.cyan},line:{color:exportTheme.cyan}});slide.addShape(pptx.ShapeType.rect,{x:12.78,y:0,w:.18,h:7.5,fill:{color:exportTheme.pink},line:{color:exportTheme.pink}});slide.addShape(pptx.ShapeType.rect,{x:13.0,y:0,w:.18,h:7.5,fill:{color:exportTheme.orange},line:{color:exportTheme.orange}});
    slide.addText('INTELIGENCIA DE NEGOCIO · ESPAÑA + PORTUGAL',{x:.72,y:1.62,w:7.8,h:.22,fontFace:'Aptos',fontSize:9,bold:true,color:exportTheme.cyan,margin:0,charSpacing:1.4});
    slide.addText(title,{x:.72,y:2.05,w:10.7,h:1.2,fontFace:'Aptos Display',fontSize:31,bold:true,color:exportTheme.white,margin:0,fit:'shrink'});
    slide.addText('Lectura ejecutiva · oportunidades · cuentas · ecosistema · tendencias · arquitecturas',{x:.74,y:3.55,w:10.7,h:.32,fontFace:'Aptos',fontSize:11.5,color:'D2E0E6',margin:0});
    const stats=[['manufacturers','FAB',state.data.manufacturers.length],['distributors','MAY',state.data.distributors.length],['integrators','INT',state.data.integrators.length],['clients','CLI',((state.data.clients_public||[]).length+(state.data.clients_private||[]).length)],['trends','TEN',state.data.trends.length],['architectures','ARQ',state.data.architectures.length]].filter(x=>modules.has(x[0]));
    stats.slice(0,6).forEach((item,i)=>{const v=item[2],lab=item[1],x=.72+i*1.42;slide.addShape(pptx.ShapeType.roundRect,{x,y:4.55,w:1.24,h:.78,rectRadius:.04,fill:{color:'113A50'},line:{color:'315267',pt:.7}});slide.addText(String(v),{x:x+.08,y:4.72,w:1.08,h:.25,fontFace:'Aptos Display',fontSize:16,bold:true,color:exportTheme.white,align:'center',margin:0});slide.addText(lab,{x:x+.08,y:5.06,w:1.08,h:.11,fontFace:'Aptos',fontSize:5.6,bold:true,color:'AFC1CA',align:'center',margin:0,charSpacing:.6});});
    slide.addText(`${state.data.meta.source_count||0} fuentes/familias · generado ${state.data.meta.generated_at||''}`,{x:.72,y:6.35,w:8.5,h:.2,fontFace:'Aptos',fontSize:7.5,color:'9EB8C5',margin:0});pptAddFooter(slide,pptx,'Westcon Iberia · Business Intelligence',true);

    pptAddExecutiveSummary(pptx,modules);
    const order=exportSections(modules),selectedRows=[];
    order.forEach(([key,rows,schema])=>{if(!rows?.length)return;selectedRows.push(...rows);pptAddDomainExecutive(pptx,key,rows);if(key==='trends')pptAddTrendAnalytics(pptx);if(key==='architectures'){const top=domainTopRows(key,rows).slice(0,6);const s=pptx.addSlide();s.background={color:exportTheme.bg};pptAddSlideTitle(s,pptx,'Arquitecturas · lectura ejecutiva','Marcos funcionales y cobertura del portfolio por capas',exportTheme.green);pptAddExecutiveList(s,pptx,'Arquitecturas con mayor densidad de evidencia',top.map(r=>({title:r.name,meta:`${fieldArray(r,'vendors').length} fabricantes Westcon · ${rowEvidenceCount(r)} evidencias`})),.65,1.85,12.05,4.9,exportTheme.green);pptAddFooter(s,pptx,'Arquitecturas · lectura ejecutiva',false);}});
    pptAddMethodology(pptx,selectedRows);
    if(appendix){
      const divider=pptx.addSlide();divider.background={color:exportTheme.navy};pptAddBrand(divider,pptx,true);divider.addText('ANEXO DE DETALLE',{x:.75,y:2.35,w:10.5,h:.25,fontFace:'Aptos',fontSize:9,bold:true,color:exportTheme.cyan,margin:0,charSpacing:1.5});divider.addText('Fichas y fuentes',{x:.75,y:2.78,w:10.7,h:.75,fontFace:'Aptos Display',fontSize:34,bold:true,color:exportTheme.white,margin:0});divider.addText('Detalle trazable para consulta posterior; la parte anterior está optimizada para presentar.',{x:.77,y:3.72,w:10.2,h:.35,fontFace:'Aptos',fontSize:12,color:'C9D7DE',margin:0});pptAddFooter(divider,pptx,'Anexo',true);
      order.forEach(([key,rows,schema])=>{if(!rows?.length)return;pptAddDomainDivider(pptx,key,rows.length);if(key==='trends'||key==='architectures')pptAddDetailSlides(pptx,key,rows,schema);else pptAddEntitySlides(pptx,key,rows,schema);});
      pptAddSources(pptx,selectedRows);
    }
    await pptx.writeFile({fileName:`Westcon_Iberia_Business_Intelligence_v${state.data.meta.version||'4.0.0'}.pptx`});closeModal('exportModal');toast(appendix?'PowerPoint ejecutivo + anexo generado':'PowerPoint ejecutivo generado');
  }

  function renderAll(){
    populateIntegratorVendorFilter(); renderActiveView(); renderSourceCatalog(); renderUpdateStatus(); renderConfidenceGuide();
    const meta=state.data.meta||{}; const status=$('#footerStatus'); if(status) status.textContent=`App v${APP_VERSION} · dataset v${meta.version||'4.3.0'} · ${meta.source_count||0} fuentes acreditativas/familias · ${meta.scope||'Iberia'}`;
  }

  load().catch(err => { console.error(err); const main=document.querySelector('main'); if(main) main.innerHTML=`<div class="fatal"><h1>No se pudo cargar la inteligencia</h1><p>${esc(err.message)}</p></div>`; });
})();
