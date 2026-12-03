/* Investigación observable: búsquedas reales, backlog accionable y radar documental. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const fmt = value => Number.isFinite(Number(value)) ? Number(value).toLocaleString('es-ES') : '—';
  const sectionNames = {manufacturers:'Fabricantes',distributors:'Mayoristas',integrators:'Integradores',
    clients_public:'Clientes públicos',clients_private:'Clientes privados',trends:'Tendencias',architectures:'Arquitecturas'};
  const statusNames = {'not-researched':'Sin buscar aún','insufficient-support':'Evidencia insuficiente',
    'not-found':'No encontrado','source-unavailable':'Fuente inaccesible',
    'historical-validation':'Histórico por contrastar'};
  const searchUrl = query => 'https://www.bing.com/search?q=' + encodeURIComponent(String(query || ''));
  const issues = report => {
    const f = report?.funnel || {}, backlog = report?.backlog || {};
    const alerts = [];
    if (f.processing_coverage_pct != null && f.processing_coverage_pct < 25)
      alerts.push({severity:'high',label:'Capacidad de investigación',message:
        `Solo se procesó el ${fmt(f.processing_coverage_pct)} % de las entidades planificadas. Hay que reducir búsquedas improductivas y ampliar cobertura por ciclo.`});
    if (Number(f.search_provider_failures || 0) > 0)
      alerts.push({severity:'medium',label:'Disponibilidad de buscadores',message:
        `${fmt(f.search_provider_failures)} fallos del proveedor de búsqueda. No se cuentan como fuentes contrastadas.`});
    if (Number(f.search_provider_circuit_skips || 0) > 0)
      alerts.push({severity:'info',label:'Protección contra búsquedas improductivas',message:
        `${fmt(f.search_provider_circuit_skips)} llamadas evitadas temporalmente a proveedores en pausa tras fallos repetidos.`});
    if (Number(backlog.tiers?.P0 || 0) + Number(backlog.tiers?.P1 || 0) > 0)
      alerts.push({severity:'medium',label:'Pendientes de mayor impacto',message:
        `${fmt(Number(backlog.tiers?.P0 || 0) + Number(backlog.tiers?.P1 || 0))} huecos P0/P1 requieren verificación o investigación. Consulta la cola priorizada.`});
    if (!report?.executed_query_log_available)
      alerts.push({severity:'info',label:'Trazabilidad de consultas',message:
        'El último ciclo es anterior al registro detallado de consultas. El siguiente publicará ejemplos de búsquedas realmente ejecutadas.'});
    return alerts;
  };
  // Pure helpers are also used by the UI regression tests.
  window.WestconResearchUIModel = {issues, searchUrl};
  const host = document.getElementById('researchObservatory');
  if (!host) return;
  let report = null;
  let tab = 'strategy';
  let query = '';
  let section = '';
  let logFilter = '';

  function metrics() {
    const f = report.funnel || {};
    const cards = [
      ['Entidades realmente investigadas', `${fmt(f.entities_processed)} / ${fmt(f.entities_planned)}`],
      ['Consultas completadas', `${fmt(f.search_queries_succeeded)} / ${fmt(f.search_queries_attempted)}`],
      ['Páginas pertinentes', fmt(f.pages_relevant)],
      ['Evidencias aceptadas', fmt(f.accepted_evidences)],
    ];
    return `<div class="rto-metrics">${cards.map(([name,value])=>
      `<div><b>${esc(value)}</b><span>${esc(name)}</span></div>`).join('')}</div>`;
  }
  let lessonArea='distributors';
  function methodLesson(){
    const yields=report.section_source_yield||{},keys=Object.keys(yields);
    if(!keys.length)return '';
    const area=keys.includes(lessonArea)?lessonArea:keys[0],y=yields[area];
    const query=(report.executed_query_log||[]).find(q=>q.section===area&&q.query);
    const total=y.urls_attempted||0, relevant=y.pages_relevant||0, unavailable=y.pages_unavailable||0;
    const counts=[[relevant,'Pertinentes','#087582'],[unavailable,'Inaccesibles','#9f4f22'],[Math.max(0,total-relevant-unavailable),'Otros intentos','#8799a6']];
    const distribution=total?`<figure class="method-yield"><figcaption>Qué ocurrió con los accesos en ${esc(sectionNames[area]||area)}</figcaption><div class="method-track" aria-hidden="true">${counts.map(([n,,color])=>`<i style="width:${100*n/total}%;background:${color}"></i>`).join('')}</div><ul>${counts.map(([n,label,color])=>`<li><i style="background:${color}"></i>${label}: ${fmt(n)} (${fmt(Math.round(n*100/total))} %)</li>`).join('')}</ul></figure>`:'';
    const steps=[[total,'Intentos de acceso'],[relevant,'Páginas pertinentes'],[y.accepted_evidences||0,'Evidencias aceptadas']];
    return `<section class="rto-lesson"><h3>Cómo pasa una búsqueda a la ficha</h3><label>Explorar los resultados de <select id="rtoLessonArea">${keys.map(k=>`<option value="${esc(k)}" ${k===area?'selected':''}>${esc(sectionNames[k]||k)}</option>`).join('')}</select></label>
    ${query?`<p>Consulta registrada para <strong>${esc(query.entity)}</strong></p><code>${esc(query.query)}</code>`:''}
    ${distribution}<ol class="rto-steps">${steps.map(([n,t])=>`<li><strong>${fmt(n)}</strong><span>${t}</span></li>`).join('')}</ol>
    <p>${fmt(unavailable)} intentos encontraron una fuente inaccesible. Una página pertinente puede aportar varias evidencias si documenta varios datos concretos.</p>
    <details><summary>Ejemplo de decisión sobre un mayorista</summary><p>La ficha portuguesa de V-Valley identifica a Cloudflare entre sus marcas de distribución directa. El observatorio cruza esa marca con el portfolio en Portugal y muestra la coincidencia en Mayoristas. La URL queda asociada al par V-Valley–Cloudflare y al país.</p><a href="https://www.itchannel.pt/directorio/distribuidores/v-valley-advanced-solutions-portugal" target="_blank" rel="noopener noreferrer">Abrir el catálogo que acredita esta relación</a></details>
    <small>${report.section_yield_is_sample_only?'Cifras de la muestra de actividad conservada.':'Cifras del ciclo publicado.'}</small></section>`;
  }
  function researchCharts() {
    function figure(title, note, rows) {
      if (!rows.length) return '';
      const maximum = Math.max(1,...rows.map(row=>row.count));
      return `<figure class="rto-figure"><figcaption><strong>${esc(title)}</strong><small>${esc(note)}</small></figcaption>${rows.map(row=>{
        const label = row.filter ? `<button type="button" data-chart-field="${esc(row.filter)}">${esc(row.label)}</button>` : esc(row.label);
        return `<div class="rto-bar-row"><span>${label}</span><div aria-hidden="true"><i style="width:${100*row.count/maximum}%"></i></div><b>${fmt(row.count)}${row.total==null?'':' / '+fmt(row.total)}</b></div>`;
      }).join('')}</figure>`;
    }
    const areas=report.planned_sections||{}, processed=report.processed_sections||{};
    const fields=new Map();
    for(const entry of report.executed_query_log||[]){
      for(const field of new Set(entry.fields||[]))fields.set(field,(fields.get(field)||0)+1);
    }
    const areaName=key=>sectionNames[key]||key;
    return '<div class="rto-figures">'+[
      figure('Cobertura por área','Longitud de barra por entidades procesadas. Las cifras indican procesadas / planificadas.',Object.entries(areas).map(([k,total])=>({label:areaName(k),count:processed[k]||0,total}))),
      figure('Evidencias aceptadas por área',report.section_yield_is_sample_only?'Muestra de intentos conservados.':'Evidencias aceptadas en el ciclo.',Object.entries(report.section_source_yield||{}).map(([k,y])=>({label:areaName(k),count:y.accepted_evidences||0}))),
      figure('Consultas sin resultados por buscador','La barra cuenta búsquedas vacías. La cifra a la derecha indica búsquedas vacías / intentos del proveedor. Una respuesta vacía no genera una página candidata.',Object.entries(report.search_provider_health||{}).map(([label,p])=>({label,count:p.empty_total||0,total:p.attempts||0}))),
      figure('Qué campos se buscaron','Ocho campos más frecuentes del registro disponible. Pulsa un campo para leer sus consultas. Una consulta puede cubrir varios campos.',[...fields].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([field,count])=>({label:field,filter:field,count}))),
      figure('Dominios más consultados','Intentos de acceso por dominio en el desglose publicado.',[...(report.top_source_hosts||[])].sort((a,b)=>b.attempts-a.attempts).slice(0,8).map(y=>({label:y.host,count:y.attempts||0})))
    ].join('')+'</div>';
  }
  function sectionTable() {
    const planned = report.planned_sections || {}, processed = report.processed_sections || {}, yieldBySection = report.section_source_yield || {};
    const keys = [...new Set([...Object.keys(planned),...Object.keys(processed),...Object.keys(yieldBySection)])];
    if (!keys.length) return '<p>No hay desglose por sección para este ciclo.</p>';
    return `<div class="rto-table-wrap"><table class="rto-table"><thead><tr><th>Área</th><th>Planificadas</th><th>Procesadas</th><th>URLs probadas</th><th>Páginas pertinentes</th></tr></thead><tbody>${keys.map(k=>{
      const y=yieldBySection[k]||{};
      return `<tr><th>${esc(sectionNames[k]||k)}</th><td>${fmt(planned[k]||0)}</td><td>${fmt(processed[k]||0)}</td><td>${fmt(y.urls_attempted||0)}</td><td>${fmt(y.pages_relevant||0)}</td></tr>`;
    }).join('')}</tbody></table></div><p class="rto-note">${report.section_yield_is_sample_only
      ?'URLs y pertinencia: solo las últimas filas diagnósticas guardadas, no el total del ciclo.'
      :'URL y pertinencia: totales del ciclo completo, calculados antes de truncar el registro.'}</p>`;
  }
  function strategy() {
    const s=report.search_strategy||{}, f=report.funnel||{};
    const steps=(s.verification_steps||[]).map((value,i)=>`<li><span>${i+1}</span>${esc(value)}</li>`).join('');
    const lanes=Object.entries(s.source_lanes||{}).map(([key,domains])=>
      `<tr><th>${esc(key.replace(/_/g,' '))}<small>${esc((s.source_lane_purposes||{})[key]||'Ruta de descubrimiento; no acredita hechos.')}</small></th>
      <td>${(domains||[]).map(domain=>`<code>site:${esc(domain)}</code>`).join(' ')}</td></tr>`).join('');
    const direct=(report.configured_first_party_leads||[]);
    const directRows=direct.map(row=>`<tr><th>${esc(sectionNames[row.section]||row.section)} · ${esc(row.entity)}<small>${esc(row.reason)}</small></th>
      <td><a href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">${esc(row.url)}</a><small>${esc(row.scope)} · Ruta planificada, no acreditación</small></td></tr>`).join('');
    const planned=(report.priorities||[]).slice(0,5).map(row=>{
      const examples=(row.site_query_examples||[]).slice(0,2);
      return `<article><b>${esc(sectionNames[row.section]||row.section)} · ${esc(row.entity)} · ${esc(row.field)}</b>
        <p><strong>Ámbito buscado:</strong> ${esc(row.country_context||'no especificado')}</p>
        <p>${esc(row.source_rationale||'Consultar la fuente primaria que explique la afirmación.')}</p>
        ${examples.map(q=>`<div><code>${esc(q)}</code> <a href="${esc(searchUrl(q))}" target="_blank" rel="noopener noreferrer">Buscar</a></div>`).join('')||'<p>Sin consulta especializada planificada para este campo.</p>'}</article>`;
    }).join('');
    const acceptance=(s.acceptance_criteria||[]).map(x=>`<li>${esc(x)}</li>`).join('');
    const rejection=(s.rejection_criteria||[]).map(x=>`<li>${esc(x)}</li>`).join('');
    const fieldTerms=Object.entries(s.field_search_terms||{}).map(([field,terms])=>
      `<tr><th>${esc(field.replace(/_/g,' '))}</th><td>${(terms||[]).map(term=>`<code>${esc(term)}</code>`).join(' ')}</td></tr>`).join('');
    return `<div class="rto-strategy-intro"><b>¿Dónde, con qué palabras y por qué?</b>
      <p>Abajo se enumeran los dominios y filtros <code>site:</code> realmente configurados. Las consultas por entidad son <strong>ejemplos de la cola prevista, no búsquedas ejecutadas</strong>. Las búsquedas realizadas se consultan separadamente en el registro.</p></div>
      <h3>1. Enlaces oficiales directos por empresa (${fmt(direct.length)})</h3>
      <p>Estas son URLs exactas incluidas en el enrutador para comenzar por la fuente original de cada empresa. Se intenta recuperar su contenido antes de atribuir ningún fabricante o servicio.</p>
      ${directRows?`<details class="rto-details"><summary>Mostrar las ${fmt(direct.length)} fuentes directas configuradas y por qué</summary><div class="rto-table-wrap"><table class="rto-table rto-sites"><thead><tr><th>Entidad y motivo</th><th>URL oficial / alcance</th></tr></thead><tbody>${directRows}</tbody></table></div></details>`
        :'<p>Aún no se publica el registro de rutas oficiales directas.</p>'}
      <h3>2. Buscadores, dominios y filtros de exploración</h3>
      <p>Primero se prueban fuentes oficiales y enlaces documentales ya conocidos de cada entidad; después, estos dominios adicionales como descubrimiento. Cada sitio se muestra con el filtro exacto empleado en la búsqueda.</p>
      <div class="rto-table-wrap"><table class="rto-table rto-sites"><thead><tr><th>Canal y finalidad</th><th>Dominios / filtros configurados</th></tr></thead><tbody>${lanes||'<tr><td colspan="2">Sin configuración publicada</td></tr>'}</tbody></table></div>
      <h3>3. Términos y consultas concretas por campo pendiente</h3>
      <p>${esc(s.query_allocation||'Se combinan consultas sobre la entidad y el campo pendiente.')}</p>
      <div class="rto-planned">${planned||'<p>No hay ejemplos de la cola actual.</p>'}</div>
      <details class="rto-details" open><summary>Diccionario real de términos por campo</summary>
        <div class="rto-table-wrap"><table class="rto-table rto-sites"><thead><tr><th>Dato a investigar</th><th>Expresiones ES/PT/EN usadas en consultas</th></tr></thead><tbody>${fieldTerms||'<tr><td colspan="2">No publicado</td></tr>'}</tbody></table></div></details>
      <p class="rto-note">Estas consultas se generan a partir de las rutas configuradas. Para saber cuáles llegaron a ejecutarse, utiliza el registro de consultas reales.</p>
      <h3>4. Criterios explícitos para aceptar o rechazar una fuente</h3>
      <div class="rto-two"><section><h4>Se acepta solo si…</h4><ul class="rto-criteria">${acceptance||steps}</ul></section>
        <section><h4>Se mantiene como hueco si…</h4><ul class="rto-criteria">${rejection||'<li>No se confirma el dato exacto.</li>'}</ul></section></div>
      <h3>5. Lo que ocurrió en el último ciclo</h3><p>Buscadores: <b>${esc((s.providers||[]).join(' y ')||'No disponibles')}</b>. Se descubrieron <b>${fmt(f.urls_discovered)}</b> URLs candidatas, se intentaron <b>${fmt(f.url_fetch_attempts)}</b> descargas y se incorporaron <b>${fmt(f.values_added)}</b> valores. Se procesaron <b>${fmt(f.entities_processed)}</b> entidades de ${fmt(f.entities_planned)} previstas.</p>
      <p><strong>Ruta oficial independiente:</strong> ${fmt(f.official_sitemaps_queued||0)} mapas de sitio de entidades propias incorporados a la cola; ${fmt(f.official_sitemap_urls_selected||0)} URLs relevantes extraídas. ${fmt(f.search_targets_skipped_all_providers_unavailable||0)} entidades omitieron el buscador por indisponibilidad de todos sus proveedores. Los mapas de sitio descubren páginas, nunca acreditan datos.</p>
      <p><strong>Reutilización de evidencia primaria:</strong> ${fmt(f.opportunistic_official_fields_enriched||0)} campos relacionados y previamente vacíos enriquecidos desde páginas oficiales visitadas para otros campos, siempre con validación atómica independiente.</p>
      <p><b>${report.executed_query_log_available?'Hay un registro real de consultas.':'No hay registro individual del último ciclo publicado.'}</b> <button type="button" data-rto-tab="trace">Ver consultas realmente ejecutadas</button></p>
      <details class="rto-details"><summary>Resultados por área</summary>${sectionTable()}</details>
      <p class="rto-note">Ningún resultado de buscador ni simple coincidencia acredita una afirmación: debe pasar el contraste de entidad, campo y valor.</p>`;
  }
  function queryLogRows() {
    const rows=(report.executed_query_log||[]).filter(r=>
      !logFilter||[r.entity,r.section,r.query,...(r.fields||[]),...(r.selected_hosts||[])].join(' ').toLocaleLowerCase('es').includes(logFilter.toLocaleLowerCase('es'))
    );
    const selected=rows.slice(0,100);
    return `<p class="rto-note">Coincidencias: ${fmt(rows.length)}; se muestran ${fmt(selected.length)}. El archivo CSV contiene todo el registro publicado.</p>
      <div class="rto-query-log-list">${selected.map(r=>`<article>
        <div class="rto-top"><b>${esc(sectionNames[r.section]||r.section)} · ${esc(r.entity)}</b><span>Campo: ${esc((r.fields||[]).join(', ')||'sin detallar')}</span></div>
        <code>${esc(r.query)}</code>
        <p><b>Motor:</b> ${esc((r.providers||[]).join(', ')||'sin llamada de red')} · <b>Resultado:</b> ${esc(r.outcome)} · ${fmt(r.selected_urls)} URLs seleccionadas</p>
        <p><b>Sitios encontrados:</b> ${esc((r.selected_hosts||[]).join(', ')||'ninguno')} ${r.providers_skipped?.length?'· En pausa: '+esc(r.providers_skipped.join(', ')):''}</p>
      </article>`).join('')||'<p>No hay consultas registradas que coincidan con el filtro.</p>'}</div>`;
  }
  function queryLog() {
    const logged=report.executed_query_log||[];
    const attempted=report.source_attempt_log||[];
    const attempts=attempted.slice(0,90).map(row=>`<tr>
      <td>${esc(sectionNames[row.section]||row.section)}<small>${esc(row.entity)}</small></td>
      <td><a href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">${esc(row.url)}</a></td>
      <td>${esc(row.source_family)}</td><td>${row.status?fmt(row.status):'—'}</td>
      <td>${row.relevant?'Sí':'No'}</td><td>${fmt(row.accepted_evidences)}</td>
      <td>${esc(row.error||'—')}</td></tr>`).join('');
    return `<h3>Registro verificable de búsquedas realmente ejecutadas</h3>
      <p>El registro indica la entidad y el campo, las palabras exactas enviadas, el buscador, los dominios de los candidatos seleccionados y el resultado. <strong>Un dominio devuelto no es evidencia acreditada.</strong></p>
      ${report.executed_query_log_available?`<div class="rto-controls"><label>Buscar en consultas, entidades, campos o sitios
        <input id="rtoLogSearch" type="search" value="${esc(logFilter)}" placeholder="Por ejemplo: vendor_relations, TED o site:base.gov.pt"></label>
        <button type="button" data-rto-log-export>Descargar registro CSV</button></div>
        <p class="rto-note">${fmt(logged.length)} registros publicados de ${fmt(report.executed_query_log_count)} disponibles; ${report.executed_query_log_truncated?'muestra limitada por tamaño':'sin truncamiento'}.</p>
        ${queryLogRows()}`
        :'<p class="rto-log-empty">El ciclo publicado no conserva consultas individuales. Se muestran los sitios configurados y ejemplos planificados en «Fuentes y criterios», sin presentarlos como ejecutados. La siguiente ejecución del motor publicará el registro real.</p>'}
      <h3>Sitios y URLs realmente intentados</h3>
      <p>Lista tomada de las descargas registradas, incluidas las fallidas, irrelevantes y rechazadas. <b>La evidencia aceptada se contabiliza por separado.</b></p>
      ${attempts?`<p class="rto-note">${fmt(attempted.length)} URLs del registro publicado; ${fmt(report.source_attempt_log_total||attempted.length)} intentos en el ciclo. ${report.source_attempt_log_truncated?'Se muestra una ventana de diagnóstico, no el registro íntegro.':''}</p>
      <div class="rto-table-wrap"><table class="rto-table rto-sites"><thead><tr><th>Entidad</th><th>URL visitada</th><th>Familia</th><th>HTTP</th><th>Pertinente</th><th>Evidencias</th><th>Error</th></tr></thead><tbody>${attempts}</tbody></table></div>`
        :'<p>No hay URLs de descargas conservadas en este informe.</p>'}`;
  }
  function campaignSources() {
    const c=report.research_campaign||{}, hosts=report.top_source_hosts||[];
    const health=report.search_provider_health||{};
    const tracking=Number(c.eligible_entities||0)>0;
    const cards=tracking?[['Candidatas a investigar',c.eligible_entities],
      ['Seleccionadas',c.selected_entities],['Primeras visitas previstas',c.selected_first_visits],
      ['Primeras visitas iniciadas',c.started_first_visits]]:[];
    const rows=hosts.map(h=>`<tr><th><code>${esc(h.host)}</code></th><td>${fmt(h.attempts)}</td>
      <td>${h.pages_relevant==null?'—':fmt(h.pages_relevant)}</td>
      <td>${h.accepted_evidences==null?'—':fmt(h.accepted_evidences)}</td>
      <td>${h.pages_unavailable==null?'—':fmt(h.pages_unavailable)}</td></tr>`).join('');
    const providerRows=Object.entries(health).map(([name,h])=>`<tr><th>${esc(name)}</th>
      <td>${fmt(h.attempts)}</td><td>${fmt(h.failures_total)}</td>
      <td>${fmt(h.empty_total)}</td><td>${fmt(h.yield_total)}</td>
      <td>${h.circuit_open?'En pausa temporal':'Disponible'}</td></tr>`).join('');
    return `<h3>Campaña de investigación y memoria de visitas</h3>
      ${tracking?`<div class="rto-metrics">${cards.map(([name,value])=>
        `<div><b>${fmt(value)}</b><span>${esc(name)}</span></div>`).join('')}</div>
        <p>${esc(c.strategy||'Se equilibran la prioridad y las entidades menos visitadas.')}</p>
        <p class="rto-note">Seleccionar no significa procesar. La memoria de visitas solo documenta trabajo; no acredita datos. ${fmt(c.cooldown_rescue_entities||0)} entidades entraron por rescate de cobertura.</p>`
        :'<p>El último ciclo todavía no utilizaba la planificación con memoria de visitas. Sus indicadores aparecerán después de la próxima ejecución de investigación.</p>'}
      <h3>Rendimiento observado de los dominios</h3>
      ${rows?`<div class="rto-table-wrap"><table class="rto-table"><thead><tr>
        <th>Dominio</th><th>URLs intentadas</th><th>Páginas pertinentes</th><th>Evidencias aceptadas</th><th>Sin recuperar</th>
        </tr></thead><tbody>${rows}</tbody></table></div>`
        :'<p>Aún no se ha publicado un desglose de dominios con sus resultados.</p>'}
      <p class="rto-note">Dominios con más intentos en el último ciclo; su frecuencia no mide fiabilidad, calidad editorial ni cuota de mercado. Las evidencias se acreditan individualmente.</p>
      ${providerRows?`<h3>Salud de los buscadores</h3><div class="rto-table-wrap"><table class="rto-table"><thead><tr>
        <th>Proveedor</th><th>Intentos</th><th>Fallos</th><th>Sin resultados</th><th>Con resultados</th><th>Estado</th>
        </tr></thead><tbody>${providerRows}</tbody></table></div><p class="rto-note">Una respuesta con resultados solo descubre candidatos; la pausa temporal reduce tiempo perdido, no oculta una verificación.</p>`
        :'<p class="rto-note">La memoria de disponibilidad de buscadores aparecerá tras una nueva ejecución.</p>'}`;
  }
  function priorityList() {
    const rows=(report.priorities||[]).filter(r=>
      (!section||r.section===section) &&
      (!query||[r.entity,r.field,r.status,...(r.source_types||[])].join(' ').toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es')))
    );
    const options=Object.entries(sectionNames).map(([key,name])=>
      `<option value="${key}" ${section===key?'selected':''}>${esc(name)}</option>`).join('');
    return `<div class="rto-controls"><label>Filtrar prioridades<input id="rtoSearch" type="search" value="${esc(query)}" placeholder="Entidad, campo o fuente…"></label>
      <label>Área<select id="rtoSection"><option value="">Todas las áreas</option>${options}</select></label>
      <button type="button" data-rto-export>Descargar agenda CSV</button></div>
      <p class="rto-note">Muestra de prioridades P0/P1. Son tareas y posibles fuentes: ninguna hipótesis constituye un hecho verificado.</p>
      <div class="rto-list">${rows.map(row=>{
        const link=row.query_example?`<a href="${esc(searchUrl(row.query_example))}" target="_blank" rel="noopener noreferrer">Investigar en buscador</a>`:'';
        const source=row.historical_source_to_revalidate?`<a href="${esc(row.historical_source_to_revalidate)}" target="_blank" rel="noopener noreferrer">Revisar pista histórica</a>`:'';
        return `<article><div class="rto-top"><span class="rto-tier">${esc(row.tier)}</span><span>${esc(sectionNames[row.section]||row.section)}</span><span>${esc(statusNames[row.status]||row.status)}</span></div>
          <h4>${esc(row.entity)}</h4><p><b>Dato pendiente:</b> ${esc(row.field.replace(/_/g,' '))} · ${fmt(row.attempts)} intentos anteriores</p>
          <p><b>Dónde buscar:</b> ${esc((row.source_types||row.preferred_families||[]).join(' · ')||'Web oficial / documentación específica')}</p>
          <div class="rto-actions">${link}${source}</div></article>`;
      }).join('')||'<p>No hay prioridades que coincidan con el filtro.</p>'}</div>`;
  }
  function radar() {
    const rows=report.technology_radar||[];
    return `<p class="rto-note">Radar documental 2026–2030: ordenado por campos con evidencia y fuentes vinculadas, <b>no por madurez, inversión, potencial de ventas ni cuota de mercado</b>.</p>
      <div class="rto-radar">${rows.map(row=>
        `<article><h4>${esc(row.technology)}</h4><div><b>${fmt(row.fields_with_public_evidence)}</b><span>campos documentados</span></div><div><b>${fmt(row.linked_public_sources)}</b><span>fuentes públicas vinculadas</span></div>
        <small>${row.status==='needs-research'?'Cobertura pendiente':'Documentación disponible; revisar vigencia'}</small></article>`
      ).join('')||'<p>Aún no hay tendencias publicadas para comparar.</p>'}</div>
      <button type="button" data-rto-view="tendencias">Explorar tendencias con sus fuentes</button>`;
  }
  function alerts() {
    const rows=issues(report);
    return `<div class="rto-alerts">${rows.map(a=>
      `<article class="${esc(a.severity)}"><b>${esc(a.label)}</b><p>${esc(a.message)}</p></article>`
    ).join('')||'<p>No hay alertas operativas calculables con los datos disponibles.</p>'}</div>
      <p class="rto-note">Estas alertas representan riesgos de investigación, no incidentes de ciberseguridad ni predicciones de mercado.</p>`;
  }
  function render() {
    const tabs=[['strategy','Fuentes y criterios'],['trace','Consultas ejecutadas'],['campaign','Rendimiento de fuentes'],['priorities','Agenda de investigación'],['radar','Radar documental'],['alerts','Incidencias técnicas']];
    host.innerHTML=`<div class="rto-header"><div><span class="cc-eyebrow">03 / CRITERIOS Y CONSULTAS TRAZABLES</span><h2 id="researchObservatoryTitle">Fuentes, términos y búsquedas reales</h2>
      <p>Dominios configurados, consultas exactas del último ciclo, resultados por fuente y reglas para aceptar una evidencia.</p></div>
      <span class="rto-date">Último informe: ${esc(String(report.snapshot_generated_at||'sin fecha').slice(0,16).replace('T',' '))} UTC</span></div>
      ${metrics()}${methodLesson()}${researchCharts()}<nav class="rto-tabs" aria-label="Herramientas de investigación">${tabs.map(([id,label])=>
        `<button type="button" data-rto-tab="${id}" aria-pressed="${tab===id}">${esc(label)}</button>`).join('')}</nav>
      <div class="rto-content" id="rtoContent">${({strategy,trace:queryLog,campaign:campaignSources,priorities:priorityList,radar,alerts})[tab]()}</div>
      <p class="rto-disclaimer">Los registros de búsqueda son actividad del motor; las fichas públicas solo incluyen afirmaciones verificadas para el campo concreto.</p>`;
  }
  host.addEventListener('click', event => {
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.chartField){logFilter=button.dataset.chartField;tab='trace';render();host.querySelector('#rtoLogSearch')?.focus();return;}
    if(button.dataset.rtoTab){tab=button.dataset.rtoTab;render();return;}
    if(button.dataset.rtoView){document.querySelector(`#tabs [data-view="${button.dataset.rtoView}"]`)?.click();return;}
    if(button.hasAttribute('data-rto-log-export')){
      const headers=['Área','Entidad','Campos','Consulta exacta','Buscadores','Sitios devueltos','URLs candidatas','Resultado','Caché'];
      const items=(report.executed_query_log||[]).map(r=>[sectionNames[r.section]||r.section,r.entity,(r.fields||[]).join(' / '),r.query,(r.providers||[]).join(' / '),(r.selected_hosts||[]).join(' / '),r.selected_urls,r.outcome,r.cache_hits]);
      const quote=v=>'"'+String(v??'').replace(/"/g,'""').replace(/[\r\n]+/g,' ')+'"';
      const csv='\ufeff'+[headers,...items].map(row=>row.map(quote).join(';')).join('\r\n');
      const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='Westcon_consultas_ejecutadas.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      return;
    }
    if(button.hasAttribute('data-rto-export')){
      const headers=['Área','Entidad','Campo','Prioridad','Estado','Intentos','Ruta recomendada','Consulta sugerida'];
      const items=(report.priorities||[]).map(r=>[sectionNames[r.section]||r.section,r.entity,r.field,r.tier,r.status,r.attempts,(r.source_types||[]).join(' / '),r.query_example]);
      const quote=v=>'"'+String(v??'').replace(/"/g,'""').replace(/[\r\n]+/g,' ')+'"';
      const csv='\ufeff'+[headers,...items].map(row=>row.map(quote).join(';')).join('\r\n');
      const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='Westcon_agenda_investigacion.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
  });
  host.addEventListener('input',event=>{
    if(event.target.id==='rtoLogSearch'){
      logFilter=event.target.value;
      const live=host.querySelector('.rto-query-log-list');
      if(live){const temp=document.createElement('div');temp.innerHTML=queryLogRows();live.innerHTML=temp.querySelector('.rto-query-log-list')?.innerHTML||'';}
      return;
    }
    if(event.target.id==='rtoSearch'){
      query=event.target.value;
      // Preserve the caret while only replacing the live result list.
      const live=host.querySelector('.rto-list');
      if(live){const temp=document.createElement('div');temp.innerHTML=priorityList();live.innerHTML=temp.querySelector('.rto-list')?.innerHTML||'';}
    }
  });
  host.addEventListener('change',event=>{if(event.target.id==='rtoLessonArea'){lessonArea=event.target.value;render();host.querySelector('#rtoLessonArea')?.focus();return;}if(event.target.id==='rtoSection'){section=event.target.value;render();}});
  fetch('data/public/research_transparency.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw Error(`HTTP ${response.status}`);
    return response.json();
  }).then(data=>{report=data;render();}).catch(()=>{
    host.innerHTML='<h2 id="researchObservatoryTitle">Investigación y vigilancia tecnológica</h2><p>El diagnóstico de consultas no está disponible para la fotografía actual. Los datos principales siguen accesibles; no se muestran métricas sin comprobar.</p>';
  });
})();
