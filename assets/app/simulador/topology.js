export const nodes = [
  ['hq','Sede central',114,115,'building','mint'], ['branch','Delegación',114,273,'building','mint'],
  ['mobile','Usuario móvil',114,437,'phone','mint'], ['switch','Switch',305,105,'switch','mint'],
  ['router','Router',305,258,'router','amber'], ['wan','WAN',496,232,'globe','amber'],
  ['internet','Internet',485,427,'globe','cyan'], ['firewall','Firewall',674,231,'wall','violet'],
  ['cloud','Cloud / SaaS',689,426,'cloud','cyan'], ['dc','Datacenter',855,222,'rack','violet'],
  ['server','Servidor',855,75,'rack','violet'], ['storage','Cabina',855,416,'storage','violet']
].map(([id,label,x,y,type,tone])=>({id,label,x,y,type,tone}));
export const edges=[
 ['hq','switch'],['branch','router'],['switch','router'],['router','wan'],['wan','firewall'],['firewall','dc'],['dc','server'],['dc','storage'],['mobile','internet'],['internet','cloud'],['wan','internet'],['firewall','cloud'],['cloud','storage']
];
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
export function renderMap(svg,onNode){
 const byId=Object.fromEntries(nodes.map(n=>[n.id,n]));
 function path([a,b]){
  const u=byId[a],v=byId[b],x=(u.x+v.x)/2;
  return 'M'+u.x+' '+u.y+' C'+x+' '+u.y+' '+x+' '+v.y+' '+v.x+' '+v.y;
 }
 svg.innerHTML='<title>Topología de red corporativa</title>'+edges.map((e,i)=>'<g class="link" data-from="'+e[0]+'" data-to="'+e[1]+'"><path id="route'+i+'" d="'+path(e)+'"/><circle r="3"><animateMotion dur="'+(3+i%3)+'s" begin="-'+(i*.7)+'s" repeatCount="indefinite"><mpath href="#route'+i+'"/></animateMotion></circle></g>').join('')+nodes.map(n=>'<g class="node '+n.tone+'" transform="translate('+n.x+' '+n.y+')" data-id="'+n.id+'" tabindex="0" role="button" aria-label="'+n.label+'"><title>'+n.label+'</title><ellipse class="halo" cy="15" rx="47" ry="21"/><path class="pedestal" d="m-40 12 38-20 43 20-39 22z"/><g transform="translate(0 -12)">'+equipment[n.type]+'</g><text y="57">'+n.label+'</text></g>').join('');
 svg.querySelectorAll('.node').forEach(el=>{
  el.onclick=()=>onNode(el.dataset.id);
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click();}};
 });
}
