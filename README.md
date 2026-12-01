# Westcon Iberia Observatorio Tecnológico — interfaz v6.6.0

Plataforma de inteligencia de negocio para el canal IT de España y Portugal. Su principio de diseño es: **hipersofisticada por dentro; extremadamente sencilla por fuera**.

La v4 sustituye la evolución acumulativa anterior por una arquitectura canónica, transaccional y auditable. Mantiene una única web ejecutiva, pero incorpora por dentro grafo de relaciones, trazabilidad por dato, memoria de investigación, planificación adaptativa, fuente pública estructurada TED, control de calidad y publicación segura.

## Estructura

- `engine/`: dominio, enriquecimiento, grafo, gaps, métricas, calidad y publicación.
- `engine/research/`: planificación, seguridad de red, descubrimiento, extracción, aprendizaje y fuentes estructuradas.
- `config/current/`: política y curación vigentes; no hay cadenas runtime por versión.
- `data/current/`: verdad interna y estado acumulativo; nunca se publica en Pages.
- `data/public/`: proyección mínima que consume el navegador por carga diferida.
- `assets/app/`: un único frontend ejecutivo.

## Arquitectura y método (interfaz v6.6.0)

La navegación incluye un área propia **Arquitectura y método**, accesible también desde
la portada y el menú de opciones. Reúne, por este orden:

1. Flujo verificable en seis etapas: origen, planificación, descubrimiento,
   validación, modelo canónico y publicación.
2. Separación de investigación interna, proyección pública y aplicación, junto
   con los tres perfiles programados en GitHub Actions.
3. Fuentes oficiales directas, dominios `site:`, diccionario de términos ES/PT/EN,
   criterios de aceptación/rechazo, **registro de consultas ejecutadas** con CSV,
   URLs intentadas y rendimiento por fuente, a partir de
   `data/public/research_transparency.json`.
4. Auditoría de cobertura y tareas abiertas, accesible bajo un desplegable técnico.

La portada se reserva para las seis áreas de inteligencia y sus métricas de
exploración. Los mensajes de objetivos incumplidos no aparecen como banners
del producto ni sustituyen el contenido de análisis.

## Garantías v4.4
- Evidence Contract: los hechos externos requieren evidencia pública actual; la documentación/regla Westcon vigente puede acreditar únicamente hechos propios de Westcon sobre portfolio, capacidades y servicios; el histórico permanece como memoria de investigación.
- Knowledge Guard: Tendencias, Arquitecturas y capacidades no relacionales de fabricantes no pueden desaparecer silenciosamente.
- Preservation Gate: entidades, valores poblados, soporte público, relaciones y research seeds se comparan semánticamente antes/después de cada build.
- Fuentes simples para el usuario: evidencia pública actual para hechos externos y evidencia Westcon vigente/atómica para hechos propios; documentos históricos, PPT antiguos y linaje nunca acreditan.
- Esquema BI aditivo, columnas vacías ocultas, selector profesional y filtros dinámicos tipados con AND/OR.
- Informes del subconjunto exacto en PDF/imprimible, CSV para Excel y PowerPoint.

- Una relación visible tiene evidencia del elemento concreto; nunca hereda las fuentes de sus vecinos.
- Un HTTP 200 solo significa transporte correcto: el éxito se mide en evidencia aceptada, datos enriquecidos, entidades nuevas y gaps cerrados.
- Escrituras atómicas, lock interproceso, checkpoints, backoff, circuit breaker y watchdog con terminación controlada.
- Rechazo de SSRF, redirecciones a red privada, respuestas sin límite y URLs con credenciales o puertos no web.
- Investigación diaria, profunda semanal y exhaustiva mensual mediante un único workflow endurecido y sin ejecuciones concurrentes.
- La cabecera de las tablas y la columna Entidad permanecen fijas durante el desplazamiento.
- El dataset interno canónico está particionado en shards JSON acotados; `data/current/intelligence.json` es un puntero de compatibilidad y no vuelve a crecer como monolito.
- Los gaps se priorizan P0–P3 por valor de negocio × investigabilidad, con playbook de fuentes por campo y fairness entre secciones.
- `business_weighted_coverage_pct` complementa el número bruto de gaps para medir cobertura útil de inteligencia.


