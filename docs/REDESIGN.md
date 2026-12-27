# Rediseño visual y de experiencia v2 — contrato

Objetivo: pasar de una enciclopedia con sidebar/TOC/playground inline a una experiencia
cinematográfica, por etapas y con un laboratorio dedicado, alineada con la identidad de
`blood-lang.org` y `blood-rite.org`: negro casi puro, rojo sangre `#dc1f3a`, tipografía display
condensada gigante (Anton) + mono (IBM Plex Mono), mucho negativo, animación y medios generados
con **Bloodshot** (imágenes y clips cortos).

Reglas de experiencia:

- **Una sola idea visible**: la lección se divide en pasos (`##`); solo se muestra el paso
  activo. Sin sidebar de 16 lecciones ni TOC permanente en la lección.
- **Laboratorio dedicado**: el código solo se edita y ejecuta en `/{lang}/lab`. Las lecciones
  muestran código estático con Copiar y "Abrir en laboratorio" (guarda el snippet en
  `localStorage` y navega al lab). Fuera del lab no hay `<textarea>` ni botón Ejecutar.
- **Progreso**: `localStorage` clave `bloody-manual:progress:v2` con `{ "sections": { "<slug>": true }, "steps": { "<slug>": N } }`; tolerante a JSON inválido/cuota. Además
  `bloody-manual:lab-draft:v2` para el borrador del lab.
- **Movimiento**: revelados suaves, transición de pasos, video ambiente; respetar
  `prefers-reduced-motion` (sin autoplay agresivo, sin animaciones de movimiento).
- **Accesibilidad**: foco visible, contraste AA, navegación por teclado (flechas en pasos,
  Ctrl/Cmd+Enter en lab, Escape cierra menú), `aria-current`, `aria-live` en consola.

> **Extensión v2.1.0 (GO-COMPARE)**: añade la ruta estática `/{lang}/go`, el enlace `Go` en la
> topbar, el banner `.go-banner` en `/{lang}/ruta` y el CTA a `/{lang}/go` en la landing. El
> contrato completo del comparador (14 casos 1 a 1, markup, estilos y pruebas) vive en
> `docs/GO-COMPARE.md`; el resto de este documento no cambia.

## 1. Rutas HTTP (backend `app/`)

| Método | Ruta | Página (`data-page`) | Notas |
|---|---|---|---|
| GET/HEAD | `/` | — | 302 `/es/` |
| GET/HEAD | `/es`, `/en` | — | 302 `/{lang}/` |
| GET/HEAD | `/{lang}/` | `home` | Landing cinematográfica (sin Markdown de `overview`) |
| GET/HEAD | `/{lang}/ruta` | `map` | Mapa del curso por niveles (16 lecciones) |
| GET/HEAD | `/{lang}/lab` | `lab` | Laboratorio/editor dedicado |
| GET/HEAD | `/{lang}/go` | `go` | Comparador Go ↔ Blood (14 casos); ruta estática con precedencia sobre `/{lang}/{slug}` (`docs/GO-COMPARE.md`) |
| GET/HEAD | `/{lang}/{slug}` | `lesson` | Player por pasos; `slug` del catálogo o 404 |
| GET/HEAD | `/assets/{path...}` | — | Estáticos desde `web/assets/<path>` incluyendo subdirectorios (`fonts/`, `media/`); sin traversal; MIME correcto (`woff2`, `mp4`, `jpg`, `wasm`, etc.) |
| GET/HEAD | `/healthz` | — | `200 text/plain`, `ok\n` |
| GET/HEAD | `/favicon.ico` | — | 302 `/assets/favicon.svg` |
| Otros | — | `notfound` | 404 localizada / 405 con cabeceras |

Cabeceras de seguridad en todas las respuestas (actualizar CSP):
`default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`.
Resto: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
`Permissions-Policy: camera=(), microphone=(), geolocation=()`, cache HTML `no-store`,
assets `no-cache`.

## 2. Cabecera/pie comunes

