# Contratos de integración — bloody-manual

Contrato entre el backend Blood (`app/`), el frontend estático (`web/`), el motor del
playground (`engine/`) y el contenido (`content/`). Cualquier cambio de contrato debe pedirse al
orquestador; los agentes no editan archivos de otro workstream.

> **Nota de supersesión v2.0.0**: el contrato de experiencia v2 (landing, ruta, lecciones por
> pasos `##`, directivas `video`/`still`, laboratorio dedicado, topbar sin sidebar/TOC y
> medios Bloodshot) vive en `docs/REDESIGN.md`. Este documento mantiene la fuente de verdad de
> CLI, rutas HTTP, cabeceras, assets, worker y motor; donde §4 describa el HTML v1
> (sidebar/TOC/playground inline), prevalece `docs/REDESIGN.md` §2–§6.
>
> **Extensión v2.1.0 (GO-COMPARE)**: `docs/GO-COMPARE.md` extiende este contrato y
> `docs/REDESIGN.md` con la ruta estática `/{lang}/go` (`data-page="go"`), el enlace `Go` en
> topbar (Ruta/Go/Laboratorio con `aria-current="page"` en la sección activa), el selector de
> idioma que conserva `/go`, el banner `.go-banner` en `/{lang}/ruta` y el CTA de landing hacia
> `/{lang}/go`.

## 1. Estructura y propiedad de archivos

| Ruta | Responsable | Contenido |
|------|-------------|-----------|
| `workspace.blood`, `scripts/build.sh`, `scripts/run.sh`, `scripts/test.sh`, `odd.config.json`, `docs/CONTRACTS.md`, `docs/CONTENT.md` | orquestador | configuración y contratos |
| `engine/**` | mb-1 (engine) | intérprete Blood → WebAssembly |
| `app/**` | mb-2 (backend) | servidor HTTP Blood, parser de lecciones, plantillas, i18n, tests |
| `web/**`, `docs/DESIGN.md` | mb-3 (frontend) | CSS, JS, worker, logos, tokens, interacción |
| `content/es/**` | mb-4 (content-es) | 16 lecciones en español |
| `content/en/**` | mb-5 (content-en) | 16 lecciones en inglés |

El backend **no** edita `web/**`; solo sirve archivos y referencia rutas `/assets/...`. El
frontend **no** edita `app/**`; solo consume el HTML/atributos del contrato. El motor no edita
`web/**` (salvo que el contrato lo pida); su wasm se genera con `scripts/build.sh`.

## 2. Arranque y CLI del servidor

- Binario: `target/bloody-manual` (generado por `./scripts/build.sh`).
- Uso: `target/bloody-manual [--port N] [--host HOST] [--help] [--version]`.
  - `--port N` (o `PORT` en entorno; por defecto `8080`). N entero `1..65535`; si es inválido,
    mensaje en stderr y salida `1`.
  - `--host HOST` (o `HOST` en entorno; por defecto `127.0.0.1`). Valores válidos: `127.0.0.1`
    (loopback) o `0.0.0.0` (todas las interfaces, p.ej. contenedores); si es inválido, mensaje en
    stderr y salida `1`.
  - `--help`: ayuda breve y salida `0`; `--version`: `bloody-manual 2.1.0` y salida `0`.
- Escucha en `127.0.0.1` por defecto (`http.serve(port)`) o en `0.0.0.0` con
  `--host 0.0.0.0`/`HOST=0.0.0.0` (`http.serve_with(port, ServeOptions { addr: http.ANY_ADDR }, ...)`).
- Directorio de trabajo: raíz del repo (o donde estén `content/` y `web/`). Overrides por
  entorno opcionales: `BLOODY_MANUAL_CONTENT_DIR` (por defecto `content`) y
  `BLOODY_MANUAL_WEB_DIR` (por defecto `web`).
- `main` devuelve `0` si el servidor termina limpiamente; errores de arranque a stderr y `1`.

## 3. Rutas HTTP

