# Westcon Iberia · Digital Hub

Portal premium que reúne las aplicaciones desarrolladas para Westcon Iberia.

**Página:** https://ivanderodrigo.github.io/estrategia/hub/

## Aplicaciones iniciales
- Observatorio tecnológico: https://ivanderodrigo.github.io/estrategia/
- Solution Lab: https://ivanderodrigo.github.io/estrategia/assets/app/simulador/
- Presentation Studio: https://ivanderodrigo.github.io/presentaciones/

## Añadir una nueva aplicación (sin tocar el diseño)

1. Abrir [apps.json](https://github.com/ivanderodrigo/estrategia/edit/main/hub/apps.json) en GitHub.
2. Agregar un objeto dentro de `apps`, separado del anterior por coma.
3. Guardar con **Commit changes** en `main`. GitHub Pages actualizará el catálogo en el siguiente despliegue.

Ejemplo:

```json
{
  "id": "nueva-app",
  "title": "Nombre de la aplicación",
  "eyebrow": "CATEGORÍA · ES / PT",
  "description": "Qué hace esta aplicación y para quién está pensada.",
  "category": "Productividad",
  "url": "https://ejemplo.com/",
  "accent": "violet",
  "featured": false,
  "tags": ["Automatización", "Ventas"],
  "status": "Disponible"
}
```

**Acentos visuales admitidos:** `violet`, `cyan`, `orange`. Los demás usan violeta automáticamente.

**Funcionamiento:** búsqueda, categorías y favoritos guardados localmente en el navegador; catálogo dinámico servido desde un único fichero JSON; diseño responsive, sin framework ni compilación.

**Seguridad/alcance:** portal público y enlaces externos; no utiliza credenciales ni recoge datos personales. Los favoritos solo viven en el navegador. No añadir enlaces privados o contenido confidencial. El botón «Añadir una aplicación» lleva al editor autenticado de GitHub, no permite editar el repositorio a visitantes anónimos.

**Despliegue:** se entrega como directorio independiente `hub/` del repositorio `estrategia`, sin tocar las aplicaciones ni el motor de investigación existentes. Depende de que GitHub Pages publique archivos de la rama correspondiente.
