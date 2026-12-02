import {caseScripts} from './case-scripts.js';

// The left panel is a dramatization, not an executable attack tutorial.
// The right panel uses the product's documented role, not a purported native UI.
const configOverrides={
 'wifi/ap':['Perfil WLAN corporativo','El empleado asigna al SSID corporativo un perfil de autenticación equivocado.','El portátil no completa la autenticación inalámbrica.','Revisar el perfil WLAN y restaurar el método de autenticación aprobado.','Asociación y autenticación correctas; cliente conectado.'],
 'wifi/wan':['Servicio IP/MPLS de la sede','El empleado asigna el tráfico corporativo a una instancia de servicio incorrecta.','El acceso local funciona, pero el ERP remoto no responde.','Revisar el servicio y restaurar la ruta corporativa.','El tráfico entre sedes vuelve al servicio aprobado.'],
 'wifi/firewall':['Regla sede → ERP','El empleado modifica el destino de la regla de acceso al ERP.','La sesión HTTPS legítima coincide con una denegación.','Revisar los logs de sesión y restaurar la regla aprobada.','La petición autorizada llega al ERP; la sesión de control permanece denegada.'],
 'wifi/dns':['Registro DNS del ERP','El empleado cambia el registro del ERP a una dirección antigua.','El portátil se conecta al Wi-Fi pero resuelve un destino obsoleto.','Restaurar el registro DNS aprobado y comprobar la resolución.','El nombre devuelve la dirección vigente del ERP.'],
 'guest/branchap':['Perfil WLAN de invitados','El empleado asocia el SSID de invitados al perfil corporativo.','La sesión recibe un segmento que no corresponde a visitantes.','Restaurar el perfil y segmento de invitados y verificar su aislamiento.','Internet disponible; la red corporativa no forma parte del alcance de invitados.'],
 'guest/portal':['Portal cautivo de invitados','El empleado asocia el portal al perfil de registro equivocado.','El visitante no completa el registro previsto.','Restaurar el flujo de registro y revisar el resultado de la sesión.','Visitante registrado con el perfil previsto; el aislamiento de red depende del control de acceso.'],
 'dhcp/switch':['Relay DHCP de la VLAN corporativa','El empleado cambia la referencia del servidor DHCP del segmento.','El Discover no recibe una oferta del servidor previsto.','Restaurar el relay y verificar la secuencia DHCP.','El cliente recibe Offer y Ack del servicio aprobado.'],
 'dhcp/dns':['Ámbito DHCP de la sede','El empleado asigna opciones de puerta de enlace de otra sede.','El servidor entrega una concesión con parámetros erróneos.','Corregir el ámbito y renovar la concesión del cliente de prueba.','Dirección, puerta de enlace y DNS coinciden con la sede.'],
 'voicecall/switch':['Perfil de voz del puerto','El empleado asigna el teléfono al perfil de datos en lugar del de voz.','El terminal no alcanza el servicio de telefonía previsto.','Restaurar el perfil de voz y validar conectividad.','El teléfono registra y establece una llamada.'],
 'voicecall/wan':['Cola de transporte de voz','El operador cambia la clasificación del servicio de voz.','La llamada sufre retardo en el tramo WAN de prueba.','Restaurar la política de servicio y revisar métricas.','La calidad de voz vuelve al objetivo del laboratorio.'],
 'otflow/firewall':['Regla gateway OT → CPD','El operador cambia el destino autorizado de la regla industrial.','La conexión de telemetría legítima queda denegada.','Restaurar la regla de mínimo alcance y comprobar sesiones.','Lectura autorizada entregada; destinos ajenos siguen fuera del permiso.'],
 'otflow/wan':['Servicio WAN industrial','El operador cambia la instancia de transporte de planta.','El gateway pierde conectividad con el CPD.','Restaurar el servicio IP/MPLS previsto.','Lectura de prueba entregada por el tramo autorizado.'],
 'otflow/sdwan':['Política de camino para OT','El empleado cambia el camino preferido de la telemetría a un enlace no apto.','La lectura llega tarde o no completa el intercambio.','Restaurar el camino aprobado y revisar la experiencia.','Telemetría entregada conforme al objetivo de prueba.'],
 'backupflow/firewall':['Regla de salida del agente de backup','El empleado elimina por error el destino de copia autorizado.','La sesión de backup es denegada en el perímetro.','Restaurar únicamente el permiso previsto para el servicio de copia.','El agente vuelve a alcanzar el destino aprobado.'],
 'backupflow/backup':['Trabajo de copia híbrida','El empleado cambia la asignación del volumen protegido.','El plan no crea el punto esperado para ese volumen.','Restaurar la asignación del recurso y comprobar la ejecución del plan.','El punto de recuperación aparece para el volumen correcto.'],
 'hybrid/sdwan':['Camino SD-WAN a la VPC','El operador asigna el ERP privado a una salida no prevista.','La sesión de la delegación no alcanza la carga privada.','Restaurar la política de selección de camino y validar el túnel.','Petición y respuesta completan el camino aprobado.'],
 'hybrid/vpc':['Ruta de red virtual','El operador cambia la asociación de la subred del ERP.','El tráfico llega a la red virtual pero no completa el retorno.','Restaurar la asociación y ruta de retorno aprobadas.','La carga privada responde al cliente de prueba.'],
 'inbound/sbc':['Troncal SIP entrante','El operador asigna el número de prueba a una ruta SIP incorrecta.','La llamada no llega a la centralita prevista.','Restaurar la regla de clasificación y destino del SBC.','El SBC entrega la llamada a la centralita correcta.'],
 'inbound/pbx':['Cola de atención','El operador asigna la llamada a una cola sin agentes disponibles.','El cliente permanece en espera.','Restaurar la asignación de IVR y cola.','La llamada llega al grupo de agentes previsto.'],
 'encrypted/dci':['Servicio DCI entre centros','El operador cambia la asociación del servicio de transporte.','La replicación deja de recibir tramas en el destino.','Restaurar la conectividad DCI; comprobar el cifrado en los extremos que lo proporcionan.','Transporte recuperado; el estado de cifrado se verifica por separado.'],
 'denied/mdm':['Perfil de cumplimiento MDM','El administrador aplica un requisito incompatible al grupo corporativo.','El móvil gestionado informa de incumplimiento.','Restaurar el perfil correcto y sincronizar el dispositivo.','El estado de cumplimiento se actualiza; el acceso lo decide ZTNA.'],
 'nac/ap':['Perfil 802.1X del AP','El empleado asocia el SSID al perfil de autenticación equivocado.','El intercambio EAP no obtiene el resultado esperado.','Restaurar la configuración de autenticación y revisar la respuesta RADIUS.','El AP aplica la decisión de acceso recibida.'],
 'saas/idp':['Asignación de aplicación federada','El administrador retira por error al grupo legítimo de la aplicación.','El proveedor de identidad no emite la sesión esperada.','Restaurar la asignación y validar la autenticación.','La identidad autorizada inicia sesión; la no asignada no.'],
 'saas/sse':['Regla de acceso a SaaS','El administrador selecciona un grupo equivocado en la política de salida.','El proxy deniega una petición web legítima.','Restaurar el grupo y revisar la decisión de política.','Petición del grupo autorizado permitida.']
};
const threatOverrides={
 'saas/idp':['Una cuenta de prueba sin asignación solicita una sesión federada de la aplicación SaaS.','El proveedor de identidad recibe la petición; la cuenta carece de asignación.','Denegar la emisión de la sesión federada según la política.','La aplicación no recibe una sesión autorizada.'],
 'saas/sse':['Una identidad de prueba no autorizada intenta abrir una aplicación SaaS.','El servicio de acceso recibe la petición HTTP y su contexto de identidad.','Aplicar la política de acceso web al usuario y destino.','Petición denegada por la política de salida configurada.'],
 'denied/mdm':['Un móvil de prueba que no cumple los requisitos solicita acceso al ERP.','El inventario MDM informa de que el dispositivo no cumple la política.','Entregar el estado de cumplimiento al control de acceso integrado.','ZTNA deniega si está configurado para exigir cumplimiento; MDM aporta el estado.'],
 'nac/ap':['Un portátil no autorizado intenta asociarse al SSID corporativo de prueba.','El autenticador recibe una decisión de rechazo del servicio de identidad.','Aplicar el resultado 802.1X/RADIUS y no conceder acceso corporativo.','El cliente no obtiene acceso al segmento corporativo.'],
 'nac/radius':['Un equipo sin autorización presenta una identidad de prueba en 802.1X.','La identidad no coincide con los requisitos de la política NAC.','Devolver una decisión RADIUS de rechazo conforme a la política.','El autenticador aplica el rechazo; no se concede el acceso corporativo.'],
 'wifi/firewall':['Un equipo de prueba de una zona no autorizada solicita acceso HTTPS al ERP.','Zona de origen y destino no coinciden con una regla de permiso.','Denegar la sesión de acuerdo con la política interzona.','El ERP no recibe la sesión denegada; la conexión legítima sigue permitida.'],
 'otflow/firewall':['Un origen de oficina no autorizado intenta acceder a un servicio industrial de prueba.','La sesión no coincide con el flujo industrial permitido.','Denegar el cruce entre zonas conforme a la política configurada.','La sesión no autorizada no llega al destino; la telemetría aprobada continúa.'],
 'backupflow/firewall':['Un origen no autorizado intenta contactar con el destino de copia de prueba.','La conexión queda fuera del permiso asignado al agente de backup.','Denegar la sesión según la regla de salida.','Solo el agente autorizado conserva el acceso previsto.']
};
// Classify security response rather than attributing blocking to visibility products.
function responseType(route,threat){
 if(!threat)return 'CORRECCIÓN / VALIDACIÓN';
 const p=route.product,a=route.anchors[0],id=route.scenario.id;
 if(id==='portfolio-29')return 'EJERCICIO DE RESPUESTA';
 if(a==='mdm'||a==='asset'||p.includes('Claroty'))return 'CONTEXTO PARA CONTROL INTEGRADO';
 if(a==='sensor'||a==='soc'||a==='intel'||a==='mdr'||a==='apianalysis'||a==='paths')return 'DETECCIÓN / INVESTIGACIÓN';
 if(id==='endpoint')return 'CONTENCIÓN DEL ENDPOINT';
 if(a==='browser')return 'AISLAMIENTO DEL CONTENIDO';
 if(a==='dci'||a==='enc1'||a==='enc2')return 'PROTECCIÓN CRIPTOGRÁFICA';
 if(id==='portfolio-8')return 'REVOCACIÓN DE SESIÓN';
 if(id==='portfolio-41')return 'DECISIÓN ADAPTATIVA';
 if(id==='ddos')return 'MITIGACIÓN';
 return 'APLICACIÓN DE POLÍTICA';
}
const labCommands={
 'portfolio-0':'nslookup restricted.lab.test','portfolio-4':'nslookup restricted.lab.test',
 'wifi':'curl -I https://erp.lab.test','private':'curl -I https://erp.lab.test',
 'saas':'curl -I https://saas.lab.test','portfolio-21':'curl -I https://erp.lab.test',
 'denied':'curl -I https://erp.lab.test','dr':'nslookup erp.lab.test',
 'portfolio-12':'curl -I https://app.lab.test','balance':'curl -I https://app.lab.test',
 'public':'curl -I https://app.lab.test','api':'curl -I https://api.lab.test',
 'hybrid':'curl -I https://erp.lab.test','latency':'curl -I https://erp.lab.test'
};
export function buildScenes(route){
 const id=route.scenario.id,row=caseScripts[id],key=id+'/'+route.anchors[0];
 if(!row)return {};
 const config=configOverrides[key]||row.slice(0,5);
 let attack=threatOverrides[key]||(row.length===9?row.slice(5):null);
 // Generic DCI transport is not necessarily the device providing encryption.
 if(id==='encrypted'&&route.anchors[0]==='dci')attack=null;
 const [target,mistake,symptom,repair,verified]=config;
 const diagnostic=labCommands[id];
 const frames=(threat)=>{
  const [action,signal,response,result]=threat?attack:[mistake,symptom,repair,verified];
  return [
   {actor:threat?'Atacante / origen de riesgo':'Empleado / administrador',action,console:'Estado inicial',event:'La política o servicio se encuentra en el punto de intervención indicado.',status:'PREPARADO'},
   {actor:threat?'Origen de la actividad / usuario afectado':'Usuario / servicio afectado',action:signal,command:diagnostic,console:threat?'Señal recibida':'Incidencia observada',event:signal,status:threat?'EVENTO OBSERVADO':'INCIDENCIA'},
   {actor:threat?'Control de seguridad / analista':'Operaciones / responsable',action:threat?'La actividad de prueba alcanza el punto de control o se observa en él.':'El responsable revisa la diferencia y aplica el cambio autorizado.',console:responseType(route,threat),event:response,status:responseType(route,threat)},
   {actor:'Verificación independiente',action:result,command:diagnostic,console:'Resultado del ejercicio',event:result,status:threat?'RESULTADO SIMULADO':'SERVICIO VERIFICADO'}
  ];
 };
 const scenes={config:{target,title:'Error de configuración · '+target,frames:frames(false)}};
 if(attack)scenes.threat={target,title:'Incidente de seguridad · '+target,frames:frames(true)};
 return scenes;
}
// Kept as public helper for any callers that only need scene availability.
export function labProfiles(route){return buildScenes(route);}
export function consoleButton(route,labels){
 const button=document.createElement('button');button.type='button';button.textContent='▶ Ver recreación';button.className='launch-lab';
 button.onclick=()=>openLab(route,labels,button);return button;
}
export function openLab(route,labels,trigger){
 const scenes=buildScenes(route),dialog=document.createElement('dialog');
 dialog.className='sim-lab movie';dialog.setAttribute('aria-labelledby','lab-title');
 dialog.innerHTML='<header><strong id="lab-title"></strong><button type="button" aria-label="Cerrar reproducción">Cerrar</button></header><main><h3></h3><p>Recreación didáctica con datos ficticios · No es una captura de la consola real ni ejecuta comandos.</p><label>Escena <select></select></label><p class="movie-target"></p><div class="movie-timeline" aria-label="Fases de la recreación"></div><div class="screens"><section><small>ACCIÓN Y CONSECUENCIA</small><h4 class="operator"></h4><pre></pre><p class="actor-note"></p></section><section class="vendor-screen"><small>CONTROL DEL FABRICANTE · VISTA CONCEPTUAL</small><h4></h4><span class="movie-status"></span><h3 class="status"></h3><p class="decision"></p><p class="product-role"></p><p class="location"></p><a class="movie-source" target="_blank" rel="noopener noreferrer">Documentación del producto</a></section></div><footer><div class="movie-controls" role="group" aria-label="Controles de reproducción"><button type="button" class="play" aria-label="Reproducir">▶ Play</button><button type="button" class="pause" aria-label="Pausar">⏸ Pause</button><button type="button" class="stop" aria-label="Detener y volver al inicio">⏹ Stop</button></div><label>Tiempo <input type="range" min="0" max="32" step="0.1" value="0" aria-label="Posición de reproducción"></label><output></output><span class="movie-state" role="status"></span></footer></main>';
 const find=s=>dialog.querySelector(s),menu=find('select'),log=find('pre'),slider=find('input');
 find('#lab-title').textContent=route.product;find('main>h3').textContent=route.scenario.name;
 find('.vendor-screen h4').textContent=route.product;
 find('.location').textContent='Punto de intervención · '+labels;
 find('.product-role').textContent='Función documentada · '+route.role;
 const source=find('.movie-source');if(route.source)source.href=route.source;else source.hidden=true;
 if(scenes.threat)menu.add(new Option('Incidente de seguridad','threat'));
 if(scenes.config)menu.add(new Option('Error de configuración','config'));
 const phases=['1 · Acción','2 · Señal / impacto','3 · Respuesta','4 · Verificación'];
 phases.forEach(label=>{const el=document.createElement('span');el.textContent=label;find('.movie-timeline').append(el);});
 const duration=32,play=find('.play'),pause=find('.pause'),stop=find('.stop'),stateLabel=find('.movie-state'),output=find('output');
 let elapsed=0,state='stopped',last=0,frame=null,previous='';
 function controls(){
  const available=menu.options.length>0;
  play.disabled=!available||state==='playing';pause.disabled=state!=='playing';
  stop.disabled=!available||(state==='stopped'&&elapsed===0);slider.disabled=!available;
  slider.value=String(elapsed);output.textContent=Math.floor(elapsed)+' / '+duration+' s';
  const label=!available?'Recreación no disponible':({stopped:'Listo · pulsa Play',playing:'En reproducción',paused:'En pausa',ended:'Finalizado · pulsa Play para repetir'})[state];
  if(stateLabel.textContent!==label)stateLabel.textContent=label;
 }
 function paint(){
  controls();const scene=scenes[menu.value];
  if(!scene){log.textContent='No hay un guion verificado para este recorrido.';return;}
  find('.movie-target').textContent='Objeto de prueba · '+scene.target;
  const idle=state==='stopped'&&elapsed===0,i=Math.min(3,Math.floor(elapsed/8));
  Array.from(find('.movie-timeline').children).forEach((el,j)=>{el.classList.toggle('current',!idle&&i===j);el.classList.toggle('complete',!idle&&j<i);});
  if(idle){
   previous='';find('.operator').textContent='Escena preparada';log.textContent='Pulsa Play para ver la acción inicial y la intervención del producto.';
   find('.actor-note').textContent='';find('.status').textContent='En espera';find('.movie-status').textContent='0 / 4';
   find('.decision').textContent='El resultado se mostrará al reproducir la escena.';return;
  }
  const step=scene.frames[i],local=elapsed-i*8;
  const text=step.command?'$ '+step.command+'\n[resultado representado]\n'+step.action:'[ACCIÓN REPRESENTADA]\n'+step.action;
  const count=Math.floor(Math.min(1,local/2.5)*text.length),signature=[menu.value,i,count].join('/');
  if(previous===signature)return;previous=signature;
  find('.operator').textContent=step.actor;
  const earlier=scene.frames.slice(0,i).map((s,j)=>'['+(j+1)+'] '+s.actor+' · '+s.action).join('\n\n');
  log.textContent=(earlier?earlier+'\n\n':'')+'['+(i+1)+'] '+text.slice(0,count)+(count<text.length?'▍':'');
  log.scrollTop=log.scrollHeight;
  find('.actor-note').textContent=step.command?'Consulta de diagnóstico ilustrativa a un dominio ficticio; no se ejecuta.':'Acción dramatizada; no es una instrucción ejecutable.';
  find('.movie-status').textContent=(i+1)+' / 4 · '+step.status;
  find('.status').textContent=step.console;
  find('.decision').textContent=step.event;
 }
 function cancel(){if(frame!==null){cancelAnimationFrame(frame);frame=null;}}
 function tick(now){frame=null;if(state!=='playing')return;elapsed=Math.min(duration,elapsed+Math.max(0,now-last)/1000);last=now;if(elapsed>=duration)state='ended';paint();if(state==='playing')frame=requestAnimationFrame(tick);}
 function start(){if(!menu.options.length||state==='playing')return;cancel();if(elapsed>=duration){elapsed=0;previous='';}state='playing';last=performance.now();paint();frame=requestAnimationFrame(tick);}
 function halt(){if(state!=='playing')return;cancel();state='paused';paint();}
 function reset(){cancel();elapsed=0;previous='';state='stopped';paint();}
 menu.onchange=reset;play.onclick=start;pause.onclick=halt;stop.onclick=reset;
 slider.oninput=()=>{elapsed=Math.max(0,Math.min(duration,Number(slider.value)));last=performance.now();if(elapsed>=duration){cancel();state='ended';}else if(state!=='playing')state=elapsed===0?'stopped':'paused';paint();};
 find('header button').onclick=()=>dialog.close();
 dialog.onclose=()=>{cancel();state='stopped';dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true});};
 document.body.append(dialog);dialog.showModal();reset();if(!play.disabled)play.focus({preventScroll:true});
}