| Método | Ruta | Respuesta |
|--------|------|-----------|
| GET/HEAD | `/` | `302` `Location: /es/` |
| GET/HEAD | `/es` o `/en` | `302` `Location: /<lang>/` |
| GET/HEAD | `/es/` o `/en/` | `200` HTML landing v2 (`data-page="home"`), sin Markdown de `overview` |
| GET/HEAD | `/{lang}/ruta` | `200` HTML mapa del curso (`data-page="map"`, 4 niveles y 16 lecciones) |
| GET/HEAD | `/{lang}/lab` | `200` HTML laboratorio dedicado (`data-page="lab"`) |
| GET/HEAD | `/{lang}/go` | `200` HTML comparador Go ↔ Blood (`data-page="go"`, 14 casos, ruta estática con precedencia sobre `/{lang}/{slug}`; `go` no es slug del catálogo) |
| GET/HEAD | `/es/<slug>` o `/en/<slug>` | `200` HTML lección por pasos (`data-page="lesson"`), o `404` HTML localizada si el slug no existe (salvo rutas estáticas como `/go`) |
| GET/HEAD | `/assets/<path...>` | `200` estático desde `<web_dir>/assets/<path...>`, incluidos subdirectorios `fonts/` y `media/` (Content-Type correcto; `text/css`, `text/javascript`, `image/svg+xml`, `application/wasm`, `application/json` para `lab-presets.json`, `font/woff2`, `video/mp4`, `image/jpeg`). Solo GET/HEAD; otros métodos `405`. Nada de path traversal |
| GET/HEAD | `/favicon.ico` | opcional: `302` a `/assets/favicon.svg` o `204`; no requerido |
| GET/HEAD | `/healthz` | `200` `text/plain; charset=utf-8`, cuerpo `ok\n` |
| Otro método en rutas HTML | cualquiera | `405` (lo gestiona el router) o `404` controlado |
| GET/HEAD | ruta desconocida | `404` HTML localizada (`data-page="notfound"`) |

- Idioma `es` por defecto para rutas desconocidas/404.
- No hay API de ejecución en el servidor: el playground corre en el navegador (Web Worker +
  wasm). No se aceptan POST con código.
- Cabeceras de seguridad en **todas** las respuestas (HTML, estáticos, healthz, errores):
  - `Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: no-referrer`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - HTML: `Cache-Control: no-store`; estáticos: `Cache-Control: no-cache` (o `public, max-age=60`).
- No usar `style="..."` inline en HTML (CSP `style-src 'self'`). Tampoco scripts inline ni
  `onclick=`. Las imágenes/iconos salen de `/assets/`.

## 4. HTML esperado (backend → frontend)

> **Superseded en v2.0.0 por `docs/REDESIGN.md` §2–§6**: el backend v2 emite topbar/footer
> (con versión visible), landing `data-page="home"`, mapa `data-page="map"`, laboratorio
> `data-page="lab"`, comparador `data-page="go"` (extensión v2.1 `docs/GO-COMPARE.md`) y
> lección por pasos `data-page="lesson"`, sin sidebar ni TOC; el ejemplo siguiente se conserva
> como referencia histórica del contrato v1 y no describe el DOM v2.
>
> Topbar v2/v2.1: enlaces `Ruta` (`/{lang}/ruta`), `Go` (`/{lang}/go`) y `Laboratorio`
> (`/{lang}/lab`), con `aria-current="page"` solo en la página activa; el selector de idioma
> conserva la ruta (`/es/go` ↔ `/en/go`); `/{lang}/ruta` muestra `.go-banner` hacia `/{lang}/go`
> y la landing incluye CTA `.btn.btn--ghost` a `/{lang}/go`.

El backend genera HTML5 completo, en UTF-8, con `<html lang="es|en" data-lang="..." data-page="home|map|go|lab|lesson|notfound" data-slug="<slug>">` y `<body data-labels...>` con las etiquetas
para JS. El frontend asume estos ganchos (clases y atributos):

