# Arquitectura — bloody-manual

> Fuente de verdad de stack y comandos: `odd.config.json`. Contrato de experiencia v2:
> `docs/REDESIGN.md`. Extensión comparador Go ↔ Blood: `docs/GO-COMPARE.md`. Contrato de
> integración: `docs/CONTRACTS.md`. Formato de contenido: `docs/CONTENT.md`.

## Stack

- Lenguajes: Blood 0.0.24 (servidor, motor y films Bloodshot), HTML5, CSS y JavaScript clásico
  de mejora progresiva (sin dependencias npm).
- Toolchain: Blood (mín. 0.0.24) — instalación oficial; Clang 16+ para build nativo/WASM;
  Python 3 para `scripts/odd.sh`; Node 20+ para las pruebas JS del frontend.
- Medios: films Bloodshot escritos en Blood (`motion/films/`) renderizados a
  `web/assets/media/` con `scripts/render-media.sh` (requiere checkout de Bloodshot +
  `ffmpeg`/`ffprobe`); los medios finales se versionan, por lo que no son necesarios en build.
- Gestor de paquetes: `blood pkg` (workspace con `workspace.blood` y `package.lock`).
- Plataformas: Linux (desarrollo/servidor/Docker) y navegadores web de escritorio
  (Chromium/Firefox).
- Entrypoint servidor: `bloody_manual.main` (`app/src/main.blood`).
- Entrypoint motor Wasm: `bloody_engine.run` → export `blood_run` (`engine/src/main.blood`).
- Contenedor: `Dockerfile` multi-stage + `docker-compose.yml` (ver `docs/DOCKER.md`).

## Estructura del repositorio

```text
bloody-manual/
├── workspace.blood        # workspace Blood: app + engine, toolchain 0.0.24
├── package.lock           # dependencias fijadas (http, md y transitivas)
├── app/                   # paquete Blood del servidor (bloody_manual)
│   ├── package.blood      # deps: http, md; version 2.1.1
│   └── src/
│       ├── main.blood     # CLI (--port/--host/--help/--version), entorno, bind, tests
│       ├── site.blood     # capa Site: rutas v2 + /go, assets anidados, CSP, healthz, 404/405/500
│       ├── content.blood  # parser .lesson, catálogo, pasos ##, directivas video/still, Markdown
│       ├── go_compare.blood # 14 casos bilingües Go ↔ Blood verificados (datos ES/EN) y test
│       ├── i18n.blood     # cadenas ES/EN v2 + Go, nombres/descripciones, APP_VERSION y tests
│       ├── view.blood     # HTML5 v2 + render_go: topbar Ruta/Go/Lab, landing, mapa, lab, pasos, 404/500; tests
│       └── site_tests.blood # integración HTTP con http.TestReq/MemFs (incluye /go)
├── engine/                # paquete Blood del intérprete didáctico (bloody_engine)
│   ├── package.blood      # caps: [], ffi symbols: ["blood_run"]; version 2.1.1
│   ├── check-wasm.mjs     # verificación Node del wasm (cero imports, salida, límites)
│   └── src/
│       ├── main.blood     # export wasm blood_run(src, mut out) -> i32
│       ├── lexer.blood    # tokens, literales, strings e interpolación
│       ├── parser.blood   # AST del subconjunto didáctico y errores con línea/columna
│       ├── eval.blood     # intérprete, límites (250k pasos, 256 depth, 64 KiB salida)
│       └── engine_tests.blood # suite nativa del motor (21 tests)
├── web/                   # frontend estático v2
│   ├── assets/            # styles.css, app.js, playground-worker.js, logo.svg, favicon.svg,
│   │                      # lab-presets.json, fonts/*.woff2, media/* (mp4/jpg)
│   │                      # (playground.wasm generado por build; ignorado en git)
│   └── tests/frontend.test.mjs # pruebas node:test de lógica JS/worker/pasos/lab/comparador/tokenizers (28)
├── content/
│   ├── es/*.lesson        # 16 lecciones ES (pasos ## y directivas de medios)
│   └── en/*.lesson        # 16 lecciones EN (pasos ## y directivas de medios)
├── motion/                # fuentes reproducibles Bloodshot (no necesarias en runtime)
│   ├── films/*.blood      # bloody_hero/memory/effects/wasm/stills
│   ├── fonts/*.ttf        # Anton e IBM Plex Mono (OFL)
│   └── README.md          # piezas, formato y verificación de medios
├── docs/                  # alcance, plan, arquitectura, contratos, REDESIGN, GO-COMPARE, diseño, QA, Docker
├── odd/                   # prompts, tareas, checklists
├── scripts/               # odd.sh, build.sh, run.sh, test.sh, render-media.sh
├── .github/               # workflows/ci.yml y pull_request_template.md
├── Dockerfile             # multi-stage: builder Blood/Wasm/Node + runtime slim no-root
├── .dockerignore          # excluye .git, target, tests, docs/screenshots, odd, motion, etc.
├── docker-compose.yml     # servicio web: puerto 8080, healthcheck, restart
├── odd.config.json        # configuración ODD (fuente de verdad)
└── target/                # artefactos de build (ignorado en git)
```

