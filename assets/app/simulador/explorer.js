import {art,threatKind} from './cyber-art.js';
const paths={search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6',layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 9v6m0-10v1',expand:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',collapse:'M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6',plus:'M12 4v16M4 12h16',trash:'M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7',arrow:'M3 12h17m-7-7 7 7-7 7'};
export function uiIcon(k){return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(paths[k]||paths.arrow)+'"/></svg>';}
const normal=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const domains=[['all','Todos'],['network','Red'],['security','Seguridad'],['identity','Identidad'],['cloud','Cloud / apps'],['ops','Operaciones']];
export function domain(s){const n=normal(s.name),p=new Set(s.phases.flatMap(x=>x.path));if(/identidad|autentic|mfa|zero trust|ztna|vpn remota|802\.1x|directorio|nac/.test(n))return 'identity';if(/ataque|malware|dlp|ransomware|amenaza|cifrad|secreto|phishing|bloque|riesgo|seguridad|denegad|exposicion|ddos|restringid|waf|ndr|correo/.test(n))return 'security';if(/backup|respaldo|recuper|continuidad|reintentar|automatiz|fallo|redundan|monitor|latencia|sonda|cola|robot/.test(n))return 'ops';if(/wifi|wi-fi|campus|switch|wan|mpls|vlan|dns|dhcp|sede|fabric|5g|routing/.test(n))return 'network';if(/api|erp|cloud|saas|contenedor|aplicacion|web|virtual|balance/.test(n))return 'cloud';if(['soc','sensor','waf','scrub','mdr','intel','bas','paths'].some(x=>p.has(x)))return 'security';return 'network';}
export function createExplorer({scenarios,offers,available,binding,buildScenes,flow,chooseCase}){
 const $=id=>document.getElementById(id);let current='cases',filter='all',lastKey='';
 const compatible=s=>[...offers.values()].filter(available).map(o=>binding(o.id,s.id)).filter(Boolean);
 const pick=(s,featured=false)=>{const r=compatible(s),threat=r.some(x=>buildScenes(x).threat),b=document.createElement('button');b.type='button';b.className=featured?'quick-case':'browse-case';b.setAttribute('aria-pressed',String(flow.value===s.id));const k=threat?threatKind(s.id,'threat'):'flow';b.innerHTML='<span class="browse-art">'+art(k)+'</span><span class="browse-copy"><strong></strong><small></small></span><span class="browse-arrow">'+uiIcon('arrow')+'</span>';b.querySelector('strong').textContent=s.name;b.querySelector('small').textContent=r.length+' '+(r.length===1?'solución':'soluciones')+' · '+s.phases.length+' fases'+(threat?' · Attack':'');b.onclick=()=>chooseCase(s.id);return b;};
 const refresh=()=>{
  const q=normal($('caseQuery').value),region=$('region').value,key=JSON.stringify([region,flow.value,filter,q]);if(key===lastKey)return;lastKey=key;
  const ordered=[...scenarios].sort((a,b)=>a.name.localeCompare(b.name,'es')),matched=ordered.filter(s=>(filter==='all'||domain(s)===filter)&&normal([s.name,s.id,...s.phases.map(p=>p.name+' '+p.protocol+' '+p.detail),...compatible(s).map(r=>r.brand.name+' '+r.product)].join(' ')).includes(q));
  $('browseCases').replaceChildren(...matched.map(s=>pick(s)));$('caseResults').textContent=matched.length+' de '+scenarios.length+' casos';
  if(!matched.length){const p=document.createElement('p');p.className='browser-empty';p.textContent='No hay coincidencias. Cambia el filtro o la búsqueda.';$('browseCases').append(p);}
  const active=scenarios.find(s=>s.id===flow.value);$('solutionTitle').textContent=active?.name||'Soluciones compatibles';$('solutionCount').textContent=active?compatible(active).length+' soluciones disponibles':'Elige un caso para ver sus soluciones.';
  const featured=['private','endpoint','dlp','wifi'].map(id=>scenarios.find(s=>s.id===id)).filter(Boolean);$('quickCases').replaceChildren(...featured.map(s=>pick(s,true)));
  [...$('caseFilters').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 };
 for(const [id,label] of domains){const b=document.createElement('button');b.type='button';b.dataset.filter=id;b.textContent=label;b.onclick=()=>{filter=id;refresh();};$('caseFilters').append(b);}
 $('caseQuery').oninput=refresh;
 const tabs={cases:['tabCases','caseBrowser'],solutions:['tabSolutions','solutionBrowser'],portfolio:['tabPortfolio','portfolioBrowser']};
 function show(tab){current=tab;for(const [k,[bid,pid]] of Object.entries(tabs)){$(bid).setAttribute('aria-pressed',String(k===tab));$(pid).hidden=k!==tab;}refresh();document.dispatchEvent(new CustomEvent('atlas:explorer-tab',{detail:tab}));}
 for(const [k,[bid]] of Object.entries(tabs))$(bid).onclick=()=>show(k);
 return {show,refresh,focus(){if(current==='cases')$('caseQuery').focus({preventScroll:true});else if(current==='portfolio')$('query').focus({preventScroll:true});else $('tabSolutions').focus({preventScroll:true});}};
}