```html
<!doctype html>
<html lang="es" data-lang="es" data-page="lesson" data-slug="syntax">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>… · Bloody Manual</title>
  <meta name="description" content="…">
  <meta name="color-scheme" content="dark">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="stylesheet" href="/assets/styles.css">
  <script src="/assets/app.js" defer></script>
</head>
<body
  data-lang="es"
  data-label-run="Ejecutar"
  data-label-running="Ejecutando…"
  data-label-reset="Restablecer"
  data-label-copy="Copiar"
  data-label-copied="Copiado"
  data-label-complete="Marcar como completada"
  data-label-completed="Completada"
  data-label-progress="Progreso"
  data-label-timeout="Tiempo de ejecución agotado"
  data-label-loading="Cargando playground…"
  data-label-error="No se pudo cargar el playground"
  data-label-placeholder="Pulsa «Ejecutar» para lanzar el código en el sandbox WebAssembly."
  data-label-menu="Menú"
  data-label-close="Cerrar">
  <a class="skip-link" href="#main">Saltar al contenido</a>
  <header class="site-header">
    <div class="site-header__inner">
      <a class="brand" href="/es/" aria-label="Bloody Manual — inicio">
        <img class="brand__mark" src="/assets/logo.svg" alt="" width="28" height="28">
        <span class="brand__name">Bloody<span class="brand__accent">Manual</span></span>
      </a>
      <nav class="lang-switch" aria-label="Idioma / Language">
        <a class="lang-switch__link" href="/es/syntax" lang="es" aria-current="true">ES</a>
        <a class="lang-switch__link" href="/en/syntax" lang="en">EN</a>
      </nav>
      <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="sidebar">Menú</button>
    </div>
  </header>
  <div class="layout">
    <aside class="sidebar" id="sidebar" aria-label="Navegación del curso">
      <nav class="sidebar__nav">
        <section class="nav-level" data-level="0">
          <h2 class="nav-level__title">Nivel 0 · Fundamentos</h2>
          <ul class="nav-list">
            <li><a class="nav-link" href="/es/overview" data-slug="overview">
              <span class="nav-link__index">00</span>
              <span class="nav-link__title">Descubre Blood</span>
            </a></li>
            <!-- … todas las lecciones, con aria-current="page" en la activa -->
          </ul>
        </section>
        <!-- niveles 1..3 -->
      </nav>
      <div class="progress" data-progress>
        <div class="progress__head"><span>Progreso</span><span data-progress-text>0 / 16</span></div>
        <progress class="progress__bar" data-progress-bar value="0" max="16">0 / 16</progress>
      </div>
    </aside>
    <main class="content" id="main">
      <!-- home: <section class="hero">…</section> + <section class="curriculum">…</section> + <div class="prose home-prose" data-prose>…</div> -->
      <!-- lesson: -->
      <article class="lesson" data-lesson="syntax">
        <header class="lesson__header">
          <p class="lesson__eyebrow">Nivel 1 · Esenciales · 15 min</p>
          <h1 class="lesson__title">Sintaxis esencial</h1>
          <p class="lesson__summary">…</p>
          <div class="lesson__actions">
            <button class="button" type="button" data-complete-toggle aria-pressed="false">Marcar como completada</button>
          </div>
        </header>
        <div class="prose" data-prose>
          <!-- HTML de md.to_html: h1..h6 con id, p, ul, ol, pre>code.language-*, table, blockquote… -->
        </div>
        <nav class="lesson__pager" aria-label="Lecciones">
          <a class="pager pager--prev" href="/es/install"><span class="pager__dir">← Anterior</span><span class="pager__title">Instalación…</span></a>
          <a class="pager pager--next" href="/es/types"><span class="pager__dir">Siguiente →</span><span class="pager__title">Tipos…</span></a>
        </nav>
      </article>
    </main>
    <aside class="toc" aria-label="En esta página">
      <p class="toc__title">En esta página</p>
      <ol class="toc__list" data-toc></ol>
    </aside>
  </div>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <p>Bloody Manual · MIT</p>
      <nav class="site-footer__links" aria-label="Enlaces">
        <a href="https://blood-lang.org/" rel="noopener noreferrer" target="_blank">blood-lang.org</a>
        <a href="https://github.com/anomalyco/blood" rel="noopener noreferrer" target="_blank">Blood</a>
        <a href="https://keiberup.dev/" rel="noopener noreferrer" target="_blank">Keiber Up</a>
        <a href="https://github.com/metalpoch/bloody-manual" rel="noopener noreferrer" target="_blank">Repositorio</a>
      </nav>
    </div>
  </footer>
</body>
</html>
```