## Componentes y módulos

| Módulo / ruta | Responsabilidad | Depende de |
|---------------|-----------------|------------|
| `app/src/main.blood` | CLI (`--port N`/`--port=N`, `--host HOST`/`--host=HOST`, `-h`/`--help`, `--version`), `PORT`/`HOST`, dirs `BLOODY_MANUAL_CONTENT_DIR`/`BLOODY_MANUAL_WEB_DIR`, bind loopback o `http.ANY_ADDR` y errores | `http`, `std.sys.Host` |
| `app/src/site.blood` | Capa `http.App` (`Site`): `/`, `/es|en`, `/{lang}/`, `/{lang}/ruta`, `/{lang}/go` (ruta estática con precedencia sobre `/{lang}/{slug}`), `/{lang}/lab`, `/{lang}/{slug}`, `/assets/*path` anidados, `/healthz`, `/favicon.ico`; CSP con `'wasm-unsafe-eval'` y `media-src 'self'`; 404/405/500 | `http`, `content`, `go_compare`, `view` |
| `app/src/content.blood` | Parseo validado de `.lesson`, catálogo fijo de 16 lecciones, `split_steps` por `##` (ignora fences), directivas `video`/`still` → `<figure>` (fallback escapado), `{{lang}}` y Markdown GFM con `md.to_html_with` | `md`, `std.sys.Fs` |
| `app/src/go_compare.blood` | 14 comparaciones Go ↔ Blood bilingües (ids, categorías, títulos, resúmenes, códigos Go/Blood, notas y veredictos) con snippets verificados Go 1.26 / Blood 0.0.24; test de 14 casos únicos y clases de código | `std` |
| `app/src/i18n.blood` | Cadenas ES/EN v2 + comparador Go (landing, ruta, topbar, banner, CTA, pasos, lab, 404, labels `data-label-*`), nombres/descripciones de nivel, `APP_VERSION = "2.1.1"` | — |
| `app/src/view.blood` | Plantillas HTML5 v2: shell con topbar (`Ruta`/`Go`/`Laboratorio`) y footer con versión, landing (CTA Go), mapa (banner `.go-banner`), comparador `render_go` (14 casos), laboratorio, lección por pasos, 404/error; escape HTML propio | `content`, `go_compare`, `i18n` |
| `engine/src/main.blood` | Exportación Wasm `blood_run(src: [u8], mut out: [u8]) -> i32`; cabecera u32 LE + texto UTF-8 con truncado seguro | `lexer`, `parser`, `eval` |
| `engine/src/lexer.blood` | Tokenización del subconjunto (literales, operadores, strings e interpolación, comentarios) | `std` |
| `engine/src/parser.blood` | Parser del subconjunto: funciones, `test`, `let`, control de flujo, expresiones; errores con línea/columna | `std` |
| `engine/src/eval.blood` | Evaluación de tests, builtins, salida legible y límites (`250 000` pasos, profundidad `256`, salida `64 KiB`) | `std` |
| `web/assets/styles.css` | Tokens v2 (negro/rojo Blood, Anton + IBM Plex Mono), landing, pasos, mapa, comparador Go (`.compare-*`, `.go-banner`), tokens de sintaxis `.tok--*`, lab, estados, responsive y `prefers-reduced-motion` | `docs/DESIGN.md` |
| `web/assets/app.js` | Topbar/menú, reveals, reproductor de pasos, progreso v2 (`localStorage`), Copiar/Abrir en laboratorio, `initCompareIndex`, tokenizadores estáticos lossless + `enhanceCodeBlock` (spans `.tok`), editor del lab con resaltado/gutter/presets, worker perezoso y timeout 5 s | DOM APIs |
| `web/assets/playground-worker.js` | Carga `playground.wasm` con cero imports, valida exports, ABI `blood_run`, protocolo de mensajes | Web Worker + WebAssembly |
| `web/assets/lab-presets.json` | 7 retos bilingües del laboratorio (`id`, `title`, `level`, `code`) | contrato `docs/REDESIGN.md` |
| `web/assets/fonts/`, `web/assets/media/` | Fuentes locales OFL (Anton/IBM Plex Mono) y 13 medios Bloodshot (4 loops + pósters + 5 stills) | `motion/`, `scripts/render-media.sh` |
| `motion/` + `scripts/render-media.sh` | Fuentes Bloodshot reproducibles y render a `web/assets/media/`; requiere checkout Bloodshot + `ffmpeg`/`ffprobe` | Bloodshot externo |
| `Dockerfile` + `docker-compose.yml` | Builder `node:22-bookworm` con `clang-16`/`lld-16`, Blood 0.0.24, `blood pkg fetch`, `validate all`, build; runtime `debian:bookworm-slim` no-root con healthcheck y `--host 0.0.0.0`; imagen v2.1.1 verificada (`bloody-manual:v2.1.1`, tags `v2.1` y `v2`) | Docker |
| `content/{es,en}` | 16 lecciones Markdown con pasos `##`, directivas de medios y ejemplos `bloodrun` | `docs/CONTENT.md` |

