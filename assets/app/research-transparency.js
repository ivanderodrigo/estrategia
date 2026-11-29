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
    const slo=report?.coverage_slo||{};
    if(slo.status==='breach')
      alerts.push({severity:'high',label:'Objetivo máximo 10 % incumplido',message:
        `${fmt(slo.empty_pct)} % de campos vacíos. Faltan como mínimo ${fmt(slo.fields_to_research_target)} campos con valor para alcanzar el objetivo; las evidencias pendientes se cuentan aparte.`});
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
  function coverageSlo() {
    const s=report.coverage_slo||{};
    if(!Number(s.expected_fields))return '';
    const breached=s.status!=='met';
    return `<section class="rto-slo ${breached?'breach':'met'}" aria-label="Objetivo de cobertura y deuda pendiente">
      <div><span class="rto-slo-label">DOBLE OBJETIVO · MÁXIMO ${fmt(s.target_max_empty_pct)} % VACÍOS Y ${fmt(s.target_max_empty_pct)} TAREAS POR 100 CAMPOS</span>
        <h3>${fmt(s.empty_pct)} % de campos vacíos ${breached?'· objetivo incumplido':'· objetivo alcanzado'}</h3>
        <p>${fmt(s.populated_fields)} de ${fmt(s.expected_fields)} campos tienen valor; ${fmt(s.empty_fields)} están vacíos.
        Se necesitan ${fmt(s.fields_to_research_target)} campos adicionales para llegar al umbral.</p>
        <p>Intensidad de deuda: <b>${fmt(s.open_tasks_per_declared_field_pct)} tareas abiertas por 100 campos</b>;
        para el umbral también deben resolverse ${fmt(s.tasks_to_research_target)} tareas.
        Esta intensidad incluye varias tareas sobre un mismo campo: no es un porcentaje de casillas vacías.</p>
        <p class="rto-note">Tener valor no equivale a estar acreditado: permanecen ${fmt(s.claims_awaiting_evidence)} tareas de verificación y ${fmt(s.derived_support_tasks)} derivaciones pendientes. No se eliminan del total de huecos.</p>
      </div><div class="rto-slo-target"><b>${fmt(s.open_gap_tasks)}</b><span>tareas abiertas en el backlog íntegro</span></div>
    </section>`;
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
      `<div class="rto-lane"><b>${esc(key.replace(/_/g,' '))}</b><span>${(domains||[]).map(domain=>`<code>${esc(domain)}</code>`).join(' ')}</span></div>`).join('');
    const examples=(report.executed_query_examples||[]).map(row=>
      `<li><b>${esc(sectionNames[row.section]||row.section)} · ${esc(row.entity)}</b><code>${esc(row.query)}</code><span>${esc(row.outcome)} · ${fmt(row.selected_urls)} enlaces candidatos${row.providers_skipped?.length?' · índice en pausa: '+esc(row.providers_skipped.join(', ')):''}</span></li>`).join('');
    return `<div class="rto-two"><section><h3>Procedimiento de acreditación</h3><ol class="rto-steps">${steps}</ol>
      <p class="rto-note">El resultado de un buscador solo sirve para localizar páginas. No confirma ninguna relación comercial ni tecnología.</p></section>
      <section><h3>Rendimiento de la última ejecución</h3><p>Se descubrieron <b>${fmt(f.urls_discovered)}</b> direcciones candidatas, se intentaron <b>${fmt(f.url_fetch_attempts)}</b> descargas y se incorporaron <b>${fmt(f.values_added)}</b> valores.</p>
      <p>Buscadores configurados: <b>${esc((s.providers||[]).join(' y ')||'No disponibles')}</b>.</p>
      <p>Fin del ciclo: <b>${esc(report.stop_reason==='deadline'?'Presupuesto temporal agotado (no equivale a fallo)':'Ciclo finalizado')}</b>.</p>
      <p class="rto-note">Los conteos de URLs, evidencias y valores tienen unidades diferentes. Una URL abierta no acredita un hecho.</p></section></div>
      <details class="rto-details"><summary>Dominios y canales de búsqueda configurados</summary><div class="rto-lanes">${lanes||'Sin configuración publicada'}</div></details>
      <details class="rto-details" open><summary>Qué áreas se investigaron realmente</summary>${sectionTable()}</details>
      <details class="rto-details"><summary>Ejemplos de consultas realmente ejecutadas</summary>${report.executed_query_log_available
        ?`<ul class="rto-examples">${examples}</ul><p class="rto-note">Muestra de entidades, no registro completo; las consultas son hipótesis, no afirmaciones.</p>`
        :'<p>El registro de consultas individuales empezará en el siguiente ciclo. No se reconstruyen consultas ficticias de ejecuciones antiguas.</p>'}</details>`;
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
    const tabs=[['strategy','Cómo buscamos'],['campaign','Campañas y fuentes'],['priorities','Qué investigar'],['radar','Radar tecnológico'],['alerts','Alertas de cobertura']];
    host.innerHTML=`<div class="rto-header"><div><span class="cc-eyebrow">TRANSPARENCIA · VIGILANCIA CONTINUA</span><h2 id="researchObservatoryTitle">Investigación y vigilancia tecnológica</h2>
      <p>Rutas reales de búsqueda, rendimiento, agenda de huecos priorizados y radar de documentación. Sin confundir búsquedas con hechos.</p></div>
      <span class="rto-date">Último informe: ${esc(String(report.snapshot_generated_at||'sin fecha').slice(0,16).replace('T',' '))} UTC</span></div>
      ${metrics()}${coverageSlo()}<nav class="rto-tabs" aria-label="Herramientas de investigación">${tabs.map(([id,label])=>
        `<button type="button" data-rto-tab="${id}" aria-pressed="${tab===id}">${esc(label)}</button>`).join('')}</nav>
      <div class="rto-content" id="rtoContent">${({strategy,campaign:campaignSources,priorities:priorityList,radar,alerts})[tab]()}</div>
      <p class="rto-disclaimer">${esc(report.disclaimer||'El descubrimiento de fuentes no acredita una afirmación.')}</p>`;
  }
  host.addEventListener('click', event => {
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.rtoTab){tab=button.dataset.rtoTab;render();return;}
    if(button.dataset.rtoView){document.querySelector(`#tabs [data-view="${button.dataset.rtoView}"]`)?.click();return;}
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
    if(event.target.id==='rtoSearch'){
      query=event.target.value;
      // Preserve the caret while only replacing the live result list.
      const live=host.querySelector('.rto-list');
      if(live){const temp=document.createElement('div');temp.innerHTML=priorityList();live.innerHTML=temp.querySelector('.rto-list')?.innerHTML||'';}
    }
  });
  host.addEventListener('change',event=>{if(event.target.id==='rtoSection'){section=event.target.value;render();}});
  document.querySelector('[data-research-scroll]')?.addEventListener('click',()=>{
    host.scrollIntoView({behavior:'smooth',block:'start'});
  });
  fetch('data/public/research_transparency.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw Error(`HTTP ${response.status}`);
    return response.json();
  }).then(data=>{report=data;render();}).catch(()=>{
    host.innerHTML='<h2 id="researchObservatoryTitle">Investigación y vigilancia tecnológica</h2><p>El diagnóstico de consultas no está disponible para la fotografía actual. Los datos principales siguen accesibles; no se muestran métricas sin comprobar.</p>';
  });
})();