Detalles obligatorios del backend:

- **Sidebar**: en todas las páginas, con las 16 lecciones agrupadas por nivel 0..3, ordenadas
  por `order`; enlace activo con `aria-current="page"` en la lección actual (o en `overview` en
  home); índice `00`..`15`.
- **Progreso**: `<progress data-progress-bar max="16" value="0">`; JS lo actualiza con
  `localStorage`. `data-progress-text` muestra `N / 16`.
- **Home** (`/{lang}/`): `.hero` con `p.hero__eyebrow`, `h1.hero__title`, `p.hero__lead`,
  `.hero__actions` con `<a class="button button--primary" href="/{lang}/install">` y
  `<a class="button" href="/{lang}/playground">`; `.curriculum` con un `.level-group` por nivel
  y `ul.lesson-cards > li > a.lesson-card` (hijos `.lesson-card__meta`, `.lesson-card__title`,
  `.lesson-card__summary`, `data-slug`); y `<div class="prose home-prose" data-prose>` con el
  cuerpo Markdown de `overview`.
- **Lección**: `.lesson__eyebrow` con `Nivel N · <nombre nivel> · <minutes> min`;
  `[data-complete-toggle]`; `[data-prose]` con el Markdown renderizado de la lección;
  `.lesson__pager` con anterior/siguiente (ocultar el que no exista o enlazar a home).
- **TOC**: el backend deja el `<aside class="toc">` con `<ol data-toc>` vacío; el frontend lo
  rellena desde `h2[id]`/`h3[id]` dentro de `[data-prose]`. En home/404 puede omitirse el TOC o
  quedar vacío.
- **Código ejecutable**: los bloques ```bloodrun se renderizan con `md.to_html` como
  `<pre><code class="language-bloodrun">…</code></pre>`; el frontend los convierte en editor +
  botón Ejecutar. Los bloques ```blood normales se renderizan como
  `<pre><code class="language-blood">…</code></pre>`. El backend no debe alterar el contenido
  de los bloques.
- **Markdown**: usar `md.to_html_with` con `md.Options.gfm()`, sustituyendo `{{lang}}` por el
  idioma antes de renderizar. No habilitar `unsafe_html`.
- **Labels** (`data-label-*` en `<body>`): traducidos según idioma; los nombres de claves son
  exactamente los del ejemplo (pueden añadirse más, nunca faltar los mostrados).
- **404**: `data-page="notfound"`, `h1`, mensaje, enlace a `/{lang}/`; mismos estilos/nav o
  layout simple con sidebar.
- **Home/lesson/404** deben tener `<main class="content" id="main">`, skip-link, header,
  sidebar, footer y `<title>` + `meta description` únicos y localizados.
- En `<head>` solo `/assets/styles.css` y `/assets/app.js` (defer), favicon, meta. Sin fuentes
  externas, sin scripts inline, sin estilos inline.

## 5. Assets del frontend

Rutas obligatorias producidas por mb-3:

| Archivo | Uso |
|---------|-----|
| `web/assets/styles.css` | todos los estilos v2 + comparador (`compare-*`, `.go-banner`); tokens como CSS custom properties en `:root`; responsive |
| `web/assets/app.js` | mejora progresiva v2 + comparador: topbar/menú, reveals, pasos, copiar, abrir en lab, progreso v2, `initCompareIndex`, editor del laboratorio y worker |
| `web/assets/playground-worker.js` | Web Worker: carga `/assets/playground.wasm`, protocolo de mensajes |
| `web/assets/lab-presets.json` | 7 retos bilingües del laboratorio (MIME `application/json`) |
| `web/assets/fonts/*.woff2` | fuentes locales Anton e IBM Plex Mono + `OFL.txt` |
| `web/assets/media/*` | 13 medios Bloodshot (4 loops mp4 + pósters + 5 stills jpg) |
| `web/assets/logo.svg` | marca Bloody Manual (SVG local, sin fuentes externas) |
| `web/assets/favicon.svg` | favicon SVG |

- `web/assets/playground.wasm` es generado por `./scripts/build.sh` (no se commitea; ignorado
  en `.gitignore`). El worker debe mostrar un error claro si falta o falla la carga.
