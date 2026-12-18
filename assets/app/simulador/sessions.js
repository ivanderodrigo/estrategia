import {roomConfig} from './room-config.js';
export function createSession(button){
 const params=new URLSearchParams(location.search);
 const key='westcon.iberia.browserGuest.v1';
 let guest,persistent=true;
 try{guest=localStorage.getItem(key);if(!/^guest-[a-f0-9]{32}$/.test(guest||'')){guest='guest-'+crypto.randomUUID().replace(/-/g,'');localStorage.setItem(key,guest);guest=localStorage.getItem(key);}}catch{persistent=false;guest='guest-'+crypto.randomUUID().replace(/-/g,'');}
 const explicit=params.get('profile');
 const profile=guest+(explicit&&explicit!=='guest'?'.'+explicit.slice(0,64):'');
 const guestLabel='Guest · '+guest.slice(6,14).toUpperCase();
 let onState=()=>{},getState=()=>({}),send=()=>{},cleanup=()=>{},role='local',applying=false,room='',remote=null;
 const label=()=>{button.textContent=role==='local'?guestLabel:role==='operator'?'Sala · operador':'Sala · espectador';};label();
 function receive(data){applying=true;try{onState(data);}finally{applying=false;}}
 async function backend(){
  if(!roomConfig?.apiKey||!roomConfig?.projectId)throw Error('Backend de salas sin configurar.');
  if(remote)return remote;
  const [a,u,f]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')]);
  const instance=a.initializeApp(roomConfig,'atlas-rooms'),auth=u.getAuth(instance);await u.setPersistence(auth,u.browserSessionPersistence);const user=auth.currentUser||(await u.signInAnonymously(auth)).user;
  return remote={f,db:f.getFirestore(instance),uid:user.uid};
 }
 async function startRoom(id,create){
  const {f,db,uid}=await backend(),next=id||crypto.randomUUID().replace(/-/g,''),ref=f.doc(db,'atlasRooms',next);
  if(create)await f.setDoc(ref,{owner:uid,state:getState(),updatedAt:f.serverTimestamp()});
  const snap=await f.getDoc(ref);if(!snap.exists())throw Error('Sala inexistente.');
  cleanup();room=next;role=snap.data().owner===uid?'operator':'viewer';label();if(role==='viewer')receive(snap.data().state);
  let pending=Promise.resolve();send=state=>{if(role==='operator')pending=pending.catch(()=>{}).then(()=>f.updateDoc(ref,{state,updatedAt:f.serverTimestamp()})).catch(e=>{button.title='Error de sincronización: '+e.message;});};
  cleanup=f.onSnapshot(ref,s=>{if(role==='viewer'&&s.exists())receive(s.data().state);},e=>{button.title='Error de sala: '+e.message;});return next;
 }
 function initialState(){try{const raw=params.get('snapshot');if(raw){const s=JSON.parse(raw);if(s&&typeof s==='object'&&Array.isArray(s.composition)&&s.routeOffers)return s;}}catch{}return null;}
 button.onclick=()=>{
  if(document.querySelector('.session-dialog'))return;
  const dialog=document.createElement('dialog');dialog.className='session-dialog';dialog.innerHTML='<h3>Sesiones y salas</h3><p>Tu tapiz personal se conserva en este navegador. Otros navegadores tienen su propio Guest independiente. Las salas compartidas son opcionales.</p><label>Perfil local <input class="profile-input" maxlength="64"></label><div class="session-actions"><button class="switch-profile">Cambiar perfil</button><button class="copy-snapshot">Compartir copia del tapiz</button></div><hr><p class="room-status"></p><label>Identificador de sala <input class="room-id" maxlength="64"></label><div class="session-actions"><button class="create-room">Crear sala</button><button class="join-room">Entrar como espectador</button><button class="copy-room">Copiar enlace</button><button class="leave-room">Salir de sala</button></div><p class="session-message" role="status"></p><button class="close-room">Cerrar</button>';
  const q=s=>dialog.querySelector(s),msg=q('.session-message'),enabled=!!roomConfig?.apiKey&&!!roomConfig?.projectId;
  q('.profile-input').value=explicit||'';q('.room-id').value=room||params.get('room')||'';
  q('.room-status').textContent=enabled?'Sala compartida de recorrido: el propietario publica el tapiz y los espectadores reciben sus cambios. Attack/Failure se reproducen localmente.':'Salas remotas: requieren configurar Firebase Auth y Firestore. Las sesiones locales y copias compartibles están disponibles.';
  q('.create-room').disabled=q('.join-room').disabled=!enabled;q('.copy-room').disabled=!room;q('.leave-room').disabled=role==='local';
  q('.switch-profile').onclick=()=>{const u=new URL(location.href);u.searchParams.set('profile',q('.profile-input').value.trim()||'guest');u.searchParams.delete('room');u.searchParams.delete('snapshot');location.assign(u);};
  async function copy(u){try{await navigator.clipboard.writeText(u.href);msg.textContent='Enlace copiado.';}catch{msg.textContent=u.href;}}
  q('.copy-snapshot').onclick=()=>{const u=new URL(location.href);u.searchParams.delete('profile');u.searchParams.delete('room');u.searchParams.set('snapshot',JSON.stringify(getState()));copy(u);};
  const action=async create=>{try{const id=q('.room-id').value.trim();if(!create&&!/^[a-zA-Z0-9_-]{16,64}$/.test(id))throw Error('Identificador de sala inválido.');const next=await startRoom(create?'':id,create);q('.room-id').value=next;q('.copy-room').disabled=q('.leave-room').disabled=false;msg.textContent='Conectado · '+role;}catch(e){msg.textContent=e.message;}};
  q('.create-room').onclick=()=>action(true);q('.join-room').onclick=()=>action(false);q('.copy-room').onclick=()=>{const u=new URL(location.href);u.searchParams.delete('profile');u.searchParams.delete('snapshot');u.searchParams.set('room',room);copy(u);};
  q('.leave-room').onclick=()=>{cleanup();send=()=>{};role='local';room='';label();q('.leave-room').disabled=q('.copy-room').disabled=true;msg.textContent='Sala cerrada en esta pestaña.';};
  q('.close-room').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
 };
 return {profile,persistent,initialState,connect(fn,snapshot){onState=fn;getState=snapshot;if(params.get('room')&&roomConfig?.apiKey&&/^[a-zA-Z0-9_-]{16,64}$/.test(params.get('room')))startRoom(params.get('room'),false).catch(e=>{button.title=e.message;});},publish(state){if(!applying&&role==='operator')send(state);}};
}
