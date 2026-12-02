import {recordings} from './recordings.js';
// Each exercise supplies an observation, an interpretation, a response and a check.
const configuration=[
 ['ap branchap switch access core dc radius','El puesto de prueba no alcanza el segmento corporativo.','El perfil de acceso asigna la VLAN de invitados al puesto corporativo.','Restaurar el perfil de segmento aprobado para el puesto de prueba.','El puesto alcanza su servicio y el invitado sigue separado.'],
 ['sse ztna idp','El usuario de prueba recibe una denegación inesperada.','La asignación de grupo de la aplicación omite al grupo autorizado.','Restituir la asignación del grupo de prueba en la política de acceso.','La cuenta autorizada entra y la cuenta de control sigue denegada.'],
 ['firewall sdwan wan vpc cell','La sesión de prueba sale de la sede pero no completa el intercambio.','La configuración de destino hace coincidir el flujo con una red distinta.','Restaurar la red de destino aprobada y repetir la comprobación desde la sede.','La sesión de prueba completa la ida y el retorno por el tramo previsto.'],
 ['portal browser','La sesión de prueba no recibe el perfil previsto.','El grupo de usuarios está asociado al perfil de servicio equivocado.','Restaurar la asociación del grupo con su perfil aprobado.','La nueva sesión recibe el perfil previsto.'],
 ['waf adc','El servicio publicado devuelve un error de origen.','El puerto configurado para el servidor de origen difiere del puerto de escucha.','Corregir el destino del servicio de prueba.','La comprobación de salud y la petición de prueba reciben respuesta.'],
 ['dns','El puesto no obtiene los parámetros de red previstos.','El perfil DDI apunta al ámbito de otra sede.','Restablecer el ámbito de la sede en el perfil de prueba.','El cliente de prueba obtiene los parámetros previstos para su sede.'],
 ['backup workload','El trabajo programado termina con acceso denegado.','La identidad de servicio carece del permiso requerido sobre el recurso de prueba.','Restaurar el permiso mínimo previsto en la plantilla del trabajo.','El trabajo autorizado completa la operación sobre el recurso de prueba.'],
 ['ft standby','La comprobación de redundancia queda pendiente.','La ventana de mantenimiento continúa abierta después de la intervención.','Revisar el estado de ambos módulos antes de cerrar la ventana de mantenimiento.','La lista de comprobación recoge ambos módulos disponibles.'],
 ['kms vault','La aplicación recibe una denegación al solicitar material protegido.','La identidad del trabajo apunta a un objeto distinto del autorizado.','Restaurar la referencia aprobada para la identidad de servicio.','El trabajo obtiene el objeto previsto y el objeto de control continúa restringido.'],
 ['dci enc1 enc2','Los extremos comunican parámetros de servicio incompatibles.','Los perfiles de los extremos difieren del par aprobado para el enlace.','Conciliar los perfiles según la plantilla del enlace.','Ambos extremos reconocen el servicio y la prueba bidireccional finaliza.'],
 ['mail','Un correo de prueba legítimo queda retenido.','Una regla de tratamiento quedó asignada al dominio de prueba equivocado.','Corregir el ámbito de la regla y reevaluar los mensajes de control.','El correo legítimo se entrega y la muestra restringida sigue retenida.'],
 ['soc sensor apianalysis asset probe intel monitor paths bas mdr policy','La evidencia esperada no aparece en la revisión.','El alcance de la revisión excluye la fuente de prueba.','Incluir la fuente autorizada en el alcance y solicitar una nueva muestra.','La revisión contiene una evidencia con origen, hora y recurso identificados.'],
 ['laptop mdm','El dispositivo de prueba mantiene el estado anterior.','El dispositivo está asignado al grupo de políticas equivocado.','Asignar el perfil aprobado y solicitar la sincronización.','El inventario confirma el perfil y la hora de aplicación.'],
 ['scrub','La prueba de disponibilidad del servicio protegido falla.','El prefijo de prueba está asociado al perfil de mitigación equivocado.','Reconciliar el prefijo y su perfil aprobado.','El servicio autorizado vuelve a responder en la prueba de disponibilidad.'],
 ['pipeline','El cambio llega a revisión sin el estado de calidad esperado.','El pipeline publica el estado en un proyecto distinto.','Corregir la referencia de proyecto y volver a evaluar el cambio.','El resultado aparece asociado a la revisión correcta.'],
 ['sbc pbx queue ivr agent','La llamada de prueba termina en el destino equivocado.','La entrada de enrutamiento apunta a otro destino de atención.','Restaurar la correspondencia prevista para el número de prueba.','La llamada llega al destino esperado y queda registrada.'],
 ['orchestrator robot','El trabajo permanece en espera.','La cola está asignada a un entorno sin robot disponible.','Asociar la cola al entorno aprobado.','El robot recoge el trabajo y comunica el resultado.']
];
const incidents=[
 ['private denied portfolio-41 saas directory','sse ztna idp','Solicitud de acceso desde una sesión sin autorización.','El contexto de identidad no cumple la política de acceso del ejercicio.','Aplicar la decisión de denegación sobre la sesión de prueba.','La sesión no obtiene acceso al recurso y queda constancia de la decisión.'],
 ['dlp maildlp','sse mail','Intento de entrega de un documento marcado como restringido.','La clasificación del documento coincide con la regla de protección.','Retener la transferencia en el punto de control.','La muestra no se entrega y el incidente queda registrado.'],
 ['mailfilter portfolio-18','mail','Mensaje entrante con identidad de remitente sospechosa.','Las señales del mensaje de prueba coinciden con la política de correo.','Retener la muestra para revisión.','El buzón de prueba no recibe el mensaje y el revisor dispone de la evidencia.'],
 ['public api','waf','El frontal recibe una petición de prueba marcada como anómala.','La regla de protección del ejercicio coincide con la petición.','Rechazar la petición en el frontal.','El origen no registra la petición y la transacción legítima de control sí llega.'],
 ['ndr portfolio-15 triage enrich apiobserve portfolio-44','sensor mdr intel apianalysis','El SOC recibe un aviso sobre actividad inusual en el servicio de prueba.','La evidencia requiere correlación con la entidad y su actividad habitual.','Adjuntar el contexto disponible y escalar el hallazgo al analista.','El incidente tiene evidencia y responsable asignado. La contención queda pendiente del equipo autorizado.'],
 ['endpoint','laptop','Se recibe una alerta de comportamiento sospechoso en el portátil de prueba.','La alerta está asociada a un endpoint gestionado con canal de respuesta disponible.','Aislar el equipo de prueba mediante el canal de gestión.','El endpoint confirma la contención y mantiene el canal de administración.'],
 ['portfolio-26','laptop','Se detecta un intento de uso de un dispositivo USB restringido.','El identificador del periférico coincide con la política Device Control.','Aplicar la restricción del periférico.','Se registra la decisión y la escritura de prueba queda bloqueada.'],
 ['portfolio-0 portfolio-4','dns sse','Un cliente solicita un dominio clasificado como restringido.','El nombre consultado coincide con la política DNS del ejercicio.','Aplicar la respuesta DNS configurada.','El cliente no obtiene la dirección del destino restringido.'],
 ['rbi portfolio-45','browser','Un usuario abre un enlace externo desde una sesión protegida.','La política exige ejecutar el contenido en el entorno aislado.','Procesar la sesión en el navegador remoto.','La sesión aislada entrega la representación al cliente.'],
 ['ddos','scrub monitor','La tasa de tráfico del servicio supera su umbral habitual.','El monitor registra un aumento de volumen que coincide con el perfil de saturación.','Activar la mitigación para el servicio de prueba.','La prueba legítima recibe respuesta y se registra tráfico filtrado.']
];
function match(rows,anchors){return rows.find(([ids])=>anchors.some(a=>ids.split(' ').includes(a)));}
export function labProfiles(route){
 const config=match(configuration,route.anchors);
 const threat=match(incidents.filter(([cases])=>cases.split(' ').includes(route.scenario.id)).map(row=>row.slice(1)),route.anchors);
 return {config:config?.slice(1),threat:threat?.slice(1)};
}
export function consoleButton(route,labels){
 const button=document.createElement('button');button.textContent='▶ Ver recreación';button.className='launch-lab';
 button.onclick=()=>openLab(route,labels,button);
 return button;
}
export function openLab(route,labels,trigger){
 const profiles=labProfiles(route),dialog=document.createElement('dialog');
 dialog.className='sim-lab movie';dialog.setAttribute('aria-labelledby','lab-title');
 dialog.innerHTML='<header><strong id="lab-title"></strong><button aria-label="Cerrar reproducción">Cerrar</button></header><main><h3></h3><p>Terminal grabado en laboratorio local · Consola de gestión recreada con datos ficticios</p><label>Escena <select></select></label><div class="screens"><section><h4 class="operator"></h4><pre></pre></section><section class="vendor-screen"><h4></h4><small></small><h3 class="status"></h3><p class="decision"></p><p class="location"></p></section></div><footer><button class="play"></button><label>Tiempo <input type="range" min="0" max="24" step="0.1" value="0"></label><output></output><button class="again">Repetir</button></footer></main>';
 const find=s=>dialog.querySelector(s),menu=find('select'),log=find('pre'),slider=find('input');
 find('#lab-title').textContent=route.product;find('main>h3').textContent=route.scenario.name;
 find('.vendor-screen h4').textContent=route.product;find('.location').textContent='Punto de control · '+labels;
 if(profiles.threat)menu.add(new Option('Incidente de seguridad','threat'));
 menu.add(new Option('Error de configuración','config'));
 let elapsed=0,playing=true,last=performance.now(),frame,previous='';
 function paint(){
  const threat=menu.value==='threat',i=Math.min(3,Math.floor(elapsed/6));
  const trace=threat?[...recordings[route.product+'/'+route.scenario.id]]:recordings[route.anchors[0]];
  const access=threat&&['private','denied','portfolio-41','saas','directory'].includes(route.scenario.id);
  if(access){trace[0]=recordings.access[0];trace[3]=recordings.access[1];}
  const typed=Math.floor(Math.min(1,(elapsed-i*6)/2)*trace[i].cmd.length);
  const label=threat?['Actividad observada','Correlación','Respuesta','Verificación']:['Cambio del empleado','Diferencia detectada','Corrección','Configuración verificada'];
  const signature=[menu.value,i,typed].join('/');
  if(previous!==signature){
   previous=signature;
   find('.operator').textContent=access&&i===0?'Terminal · cliente sin autorización':threat?'Terminal · revisión de evidencias':i===0?'Terminal · empleado':'Terminal · operaciones';
   log.textContent=trace.slice(0,i+1).map((cmd,j)=>{
    const done=j<i||typed===cmd.cmd.length;
    return '$ '+(done?cmd.cmd:cmd.cmd.slice(0,typed)+'▍')+(done?'\n'+(cmd.output||'[salida 0 · sin texto]'):'');
   }).join('\n\n');log.scrollTop=log.scrollHeight;
   find('.vendor-screen small').textContent='LAB-042 · '+(i+1)+' / 4';
   find('.status').textContent=label[i];find('.decision').textContent=profiles[menu.value][i];
  }
  slider.value=String(elapsed);find('output').textContent=Math.floor(elapsed)+' / 24 s';
  find('.play').textContent=playing?'Pausar':elapsed>=24?'Volver a ver':'Continuar';
 }
 function tick(now){if(playing){elapsed=Math.min(24,elapsed+(now-last)/1000);if(elapsed===24)playing=false;}last=now;paint();if(playing)frame=requestAnimationFrame(tick);}
 function start(){cancelAnimationFrame(frame);playing=true;last=performance.now();paint();frame=requestAnimationFrame(tick);}
 function restart(){elapsed=0;previous='';start();}
 menu.onchange=restart;find('.again').onclick=restart;
 find('.play').onclick=()=>{if(playing){playing=false;cancelAnimationFrame(frame);paint();}else{if(elapsed>=24)elapsed=0;start();}};
 slider.oninput=()=>{elapsed=Number(slider.value);last=performance.now();paint();};
 find('header button').onclick=()=>dialog.close();dialog.onclose=()=>{playing=false;cancelAnimationFrame(frame);dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});};
 document.body.append(dialog);dialog.showModal();restart();
}