### Syntax highlighting de codeblocks estáticos (v2.1.1)

- `tokenizeWithSpec` y los tokenizadores `tokenizeBlood`, `tokenizeGo`, `tokenizeShell`,
  `tokenizeC`, `tokenizeJs`, `tokenizeAsm` y `tokenizeJson` son **lossless**: la concatenación
  de tokens reproduce exactamente el fuente (espacios, tabs, saltos y comentarios);
  `tokenizeByLang` despacha según `language-*` y `text`/`plain` no se tokenizan.
- `enhanceCodeBlock`/`initCodeBlocks` envuelven cada `pre > code` estático (lecciones y
  comparador) con cabecera, Copiar y Abrir en laboratorio solo para Blood, y reemplazan el
  contenido con `renderTokens`: `span.tok.tok--<tipo>` usando los tokens `--syntax-*`
  (keyword/type/string/number/comment/function/operator) o `createTextNode` para `plain`.
  Sin `innerHTML`; no crea editores, textareas ni workers en páginas estáticas.
- El source original se conserva para que Copiar y el borrador de "Abrir en laboratorio"
  guarden el texto exacto; el overlay del editor del lab usa `renderBloodHighlight` con el
  mismo `tokenizeBlood`. El SSR sigue siendo texto plano legible sin JS.

## Flujo de datos / control

