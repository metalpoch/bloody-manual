# Comparador Go ↔ Blood (v2.1)

Objetivo: ayudar a quien viene de Go a mapear conceptos 1 a 1, sin equiparar los lenguajes:
Go prioriza simplicidad, GC, goroutines y ecosistema maduro; Blood es pre-alpha, sin GC, con
ownership/préstamos, efectos explícitos `needs`/`fails`/`provide`, `@derive`, nativo + WASM.
Los ejemplos Go y Blood deben ser idiomáticos y verificados (Blood con `blood check`/`blood test`
0.0.24; Go con `gofmt`/`go vet`/`go test` si aplica).

## Estado (v2.1.0) — implementado y verificado

- **Implementado** en `dev` con PRs #34 (frontend: estilos del comparador, `initCompareIndex`,
  banner/CTA) y #35 (backend: `app/src/go_compare.blood` con 14 casos bilingües, ruta
  `/{lang}/go`, topbar Go, banner en ruta y CTA en landing); contrato/tareas previos en PR #33.
- **Verificado**: los 14 casos se validaron con **Go 1.26** y **Blood 0.0.24** reales; QA v2.1
  (PR #36) deja `1823/1823` comprobaciones HTTP/seguridad (136 de `/es/go` y `/en/go` + 1687 de
  regresión v2), `71/71` en Chromium 161 (52 del comparador + 19 de regresión), **17 capturas**
  (`docs/screenshots/go-compare-es.png`, `go-compare-en.png`, `go-compare-detail.png`,
  `go-compare-mobile.png` + 13 v2), **0 incidencias** y veredicto **APTO CON RESERVAS**
  (reserva: Firefox no disponible en el entorno).
- **Release**: versión `2.1.0` en manifiestos/CLI/footer/`odd.config.json` y Docker
  `bloody-manual:v2.1.0` (alias `bloody-manual:v2`); cierre documental en PR #37
  (`docs/release-notes-v2.1.0.md`). El contrato de este documento no cambia.

## Ruta y navegación

- `GET /es/go` y `GET /en/go` → página `data-page="go"` (sin contador de lecciones). Esta
  página **extiende** `docs/CONTRACTS.md` §3-§4 y `docs/REDESIGN.md` §1-§2: añade `go` a
  `data-page`, un enlace `Go` en topbar y la ruta estática `/{lang}/go` (el router da prioridad
  a rutas estáticas sobre `/{lang}/{slug}`; `go` no es slug del catálogo). La sincronización de
  `docs/CONTRACTS.md` y `docs/REDESIGN.md` la hace el workstream docs/release al cerrar la
  iteración; backend/frontend no editan esos dos documentos.
- Topbar: añadir enlace `<a class="topbar__link" href="/{lang}/go">Go</a>` entre Ruta y
  Laboratorio; con `aria-current="page"` cuando `data-page="go"`. El selector de idioma en `/go`
  enlaza `/es/go` ↔ `/en/go`.
- Ruta `/{lang}/ruta`: banner/enlace `.go-banner` hacia `/{lang}/go` ("¿Vienes de Go? Compara 1 a 1").
- Landing `/{lang}/`: en `.closing-band` añadir enlace secundario `.btn.btn--ghost` a
  `/{lang}/go` ("Comparar con Go" / "Compare with Go").
- No cambia el catálogo de 16 lecciones ni `content/**`; el contenido vive en
  `app/src/go_compare.blood` (datos ES/EN) y `view.blood`.

## Markup de `/{lang}/go`

```html
<main class="compare-page" id="main">
  <header class="compare-hero">
    <p class="kicker">Go ↔ Blood</p>
    <h1 class="compare-hero__title display">Vienes de Go.<br>Aprende Blood.</h1>
    <p class="compare-hero__lead">...</p>
    <p class="compare-hero__note">...</p> <!-- honestidad: Go vs Blood, pre-alpha -->
    <nav class="compare-index" aria-label="Comparaciones">
      <a class="compare-index__item" href="#go-hola-mundo" data-compare-link="hola-mundo">
        <span class="compare-index__num">01</span><span>Hola mundo y main</span>
      </a>
      <!-- un enlace por caso -->
    </nav>
  </header>
  <section class="compare-list" aria-label="Comparaciones 1 a 1">
    <article class="compare" id="go-hola-mundo" data-compare="hola-mundo">
      <header class="compare__head">
        <span class="compare__num display">01</span>
        <div class="compare__heading">
          <p class="compare__tag">Sintaxis</p>
          <h2 class="compare__title display">Hola mundo y main</h2>
        </div>
      </header>
      <p class="compare__summary">...</p>
      <div class="compare__grid">
        <section class="compare__side compare__side--go" aria-label="Go">
          <header class="compare__side-head"><span class="compare__lang">Go</span></header>
          <pre><code class="language-go">...</code></pre>
          <p class="compare__note">...</p>
        </section>
        <section class="compare__side compare__side--blood" aria-label="Blood">
          <header class="compare__side-head"><span class="compare__lang">Blood</span></header>
          <pre><code class="language-blood">...</code></pre>
          <p class="compare__note">...</p>
        </section>
      </div>
      <div class="compare__verdict">
        <p class="kicker">En una frase</p>
        <p class="compare__verdict-text">...</p>
      </div>
    </article>
    <!-- 14 casos -->
  </section>
</main>
```