```html
<header class="topbar">
  <a class="brand" href="/{lang}/" aria-label="...">
    <img class="brand__mark" src="/assets/logo.svg" alt="" width="28" height="28">
    <span class="brand__name">Bloody<span class="brand__accent">Manual</span></span>
  </a>
  <nav class="topbar__nav" aria-label="Principal">
    <a class="topbar__link" href="/{lang}/ruta">Ruta</a>
    <a class="topbar__link" href="/{lang}/go">Go</a>
    <a class="topbar__link" href="/{lang}/lab">Laboratorio</a>
    <span class="lang-switch">
      <a class="lang-switch__link" href="..." lang="es" aria-current="true|false">ES</a>
      <span class="lang-switch__sep" aria-hidden="true">/</span>
      <a class="lang-switch__link" href="..." lang="en">EN</a>
    </span>
  </nav>
</header>
<footer class="site-footer"> ... marca + 4 enlaces permitidos (blood-lang.org, Blood, Keiber Up, Repositorio) + versión ... </footer>
```
El selector de idioma conserva ruta: home→`/{other}/`, map→`/{other}/ruta`, go→`/{other}/go`,
lab→`/{other}/lab`, lesson→`/{other}/{slug}`, notfound→`/{other}/`. La topbar marca
`aria-current="page"` en la sección activa (Ruta, Go o Laboratorio; ninguna en home/lección/404)
y `/{lang}/ruta` incluye el banner `.go-banner` hacia `/{lang}/go`; la landing añade CTA a
`/{lang}/go`. Sin sidebar global ni TOC en ninguna página.
El backend añade `data-label-*` en `<body>` (ES/EN): `run`, `running`, `reset`, `copy`, `copied`,
`timeout`, `loading`, `error`, `placeholder`, `menu`, `close`, `prev`, `next`, `finish`,
`step`, `of`, `open_lab`, `copy_code`, `lab_status_ready`, `lab_status_running`,
`lab_status_ok`, `lab_status_error`, `lab_output`, `lab_editor`, `lab_presets`,
`lab_file`, `lab_note`, `notfound_title`, `notfound_text`, `back_home`.

## 3. Landing (`data-page="home"`)

Debe ser corta y visual, no una enciclopedia: hero + 3 bandas + preview de ruta + cierre.

```html
<main class="landing" id="main">
  <section class="hero">
    <div class="hero__copy">
      <p class="hero__eyebrow"><span class="marker">Tutorial interactivo</span> · Blood 0.0.24</p>
      <h1 class="hero__title display" id="hero-title">Texto display gigante<br>con <span class="hero__blood">Blood</span> y <span class="marker">palabras resaltadas</span>.</h1>
      <p class="hero__lead">1–2 frases.</p>
      <div class="hero__actions">
        <a class="btn btn--blood" href="/{lang}/overview">Empezar</a>
        <a class="btn btn--ghost" href="/{lang}/lab">Abrir laboratorio</a>
      </div>
      <p class="hero__note">Blood es pre-alpha · crypto/TLS no auditados</p>
    </div>
    <div class="hero__art" aria-hidden="true">
      <video class="hero__video" autoplay muted loop playsinline preload="metadata"
        poster="/assets/media/hero-poster.jpg">
        <source src="/assets/media/hero-loop.mp4" type="video/mp4">
      </video>
    </div>
  </section>
  <section class="manifesto" data-reveal>
    <p class="kicker">Por qué Blood</p>
    <h2 class="display">...</h2>
    <ul class="manifesto__list">
      <li><span class="manifesto__num">01</span><strong>...</strong><span>...</span></li>
      <!-- 3 items cortos -->
    </ul>
  </section>
  <section class="bands">
    <article class="band" data-reveal>
      <div class="band__copy"><p class="kicker">01 / Etapa</p><h2 class="display">...</h2><p>...</p><a class="btn btn--ghost" href="/{lang}/ruta">...</a></div>
      <figure class="band__media"><img src="/assets/media/level-0.jpg" alt="" loading="lazy"></figure>
    </article>
    <!-- 3 bandas alternas usando level-1..3.jpg o loops -->
  </section>
  <section class="path-preview" data-reveal>
    <p class="kicker">Ruta</p><h2 class="display">Cuatro niveles.</h2>
    <ol class="level-strip">
      <li class="level-card" data-level="0"><a href="/{lang}/ruta#nivel-0">
        <figure><img src="/assets/media/level-0.jpg" alt="" loading="lazy"></figure>
        <span class="level-card__num">01</span><span class="level-card__name">Fundamentos</span>
        <span class="level-card__meta">3 lecciones</span></a></li>
      <!-- niveles 1..3 -->
    </ol>
    <a class="btn btn--ghost" href="/{lang}/ruta">Ver la ruta completa</a>
  </section>
  <section class="closing-band" data-reveal>
    <p class="kicker">Laboratorio</p><h2 class="display">Tu código.<br>Un sandbox.</h2>
    <p>...</p><a class="btn btn--blood" href="/{lang}/lab">Abrir el laboratorio</a>
  </section>
</main>
```
Textos ES/EN en `i18n.blood`; el backend NO renderiza el Markdown de `overview` en la landing.
Las bandas usan medios Bloodshot (`level-0.jpg`..`level-3.jpg`; puede reutilizar loops).

