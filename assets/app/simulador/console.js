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
 const button=document.createElement('button');button.textContent='Abrir consola de simulación';button.className='launch-lab';
 button.onclick=()=>openLab(route,labels,button);
 return button;
}
export function openLab(route,labels,trigger){
 const profiles=labProfiles(route),commands=['show event','show diagnosis','apply response','verify'];
 const dialog=document.createElement('dialog');dialog.className='sim-lab';dialog.setAttribute('aria-labelledby','lab-title');
 dialog.innerHTML='<header><strong id="lab-title"></strong><button type="button" aria-label="Cerrar consola">Cerrar</button></header><main><p class="lab-case"></p><p>CLI didáctica del Atlas · Datos y comandos simulados</p><label>Ejercicio <select></select></label><pre role="log" aria-live="polite"></pre><form><label>atlas › <input autocomplete="off" spellcheck="false" aria-label="Comando simulado"></label><button>Ejecutar</button></form><footer><button class="next"></button><button class="reset">Reiniciar</button></footer></main>';
 const find=s=>dialog.querySelector(s),menu=find('select'),log=find('pre'),input=find('input'),next=find('.next');
 find('strong').textContent=route.product;find('.lab-case').textContent=route.scenario.name+' · '+labels;
 if(profiles.threat)menu.add(new Option('Incidente de seguridad','threat'));
 menu.add(new Option('Error de configuración','config'));
 let position;
 function reset(){position=0;const phase=route.scenario.phases.find(p=>p.path.some(id=>route.anchors.includes(id)));log.textContent='Fase de referencia: '+phase.name+' · '+phase.protocol+'\nRecorrido previsto: '+phase.detail+'\nPunto de observación: '+labels+'\nFunción: '+route.role+'\n\nEscribe help o avanza con el comando sugerido.';update();}
 function update(){next.disabled=position===commands.length;next.textContent=next.disabled?'Ejercicio completado':'Ejecutar '+commands[position];log.scrollTop=log.scrollHeight;}
 function run(raw){
  const cmd=raw.trim().toLowerCase();if(!cmd)return;
  let result;
  if(cmd==='help')result=commands.join(' → ')+' · reset';
  else if(cmd==='reset'){reset();return;}
  else if(cmd===commands[position]){result=profiles[menu.value][position++];}
  else result=position===commands.length?'Ejercicio completado. Usa reset para repetir.':'Siguiente paso: '+commands[position];
  log.textContent+='\n\natlas › '+raw+'\n'+result;update();
 }
 find('form').onsubmit=e=>{e.preventDefault();run(input.value);input.value='';};
 next.onclick=()=>run(commands[position]);menu.onchange=reset;find('.reset').onclick=reset;
 find('header button').onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});};
 document.body.append(dialog);reset();dialog.showModal();
}
