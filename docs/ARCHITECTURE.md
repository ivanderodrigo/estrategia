# Arquitectura v4.1

## Contrato de diseño

La aplicación muestra una sola interfaz y oculta toda la complejidad operativa. El modelo interno separa hechos, señales e interpretaciones; ninguna señal débil se convierte automáticamente en relación comercial.

```mermaid
flowchart TD
    S["Fuentes públicas"] --> R["Research seguro"]
    R --> E["Evidencia candidata"]
    E --> V["Validación y source binding"]
    V --> G["Grafo canónico"]
    G --> D["Datos internos"]
    D --> Q["Quality + preservation gate"]
    Q --> P["Proyección pública"]
    P --> U["Interfaz ejecutiva"]
```

## Capas

| Capa | Responsabilidad | Invariante |
|---|---|---|
| Dominio | normalización, aliases, campos y confianza | una entidad canónica por sección |
| Procedencia | limitar evidencia al dato que prueba | ninguna fuente vecina en un popup |
| Grafo | relaciones distribuye/integra/señal | una arista por par y tipo |
| Gaps | inventario estricto de deuda | una búsqueda vacía no cierra nada |
| Research | planificar, descubrir, extraer y aprender | HTTP 200 no es éxito de negocio |
| Persistencia | estado y publicación | escritura completa o rollback |
| Publicación | fragmentos aptos para navegador | `data/current` nunca llega a Pages |
| Esquema BI | dimensiones tipadas y orden de comparación | aditivo; una columna vacía no fabrica datos |
| Confianza | fuerza, primariedad, actualidad y contradicción | contar URLs nunca basta |
| Análisis local | filtros, estado de URL e informes | el informe usa exactamente las filas filtradas |

## Frontera de acreditación

`data/current` conserva evidencia, linaje y arqueología completos. `engine.publication` proyecta únicamente `WESTCON_DOCUMENT`, `PUBLIC_PRIMARY` y `PUBLIC_SECONDARY` que hayan superado suficiencia tipada y no tengan binding de descubrimiento. El navegador no decide qué fuente es válida: recibe ya una proyección acreditativa.

Discovery sirve para encontrar una fuente mejor. No puede cerrar un gap, incrementar soporte o entrar en el catálogo visible. Las derivaciones internas (`westcon_fit`, clasificaciones y sinergias) usan inputs sustentados y una regla reproducible; nunca se envían como consulta literal al research web.

## Ciclo de aprendizaje

Cada gap conserva intentos, evidencias aceptadas, fallos consecutivos y próxima fecha. El plan pondera sección, campo, criticidad, rendimiento observado y saturación. Los dominios conservan salud y abren circuito después de fallos repetidos; los éxitos relevantes aumentan su prioridad futura.

## v8 — grafo de evidencia y jerarquía comprador–expediente

La unidad que se investiga ya no es siempre una fila de la tabla. Un comprador
puede haber publicado muchos anuncios TED; su tamaño, empleo, socios tecnológicos
y programas estratégicos pertenecen al **organismo**. En cambio el CPV, el
presupuesto, la adjudicación, el objeto y los fabricantes mencionados pertenecen
al **expediente**. El planificador agrupa las investigaciones de los primeros
campos por `buyer:<país>:<nombre_canónico>` y conserva los demás por `notice_id`.
No se deduplican ni eliminan los huecos originales de la auditoría.

La proyección `buyer_master` sólo traslada un dato a otros expedientes del mismo
organismo y país si cuenta con evidencia específica acreditativa **del organismo**;
excluye TED, documentos asociados a otros compradores y campos contradictorios.
El dato se muestra como atributo de la organización, sin simular una prueba de
que pertenezca a todos sus contratos.

El `evidence_graph` usa evidencia ya acreditada para derivar dominios y áreas
tecnológicas con una taxonomía exacta: en cada arista conserva `derived_from_field`,
`derived_from_value`, `derived_from_url`, `matched_terms` y `derivation_rule`.
Rechaza pistas históricas, enlaces genéricos y otras entidades; no inventa encajes
fabricante-cliente, ni transforma clasificación en compra. Las afirmaciones sin
prueba permanecen abiertas. El informe público
`data/public/evidence_graph_status.json` expone conteos reales de derivaciones,
además del backlog completo. Los cierres netos se miden regenerando el mismo
inventario de gaps antes/después, nunca restando ejecuciones o URLs visitadas.