## Qué cambia en v4.4

### Arquitectura de adquisición v8 (noviembre de 2026)

- **Dos niveles para contratación pública:** el mismo organismo se investiga una
  sola vez por atributo corporativo reutilizable; cada anuncio sigue teniendo
  sus propias pruebas y gaps, sin cruzar expedientes.
- **Grafo de evidencia derivada:** clasificaciones funcionales y dominios
  tecnológicos se acreditan sólo cuando una señal exacta y su fuente primaria
  ya están vinculadas al comprador; se registra la regla y el antecedente.
- **Auditoría intacta:** `data/public/debt_overview.json` continúa incluyendo
  todos los campos vacíos, hechos no acreditados y derivaciones pendientes.
  `data/public/evidence_graph_status.json` muestra los resultados de las
  nuevas reglas; ningún hueco se elimina por una mera reinterpretación del KPI.
- **Supervisor reparado:** el crawl y el rebuild tienen deadlines independientes;
  720 s para reconstruir los 135 MB canónicos, frente al límite anterior de
  240 s que mataba el Daily incluso después de encontrar evidencias.


> **Versionado:** v4.4.0 identifica la aplicación/motor de descubrimiento. El `VERSION` canónico del dataset permanece en 4.3.0 hasta una migración explícita del esquema de datos; así los workflows pueden validar el snapshot publicado antes de investigar.

La investigación ya no depende únicamente de URLs conocidas, rutas convencionales, sitemaps y Wikidata. Los `query_hints` calculados por el planner se ejecutan mediante una capa de **descubrimiento web** que busca URLs candidatas y las entrega al mismo pipeline conservador de validación. El buscador no es evidencia.

### Investigación observable y fuentes de doble extremo (noviembre de 2026)

- Los resultados del buscador deben identificar al sujeto investigado en título, descripción o dominio inequívocamente propio; un enlace genérico de navegación o un resultado sobre otro tema no consume presupuesto de rastreo. La clave de caché de descubrimiento incluye la revisión de esta regla.
- En relaciones fabricante–mayorista o fabricante–integrador, las afirmaciones pendientes también generan búsquedas de contraparte en el directorio oficial del fabricante cuando su dominio se identifica con seguridad. Una consulta orienta la investigación, **no acredita una relación**.
- `data/current/research_ledger.json` registra, a partir de las próximas ejecuciones, consultas realmente utilizadas y rendimiento de fuentes por área, antes del truncado de las últimas filas diagnósticas.
- `data/public/research_transparency.json` publica un resumen acotado y fiel a la última ejecución: entidades planificadas/procesadas, búsquedas, dominios, páginas pertinentes, ejemplos de consultas, agenda P0/P1 y radar documental de tendencias. Si procede de un ciclo anterior al nuevo registro, lo indica explícitamente.
- El área **Arquitectura y método** incluye estrategia de búsqueda, agenda de contrastación descargable, radar documental y diagnóstico de incidencias del motor. Ninguna vista interpreta el número de fuentes como cuota de mercado, madurez tecnológica o probabilidad comercial.

### Campañas de investigación con memoria (salto estructural)

