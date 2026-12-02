/* Guiones didácticos ficticios por caso de uso. No son logs reales ni procedimientos de ataque. */
export const caseScripts = {
 "portfolio-0": [
  "Resolución de nombre restringido",
  "El operador excluye por error la política DNS de la sede.",
  "El cliente obtiene una respuesta que no debería recibir.",
  "Reasociar la política DNS a la sede.",
  "La consulta restringida no devuelve una dirección utilizable.",
  "Un puesto comprometido intenta contactar con un dominio de prueba clasificado como restringido.",
  "Consulta DNS coincidente con la lista de bloqueo.",
  "Responder conforme a la política DNS, antes de establecer la conexión.",
  "Nombre restringido bloqueado; dominio legítimo resuelto."
 ],
 "portfolio-1": [
  "Clave del ERP",
  "El operador cambia la referencia a una versión de clave incompatible.",
  "El ERP no puede leer un registro cifrado anteriormente.",
  "Restaurar la referencia de lectura y usar la versión vigente para nuevas escrituras.",
  "Lectura antigua y escritura nueva correctas."
 ],
 "portfolio-2": [
  "Portal de visitantes",
  "El responsable asocia las métricas de la sede A a la sede B.",
  "El informe muestra visitas de otra ubicación.",
  "Corregir la asociación del portal y el filtro de sede.",
  "Las sesiones de prueba aparecen en la sede correcta."
 ],
 "portfolio-3": [
  "Pedido de prueba 1042",
  "El robot registra un error tras iniciar el alta; el empleado solicita un reintento sin comprobar el estado.",
  "Existe riesgo de alta duplicada.",
  "Revisar el identificador de negocio y reintentar conforme a la política de cola.",
  "Un único pedido registrado; intento de cola trazable."
 ],
 "portfolio-4": [
  "DNS de teletrabajo",
  "El usuario queda fuera del grupo de filtrado DNS.",
  "El dominio restringido se resuelve en la sesión de prueba.",
  "Restaurar el grupo y revisar los registros de Gateway.",
  "Nombre restringido bloqueado; consulta legítima correcta.",
  "Un equipo remoto solicita un dominio de prueba marcado como malicioso.",
  "La consulta coincide con una regla DNS para la identidad del usuario.",
  "Aplicar la acción de bloqueo DNS configurada.",
  "El cliente no obtiene la dirección del destino restringido."
 ],
 "portfolio-5": [
  "Excepción TLS",
  "El administrador aplica la excepción de inspección a un conjunto excesivo de destinos.",
  "Sesiones fuera del alcance previsto dejan de ser inspeccionadas.",
  "Reducir la excepción al destino aprobado y revisar los registros TLS.",
  "Solo la aplicación autorizada conserva la excepción."
 ],
 "portfolio-6": [
  "Copia de VM ERP",
  "El operador elimina por error un elemento protegido.",
  "La copia desaparece de la vista de elementos activos.",
  "Recuperar el elemento desde la eliminación temporal, si sigue dentro de retención.",
  "El punto de restauración vuelve a estar disponible."
 ],
 "portfolio-7": [
  "Copia de servidor ERP",
  "El administrador selecciona una copia de prueba equivocada.",
  "La restauración arranca con una versión de datos antigua.",
  "Seleccionar el punto correcto y ejecutar la prueba funcional definida.",
  "El ERP de prueba responde con la versión esperada."
 ],
 "portfolio-8": [
  "Sesión de empleado dado de baja",
  "El operador desactiva al empleado pero omite revocar las sesiones de identidad.",
  "Una sesión previa sigue presente en el inventario.",
  "Revocar las sesiones de identidad y comprobar las aplicaciones integradas.",
  "Nueva autenticación denegada; sesiones locales revisadas por separado.",
  "Una persona dada de baja intenta reutilizar una sesión corporativa anterior.",
  "Sesión vinculada a una identidad desactivada.",
  "Revocar la sesión de identidad y aplicar la política de acceso; verificar cierre en aplicaciones integradas.",
  "No se emiten nuevas sesiones; el cierre local depende de la integración."
 ],
 "portfolio-12": [
  "Certificado del frontal HTTPS",
  "El operador asocia al servidor virtual un certificado de otro nombre.",
  "El cliente rechaza la negociación TLS.",
  "Asociar el perfil SSL y certificado aprobados.",
  "La verificación del nombre y la conexión TLS se completan."
 ],
 "portfolio-13": [
  "PLC de línea 3",
  "El responsable clasifica un activo industrial como dispositivo de oficina.",
  "La propuesta de segmentación no refleja las comunicaciones industriales necesarias.",
  "Corregir el inventario y validar la política con el firewall integrado.",
  "El flujo industrial autorizado sigue operativo.",
  "Un equipo no autorizado intenta comunicarse con un PLC de prueba.",
  "Comunicación fuera de la relación esperada del activo industrial.",
  "Aportar contexto para que el firewall integrado aplique la separación aprobada.",
  "El firewall registra la decisión; Claroty no bloquea por sí solo."
 ],
 "portfolio-14": [
  "Regla de excepción del perímetro",
  "El propietario deja sin revisar una excepción caducada.",
  "La regla conserva permisos que ya no están justificados.",
  "Solicitar recertificación y trasladar la decisión aprobada al equipo de firewall.",
  "Decisión de revisión y cambio de política trazables."
 ],
 "portfolio-15": [
  "Servidor de aplicación ERP",
  "El analista asigna una detección a la entidad equivocada.",
  "La investigación prioriza un activo no relacionado.",
  "Correlacionar identidad y host y revisar la prioridad.",
  "La entidad correcta recibe el caso.",
  "Un equipo presenta comunicaciones internas anómalas hacia un recurso crítico.",
  "Detecciones de comportamiento asociadas a la misma entidad.",
  "Correlacionar y priorizar el activo para el SOC.",
  "Incidente asignado; contención a cargo del control autorizado."
 ],
 "portfolio-18": [
  "Correo que aparenta venir de dirección",
  "El operador permite una excepción de remitente demasiado amplia.",
  "Una muestra de suplantación pasa la revisión de identidad prevista.",
  "Acotar la excepción y revisar la política de suplantación.",
  "La muestra queda retenida o marcada según la política.",
  "Un remitente externo envía un correo con el nombre visible de un directivo.",
  "Nombre visible y origen externo generan coincidencia con el control de suplantación.",
  "Aplicar la acción de correo configurada: retención, rechazo o marcado.",
  "La muestra no se entrega libremente si la regla está configurada para retener."
 ],
 "portfolio-19": [
  "Llamada SIP de prueba",
  "El administrador asigna un prefijo a la troncal incorrecta.",
  "La llamada sale por el operador equivocado.",
  "Restaurar la regla de enrutamiento del SBC.",
  "El registro de llamada identifica la troncal aprobada."
 ],
 "portfolio-20": [
  "VPN entre delegación y CPD",
  "El empleado cambia un selector de red del extremo VPN.",
  "La asociación no permite transportar la subred corporativa prevista.",
  "Conciliar dominios de cifrado y permisos en ambos extremos.",
  "El túnel autorizado transporta la subred prevista.",
  "Un origen ajeno a las redes autorizadas intenta llegar por el perímetro VPN.",
  "El flujo no coincide con los permisos o dominios de cifrado aprobados.",
  "Denegar el flujo conforme a la política del gateway.",
  "No se establece la comunicación no autorizada."
 ],
 "portfolio-21": [
  "VPN remota al ERP",
  "El operador asigna al usuario un grupo de acceso incorrecto.",
  "El túnel existe pero el ERP no está accesible.",
  "Restaurar la asignación y validar la política del gateway.",
  "El usuario autorizado llega al ERP; la cuenta de control no.",
  "Una cuenta sin permiso intenta acceder al ERP por la VPN remota.",
  "Identidad o zona sin autorización para el destino.",
  "El gateway aplica la política de acceso y rechaza el flujo.",
  "El destino interno no recibe la sesión."
 ],
 "portfolio-22": [
  "Portátil Wi-Fi de sede",
  "El empleado selecciona un perfil Wi-Fi incompatible con la red corporativa.",
  "La asociación o autenticación falla antes de obtener IP.",
  "Revisar la secuencia de conexión y corregir el perfil del cliente.",
  "Asociación, autenticación e IP completadas."
 ],
 "portfolio-26": [
  "Puerto USB del portátil",
  "El administrador asigna un perfil de periféricos equivocado.",
  "Un dispositivo aprobado no puede utilizarse.",
  "Restaurar la política de Device Control y validar las excepciones.",
  "USB aprobado permitido; USB restringido denegado.",
  "Una persona conecta un USB restringido e intenta copiar un documento ficticio.",
  "Identificador de periférico coincide con política de bloqueo.",
  "Aplicar restricción de acceso al dispositivo extraíble.",
  "La escritura de prueba no se completa; evento registrado."
 ],
 "portfolio-29": [
  "Ejercicio de crisis",
  "El equipo declara resuelto el incidente sin verificar el servicio.",
  "La decisión de cierre carece de evidencia.",
  "El facilitador pide revisar responsables, contención y recuperación.",
  "Acta de ejercicio con criterios de cierre y mejoras.",
  "El ejercicio plantea una alerta de ransomware ficticia en un servicio crítico.",
  "El equipo recibe una alerta simulada y una posible afectación.",
  "Facilitar la coordinación y la toma de decisiones del equipo de crisis.",
  "Plan de respuesta ensayado; no se ejecuta una contención técnica real."
 ],
 "portfolio-30": [
  "Videollamada de delegación",
  "El operador atribuye a la WAN una degradación originada en otro tramo.",
  "Se abre una incidencia contra el componente equivocado.",
  "Correlacionar métricas por tramo y comprobar la experiencia del servicio.",
  "Causa probable localizada y reparación validada."
 ],
 "portfolio-31": [
  "Dominio criptográfico de finanzas",
  "El operador asocia un flujo a un dominio incorrecto.",
  "El extremo receptor no puede aceptar el tráfico previsto.",
  "Restaurar la asociación del flujo al dominio autorizado.",
  "Flujo autorizado restaurado; dominio ajeno separado.",
  "Un equipo de otro dominio intenta comunicarse con el servicio protegido.",
  "El tráfico no pertenece al dominio criptográfico autorizado.",
  "Aplicar la separación criptográfica configurada en los extremos.",
  "El flujo ajeno no obtiene comunicación protegida."
 ],
 "portfolio-32": [
  "Enlace óptico CPD–CPD",
  "El operador deja desalineados los parámetros de protección entre extremos.",
  "El enlace protegido no alcanza su estado previsto.",
  "Conciliar parámetros en equipos compatibles antes de habilitar tráfico.",
  "Estado de cifrado y transporte verificados.",
  "Un observador no autorizado intenta leer el contenido del tramo óptico protegido.",
  "El enlace transporta tramas cifradas.",
  "Mantener cifrado en los extremos ópticos compatibles.",
  "El contenido del tramo no queda en claro; no implica bloqueo físico del observador."
 ],
 "portfolio-33": [
  "Cola de voz de la WAN",
  "El operador clasifica RTP como tráfico ordinario.",
  "La voz sufre retardo durante congestión de prueba.",
  "Restaurar clasificación y política de colas del router.",
  "Retardo y pérdida de voz dentro del objetivo de laboratorio."
 ],
 "portfolio-34": [
  "ERP de delegación",
  "El operador modifica una política de camino sin comprobar la experiencia.",
  "Aumenta el tiempo de respuesta de la aplicación.",
  "Correlacionar experiencia con métricas de camino y corregir la política.",
  "Tiempo de respuesta de prueba recuperado."
 ],
 "portfolio-36": [
  "Exposición compartida hacia ERP",
  "El equipo corrige un hallazgo aislado y deja una exposición común.",
  "Varias rutas hacia el activo crítico permanecen en el modelo.",
  "Priorizar el punto común de remediación y solicitar el cambio al propietario.",
  "El modelo recalculado muestra las rutas afectadas.",
  "Una amenaza ficticia pretende alcanzar un recurso crítico mediante relaciones de exposición ya inventariadas.",
  "El modelo muestra una exposición compartida en varias rutas.",
  "Priorizar el cambio común para el equipo propietario.",
  "Reducción de rutas modeladas; no es bloqueo en tiempo real."
 ],
 "portfolio-38": [
  "Módulo redundante del servidor",
  "El técnico inicia mantenimiento sin comprobar la redundancia.",
  "El estado previo no permite garantizar continuidad.",
  "Detener la intervención, revisar ambos módulos y seguir el procedimiento aprobado.",
  "Redundancia restaurada y servicio de prueba operativo."
 ],
 "portfolio-39": [
  "Pull request de ERP",
  "El desarrollador propone un cambio que incumple el quality gate.",
  "El análisis devuelve un estado no satisfactorio.",
  "Corregir los hallazgos y exigir el estado en la protección del repositorio.",
  "El cambio corregido supera el gate; el original no se integra si la regla está activa."
 ],
 "portfolio-40": [
  "Secreto del pipeline",
  "El desarrollador deja una referencia inválida en el trabajo.",
  "La resolución de credenciales falla sin entregar el valor.",
  "Corregir la referencia y mantener los secretos fuera del código.",
  "El trabajo autorizado completa su ejecución sin mostrar el secreto.",
  "Una identidad de ejecución no autorizada solicita un secreto de prueba.",
  "La identidad no dispone del acceso requerido a la bóveda.",
  "Denegar la recuperación mediante los permisos de la identidad.",
  "El valor no se entrega; el trabajo no autorizado falla."
 ],
 "portfolio-41": [
  "Autenticación de cuenta de ventas",
  "El operador excluye por error un grupo de la evaluación adaptativa.",
  "Una sesión de prueba no recibe el control adicional esperado.",
  "Restaurar la evaluación de riesgo en el flujo de identidad.",
  "La sesión de riesgo recibe el desafío o denegación configurados.",
  "Un usuario no autorizado intenta iniciar sesión con un contexto de riesgo simulado.",
  "Señales de riesgo elevadas durante la autenticación.",
  "Evaluar riesgo y permitir que la política requiera verificación adicional o deniegue.",
  "Sin superar el control adicional no se concede acceso en esta política."
 ],
 "portfolio-42": [
  "Salida local de Internet",
  "El administrador clasifica una aplicación privada como tráfico de salida directa.",
  "El servicio no sigue el camino corporativo esperado.",
  "Restaurar la clasificación y la política de ruta.",
  "SaaS elegible sale localmente; ERP privado usa el camino aprobado."
 ],
 "portfolio-43": [
  "Móvil corporativo retirado",
  "El administrador elige el perfil de retirada incorrecto.",
  "El dispositivo conserva un perfil que debía retirarse.",
  "Revisar el tipo de inscripción y ejecutar la retirada autorizada.",
  "Estado de gestión actualizado; efecto sobre datos según tipo de inscripción."
 ],
 "portfolio-44": [
  "API de clientes",
  "El desarrollador publica una respuesta con un campo sensible ficticio innecesario.",
  "El analizador observa un dato que no debería exponerse.",
  "Escalar al propietario para corregir el esquema y validar nuevas respuestas.",
  "El campo ya no aparece en la captura posterior.",
  "Un cliente no autorizado solicita datos a una API de prueba que expone un campo sensible.",
  "El análisis de respuestas identifica exposición de datos.",
  "Clasificar el hallazgo y notificar al propietario; corregir API o aplicar control externo.",
  "Exposición documentada; Akamai API Security en modo observación no bloquea esa petición."
 ],
 "portfolio-45": [
  "Enlace en correo de prueba",
  "El operador excluye por error un dominio de la política de aislamiento.",
  "La sesión se abre fuera del navegador remoto.",
  "Restaurar la política de aislamiento para enlaces incluidos.",
  "El contenido se procesa en el navegador remoto.",
  "El atacante envía un enlace de prueba que representa contenido web peligroso.",
  "El usuario abre el enlace incluido en la política de aislamiento.",
  "Ejecutar el contenido en el entorno remoto y entregar la representación.",
  "El código del sitio no se ejecuta directamente en el navegador local; otras protecciones dependen de la política."
 ],
 "portfolio-46": [
  "Indicador compartido por el SOC",
  "El analista selecciona un círculo de difusión equivocado.",
  "La audiencia propuesta excede el grupo autorizado.",
  "Corregir destinatarios y revisar autorización antes de compartir.",
  "Solo el círculo aprobado recibe la inteligencia."
 ],
 "portfolio-47": [
  "Control de seguridad corregido",
  "El técnico declara corregido un control sin repetir la evaluación.",
  "El resultado disponible todavía corresponde al estado anterior.",
  "Repetir la evaluación de laboratorio con el control ajustado.",
  "Resultado posterior documentado frente al esperado."
 ],
 "portfolio-48": [
  "Callback de atención",
  "El operador configura un destino de devolución equivocado.",
  "La petición queda en cola o llega al grupo incorrecto.",
  "Restaurar la asignación de la cola y revisar el registro.",
  "La devolución llega al grupo esperado."
 ],
 "balance": [
  "Pool de servidores web",
  "El operador configura un puerto de monitor equivocado.",
  "Un miembro sano aparece no disponible.",
  "Corregir el monitor y comprobar el estado del pool.",
  "El balanceador usa los miembros sanos."
 ],
 "maildlp": [
  "Correo saliente con documento restringido",
  "El empleado deja fuera un grupo de la política DLP.",
  "El mensaje de prueba no recibe la retención prevista.",
  "Restaurar el ámbito y repetir el envío de muestra.",
  "Correo sensible retenido; correo inocuo permitido.",
  "Una persona intenta enviar un documento ficticio clasificado a un destinatario externo.",
  "Coincidencia de contenido y destinatario con la regla DLP.",
  "Retener o bloquear conforme a la política saliente configurada.",
  "La muestra no se entrega al destinatario externo."
 ],
 "token": [
  "Campo sensible del ERP",
  "El desarrollador guarda un campo sin pasar por tokenización.",
  "El registro de prueba contiene el valor ficticio en claro.",
  "Restaurar el paso de tokenización y revisar los registros afectados.",
  "La base de prueba conserva un token, no el valor original.",
  "Una identidad no autorizada intenta obtener el valor asociado a un token.",
  "Solicitud de acceso no autorizada al servicio de tokenización.",
  "Aplicar los permisos del servicio sobre la operación solicitada.",
  "No se entrega el valor original."
 ],
 "apiobserve": [
  "API de pedidos",
  "El operador omite una fuente de telemetría de la API.",
  "Un endpoint de prueba no aparece en el inventario.",
  "Restaurar la fuente de observación y repetir la transacción.",
  "El endpoint aparece en el inventario.",
  "Un cliente realiza peticiones anómalas de muestra a la API de pedidos.",
  "Actividad observada asociada al endpoint.",
  "Registrar y analizar el comportamiento para investigación.",
  "Hallazgo visible; la observación no equivale a bloqueo."
 ],
 "enrich": [
  "Indicador del SOC",
  "El analista consulta un indicador distinto del recibido.",
  "El caso incorpora reputación de otra entidad.",
  "Corregir el indicador y conservar su procedencia.",
  "El contexto corresponde al evento original.",
  "Se observa una comunicación con un indicador ficticio de riesgo.",
  "El SOC consulta la reputación del indicador de prueba.",
  "Aportar contexto de inteligencia a la investigación.",
  "Indicador enriquecido; el firewall o EDR ejecutaría el bloqueo si procede."
 ],
 "triage": [
  "Alerta de endpoint",
  "El equipo cierra una alerta sin revisar la evidencia.",
  "El caso no conserva una conclusión verificable.",
  "Reabrir y revisar evidencias con el equipo MDR.",
  "Incidente documentado y decisión acordada.",
  "Un endpoint genera una alerta de comportamiento sospechoso de prueba.",
  "Alerta asignada a un analista MDR.",
  "Investigar, correlacionar y comunicar la recomendación de respuesta.",
  "Incidente escalado; contención según alcance contratado y control disponible."
 ],
 "validate": [
  "Control de prevención",
  "El administrador compara una evaluación con el resultado esperado equivocado.",
  "Un control ineficaz puede parecer correcto.",
  "Restaurar el criterio y repetir la prueba autorizada.",
  "Resultado real de laboratorio comparado con el esperado."
 ],
 "encrypted": [
  "Replicación entre CPD",
  "El operador configura perfiles de protección incompatibles en los extremos.",
  "La sesión de replicación protegida no progresa.",
  "Conciliar perfiles y verificar ambos extremos.",
  "Replicación de prueba completada.",
  "Un observador intenta leer los bloques que circulan por el enlace de prueba.",
  "El flujo debe estar cifrado entre los extremos definidos.",
  "Mantener la protección del tramo cuando el producto dispone de cifrado configurado.",
  "Los datos protegidos no quedan legibles en el tramo; transporte sin cifrado no ofrece esa garantía."
 ],
 "fault": [
  "Servidor ERP redundante",
  "El técnico interviene un módulo sin verificar el estado del otro.",
  "Se compromete la capacidad de tolerar un fallo adicional.",
  "Revisar redundancia y restaurar el módulo según procedimiento.",
  "El servicio de prueba y la redundancia quedan verificados."
 ],
 "ddos": [
  "Servicio web público",
  "El operador asocia el prefijo protegido al perfil de mitigación equivocado.",
  "La anomalía de volumen no activa la protección prevista.",
  "Reconciliar el prefijo y validar el perfil de mitigación.",
  "Servicio de prueba accesible durante la evaluación.",
  "Tráfico ficticio de saturación intenta agotar la capacidad del servicio público.",
  "Volumen anómalo respecto al perfil de tráfico habitual.",
  "Detectar y activar la mitigación del tráfico dirigido al servicio.",
  "El tráfico de prueba legítimo conserva respuesta; volumen filtrado registrado."
 ],
 "wifi": [
  "Portátil corporativo y ERP",
  "El empleado aplica una configuración de acceso incorrecta.",
  "El portátil no completa la conexión al ERP.",
  "Revisar el punto de intervención del producto y restaurar el parámetro aprobado.",
  "El cliente corporativo alcanza el ERP."
 ],
 "saas": [
  "Aplicación SaaS corporativa",
  "El administrador asigna la política de acceso a un grupo equivocado.",
  "El usuario legítimo recibe una denegación inesperada.",
  "Restaurar la asignación y probar dos identidades.",
  "Usuario autorizado permitido; usuario de control denegado.",
  "Una identidad no autorizada intenta abrir una sesión SaaS de prueba.",
  "El contexto de identidad no cumple la política configurada.",
  "Aplicar la decisión de acceso correspondiente al producto.",
  "La sesión no obtiene el acceso previsto por la política."
 ],
 "private": [
  "ERP privado",
  "El operador omite el grupo autorizado de la política de la aplicación.",
  "El usuario no obtiene sesión privada al ERP.",
  "Restaurar la asignación a la aplicación publicada.",
  "Usuario autorizado permitido; cuenta de control denegada.",
  "Una cuenta sin derecho de acceso intenta abrir el ERP privado.",
  "La identidad o el contexto no cumplen la política de aplicación.",
  "Denegar el acceso privado conforme a la política.",
  "No se concede la sesión al ERP."
 ],
 "otflow": [
  "Lecturas de planta hacia CPD",
  "El administrador cambia la ruta o permiso del flujo industrial autorizado.",
  "El gateway no entrega la lectura al CPD.",
  "Restaurar el camino o permiso en el punto de intervención.",
  "Lectura de proceso entregada al destino aprobado."
 ],
 "backupflow": [
  "Copia de volumen a nube",
  "El empleado cambia un destino o permiso del trabajo de copia.",
  "El trabajo de backup no llega al destino.",
  "Restaurar destino y autorización y repetir el trabajo.",
  "Punto de recuperación de prueba registrado."
 ],
 "failover": [
  "Salida de respaldo 5G",
  "El operador deshabilita la ruta de respaldo por error.",
  "La sede pierde acceso al fallar el enlace principal.",
  "Restaurar la ruta celular y comprobar su disponibilidad.",
  "El tráfico de prueba usa el respaldo."
 ],
 "public": [
  "Aplicación web pública",
  "El operador deja una regla de protección fuera de la política aplicada.",
  "Una petición anómala ficticia llega al origen de prueba.",
  "Reasociar la política WAF y validar solicitudes de control.",
  "Solicitud anómala bloqueada; petición legítima permitida.",
  "Un cliente envía una petición HTTP ficticia marcada como anómala a la aplicación pública.",
  "Coincidencia con la política de protección HTTP.",
  "Rechazar la petición si la regla está en modo bloqueo.",
  "La petición de prueba no llega al origen; tráfico legítimo permitido."
 ],
 "build": [
  "Despliegue de contenedor",
  "El operador asigna el despliegue a un entorno equivocado.",
  "El servicio esperado no se actualiza.",
  "Corregir el destino del despliegue y comprobar estado.",
  "La versión de prueba está disponible en el entorno aprobado."
 ],
 "dhcp": [
  "Alta de equipo corporativo",
  "El operador asigna un ámbito DHCP incorrecto.",
  "El cliente recibe parámetros de otra red o no recibe concesión.",
  "Restaurar la asociación de segmento y ámbito.",
  "El cliente obtiene una dirección, puerta de enlace y DNS de la red prevista."
 ],
 "guest": [
  "Wi-Fi de visitantes",
  "El operador asocia el visitante al perfil de acceso equivocado.",
  "La sesión invitada no recibe los permisos previstos.",
  "Restaurar el perfil de invitados en el punto de acceso o portal.",
  "El visitante accede a Internet con el alcance aprobado."
 ],
 "voicecall": [
  "Telefonía entre sedes",
  "El operador modifica un parámetro de conectividad de la voz.",
  "La llamada no se establece o pierde calidad.",
  "Corregir el parámetro en el tramo donde interviene el producto.",
  "Llamada de prueba establecida con calidad aceptable."
 ],
 "restore": [
  "Restauración de VM ERP",
  "El operador selecciona la VM o punto de recuperación equivocado.",
  "El entorno restaurado no corresponde al servicio pedido.",
  "Elegir la copia aprobada y restaurar en un entorno de prueba.",
  "La VM y los datos coinciden con el punto esperado."
 ],
 "eastwest": [
  "Aplicación y base de datos",
  "El operador asigna un segmento equivocado al servicio de aplicación.",
  "El flujo autorizado a la base de datos no alcanza su destino.",
  "Corregir la pertenencia al segmento y comprobar conectividad.",
  "El servicio llega al segmento de datos aprobado."
 ],
 "soclogs": [
  "Registro de firewall en SIEM",
  "El operador cambia la fuente o el filtro de registros.",
  "El evento de prueba no aparece en el SIEM.",
  "Restaurar la ingesta y revisar el evento correlacionado.",
  "Registro visible con origen, decisión y hora.",
  "Un cliente genera una conexión ficticia denegada por el firewall.",
  "Evento de denegación recibido desde la fuente conectada.",
  "Ingerir y correlacionar la telemetría para el SOC.",
  "La decisión de bloqueo pertenece al firewall; el SIEM conserva la evidencia."
 ],
 "endpoint": [
  "Portátil gestionado",
  "El operador deja un equipo de prueba fuera del alcance de respuesta.",
  "La orden de contención no alcanza al equipo esperado.",
  "Corregir la asignación y verificar el canal de gestión.",
  "La contención de prueba se confirma.",
  "Un proceso de prueba muestra un comportamiento representativo de actividad maliciosa.",
  "Alerta de comportamiento en el endpoint gestionado.",
  "Ordenar el aislamiento del equipo mediante el canal de respuesta autorizado.",
  "Conexiones ordinarias contenidas; canal de gestión disponible."
 ],
 "dlp": [
  "Subida de archivo a SaaS",
  "El administrador excluye de la política DLP al grupo de prueba.",
  "El documento restringido no recibe la acción prevista.",
  "Restaurar el ámbito de DLP y repetir con archivos ficticios.",
  "Documento restringido bloqueado; documento inocuo permitido.",
  "Un usuario intenta subir un archivo ficticio clasificado como confidencial a SaaS.",
  "Coincidencia de clasificación y destino con la política DLP.",
  "Bloquear la transferencia de acuerdo con la regla configurada.",
  "El archivo de prueba no llega al SaaS."
 ],
 "api": [
  "API pública de pedidos",
  "El operador deja la ruta de API fuera de la política WAF.",
  "Una solicitud anómala de muestra llega al microservicio.",
  "Restaurar la asociación de la política y probar ambos casos.",
  "La muestra anómala se rechaza; la petición legítima se entrega.",
  "Un cliente envía una petición de prueba que incumple la regla HTTP de la API.",
  "Coincidencia de la petición con la política WAF.",
  "Bloquear la petición cuando la regla está en modo de prevención.",
  "El microservicio no recibe la muestra bloqueada."
 ],
 "hybrid": [
  "ERP en nube privada",
  "El operador cambia una ruta del tramo entre sede y nube.",
  "La sesión no alcanza la carga privada.",
  "Restaurar la ruta aprobada en el borde o red virtual.",
  "La petición y respuesta de prueba completan el recorrido."
 ],
 "uem": [
  "Perfil de móvil corporativo",
  "El operador asigna un perfil de gestión equivocado.",
  "El dispositivo comunica un estado de política inesperado.",
  "Restaurar la asignación y solicitar sincronización.",
  "Inventario refleja el perfil y cumplimiento esperados."
 ],
 "denied": [
  "ERP con dispositivo no conforme",
  "El operador asigna por error un perfil de cumplimiento incorrecto.",
  "Un equipo legítimo queda marcado como no conforme.",
  "Restaurar el perfil y volver a evaluar el cumplimiento.",
  "Dispositivo conforme autorizado por el control de acceso.",
  "Un dispositivo de prueba no conforme solicita acceso al ERP.",
  "La comprobación de postura informa incumplimiento.",
  "Aplicar la denegación de acceso en el control ZTNA integrado.",
  "No se concede acceso; MDM aporta el estado, no bloquea por sí solo."
 ],
 "nac": [
  "Acceso 802.1X",
  "El operador asocia la identidad al perfil de red incorrecto.",
  "La autenticación no entrega el acceso corporativo previsto.",
  "Restaurar la política de identidad y revisar el intercambio RADIUS.",
  "Identidad autorizada obtiene el perfil correcto.",
  "Un dispositivo sin autorización solicita acceso a la red corporativa.",
  "La autenticación no cumple los requisitos de identidad.",
  "El autenticador aplica la decisión de la política NAC/RADIUS.",
  "El dispositivo no obtiene acceso corporativo."
 ],
 "replicate": [
  "Replicación de cabinas",
  "El operador cambia la conectividad del servicio de transporte.",
  "Las cabinas dejan de intercambiar bloques.",
  "Restaurar el servicio de transporte entre extremos.",
  "La replicación de prueba vuelve a progresar."
 ],
 "dr": [
  "Conmutación DNS al ERP de respaldo",
  "El operador deja el registro del ERP apuntando al centro caído.",
  "Los clientes reciben la dirección del servicio no disponible.",
  "Actualizar el registro conforme al plan de recuperación.",
  "El nombre resuelve hacia el ERP de respaldo."
 ],
 "keys": [
  "Clave de aplicación",
  "El desarrollador usa una identidad o referencia de clave equivocada.",
  "La operación criptográfica recibe una denegación.",
  "Restaurar la identidad y referencia aprobadas.",
  "La aplicación autorizada completa la operación.",
  "Una carga no autorizada solicita una operación sobre la clave de prueba.",
  "La identidad no cumple los permisos de la clave.",
  "Denegar la operación criptográfica solicitada.",
  "No se concede la operación a la carga no autorizada."
 ],
 "secrets": [
  "Credencial de despliegue",
  "El empleado referencia una credencial incorrecta en el pipeline.",
  "El trabajo no obtiene la credencial requerida.",
  "Restaurar la referencia y el permiso mínimo.",
  "El trabajo autorizado se completa sin exponer el secreto.",
  "Un trabajo sin permiso solicita la credencial de despliegue.",
  "Identidad de servicio sin acceso al objeto.",
  "Denegar la recuperación de la credencial.",
  "El trabajo no recibe el secreto."
 ],
 "mailfilter": [
  "Correo entrante con adjunto ficticio",
  "El operador aplica una excepción de análisis demasiado amplia.",
  "Una muestra de correo restringida evita el tratamiento previsto.",
  "Corregir el ámbito de la excepción y revisar la política.",
  "Correo inocuo permitido; muestra restringida retenida.",
  "Un remitente externo envía un mensaje de prueba con un adjunto marcado como sospechoso.",
  "La muestra coincide con una política de correo configurada.",
  "Retener o rechazar el mensaje según la política.",
  "El buzón de prueba no recibe la muestra retenida."
 ],
 "rbi": [
  "Navegación en sitio no confiable",
  "El operador excluye una categoría de la política de aislamiento.",
  "El sitio de prueba se abre en el navegador local.",
  "Restaurar la asignación al aislamiento remoto.",
  "La representación llega al cliente desde el entorno remoto.",
  "Un sitio de prueba representa contenido web potencialmente peligroso.",
  "La sesión coincide con la política de aislamiento.",
  "Procesar el contenido en un navegador remoto aislado.",
  "El código del sitio no se ejecuta directamente en el navegador local."
 ],
 "sast": [
  "Cambio de código del ERP",
  "El desarrollador introduce un cambio con un defecto de seguridad ficticio.",
  "El análisis identifica un hallazgo en la revisión.",
  "Corregir el código y volver a ejecutar el análisis.",
  "Hallazgo resuelto; quality gate reevaluado."
 ],
 "inventory": [
  "Inventario de PLC",
  "El operador deja fuera una fuente de observación de planta.",
  "El activo de prueba no aparece en el inventario.",
  "Restaurar la fuente y revisar la comunicación observada.",
  "El activo figura con su contexto."
 ],
 "exposure": [
  "Ruta hacia activo crítico",
  "El equipo omite un activo del alcance de evaluación.",
  "El modelo no representa una exposición relevante.",
  "Incluir el activo autorizado y recalcular las rutas.",
  "La exposición queda documentada y priorizada.",
  "Una amenaza ficticia pretende alcanzar un activo crítico a través de relaciones de riesgo modeladas.",
  "La plataforma identifica una ruta de exposición posible.",
  "Priorizar acciones de remediación para los propietarios.",
  "Riesgo documentado; no es un dispositivo de bloqueo en línea."
 ],
 "rule": [
  "Política del firewall",
  "El administrador mantiene una regla demasiado permisiva.",
  "La revisión encuentra una autorización fuera del alcance aprobado.",
  "Proponer una corrección y aplicar el cambio mediante el propietario del firewall.",
  "La configuración posterior refleja la decisión aprobada."
 ],
 "rpa": [
  "Alta automatizada de pedido",
  "El empleado cambia una referencia de entrada del robot.",
  "El proceso no puede completar el pedido de prueba.",
  "Corregir la referencia y revisar el estado antes de reintentar.",
  "Un único pedido de prueba completado."
 ],
 "directory": [
  "Inicio de sesión con directorio",
  "El administrador asigna un grupo de directorio incorrecto a la aplicación.",
  "La identidad legítima no obtiene la sesión federada.",
  "Restaurar la asignación y verificar la autenticación.",
  "Identidad autorizada obtiene acceso.",
  "Una cuenta sin autorización solicita autenticación federada a la aplicación.",
  "La cuenta no cumple la política de identidad o asignación.",
  "Denegar autenticación o emisión de sesión según la política.",
  "La aplicación no recibe una sesión federada autorizada."
 ],
 "inbound": [
  "Llamada de cliente",
  "El operador asocia la llamada a un destino o cola equivocados.",
  "La llamada no llega al agente esperado.",
  "Restaurar el enrutamiento de la llamada en el producto correspondiente.",
  "Llamada de prueba atendida en la cola correcta."
 ],
 "ndr": [
  "Comunicación interna anómala",
  "El operador excluye un segmento de la visibilidad del sensor.",
  "La comunicación de prueba no aparece en la detección.",
  "Restaurar la fuente de tráfico y validar observación.",
  "La detección vuelve a incluir la entidad de prueba.",
  "Un equipo presenta comunicaciones internas de prueba fuera de su comportamiento habitual.",
  "El sensor observa una anomalía en las comunicaciones de la entidad.",
  "Detectar, correlacionar y alertar al SOC.",
  "Alerta disponible; el aislamiento requiere un control de respuesta integrado."
 ],
 "latency": [
  "Transacción ERP entre sedes",
  "El operador selecciona una sonda o destino incorrectos.",
  "La medición no representa la experiencia de la sede.",
  "Corregir la prueba sintética y comparar resultados.",
  "La latencia registrada corresponde a la transacción de prueba."
 ]
};