## 4. Mapa del curso (`data-page="map"`)

```html
<main class="map-page" id="main">
  <header class="page-head"><p class="kicker">Ruta</p><h1 class="display">...</h1><p class="page-head__lead">...</p></header>
  <section class="level-block" id="nivel-0" data-level="0">
    <header class="level-block__head">
      <span class="level-block__num display">01</span>
      <div><h2 class="display">Fundamentos</h2><p>...</p></div>
      <figure class="level-block__art"><img src="/assets/media/level-0.jpg" alt="" loading="lazy"></figure>
    </header>
    <ol class="lesson-list">
      <li><a class="lesson-row" href="/{lang}/overview" data-slug="overview">
        <span class="lesson-row__num">00</span>
        <span class="lesson-row__title">Descubre Blood</span>
        <span class="lesson-row__summary">...</span>
        <span class="lesson-row__meta">5 min</span>
        <span class="lesson-row__state" aria-hidden="true"></span>
      </a></li>
      <!-- resto de lecciones del nivel -->
    </ol>
  </section>
  <!-- niveles 1..3 -->
</main>
```
JS marca `.is-done` en `.lesson-row` según progreso.

## 5. Lección por pasos (`data-page="lesson"`)

El backend divide el cuerpo Markdown de la lección en **pasos** por encabezados `##`. El
preámbulo antes del primer `##` se fusiona al inicio del paso 0. Cada paso tiene título
(encabezado `##` sin `##`) y HTML Markdown GFM (sin `unsafe_html`). Si no hay `##`, habrá 1
paso. Los pasos se renderizan todos en el DOM; el 0 lleva `data-active` y los demás `hidden`.

Directivas de medio (antes del render Markdown; backend las convierte en `<figure>`):

```text
```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg
Tu leyenda opcional
```
```
```text
```still /assets/media/level-0.jpg
Tu leyenda opcional
```
```
- `video`: `<figure class="media media--video" data-reveal><video class="media__video" autoplay muted loop playsinline preload="metadata" poster="POSTER"><source src="SRC" type="video/mp4"></video><figcaption class="media__caption">...</figcaption></figure>`.
- `still`: `<figure class="media media--still" data-reveal><img class="media__img" src="SRC" alt="..." loading="lazy"><figcaption class="media__caption">...</figcaption></figure>`.
- Solo rutas que empiecen por `/assets/`; escapar atributos y leyenda. Si la ruta no es válida,
  dejar el bloque como texto escapado (sin HTML crudo).
- Markdown estándar (`![alt](/assets/media/x.jpg)`) sigue funcionando.

