// The fitted scene is the reference for zoom percentages and reset.
export function createCamera(svg,controls){
 const {hand,closer,farther,percentage}=controls;
 let reference='',box,scale=1,grab=true,dragged=false;
 const pointers=new Map();
 function paint(){
  svg.setAttribute('viewBox',box.join(' '));
  percentage.textContent=Math.round(scale*100)+'%';
  closer.disabled=scale>=8;farther.disabled=scale<=0.35;
 }
 function fit(value,force=false){
  if(reference===value&&!force)return;
  reference=value;box=value.split(/\s+/).map(Number);scale=1;paint();
 }
 function world(x,y){
  return new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());
 }
 function magnify(ratio,pivot){
  const next=Math.max(.35,Math.min(8,scale*ratio)),k=scale/next;
  const [x,y,w,h]=box;
  const center=pivot??{x:x+w/2,y:y+h/2};
  box=[center.x+(x-center.x)*k,center.y+(y-center.y)*k,w*k,h*k];scale=next;paint();
 }
 closer.onclick=()=>magnify(1.35);farther.onclick=()=>magnify(1/1.35);
 hand.onclick=()=>{grab=!grab;svg.classList.toggle('hand',grab);hand.setAttribute('aria-pressed',String(grab));};
 svg.classList.add('hand');
 svg.addEventListener('wheel',e=>{
  if(!grab&&!e.ctrlKey)return;
  e.preventDefault();magnify(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.003),world(e.clientX,e.clientY));
 },{passive:false});
 svg.addEventListener('pointerdown',e=>{
  if(!grab||e.button!==0)return;
  if(!pointers.size)dragged=false;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 });
 svg.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const x=e.clientX,y=e.clientY;
  if(!dragged&&Math.hypot(x-old.x,y-old.y)<4)return;
  dragged=true;svg.setPointerCapture(e.pointerId);svg.classList.add('grabbing');
  const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];
  if(other){
   const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(x-other.x,y-other.y);
   if(before>2&&after>2)magnify(after/before,world(other.x,other.y));
  }else{
   const a=world(old.x,old.y),b=world(x,y);box[0]+=a.x-b.x;box[1]+=a.y-b.y;paint();
  }
  pointers.set(e.pointerId,{x,y});
 });
 function end(e){pointers.delete(e.pointerId);if(!pointers.size)svg.classList.remove('grabbing');}
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
 svg.addEventListener('click',e=>{if(dragged&&e.detail){e.stopImmediatePropagation();dragged=false;}},true);
 return {fit};
}
