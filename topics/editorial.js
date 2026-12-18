/* Topic Studio · Studio-grade art direction 5.0
   Photo fragments are taken exclusively from the existing Premium artwork.
   The original full slides remain immutable. No third-party image service. */
(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg', W=1600,H=900;
const D=window.TopicEditorialData||{},edition='premium-20261203';
const photoSpecs={
 board:['dora',1,.53,.105,.425,.215],
 brand:['dora',1,.765,.022,.222,.071],
 bank:['dora',2,.595,.205,.395,.60],
 soc:['dora',6,.58,.115,.41,.76],
 tlpt:['dora',12,.435,.10,.55,.255],
 engineer:['dora',25,.675,.095,.315,.475],
 workshop:['dora',29,.69,.095,.30,.37],
 industrial:['nis2',1,.755,.145,.235,.32],
 eu:['nis2',4,.62,.095,.37,.225],
 ot:['nis2',21,.62,.095,.37,.48],
 workshop2:['nis2',29,.65,.095,.34,.36],
 analyst:['nis2',21,.62,.095,.37,.48]
};
const ART={"DORA":{"2":["bank","scene","Servicio bancario"],"3":[null,"legal","17 ENE 2025"],"4":[null,"ledger","Perímetro financiero"],"5":[null,"orbit","Función crítica"],"6":[null,"executive","ART. 5"],"7":[null,"pillars","5 bloques"],"8":[null,"cycle","Riesgo TIC"],"9":[null,"clock","Plazos DORA"],"10":[null,"funnel","Clasificación"],"11":[null,"lab","Programa de pruebas"],"13":[null,"contract","ART. 28 / 30"],"14":[null,"split","TIC / CTPP"],"15":[null,"tree","Supervisión"],"16":[null,"legal","ART. 35 / 50"],"17":[null,"history","Casos históricos"],"18":[null,"chain","Cadena del servicio"],"19":[null,"diagnostic","Localizar el fallo"],"20":[null,"stack","Disponibilidad"],"21":[null,"orbit","Superficie API"],"22":[null,"triptych","Aplicaciones y datos"],"23":[null,"gate","Acceso de terceros"],"24":[null,"matrix","Identidad"],"25":["engineer","scene","Contexto SOC"],"26":[null,"spectrum","Capacidades SOC"],"27":[null,"split","Pruebas / TLPT"],"28":[null,"stack","Validación y resiliencia"],"29":["workshop","scene","Workshop"],"30":[null,"manifesto","Resiliencia"]},"NIS2":{"1":["industrial","scene","Servicios esenciales"],"2":[null,"triptych","Impacto social"],"3":[null,"legal","17 OCT 2024"],"5":[null,"decision","Ámbito"],"6":[null,"split","Dos categorías"],"7":[null,"executive","ART. 20"],"8":[null,"ledger","ART. 21"],"9":[null,"triptych","Hospital · fábrica · cloud"],"10":[null,"chain","Proporcionalidad"],"11":[null,"clock","24 h · 72 h · 1 mes"],"12":[null,"matrix","Impacto"],"13":[null,"numbers","10 M€ / 7 M€"],"14":[null,"tree","Coordinación"],"15":[null,"history","España"],"16":[null,"split","Lex specialis"],"17":[null,"case","HSE · Irlanda 2021"],"18":[null,"pillars","Casos de uso"],"19":[null,"gate","Acceso remoto"],"20":[null,"spectrum","Acceso IT / OT"],"21":["ot","scene","Protección industrial"],"22":[null,"stack","IT / OT"],"23":[null,"cycle","Gestión de incidentes"],"24":[null,"matrix","Detección y respuesta"],"25":[null,"orbit","Ciclo de aplicaciones"],"26":[null,"ledger","Aplicaciones / datos"],"27":[null,"diagnostic","Continuidad"],"28":[null,"stack","Recuperación"],"29":["workshop2","scene","90 minutos"],"30":[null,"manifesto","Valor operativo"]}};
const cache=new Map(),pending=new Map();let sequence=0;
function spec(s){return s&&s.edition===edition&&s.imageKey&&D[s.topic]?.[Number(s.number)];}
function has(s){return !!spec(s);}
function ready(s){const d=spec(s);return !!d;}
function prepare(images){
 return Promise.all(Object.entries(photoSpecs).map(async([name,p])=>{
  const [topic,num,x,y,w,h]=p,id=edition+'-'+topic+'-'+String(num).padStart(2,'0'),src=images.get(id);
  if(!src||cache.has(name))return;
  if(pending.has(name))return pending.get(name);
  const job=(async()=>{try{
   const img=new Image();img.src=src;await img.decode();
   const c=document.createElement('canvas'),sw=img.naturalWidth*w,sh=img.naturalHeight*h,scale=Math.min(1,1050/Math.max(sw,sh));c.width=Math.max(1,Math.round(sw*scale));c.height=Math.max(1,Math.round(sh*scale));const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
   if('filter' in ctx&&name!=='brand')ctx.filter='brightness(1.16) saturate(1.20) contrast(1.08)';
   ctx.drawImage(img,img.naturalWidth*x,img.naturalHeight*y,sw,sh,0,0,c.width,c.height);
   // Isolate the authentic wordmark / rosette from DORA 01, keeping the white
   // lettering and saturated brand colours and removing the dark photo backing.
   if(name==='brand'){const im=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<im.data.length;i+=4){const r=im.data[i],g=im.data[i+1],b=im.data[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);const luminance=.2126*r+.7152*g+.0722*b;const bright=Math.max(0,Math.min(1,(luminance-82)/100));const color=(hi>100&&hi-lo>45&&(r>b*.78||g>r*1.35))?Math.max(0,Math.min(1,(hi-88)/90)):0;im.data[i+3]=Math.round(255*Math.max(bright,color));}ctx.putImageData(im,0,0);cache.set(name,c.toDataURL('image/png'));}
   else cache.set(name,c.toDataURL('image/jpeg',.94));
  }catch(e){console.warn('Editorial photo unavailable',name,e.message)}finally{pending.delete(name)}})();pending.set(name,job);return job;
 })).then(()=>cache.size);
}
function node(tag,a={},t){const n=document.createElementNS(NS,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));if(t!=null)n.textContent=t;return n;}
const font='Arial, Helvetica, sans-serif',white='#F6FAFF',muted='#C6D9E7',cyan='#27EDF3',pink='#FF28B3',navy='#071628';
let measureCtx;
function measure(t,size,bold){try{if(!measureCtx)measureCtx=document.createElement('canvas').getContext('2d');if(measureCtx){measureCtx.font=(bold?'700 ':'400 ')+size+'px Arial';return measureCtx.measureText(t).width;}}catch{}return [...t].length*size*.57;}
function linesFor(text,width,size,bold){let result=[];for(let p of String(text||'').split('\n')){let line='';for(let word of p.split(/\s+/).filter(Boolean)){if(line&&measure(line+' '+word,size,bold)>width){result.push(line);line='';}line+=(line?' ':'')+word;}if(line)result.push(line);}return result.length?result:[''];}
function fitted(text,width,height,preferred,min,bold=false){let size=preferred,lines=[];while(size>=min){lines=linesFor(text,width,size,bold);if(lines.length*size*1.16<=height&&lines.every(l=>measure(l,size,bold)<=width))break;size--;}if(size<min){size=min;lines=linesFor(text,width,size,bold);}return {size,lines,leading:size*1.16};}
function render(s,index){
 const d=spec(s);if(!d)return null;
 const [layout,oldPhoto,headline,sub,items,takeaway]=d; const art=ART[s.topic][Number(s.number)]; const [photo,concept,caption]=art;
 const uid='te'+(++sequence)+'-',svg=node('svg',{viewBox:'0 0 1600 900',role:'img','aria-label':headline});
 const defs=node('defs');svg.append(defs);
 const grad=(name,stops,x1='0%',y1='0%',x2='100%',y2='100%')=>{let g=node('linearGradient',{id:uid+name,x1,y1,x2,y2});stops.forEach(([offset,color,opacity])=>g.append(node('stop',{offset,'stop-color':color,'stop-opacity':opacity??1})));defs.append(g);return 'url(#'+uid+name+')';};
 const back=grad('back',[['0%','#060E23'],['48%','#071A31'],['100%','#092A40']]);
 const edge=grad('edge',[['0%',pink],['47%','#AC69E8'],['100%',cyan]],'0%','0%','100%','0%');
 const blue=grad('blue',[['0%','#0B3852',.94],['100%','#06182B',.96]]);
 const mag=grad('mag',[['0%','#37193F',.94],['60%','#0B2039',.95],['100%','#07192D',.97]]);
 const overlay=grad('overlay',[['0%','#061328',.30],['55%','#061328',0],['100%','#061328',.36]],'0%','0%','100%','100%');
 const wash=grad('wash',[['0%',pink,.34],['30%','#0C1C3A',0],['70%','#10243C',0],['100%',cyan,.27]],'0%','0%','100%','100%');
 const r=(x,y,w,h,fill,attrs={})=>node('rect',{x,y,width:w,height:h,fill,...attrs});
 const p=(d,fill='none',attrs={})=>node('path',{d,fill,...attrs});
 const c=(cx,cy,r,fill,attrs={})=>node('circle',{cx,cy,r,fill,...attrs});
 const l=(x1,y1,x2,y2,stroke,attrs={})=>node('line',{x1,y1,x2,y2,stroke,...attrs});
 const t=(x,y,value,size=26,color=white,bold=false,attrs={})=>node('text',{x,y,fill:color,'font-size':size,'font-family':font,'font-weight':bold?700:400,...attrs},value);
 function block(text,x,y,w,h,preferred=28,min=18,color=white,bold=false,attrs={}){
  const fit=fitted(text,w,h,preferred,min,bold);fit.lines.forEach((v,i)=>svg.append(t(x,y+fit.size+i*fit.leading,v,fit.size,color,bold,attrs)));return fit.lines.length*fit.leading;
 }
 function panel(x,y,w,h,accent=cyan,fill=blue){
 const edgeColor=accent===pink?'#FF52C5':'#63F4FC';
 svg.append(r(x,y,w,h,'none',{rx:14,stroke:accent,'stroke-width':12,'stroke-opacity':'.065'}),r(x,y,w,h,'none',{rx:14,stroke:accent,'stroke-width':6,'stroke-opacity':'.13'}),r(x,y,w,h,fill,{rx:14,stroke:edgeColor,'stroke-width':2,'stroke-opacity':'.94'}),l(x+14,y+1,x+w*.42,y+1,'#FFFFFF',{'stroke-width':1.7,'stroke-opacity':'.68'}));
 }
 function glyph(x,y,kind,accent=cyan){
  const g=node('g',{transform:'translate('+x+' '+y+')',fill:'none',stroke:accent,'stroke-width':3.3,'stroke-linecap':'round','stroke-linejoin':'round'});
  const shapes=[
    ['M23 3 L43 11 V24 Q41 38 23 46 Q5 38 3 24 V11 Z','M13 24 L20 31 L33 17'],
    ['M6 9 H40 V35 H6 Z','M14 43 H32 M23 35 V43','M11 26 L18 19 L24 25 L34 14'],
    ['M6 11 H40 V38 H6 Z','M14 5 V17 M32 5 V17 M6 21 H40','M15 30 L21 35 L31 25'],
    ['M23 3 V14 M23 32 V43 M3 23 H14 M32 23 H43','M23 9 A14 14 0 1 1 22.9 9','M23 18 A5 5 0 1 1 22.9 18'],
    ['M6 35 L6 11 L23 3 L40 11 V35 L23 43 Z','M6 11 L23 21 L40 11 M23 21 V43'],
    ['M9 35 L9 23 M19 35 V15 M29 35 V8 M39 35 V4 M4 40 H44'],
    ['M10 19 V13 A13 13 0 0 1 36 13 V19','M7 19 H39 V43 H7 Z','M23 29 V35'],
    ['M6 24 L18 12 L27 21 L40 8 M31 8 H40 V17','M6 39 H40'],
    ['M5 8 H41 V38 H5 Z','M12 16 H34 M12 24 H34 M12 32 H25'],
    ['M6 16 L23 6 L40 16 M10 19 V35 M20 19 V35 M30 19 V35 M40 39 H5'],
    ['M5 15 H41 M12 15 V39 M34 15 V39 M5 39 H41','M14 5 H32 V15'],
    ['M8 5 H37 V41 H8 Z M14 13 H30 M14 21 H30 M14 29 H24']
  ];
  shapes[kind%shapes.length].forEach(a=>g.append(p(a)));svg.append(g);
 }
 function card(x,y,w,h,item,i,style='card'){
  let ac=i%2?cyan:pink;
  panel(x,y,w,h,ac,i%2?blue:mag);
  glyph(x+24,y+22,i+Number(s.number||0),ac);
  block(item[0],x+88,y+20,w-112,66,style==='grid'?29:32,22,white,true);
  svg.append(l(x+22,y+83,x+w-22,y+83,ac,{'stroke-width':1.5,'stroke-opacity':'.55'}));
  block(item[1],x+24,y+100,w-48,h-112,style==='grid'?25:28,19,muted);
 }


 const number=Number(s.number||index+1),isN=s.topic==='NIS2',accent=isN?'#58E1D2':'#FF49BC',secondary=isN?'#B7A0FF':'#61E6F3';
 const light=['ledger','legal','contract','history','case'].includes(concept);
 const paper=light?'#F0F4F7':'#091B31',ink=light?'#132B43':white,soft=light?'#38536A':muted,rule=light?'#B9CBD7':'#35546F',ac=light?'#883C83':accent;
 const palette=[ac,light?'#126C82':secondary,light?'#314E85':'#BBA5FF',light?'#8D5634':'#F2C08F'];
 const ellipse=(cx,cy,rx,ry,fill,extra={})=>node('ellipse',{cx,cy,rx,ry,fill,...extra});
 const fill=grad('studioBase',[['0%',paper],['100%',light?'#DCE7ED':'#112C43']]);
 svg.append(r(0,0,W,H,fill));
 const scene=photo&&cache.get(photo);
 if(scene){
  const fade=grad('sceneFade',[['0%',paper,1],['42%',paper,.92],['72%',paper,.08],['100%',paper,0]],'0%','0%','100%','0%');
  svg.append(node('image',{x:690,y:0,width:910,height:820,href:scene,preserveAspectRatio:'xMidYMin slice'}),r(0,0,W,820,fade),r(0,760,W,140,paper));
 }else{
  // Deliberately no stock face, globe or recycled photographic background.
  svg.append(p('M1600 0 H1485 L1600 115 Z',ac,{'fill-opacity':'.19'}),p('M1600 0 H1560 L1600 40 Z',ac));
 }
 svg.append(r(0,0,13,H,ac),t(56,52,'WESTCON LO CUENTA FÁCIL',21,ink,true,{'letter-spacing':'1.1'}));
 const brand=cache.get('brand');
 if(brand&&!light)svg.append(node('image',{x:1250,y:15,width:290,height:63,href:brand,preserveAspectRatio:'xMidYMid meet'}));
 else svg.append(t(1540,51,'Westcon Comstor',25,ink,true,{'text-anchor':'end'}));
 svg.append(t(56,98,s.topic+'  /  '+String(number).padStart(2,'0')+'     '+caption.toUpperCase(),18,ac,true,{'letter-spacing':'1.5'}));
 const headlineWidth=scene?950:1480;
 const hh=block(headline,56,113,headlineWidth,142,scene?59:64,39,ink,true,{'letter-spacing':'-1.6'});
 block(sub,58,Math.max(207,122+hh),scene?940:1460,83,28,21,soft);
 svg.append(l(56,305,1544,305,rule,{'stroke-width':1.5}));
 function cell(it,x,y,w,h,i,opts={}){
  const col=palette[i%palette.length], surface=light?'#FFFFFF':'#0B263E';
  if(opts.box!==false)svg.append(r(x,y,w,h,surface,{rx:opts.round??12,stroke:rule,'stroke-width':1.2,'fill-opacity':'.95'}));
  svg.append(r(x,y,5,h,col,{rx:2}));
  const pad=20,ty=y+16, titleH=opts.titleH??62;
  block(it[0],x+pad,ty,w-2*pad,titleH,opts.titleSize??32,20,col,true);
  block(it[1],x+pad,ty+titleH+7,w-2*pad,h-titleH-37,opts.bodySize??26,18,ink);
 }
 function row(it,x,y,w,h,i,labelW){
  const col=palette[i%palette.length];svg.append(l(x,y+h,x+w,y+h,rule,{'stroke-width':1.2}),r(x,y+12,5,h-24,col,{rx:2}));
  block(it[0],x+21,y+9,labelW-35,h-18,27,19,col,true);
  block(it[1],x+labelW,y+9,w-labelW-14,h-18,27,19,ink);
 }
 const n=items.length;
 if(concept==='scene'){
  // Every photographic crop is assigned to exactly one redesigned slide.
  const w=scene?970:1488,g=14,cols=2,rn=Math.ceil(n/cols),cw=(w-g)/2,ch=(445-(rn-1)*g)/rn;
  items.forEach((it,i)=>cell(it,56+(i%2)*(cw+g),326+Math.floor(i/2)*(ch+g),cw,ch,i));
 }else if(concept==='ledger'||concept==='contract'||concept==='matrix'){
  const x=56,y=329,w=1488,h=442,labelW=concept==='contract'?400:concept==='matrix'?490:445;
  svg.append(r(x,y,w,42,light?'#183A55':'#1A4360',{rx:5}),t(x+20,y+28,'ÁMBITO / CAPACIDAD',19,white,true),t(x+labelW,y+28,'APLICACIÓN / IMPLICACIÓN',19,white,true));
  items.forEach((it,i)=>row(it,x,y+42+i*(h-42)/n,w,(h-42)/n,i,labelW));
 }else if(concept==='legal'||concept==='executive'||concept==='case'){
  // Typography-led editorial spread; the left-hand folio is the visual anchor.
  svg.append(r(56,329,424,442,light?'#18334D':'#102F49',{rx:8}),r(56,329,424,8,ac));
  block(caption,82,365,372,200,concept==='legal'?61:54,29,white,true);
  svg.append(l(82,582,451,582,light?'#64829A':rule,{'stroke-width':1.5}));
  block(s.topic,82,613,350,105,73,45,'#78E3EC',true);
  items.forEach((it,i)=>row(it,520,329+i*442/n,1024,442/n,i,335));
 }else if(concept==='clock'||concept==='history'){
  const gap=25,w=(1488-gap*(n-1))/n,y=347,rail=510;
  svg.append(l(84,rail,1510,rail,ac,{'stroke-width':4}));
  items.forEach((it,i)=>{const x=56+i*(w+gap),col=palette[i%palette.length];block(it[0],x+12,y,w-24,131,62,31,col,true);svg.append(c(x+w/2,rail,13,paper,{stroke:col,'stroke-width':5}),l(x+w/2,rail+13,x+w/2,rail+44,col,{'stroke-width':2}));cell(['',it[1]],x,rail+47,w,202,i,{titleH:1,bodySize:29});});
 }else if(concept==='orbit'||concept==='cycle'){
  const cx=800,cy=553,rad=131;
  svg.append(c(cx,cy,rad+36,'none',{stroke:rule,'stroke-width':1.5,'stroke-dasharray':'5 11'}),c(cx,cy,rad,light?'#183A55':'#143A55',{stroke:ac,'stroke-width':3}));
  const center=concept==='cycle'?'CICLO':caption;
  block(center,cx-105,cy-65,210,130,38,23,white,true);
  const pos=[[56,327],[56,558],[1068,327],[1068,558]];
  items.forEach((it,i)=>{const [x,y]=pos[i],w=476,h=205,col=palette[i%palette.length];svg.append(p('M'+(i<2?x+w:x)+' '+(y+102)+' L'+(i<2?cx-rad:cx+rad)+' '+cy,'none',{stroke:col,'stroke-width':2.5}));cell(it,x,y,w,h,i);});
 }else if(concept==='chain'||concept==='decision'||concept==='gate'||concept==='diagnostic'){
  const gap=20,w=(1488-gap*(n-1))/n;
  items.forEach((it,i)=>{const x=56+i*(w+gap),col=palette[i%palette.length],y=concept==='decision'?350+i*25:concept==='diagnostic'?365+(i%2)*55:355;
   svg.append(t(x+12,y+52,String(i+1).padStart(2,'0'),50,col,true));
   const arrow='M'+x+' '+(y+72)+' H'+(x+w-21)+' L'+(x+w)+' '+(y+102)+' L'+(x+w-21)+' '+(y+132)+' H'+x+' Z';
   svg.append(p(arrow,col,{'fill-opacity':'.20',stroke:col,'stroke-width':1.5}));cell(it,x,y+151,w,214,i,{titleH:62});});
 }else if(concept==='stack'||concept==='spectrum'){
  const h=434/n;
  items.forEach((it,i)=>{const col=palette[i%palette.length],x=56+(concept==='stack'?i*30:0),y=331+i*h,w=1488-(concept==='stack'?i*60:0);
   svg.append(r(x,y,w,h-8,light?'#FFFFFF':'#102A42',{rx:7,stroke:col,'stroke-width':1.4}),r(x,y,11,h-8,col));
   block(it[0],x+26,y+9,430,h-23,27,19,col,true);block(it[1],x+480,y+9,w-503,h-23,28,19,ink,true);});
 }else if(concept==='split'||concept==='numbers'){
  const gap=22,w=(1488-gap)/2,y=330;
  items.slice(0,2).forEach((it,i)=>cell(it,56+i*(w+gap),y,w,240,i,{titleH:79,titleSize:concept==='numbers'?42:38,bodySize:concept==='numbers'?38:30}));
  items.slice(2).forEach((it,i)=>cell(it,56+i*(w+gap),590,w,178,i+2,{titleH:45,titleSize:28,bodySize:25}));
 }else if(concept==='tree'){
  svg.append(r(550,329,500,67,light?'#183A55':'#143C58',{rx:9}),t(800,372,caption.toUpperCase(),27,white,true,{'text-anchor':'middle'}));
  const gap=18,w=(1488-gap*(n-1))/n;
  items.forEach((it,i)=>{const x=56+i*(w+gap),cx=x+w/2,col=palette[i%palette.length];svg.append(p('M800 396 V438 H'+cx+' V468','none',{stroke:col,'stroke-width':2}));cell(it,x,468,w,299,i);});
 }else if(concept==='manifesto'){
  svg.append(t(56,437,'“',116,ac,true));
  block(takeaway,142,350,1300,145,52,34,ink,true);
  const gap=20,w=(1488-gap*(n-1))/n;
  items.forEach((it,i)=>cell(it,56+i*(w+gap),552,w,218,i,{titleH:52}));
 }else{
  // Pillar and triptych compositions deliberately use different column counts.
  const gap=20,w=(1488-gap*(n-1))/n;
  items.forEach((it,i)=>{const x=56+i*(w+gap),col=palette[i%palette.length];svg.append(t(x+18,410,String(i+1).padStart(2,'0'),72,col,true),l(x,435,x+w,435,col,{'stroke-width':3}));cell(it,x,458,w,310,i,{titleH:85,titleSize:32});});
 }
 svg.append(r(56,810,1488,62,light?'#183A55':'#122F47',{rx:5}),r(56,810,7,62,ac));
 block(takeaway,80,819,1440,44,27,19,white,true);
 svg.append(t(1544,891,String(number).padStart(2,'0'),15,soft,true,{'text-anchor':'end'}));
 return svg;
}
window.TopicEditorial={has,ready,prepare,render,photoCount:()=>cache.size,count:Object.values(D).reduce((n,t)=>n+Object.keys(t).length,0)};
})();