```text
Navegador
  GET /es/ (landing)
    -> Blood http.App (app/src/site.blood) -> render_home (sin Markdown de overview)
       -> topbar + hero con video Bloodshot (hero-loop.mp4/hero-poster.jpg)
       -> manifiesto, bandas por nivel, avance de ruta y CTAs al lab y a Go ↔ Blood
  GET /es/ruta (mapa)
    -> catálogo de 16 lecciones agrupadas por nivel; app.js marca progreso v2
    -> banner .go-banner hacia /es/go
  GET /es/go (comparador Go ↔ Blood)
    -> render_go con los 14 casos bilingües de app/src/go_compare.blood
       -> índice de 14 anclas + 14 pares Go/Blood (language-go / language-blood*)
       -> app.js: initCompareIndex (aria-current por scroll/click), enhanceCodeBlock
          tokeniza Go/Blood a spans .tok lossless, Copiar y Abrir en laboratorio solo
          para Blood (sin textarea/editor/worker inline)
  GET /es/lab (laboratorio dedicado)
    -> render_lab; app.js hace fetch('/assets/lab-presets.json')
       -> editor (highlight + gutter + textarea), presets, borrador y consola
  GET /es/ownership (lección por pasos)
    -> lee content/es/ownership.lesson (std.sys.Fs)
       -> split_steps por ## (preámbulo fusionado al paso 0)
       -> directivas ```video/```still -> <figure> con rutas /assets/media/*
       -> md.to_html_with(gfm) por paso -> stage con pasos (0 activo, resto hidden)
       -> app.js: enhanceCodeBlock resalta sh/blood/bloodrun/etc. a spans .tok lossless,
          navegación por pasos/teclado, Copiar y "Abrir en laboratorio" (source exacto)
  GET /assets/fonts/..., /assets/media/..., /assets/lab-presets.json, /assets/playground.wasm
    -> http.serve_file seguro desde web/assets anidados (GET/HEAD, sin traversal)

Laboratorio / playground (cliente)
  click Ejecutar (o Ctrl/Cmd+Enter)
    -> app.js -> postMessage({id, type:"run", source})
    -> Web Worker (playground-worker.js)
       -> fetch("/assets/playground.wasm") (cero imports)
       -> blood_alloc para fuente UTF-8 y para out (65540 bytes)
       -> blood_run(src_ptr, src_len, out_ptr, out_cap) -> i32
       -> leer out: u32 little-endian N en out[0..4] (clamp a out_cap-4)
          + N bytes UTF-8 en out[4..4+N]
       -> blood_free; postMessage({id, type:"result", ok: rc===0, output})
    -> app.js muestra salida/estados (timeout 5 s; termina y recrea worker si cuelga)
```

