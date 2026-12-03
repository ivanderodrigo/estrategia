import {art,artLabel,threatKind} from './cyber-art.js?v=20261203f';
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
// Concrete, fictional evidence cards. Values are examples, not native vendor fields.
const securityEvidence={
 'dlp':['Archivo: nominas-demo.csv · clasificación: restringido','Destino: drive.lab.test · transferencia de muestra','Regla DLP: datos restringidos → destino externo','BLOCK · transferencia no completada'],
 'maildlp':['Adjunto: clientes-demo.csv · destinatario: externo@lab.test','Clasificación: restringido · canal: SMTP','Política saliente: retener mensaje restringido','HELD · entrega externa no realizada'],
 'mailfilter':['Mensaje: factura-demo.eml · adjunto: muestra inerte','Veredicto de prueba: adjunto sospechoso','Política de correo: retener para revisión','HELD · buzón de destino sin entrega'],
 'portfolio-18':['Nombre visible: Dirección · dominio: externo.lab.test','Señal: identidad visible y origen externo','Regla de suplantación: retener muestra','HELD · mensaje retenido en el ejercicio'],
 'endpoint':['Equipo: LAPTOP-LAB-07 · proceso: muestra inerte','Detección: comportamiento sospechoso simulado','Respuesta autorizada: contención del equipo','CONTAINED · canal de gestión disponible'],
 'portfolio-26':['Equipo: LAPTOP-LAB-07 · USB: DEMO-USB-02','Operación: escritura de archivo ficticio','Device Control: almacenamiento no autorizado','DENIED · escritura no completada'],
 'public':['Origen: CLIENTE-LAB · URL: app.lab.test','Regla de prueba: solicitud HTTP anómala','Política WAF: prevención activada','BLOCK · petición de muestra ausente en origen'],
 'api':['Recurso: api.lab.test/pedidos · solicitud de muestra','Coincidencia: regla HTTP de prueba','Política WAF: prevención activada','BLOCK · microservicio sin la petición de muestra'],
 'private':['Identidad: invitado-lab · aplicación: ERP','Grupo asignado: no autorizado','Política de aplicación: acceso denegado','DENIED · sesión privada no emitida'],
 'saas':['Identidad: usuario-lab-no-asignado · aplicación: SaaS','Contexto: identidad fuera del alcance autorizado','Política de acceso: denegar','DENIED · acceso no concedido'],
 'directory':['Identidad: usuario-lab-no-asignado · aplicación: ERP','Resultado de evaluación: no asignado','Política federada: denegar sesión','DENIED · sesión federada no emitida'],
 'denied':['Dispositivo: MOBILE-LAB-03 · solicitud: ERP','Postura: no conforme','Evaluar requisito de cumplimiento','DENIED por ZTNA integrado, si exige cumplimiento'],
 'nac':['Dispositivo: CLIENT-LAB-09 · SSID: CORP-LAB','802.1X: autenticación no autorizada','Decisión RADIUS: rechazo','ACCESS-REJECT · sin acceso corporativo'],
 'portfolio-0':['Puesto: PC-LAB-07 · dominio: restricted.lab.test','Regla DNS: destino de muestra restringido','Acción DNS: bloqueo configurado','BLOCK · no hay dirección utilizable'],
 'portfolio-4':['Usuario: REMOTE-LAB-01 · dominio: restricted.lab.test','Gateway DNS: coincidencia con regla de prueba','Acción DNS: bloqueo configurado','BLOCK · resolución restringida'],
 'portfolio-21':['Cuenta: invitado-lab · recurso: ERP','Gateway: usuario fuera del grupo autorizado','Regla de acceso: denegar','DENIED · sin sesión al recurso'],
 'portfolio-41':['Cuenta: usuario-lab · contexto: riesgo elevado simulado','Evaluación de sesión: riesgo alto','Política: verificación adicional requerida','CHALLENGE · acceso no concedido sin verificación'],
 'portfolio-8':['Cuenta: baja-lab · sesión: SESSION-042','Estado de identidad: desactivada','Acción: revocación de sesión de identidad','REVOKED · comprobar sesiones locales por separado'],
 'rbi':['Sitio: unsafe.lab.test · contenido: muestra inerte','Política: navegación aislada','Ejecución: navegador remoto','ISOLATED · código del sitio fuera del navegador local'],
 'portfolio-45':['Enlace: unsafe.lab.test · origen: correo de prueba','Política: enlace sujeto a aislamiento','Ejecución: sesión de navegador remoto','ISOLATED · contenido web procesado fuera del navegador local'],
 'ndr':['Entidad: APP-LAB-01 · comunicación interna de prueba','Señal: comportamiento fuera de línea base','Respuesta: detección y envío al SOC','ALERT · contención pendiente de control integrado'],
 'portfolio-15':['Entidad: APP-LAB-01 · detecciones relacionadas','Contexto: comportamiento anómalo simulado','Acción: priorizar investigación de entidad','INVESTIGATE · caso asignado al SOC'],
 'ddos':['Servicio: WEB-LAB-01 · tráfico de saturación ficticio','Volumen: superior al umbral de prueba','Mitigación: filtrar tráfico dirigido al servicio','MITIGATED · sonda legítima responde'],
 'apiobserve':['Endpoint: /pedidos · transacción de muestra','Observación: actividad anómala asociada a API','Acción: registrar hallazgo y contexto','OBSERVED · no implica bloqueo'],
 'portfolio-44':['API: clientes · campo: dato_sensible_demo','Hallazgo: campo ficticio expuesto','Acción: escalar al propietario de API','EXPOSURE FOUND · requiere corrección o control externo'],
 'keys':['Identidad: workload-lab-guest · clave: ERP-DEMO','Permiso de clave: no autorizado','Decisión: denegar operación criptográfica','DENIED · operación no concedida'],
 'secrets':['Trabajo: pipeline-lab-guest · objeto: DEPLOY-DEMO','Permiso de bóveda: no autorizado','Decisión: denegar acceso a credencial','DENIED · secreto no entregado'],
 'wifi/firewall':['Origen: GUEST-LAB · destino: ERP-LAB','Regla: origen fuera de zona autorizada','Acción del firewall: denegar sesión','DENIED · ERP sin sesión no autorizada'],
 'otflow/firewall':['Origen: OFFICE-LAB · destino: OT-LAB','Regla: flujo fuera del permiso industrial','Acción del firewall: denegar cruce de zonas','DENIED · telemetría legítima conservada'],
 'backupflow/firewall':['Origen: CLIENT-LAB · destino: BACKUP-LAB','Regla: origen no es agente autorizado','Acción del firewall: denegar salida','DENIED · agente legítimo conserva permiso']
};
const configEvidence={
 'wifi/ap':['SSID: CORP-LAB · perfil: incorrecto','Cliente: autenticación no completada','Perfil WLAN: restaurar aprobado','Cliente: asociado y autenticado'],
 'wifi/firewall':['Regla: ERP-LAB · destino: incorrecto','Sesión legítima: denegada','Regla: restaurar destino aprobado','Sesión legítima: permitida'],
 'wifi/dns':['erp.lab.test → dirección obsoleta','Respuesta DNS: destino anterior','Registro: restaurar dirección vigente','Resolución: destino vigente'],
 'guest/branchap':['SSID: GUEST-LAB · perfil: corporativo (error)','Segmento asignado: incorrecto','Perfil: invitados','Alcance de invitados verificado'],
 'dhcp/dns':['Ámbito: SEDE-LAB · puerta de enlace: incorrecta','Concesión: parámetros incoherentes','Opciones DHCP: restaurar ámbito aprobado','Concesión: parámetros correctos'],
 'dhcp/switch':['VLAN: CORP-LAB · relay: destino incorrecto','DHCP: Offer ausente','Relay: servidor aprobado','DHCP: Offer / Ack'],
 'portfolio-5':['Excepción TLS: alcance excesivo','Inspección: fuera de alcance previsto','Excepción: destino aprobado únicamente','Sesiones restantes: política normal'],
 'portfolio-6':['Elemento: VM-ERP-LAB · eliminación accidental','Estado: eliminación temporal','Operación: recuperar dentro de retención','Elemento recuperado; punto disponible'],
 'portfolio-39':['Pull request: LAB-042 · revisión de código','Quality gate: FAILED','Corrección: nueva evaluación del cambio','Quality gate: PASSED; protección del repositorio requerida'],
 'portfolio-33':['Flujo: VOICE-LAB · clase: ordinaria (error)','Métrica: retardo superior al objetivo','Política de colas: clasificación de voz','Retardo dentro del objetivo de prueba'],
 'backupflow/backup':['Volumen: ERP-LAB · plan: asignación incorrecta','Punto de recuperación: ausente','Asignación: volumen aprobado','Punto de recuperación: disponible'],
 'balance':['Pool: WEB-LAB · monitor: puerto incorrecto','Miembro: marcado no disponible','Monitor: puerto aprobado','Miembro: disponible'],
 'portfolio-12':['Virtual server: APP-LAB · certificado: nombre incorrecto','TLS: nombre de servidor no coincide','Perfil: certificado aprobado','TLS: comprobación correcta'],
 'denied/mdm':['Dispositivo: MOBILE-LAB-03 · perfil incorrecto','Cumplimiento: no conforme','Perfil: restaurar y sincronizar','Cumplimiento: conforme'],
 'nac/ap':['SSID: CORP-LAB · perfil 802.1X incorrecto','EAP: autenticación no completada','Perfil: método aprobado','Decisión RADIUS aplicada']
};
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
  const evidence=(threat?securityEvidence:configEvidence);const values=evidence[key]||evidence[id]||[target,signal,response,result];
  return [
   {actor:threat?'Atacante / origen de riesgo':'Empleado / administrador',action,console:'Estado inicial',event:'La política o servicio se encuentra en el punto de intervención indicado.',status:'PREPARADO'},
   {actor:threat?'Origen de la actividad / usuario afectado':'Usuario / servicio afectado',action:signal,command:diagnostic,console:threat?'Señal recibida':'Incidencia observada',event:signal,status:threat?'EVENTO OBSERVADO':'INCIDENCIA'},
   {actor:threat?'Control de seguridad / analista':'Operaciones / responsable',action:threat?'La actividad de prueba alcanza el punto de control o se observa en él.':'El responsable revisa la diferencia y aplica el cambio autorizado.',console:responseType(route,threat),event:response,status:responseType(route,threat)},
   {actor:'Verificación independiente',action:result,command:diagnostic,console:'Resultado del ejercicio',event:result,status:threat?'RESULTADO SIMULADO':'SERVICIO VERIFICADO'}
  ].map((item,i)=>({...item,evidence:values[i]}));
 };
 const scenes={config:{target,title:'Error de configuración · '+target,frames:frames(false)}};
 if(attack)scenes.threat={target,title:'Incidente de seguridad · '+target,frames:frames(true)};
 return scenes;
}
// Kept as public helper for any callers that only need scene availability.
export function labProfiles(route){return buildScenes(route);}
export function consoleButton(route,labels){const group=document.createElement('div');group.className='lab-links';const scenes=buildScenes(route);for(const [mode,label] of [['threat','Attack Simulation'],['config','Failure Simulation']])if(scenes[mode]){const button=document.createElement('button');button.type='button';button.textContent='▶ '+label;button.className='launch-lab';button.onclick=()=>openLab(route,labels,button,mode);group.append(button);}return group;}
// Console modules reflect the intervention point; labels are conceptual, not vendor UI claims.
const protectLayouts={
 sse:['ACCESS SECURITY','Identity & posture','Policy evaluation','Session decision'],
 ztna:['PRIVATE ACCESS','App entitlement','Device posture','Access decision'],
 idp:['IDENTITY CONTROL','User assignment','Authentication','Session decision'],
 firewall:['NETWORK SECURITY','Source / destination','Security rule','Traffic decision'],
 waf:['APPLICATION SECURITY','HTTP request','WAF policy','Origin delivery'],
 adc:['APPLICATION DELIVERY','Virtual service','Pool / TLS profile','Service health'],
 apianalysis:['API SECURITY','API inventory','Observed exposure','Investigation'],
 laptop:['ENDPOINT SECURITY','Host / device','Detection or device policy','Response'],
 mdm:['DEVICE MANAGEMENT','Device inventory','Compliance profile','Compliance state'],
 browser:['BROWSER ISOLATION','Web session','Isolation policy','Remote rendering'],
 mail:['EMAIL SECURITY','Message / attachment','Mail policy','Delivery decision'],
 dns:['DNS / DDI','DNS or DHCP object','Resolution / address policy','Client result'],
 radius:['NETWORK ACCESS','Client identity','RADIUS policy','Access profile'],
 ap:['WIRELESS ASSURANCE','SSID / client','WLAN profile','Association state'],
 branchap:['WIRELESS ASSURANCE','Guest SSID','Access profile','Segmentation state'],
 switch:['CAMPUS FABRIC','Port / VLAN','Switch profile','Connectivity'],
 core:['CAMPUS FABRIC','Segment / route','Forwarding profile','Connectivity'],
 access:['CAMPUS ACCESS','Endpoint / port','Access profile','Connectivity'],
 dc:['DATA CENTER FABRIC','Application segment','Forwarding policy','Reachability'],
 sdwan:['SD-WAN ASSURANCE','Application / site','Path selection','Service experience'],
 cell:['CELLULAR EDGE','WAN link','Failover profile','Link availability'],
 wan:['IP TRANSPORT','Service / class','Route / queue policy','Transport health'],
 dci:['DCI TRANSPORT','Optical or logical link','Service profile','Link state'],
 enc1:['CRYPTO SEGMENTATION','Protected flow','Cryptographic domain','Protection state'],
 enc2:['CRYPTO SEGMENTATION','Protected flow','Cryptographic domain','Protection state'],
 kms:['KEY SECURITY','Workload / key','Key permission','Crypto operation'],
 vault:['SECRETS MANAGEMENT','Service identity','Vault permission','Secret access'],
 sensor:['NETWORK DETECTION','Observed entity','Behavioral evidence','Investigation'],
 asset:['ASSET SECURITY','Industrial asset','Inventory context','Risk review'],
 intel:['THREAT INTELLIGENCE','Indicator','Intel context','Analyst decision'],
 mdr:['MANAGED RESPONSE','Incident','Investigation','Escalation'],
 soc:['SECURITY OPERATIONS','Event source','Correlation','SOC review'],
 probe:['SERVICE ASSURANCE','Synthetic test','Observed metric','Service validation'],
 scrub:['DDoS MITIGATION','Protected service','Traffic profile','Mitigation'],
 monitor:['TRAFFIC MONITOR','Service / prefix','Volume signal','Mitigation state'],
 policy:['POLICY MANAGEMENT','Policy object','Review / approval','Change validation'],
 pipeline:['CODE QUALITY','Code change','Quality gate','Review status'],
 backup:['DATA PROTECTION','Protected resource','Recovery policy','Restore status'],
 workload:['CLOUD WORKLOAD','Deployment','Desired state','Workload status'],
 vpc:['CLOUD NETWORK','Network / subnet','Route association','Reachability'],
 ft:['FAULT TOLERANCE','Hardware module','Redundancy state','Service continuity'],
 standby:['FAULT TOLERANCE','Hardware module','Redundancy state','Service continuity'],
 paths:['EXPOSURE MANAGEMENT','Critical asset','Modeled exposure','Remediation priority'],
 bas:['CONTROL VALIDATION','Security control','Expected result','Evaluation evidence'],
 portal:['GUEST ACCESS','Portal / visitor','Registration profile','Session state'],
 sbc:['SESSION BORDER CONTROL','SIP session','Routing rule','Call destination'],
 pbx:['CONTACT CENTER','Incoming call','Queue / IVR','Agent assignment'],
 queue:['CONTACT CENTER','Contact request','Queue policy','Service outcome'],
 ivr:['CONTACT CENTER','Contact request','Queue policy','Service outcome'],
 agent:['CONTACT CENTER','Contact request','Queue policy','Service outcome'],
 orchestrator:['AUTOMATION CONTROL','Job / queue item','Execution policy','Job result'],
 robot:['AUTOMATION CONTROL','Job / queue item','Execution policy','Job result']
};
function protectLayout(route){
 if(route.scenario.id==='dlp'||route.scenario.id==='maildlp')return ['DATA LOSS PREVENTION','Document & destination','Classification / DLP rule','Transfer decision'];
 if(route.scenario.id==='portfolio-26')return ['DEVICE CONTROL','Endpoint / USB','Peripheral policy','Write decision'];
 if(route.scenario.id==='endpoint')return ['ENDPOINT RESPONSE','Endpoint detection','Containment action','Connection state'];
 return protectLayouts[route.anchors[0]]||['SERVICE CONTROL','Managed object','Policy / diagnosis','Result'];
}
export function openLab(route,labels,trigger,mode){
 document.dispatchEvent(new Event('atlas:lab-open'));
 const scenes=buildScenes(route),dialog=document.createElement('dialog');
 dialog.className='sim-lab movie';dialog.setAttribute('aria-labelledby','lab-title');
 dialog.innerHTML='<header class="lab-header"><div><small>WESTCON SOLUTION LAB / SIMULATION</small><strong id="lab-title"></strong></div><button type="button" aria-label="Cerrar reproducción">✕ Cerrar</button></header><main><h3></h3><p>Recreación didáctica con datos ficticios · No es una captura de la consola real ni ejecuta comandos.</p><label>Escena <select></select></label><p class="movie-target"></p><div class="movie-timeline" aria-label="Fases de la recreación"></div><div class="screens"><section class="actor-panel"><div class="actor-top"><div class="actor-portrait"></div><div><small class="actor-channel">ACTOR / TERMINAL</small><h4 class="operator"></h4></div></div><div class="incident-emblem"><div class="incident-art"></div><div><small>SIMULATED SCENARIO</small><strong class="incident-type"></strong><p class="incident-target"></p></div></div><div class="terminal-chrome"><i></i><i></i><i></i><span>lab-shell · read only</span></div><pre></pre><p class="actor-note"></p></section><section class="vendor-screen"><div class="protect-header"><div class="protect-brand"><img class="protect-logo" alt=""><div><small>PROTECT / LAB CONSOLE</small><h4></h4></div></div><span class="protect-live">● SIM</span></div><div class="protect-nav"><span class="protect-module"></span><span class="selected">Live events</span></div><div class="protect-metrics"><div><small>FASE</small><b class="protect-count">0/4</b></div><div><small>CONTROL</small><b class="protect-kind">—</b></div><div><small>OBJETO</small><b class="protect-target">—</b></div></div><span class="movie-status"></span><h3 class="status"></h3><p class="decision"></p><div class="movie-event"><small>REGISTRO ILUSTRATIVO DEL EJERCICIO</small><code></code></div><div class="protect-events"><table><thead><tr><th>CONTROL STAGE</th><th>EVENT / RESULT</th></tr></thead><tbody></tbody></table></div><p class="product-role"></p><p class="location"></p><a class="movie-source" target="_blank" rel="noopener noreferrer">Documentación del producto</a></section></div><footer><div class="movie-controls" role="group" aria-label="Controles de reproducción"><button type="button" class="play" aria-label="Reproducir">▶ Play</button><button type="button" class="pause" aria-label="Pausar">⏸ Pause</button><button type="button" class="stop" aria-label="Detener y volver al inicio">⏹ Stop</button></div><label>Tiempo <input type="range" min="0" max="32" step="0.1" value="0" aria-label="Posición de reproducción"></label><output></output><span class="movie-state" role="status"></span></footer></main>';
 const find=s=>dialog.querySelector(s),menu=find('select'),log=find('pre'),slider=find('input');
 // The player is a permanent grid row, outside the scrolling content.
 const player=find('footer');dialog.insertBefore(player,find('main'));player.classList.add('lab-player');
 player.querySelector('.play').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3 21 12 7 21Z"/></svg><span>Play</span>';player.querySelector('.pause').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6Zm8 0h4v16h-4Z"/></svg><span>Pause</span>';player.querySelector('.stop').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor"/></svg><span>Stop</span>';
 const layout=protectLayout(route);find('.protect-module').textContent=layout[0];
 find('#lab-title').textContent=route.product;find('main>h3').textContent=route.scenario.name;
 find('.vendor-screen h4').textContent=route.product;const logo=find('.protect-logo');if(route.brand?.logo){logo.src=route.brand.logo;logo.alt=route.brand.name||'';logo.onerror=()=>{logo.hidden=true;};}else logo.hidden=true;
 find('.location').textContent='Punto de intervención · '+labels;
 find('.product-role').textContent='Función documentada · '+route.role;
 const source=find('.movie-source');if(route.source)source.href=route.source;else source.hidden=true;
 if(scenes.threat&&(!mode||mode==='threat'))menu.add(new Option('Attack Simulation','threat'));
 if(scenes.config&&(!mode||mode==='config'))menu.add(new Option('Failure Simulation','config'));
 if(mode&&scenes[mode]){menu.value=mode;menu.closest('label').hidden=true;}
 const phases=['Acción','Señal / impacto','Respuesta','Verificación'];phases.forEach((label,i)=>{const el=document.createElement('button');el.type='button';el.className='movie-phase';el.textContent=String(i+1).padStart(2,'0')+' · '+label;el.onclick=()=>{cancel();state='paused';elapsed=i*8;last=performance.now();paint();};find('.movie-timeline').append(el);});
 const duration=32,play=find('.play'),pause=find('.pause'),stop=find('.stop'),stateLabel=find('.movie-state'),output=find('output');
 let elapsed=0,state='stopped',last=0,frame=null,previous='',lastEvent='';
 function controls(){
  const available=menu.options.length>0;
  play.disabled=!available||state==='playing';pause.disabled=state!=='playing';
  stop.disabled=!available||(state==='stopped'&&elapsed===0);slider.disabled=!available;
  slider.value=String(elapsed);slider.style.setProperty('--progress',elapsed/duration*100+'%');output.textContent=Math.floor(elapsed)+' / '+duration+' s';dialog.dataset.playState=state;
  const label=!available?'Recreación no disponible':({stopped:'Listo · pulsa Play',playing:'En reproducción',paused:'En pausa',ended:'Finalizado · pulsa Play para repetir'})[state];
  if(stateLabel.textContent!==label)stateLabel.textContent=label;
 }
 function paint(){
  controls();const scene=scenes[menu.value];
  if(!scene){log.textContent='No hay un guion verificado para este recorrido.';return;}
  const kind=threatKind(route.scenario.id,menu.value);if(dialog.dataset.artKind!==kind){dialog.dataset.artKind=kind;find('.actor-portrait').innerHTML=art(menu.value==='threat'?'hacker':'operator','portrait');find('.incident-art').innerHTML=art(kind);find('.incident-type').textContent=artLabel(kind);find('.incident-target').textContent=scene.target;}
  find('.movie-target').textContent='Objeto de prueba · '+scene.target;dialog.classList.toggle('attack-lab',menu.value==='threat');find('.actor-channel').textContent=menu.value==='threat'?'THREAT ACTOR / TERMINAL':'OPERATIONS / TERMINAL';find('.protect-target').textContent=scene.target;find('.protect-kind').textContent=responseType(route,menu.value==='threat');
  const idle=state==='stopped'&&elapsed===0,i=Math.min(3,Math.floor(elapsed/8));
  Array.from(find('.movie-timeline').children).forEach((el,j)=>{el.classList.toggle('current',!idle&&i===j);el.classList.toggle('complete',!idle&&(j<i||state==='ended'));});
  find('.protect-count').textContent=idle?'0/4':(i+1)+'/4';const sig=[menu.value,i,state].join('/');if(sig!==lastEvent){lastEvent=sig;document.dispatchEvent(new CustomEvent('atlas:lab-phase',{detail:{caseId:route.scenario.id,routeId:route.offerId,mode:menu.value,phase:idle?-1:i,state,event:idle?'Laboratorio preparado':scene.frames[i].event}}));}find('.movie-timeline').style.setProperty('--progress',elapsed/duration*100+'%');
  if(idle){
   previous='';find('.operator').textContent='Escena preparada';log.textContent='Pulsa Play para ver la acción inicial y la intervención del producto.';
   find('.actor-note').textContent='';find('.status').textContent='En espera';find('.movie-status').textContent='0 / 4';
   find('.decision').textContent='El resultado se mostrará al reproducir la escena.';find('.movie-event code').textContent='Sin eventos todavía';find('.protect-events tbody').replaceChildren();delete dialog.dataset.phase;return;
  }
  const step=scene.frames[i],local=elapsed-i*8;
  const command=step.command||("printf '%s\\n' '"+step.evidence.replace(/'/g,"’")+"'");
  const text=(menu.value==='threat'&&i===0?'actor@isolated-lab:~$ ':'operator@isolated-lab:~$ ')+command+'\n[resultado ilustrativo]\n'+step.evidence+'\n\n'+step.action;
  const count=Math.floor(Math.min(1,local/2.5)*text.length),signature=[menu.value,i,count].join('/');
  if(previous===signature)return;previous=signature;
  find('.operator').textContent=step.actor;
  const earlier=scene.frames.slice(0,i).map((s,j)=>'['+(j+1)+'] '+s.actor+' · '+s.action).join('\n\n');
  log.textContent=(earlier?earlier+'\n\n':'')+'['+(i+1)+'] '+text.slice(0,count)+(count<text.length?'▍':'');
  log.scrollTop=log.scrollHeight;
  find('.actor-note').textContent=step.command?'Comando real de diagnóstico sobre un dominio ficticio; no se ejecuta.':'Comando local de representación de datos ficticios; no ejecuta la acción ofensiva ni modifica equipos.';
  find('.movie-status').textContent=(i+1)+' / 4 · '+step.status;dialog.dataset.phase=String(i);
  find('.status').textContent=step.console;
  find('.decision').textContent=step.event;
  find('.movie-event code').textContent=step.evidence;
  const tbody=find('.protect-events tbody');if(tbody.dataset.stage!==menu.value+'/'+i||!tbody.children.length){tbody.dataset.stage=menu.value+'/'+i;tbody.replaceChildren(...scene.frames.slice(0,i+1).map((f,j)=>{const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');th.scope='row';th.textContent=['Initial event',...layout.slice(1)][j];td.textContent=f.evidence;tr.append(th,td);return tr;}));}
 }
 function cancel(){if(frame!==null){cancelAnimationFrame(frame);frame=null;}}
 function tick(now){frame=null;if(state!=='playing')return;elapsed=Math.min(duration,elapsed+Math.max(0,now-last)/1000);last=now;if(elapsed>=duration)state='ended';paint();if(state==='playing')frame=requestAnimationFrame(tick);}
 function start(){if(!menu.options.length||state==='playing')return;cancel();if(elapsed>=duration){elapsed=0;previous='';}state='playing';last=performance.now();paint();find('.screens').scrollIntoView({block:'nearest',behavior:'instant'});frame=requestAnimationFrame(tick);}
 function halt(){if(state!=='playing')return;cancel();state='paused';paint();}
 function reset(){cancel();elapsed=0;previous='';state='stopped';paint();}
 menu.onchange=reset;play.onclick=start;pause.onclick=halt;stop.onclick=reset;
 slider.oninput=()=>{elapsed=Math.max(0,Math.min(duration,Number(slider.value)));last=performance.now();if(elapsed>=duration){cancel();state='ended';}else if(state!=='playing')state=elapsed===0?'stopped':'paused';paint();};
 find('header button').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>{if(e.code==='Space'&&!['BUTTON','INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();state==='playing'?halt():start();}});
 dialog.onclose=()=>{cancel();state='stopped';dialog.remove();document.dispatchEvent(new Event('atlas:lab-close'));if(trigger?.isConnected)trigger.focus({preventScroll:true});};
 document.body.append(dialog);dialog.showModal();reset();if(!play.disabled)play.focus({preventScroll:true});
}
