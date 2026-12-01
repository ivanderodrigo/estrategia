import {nodes,edges,zones,scenarios,edgeKey,renderMap} from './topology.js';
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
 const region=$('region'),map=$('map'),ctx=$('context'),canvas=$('canvas'),traffic=$('traffic');
 region.value=saved.region==='PT'?'PT':'ES';
 const available=o=>o.brand.region.includes(region.value);
 const layers=new Set((Array.isArray(saved.layers)?saved.layers:[]).filter(id=>offers.has(id)&&available(offers.get(id))));
 let selected=[...layers].at(-1),node=null,running=typeof saved.running==='boolean'?saved.running:!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const placements=new Map(Object.entries(saved.placements??{}).filter(([id,n])=>offers.get(id)?.nodes.includes(n)));
 const flow=$('flow'),zone=$('zone');
 for(const s of scenarios)flow.add(new Option(s.name,s.id));
 for(const z of zones)zone.add(new Option(z.name,z.id));
 function zoom(){
  const z=zones.find(z=>z.id===zone.value);
  map.setAttribute('viewBox',z?[z.x-4,z.y-4,374,312].join(' '):'0 0 1166 658');
  map.classList.toggle('zoomed',!!z);
 }
 zone.onchange=zoom;
 flow.onchange=()=>{selected=null;node=null;zone.value='';zoom();render();};
 const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify({region:region.value,layers:[...layers],placements:Object.fromEntries(placements),running}));}catch{}};
 const showContext=()=>{if(ctx.getBoundingClientRect().bottom>innerHeight||ctx.getBoundingClientRect().top<0)ctx.scrollIntoView({block:'nearest'});};
 function select(id,scroll=true){
  if(!offers.has(id)||!available(offers.get(id)))return;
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
   const matches=f.offers.map(o=>offers.get(f.id+'/'+o.vendor)).filter(o=>available(o)&&[f.name,o.brand.name,...o.features].join(' ').toLocaleLowerCase('es').includes(q));
   if(!matches.length)continue;
   const box=document.createElement('details');box.dataset.family=i;box.open=!!q||open.has(String(i))||(first&&i===0);
   const title=element('summary',f.name);title.append(element('small',String(matches.length)));box.append(title);
   for(const o of matches){
    const b=element('button','','offer');b.dataset.offer=o.id;b.title='Activar '+f.name+' de '+o.brand.name;
    const mark=element('span','','mark'),img=document.createElement('img');img.src=o.brand.logo;img.alt='';img.onerror=()=>mark.replaceChildren(o.brand.name.slice(0,3));mark.append(img);
    b.append(mark,element('span',o.brand.name),element('span','⠿','grip'));
    bindOffer(b,o.id);box.append(b);
   }
   nav.append(box);
  }
  if(!nav.children.length)nav.append(element('p','Sin coincidencias.'));
 }
 function bindOffer(button,id){
  let origin=null,ghost=null,suppressClick=false;
  function reset(){
   ghost?.remove();ghost=null;origin=null;canvas.classList.remove('dragging');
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
    ghost.append(button.querySelector('.mark').cloneNode(true),element('span',offers.get(id).brand.name));
    document.body.append(ghost);canvas.classList.add('dragging');suppressClick=true;
   }
   if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';}
  };
  button.onpointerup=e=>{
   const dropped=ghost&&canvas.contains(document.elementFromPoint(e.clientX,e.clientY));
   if(dropped){
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
    const candidates=nodes.filter(n=>offers.get(id).nodes.includes(n.id)&&(!zone.value||zone.value===n.zone));
    candidates.sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y));
    if(candidates.length)placements.set(id,candidates[0].id);
   }
   reset();if(dropped)select(id,false);
  };
  button.onpointercancel=reset;
  button.onlostpointercapture=reset;
  button.onclick=e=>{if(!suppressClick||e.detail===0)select(id);suppressClick=false;};
 }
 function inspectNode(id){flow.value='';node=id;selected=null;render();showContext();}
 function drawLogos(){
  map.querySelector('.brands')?.remove();
  const ns='http://www.w3.org/2000/svg';
  function svgEl(tag,attrs){
   const el=document.createElementNS(ns,tag);
   for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
   return el;
  }
  const group=svgEl('g',{class:'brands'}),bins=new Map();
  for(const id of layers){
   const o=offers.get(id),anchor=placements.get(id)??o.nodes[0];
   if(!bins.has(anchor))bins.set(anchor,[]);
   bins.get(anchor).push(o);
  }
  for(const [anchor,items] of bins){
   const n=nodes.find(n=>n.id===anchor);
   items.forEach((o,i)=>{
    const col=i%3,row=Math.floor(i/3),x=n.x+(col-(Math.min(items.length,3)-1)/2)*33,y=n.y-38-row*17;
    const badge=svgEl('g',{class:'vendor-badge',transform:'translate('+x+' '+y+')',role:'button',tabindex:'0','aria-label':o.brand.name+' · '+o.family.name});
    const title=svgEl('title',{});title.textContent=o.brand.name+' · '+o.family.name;
    badge.append(title,svgEl('rect',{x:-17,y:-9,width:34,height:17,rx:4}),svgEl('image',{href:o.brand.logo,x:-15,y:-8,width:30,height:14}));
    badge.onclick=()=>select(o.id);badge.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(o.id);}};
    group.append(badge);
   });
  }
  map.append(group);
 }
 function render(){
  const scenario=scenarios.find(s=>s.id===flow.value);
  const steps=new Map(scenario?.path.slice(1).map((b,i)=>[edgeKey(scenario.path[i],b),b]));
  const current=offers.get(selected),ids=new Set(scenario?scenario.path:current?current.nodes:node?[node]:[...layers].flatMap(id=>offers.get(id).nodes));
  map.querySelectorAll('.node').forEach(el=>{el.classList.toggle('on',ids.has(el.dataset.id));el.classList.toggle('inactive',!!ids.size&&!ids.has(el.dataset.id));});
  map.querySelectorAll('.link').forEach(el=>{const {from,to}=el.dataset;
   const dest=steps.get(edgeKey(from,to)),on=scenario?!!dest:ids.has(from)&&ids.has(to);
   const motion=el.querySelector('animateMotion');motion.setAttribute('keyPoints',dest===from?'1;0':'0;1');motion.setAttribute('keyTimes','0;1');motion.setAttribute('calcMode','linear');el.classList.toggle('on',on);el.classList.toggle('muted-link',!!ids.size&&!on);el.querySelector('circle').style.display=running&&(!ids.size||on)?'':'none';});
  drawLogos();
  traffic.setAttribute('aria-pressed',String(running));
  running?map.unpauseAnimations():map.pauseAnimations();
  $('activeCount').textContent=layers.size+(layers.size===1?' solución activa':' soluciones activas');
  const list=$('activeList');list.replaceChildren();
  for(const id of layers){const o=offers.get(id),b=element('button',o.family.name+' · '+o.brand.name);b.setAttribute('aria-pressed',String(id===selected));b.onclick=()=>select(id);list.append(b);}
  document.querySelectorAll('.offer').forEach(b=>{b.classList.toggle('selected',b.dataset.offer===selected);b.setAttribute('aria-pressed',String(layers.has(b.dataset.offer)));});
  ctx.replaceChildren();
  if(scenario){
   ctx.append(element('div','RECORRIDO SIMULADO','eyebrow'),element('h3',scenario.name),element('p',scenario.path.map(id=>nodes.find(n=>n.id===id).label).join(' → ')));
  }else if(current){
   ctx.append(element('div',current.brand.brand+' · '+current.brand.region,'eyebrow'),element('h3',current.family.name+' · '+current.brand.name),element('p',current.family.description));
   const ul=element('ul');for(const f of current.features)ul.append(element('li',featureLabels[f]??f));ctx.append(ul);
   ctx.append(element('p','Zona simulada · '+nodes.filter(n=>ids.has(n.id)).map(n=>n.label).join(', ')));
   const actions=element('div','','actions'),remove=element('button','Retirar del tapiz'),source=element('a','Ficha del fabricante');
   source.href=current.source??current.brand.source;source.target='_blank';source.rel='noopener noreferrer';
   remove.onclick=()=>{layers.delete(selected);selected=[...layers].at(-1);persist();render();};
   actions.append(remove,source);ctx.append(actions);
  }else if(node){
   ctx.append(element('div','INSPECTOR DE NODO','eyebrow'),element('h3',nodes.find(n=>n.id===node).label),element('p','Soluciones aplicables a este punto del escenario.'));
   const box=element('div','','nodeoffers');for(const o of offers.values()){if(!available(o)||!o.nodes.includes(node))continue;const b=element('button',o.family.name+' · '+o.brand.name);b.onclick=()=>select(o.id);box.append(b);}ctx.append(box);
  }else ctx.append(element('div','INSPECTOR','eyebrow'),element('h3','Activa una solución'),element('p','Arrastra un fabricante al tapiz o pulsa su logo. Verás sus funciones y los nodos donde interviene.'));
 }
 renderMap(map,inspectNode);
 region.onchange=()=>{for(const id of layers)if(!available(offers.get(id)))layers.delete(id);if(!layers.has(selected))selected=[...layers].at(-1);catalog();render();persist();};
 $('query').oninput=()=>{catalog();render();};
 traffic.onclick=()=>{running=!running;persist();render();};
 catalog();render();
}
start().catch(()=>{$('context').textContent='No se ha podido cargar el simulador. Recarga la página para volver a intentarlo.';});
