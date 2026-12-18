import {consoleButton,openLab,buildScenes} from './console.js?v=20261212story2';
import {threatKind,artLabel,emblem,art} from './cyber-art.js?v=20261203f';
import {createExplorer,uiIcon} from './explorer.js?v=20261204g';
import {createVendorExplorer} from './vendor-explorer.js?v=20261205studio2';
import {normalizeWorkspace,pruneWorkspace} from './workspace-state.js?v=20261204m';
import {button,timeline,offsets as phaseOffsets,at,tc,glyph} from './hud.js?v=20261212story2';
import {createSession} from './sessions.js?v=20261214guest1';
import {createCamera} from './camera.js';
import {casesFor} from './bindings.js';
import {describeIntervention} from './story-model.js?v=20261212story2';
import {mapView} from './network.js?v=20261203c';
import {nodes,edges,zones,scenarios,edgeKey,renderMap,drawPacket} from './topology.js?v=20261203c';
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
const workspaceStorage=()=>session.persistent?localStorage:sessionStorage;
function readState(){try{const storage=workspaceStorage();let raw=storage.getItem(storeKey);if(raw===null){const legacy='westcon.atlas.v2.'+(new URLSearchParams(location.search).get('profile')||'guest').slice(0,64);raw=sessionStorage.getItem(legacy);if(raw!==null)storage.setItem(storeKey,raw);}return JSON.parse(raw)||{};}catch{return {};}}
const imported=session.initialState();
const saved=normalizeWorkspace(imported||readState(),!!imported);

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
 let selected=[...layers].at(-1),node=null,running=false;
 const placements=new Map();
 for(const id of layers){
  const valid=offers.get(id).nodes,old=saved.placements?.[id];
  const anchors=(Array.isArray(old)?old:[old]).filter(n=>valid.includes(n));
  placements.set(id,new Set(anchors.length?anchors:[valid[0]]));
 }
 let selectedAnchor=placements.get(selected)?.values().next().value;
 let phaseIndex=0,autoAdvance=false,phaseTimer=null,simMode='flow',elapsed=0,speed=1,lastTick=0,ended=false,packetKey='',packetRevision=0,labEvent=null;
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const stage=$('phase'),stageBar=$('stageBar');
 const flow=$('flow'),zone=$('zone');
 for(const [id,g,l] of [['modeFlow','flow','Caso de uso'],['modeAttack','threat','Ataque'],['modeFailure','config','Fallo'],['playPhases','play','Play'],['pausePhases','pause','Pause'],['stopPhases','stop','Stop'],['prevPhase','prev',''],['nextPhase','next','']])button($(id),g,l);
 const assigned=new Map();
 for(const [sid,ids] of Object.entries(saved.routeOffers??{})){
  if(!Array.isArray(ids))continue;
  const valid=ids.filter(id=>offers.has(id)&&available(offers.get(id))&&offers.get(id).cases.some(c=>c.scenario.id===sid));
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
 function resetComposition(){sceneCases.clear();assigned.clear();layers.clear();placements.clear();selected=null;node=null;selectedAnchor=null;primaryVendor=null;primaryOffer=null;}
 function syncPrimary(){const ids=[...assigned.get(flow.value)||[]].filter(id=>offers.has(id)&&available(offers.get(id)));if(!ids.includes(primaryOffer))primaryOffer=ids[0]||null;primaryVendor=offers.get(primaryOffer)?.vendor||null;}
 function prepareCase(sid,intent='replace'){if(!scenarios.some(s=>s.id===sid))return false;if(intent!=='combine')resetComposition();else{layers.clear();placements.clear();}addScene(sid);return true;}
 function chooseScenario(sid,offerId=null,mode=null){const intent=nextIntent;nextIntent='replace';if(!prepareCase(sid,intent))return;flow.value=sid;if(offerId){assigned.set(sid,new Set([...(assigned.get(sid)||[]),offerId]));primaryOffer=offerId;primaryVendor=offers.get(offerId)?.vendor||null;}flow.onchange();if(offerId){setJourney('ready');seekTo(0);toggleCatalog(false);closeMode();render();if(mode==='flow')$('playPhases').click();else if(mode==='threat'||mode==='config')launchSelectedMode(mode,offerId);else $('playPhases').focus({preventScroll:true});}else{setJourney('solutions');showExplorer('solutions');}persist();}
 function removeScene(sid){
  sceneCases.delete(sid);assigned.delete(sid);packetRevision++;
  if(flow.value===sid){flow.value=[...sceneCases.keys()].at(-1)??'';flow.onchange();}
  else{syncPrimary();persist();catalog();render();}
 }
 function renderCases(){
  const strip=$('caseStrip'),global=$('globalStrip');
  const active=sceneCases.size+layers.size>0,solutionCount=pinned().length+layers.size;$('workspaceSelection').classList.toggle('is-combined',sceneCases.size>1);
  $('workspaceSelection').hidden=!active;$('resetWorkspace').hidden=!active;$('removeCurrent').hidden=!flow.value;$('combineScene').hidden=!flow.value;
  $('workspaceCount').textContent=sceneCases.size+' '+(sceneCases.size===1?'caso':'casos')+' · '+solutionCount+' '+(solutionCount===1?'solución':'soluciones');
  const names=[...new Set(routeEntries().map(e=>e.offer.brand.name))];$('workspaceMeta').textContent=flow.value?(names.join(' · ')||'Sin fabricante')+(sceneCases.size>1?' · '+sceneCases.size+' casos combinados':''):layers.size?layers.size+' soluciones en vista global':'Sin casos activos';
  if(!active)$('workspaceSelection').open=false;
  const key=JSON.stringify([flow.value,region.value,[...sceneCases.keys()],pinned().map(e=>[e.sid,e.offer.id]),[...layers]]);if(strip.dataset.key===key)return;strip.dataset.key=key;strip.replaceChildren();global.replaceChildren();
  for(const id of layers){const o=offers.get(id);if(!o||!available(o))continue;const row=element('div','','scene-chip');row.append(element('span',o.brand.name+' · Vista global'));const remove=element('button','×');remove.setAttribute('aria-label','Retirar '+o.brand.name);remove.onclick=()=>{layers.delete(id);placements.delete(id);if(selected===id){selected=null;node=null;}persist();catalog();render();};row.append(remove);global.append(row);}
  for(const [sid,{scenario,color}] of sceneCases){
   const chip=element('div','','scene-chip');chip.style.setProperty('--case-color',color);
   const pick=element('button',scenario.name),remove=element('button','×');remove.className='case-remove';remove.title='Quitar caso completo';
   pick.setAttribute('aria-pressed',String(sid===flow.value));
   pick.onclick=()=>{flow.value=sid;flow.onchange();};
   remove.setAttribute('aria-label','Quitar caso '+scenario.name);remove.onclick=()=>removeScene(sid);
   chip.append(pick);
   for(const id of assigned.get(sid)??[]){
    const o=offers.get(id);if(!available(o))continue;
    const unpin=element('button','','unpin'),img=element('img');img.src=o.brand.logo;img.alt='';
    unpin.setAttribute('aria-label','Retirar '+o.brand.name+' del caso '+scenario.name);unpin.title=unpin.getAttribute('aria-label');
    unpin.append(img,element('span',o.brand.name,'unpin-name'),element('span','×'));unpin.onclick=()=>removeCase(id,sid);chip.append(unpin);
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
  const keepPhase=flow.value===sid&&sceneCases.has(sid);if(!sceneCases.has(sid))prepareCase(sid,nextIntent);nextIntent='replace';
  if(!assigned.has(sid))assigned.set(sid,new Set());
  assigned.get(sid).add(id);primaryOffer=id;primaryVendor=offers.get(id).vendor;
  if(flow.value!==sid){flow.value=sid;flow.onchange();}
  selected=id;node=null;expanded=id;zone.value='';zoom();
  {
   const route=binding(id,sid);
   if(!keepPhase){phaseIndex=bestPhase(route);elapsed=offsets()[phaseIndex]||0;}packetRevision++;stage.value=String(phaseIndex);autoAdvance=false;running=false;ended=false;cancelClock();
  }
  persist();catalog();render();
  if(!catalogPanel.classList.contains('catalog-open')||drawerTab!=='solutions')bringScene();
  $('placementStatus').textContent='Logo de '+offers.get(id).brand.name+' añadido en '+anchorLabels(binding(id,sid))+'.';
 }
 function anchorLabels(route){return route.anchors.map(id=>nodes.find(n=>n.id===id).label).join(' · ');}
 function removeCase(id,sid=flow.value){
  assigned.get(sid)?.delete(id);if(!assigned.get(sid)?.size)assigned.delete(sid);
  if(selected===id)selected=null;syncPrimary();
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
  const key=JSON.stringify([flow.value,region.value,[...assigned.get(flow.value)||[]]]);if(picker.dataset.key===key)return;picker.dataset.key=key;picker.replaceChildren();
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
   detail.append(element('strong',offer.brand.name),element('small',route.product),element('small',anchorLabels(route)));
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
 $('findCase').onclick=()=>openCaseFinder();
 $('quickHelp').onclick=()=>{const d=document.createElement('dialog');d.className='quick-dialog';d.innerHTML='<header><strong>Empieza en tres pasos</strong><button type="button">Cerrar</button></header><main><p><b>1. Elige un fabricante y su caso.</b> El caso nuevo sustituye al anterior.</p><p><b>2. Simula.</b> Pulsa Play o cambia el modo a Attack o Failure.</p><p><b>3. Gestiona tu tapiz.</b> Usa + Solución para añadir fabricantes al mismo caso. Pulsa el contador de casos y soluciones para quitar elementos o combinar voluntariamente otro caso. Limpiar deja el tapiz vacío.</p><p>Usa la mano y el zoom para explorar. Cada pestaña mantiene su propio estado.</p></main>';d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();};
 function openCaseFinder(){const d=document.createElement('dialog');d.className='quick-dialog case-finder';d.innerHTML='<header><strong>Buscar caso de uso</strong><button type="button">Cerrar</button></header><div class="finder-input"><input type="search" placeholder="Ej. Zero Trust, Wi-Fi, DLP, ransomware…" aria-label="Buscar caso"></div><main><div class="finder-list"></div></main>';const input=d.querySelector('input'),list=d.querySelector('.finder-list');const normalize=v=>String(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();function paint(){const q=normalize(input.value);const matches=scenarios.filter(s=>normalize([s.name,s.id,...s.phases.map(p=>p.name+' '+p.protocol+' '+p.detail)].join(' ')).includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'es'));list.replaceChildren(...matches.map(s=>{const b=element('button','','finder-case');b.innerHTML='<span class="finder-icon">'+art('flow')+'</span><span class="finder-copy"><strong></strong><small></small></span><span aria-hidden="true">›</span>';b.querySelector('strong').textContent=s.name;const candidates=[...offers.values()].filter(available).map(o=>binding(o.id,s.id)).filter(Boolean);b.querySelector('small').textContent=s.phases.length+' fases · '+candidates.length+' soluciones compatibles'+(candidates.some(r=>buildScenes(r).threat)?' · Attack disponible':'');b.onclick=()=>{d.close();chooseScenario(s.id);};return b;}));if(!matches.length)list.append(element('p','Sin resultados. Prueba otro término.'));}input.oninput=paint;d.querySelector('header button').onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal();paint();input.focus();}
 for(const z of zones)zone.add(new Option(z.name,z.id));
 const panel=map.closest('.panel'),catalogPanel=$('sideCatalog'),head=panel.querySelector('.scene-head');
 let journey=saved.route?'ready':'case',drawerTab='vendors',primaryVendor=null,primaryOffer=null,browseVendor=null,nextIntent='replace';
 function setJourney(step){journey=step;panel.dataset.journey=step;const action=$('primaryAction');action.textContent=step==='case'?'Elegir fabricante →':step==='solutions'?'Elegir soluciones →':simMode==='flow'?'▶ Reproducir':'▶ Abrir laboratorio';action.hidden=true; $('changeScenario').hidden=true;$('quickSolutions').hidden=!flow.value||step!=='ready';stageBar.hidden=!flow.value||step!=='ready';}
 $('primaryAction').onclick=()=>{if(!flow.value){showExplorer('vendors');return;}if(journey==='solutions'){showExplorer('solutions');return;}if(simMode==='flow')$('playPhases').click();else $('launchMode').click();};
 function startSelection(intent='replace'){if(autoAdvance&&running)$('pausePhases').click();nextIntent=intent;browseVendor=null;$('workspaceSelection').open=false;showExplorer('vendors');}
 $('changeScenario').onclick=()=>startSelection();$('browseMain').innerHTML=uiIcon('layers')+'<span>Fabricantes</span>'; $('browseMain').onclick=()=>{if(catalogPanel.classList.contains('catalog-open'))toggleCatalog(false);else startSelection();};$('quickSolutions').onclick=()=>{if(autoAdvance&&running)$('pausePhases').click();nextIntent='replace';showExplorer('solutions');};$('combineScene').onclick=()=>startSelection('combine');$('removeCurrent').onclick=()=>{if(flow.value)removeScene(flow.value);};$('resetWorkspace').onclick=()=>clearPins(true);$('closeSelection').onclick=()=>{$('workspaceSelection').open=false;$('workspaceCount').focus({preventScroll:true});};
 document.addEventListener('pointerdown',e=>{if($('workspaceSelection').open&&!e.target.closest('#workspaceSelection'))$('workspaceSelection').open=false;});$('browsePortfolio').onclick=()=>showExplorer('portfolio');$('chooseOther').onclick=()=>startSelection();$('continueSim').onclick=()=>{toggleCatalog(false);setJourney('ready');render();$(simMode==='flow'?'playPhases':'launchMode').focus({preventScroll:true});};
 $('chooseMode').onclick=()=>{};
 function closeMode(){ $('modeOptions').hidden=false;$('chooseMode').setAttribute('aria-expanded','true'); }
 const explorer=createExplorer({scenarios,offers,available,binding,buildScenes,flow,chooseCase:sid=>chooseScenario(sid)});
 const vendorExplorer=createVendorExplorer({offers,available,buildScenes,onVendor:key=>{if(!catalogPanel.classList.contains('catalog-open')||drawerTab!=='vendors'&&drawerTab!=='vendorCases')nextIntent='replace';browseVendor=key;showExplorer('vendorCases');},onRoute:(offerId,sid,mode)=>{const route=binding(offerId,sid);if(!route||!available(offers.get(offerId))||mode!=='flow'&&!buildScenes(route)[mode])return;chooseScenario(sid,offerId,mode);}});
 $('vendorBack').onclick=()=>showExplorer('vendors');
 function showExplorer(tab,open=true){if(open&&autoAdvance&&running)$('pausePhases').click();const changed=drawerTab!==tab;drawerTab=tab;if(changed){for(const id of ['vendorBrowser','vendorCaseBrowser','caseBrowser','solutionBrowser','portfolioBrowser'])$(id).scrollTop=0;}if(tab==='vendors'||tab==='vendorCases'){for(const id of ['caseBrowser','solutionBrowser','portfolioBrowser'])$(id).hidden=true;$('vendorBrowser').hidden=tab!=='vendors';$('vendorCaseBrowser').hidden=tab!=='vendorCases';vendorExplorer.refresh(browseVendor,primaryVendor);updateDrawer(tab);if(open){$('advanced').open=false;toggleCatalog(true);$(tab==='vendors'?'vendorQuery':'vendorCaseQuery').focus({preventScroll:true});}}else{$('vendorBrowser').hidden=true;$('vendorCaseBrowser').hidden=true;explorer.show(tab);updateDrawer(tab);if(open){$('advanced').open=false;toggleCatalog(true);explorer.focus();}}}
 function updateDrawer(tab){$('routeModeFilter').hidden=tab!=='vendors'&&tab!=='vendorCases';const selecting=tab==='vendors'||tab==='vendorCases'||tab==='cases';$('selectionIntent').hidden=!selecting||!sceneCases.size;$('selectionIntent').textContent=nextIntent==='combine'?'COMBINAR · Se conservarán los casos actuales.':'NUEVO CASO · Sustituirá la selección anterior.';if(tab==='vendors'||tab==='vendorCases'){$('drawerStep').textContent=tab==='vendors'?'01 / FABRICANTE':'02 / CASOS DE USO';$('drawerTitle').textContent=tab==='vendors'?'Elige un fabricante':'Elige qué simular';$('drawerHint').textContent=tab==='vendors'?'Portfolio disponible en la región seleccionada.':'Elige el modo de simulación directamente en cada caso.';$('drawerActions').hidden=true;return;}$('drawerStep').textContent=tab==='cases'?'01 / ESCENARIO':tab==='solutions'?'02 / SOLUCIONES':'EXPLORAR PORTFOLIO';$('drawerTitle').textContent=tab==='cases'?'¿Qué quieres simular?':tab==='solutions'?'Elige las soluciones':'Portfolio';$('drawerHint').textContent=tab==='cases'?'Selecciona un caso de uso.':tab==='solutions'?'Añade una o varias soluciones compatibles. También puedes continuar sin fabricante.':'Explora fabricantes y sus casos.';$('drawerActions').hidden=tab!=='solutions';$('continueSim').textContent=journey==='ready'?'Volver al tapiz':'Continuar →';}
 document.addEventListener('atlas:explorer-tab',e=>{drawerTab=e.detail;updateDrawer(drawerTab);});
 function setInspector(open){if(open){$('advanced').open=false;toggleCatalog(false);}$('inspectorDock').hidden=!open;$('toggleInspector').setAttribute('aria-pressed',String(open));panel.classList.toggle('has-inspector',open);}
 $('toggleInspector').onclick=()=>setInspector($('inspectorDock').hidden);$('closeInspector').onclick=()=>{setInspector(false);$('sceneViewport').focus({preventScroll:true});};
 $('startExplore').onclick=()=>startSelection();
 $('addSolutions').onclick=()=>showExplorer(flow.value?'solutions':'vendors');
 for(const [id,key,label] of [['findCase','search','Buscar caso'],['openCatalog','layers','Explorar'],['toggleInspector','info','Detalles'],['expandScene','expand','Presentar'],['addSolutions','plus','Añadir soluciones'],['emptyScene','trash','Limpiar'],['startExplore','arrow','Ver todos los fabricantes']]){const b=$(id);b.innerHTML=uiIcon(key)+'<span></span>';b.querySelector('span').textContent=label;}
 $('quickHelp').title='Ayuda rápida';
 function toggleCatalog(open){
  if(open){$('inspectorDock').hidden=true;panel.classList.remove('has-inspector');$('toggleInspector').setAttribute('aria-pressed','false');}else{if(journey==='solutions'&&flow.value){setJourney('ready');}nextIntent='replace';browseVendor=null;vendorExplorer.refresh(primaryVendor,primaryVendor);}
  catalogPanel.classList.toggle('catalog-open',open);panel.classList.toggle('drawer-open',open);panel.closest('.layout').classList.toggle('has-drawer',open);$('browseMain').setAttribute('aria-expanded',String(open));
  $('openCatalog').setAttribute('aria-expanded',String(open));
 }
 $('openCatalog').onclick=()=>{nextIntent='replace';showExplorer('cases');};
 $('closeCatalog').onclick=()=>{toggleCatalog(false);$('browseMain').focus({preventScroll:true});};
 function expand(on){
  panel.classList.toggle('expanded-scene',on);document.body.classList.toggle('scene-mode',on);
  $('expandScene').setAttribute('aria-pressed',String(on));$('expandScene').innerHTML=uiIcon(on?'collapse':'expand')+'<span>'+(on?'Salir':'Presentar')+'</span>';if(on)setInspector(false);toggleCatalog(false);
 }
 $('expandScene').onclick=()=>expand(!panel.classList.contains('expanded-scene'));
 document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'){if(catalogPanel.classList.contains('catalog-open'))toggleCatalog(false);else if(!$('inspectorDock').hidden)setInspector(false);else if(!$('phaseTimeline').hidden)showPhases(false);else if($('workspaceSelection').open)$('workspaceSelection').open=false;else if($('advanced').open)$('advanced').open=false;else expand(false);}if(e.key==='/'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();showExplorer('cases');$('caseQuery').focus();}});
 const camera=createCamera(map,{hand:$('hand'),closer:$('closer'),farther:$('farther'),percentage:$('percentage')});
 let fitScope='phase';
 function zoom(force=false){
  const z=zones.find(z=>z.id===zone.value);
  const phase=scenarios.find(item=>item.id===flow.value)?.phases[phaseIndex];
  let view=mapView;
  if(z)view=[z.x-5,z.y-5,376,314].join(' ');
  else if(phase&&!zone.value){
   const activeIds=new Set(fitScope==='combined'?visibleCases().flatMap(c=>c.scenario.phases[c.index].path):phase.path);
   if(simMode!=='flow'){activeIds.clear();for(const a of binding($('labProduct').value,flow.value)?.anchors||phase.path)activeIds.add(a);}
   const activeNodes=nodes.filter(n=>activeIds.has(n.id));
   if(activeNodes.length){const xs=activeNodes.map(n=>n.x),ys=activeNodes.map(n=>n.y);
   const left=Math.min(...xs)-92,top=Math.min(...ys)-76;
   view=[left,top,Math.max(...xs)+92-left,Math.max(...ys)+100-top].join(' ');}
  }
  camera.fit(view,force===true);$('viewAll').setAttribute('aria-pressed',String(zone.value==='all'));$('fitCombined').hidden=visibleCases().length<2;$('fitCombined').setAttribute('aria-pressed',String(fitScope==='combined'&&!zone.value));
 }
 zone.onchange=zoom;
 $('toggleMapTools').onclick=()=>{const tools=$('toggleMapTools').parentElement,open=tools.classList.toggle('tools-expanded');$('toggleMapTools').setAttribute('aria-expanded',String(open));};
 function focusAction({force=true,attention=true}={}){
  setJourney('ready');closeMode();showPhases(false);$('advanced').open=false;toggleCatalog(false);setInspector(false);$('settings').open=false;if(force){fitScope='phase';zone.value='';zoom(true);}
  const viewport=$('sceneViewport');viewport.focus({preventScroll:true});
  if(attention){viewport.classList.remove('action-attention');void viewport.offsetWidth;viewport.classList.add('action-attention');}updateDock();
 }
 function updateDock(){const s=scenarios.find(x=>x.id===flow.value);const r=stageBar.getBoundingClientRect(),v=$('sceneViewport').getBoundingClientRect(),visible=!!s&&simMode==='flow'&&v.bottom>100&&v.top<innerHeight-65&&(r.bottom<120||r.top<0||r.top>innerHeight-70);$('liveDock').hidden=true;$('dockTitle').textContent=s?.name||'';$('dockPhase').textContent=s?'Fase '+(phaseIndex+1)+'/'+s.phases.length+' · '+tc(elapsed):'';$('dockPlay').disabled=autoAdvance;$('dockPause').disabled=!running;$('dockStop').disabled=!running&&elapsed===0;}
 window.addEventListener('scroll',updateDock,{passive:true,capture:true});window.addEventListener('resize',updateDock,{passive:true});
 for(const [id,g,l] of [['dockPlay','play',''],['dockPause','pause',''],['dockStop','stop','']])button($(id),g,l);
 $('dockPlay').onclick=()=>$('playPhases').click();$('dockPause').onclick=()=>$('pausePhases').click();$('dockStop').onclick=()=>$('stopPhases').click();$('dockFocus').onclick=()=>focusAction();$('focusScene').onclick=()=>focusAction();$('miniFit').onclick=()=>focusAction();$('dockControls').onclick=()=>{stageBar.scrollIntoView({block:'start'});$('playPhases').focus({preventScroll:true});};
 $('guideCase').onclick=()=>{showExplorer('cases');$('caseQuery').focus({preventScroll:true});};$('guideSolution').onclick=()=>$('addSolutions').click();$('guideSim').onclick=()=>{if(!flow.value){$('guideCase').click();return;}if(simMode==='flow')$('playPhases').click();else $('launchMode').click();};$('guideDetails').onclick=()=>showContext();
 function bringScene(){
  toggleCatalog(false);$('settings').open=false;
  $('advanced').open=false;
 }
 $('refit').onclick=()=>{fitScope='phase';zone.value='';zoom(true);bringScene();};
 $('viewAll').onclick=()=>{zone.value=zone.value==='all'?'':'all';fitScope='phase';zoom(true);};$('fitCombined').onclick=()=>{zone.value='';fitScope=fitScope==='combined'?'phase':'combined';zoom(true);};
 function showPhases(open){$('phaseTimeline').hidden=!open;$('togglePhases').setAttribute('aria-expanded',String(open));$('togglePhases').textContent=open?'Fases ▾':'Fases ▴';}
 $('togglePhases').onclick=()=>showPhases($('phaseTimeline').hidden);
 document.addEventListener('pointerdown',e=>{if(!$('phaseTimeline').hidden&&!e.target.closest('#phaseTimeline,#togglePhases'))showPhases(false);});
 $('fitCamera').onclick=$('refit').onclick;
 flow.onchange=e=>{
  if(e?.isTrusted){if(flow.value)prepareCase(flow.value);else resetComposition();}addScene(flow.value);syncPrimary();
  $('placementStatus').textContent='';
  cancelClock();autoAdvance=false;ended=false;simMode='flow';labEvent=null;fitScope='phase';showPhases(false);packetRevision++;running=false;phaseIndex=sceneCases.get(flow.value)?.index??0;elapsed=offsets()[phaseIndex]||0;selected=null;node=null;zone.value='';zoom();
  const scenario=scenarios.find(s=>s.id===flow.value);
  stage.replaceChildren();
  scenario?.phases.forEach((p,i)=>stage.add(new Option((i+1)+' · '+p.name,String(i))));
  stage.value=String(phaseIndex);persist();catalog();render();if(e?.isTrusted){setJourney(flow.value?'solutions':'case');if(flow.value)showExplorer('solutions');else toggleCatalog(false);}
 };
 function offsets(){return phaseOffsets(scenarios.find(s=>s.id===flow.value)?.phases||[]);}
 function cancelClock(){if(phaseTimer!==null){cancelAnimationFrame(phaseTimer);phaseTimer=null;}}
 function updateClock(){const o=offsets(),total=o.at(-1)||0,seek=$('flowSeek');seek.max=String(total||1);seek.value=String(Math.min(total,elapsed));seek.disabled=!total;seek.style.setProperty('--progress',(total?elapsed/total*100:0)+'%');$('flowClock').textContent=tc(elapsed)+' / '+tc(total);$('simStatus').textContent=simMode!=='flow'?(labEvent?.state==='playing'?'LAB / LIVE':labEvent?.state==='ended'?'LAB / COMPLETE':'LAB / READY'):ended?'COMPLETE':autoAdvance?'LIVE':elapsed?'PAUSED':'READY';canvas.dataset.playing=String(autoAdvance&&running||labEvent?.state==='playing');updateDock();}
 function tick(now){phaseTimer=null;if(!autoAdvance||!running||simMode!=='flow')return;const o=offsets(),total=o.at(-1)||0;elapsed=Math.min(total,elapsed+Math.max(0,now-lastTick)/1000*speed);lastTick=now;const next=at(o,elapsed),changed=next!==phaseIndex;if(changed){phaseIndex=next;stage.value=String(next);packetRevision++;}if(elapsed>=total){autoAdvance=false;running=false;ended=true;render();persist();return;}if(changed){render();persist();}else updateClock();if(autoAdvance&&running&&phaseTimer===null)phaseTimer=requestAnimationFrame(tick);}
 function startClock(){if(phaseTimer===null){lastTick=performance.now();phaseTimer=requestAnimationFrame(tick);}}
 function setMode(mode){cancelClock();if(mode!=='flow')$('labProduct').dataset.signature='';simMode=mode;autoAdvance=false;running=false;labEvent=null;closeMode();setJourney('ready');render();persist();if(mode!=='flow'){$('labProduct').focus({preventScroll:true});}}
 document.addEventListener('atlas:lab-open',()=>{cancelClock();autoAdvance=false;running=false;render();persist();});
 document.addEventListener('atlas:lab-phase',e=>{const d=e.detail;if(!d||d.caseId!==flow.value)return;labEvent=d;simMode=d.mode;render();});
 document.addEventListener('atlas:lab-close',()=>{labEvent=null;render();});
 $('modeFlow').onclick=()=>setMode('flow');$('modeAttack').onclick=()=>launchSelectedMode('threat');$('modeFailure').onclick=()=>launchSelectedMode('config');
 function launchSelectedMode(mode,requested=null){const choices=labChoices(mode);if(!choices.length)return;setMode(mode);const match=choices.find(r=>r.offerId===(requested||primaryOffer));if(match||choices.length===1){const r=match||choices[0];$('labProduct').value=r.offerId;render();openLab(r,anchorLabels(r),$(mode==='threat'?'modeAttack':'modeFailure'),mode);}else $('labProduct').focus({preventScroll:true});}
 button($('launchMode'),'play','Abrir laboratorio');
 function labChoices(mode){const current=assigned.get(flow.value);return [...offers.values()].filter(o=>available(o)&&(!current?.size||current.has(o.id))).map(o=>binding(o.id,flow.value)).filter(Boolean).filter(r=>!!buildScenes(r)[mode]).sort((a,b)=>Number(b.offerId===primaryOffer)-Number(a.offerId===primaryOffer)||Number(assigned.get(flow.value)?.has(b.offerId))-Number(assigned.get(flow.value)?.has(a.offerId))||a.product.localeCompare(b.product,'es'));}
 const labPhases=[{name:'Acción',protocol:'Actor',plane:'Gestión'},{name:'Señal / impacto',protocol:'Observación',plane:'Telemetría'},{name:'Respuesta',protocol:'Control',plane:'Control e identidad'},{name:'Verificación',protocol:'Resultado',plane:'Datos'}];
 function updateSimBar(scenario){$('simCaseTitle').textContent=scenario.name;const hasAttack=labChoices('threat').length>0,hasFailure=labChoices('config').length>0;$('modeFailure').disabled=!hasFailure;$('modeFailure').title=hasFailure?'':'No hay una escena de fallo aplicable';$('modeAttack').disabled=!hasAttack;$('modeAttack').title=hasAttack?'':'No hay una escena de ataque aplicable';if(simMode==='threat'&&!hasAttack||simMode==='config'&&!hasFailure)simMode='flow';for(const [id,mode] of [['modeFlow','flow'],['modeAttack','threat'],['modeFailure','config']])$(id).setAttribute('aria-pressed',String(simMode===mode));const useFlow=simMode==='flow',product=$('labProduct');canvas.dataset.mode=simMode;$('chooseMode').textContent=(useFlow?'Funcionamiento normal':simMode==='threat'?'Simulación de ataque':'Simulación de fallo')+' ▾';stageBar.querySelector('.phaseControls').hidden=!useFlow;$('labPicker').hidden=useFlow;$('stageDetail').hidden=false;
 if(!useFlow){const choices=labChoices(simMode),signature=choices.map(r=>r.offerId+':'+!!assigned.get(flow.value)?.has(r.offerId)).join('|'),old=product.value;if(product.dataset.signature!==signature){product.replaceChildren(...choices.map(r=>new Option(r.brand.name+' · '+r.product+(assigned.get(flow.value)?.has(r.offerId)?' ✓':''),r.offerId)));product.dataset.signature=signature;if(choices.some(r=>r.offerId===primaryOffer))product.value=primaryOffer;else if(choices.some(r=>r.offerId===old))product.value=old;}if(labEvent?.routeId&&choices.some(r=>r.offerId===labEvent.routeId))product.value=labEvent.routeId;$('launchMode').disabled=!choices.length;$('labHint').textContent=choices.length?'Elige la solución que quieres demostrar.':'No existe una escena aplicable.';timeline($('phaseTimeline'),labPhases,labEvent?.phase??-1,()=>{$('launchMode').click();},labEvent?.state==='ended');}else timeline($('phaseTimeline'),scenario.phases,phaseIndex,i=>seekTo(offsets()[i]),ended);updateClock();}
 $('labProduct').onchange=()=>{labEvent=null;render();};
 $('launchMode').onclick=()=>{const r=binding($('labProduct').value,flow.value);if(r&&buildScenes(r)[simMode])openLab(r,anchorLabels(r),$('launchMode'),simMode);};
 function seekTo(value){const o=offsets();if(o.length<2)return;cancelClock();autoAdvance=false;running=false;elapsed=Math.max(0,Math.min(o.at(-1),value));ended=elapsed===o.at(-1);phaseIndex=at(o,elapsed);stage.value=String(phaseIndex);packetRevision++;render();persist();}
 $('playPhases').onclick=()=>{if(!flow.value)return;if(ended||elapsed>=offsets().at(-1)){elapsed=0;phaseIndex=0;stage.value='0';packetRevision++;}ended=false;simMode='flow';autoAdvance=true;running=true;render();focusAction();startClock();persist();};
 $('pausePhases').onclick=()=>{cancelClock();autoAdvance=false;running=false;render();persist();};
 $('stopPhases').onclick=()=>seekTo(0);$('flowSeek').oninput=e=>seekTo(Number(e.target.value));$('flowSpeed').onchange=e=>{speed=Number(e.target.value)||1;packetRevision++;render();};stage.onchange=()=>seekTo(offsets()[Number(stage.value)]||0);
 function step(delta){const s=scenarios.find(item=>item.id===flow.value);if(!s)return;seekTo(offsets()[Math.max(0,Math.min(s.phases.length-1,phaseIndex+delta))]);}
 $('prevPhase').onclick=()=>step(-1);$('nextPhase').onclick=()=>step(1);
 let explainedOffer=null,explainedCase='';
 $('storyToggle').onclick=()=>{const story=$('sceneStory'),collapsed=story.classList.toggle('story-collapsed');$('storyToggle').setAttribute('aria-expanded',String(!collapsed));$('storyToggle').textContent=collapsed?'+':'−';};
 $('storySelect').onchange=()=>{explainedOffer=$('storySelect').value;const s=scenarios.find(x=>x.id===flow.value);if(s)renderStory(s,s.phases[phaseIndex],binding($('labProduct').value,flow.value));};
 function renderStory(s,p,r){
  const story=$('sceneStory');story.hidden=!s;if(!s){explainedCase='';explainedOffer=null;return;}
  const mode=simMode,kind=mode==='flow'?'flow':threatKind(s.id,mode),sig=kind+'/'+mode;if(story.dataset.art!==sig){story.dataset.art=sig;$('storyArt').innerHTML=art(mode==='threat'?'hacker':mode==='config'?'operator':kind);}
  if(explainedCase!==s.id){explainedCase=s.id;explainedOffer=null;story.classList.remove('story-collapsed');$('storyToggle').setAttribute('aria-expanded','true');$('storyToggle').textContent='−';}
  $('storyKicker').textContent=mode==='flow'?'FASE '+(phaseIndex+1)+' / '+s.phases.length+' · '+p.protocol:mode==='threat'?'ATAQUE · '+artLabel(kind):'FALLO · CONFIGURACIÓN';
  $('storyTitle').textContent=mode==='flow'?p.name:r?.product||'Selecciona una solución';
  $('storyText').textContent=mode==='flow'?p.detail:labEvent?.event||'Abre la recreación para seguir la acción, la respuesta y el resultado.';
  const entries=routeEntries(),selector=$('storySelect'),key=JSON.stringify(entries.map(e=>[e.offer.id,e.product]));if(selector.dataset.key!==key){selector.dataset.key=key;selector.replaceChildren(...entries.map(e=>new Option(e.offer.brand.name+' · '+e.product,e.offer.id)));}
  const chosen=mode==='flow'?(entries.find(e=>e.offer.id===explainedOffer)||entries.find(e=>e.offer.id===primaryOffer)||entries[0]):r;
  $('storySelectLabel').hidden=mode!=='flow'||entries.length<2;if(chosen)selector.value=chosen.offer?.id||chosen.offerId;
  const brand=chosen?.offer?.brand||chosen?.brand,logo=$('storyLogo');logo.hidden=!brand?.logo;if(brand?.logo&&logo.getAttribute('src')!==brand.logo){logo.src=brand.logo;logo.onerror=()=>{logo.hidden=true;};}
  $('storyProduct').textContent=chosen?(brand?.name?brand.name+' · ':'')+chosen.product:'Sin solución añadida';
  $('storyRole').textContent=chosen?chosen.role:'Añade un fabricante compatible para conocer su aportación a este caso.';
  const info=chosen?describeIntervention(chosen,p,id=>nodes.find(n=>n.id===id)?.label||id):null;
  const location=$('storyLocation');location.dataset.direct=String(!!info?.direct&&mode==='flow');location.textContent=info?(mode==='flow'?info.label+' · '+info.location:'Punto de intervención · '+anchorLabels(chosen)):'';
  const storyKey=[s.id,mode,phaseIndex,labEvent?.phase].join('/');if(story.dataset.phaseKey!==storyKey){story.dataset.phaseKey=storyKey;story.classList.remove('story-arrival');void story.offsetWidth;story.classList.add('story-arrival');}
  $('storyAction').hidden=true;
 }
 function renderMini(){const mini=$('miniSvg'),s=scenarios.find(x=>x.id===flow.value);$('miniMap').hidden=true;if(!s)return;const ns='http://www.w3.org/2000/svg',el=(tag,attrs)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);return a;};mini.replaceChildren(...zones.map(z=>el('rect',{x:z.x,y:z.y,width:366,height:304,rx:25,fill:'#203b4d',stroke:'#507486','stroke-width':12})));for(const n of nodes){if(map.querySelector('.node[data-id="'+n.id+'"]')?.classList.contains('on'))mini.append(el('circle',{cx:n.x,cy:n.y,r:25,fill:'#8bf5d4'}));}const v=map.viewBox.baseVal;mini.append(el('rect',{x:v.x,y:v.y,width:v.width,height:v.height,fill:'none',stroke:'#c7fff0','stroke-width':22,rx:14}));}
 new MutationObserver(renderMini).observe(map,{attributes:true,attributeFilter:['viewBox']});
 function renderMarkers(){map.querySelector('.simulation-markers')?.remove();const s=scenarios.find(s=>s.id===flow.value);if(!s){$('mapCaption').textContent='ENTERPRISE TOPOLOGY';renderStory(null);renderMini();return;}const ns='http://www.w3.org/2000/svg',make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};const group=make('g',{class:'simulation-markers'}),r=binding(labEvent?.routeId||$('labProduct').value,flow.value),p=s.phases[phaseIndex],points=simMode==='flow'?[...new Set([p.path[0],p.path.at(-1)])]:r?.anchors||[],idx=labEvent?.phase??-1;
 for(const [i,id] of points.entries()){const n=nodes.find(x=>x.id===id);if(!n)continue;const mode=simMode,k=mode==='flow'?'flow':idx===3?'check':idx===2?'shield':threatKind(s.id,mode),label=mode==='flow'?(points.length===1?'ACTIVITY':i===0?'ORIGEN':'DESTINO'):idx<0?'CONTROL':idx===0?'ACCIÓN':idx===1?'SEÑAL':idx===2?'RESPUESTA':'VERIFICACIÓN';const g=make('g',{class:'sim-marker '+mode,transform:'translate('+n.x+' '+(n.y-51)+')'});g.append(make('circle',{r:27,class:'marker-halo'}),make('circle',{r:22,class:'marker-orbit'}),make('path',{d:'M0 -20 17 -10 17 10 0 20 -17 10 -17 -10Z',class:'marker-core'}),make('path',{d:['flow','check','shield'].includes(k)?glyph(k):emblem(k),transform:['flow','check','shield'].includes(k)?'translate(-12 -12)':'translate(-13 -13) scale(.65)',class:'marker-glyph'}));const t=make('text',{x:29,y:3,class:'marker-label'});t.textContent=label;const title=make('title',{});title.textContent=artLabel(k);g.append(title);g.append(t);if(mode!=='flow'&&r){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label','Abrir '+r.product);const launch=()=>openLab(r,anchorLabels(r),g,mode);g.onclick=launch;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();launch();}};}group.append(g);}map.append(group);$('mapCaption').textContent=modeCaption();renderStory(s,p,r);renderMini();
 function modeCaption(){return simMode==='flow'?'LIVE TOPOLOGY / '+p.protocol:(simMode==='threat'?'THREAT LAB / ':'FAILURE LAB / ')+(r?.product||'CONTROL');}}
 const snapshot=()=>({workspaceVersion:3,explicitComposition:sceneCases.size>1,region:region.value,routeOffers:Object.fromEntries([...assigned].map(([sid,ids])=>[sid,[...ids]])),route:flow.value,phaseIndex,composition:[...sceneCases].map(([sid,c])=>({sid,index:sid===flow.value?phaseIndex:c.index})),layers:[...layers],placements:Object.fromEntries([...placements].map(([id,set])=>[id,[...set]])),running});
 const persist=()=>{const state=snapshot();try{workspaceStorage().setItem(storeKey,JSON.stringify(state));}catch{}session.publish(state);};
 const showContext=()=>{setInspector(true);$('closeInspector').focus({preventScroll:true});};
 function select(id,scroll=true,anchor=null){
  if(!offers.has(id)||!available(offers.get(id)))return;
  if(flow.value){resetComposition();flow.value='';flow.onchange();}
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
    const point=wire?wire.getPointAtLength(length*fraction):nodePoint;const x=point.x+(wire?0:((i%3)-1)*67),y=point.y+(wire?((i%2===0?-1:1)*21):70+Math.floor(i/3)*35);
    const badge=svgEl('g',{class:'vendor-badge cyber-vendor','data-offer':o.id,'data-case':sid??'','data-anchor':anchor,transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':o.brand.name+' · '+o.family.name});
    const title=svgEl('title',{});title.textContent=o.brand.name+' · '+(sid?binding(o.id,sid).scenario.name:o.family.name);
    badge.append(title,svgEl('path',{d:'M-31 -9 -24 -16 24 -16 31 -9 31 9 24 16 -24 16 -31 9Z',class:'vendor-shell'}),svgEl('rect',{x:-23,y:-10,width:46,height:20,rx:4,class:'vendor-plate'}),svgEl('image',{href:o.brand.logo,x:-20,y:-8,width:40,height:16}),svgEl('circle',{cx:27,cy:-12,r:3,class:'vendor-led'}));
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
  if(!scenario)journey='case';else if(journey==='case')journey='ready';setJourney(journey);$('workspaceTitle').textContent=scenario?.name||'Arquitectura empresarial';if(phase)updateSimBar(scenario);for(const [id,on] of [['guideCase',!scenario],['guideSolution',!!scenario&&!assigned.get(flow.value)?.size],['guideSim',!!scenario&&!!assigned.get(flow.value)?.size],['guideDetails',!$('inspectorDock').hidden]])$(id).classList.toggle('guide-active',on);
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
  if(phase&&simMode!=='flow'){steps.clear();routeNodes.clear();for(const id of binding(labEvent?.routeId||$('labProduct').value,flow.value)?.anchors||[])routeNodes.add(id);}
  const current=offers.get(selected),ids=phase?routeNodes:new Set(node?[node]:[...layers].flatMap(id=>offers.get(id).nodes));
  if(!phase){cancelClock();autoAdvance=false;canvas.dataset.mode='flow';labEvent=null;}
  stageBar.hidden=!phase||journey!=='ready';traffic.hidden=!!phase;
  if(phase){
   $('playPhases').disabled=autoAdvance;$('pausePhases').disabled=!running;$('stopPhases').disabled=!running&&elapsed===0;
   $('flowProgress').textContent=(phaseIndex+1)+' / '+scenario.phases.length;
   if(autoAdvance&&running)startClock();
   $('prevPhase').disabled=phaseIndex===0;
   $('nextPhase').disabled=phaseIndex===scenario.phases.length-1;
   $('stageDetail').textContent=simMode==='flow'?phase.plane+' · '+phase.protocol+' · '+phase.detail:(labEvent?.event||'Punto de intervención del producto seleccionado. Abre el laboratorio para reproducir el incidente.');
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
  const nextPacketKey=JSON.stringify([simMode,packetRevision,speed,visible.map(c=>[c.scenario.id,c.index])]);if(nextPacketKey!==packetKey){packetKey=nextPacketKey;map.querySelectorAll('.flow-packet').forEach(p=>p.remove());if(simMode==='flow')for(const c of visible)drawPacket(map,c.scenario.phases[c.index].path,!reducedMotion,c.color,speed,c.scenario.id===flow.value?Math.max(0,elapsed-(offsets()[phaseIndex]||0)):0);}
  renderCases();
  zoom();drawLogos(phase);renderMarkers();updateDock();
  renderPicker();
  traffic.setAttribute('aria-pressed',String(running));
  running&&!reducedMotion?map.unpauseAnimations():map.pauseAnimations();
  const active=flow.value?new Set(routeEntries().map(e=>e.offer.id)):layers;
  explorer.refresh();vendorExplorer.refresh(catalogPanel.classList.contains('catalog-open')&&drawerTab==='vendorCases'?browseVendor:primaryVendor,primaryVendor);$('welcome').hidden=true;$('selectionSummary').textContent=sceneCases.size?sceneCases.size+' '+(sceneCases.size===1?'caso':'casos')+' · '+pinned().length+' soluciones añadidas':layers.size?layers.size+' soluciones añadidas':'Selecciona un caso para empezar';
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
   if(!routeEntries().length)ctx.append(element('p','Pulsa «Añadir soluciones» para ver aquí la intervención y documentación de cada fabricante.'));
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
   const box=element('div','','nodeoffers');for(const o of offers.values()){if(!available(o)||!o.nodes.includes(node))continue;const b=element('button',o.family.name+' · '+o.brand.name);b.onclick=()=>{expanded=o.id;catalog();render();showExplorer('portfolio');$('catalog').scrollIntoView({block:'nearest'});};box.append(b);}ctx.append(box);
  }else ctx.append(element('div','INSPECTOR','eyebrow'),element('h3','Activa una solución'),element('p','Abre un fabricante y elige su caso de uso. Puedes pulsar el caso o arrastrarlo al tapiz para situar sus logos en el recorrido.'));
 }
 function clearPins(all){
  if(all){resetComposition();nextIntent='replace';browseVendor=null;cancelClock();autoAdvance=false;running=false;flow.value='';flow.onchange();toggleCatalog(false);setInspector(false);$('workspaceSelection').open=false;$('advanced').open=false;}
  else{assigned.delete(flow.value);syncPrimary();}
  selected=null;node=null;selectedAnchor=null;persist();catalog();render();
  $('placementStatus').textContent=all?'Tapiz limpio.':'Fabricantes retirados de este caso.';
 }
 $('emptyScene').onclick=()=>clearPins(true);
 $('clearAll').onclick=()=>clearPins(true);
 $('clearCase').onclick=()=>clearPins(false);
 renderMap(map,inspectNode);
 session.connect(state=>{if(!state||!Array.isArray(state.composition)||!state.routeOffers)return;state=normalizeWorkspace(state,true);cancelClock();autoAdvance=false;assigned.clear();sceneCases.clear();layers.clear();placements.clear();region.value=state.region==='PT'?'PT':'ES';for(const [sid,ids] of Object.entries(state.routeOffers))if(Array.isArray(ids)){const valid=ids.filter(id=>offers.has(id)&&available(offers.get(id))&&offers.get(id).cases.some(c=>c.scenario.id===sid));if(valid.length)assigned.set(sid,new Set(valid));}for(const entry of state.composition)if(entry)addScene(entry.sid,entry.index);pruneWorkspace(assigned,sceneCases,id=>offers.has(id)&&available(offers.get(id)));for(const id of Array.isArray(state.layers)?state.layers:[])if(offers.has(id)&&available(offers.get(id))){layers.add(id);const old=state.placements?.[id];const valid=(Array.isArray(old)?old:[]).filter(n=>offers.get(id).nodes.includes(n));placements.set(id,new Set(valid.length?valid:[offers.get(id).nodes[0]]));}flow.value=scenarios.some(s=>s.id===state.route)?state.route:'';flow.onchange();const activeScenario=scenarios.find(s=>s.id===flow.value);phaseIndex=activeScenario?.phases[state.phaseIndex]?Number(state.phaseIndex):0;stage.value=String(phaseIndex);elapsed=offsets()[phaseIndex]||0;packetRevision++;running=!!state.running;autoAdvance=false;render();},snapshot);
 region.onchange=()=>{$('placementStatus').textContent='';for(const id of layers)if(!available(offers.get(id))){layers.delete(id);placements.delete(id);}pruneWorkspace(assigned,sceneCases,id=>offers.has(id)&&available(offers.get(id)));syncPrimary();if(!layers.has(selected)){selected=[...layers].at(-1);selectedAnchor=placements.get(selected)?.values().next().value;}catalog();render();persist();};
 $('query').oninput=()=>{catalog();render();};
 traffic.onclick=()=>{if(flow.value){if(simMode!=='flow')setMode('flow');if(running)$('pausePhases').click();else $('playPhases').click();}else{running=!running;persist();render();}};
 pruneWorkspace(assigned,sceneCases,id=>offers.has(id)&&available(offers.get(id)));
 if(scenarios.some(s=>s.id===saved.route)){primaryOffer=[...assigned.get(saved.route)||[]].find(id=>offers.has(id)&&available(offers.get(id)))||null;primaryVendor=offers.get(primaryOffer)?.vendor||null;flow.value=saved.route;flow.onchange();const scenario=scenarios.find(s=>s.id===flow.value);if(scenario?.phases[saved.phaseIndex]){phaseIndex=saved.phaseIndex;elapsed=offsets()[phaseIndex]||0;packetRevision++;stage.value=String(phaseIndex);persist();render();}}else{sceneCases.clear();assigned.clear();catalog();render();}persist();if(!flow.value&&!layers.size&&innerWidth>=900)startSelection();
 if(imported){const url=new URL(location.href);url.searchParams.delete('snapshot');history.replaceState(null,'',url);}
}
start().catch(error=>{console.error(error);$('welcome').hidden=false;$('welcome').querySelector('h2').textContent='No se ha podido cargar el simulador';$('welcome').querySelector('p').textContent='Recarga la página para volver a intentarlo.';});