Efectos externos: solo `std.sys.Fs` (lectura de contenido y assets) y `std.sys.Net`
servidor HTTP en `app/`; el motor `engine/` es puro (`caps: []`, sin imports Wasm) y el
frontend no usa red externa (CSP `connect-src 'self'`, `media-src 'self'`). Las respuestas
HTML, assets y errores llevan CSP, `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, `Permissions-Policy` y `Cache-Control` según
`docs/CONTRACTS.md` §3. El servidor escucha en `127.0.0.1` por defecto o en `0.0.0.0` con
`--host 0.0.0.0`/`HOST=0.0.0.0` (necesario en Docker).

## Decisiones de diseño (ADR ligero)

| Fecha | Decisión | Alternativas | Motivo |
|-------|----------|--------------|--------|
| 2026-12-27 | Servidor HTTP en Blood con `pkg/http` sirviendo páginas SSR + assets | Sitio estático puro; generador offline | Usa Blood como lenguaje principal, permite i18n/rutas y cabeceras de seguridad dinámicas |
| 2026-12-27 | Contenido en archivos `.lesson` Markdown con cabecera simple y render `pkg/md` | JSON/Blood data; HTML escrito a mano | Autores escriben contenido cómodamente por idioma, sin editar código |
| 2026-12-27 | Playground como intérprete didáctico en Blood compilado a `wasm32-unknown-unknown` con cero imports | Compilar Blood en navegador; ejecución en servidor; intérprete JS | Aislamiento real (WebAssembly sandbox sin host) y Blood como lenguaje del motor |
| 2026-12-27 | ABI sin estado global: `blood_run(src, mut out) -> i32` con buffer `out` de 65540 bytes (u32 LE + texto, truncado/clamp) | Buffers globales con `result_ptr`/`result_len` | Llamada pura y reentrante; el host controla tamaño y liberación con `blood_alloc`/`blood_free` |
| 2026-12-27 | Subconjunto didáctico documentado en `docs/CONTENT.md` §6 | Intentar Blood completo | Alcance acotado y verificable; el sitio remite al compilador real para casos avanzados |
| 2026-12-27 | Progreso solo en `localStorage` (`bloody-manual:progress:v2` y lab-draft v2); sin backend de usuarios | Cuentas/DB | Simplicidad, privacidad y cero persistencia en servidor |
| 2026-12-27 | Rediseño v2: landing cinematográfica, mapa, lección por pasos `##`, sin sidebar/TOC y laboratorio dedicado | Enciclopedia con sidebar/TOC y playground inline | Una sola idea visible por paso, foco en lectura y ejecución aislada solo en el lab (`docs/REDESIGN.md`) |
| 2026-12-27 | Medios Bloodshot escritos en Blood (`motion/films/`) y renderizados a `web/assets/media/` versionados | Recursos externos/CDN o imágenes estáticas | Identidad Blood reproducible con Blood, sin recursos remotos; los medios finales no requieren Bloodshot en runtime/build |
| 2026-12-27 | Comparador Go ↔ Blood como ruta estática `/{lang}/go` con datos en `app/src/go_compare.blood` (14 casos 1 a 1 verificados) | Lecciones `.lesson` o página estática en `content/` | Reutiliza shell/render/JS, no altera el catálogo de 16 lecciones, mantiene contenido tipado/bilingüe y se documenta como extensión en `docs/GO-COMPARE.md` |
| 2026-12-27 | Tokenizadores estáticos lossless en `app.js` (Blood/Go/shell/C/JS/ASM/JSON) que reemplazan el texto de `pre > code` por spans `.tok` reutilizando `--syntax-*` | Resaltado en servidor o textarea/editor por bloque | Resalta lecciones y comparador sin editores inline ni `innerHTML`, conserva `textContent` exacto para Copiar/borrador y deja `text`/`plain` planos |
| 2026-12-27 | Docker multi-stage: builder Node 22 con `clang-16`/`lld-16` + Blood 0.0.24, runtime `debian:bookworm-slim` no-root con healthcheck | Imagen única con toolchain; imagen scratch/distroless | Build reproducible con validación completa y runtime mínimo glibc; `--host 0.0.0.0` para contenedor |

## Pruebas y validación

- Comandos ODD: `./scripts/odd.sh validate all` →
  - `check`: `blood check` (workspace app + engine)
  - `test`: `./scripts/test.sh` (`blood test` + `node --test web/tests/*.test.mjs`)
  - `lint`: `blood lint` (0 findings)
  - `build`: `./scripts/build.sh` (wasm del motor + binario servidor)
- Suite actual (v2.1.1): **60 pruebas Blood** (39 en `app/`: 26 unitarias + 13 de integración;
  21 en `engine/`) y **28 pruebas JS** (`node --test`), **88 tests en total**.
  `engine/check-wasm.mjs` verifica además el wasm compilado con Node
  (`node engine/check-wasm.mjs` tras `./scripts/build.sh`).