```html
<main class="stage-page" id="main" data-page="lesson" data-lesson="{slug}" data-total-steps="{n}">
  <div class="stage">
    <aside class="stage__rail" aria-label="Pasos de la lección">
      <p class="kicker">Paso <span data-step-now>01</span> / <span data-step-total>06</span></p>
      <ol class="step-list">
        <li><button class="step-link is-active" type="button" data-step-goto="0">
          <span class="step-link__num">01</span><span class="step-link__title">Título del paso</span>
        </button></li>
        <!-- un botón por paso -->
      </ol>
      <progress class="stage__progress" data-step-progress max="{n}" value="1">{n} pasos</progress>
      <a class="stage__exit" href="/{lang}/ruta">Volver a la ruta</a>
    </aside>
    <article class="stage__body">
      <header class="stage__head">
        <p class="stage__eyebrow">Nivel 1 · Esenciales · 15 min</p>
        <p class="stage__lesson-title">Sintaxis esencial</p>
      </header>
      <div class="steps" data-steps>
        <section class="step" data-step="0" data-step-title="Reglas básicas" data-active>
          <p class="step__count"><span>01</span> / <span>06</span></p>
          <h2 class="step__title display">Reglas básicas</h2>
          <div class="prose" data-prose>
            <!-- HTML del paso -->
          </div>
        </section>
        <section class="step" data-step="1" data-step-title="..." hidden> ... </section>
      </div>
      <nav class="stage__nav" aria-label="Navegación de pasos">
        <button class="btn btn--ghost stage__prev" type="button" data-step-prev disabled>← Anterior</button>
        <button class="btn btn--blood stage__next" type="button" data-step-next>Siguiente →</button>
        <a class="btn btn--blood stage__finish" href="{next_href}" data-step-finish hidden>Completar lección →</a>
      </nav>
    </article>
  </div>
</main>
```
- `next_href`: siguiente lección del catálogo o `/{lang}/ruta` en la última.
- El backend NO emite `<textarea>`, editor inline, ni botón Ejecutar en lecciones. Los bloques
  ` ```blood ` y ` ```bloodrun ` salen como `<pre><code class="language-blood...">` de `md`; el
  frontend los mejora con cabecera, Copiar y "Abrir en laboratorio" (para `blood`/`bloodrun`).
- No TOC ni sidebar de lecciones. Solo los pasos de la lección actual.

## 6. Laboratorio (`data-page="lab"`)

```html
<main class="lab" id="main" data-lab-lang="{lang}">
  <header class="lab__head">
    <div><p class="kicker">Laboratorio</p><h1 class="lab__title display">Escribe Blood.<br>Ejecútalo aislado.</h1></div>
    <div class="lab__actions">
      <button class="btn btn--ghost" type="button" data-lab-copy>Copiar</button>
      <button class="btn btn--ghost" type="button" data-lab-reset>Reiniciar</button>
      <button class="btn btn--blood" type="button" data-lab-run>Ejecutar <span class="kbd">Ctrl↵</span></button>
    </div>
  </header>
  <div class="lab__grid">
    <aside class="lab__rail" aria-label="Retos del laboratorio">
      <p class="lab__rail-title">Retos</p>
      <ul class="lab__presets" data-lab-presets></ul>
      <div class="lab__status"><span class="lab__dot" aria-hidden="true"></span><span data-lab-status>Listo</span></div>
      <p class="lab__note" data-lab-note>WebAssembly aislado · 0 imports · 250k pasos</p>
      <a class="lab__back" href="/{lang}/ruta">← Ruta</a>
    </aside>
    <section class="editor" aria-label="Editor de código">
      <div class="editor__head"><span class="editor__file" data-lab-file>ejemplo.blood</span><span class="editor__lines-wrap"><span data-lab-lines>0</span> líneas</span></div>
      <div class="editor__body">
        <pre class="editor__gutter" data-lab-gutter aria-hidden="true">1</pre>
        <div class="editor__wrap">
          <pre class="editor__highlight" aria-hidden="true"><code data-lab-highlight></code></pre>
          <textarea class="editor__input" data-lab-editor spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Código Blood"></textarea>
        </div>
      </div>
    </section>
    <section class="console" aria-label="Salida">
      <div class="console__head"><span class="console__title">Salida</span><span class="console__state" data-lab-result-state>—</span></div>
      <pre class="console__out" data-lab-output aria-live="polite"><span class="console__hint" data-lab-placeholder>...</span></pre>
    </section>
  </div>
</main>
```
- `web/assets/lab-presets.json` (frontend): array de `{ "id": "...", "title": {"es":"...","en":"..."}, "level": 0..3, "code": "..." }` (6+ presets con el subconjunto de `docs/CONTENT.md` §6; `code` con `\n`).
- `app.js` en lab: `fetch('/assets/lab-presets.json')` (mismo origen), pinta botones `button.lab-preset[data-preset-id]` en `[data-lab-presets]`, carga borrador de `localStorage` o preset 0, editor con resaltado + gutter + textarea, worker `/assets/playground-worker.js` (protocolo de `docs/CONTRACTS.md` §5), salida en `[data-lab-output]`, estados en `[data-lab-result-state]` y `.is-ok/.is-error/.is-running`, atajos Ctrl/Cmd+Enter, Copiar, Reiniciar (al código original del preset/borrador), persistencia del borrador. Carga la fuente del botón "Abrir en laboratorio" desde `bloody-manual:lab-draft:v2` si existe.
- Las lecciones NO tienen worker/textarea; solo el lab.