- `engine/research/campaign.py` transforma el ciclo en una **campaña de cobertura acumulativa**: reserva un 30 % de sus plazas para las entidades de mayor prioridad, mantiene la cuota de investigación financiera de fabricantes y dedica el resto a primeras visitas o a entidades menos recientemente visitadas. La selección parte de un conjunto candidato más amplio que el presupuesto del ciclo. Además, intercala ambas vías **desde el primer trabajo** y rota también el orden de los críticos: aunque el supervisor se detenga antes del final de la lista, las primeras visitas no quedan perpetuamente detrás de cientos de prioridades repetidas.
- `ResearchState.entities` conserva por separado las visitas efectivamente iniciadas, aunque una búsqueda no haya producido evidencia o no haya alcanzado una familia de fuentes. Ese historial **no altera** la verdad de los datos ni los estados de acreditación y permanece acotado.
- Entre fuentes de la misma prioridad editorial, el motor emplea rendimiento histórico suavizado por dominio (pertinencia y evidencias aceptadas) para decidir qué URLs probar antes. Las pistas históricas y los catálogos oficiales conservan su precedencia, y ningún dominio se declara fiable por haber respondido HTTP 200.
- El informe público añade el número real de entidades candidatas, seleccionadas y visitadas por primera vez, así como intentos, páginas pertinentes y evidencias por dominio. La pestaña **Rendimiento de fuentes** distingue expresamente planificación, ejecución y acreditación, y avisa cuando el registro corresponde a un ciclo anterior.

### Objetivo máximo 10 % y salud de buscadores

- `engine/research/coverage_slo.py` publica una **doble meta auditable**: máximo del 10 % de campos vacíos y, simultáneamente, no más de diez tareas abiertas por cada cien campos declarados. La segunda magnitud es intensidad de deuda y puede superar el 100 % si varios huecos de evidencia afectan al mismo campo. Muestra por separado los campos y tareas que faltan para llegar al umbral. Un campo con valor puede seguir sin fuente acreditada; el backlog completo de verificaciones y derivaciones permanece intacto y visible.
- `engine/research/provider_health.py` aprende de fallos de transporte, búsquedas repetidamente vacías y rendimiento de candidatos por índice. Tras tres fallos consecutivos de un buscador, lo pone temporalmente en pausa y deja al motor probar el otro proveedor, reutilizando únicamente candidatos ya almacenados y nuevamente sometidos a sus controles de seguridad. Ocho respuestas sin resultados también activan una pausa corta. El orden de los buscadores se adapta con una media suavizada sin suprimir ningún proveedor configurado. El estado persiste entre campañas y se presenta en **Campañas y fuentes** junto con los intentos realmente evitados.
- El objetivo interno de cobertura continúa en la telemetría y el backlog para el trabajo operativo. No se presenta como un aviso de incumplimiento en la portada ni en los paneles de fuentes, y no reduce, descarta ni reclasifica los huecos pendientes.

### Transparencia verificable: fuentes, términos y resultados

- **Fuentes y criterios** revela los dominios exactos por ruta, filtros `site:`, motivos y enlaces oficiales directos configurados para cada entidad; muestra ejemplos de consultas por hueco, distinguiendo claramente las planificadas de las ejecutadas.
- **Consultas ejecutadas** ofrece el registro público acotado de búsquedas efectivamente lanzadas, con entidad, campo, texto exacto, proveedores, dominios hallados, desenlace y exportación CSV. Un ciclo anterior que no guardó consultas se identifica sin reconstruir un historial ficticio.
- Los primeros ocho huecos de consulta se reparten entre búsqueda del valor exacto, dominios específicos, contexto y búsqueda general. Así las fuentes primarias no quedan excluidas por variantes repetidas de la misma afirmación. Se incorporan fuentes públicas ES/PT de contratación (BOE, Diário da República, dados.gov.pt) y registros financieros (CNMV, CMVM).
- Las rutas oficiales de socios de **Kudelski Security, SITS, Econocom Spain y EET Portugal** se registran explícitamente como pistas documentales. Su contenido debe descargarse, asociarse al valor concreto y superar los controles de evidencia antes de cambiar un estado de verificación.
- El cupo de tareas de una campaña corta mantiene la reserva de facturación de fabricantes sin monopolizarla y distribuye capacidad restante entre secciones, también después de agotar sus cuotas iniciales.
- Si el servicio TED no puede resolverse o falla el control de URL pública, la fuente se marca como degradada y el motor continúa con otras fuentes, sin relajar las defensas contra direcciones privadas.

