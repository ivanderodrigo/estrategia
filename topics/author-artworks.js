/* Topic Studio — colección de autor. Cada lámina tiene composición propia.
 * DORA 02–05. La edición previa y el original completo permanecen disponibles.
 * Textos contrastados con las diapositivas y notas fuente de la edición 03/12/2026.
 */
(()=>{
'use strict';
const NS='http://www.w3.org/2000/svg',E='premium-20261203',W=1920,H=1080;
const ids=new Set([2,3,4,5]),cache=new Map();
let jobs=null,seq=0;
function has(s){return !!(s?.imageKey&&s.edition===E&&s.topic==='DORA'&&ids.has(+s.number));}
function ready(s){return has(s)&&cache.has('logo')&&(+s.number!==2||cache.has('bank'));}
function prepare(images){
 if(jobs)return jobs;
 if(!images.get(E+'-dora-01')||!images.get(E+'-dora-02'))return Promise.resolve();
 jobs=Promise.all([['logo',1,.767,.025,.216,.064],['bank',2,.584,.192,.416,.625]].map(async([key,num,x,y,w,h])=>{
  try{const img=new Image();img.src=images.get(E+'-dora-'+String(num).padStart(2,'0'));await img.decode();
   const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*w);c.height=Math.round(img.naturalHeight*h);const ctx=c.getContext('2d');
   ctx.drawImage(img,img.naturalWidth*x,img.naturalHeight*y,c.width,c.height,0,0,c.width,c.height);
   if(key==='logo'){let d=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){let [r,g,b]=d.data.subarray(i,i+3),hi=Math.max(r,g,b),lo=Math.min(r,g,b),lum=.2126*r+.7152*g+.0722*b;let a=Math.max(0,Math.min(1,(lum-86)/120));if(hi-lo>45&&hi>115&&(r>b*.78||g>r*1.35))a=Math.max(a,Math.min(1,(hi-100)/100));d.data[i+3]=Math.round(255*a);}ctx.putImageData(d,0,0);cache.set(key,c.toDataURL('image/png'));}
   else cache.set(key,c.toDataURL('image/jpeg',.95));
  }catch(e){console.warn('Author artwork asset',key,e);}
 })).finally(()=>{jobs=null});return jobs;
}
function el(tag,a={},value){let n=document.createElementNS(NS,tag);for(let [k,v] of Object.entries(a))n.setAttribute(k,String(v));if(value!=null)n.textContent=value;return n;}
const C={navy:'#071529',dark:'#081B32',white:'#F7FAFF',muted:'#C2D8EA',cyan:'#3AF4F6',mag:'#FF2BA8',gold:'#FFDB79'};
function studio(title,num){
 const id='art'+(++seq)+'-',v=el('svg',{viewBox:'0 0 1920 1080',role:'img','aria-label':title}),d=el('defs');v.append(d);
 const add=(...n)=>v.append(...n);
 const rect=(x,y,w,h,fill,attrs={})=>el('rect',{x,y,width:w,height:h,fill,...attrs});
 const path=(p,fill='none',attrs={})=>el('path',{d:p,fill,...attrs});
 const line=(x1,y1,x2,y2,stroke,attrs={})=>el('line',{x1,y1,x2,y2,stroke,...attrs});
 const circle=(cx,cy,r,fill,attrs={})=>el('circle',{cx,cy,r,fill,...attrs});
 const text=(x,y,t,size,color=C.white,weight=400,attrs={})=>el('text',{x,y,fill:color,'font-size':size,'font-family':'Arial, Helvetica, sans-serif','font-weight':weight,...attrs},t);
 function lines(x,y,a,size,leading,color=C.white,weight=400,attrs={}){a.forEach((s,i)=>add(text(x,y+i*leading,s,size,color,weight,attrs)));}
 function grad(key,stops,x1='0%',y1='0%',x2='100%',y2='100%'){let g=el('linearGradient',{id:id+key,x1,y1,x2,y2});stops.forEach(([o,c,a=1])=>g.append(el('stop',{offset:o,'stop-color':c,'stop-opacity':a})));d.append(g);return 'url(#'+id+key+')';}
 function radial(key,color,alpha=.42){let g=el('radialGradient',{id:id+key});g.append(el('stop',{offset:'0%','stop-color':color,'stop-opacity':alpha}),el('stop',{offset:'100%','stop-color':color,'stop-opacity':0}));d.append(g);return 'url(#'+id+key+')';}
 const edge=grad('edge',[['0%',C.mag],['45%','#7D72DB'],['100%',C.cyan]],'0%','0%','100%','0%'),bg=grad('bg',[['0%','#070F22'],['48%','#071C34'],['100%','#0A2940']]),glass=grad('glass',[['0%','#142F48'],['100%','#091C31']]),hot=radial('hot',C.mag,.28),cool=radial('cool','#00D8EC',.28);
 add(rect(0,0,W,H,bg),el('ellipse',{cx:1820,cy:940,rx:610,ry:390,fill:cool}),el('ellipse',{cx:20,cy:30,rx:430,ry:270,fill:hot}),path('M0 0H224C138 36 62 76 0 152Z','#F326A7',{'fill-opacity':'.72'}),path('M0 0H112C59 15 24 48 0 78Z','#FF78D0',{'fill-opacity':'.55'}));
 function header(){
  add(rect(94,42,554,60,'#09192C',{rx:12,stroke:edge,'stroke-width':2.5}),text(115,81,'WESTCON',30,C.white,800),text(285,81,'LO CUENTA FÁCIL',30,C.white,400));
  if(cache.has('logo'))add(el('image',{x:1470,y:34,width:397,height:73,href:cache.get('logo'),preserveAspectRatio:'xMidYMid meet'}));
  else add(text(1860,80,'Westcon Comstor',32,C.white,700,{'text-anchor':'end'}));
 }
 function footer(msg){add(path('M95 971H1871L1847 1032H70Z','#0D2941',{stroke:edge,'stroke-width':2}),path('M95 971H159L134 1032H70Z',C.mag),text(105,1016,'›',48,C.white,700),text(181,1012,msg,29,C.white,700),text(1861,1060,'DORA  /  '+String(num).padStart(2,'0'),16,C.muted,700,{'text-anchor':'end','letter-spacing':'2'}));}
 function neon(x,y,w,h,accent=C.cyan,fill=glass){add(rect(x,y,w,h,'none',{rx:18,stroke:accent,'stroke-width':16,'stroke-opacity':'.06'}),rect(x,y,w,h,'none',{rx:18,stroke:accent,'stroke-width':7,'stroke-opacity':'.14'}),rect(x,y,w,h,fill,{rx:18,stroke:accent,'stroke-width':2.4}),line(x+22,y+1,x+w*.58,y+1,C.white,{'stroke-width':2,'stroke-opacity':'.68'}));}
 function icon(name,x,y,scale=1,accent=C.cyan){
  const paths={
   shield:['M32 3L59 13V32Q57 50 32 61Q7 50 5 32V13Z','M18 31L28 42L47 20'],
   pulse:['M2 32H15L23 10L35 53L44 25H62'],
   recover:['M49 10A27 27 0 1 0 59 36','M48 1L49 10L39 13','M35 17V34L46 41'],
   checklist:['M15 10H51V60H8V10H15','M20 5H43V16H20Z','M17 29L22 34L31 24M35 29H43','M17 44L22 49L31 39M35 44H43'],
   bank:['M3 21L32 5L61 21Z','M8 25H56M14 28V50M26 28V50M38 28V50M50 28V50M7 54H57M2 60H62'],
   investment:['M6 57H59M12 49V37M24 49V29M36 49V22M48 49V10','M7 28L24 15L34 20L52 3M41 3H52V14'],
   insurance:['M4 28Q10 4 32 4Q54 4 60 28H4Z','M32 28V51Q32 61 43 57','M16 28Q18 14 32 4Q47 15 49 28'],
   crypto:['M32 3L60 17V47L32 61L4 47V17Z','M4 17L32 31L60 17M32 31V61','M18 24L45 10'],
   cloud:['M17 49H48Q62 49 61 35Q60 23 48 24Q44 8 29 10Q15 11 13 24Q1 25 2 38Q3 49 17 49Z'],
   mobile:['M19 3H47V61H19Z','M25 10H41M29 54H37','M24 31L30 37L43 24'],
   network:['M10 10H25V25H10ZM39 10H54V25H39ZM24 39H39V54H24Z','M17 25V32H46V25M32 32V39'],
   app:['M5 8H59V55H5ZM5 19H59','M15 34L24 27M15 34L24 42M49 34L40 27M49 34L40 42'],
   database:['M6 14Q6 4 32 4Q58 4 58 14Q58 24 32 24Q6 24 6 14ZM6 14V47Q6 58 32 58Q58 58 58 47V14','M6 31Q6 41 32 41Q58 41 58 31'],
   person:['M32 4A13 13 0 1 0 32 30A13 13 0 1 0 32 4','M8 60V51Q8 34 32 34Q56 34 56 51V60'],
   document:['M12 4H43L54 15V60H12Z','M43 4V17H54M21 27H45M21 37H45M21 47H38']
  };
  let g=el('g',{transform:'translate('+x+' '+y+') scale('+scale+')',fill:'none',stroke:accent,'stroke-width':3.3,'stroke-linecap':'round','stroke-linejoin':'round'});
  (paths[name]||paths.shield).forEach(p=>g.append(path(p)));add(g);
 }
 return {id,v,d,add,rect,path,line,circle,text,lines,grad,radial,edge,bg,glass,hot,cool,header,footer,neon,icon};
}
function two(){
 const a=studio('DORA tiene una idea muy sencilla',2),{add,rect,path,line,circle,text,lines,grad,header,footer,icon}=a;
 // Use the source bank illustration only once, behind a bespoke resilience journey.
 if(cache.has('bank')){
  const mask=el('mask',{id:a.id+'bankMask',maskUnits:'userSpaceOnUse',x:0,y:0,width:1920,height:1080});
  mask.append(rect(0,0,1920,1080,grad('bankFade',[['0%','#000'],['40%','#000'],['64%','#fff'],['100%','#fff']],'0%','0%','100%','0%')));a.d.append(mask);
  add(el('image',{x:865,y:70,width:1055,height:720,href:cache.get('bank'),preserveAspectRatio:'xMidYMid slice',mask:'url(#'+a.id+'bankMask)'}),rect(0,580,1920,350,grad('floor',[['0%',C.navy,0],['100%',C.navy,.98]],'0%','0%','0%','100%')));
 }
 header();add(path('M77 139H99L61 286H39Z',C.mag));
 lines(110,200,['DORA tiene una idea','muy sencilla.'],70,78,C.white,800);
 lines(111,377,['Si la tecnología falla, el banco debe','seguir prestando sus servicios esenciales','o recuperarlos con rapidez.'],34,45,C.muted);
 // A large quote is the human/business hook, not a row of generic boxes.
 add(path('M104 512H861L845 624H84Z','#0B2B43',{stroke:C.cyan,'stroke-width':2}),text(121,555,'«',65,C.cyan,800));
 lines(189,554,['Que el cliente pueda operar.','Aunque falle la tecnología.'],36,43,C.white,700);
 const steps=[['shield','Resistir','Reducir el riesgo y las','dependencias críticas.'],['pulse','Responder','Coordinar la actuación','ante una interrupción.'],['recover','Recuperar','Restaurar el servicio','y aprender del incidente.'],['checklist','Demostrar','Probar la capacidad real,','no solo la infraestructura.']];
 add(line(183,722,1718,722,a.edge,{'stroke-width':4}),line(183,722,1718,722,a.edge,{'stroke-width':18,'stroke-opacity':'.11'}));
 steps.forEach(([symbol,h,b1,b2],i)=>{let x=96+i*467,ac=i%2?C.cyan:C.mag;add(circle(x+87,722,54,'#0A253C',{stroke:ac,'stroke-width':3}));icon(symbol,x+55,690,1,ac);add(text(x,808,h,38,C.white,700));lines(x,849,[b1,b2],28,36,C.muted);if(i<3)add(path('M'+(x+405)+' 712l16 10 -16 10','none',{stroke:C.cyan,'stroke-width':3.5}));});
 footer('Resiliencia operativa digital: el resultado es que el negocio siga funcionando.');return a.v;
}
function three(){
 const a=studio('Qué es DORA y desde cuándo se aplica',3),{add,rect,path,line,circle,text,lines,grad,header,footer,icon}=a;
 // Bespoke institutional poster: European regulation dossier, embossed date.
 header();add(path('M78 144H100L80 250H58Z',C.mag));
 add(text(110,204,'¿Qué es DORA y desde cuándo se aplica?',65,C.white,800),text(112,270,'Reglamento (UE) 2022/2554 · directamente aplicable',35,C.muted));
 const cover=grad('dossier',[['0%','#17577A'],['55%','#103F65'],['100%','#091F3C']]),spine=grad('spine',[['0%','#061529'],['100%','#235E80']]);
 add(path('M102 351L699 318L742 845L142 887Z','#020916',{'fill-opacity':'.8'}),path('M94 325L670 295L710 819L134 850Z','#CBD7E6'),path('M88 304L658 280L697 804L127 829Z',cover,{stroke:'#5DCDE8','stroke-width':2}),path('M88 304L123 303L160 827L127 829Z',spine));
 // European flag stars, a precise geometric motif, no photo or world map.
 const star=(cx,cy,r)=>{let p='';for(let j=0;j<10;j++){let t=-Math.PI/2+j*Math.PI/5,z=j%2?r*.42:r;p+=(j?'L':'M')+(cx+Math.cos(t)*z).toFixed(2)+' '+(cy+Math.sin(t)*z).toFixed(2)}return p+'Z'};
 for(let i=0;i<12;i++){let t=i*Math.PI/6;add(path(star(395+Math.cos(t)*79,432+Math.sin(t)*79,13),C.gold));}
 add(text(394,568,'REGLAMENTO',31,C.white,700,{'text-anchor':'middle','letter-spacing':'3'}),text(394,612,'(UE) 2022/2554',38,C.cyan,700,{'text-anchor':'middle'}));
 add(line(207,643,581,643,'#6B9BB9',{'stroke-width':1.5}));
 add(text(396,731,'17 ENE',78,C.white,800,{'text-anchor':'middle'}),text(396,799,'2025',62,C.gold,700,{'text-anchor':'middle'}));
 // Three editorial annotations, each with a separate semantic icon.
 const rows=[['document','Reglamento, no directiva',['Se aplica sin esperar una','transposición nacional.']],['shield','Resiliencia, no solo ciberseguridad',['Incluye fallos de terceros, cambios','fallidos y errores operativos.']],['bank','Servicio, no solo infraestructura',['Importa qué funciones críticas','pueden interrumpirse y cómo se recuperan.']]];
 rows.forEach(([symbol,h,b],i)=>{let y=338+i*185,ac=i%2?C.mag:C.cyan;add(circle(850,y+51,45,'#0D2B43',{stroke:ac,'stroke-width':2.2}));icon(symbol,822,y+23,.88,ac);add(text(922,y+37,h,38,C.white,700));lines(924,y+83,b,30,39,C.muted);if(i<2)add(line(923,y+151,1827,y+151,'#385976',{'stroke-width':1.4}));});
 footer('La norma establece el marco; las evidencias demuestran el resultado.');return a.v;
}
function four(){
 const a=studio('No es únicamente una norma para bancos',4),{add,rect,path,line,circle,text,lines,header,footer,icon}=a;
 header();add(path('M78 144H100L80 250H58Z',C.mag));add(text(110,205,'No es únicamente una norma para bancos.',65,C.white,800),text(112,271,'El artículo 2 define un perímetro financiero amplio, con exclusiones y proporcionalidad.',32,C.muted));
 // Art-directed sector atlas: a horizontal set of illustrated sector territories,
 // with two structurally different lower callouts and a regulatory orbit.
 const sectors=[['bank','Banca y pagos',['Crédito, pago y','dinero electrónico.']],['investment','Inversión y mercados',['Gestoras, empresas de inversión','e infraestructuras de mercado.']],['insurance','Seguros y previsión',['Aseguradoras, reaseguradoras','y entidades de previsión incluidas.']]];
 add(path('M102 347H1815L1863 614H63Z','#0B253D',{stroke:a.edge,'stroke-width':2.5}),path('M102 347H1815L1863 614H63Z','none',{stroke:a.edge,'stroke-width':10,'stroke-opacity':'.09'}));
 sectors.forEach(([symbol,h,b],i)=>{let x=111+i*595,ac=i===1?C.cyan:C.mag;add(circle(x+69,423,54,'#123952',{stroke:ac,'stroke-width':2}));icon(symbol,x+36,391,1.03,ac);add(text(x+4,519,h,36,C.white,700));lines(x+4,560,b,26,34,C.muted);if(i<2)add(line(x+550,378,x+550,588,'#365C78',{'stroke-width':1.8}));});
 // Separate perimeter extension and qualified oversight, not five look-alike cards.
 add(path('M104 668H917L891 900H77Z','#17263E',{stroke:C.mag,'stroke-width':2}),path('M949 668H1855L1829 900H922Z','#0D3148',{stroke:C.cyan,'stroke-width':2}));
 icon('crypto',136,705,1.45,C.mag);add(text(257,728,'Criptoactivos',39,C.mag,700));lines(258,780,['Proveedores autorizados dentro','del ámbito del reglamento.'],30,40,C.white);
 icon('cloud',978,705,1.45,C.cyan);add(text(1100,728,'Proveedores TIC',39,C.cyan,700));lines(1101,780,['Obligaciones contractuales. Si son designados','críticos, supervisión europea específica.'],28,37,C.white);
 footer('Confirma la categoría de entidad antes de definir el alcance.');return a.v;
}
function five(){
 const a=studio('Primero se identifican las funciones importantes',5),{add,rect,path,line,circle,text,lines,header,footer,icon,grad}=a;
 header();add(path('M78 144H100L80 250H58Z',C.mag));add(text(110,204,'Primero, identifica la función crítica.',70,C.white,800),text(112,269,'No empieces por un inventario de equipos: empieza por el servicio y lo que necesita para funcionar.',32,C.muted));
 // Architecture artwork: a service journey, not a stock illustration.
 const nodes=[['mobile','Canal','Cliente'],['network','Acceso','Red / DNS'],['app','Aplicación','API / proceso'],['database','Datos','Infraestructura'],['cloud','Terceros','Cloud / servicios']];
 const centerY=488,positions=[170,565,960,1355,1750];
 add(line(170,centerY,1750,centerY,a.edge,{'stroke-width':16,'stroke-opacity':'.11'}),line(170,centerY,1750,centerY,a.edge,{'stroke-width':3.5}));
 nodes.forEach(([symbol,h,b],i)=>{let x=positions[i],ac=i%2?C.mag:C.cyan;
  // Three concentric rings give the diagram its own visual language.
  add(circle(x,centerY,91,'#0B263E',{stroke:ac,'stroke-width':1.4,'stroke-dasharray':'5 8'}),circle(x,centerY,77,'#0D314C',{stroke:ac,'stroke-width':3}));icon(symbol,x-40,centerY-40,1.25,ac);
  add(text(x,centerY+140,h,34,C.white,700,{'text-anchor':'middle'}),text(x,centerY+182,b,28,C.muted,400,{'text-anchor':'middle'}));
  if(i<4)add(path('M'+(x+177)+' '+(centerY-12)+'l15 12 -15 12','none',{stroke:C.cyan,'stroke-width':4}));
 });
 add(path('M168 690V715H1750V690','none',{stroke:'#6AB4CE','stroke-width':2}),line(959,715,959,751,'#6AB4CE',{'stroke-width':2}));
 add(path('M550 754H1368L1348 910H530Z','#0D2942',{stroke:a.edge,'stroke-width':2.2}));
 icon('person',578,783,1.45,C.cyan);add(text(709,803,'Propietario del servicio',37,C.white,700));lines(709,848,['Responsables, tiempos aceptables,','procedimientos y evidencias de recuperación.'],28,36,C.muted);
 footer('Art. 3.22 · La criticidad orienta contratos, controles, pruebas, continuidad y terceros.');return a.v;
}
function render(s){if(!has(s))return null;switch(+s.number){case 2:return two();case 3:return three();case 4:return four();case 5:return five();default:return null;}}
window.TopicAuthor={has,ready,prepare,render,count:ids.size};
})();