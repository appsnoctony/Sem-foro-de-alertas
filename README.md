# Semáforo Técnico CAP / CPP

Aplicación web progresiva (PWA) de consulta rápida para el personal de guardia. Incluye los **150 criterios** del documento de semáforo técnico del 22/12/2026, reescritos con lenguaje sencillo y acciones concretas, con número de pregunta, centro de datos, equipo, página de la guía original y clasificación verde / amarillo / rojo.

## Importante: uso interno

Los criterios incluyen información operativa de infraestructura crítica. **No publicar en un repositorio ni un sitio accesible públicamente sin autorización de la organización responsable.** GitHub Pages puede ser público incluso si el repositorio es privado. Esta app estática no incorpora autenticación ni control de acceso; para el uso real, el alojamiento debe restringir el acceso de acuerdo con las políticas de la organización. El modo offline almacena los criterios en el dispositivo: usar únicamente equipos autorizados.

Es una herramienta de consulta de un borrador pendiente de validación técnica. No reemplaza los procedimientos operativos, de seguridad ni los reportes obligatorios del sitio. No contiene credenciales, contactos personales ni enlaces a sistemas internos.

## Contenido del ZIP

- `index.html`: interfaz
- `styles.css`: estilos adaptados a teléfono y escritorio
- `data.js`: criterios técnicos; única fuente de datos de la aplicación
- `search.js`: motor de búsqueda y filtros
- `app.js`: navegación, panel de detalle, ayuda y registro de PWA
- `manifest.webmanifest`: configuración instalable
- `sw.js`: almacenamiento local de archivos para consulta offline
- `icon-192.png`, `icon-512.png`, `maskable-512.png`: iconos de instalación (en la raíz; no crear una carpeta de iconos)
- `.nojekyll`: evita que GitHub Pages procese el sitio con Jekyll
- `tests/`: pruebas de búsqueda y de la lógica del caché (opcionales; no es necesario subir a producción)

## Probar antes de publicar

1. Descomprimir el ZIP en una carpeta.
2. Abrir `index.html` en Chrome o Edge para consultar localmente. El botón Instalar y el modo offline de la PWA requieren un contexto seguro (HTTPS o localhost).
3. Para probar todas las funciones localmente, si tienes Python instalado, abre una terminal en la carpeta y ejecuta:

   ```sh
   python -m http.server 8080
   ```

   Abre `http://localhost:8080/`. Carga una vez con conexión, espera el indicador "Lista sin conexión" y prueba una nueva consulta sin red.

## Subir a GitHub

**Antes de habilitar Pages, confirmar que el alojamiento es privado/restringido y autorizado para datos internos.** Si no se puede garantizar acceso restringido a la audiencia autorizada, alojar los archivos en el servidor interno aprobado en lugar de publicar Pages.

### Cuando el entorno de publicación esté autorizado

1. Crear o elegir un repositorio de GitHub con acceso apropiado.
2. Descomprimir el ZIP.
3. Subir los archivos **contenidos en la carpeta**, incluyendo los tres PNG, directamente en la raíz del repositorio (`/`), junto con `index.html`. Si estás actualizando una versión anterior, reemplaza los archivos existentes. Tras la publicación, abre el sitio y recárgalo con Ctrl + F5.
4. En el repositorio, ir a **Settings → Pages**.
5. En **Build and deployment**, elegir **Deploy from a branch**.
6. Seleccionar la rama `main` (o la rama de publicación que corresponda), carpeta `/(root)`, y guardar.
7. GitHub mostrará el enlace del sitio al terminar la publicación. Si es un entorno autorizado y HTTPS está disponible, abrirlo desde el navegador de los técnicos.

Documentación oficial: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

### Instalar en el celular

- Android / Chrome: abrir el enlace autorizado, pulsar **Instalar** en la aplicación o ir al menú del navegador → Instalar aplicación / Agregar a pantalla de inicio.
- iPhone / Safari: abrir el enlace, Compartir → Añadir a pantalla de inicio.
- Una vez cargada inicialmente y cuando el estado de la aplicación indique "Lista sin conexión", podrá usarse offline mientras el navegador conserve los datos y el dispositivo cumpla las políticas aplicables.

## Consultas

- Por número: `4.10`, `10`, `4.65.2` o `65.2`.
- Por ubicación: elegir CAP o CPP, o escribir el nombre junto a la consulta.
- Por equipo: `generador`, `batería`, `UPS A`, `CAT 1`, `chiller 2`, `incendio`.
- Combinar filtros: `CPP 4.66`, por ejemplo.
- Seleccionar el resultado correspondiente para ver los tres colores; se puede copiar el criterio o un enlace directo a la pregunta desde el sitio publicado.

Las búsquedas y el filtrado se realizan exclusivamente en el navegador. No hay backend, analítica ni servicios externos.

## Actualizar los datos

Editar `data.js`, manteniendo su estructura y los identificadores únicos. Cada registro tiene `id`, `site`, `number`, `title`, `page`, `category`, `green`, `yellow` y `red`. Editar también la fecha y revisión visibles si corresponde. Si se actualiza cualquier archivo del sitio, incrementar `VERSION` en `sw.js` para que la PWA descargue el nuevo conjunto de archivos. Es necesario conectarse para recibir la versión y recargar después de que se active. Si una instalación anterior conserva un nombre o aspecto anterior, cierra la app, actualiza el sitio y reinstala si es necesario.

Pruebas (requieren Node.js): `node tests/search.test.cjs` y `node tests/sw.test.cjs`. El test de caché usa una simulación; no reemplaza la validación de instalación y funcionamiento offline en el navegador de destino.

Fuente: Guía semáforo de criterio técnico (CAP y CPP), revisión 22/12/2026; criterios procedentes de las guías de recorrido CAP y CPP.