## 7. Assets de marca y medios (frontend + motion)

Fuentes locales (frontend `web/assets/fonts/`): `Anton-400.woff2`, `IBMPlexMono-400/500/600/700.woff2`
(descargadas de Google Fonts OFL; copiar aviso OFL). `@font-face` en `styles.css`; sin CDNs.

Medios generados con **Bloodshot** (motion → `web/assets/media/`):
- `hero-loop.mp4` + `hero-poster.jpg` (loop 6–8 s, 1280×720/960×540, sin audio, H.264)
- `memory-loop.mp4` + `memory-poster.jpg` (loop 5–6 s)
- `effects-loop.mp4` + `effects-poster.jpg` (loop 5–6 s)
- `wasm-loop.mp4` + `wasm-poster.jpg` (loop 5–6 s)
- `level-0.jpg`, `level-1.jpg`, `level-2.jpg`, `level-3.jpg` (stills 1280×800/960×600, temática
  Blood: fundamentos/gota, esenciales/tinta y tipos, sistemas/memoria y grids,
  aplicaciones/circuitos y ventana)
- `lab-poster.jpg` (still/portada del lab)
Todos con estética Blood: negro `#050505`/`#0a0a0a`, rojo `#dc1f3a`, blanco hueso `#e3e1dd`,
tipografía Anton/IBM Plex Mono si se registra en el film, halftone/grano, alto contraste. Sin
enlaces externos. Fuentes de los films y script de render en `motion/` + `scripts/render-media.sh`.

## 8. Content directives y actualización

Los agentes de contenido insertan, en las lecciones indicadas, bloques ```video```/```still```
con las rutas anteriores y leyendas localizadas, y pueden dividir secciones `##` demasiado
largas en varias `##` (sin perder contenido). Mantener slugs, cabeceras y enlaces de
`docs/CONTENT.md`; añadir la sección "En el laboratorio" solo como enlaces Markdown a
`/{{lang}}/lab` (sin código ejecutable inline).

## 9. Pruebas mínimas

- Backend: split de pasos (0/1/varios `##`, preámbulo fusionado), directivas video/still
  (válidas/inválidas/escape), rutas home/map/lab/lesson/404/302/healthz, assets anidados
  (fonts/media/css/js/wasm; traversal rechazado), CSP con `media-src 'self'` en todas las
  respuestas, ausencia de `<textarea>`/`data-run`/editor inline en lecciones, presencia de
  `data-lab-editor` y `data-lab-presets` en lab, i18n ES/EN, selector de idioma conserva ruta.
- Frontend: tests Node para progreso v2, pasos, apertura en lab (localStorage), aislamiento
  multi-bloque, preset lab, editor highlight; Playwright real (QA) con capturas de landing,
  lección por pasos, ruta, lab, móvil, 404, comparación visual con referencias.
- Motion: `bloodshot verify`/lint, stills revisados visualmente, clips cortos reproducibles,
  poster y mp4 presentes con tamaños razonables.