- `code.language-go` siempre; Blood usa `code.language-blood` o `code.language-bloodrun` si es
  ejecutable en el playground (subconjunto `docs/CONTENT.md` §6). El HTML del código se escapa
  (`<`, `>`, `&`, `"`).
- Los 14 casos (ids/slugs): `hola-mundo`, `variables`, `funciones`, `errores`, `structs`,
  `interfaces`, `colecciones`, `nil-ownership`, `defer`, `concurrencia`, `tests`, `modulos`,
  `genericos`, `build`. Numeración `01`..`14`. Títulos ES/EN abajo.
- Cada caso: tag de categoría (Sintaxis, Tipos, Errores, Datos, Memoria, Concurrencia, Tooling),
  resumen 1-2 frases, código Go, código Blood, nota Go, nota Blood, veredicto "En una frase".
- El código reutiliza los codeblocks existentes: `app.js` añade Copiar a todos y "Abrir en
  laboratorio" solo a `language-blood`/`language-bloodrun`. En `compare` NO hay editores ni
  ejecución inline.

## Casos y títulos

| # | slug | Categoría | Título ES | Título EN |
|---|------|-----------|-----------|-----------|
| 01 | hola-mundo | Sintaxis | Hola mundo y `main` | Hello world and `main` |
| 02 | variables | Sintaxis | Variables y constantes | Variables and constants |
| 03 | funciones | Sintaxis | Funciones y retornos | Functions and returns |
| 04 | errores | Errores | Errores explícitos | Explicit errors |
| 05 | structs | Tipos | Structs y métodos | Structs and methods |
| 06 | interfaces | Tipos | Interfaces y traits | Interfaces and traits |
| 07 | colecciones | Datos | Slices, arrays y mapas | Slices, arrays and maps |
| 08 | nil-ownership | Memoria | `nil`, punteros y ownership | `nil`, pointers and ownership |
| 09 | defer | Errores | `defer` y limpieza | `defer` and cleanup |
| 10 | concurrencia | Concurrencia | Goroutines, canales y tareas | Goroutines, channels and tasks |
| 11 | tests | Tooling | Tests y aserciones | Tests and assertions |
| 12 | modulos | Tooling | Paquetes, módulos y dependencias | Packages, modules and dependencies |
| 13 | genericos | Tipos | Genéricos y traits | Generics and traits |
| 14 | build | Tooling | Compilar, ejecutar y desplegar | Build, run and deploy |

## Estilos (frontend)

- `.compare-page`: contenedor centrado con el token de ancho de lectura/compare de `docs/DESIGN.md`
  (sin px mágicos; añade token si hace falta), fondo negro/grid Blood, sin sidebar.
- `.compare-hero`: display Anton grande (clamp), kicker, lead mono, nota con borde rojo.
- `.compare-index`: chips/botones mono con número rojo, flex wrap; sticky opcional bajo topbar
  en desktop; `aria-current="true"` en la sección activa (JS IntersectionObserver).
- `.compare`: sección con borde superior 1px, número display enorme, tag mono rojo, resumen;
  `.compare__grid` 2 columnas 1fr 1fr (Go izquierda, Blood derecha) con tokens de gap; `compare__side`
  borde 1px, cabecera con badge `.compare__lang` (Go: gris/neutro, Blood: rojo), codeblocks
  existentes adaptados a ancho completo, nota mono pequeña; `.compare__verdict` línea inferior
  con borde izquierdo rojo.
- Responsive: por debajo del breakpoint de stack (token en `docs/DESIGN.md`), apilar grid en 1 columna; index no sticky; sin overflow 390–1440;
  `prefers-reduced-motion` sin animaciones; foco visible; contraste AA.
- `.go-banner` en ruta: banda 1px con CTA a `/go`, responsive.
- Landing `.closing-band` acepta dos acciones.

## Pruebas

- Backend: 14 casos/ids/anchors, clases `language-go` y `language-blood*`, escapado de `<>&"`
  en código, títulos ES/EN, topbar `Go` con aria-current en `/go`, language switch
  `/es/go`↔`/en/go`, banner en ruta y CTA en landing, 404/405 intactos.
- Frontend: tests Node de `initCompareIndex`/codeblocks (Copiar en Go y Blood; Abrir en
  laboratorio solo Blood; sin textarea/editor en /go); Playwright QA visual.