- Sin dependencias npm, sin CDN, sin fuentes externas, sin recursos remotos.
- `app.js` debe funcionar en todas las páginas v2 (home/map/lab/lesson/notfound) sin errores
  si faltan elementos (sin preset, sin pasos, etc.); en lecciones no crea editor ni worker.
- Protocolo Worker (`playground-worker.js` ↔ `app.js`):
  - `app.js` crea `new Worker('/assets/playground-worker.js')` al pulsar Ejecutar por primera
    vez (o al cargar la página; perezoso recomendado).
  - Mensaje a worker: `{ "id": <number>, "type": "run", "source": "<código>" }`.
  - Respuesta del worker: `{ "id": <number>, "type": "result", "ok": <bool>, "output": "<texto>" }`.
  - Error de carga/instanciación/timeout: `{ "id": ..., "type": "error", "message": "<texto>" }`;
    `app.js` también aplica timeout de 5 s por ejecución y termina/recrea el worker.
  - En el worker: `fetch('/assets/playground.wasm')`, `WebAssembly.instantiate(..., {})` con
    cero imports, llamar `__wasm_call_ctors()` si existe, usar `blood_alloc`/`blood_free` para
    copiar el código fuente (UTF-8) en memoria y reservar `out` (65540 bytes), llamar
    `blood_run(src_ptr, src_len, out_ptr, out_cap)`, releer `memory.buffer`, leer los 4
    primeros bytes de `out` como uint32 little-endian con `DataView` (longitud `N`, acotada a
    `out_cap - 4`), decodificar los `N` bytes siguientes con `TextDecoder`, liberar ambos
    buffers y devolver `{ ok: rc === 0, output }`. No ejecutar código Blood como JS; no usar
    `eval`.

## 6. Motor Blood (`engine/`)

- Paquete: `engine/package.blood` con `name: "bloody_engine"`, `caps: []` y
  `ffi: Ffi { symbols: ["blood_run"] }`.
- Build: `blood build bloody_engine.run --target wasm32-unknown-unknown --emit cdylib -o web/assets/playground.wasm`
  (ya invocado por `scripts/build.sh`).
- Exportación Wasm única (sin estado global mutable):
  - `@export("blood_run") pub fn run(src: [u8], mut out: [u8]) -> i32` — recibe el código
    fuente en `src` y un buffer de salida `out` de 65540 bytes asignado por el host vía
    `blood_alloc`. Compila/ejecuta el subconjunto de `docs/CONTENT.md` §6 y escribe en `out`:
    los 4 primeros bytes como uint32 little-endian con la longitud `N` del texto UTF-8, y a
    continuación los `N` bytes de salida. Si el texto no cabe en `out.len() - 4`, trunca y
    escribe la longitud resultante sin fallar por buffer pequeño. Devuelve `0` (todo ok), `1`
    (error de sintaxis/trap/test fallido) o `2` (límite de pasos).
  - No hay `blood_result_ptr`/`blood_result_len` ni buffers globales; el estado del intérprete
    vive en la llamada a `run`.
- Sin imports de Wasm (ni WASI ni funciones de host). Sin `std.sys.*` en el motor. Sin FFI
  externa aparte de la declaración de exportación.
- La salida y los estados deben cumplir `docs/CONTENT.md` §6.
- Pruebas nativas en `engine/src/*_tests.blood` (`blood test engine`) y comprobación del wasm
  con Node: `WebAssembly.Module.imports` vacío, ejecución de ejemplos, errores y límite de pasos.

## 7. Contenido (`content/`)

Ver `docs/CONTENT.md` (formato, slugs, enlaces, `bloodrun`, validación).

## 8. Definition of Done compartida (implementadores)

- Solo editar archivos de tu alcance; nada de temporales/secretos.
- `./scripts/odd.sh validate all` en verde en tu worktree (o justificar bloqueo).
- Tests significativos para la lógica nueva.
- Commit(s) conventional-commits en español, push de tu rama, PR a `dev` con cuerpo detallado.
- Reporte al orquestador: `hc send t10x "resumen + URL del PR"` (sin reportes intermedios).