La interfaz sitúa como producto principal las seis dimensiones del observatorio: **Fabricantes, Mayoristas, Integradores, Clientes, Tendencias y Arquitecturas**. El área **Arquitectura y método** documenta por separado cómo se obtienen y validan los datos.

Prueba read-only del descubrimiento:

```powershell
python -m scripts.discovery_probe "NTT DATA" --family partners
python -m scripts.discovery_probe "SASE" --family analyst --query "\"SASE\" Iberia market 2026"
```

## Validación local

```powershell
pip install -r requirements.txt
python -m unittest discover -s tests -p "test_*.py" -v
python scripts/validate_workflows.py
python -m scripts.legacy_validate_bridge_hf11
python scripts/security_audit.py
node --check assets/app/intelligence.js
node tests/ui_smoke.js
node tests/filter_builder_v410.js
python scripts/audit_release_v410.py
```

## Research manual

```powershell
python scripts/research_supervisor.py --profile daily --max-runtime 720 --fallback-runtime 0
python scripts/research_supervisor.py --profile deep --max-runtime 1800 --fallback-runtime 240
python scripts/research_supervisor.py --profile exhaustive --max-runtime 3300 --fallback-runtime 300
```

Los workflows solo publican un snapshot que haya superado todas las puertas de calidad. Una fuente caída queda aislada y la investigación continúa con su siguiente ruta.

Consulta [Arquitectura](docs/ARCHITECTURE.md), [Operación](docs/OPERATIONS.md), [Release v4.2](docs/RELEASE_V4_2.md) e [Instalación v4.2](docs/INSTALL_V420.md).


### v4.2.1 — oportunidad pública contextual

La prioridad de clientes públicos ya no depende solo del tipo de campo. El motor incorpora contexto observable del expediente (importe, estado, hito temporal, necesidad, tecnología y actores identificados), enruta esos huecos a contratación pública y mantiene separados expedientes distintos de un mismo organismo mediante `entity_id`. No se reserva una cuota artificial de P0/P1.

La documentación Westcon histórica sigue siendo únicamente memoria de investigación; la acreditación de hechos externos exige fuente pública actual.
## Evidencia Westcon vigente (v4.2.2)

La acreditación distingue tres clases: (1) fuentes públicas actuales para hechos externos; (2) documentación/reglas Westcon **vigentes y atómicas** para hechos que Westcon conoce de primera mano sobre su propio portfolio, capacidades y servicios; y (3) histórico/PPT antiguos como pistas `RESEARCH_SEED` no acreditativas. La presentación corporativa FY2027 suministrada al proyecto documenta el portfolio de España. Para Portugal se aplica la regla operativa vigente aportada al proyecto: **mismo portfolio de España + Check Point**.

La copia visual de la [presentación corporativa en la app Presentaciones](https://ivanderodrigo.github.io/presentaciones/) permite abrir directamente las diapositivas FY2027 para hechos propios de Westcon (portfolio/dominio y capacidades cuya etiqueta se haya contrastado literalmente en la página, con identidad de página y revisión de GitHub). Si la página no menciona una capacidad, **no se atribuye a esa diapositiva un enlace probatorio**, aunque la etiqueta figure en el inventario pendiente de corroboración específica. Es una **fuente corporativa de primera parte aportada al proyecto**, no una confirmación pública independiente de market share, relaciones de terceros, despliegues en clientes o prestaciones ajenas. Las páginas 45 y 47, retiradas de la biblioteca pública, no reciben enlaces fabricados; tampoco se acreditan con ellas Juniper ni Ruckus como portfolio vigente.

La UI presenta cada etiqueta multi-valor como una unidad separada y pulsable para evitar solapes de valor, confianza, estado e icono de trazabilidad.


## v4.3.0 — Research ROI & Controlled Growth
La investigación prioriza rendimiento por intento y limita el crecimiento estructurado por perfil para evitar que nuevas entidades generen más deuda de la que la plataforma puede resolver.
