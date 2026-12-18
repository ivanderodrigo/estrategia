import {zones,nodes,edges,mapView} from './network.js?v=20261203c';
export {zones,nodes,edges,scenarios,edgeKey} from './network.js?v=20261203c';
const equipment={
 building:'<path class="top" d="m-25 -9 24 -14 25 14 -24 14z"/><path class="left" d="m-25 -9 25 14v31l-25-14z"/><path class="right" d="m0 5 24-14v31L0 36z"/><path class="etch" d="m-20 1 14 8m-14-1 14 8m-14-1 14 8M6 9l12-7M6 17l12-7M6 25l12-7"/>',
 rack:'<path class="top" d="m-20 -17 18-10 23 12L3-4z"/><path class="left" d="M-20-17 3-4v40l-23-12z"/><path class="right" d="m3-4 18-11v40L3 36z"/><path class="etch" d="m-16-7 14 8m-14 1 14 8m-14 2 14 8m-14 2 14 8"/>',
 phone:'<path class="left" d="m-12-19 18-8 7 3v43l-21 11-5-3z"/><path class="right" d="m-8-16 21-8v43L-8 30z"/><path class="etch" d="m-4-10 13-6v29l-13 6zM0 22l6-3"/>',
 wall:'<path class="top" d="m-26-8 12-8L28-1 15 7z"/><path class="left" d="m-26-8 41 15v23l-41-15z"/><path class="right" d="m15 7 13-8v22l-13 9z"/><path class="etch" d="m-26 0 41 15m-41-8 41 15m-27-25v7m14-2v7m-24-1v7m15-3v7"/>',
 cloud:'<path class="top" d="M-22 17c-15-2-14-23 0-25 3-22 34-23 39-2 17-3 23 21 5 26z"/><path class="etch" d="M-18 10H19"/>',
 globe:'<circle r="23" cy="1" class="right"/><g class="etch"><ellipse cy="1" rx="10" ry="23"/><path d="M-22 0h44m-40-12q18 8 36 0m-36 25q18-8 36 0"/></g>'
};
const slab='<path class="top" d="m-29 1 21-13L29 1 8 15z"/><path class="left" d="m-29 1 37 14v9l-37-14z"/><path class="right" d="M8 15 29 1v9L8 24z"/><path class="etch" d="m-23 7 3 1m3 1 3 1m3 1 3 1"/>';
equipment.switch=slab; equipment.storage=slab+'<g transform="translate(0 -11)">'+slab+'</g>';
equipment.router=slab+'<path class="etch" d="M-15-4v-16M14-1v-18m-22 19 14 5"/>';
equipment.ap='<ellipse class="top" rx="22" ry="9" cy="8"/><path class="etch" d="M-17-10q17-17 34 0m-26 5q9-9 18 0"/><circle fill="currentColor" r="2" cy="0"/>';
equipment.laptop='<path class="right" d="m-20-17 34 5v25l-34-5z"/><path class="top" d="m-20 8 34 5 10 8-34-4z"/>';
equipment.app='<rect class="right" x="-21" y="-17" width="42" height="32" rx="4"/><path class="etch" d="M-19-8h38m-31 10 6-4-6-4m12 11h9"/>';
equipment.db='<path class="right" d="M-19-12h38v25c0 11-38 11-38 0z"/><ellipse class="top" cy="-12" rx="19" ry="8"/><path class="etch" d="M-19 0q18 12 38 0"/>';
equipment.chip='<rect class="right" x="-15" y="-15" width="30" height="30" rx="2"/><path class="etch" d="M-9-21v6m9-6v6m9-6v6m-18 30v6m9-6v6m9-6v6M-21-9h6m-6 9h6m-6 9h6m30-18h6m-6 9h6m-6 9h6"/>';
equipment.radio='<path class="etch" d="m-12 20 12-36 12 36m-19-10h14m-25-24q-8 9 0 17m36-17q8 9 0 17"/>';
equipment.key='<circle class="top" cx="-9" cy="-6" r="12"/><path class="etch" d="m0 1 17 18 5-6m-11 0 5-6"/>';
const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
function path(route){
 const first=byId[route[0]],segments=['M'+first.x+' '+first.y];
 for(let i=1;i<route.length;i++){
  const u=byId[route[i-1]],v=byId[route[i]],x=(u.x+v.x)/2;
  segments.push('C'+x+' '+u.y+' '+x+' '+v.y+' '+v.x+' '+v.y);
 }
 return segments.join(' ');
}
export function drawPacket(svg,route,running,color,speed=1,offset=0){
 if(!route)return;
 const ns='http://www.w3.org/2000/svg',packet=document.createElementNS(ns,'circle');
 packet.setAttribute('class','flow-packet');packet.setAttribute('r',5.5);
 packet.style.fill=color;svg.append(packet);
 if(route.length===1||!running){
  packet.setAttribute('cx',byId[route[0]].x);packet.setAttribute('cy',byId[route[0]].y);return;
 }
 const motion=document.createElementNS(ns,'animateMotion');
 motion.setAttribute('path',path(route));motion.setAttribute('dur',Math.max(2,route.length*.8)/speed+'s');
 motion.setAttribute('repeatCount','indefinite');packet.append(motion);if(typeof motion.beginElementAt==='function')motion.beginElementAt(-offset/speed);else motion.beginElement();
}
export function renderMap(svg,onNode){
 svg.setAttribute('viewBox',mapView);
 const panels=zones.map(z=>'<g class="zone '+z.tone+'"><rect x="'+z.x+'" y="'+z.y+'" width="366" height="304" rx="14"/><text x="'+(z.x+16)+'" y="'+(z.y+30)+'">'+z.name+'</text></g>').join('');
 svg.innerHTML='<title>Topología de red corporativa</title><defs><linearGradient id="deviceSurface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#294d61"/><stop offset="1" stop-color="#102433"/></linearGradient><radialGradient id="nodeLight"><stop stop-color="#81edff" stop-opacity=".24"/><stop offset="1" stop-color="#81edff" stop-opacity="0"/></radialGradient><pattern id="atlasGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#385466" stroke-opacity=".22" stroke-width=".6"/></pattern></defs><rect x="0" y="0" width="1550" height="1310" fill="url(#atlasGrid)" pointer-events="none"/>'+panels+edges.map((e,i)=>'<g class="link" data-from="'+e[0]+'" data-to="'+e[1]+'"><path id="route'+i+'" d="'+path(e)+'"/><circle r="3"><animateMotion dur="'+(3+i%3)+'s" begin="-'+(i*.7)+'s" repeatCount="indefinite"><mpath href="#route'+i+'"/></animateMotion></circle></g>').join('')+nodes.map(n=>'<g class="node '+n.tone+'" transform="translate('+n.x+' '+n.y+')" data-id="'+n.id+'" tabindex="0" role="button" aria-label="'+n.label+'"><title>'+n.label+'</title><circle class="node-aura" cy="0" r="53" fill="url(#nodeLight)"/><rect class="node-tile pedestal" x="-38" y="-35" width="76" height="70" rx="14"/><ellipse class="halo" cy="20" rx="34" ry="10"/><g transform="translate(0 -7) scale(.91)">'+equipment[n.type]+'</g><circle class="node-led" cx="29" cy="-26" r="3"/><text y="52">'+n.label+'</text></g>').join('');
 svg.querySelectorAll('.node').forEach(el=>{
  el.onclick=()=>onNode(el.dataset.id);
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click();}};
 });
}
