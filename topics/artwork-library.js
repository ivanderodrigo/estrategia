/* Topic Studio 9.0. Keys include the series and slide number. */
(()=>{
const edition='premium-20261203',ids=['dora','nis2'].flatMap(t=>Array.from({length:t==='dora'?29:25},(_,i)=>t+'-'+String(i+(t==='dora'?2:6)).padStart(2,'0'))),cache=new Map(),pending=new Map();
const key=s=>String(s?.topic).toLowerCase()+'-'+String(s?.number).padStart(2,'0');
const has=s=>!!(s?.imageKey&&s.edition===edition&&ids.includes(key(s)));
const ready=s=>has(s)&&cache.has(key(s));
const getData=s=>ready(s)?cache.get(key(s)):null;
const readBlob=blob=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});
async function load(n){
 if(cache.has(n))return;
 if(pending.has(n))return pending.get(n);
 const job=(async()=>{try{const url='./artworks/'+n+(/^dora-0[2-5]$/.test(n)?'.png':'.jpg');const res=await fetch(url);if(!res.ok)throw Error('HTTP '+res.status);const blob=await res.blob();if(!blob.type.startsWith('image/'))throw Error('Unexpected artwork MIME');const data=await readBlob(blob);const img=new Image();img.src=data;await img.decode();cache.set(n,data);}catch(e){console.warn('Artwork unavailable',n,e);}finally{pending.delete(n);}})();
 pending.set(n,job);return job;
}
async function prepare(){const queue=ids.filter(k=>!cache.has(k));await Promise.all(Array.from({length:6},async()=>{while(queue.length)await load(queue.shift())}));}
function render(s){const data=getData(s);if(!data)return null;const img=document.createElement('img');img.src=data;img.alt=s.title||key(s);img.decoding='async';img.style.objectFit='contain';return img;}
window.TopicArtwork={has,ready,getData,prepare,render,count:ids.length};
})();