import {consoleButton,openLab,buildScenes} from './console.js?v=20261203';
import {createSession} from './sessions.js';
import {createCamera} from './camera.js';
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
const session=createSession($('sessionButton'));
const storeKey='westcon.atlas.v2.'+session.profile;
function readState(){try{return JSON.parse(sessionStorage.getItem(storeKey))||{};}catch{return {};}}
const saved=session.initialState()||readState();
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
 for(const o of offers.values())o.cases=casesFor(o,scenarios).map(c=>({...c,brand:o.brand,offerId:o.id}));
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
 let phaseIndex=0,autoAdvance=false,phaseTimer,simMode='flow';
 const stage=$('phase'),stageBar=$('stageBar');
 const flow=$('flow'),zone=$('zone');
 const assigned=new Map();
 for(const [sid,ids] of Object.entries(saved.routeOffers??{})){
  if(!Array.isArray(ids))continue;
  const valid=ids.filter(id=>offers.get(id)?.cases.some(c=>c.scenario.id===sid));
  if(valid.length)assigned.set(sid,new Set(valid));
 }
 const sceneCases=new Map();
 const palette=['#78f3cb','#ecb26c','#b9a2ff','#70caff','#ff93b9','#d0df76'];
 function addScene(sid,index=0){
  const scenario=scenarios.find(item=>item.id===sid);
  if(!scenario||sceneCases.has(sid))return;
  const used=new Set([...sceneCases.values()].map(item=>item.color));
  const color=palette.find(color=>!used.has(color))??palette[sceneCases.size%palette.length];
  sceneCases.set(sid,{scenario,color,index:scenario.phases[index]?Number(index):0});
 }
 if(Array.isArray(saved.composition)){
  for(const entry of saved.composition)if(entry)addScene(entry.sid,entry.index);
 }else{
  for(const sid of assigned.keys())addScene(sid,sid===saved.route?saved.phaseIndex:0);
 }
 function visibleCases(){return flow.value?[...sceneCases.values()]:[];}
 function removeScene(sid){
  sceneCases.delete(sid);assigned.delete(sid);
  if(flow.value===sid){flow.value=[...sceneCases.keys()].at(-1)??'';flow.onchange();}
  else{persist();catalog();render();}
 }
 function renderCases(){
  const strip=$('caseStrip');strip.replaceChildren();
  for(const [sid,{scenario,color}] of sceneCases){
   const chip=element('div','','scene-chip');chip.style.setProperty('--case-color',color);
   const pick=element('button',scenario.name),remove=element('button','×');
   pick.setAttribute('aria-pressed',String(sid===flow.value));
   pick.onclick=()=>{flow.value=sid;flow.onchange();};
   remove.setAttribute('aria-label','Quitar caso '+scenario.name);remove.onclick=()=>removeScene(sid);
   chip.append(pick);
   for(const id of assigned.get(sid)??[]){
    const o=offers.get(id);if(!available(o))continue;
    const unpin=element('button','','unpin'),img=element('img');img.src=o.brand.logo;img.alt='';
    unpin.setAttribute('aria-label','Retirar '+o.brand.name+' del caso '+scenario.name);unpin.title=unpin.getAttribute('aria-label');
    unpin.append(img,element('span','×'));unpin.onclick=()=>removeCase(id,sid);chip.append(unpin);
   }
   chip.append(remove);strip.append(chip);
  }
  $('emptyScene').disabled=!sceneCases.size&&!layers.size&&!pinned().length;
 }
 let expanded=null;
 function binding(id,sid){return offers.get(id)?.cases.find(c=>c.scenario.id===sid);}
 function pinned(){
  return [...assigned].flatMap(([sid,ids])=>[...ids].filter(id=>available(offers.get(id))).map(id=>({sid,offer:offers.get(id),...binding(id,sid)})));
 }
 function routeEntries(){
  return pinned().filter(entry=>entry.sid===flow.value);
 }
 function bestPhase(route){
  const scores=route.scenario.phases.map(p=>{
   const hits=route.anchors.filter(id=>p.path.includes(id)).length;
   return hits?hits*10+Number(p.plane==='Datos')*2+Number(p.path.length>1):-1;
  });
  return scores.indexOf(Math.max(...scores));
 }
 function applyCase(id,sid){
  if(!binding(id,sid)||!available(offers.get(id)))return;
  if(!assigned.has(sid))assigned.set(sid,new Set());
  assigned.get(sid).add(id);
  if(flow.value!==sid){flow.value=sid;flow.onchange();}
  selected=id;node=null;expanded=id;zone.value='';zoom();
  {
   const route=binding(id,sid);
   phaseIndex=bestPhase(route);
   stage.value=String(phaseIndex);autoAdvance=false;
  }
  persist();catalog();render();
  bringScene();
  $('placementStatus').textContent='Logo de '+offers.get(id).brand.name+' añadido en '+anchorLabels(binding(id,sid))+'.';
 }
 function anchorLabels(route){return route.anchors.map(id=>nodes.find(n=>n.id===id).label).join(' · ');}
 function removeCase(id,sid=flow.value){
  assigned.get(sid)?.delete(id);
  if(selected===id)selected=null;
  persist();catalog();render();
  $('placementStatus').textContent='Logo de '+offers.get(id).brand.name+' retirado de este caso.';
 }
 function coverageCard(route){
  const card=element('details','','coverage-card');
  card.append(element('summary','Cobertura de '+route.product));
  card.append(element('p',route.role),element('strong','Dónde interviene'),element('p',anchorLabels(route)));
  const steps=element('ol');
  for(const phase of route.scenario.phases.filter(p=>p.path.some(id=>route.anchors.includes(id)))){
   const row=element('li');
   row.append(element('strong',phase.name+' · '+phase.protocol),element('p',phase.detail));
   steps.append(row);
  }
  card.append(element('strong','Intervención por fase'),steps,element('strong','Resultado del escenario'),element('p',route.scenario.phases.at(-1).detail));
  const link=element('a','Documentación de '+route.product);link.href=route.source;link.target='_blank';link.rel='noopener noreferrer';card.append(link,consoleButton(route,anchorLabels(route)));
  return card;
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
   card.append(btn,coverageCard(route));
   if(added){
    const locate=element('button','Ver logo en el tapiz','locate');
    locate.onclick=()=>{
     applyCase(offer.id,flow.value);reveal(offer.id,flow.value);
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
 const panel=map.closest('.panel'),catalogPanel=$('sideCatalog'),head=panel.querySelector('.scene-head');
 function toggleCatalog(open){
  catalogPanel.classList.toggle('catalog-open',open);
  $('openCatalog').setAttribute('aria-expanded',String(open));
 }
 $('openCatalog').onclick=()=>{toggleCatalog(!catalogPanel.classList.contains('catalog-open'));if(catalogPanel.classList.contains('catalog-open'))$('query').focus({preventScroll:true});};
 $('closeCatalog').onclick=()=>{toggleCatalog(false);$('openCatalog').focus();};
 function expand(on){
  panel.classList.toggle('expanded-scene',on);document.body.classList.toggle('scene-mode',on);
  $('expandScene').setAttribute('aria-pressed',String(on));$('expandScene').textContent=on?'Reducir':'Ampliar';
 }
 $('expandScene').onclick=()=>expand(!panel.classList.contains('expanded-scene'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(catalogPanel.classList.contains('catalog-open'))toggleCatalog(false);else expand(false);}});
 const camera=createCamera(map,{hand:$('hand'),closer:$('closer'),farther:$('farther'),percentage:$('percentage')});
 function zoom(force=false){
  const z=zones.find(z=>z.id===zone.value);
  const phase=scenarios.find(item=>item.id===flow.value)?.phases[phaseIndex];
  let view=mapView;
  if(z)view=[z.x-5,z.y-5,376,314].join(' ');
  else if(phase&&!zone.value){
   const activeIds=new Set(visibleCases().flatMap(c=>c.scenario.phases[c.index].path));
   const activeNodes=nodes.filter(n=>activeIds.has(n.id));
   const xs=activeNodes.map(n=>n.x),ys=activeNodes.map(n=>n.y);
   const left=Math.min(...xs)-78,top=Math.min(...ys)-54;
   view=[left,top,Math.max(...xs)+78-left,Math.max(...ys)+64-top].join(' ');
  }
  camera.fit(view,force===true);
 }
 zone.onchange=zoom;
 function bringScene(){
  toggleCatalog(false);$('settings').open=false;
  const r=head.getBoundingClientRect();
  if(r.top<0||r.top>innerHeight*.28)head.scrollIntoView({block:'start'});
 }
 $('refit').onclick=()=>{zone.value='';zoom(true);bringScene();};
 $('fitCamera').onclick=$('refit').onclick;
 flow.onchange=e=>{
  addScene(flow.value);
  $('placementStatus').textContent='';
  autoAdvance=false;simMode='flow';if(flow.value)running=false;phaseIndex=sceneCases.get(flow.value)?.index??0;selected=null;node=null;zone.value='';zoom();
  const scenario=scenarios.find(s=>s.id===flow.value);
  stage.replaceChildren();
  scenario?.phases.forEach((p,i)=>stage.add(new Option((i+1)+' · '+p.name,String(i))));
  stage.value=String(phaseIndex);persist();catalog();render();if(e?.isTrusted)bringScene();
 };
 function setMode(mode){simMode=mode;autoAdvance=false;running=false;render();persist();}
 document.addEventListener('atlas:lab-open',()=>{if(running||autoAdvance){autoAdvance=false;running=false;render();persist();}});
 $('modeFlow').onclick=()=>setMode('flow');
 $('modeAttack').onclick=()=>setMode('threat');
 $('modeFailure').onclick=()=>setMode('config');
 function labChoices(mode){return [...offers.values()].filter(available).map(o=>binding(o.id,flow.value)).filter(Boolean).filter(r=>!!buildScenes(r)[mode]).sort((a,b)=>Number(assigned.get(flow.value)?.has(b.offerId))-Number(assigned.get(flow.value)?.has(a.offerId))||a.product.localeCompare(b.product,'es'));}
 function updateSimBar(scenario){
  $('simCaseTitle').textContent=scenario.name;
  const hasAttack=labChoices('threat').length>0;
  $('modeAttack').disabled=!hasAttack;$('modeAttack').title=hasAttack?'':'No hay una escena de ataque aplicable a este caso';
  if(simMode==='threat'&&!hasAttack)simMode='flow';
  for(const [id,mode] of [['modeFlow','flow'],['modeAttack','threat'],['modeFailure','config']])$(id).setAttribute('aria-pressed',String(simMode===mode));
  const useFlow=simMode==='flow',product=$('labProduct');
  stageBar.querySelector('.phaseControls').hidden=!useFlow;$('labPicker').hidden=useFlow;$('stageDetail').hidden=!useFlow;
  if(!useFlow){
   const choices=labChoices(simMode),signature=choices.map(r=>r.offerId+':'+!!assigned.get(flow.value)?.has(r.offerId)).join('|'),old=product.value;
   if(product.dataset.signature!==signature){product.replaceChildren(...choices.map(r=>new Option(r.brand.name+' · '+r.product+(assigned.get(flow.value)?.has(r.offerId)?' ✓':''),r.offerId)));product.dataset.signature=signature;if(choices.some(r=>r.offerId===old))product.value=old;}
   $('launchMode').disabled=!choices.length;$('labHint').textContent=choices.length?'Recreación independiente del recorrido':'No existe una escena aplicable.';
  }
 }
 $('launchMode').onclick=()=>{const r=binding($('labProduct').value,flow.value);if(r&&buildScenes(r)[simMode])openLab(r,anchorLabels(r),$('launchMode'),simMode);};
 $('playPhases').onclick=()=>{const s=scenarios.find(item=>item.id===flow.value);if(!s)return;if(phaseIndex===s.phases.length-1&&!running){phaseIndex=0;stage.value='0';}simMode='flow';autoAdvance=true;running=true;persist();render();};
 $('pausePhases').onclick=()=>{autoAdvance=false;running=false;clearTimeout(phaseTimer);render();persist();};
 $('stopPhases').onclick=()=>{autoAdvance=false;running=false;phaseIndex=0;stage.value='0';render();persist();};
 stage.onchange=()=>{phaseIndex=Number(stage.value);autoAdvance=false;running=false;render();persist();};
 function step(delta){const s=scenarios.find(item=>item.id===flow.value);if(!s)return;phaseIndex=Math.max(0,Math.min(s.phases.length-1,phaseIndex+delta));stage.value=String(phaseIndex);render();persist();}
 $('prevPhase').onclick=()=>{autoAdvance=false;running=false;step(-1);};
 $('nextPhase').onclick=()=>{autoAdvance=false;running=false;step(1);};
 const snapshot=()=>({region:region.value,routeOffers:Object.fromEntries([...assigned].map(([sid,ids])=>[sid,[...ids]])),route:flow.value,phaseIndex,composition:[...sceneCases].map(([sid,c])=>({sid,index:sid===flow.value?phaseIndex:c.index})),layers:[...layers],placements:Object.fromEntries([...placements].map(([id,set])=>[id,[...set]])),running});
 const persist=()=>{const state=snapshot();try{sessionStorage.setItem(storeKey,JSON.stringify(state));}catch{}session.publish(state);};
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
    if(expanded===o.id||q){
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
      
      choices.append(pick,coverageCard(c));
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
    if(binding(id,sid)){applyCase(id,sid);
     reveal(id,sid);}
    else{expanded=id;catalog();render();}
   }
  };
  button.onpointercancel=reset;
  button.onlostpointercapture=reset;
  button.onclick=e=>{if(!suppressClick||e.detail===0){if(caseId)applyCase(id,caseId);else choose(id);}suppressClick=false;};
 }
 function inspectNode(id){node=id;selected=null;render();showContext();}
 function reveal(id,sid){
  const badge=[...map.querySelectorAll('.vendor-badge')].find(el=>el.dataset.case===sid&&el.dataset.offer===id);
  bringScene();badge?.focus({preventScroll:true});
 }
 function drawLogos(phase){
  map.querySelector('.brands')?.remove();
  const ns='http://www.w3.org/2000/svg';
  function svgEl(tag,attrs){
   const el=document.createElementNS(ns,tag);
   for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
   return el;
  }
  const group=svgEl('g',{class:'brands'}),bins=new Map();
  const entries=phase?pinned().filter(e=>sceneCases.has(e.sid)):[...pinned(),...[...layers].map(id=>({offer:offers.get(id),anchors:placements.get(id)}))];
  for(const entry of entries){
   for(const anchor of entry.anchors){
    const viewing=(phase?entry.scenario.phases[sceneCases.get(entry.sid).index]:null)??entry.scenario?.phases.find(p=>p.path.length>1&&p.path.includes(anchor));
    const route=viewing?.path??[anchor],i=route.indexOf(anchor);
    if(i===-1)continue;
    const peer=route[i+1]??route[i-1];
    const key=peer?edgeKey(anchor,peer):anchor;
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({...entry,anchor,peer});
   }
  }
  for(const items of bins.values()){
   const first=items[0],wire=first.peer?map.querySelector('.link[data-from="'+first.anchor+'"][data-to="'+first.peer+'"] path,.link[data-from="'+first.peer+'"][data-to="'+first.anchor+'"] path'):null;
   const length=wire?.getTotalLength();
   items.sort((a,b)=>Number(a.anchor!==wire?.parentNode.dataset.from)-Number(b.anchor!==wire?.parentNode.dataset.from));
   items.forEach(({offer:o,sid,anchor},i)=>{
    const nodePoint=nodes.find(n=>n.id===anchor);
    const fraction=items.length===1?(wire?.parentNode.dataset.from===anchor?0.28:0.72):(i+1)/(items.length+1);
    const {x,y}=wire?wire.getPointAtLength(length*fraction):nodePoint;
    const badge=svgEl('g',{class:'vendor-badge','data-offer':o.id,'data-case':sid??'','data-anchor':anchor,transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':o.brand.name+' · '+o.family.name});
    const title=svgEl('title',{});title.textContent=o.brand.name+' · '+(sid?binding(o.id,sid).scenario.name:o.family.name);
    badge.append(title,svgEl('rect',{x:-17,y:-9,width:34,height:17,rx:4}),svgEl('image',{href:o.brand.logo,x:-15,y:-8,width:30,height:14}));
    badge.onclick=()=>{if(sid){applyCase(o.id,sid);showContext();}else select(o.id,true,anchor);};badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();badge.onclick();}};
    if(sid){
     badge.oncontextmenu=e=>{e.preventDefault();const route=binding(o.id,sid);openLab(route,anchorLabels(route),badge);};
     title.textContent+=' · Clic secundario para abrir la consola';
    }
    group.append(badge);
   });
  }
  map.append(group);
 }
 function render(){
  const scenario=scenarios.find(s=>s.id===flow.value);
  const phase=scenario?.phases[phaseIndex];
  if(scenario&&sceneCases.has(flow.value))sceneCases.get(flow.value).index=phaseIndex;
  const visible=visibleCases();
  const allHops=new Set(scenario?.phases.flatMap(p=>p.path.slice(1).map((b,i)=>edgeKey(p.path[i],b))));
  const steps=new Map(),routeNodes=new Set();
  for(const c of visible){
   const path=c.scenario.phases[c.index].path;
   path.forEach((id,i)=>{routeNodes.add(id);if(i){
    const key=edgeKey(path[i-1],id),colors=steps.get(key)?.colors??[];
    if(!colors.includes(c.color))colors.push(c.color);
    steps.set(key,{dest:id,colors});
   }});
  }
  const current=offers.get(selected),ids=phase?routeNodes:new Set(node?[node]:[...layers].flatMap(id=>offers.get(id).nodes));
  clearTimeout(phaseTimer);
  if(!phase)autoAdvance=false;
  stageBar.hidden=!phase;traffic.hidden=!!phase;
  if(phase){
   updateSimBar(scenario);
   $('playPhases').disabled=autoAdvance;$('pausePhases').disabled=!running;$('stopPhases').disabled=!running&&!phaseIndex;
   $('flowProgress').textContent=(phaseIndex+1)+' / '+scenario.phases.length;
   if(autoAdvance&&running)phaseTimer=setTimeout(()=>{
    if(phaseIndex+1===scenario.phases.length){autoAdvance=false;running=false;render();persist();}
    else step(1);
   },Math.max(5000,phase.path.length*800+1000));
   $('prevPhase').disabled=phaseIndex===0;
   $('nextPhase').disabled=phaseIndex===scenario.phases.length-1;
   $('stageDetail').textContent=phase.plane+' · '+phase.protocol+' · '+phase.detail;
  }
  map.querySelectorAll('.node').forEach(el=>{el.classList.toggle('on',ids.has(el.dataset.id));el.classList.toggle('inactive',!!ids.size&&!ids.has(el.dataset.id));});
  map.querySelectorAll('.link').forEach(el=>{const {from,to}=el.dataset;
   el.classList.toggle('route-hop',allHops.has(edgeKey(from,to)));
   const segment=steps.get(edgeKey(from,to)),dest=segment?.dest;const wire=el.querySelector('path');wire.style.stroke=segment?.colors[0]??'';
   el.querySelectorAll('.shared-wire').forEach(w=>w.remove());
   segment?.colors.slice(1).forEach((color,i)=>{
    const overlay=wire.cloneNode(false);overlay.removeAttribute('id');overlay.setAttribute('class','shared-wire');
    overlay.style.stroke=color;overlay.style.strokeDasharray='8 '+(8*(segment.colors.length-1));overlay.style.strokeDashoffset=String(-8*(i+1));el.append(overlay);
   });const on=scenario?!!dest:ids.has(from)&&ids.has(to);
   const motion=el.querySelector('animateMotion');motion.setAttribute('keyPoints',dest===from?'1;0':'0;1');motion.setAttribute('keyTimes','0;1');motion.setAttribute('calcMode','linear');el.classList.toggle('on',on);el.classList.toggle('muted-link',!!ids.size&&!on);el.querySelector('circle').style.display=running&&!phase&&(!ids.size||on)?'':'none';});
  map.querySelectorAll('.flow-packet').forEach(p=>p.remove());
  for(const c of visible)drawPacket(map,c.scenario.phases[c.index].path,running,c.color);
  renderCases();
  zoom();drawLogos(phase);
  renderPicker();
  traffic.setAttribute('aria-pressed',String(running));
  running?map.unpauseAnimations():map.pauseAnimations();
  const active=flow.value?new Set(routeEntries().map(e=>e.offer.id)):layers;
  const count=map.querySelectorAll('.vendor-badge').length;
  $('activeCount').textContent=count+(count===1?' logo en el tapiz':' logos en el tapiz');
  const list=$('activeList');list.replaceChildren();
  for(const {offer,sid,scenario} of pinned()){
   const group=element('div','','pin-item'),pick=element('button',offer.brand.name+' · '+scenario.name),remove=element('button','×');
   pick.setAttribute('aria-pressed',String(selected===offer.id&&flow.value===sid));
   pick.onclick=()=>{applyCase(offer.id,sid);reveal(offer.id,sid);};
   remove.setAttribute('aria-label','Quitar '+offer.brand.name+' de '+scenario.name);remove.onclick=()=>removeCase(offer.id,sid);
   group.append(pick,remove);list.append(group);
  }
  for(const id of layers){
   const o=offers.get(id),b=element('button',o.brand.name+' · Vista global');b.onclick=()=>select(id);list.append(b);
  }
  $('clearCase').disabled=!routeEntries().length;
  $('clearAll').disabled=!sceneCases.size&&!pinned().length&&!layers.size;
  if(!list.children.length)list.append(element('small','Aún no has añadido fabricantes.'));
  document.querySelectorAll('button.offer').forEach(b=>{b.classList.toggle('selected',b.dataset.offer===selected);b.setAttribute('aria-pressed',String(active.has(b.dataset.offer)));});
  ctx.replaceChildren();
  if(scenario){
   ctx.append(element('div','INSPECTOR DEL CASO','eyebrow'),element('h3',scenario.name),element('p',phase.path.map(id=>nodes.find(n=>n.id===id).label).join(' → ')));
   if(node)ctx.append(element('p','Equipo seleccionado · '+nodes.find(n=>n.id===node).label));
   for(const {offer,anchors,product,role,source:documentation} of routeEntries()){
    const points=nodes.filter(n=>anchors.includes(n.id)).map(n=>n.label);
    const line=element('div','','route-provider');
    line.append(element('strong',offer.brand.name+' · '+product),element('span',role),element('span','Interviene en '+points.join(' · ')));
    const source=element('a','Documentación del producto');source.href=documentation;source.target='_blank';source.rel='noopener noreferrer';
    const remove=element('button','Retirar de este caso');
    remove.onclick=()=>removeCase(offer.id);
    line.append(consoleButton(binding(offer.id,flow.value),points.join(" · ")),coverageCard(binding(offer.id,flow.value)),source);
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
 function clearPins(all){
  if(all){
   for(const {sid,offer} of pinned())assigned.get(sid).delete(offer.id);
   sceneCases.clear();layers.clear();placements.clear();flow.value='';flow.onchange();
  }
  else for(const {offer} of routeEntries())assigned.get(flow.value).delete(offer.id);
  selected=null;node=null;selectedAnchor=null;persist();catalog();render();
  $('placementStatus').textContent=all?'Tapiz limpio.':'Fabricantes retirados de este caso.';
 }
 $('emptyScene').onclick=()=>clearPins(true);
 $('clearAll').onclick=()=>clearPins(true);
 $('clearCase').onclick=()=>clearPins(false);
 renderMap(map,inspectNode);
 session.connect(state=>{if(!state||!Array.isArray(state.composition)||!state.routeOffers)return;clearTimeout(phaseTimer);autoAdvance=false;assigned.clear();sceneCases.clear();layers.clear();placements.clear();region.value=state.region==='PT'?'PT':'ES';for(const [sid,ids] of Object.entries(state.routeOffers))if(Array.isArray(ids)){const valid=ids.filter(id=>offers.get(id)?.cases.some(c=>c.scenario.id===sid));if(valid.length)assigned.set(sid,new Set(valid));}for(const entry of state.composition)if(entry)addScene(entry.sid,entry.index);for(const id of Array.isArray(state.layers)?state.layers:[])if(offers.has(id)&&available(offers.get(id))){layers.add(id);const old=state.placements?.[id];const valid=(Array.isArray(old)?old:[]).filter(n=>offers.get(id).nodes.includes(n));placements.set(id,new Set(valid.length?valid:[offers.get(id).nodes[0]]));}flow.value=scenarios.some(s=>s.id===state.route)?state.route:'';flow.onchange();const activeScenario=scenarios.find(s=>s.id===flow.value);phaseIndex=activeScenario?.phases[state.phaseIndex]?Number(state.phaseIndex):0;stage.value=String(phaseIndex);running=!!state.running;autoAdvance=false;render();},snapshot);
 region.onchange=()=>{$('placementStatus').textContent='';for(const id of layers)if(!available(offers.get(id))){layers.delete(id);placements.delete(id);}if(!layers.has(selected)){selected=[...layers].at(-1);selectedAnchor=placements.get(selected)?.values().next().value;}catalog();render();persist();};
 $('query').oninput=()=>{catalog();render();};
 traffic.onclick=()=>{if(flow.value){if(simMode!=='flow')setMode('flow');if(running)$('pausePhases').click();else $('playPhases').click();}else{running=!running;persist();render();}};
 if(scenarios.some(s=>s.id===saved.route)){flow.value=saved.route;flow.onchange();const scenario=scenarios.find(s=>s.id===flow.value);if(scenario?.phases[saved.phaseIndex]){phaseIndex=saved.phaseIndex;stage.value=String(phaseIndex);persist();render();}}else{catalog();render();}
}
start().catch(()=>{$('context').textContent='No se ha podido cargar el simulador. Recarga la página para volver a intentarlo.';});