### Supervisor con doble presupuesto

La publicación programada tiene dos límites independientes: investigación web
acotada por perfil y reconstrucción canónica (`--build-runtime`, 720 s por defecto
en Actions). El Daily anterior agotaba 240 s en `engine.pipeline`, aunque una
reconstrucción completa del dataset tardó ~345 s el 30-11-2026; una descarga
exitosa acababa así en fallo artificial de publicación. El job Daily dispone
ahora de 50 minutos para el rastreo, dos rebuilds, auditorías y publicación,
mientras el watchdog conserva checkpoints y detección explícita de fallos.

La cola de descubrimiento no promociona por sí sola un candidato externo. Una señal necesita evidencia suficiente y, cuando corresponde, corroboración independiente antes de incorporarse como hecho.

## Seguridad

- URLs absolutas HTTP(S), sin credenciales y solo puertos 80/443.
- Rechazo de localhost, IP privada, link-local, reservada, multicast y destinos DNS mixtos.
- Revalidación de la URL final tras redirecciones.
- Descarga en streaming con límite de bytes, timeout y reintentos acotados.
- El dataset público es una proyección, no una copia de la inteligencia interna.

## Consistencia

`atomic_write_many` prepara todos los ficheros antes de sustituirlos y restaura los anteriores si una publicación falla. `ProcessLock` impide ciclos locales simultáneos y GitHub Actions añade un mutex global. El publisher aborta si `main` ha avanzado desde el checkout, evitando sobrescribir investigación más reciente.

Antes de publicar, `engine.preservation` compara snapshots de entrada y salida. Cualquier pérdida no exceptuada de entidad, valor, evidencia, relación o capacidad Westcon documentada convierte el build en inválido.
# Regla de publicación de evidencia (30-11-2026)

La aplicación pública es una **proyección de lectura acreditada**, no un
volcado del corpus de investigación. `engine/public_visibility.py` transforma
una copia de los registros canónicos al publicar:

- Sólo salen valores escalares y elementos de lista con prueba actual y
  vinculada exactamente a entidad, campo y valor (o campos directos extraídos
  de un anuncio oficial TED identificado por expediente).
- Un fabricante en una capa arquitectónica exige, además, correspondencia
  explícita con la arquitectura y la capa. Las capacidades SASE revisadas se
  unen antes del filtro; un artículo general sobre SASE nunca las acredita.
- Se omiten los registros sin ningún dato probado, los valores pendientes,
  las métricas de madurez/momentum no acreditadas y las descripciones libres
  sin soporte. La interfaz y las exportaciones utilizan esta misma proyección.
- `data/current` y sus pistas históricas preservan íntegramente los candidatos
  descartados de la vista. No se destruye conocimiento de investigación.

El manifiesto publica `meta.verified_only_publication.by_section` con
contadores de valores visibles, valores ocultos y fichas ocultas. La regla es
**fail-closed**: no tener prueba significa no aparecer, no sólo verse en rojo.
Esta separación es de *visualización*, no un control de confidencialidad del
repositorio GitHub público.

## Frontera física del despliegue Pages (01-12-2026)

Además del filtro por afirmación, `scripts/build_pages_artifact.py` construye
el sitio desde una **lista positiva de archivos**, no copiando todo
`data/public`. La aplicación recibe las siete proyecciones verificadas, los
informes públicos y sólo dos agregados históricos (`summary.json` y
`verification_status.json`). Los JSON/CSV de candidatos, colas, enlaces
históricos, comprobaciones individuales, ejemplos descartados y resultados de
contraste permanecen disponibles para los workflows, pero **no se empaquetan
en el sitio web**. El informe de revisión de fuentes se publica sin
`live_claim_review.review_examples`; sus contadores por área se conservan.

La validación de Pages comprueba esta frontera en cada despliegue. Ningún
resultado sin prueba se hace visible por el mero hecho de conocer su URL
histórica o de haber recibido HTTP 200. Al ser público el repositorio, esta
frontera impide exposición desde GitHub Pages; no convierte el repositorio en
un almacén privado ni debe utilizarse para guardar información confidencial.
