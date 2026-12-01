import {casesFor} from './bindings.js';
import {mapView} from './network.js';
import {nodes,edges,zones,scenarios,edgeKey,renderMap,drawPacket} from './topology.js';
const $=id=>document.getElementById(id);
const element=(tag,text,cls)=>Object.assign(document.createElement(tag),{textContent:text??'',className:cls??''});
const featureLabels={
 SWG:'SWG · Filtrado de navegación web',CASB:'CASB · Control de aplicaciones cloud',
 ZTNA:'ZTNA · Acceso a aplicaciones privadas',DLP:'DLP · Prevención de fugas de datos',
 FWaaS:'FWaaS · Firewall como servicio',NAC:'NAC · Control de acceso a la red',
 NGFW:'NGFW · Firewall de nueva generación',SSO:'SSO · Inicio de sesión único',
 MFA:'MFA · Autenticación multifactor',ADC:'ADC · Entrega y balanceo de aplicaciones',
 'KMS/HSM':'KMS/HSM · Custodia y gestión de claves',NDR:'NDR · Detección y respuesta en red',
 SAST:'SAST · Análisis estático del código',RBI:'RBI · Aislamiento remoto del navegador'
};
const storeKey='westcon.atlas.v1';
function readState(){try{return JSON.parse(localStorage.getItem(storeKey))||{};}catch{return {};}}
const saved=readState();
async function start(){
 const response=await fetch('./catalog.json');
 if(!response.ok)throw Error('catalog');
 const {vendors,families}=await response.json();
 $('topologyCount').textContent=nodes.length+' nodos · '+edges.length+' enlaces';
 const offers=new Map();
 families.forEach((family,i)=>family.offers.forEach(entry=>{
  const id=family.id+'/'+entry.vendor;
  offers.set(id,{...entry,id,family,brand:vendors[entry.vendor],nodes:entry.nodes??family.nodes});
 }));
 for(const o of offers.values())o.cases=casesFor(o,scenarios);
 const region=$('region'),map=$('map'),ctx=$('context'),canvas=$('canvas'),traffic=$('traffic');
 region.value=saved.region==='PT'?'PT':'ES';
 const available=o=>o.brand.region.includes(region.value);
 const layers=new Set((Array.isArray(saved.layers)?saved.layers:[]).filter(id=>offers.has(id)&&available(offers.get(id))));
 let selected=[...layers].at(-1),node=null,running=typeof saved.running==='boolean'?saved.running:!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const placements=new Map();
 for(const id of layers){
  const valid=offers.get(id).nodes,old=saved.placements?.[id];
  const anchors=(Array.isArray(old)?old:[old]).filter(n=>valid.includes(n));
  placements.set(id,new Set(anchors.length?anchors:[valid[0]]));
 }
 let selectedAnchor=placements.get(selected)?.values().next().value;
 let phaseIndex=0,autoAdvance=false,phaseTimer;
 const stage=$('phase'),stageBar=$('stageBar');
 const flow=$('flow'),zone=$('zone');
 const assigned=new Map();
 for(const [sid,ids] of Object.entries(saved.routeOffers??{})){
  if(!Array.isArray(ids))continue;
  const valid=ids.filter(id=>offers.get(id)?.cases.some(c=>c.scenario.id===sid));
  if(valid.length)assigned.set(sid,new Set(valid));
 }
 let expanded=null;
 function binding(id,sid){return offers.get(id)?.cases.find(c=>c.scenario.id===sid);}
 function pinned(){
  return [...assigned].flatMap(([sid,ids])=>[...ids].filter(id=>available(offers.get(id))).map(id=>({sid,offer:offers.get(id),...binding(id,sid)})));
 }
 function routeEntries(){
  return pinned().filter(entry=>entry.sid===flow.value);
 }
 function applyCase(id,sid,fromDrop=false){
  if(!binding(id,sid)||!available(offers.get(id)))return;
  if(!assigned.has(sid))assigned.set(sid,new Set());
  assigned.get(sid).add(id);
  if(flow.value!==sid){flow.value=sid;flow.onchange();}
  selected=id;node=null;expanded=id;zone.value='';zoom();
  if(fromDrop){
   const route=binding(id,sid);
   phaseIndex=route.scenario.phases.findIndex(p=>p.path.some(n=>route.anchors.includes(n)));
   stage.value=String(phaseIndex);autoAdvance=false;
  }
  persist();catalog();render();
  $('placementStatus').textContent='Logo de '+offers.get(id).brand.name+' añadido en '+anchorLabels(binding(id,sid))+'.';
 }
 function anchorLabels(route){return route.anchors.map(id=>nodes.find(n=>n.id===id).label).join(' · ');}
 function removeCase(id){
  assigned.get(flow.value)?.delete(id);
  if(selected===id)selected=null;
  persist();catalog();render();
  $('placementStatus').textContent='Logo de '+offers.get(id).brand.name+' retirado de este caso.';
 }
 function renderPicker(){
  const picker=$('routePicker'),focused=document.activeElement?.dataset.pickerId;
  picker.replaceChildren();
  if(!flow.value){
   picker.append(element('p','Selecciona un caso arriba para ver qué fabricantes intervienen.'));
   return;
  }
  for(const offer of offers.values()){
   const route=binding(offer.id,flow.value);
   if(!route||!available(offer))continue;
   const added=assigned.get(flow.value)?.has(offer.id)??false;
   const card=element('div','','pick-card'),btn=element('button','','logo-toggle');
   btn.dataset.pickerId=offer.id;
   const mark=element('span','','mark'),img=element('img');img.src=offer.brand.logo;img.alt='';mark.append(img);
   const detail=element('span','','pick-detail');
   detail.append(element('strong',offer.brand.name),element('small',anchorLabels(route)));
   btn.append(mark,detail,element('span',added?'✓ Añadido':'+ Añadir','pick-action'));
   btn.setAttribute('aria-pressed',String(added));
   btn.setAttribute('aria-label',(added?'Retirar':'Añadir')+' logo de '+offer.brand.name+' en '+anchorLabels(route));
   btn.onclick=()=>added?removeCase(offer.id):applyCase(offer.id,flow.value);
   card.append(btn);
   if(added){
    const locate=element('button','Ver logo en el tapiz','locate');
    locate.onclick=()=>{
     zone.value=nodes.find(n=>n.id===route.anchors[0]).zone;zoom();
     map.scrollIntoView({block:'center'});map.querySelector('.vendor-badge[data-case="'+flow.value+'"][data-anchor="'+route.anchors[0]+'"][aria-label="'+offer.brand.name+' · '+offer.family.name+'"]')?.focus({preventScroll:true});
    };
    card.append(locate);
   }
   picker.append(card);
   if(focused===offer.id)btn.focus({preventScroll:true});
  }
  if(!picker.children.length)picker.append(element('p','Este caso no tiene fabricantes disponibles en el portfolio seleccionado.'));
 }
 function choose(id){
  expanded=expanded===id?null:id;
  catalog();render();
 }
 for(const s of [...scenarios].sort((a,b)=>a.name.localeCompare(b.name,'es')))flow.add(new Option(s.name,s.id));
 for(const z of zones)zone.add(new Option(z.name,z.id));
 function zoom(){
  const z=zones.find(z=>z.id===zone.value);
  map.setAttribute('viewBox',z?[z.x-4,z.y-4,374,312].join(' '):mapView);
  map.classList.toggle('zoomed',!!z);
 }
 zone.onchange=zoom;
 flow.onchange=()=>{
  $('placementStatus').textContent='';
  autoAdvance=false;phaseIndex=0;selected=null;node=null;zone.value='';zoom();
  const scenario=scenarios.find(s=>s.id===flow.value);
  stage.replaceChildren();
  scenario?.phases.forEach((p,i)=>stage.add(new Option((i+1)+' · '+p.name,String(i))));
  persist();catalog();render();
 };
 $('playPhases').onclick=()=>{
  autoAdvance=!autoAdvance;
  if(autoAdvance){
   const s=scenarios.find(item=>item.id===flow.value);
   if(phaseIndex===s.phases.length-1){phaseIndex=0;stage.value='0';}
   running=true;persist();
  }
  render();
 };
 stage.onchange=()=>{phaseIndex=Number(stage.value);render();};
 function step(delta){phaseIndex+=delta;stage.value=String(phaseIndex);render();}
 $('prevPhase').onclick=()=>step(-1);
 $('nextPhase').onclick=()=>step(1);
 const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify({region:region.value,routeOffers:Object.fromEntries([...assigned].map(([sid,ids])=>[sid,[...ids]])),route:flow.value,layers:[...layers],placements:Object.fromEntries([...placements].map(([id,set])=>[id,[...set]])),running}));}catch{}};
 const showContext=()=>{if(ctx.getBoundingClientRect().bottom>innerHeight||ctx.getBoundingClientRect().top<0)ctx.scrollIntoView({block:'nearest'});};
 function select(id,scroll=true,anchor=null){
  if(!offers.has(id)||!available(offers.get(id)))return;
  if(!anchor)anchor=placements.get(id)?.values().next().value??offers.get(id).nodes.find(n=>!zone.value||nodes.find(x=>x.id===n).zone===zone.value)??offers.get(id).nodes[0];
  if(!placements.has(id))placements.set(id,new Set());
  placements.get(id).add(anchor);selectedAnchor=anchor;
  flow.value='';
  if(zone.value&&!offers.get(id).nodes.some(n=>nodes.find(x=>x.id===n).zone===zone.value)){zone.value='';zoom();}
  layers.add(id);selected=id;node=null;persist();render();if(scroll)showContext();
 }
 function catalog(){
  const q=$('query').value.trim().toLocaleLowerCase('es'),nav=$('catalog');
  const open=new Set([...nav.querySelectorAll('details[open]')].map(e=>e.dataset.family));
  const first=!nav.children.length;
  nav.replaceChildren();
  for(const [i,f] of families.entries()){
   const matches=f.offers.map(o=>offers.get(f.id+'/'+o.vendor)).filter(o=>available(o)&&[f.name,o.brand.name,...o.features,...o.cases.flatMap(c=>[c.scenario.name,c.role])].join(' ').toLocaleLowerCase('es').includes(q));
   if(!matches.length)continue;
   const box=document.createElement('details');box.dataset.family=i;box.open=!!q||open.has(String(i))||(first&&i===0);
   const title=element('summary',f.name);title.append(element('small',String(matches.length)));box.append(title);
   for(const o of matches){
    const b=element('button','','offer');b.dataset.offer=o.id;b.title='Activar '+f.name+' de '+o.brand.name;
    const mark=element('span','','mark'),img=document.createElement('img');img.src=o.brand.logo;img.alt='';img.onerror=()=>mark.replaceChildren(o.brand.name.slice(0,3));mark.append(img);
    b.append(mark,element('span',o.brand.name),element('span','⠿','grip'));
    b.title='Elegir caso de uso de '+o.brand.name;
    b.setAttribute('aria-expanded',String(expanded===o.id));
    bindOffer(b,o.id,null);box.append(b);
    if(expanded===o.id){
     box.open=true;
     const choices=element('div','','case-picker');
     choices.append(element('strong','Casos de uso de '+o.brand.name));
     for(const c of o.cases){
      const already=assigned.get(c.scenario.id)?.has(o.id);
      const pick=element('button','','case-choice'),handle=element('span','','case-handle'),logo=element('img');
      logo.src=o.brand.logo;logo.alt='';logo.draggable=false;handle.append(logo);
      const caption=element('span');caption.append(element('strong',c.scenario.name),element('small',already?'✓ En el tapiz':'Arrastra el logo al tapiz'));
      pick.append(handle,caption);
      pick.title=c.product+' · '+c.role;
      pick.setAttribute('aria-pressed',String(assigned.get(c.scenario.id)?.has(o.id)&&flow.value===c.scenario.id));
      bindOffer(pick,o.id,c.scenario.id);
      
      choices.append(pick);
     }
     box.append(choices);
    }
   }
   nav.append(box);
  }
  if(!nav.children.length)nav.append(element('p','Sin coincidencias.'));
 }
 function bindOffer(button,id,caseId){
  let origin=null,ghost=null,dock=null,suppressClick=false;
  function reset(){
   ghost?.remove();dock?.remove();dock=null;ghost=null;origin=null;canvas.classList.remove('dragging');
   map.querySelectorAll('.drop-preview').forEach(el=>el.classList.remove('drop-preview'));
  }
  button.ondragstart=e=>e.preventDefault();
  button.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   origin={x:e.clientX,y:e.clientY};suppressClick=false;
   button.setPointerCapture(e.pointerId);
  };
  button.onpointermove=e=>{
   if(!origin)return;
   if(!ghost&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>6){
    ghost=element('span','','drag-label');
    const img=element('img');img.src=offers.get(id).brand.logo;img.alt='';ghost.append(img,element('span',offers.get(id).brand.name));
    document.body.append(ghost);canvas.classList.add('dragging');suppressClick=true;
    const route=binding(id,caseId??flow.value);
    if(route){
     for(const anchor of route.anchors)map.querySelector('.node[data-id="'+anchor+'"]')?.classList.add('drop-preview');
     const bounds=canvas.getBoundingClientRect();
     if(bounds.top>innerHeight-80||bounds.bottom<80||innerWidth<=720){
      dock=element('div','','canvas-dock');dock.append(element('strong','Soltar en el tapiz'),element('span',route.scenario.name+' · '+anchorLabels(route)));document.body.append(dock);
     }
    }
   }
   if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}
  };
  button.onpointerup=e=>{
   const target=document.elementFromPoint(e.clientX,e.clientY);
   const dropped=ghost&&(canvas.contains(target)||dock?.contains(target));
   reset();
   if(dropped){
    const sid=caseId??flow.value;
    if(binding(id,sid)){applyCase(id,sid,true);
     const anchor=binding(id,sid).anchors[0];
     map.querySelector('.vendor-badge[data-case="'+sid+'"][data-anchor="'+anchor+'"]')?.scrollIntoView({block:"center",inline:"nearest"});}
    else{expanded=id;catalog();render();}
   }
  };
  button.onpointercancel=reset;
  button.onlostpointercapture=reset;
  button.onclick=e=>{if(!suppressClick||e.detail===0){if(caseId)applyCase(id,caseId);else choose(id);}suppressClick=false;};
 }
 function inspectNode(id){node=id;selected=null;render();showContext();}
 function drawLogos(){
  map.querySelector('.brands')?.remove();
  const ns='http://www.w3.org/2000/svg';
  function svgEl(tag,attrs){
   const el=document.createElementNS(ns,tag);
   for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
   return el;
  }
  const group=svgEl('g',{class:'brands'}),bins=new Map();
  const entries=[...pinned(),...[...layers].map(id=>({offer:offers.get(id),anchors:placements.get(id)}))];
  for(const {offer,anchors,sid} of entries){
   for(const anchor of anchors){
    if(!bins.has(anchor))bins.set(anchor,[]);
    bins.get(anchor).push({offer,sid});
   }
  }
  for(const [anchor,items] of bins){
   const n=nodes.find(n=>n.id===anchor);
   items.forEach(({offer:o,sid},i)=>{
    const col=i%3,row=Math.floor(i/3),x=n.x+(col-(Math.min(items.length,3)-1)/2)*33,y=n.y+11-row*18;
    const badge=svgEl('g',{class:'vendor-badge','data-case':sid??'','data-anchor':anchor,transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':o.brand.name+' · '+o.family.name});
    const title=svgEl('title',{});title.textContent=o.brand.name+' · '+(sid?binding(o.id,sid).scenario.name:o.family.name);
    badge.append(title,svgEl('rect',{x:-17,y:-9,width:34,height:17,rx:4}),svgEl('image',{href:o.brand.logo,x:-15,y:-8,width:30,height:14}));
    badge.onclick=()=>{if(sid){applyCase(o.id,sid);showContext();}else select(o.id,true,anchor);};badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();badge.onclick();}};
    group.append(badge);
   });
  }
  map.append(group);
 }
 function render(){
  const scenario=scenarios.find(s=>s.id===flow.value);
  const phase=scenario?.phases[phaseIndex];
  const allHops=new Set(scenario?.phases.flatMap(p=>p.path.slice(1).map((b,i)=>edgeKey(p.path[i],b))));
  const steps=new Map(phase?.path.slice(1).map((b,i)=>[edgeKey(phase.path[i],b),b]));
  const current=offers.get(selected),ids=new Set(phase?phase.path:node?[node]:[...layers].flatMap(id=>offers.get(id).nodes));
  clearTimeout(phaseTimer);
  if(!phase)autoAdvance=false;
  stageBar.hidden=!phase;
  if(phase){
   $('playPhases').textContent=autoAdvance?'Detener secuencia':'Reproducir fases';
   $('playPhases').setAttribute('aria-pressed',String(autoAdvance));
   if(autoAdvance&&running)phaseTimer=setTimeout(()=>{
    if(phaseIndex+1===scenario.phases.length){autoAdvance=false;render();}
    else step(1);
   },Math.max(5000,phase.path.length*800+1000));
   $('prevPhase').disabled=phaseIndex===0;
   $('nextPhase').disabled=phaseIndex===scenario.phases.length-1;
   $('stageDetail').textContent=phase.plane+' · '+phase.protocol+' · '+phase.detail;
  }
  map.querySelectorAll('.node').forEach(el=>{el.classList.toggle('on',ids.has(el.dataset.id));el.classList.toggle('inactive',!!ids.size&&!ids.has(el.dataset.id));});
  map.querySelectorAll('.link').forEach(el=>{const {from,to}=el.dataset;
   el.classList.toggle('route-hop',allHops.has(edgeKey(from,to)));
   const dest=steps.get(edgeKey(from,to)),on=scenario?!!dest:ids.has(from)&&ids.has(to);
   const motion=el.querySelector('animateMotion');motion.setAttribute('keyPoints',dest===from?'1;0':'0;1');motion.setAttribute('keyTimes','0;1');motion.setAttribute('calcMode','linear');el.classList.toggle('on',on);el.classList.toggle('muted-link',!!ids.size&&!on);el.querySelector('circle').style.display=running&&!phase&&(!ids.size||on)?'':'none';});
  drawPacket(map,phase?.path,running);
  drawLogos();
  renderPicker();
  traffic.setAttribute('aria-pressed',String(running));
  running?map.unpauseAnimations():map.pauseAnimations();
  const active=flow.value?new Set(routeEntries().map(e=>e.offer.id)):layers;
  const count=map.querySelectorAll('.vendor-badge').length;
  $('activeCount').textContent=count+(count===1?' logo en el tapiz':' logos en el tapiz');
  const list=$('activeList');list.replaceChildren();
  for(const id of active){const o=offers.get(id),b=element('button',o.family.name+' · '+o.brand.name);b.setAttribute('aria-pressed',String(id===selected));b.onclick=()=>{if(flow.value){selected=id;node=null;render();showContext();}else select(id);};list.append(b);}
  document.querySelectorAll('.offer').forEach(b=>{b.classList.toggle('selected',b.dataset.offer===selected);b.setAttribute('aria-pressed',String(active.has(b.dataset.offer)));});
  ctx.replaceChildren();
  if(scenario){
   ctx.append(element('div','RECORRIDO SIMULADO','eyebrow'),element('h3',scenario.name),element('p',phase.path.map(id=>nodes.find(n=>n.id===id).label).join(' → ')));
   if(node)ctx.append(element('p','Equipo seleccionado · '+nodes.find(n=>n.id===node).label));
   for(const {offer,anchors,product,role,source:documentation} of routeEntries()){
    const points=nodes.filter(n=>anchors.includes(n.id)).map(n=>n.label);
    const line=element('div','','route-provider');
    line.append(element('strong',offer.brand.name+' · '+product),element('span',role),element('span','Interviene en '+points.join(' · ')));
    const source=element('a','Documentación del producto');source.href=documentation;source.target='_blank';source.rel='noopener noreferrer';
    const remove=element('button','Retirar de este caso');
    remove.onclick=()=>removeCase(offer.id);
    line.append(source);
    if(offer.slide){
     const slide=element('a','Presentación corporativa · pág. '+offer.slide);
     slide.href='https://ivanderodrigo.github.io/presentaciones/assets/source-slides/corporate/slide-'+String(offer.slide).padStart(2,'0')+'.png';
     slide.target='_blank';slide.rel='noopener noreferrer';line.append(slide);
    }
    line.append(remove);ctx.append(line);
   }
   if(!routeEntries().length)ctx.append(element('p','Elige un fabricante en «Añade logos al recorrido» para ver aquí su función y su documentación.'));
   const choices=element('div','','nodeoffers');
   for(const o of offers.values()){
    const c=binding(o.id,flow.value);
    if(!node||!available(o)||!c||active.has(o.id)||!c.anchors.includes(node))continue;
    const b=element('button',o.brand.name+' · '+o.family.name);b.onclick=()=>applyCase(o.id,flow.value);choices.append(b);
   }
   ctx.append(choices);
  }else if(current){
   ctx.append(element('div',current.brand.brand+' · '+current.brand.region,'eyebrow'),element('h3',current.family.name+' · '+current.brand.name),element('p',current.family.description));
   const ul=element('ul');for(const f of current.features)ul.append(element('li',featureLabels[f]??f));ctx.append(ul);
   ctx.append(element('p','Zona simulada · '+nodes.filter(n=>current.nodes.includes(n.id)).map(n=>n.label).join(', ')));
   const actions=element('div','','actions'),remove=element('button','Retirar de este equipo'),source=element('a','Ficha del fabricante');
   source.href=current.source??current.brand.source;source.target='_blank';source.rel='noopener noreferrer';
   const locations=element('div','','nodeoffers');
   for(const n of nodes.filter(n=>current.nodes.includes(n.id))){
    const present=placements.get(selected).has(n.id);
    const button=element('button',(present?'✓ ':'+ ')+n.label);
    button.title=present?'Seleccionar esta ubicación':'Añadir también a este equipo';
    button.setAttribute('aria-pressed',String(n.id===selectedAnchor));
    button.onclick=()=>select(current.id,false,n.id);locations.append(button);
   }
   ctx.append(element('h4','Ubicaciones en el tapiz'),locations);
   remove.onclick=()=>{
    const set=placements.get(selected);set.delete(selectedAnchor);
    if(!set.size){placements.delete(selected);layers.delete(selected);selected=[...layers].at(-1);}
    selectedAnchor=placements.get(selected)?.values().next().value;persist();render();
   };
   actions.append(remove,source);ctx.append(actions);
  }else if(node){
   ctx.append(element('div','INSPECTOR DE NODO','eyebrow'),element('h3',nodes.find(n=>n.id===node).label),element('p','Soluciones aplicables a este punto del escenario.'));
   const box=element('div','','nodeoffers');for(const o of offers.values()){if(!available(o)||!o.nodes.includes(node))continue;const b=element('button',o.family.name+' · '+o.brand.name);b.onclick=()=>{expanded=o.id;catalog();render();$('catalog').scrollIntoView({block:'nearest'});};box.append(b);}ctx.append(box);
  }else ctx.append(element('div','INSPECTOR','eyebrow'),element('h3','Activa una solución'),element('p','Abre un fabricante y elige su caso de uso. Puedes pulsar el caso o arrastrarlo al tapiz para situar sus logos en el recorrido.'));
 }
 renderMap(map,inspectNode);
 region.onchange=()=>{$('placementStatus').textContent='';for(const id of layers)if(!available(offers.get(id))){layers.delete(id);placements.delete(id);}if(!layers.has(selected)){selected=[...layers].at(-1);selectedAnchor=placements.get(selected)?.values().next().value;}catalog();render();persist();};
 $('query').oninput=()=>{catalog();render();};
 traffic.onclick=()=>{running=!running;persist();render();};
 if(scenarios.some(s=>s.id===saved.route)||(!('route' in saved)&&!layers.size)){flow.value=saved.route??'guest';flow.onchange();}else{catalog();render();}
}
start().catch(()=>{$('context').textContent='No se ha podido cargar el simulador. Recarga la página para volver a intentarlo.';});