- Estrategia:
  - **Motor**: pruebas nativas en `engine/src/engine_tests.blood` (lexer/parser/eval, errores,
    recursión, límites de pasos/profundidad/salida, ABI `blood_run` con truncado) y
    verificación del wasm en Node (cero imports, ejecución y estados).
  - **Backend**: 26 pruebas unitarias de parser/contenido (incluye `split_steps` y directivas
    `video`/`still`), comparador Go (14 casos bilingües, render_go, escapado), i18n, render v2
    y CLI; 13 pruebas de integración HTTP (`app/src/site_tests.blood`) con
    `http.TestReq`/`MemFs`: rutas landing/mapa/go/lab/lección, 200/302/404/405/500, pasos,
    directivas, comparador Go ES/EN, topbar Go, assets anidados (fuentes, medios, JSON, wasm),
    MIME, CSP con `media-src 'self'` y path traversal.
  - **Frontend**: 28 pruebas `node:test` de progreso v2, pasos, tokenización/highlight
    (lossless Blood/Go/shell/C/JS/ASM/JSON y `enhanceCodeBlock`), lab, presets, aislamiento,
    worker/ABI, `initCompareIndex`/copiar/abrir lab en comparador, tokens/contraste y fixes de
    QA.
  - **QA v2.1.1** real/visual completada en Chromium 161 (`docs/QA.md`): **155/155 OK** (136
    de syntax highlighting: spans `.tok`, `textContent` exacto vs SSR, paleta/contraste,
    Copiar/borrador exactos, pasos, responsive y 0 errores/CSP/externos + 19 de regresión
    rápida), **17 capturas** en `docs/screenshots/` (10 refrescadas por mostrar código),
    **0 incidencias** (UX1 resuelta en PR #40) y veredicto **APTO CON RESERVAS** (reserva:
    Firefox no disponible en el entorno). Sonda HTTP v2.1 conservada: 1823/1823 OK.
  - **Contenido**: catálogo de 16 lecciones por idioma, paridad de slugs, enlaces permitidos,
    pasos y directivas de medios, y ejemplos `bloodrun` validados con Blood real.
  - **Docker**: `docker build -t bloody-manual:v2.1.1 .` (tags `v2.1` y `v2`) y contenedor
    con healthcheck, usuario no-root, curls a `/healthz`, `/es/install`, `/es/go`, `/es/lab`,
    CSS/JSON y Playwright contra el contenedor confirmando spans `.tok` en `/es/install` y
    `/es/go`; evidencia final en `docs/DOCKER.md`.
- PRs finales v2.1.1 fusionados en `dev`: #40 (fix highlighting) y #41 (QA v2.1.1); cierre
  docs/release en este PR (#42). PRs v2.1.0: #33–#38.
- CI: `.github/workflows/ci.yml` (push/PR a `dev`/`main`): Ubuntu, Clang + lld, Python 3,
  Node 20, Blood 0.0.24 con el instalador oficial, `blood pkg fetch` y
  `./scripts/odd.sh validate all`. Sin secretos.

## Restricciones y limitaciones conocidas

- Blood 0.0.24 es pre-alpha; criptografía/TLS no auditados (no se usan en el proyecto).
- El playground/laboratorio solo ejecuta el subconjunto de `docs/CONTENT.md` §6; no compila
  Blood real ni soporta ownership/efectos/structs/enums/match/`Option`/`Vec`.
- El servidor escucha en `127.0.0.1` por defecto; para red/Docker usar `--host 0.0.0.0` o
  `HOST=0.0.0.0` (no hay TLS propio; usar un proxy delante si se expone).
- Requiere `web/assets/playground.wasm` generado por `./scripts/build.sh` (no versionado).
- Regenerar los medios Bloodshot requiere un checkout de Bloodshot y `ffmpeg`/`ffprobe`
  (`scripts/render-media.sh`); los 13 medios finales se versionan en `web/assets/media/`.
- La imagen Docker se verificó en Linux `amd64`; `clang-16`/`lld-16` provienen de bookworm.
- QA v2.1.1 verificada en Chromium 161; **Firefox no disponible** en el entorno (reserva
  declarada del veredicto APTO CON RESERVAS).
- El resaltado de codeblocks estáticos es client-side (`app.js`); el SSR sirve texto plano
  legible y sin JS se conserva íntegro (sin spans `.tok`).
- El comparador Go ↔ Blood usa ejemplos Go 1.26 y Blood 0.0.24 verificados; no ejecuta Go en
  runtime ni añade editores/ejecución inline (solo copia y apertura de Blood en el lab).
- Navegadores modernos con WebAssembly y Web Workers.

## Cómo extender

1. Lee `odd.config.json`, `docs/SCOPE.md`, `docs/REDESIGN.md`, `docs/GO-COMPARE.md`,
   `docs/CONTRACTS.md` y `docs/CONTENT.md`.
2. Crea una rama desde `dev` con `./scripts/odd.sh worktree <nombre> <rama>`.
3. Añade módulo + pruebas; actualiza contratos/docs dentro de tu alcance o pídelo en el PR.
4. Valida con `./scripts/odd.sh validate all` y abre PR a `dev`.
