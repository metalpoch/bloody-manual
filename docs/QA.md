# Plan de QA — bloody-manual

> Configuración: `odd.config.json` → `qa`. Resultados reales de la **QA v2.0.0** (rediseño
> visual/etapa/lab/Bloodshot/Docker, revalidada post-fixes #28/#29 sobre `dev` `0763c18`), de
> la **QA v2.1** del comparador Go ↔ Blood sobre `dev` `3fb98e1` (PRs #34/#35) y de la
> **QA v2.1.1** del fix de syntax highlighting en codeblocks estáticos (PR #40 sobre `dev`
> `4f0f871`; rama `docs/qa-v2.1.1`, worktree `mbqa`). Fecha: **2026-12-27**.

## Validación automática

```sh
TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all
```

Resultado real: **verde** (check, test, lint y build ejecutados; nada omitido).

| Comando | Definición en `odd.config.json` | Resultado |
|---------|----------------------------------|-----------|
| check | `blood check` | OK (`ok: check`) |
| test | `./scripts/test.sh` | OK: **60/60** pruebas Blood + **28/28** pruebas Node |
| lint | `blood lint` | OK (`0 lint findings`) |
| build | `./scripts/build.sh` | OK: `target/bloody-manual` (`2.1.0`) y `web/assets/playground.wasm` regenerados |

Otras comprobaciones ejecutadas:

```sh
node engine/check-wasm.mjs          # 9/9 ok (sin imports, ABI blood_run, errores, límite)
./target/bloody-manual --version    # bloody-manual 2.1.0
./target/bloody-manual --help       # ayuda y salida 0
./target/bloody-manual --port 0     # salida 1 + error en stderr
./target/bloody-manual --port 18080 # servidor real en 127.0.0.1:18080
curl -si http://127.0.0.1:18080/healthz # 200 text/plain; charset=utf-8, cuerpo "ok\n"
```

- **Sonda HTTP/seguridad v2.1 Go ↔ Blood**: **136/136 OK** sobre `/es/go` y `/en/go`
  (14 casos/anchors, títulos ES/EN, 14 Go + 12 `blood` + 2 `bloodrun`, labels, topbar Go,
  language switch, CTA landing, banner de ruta, 405 y traversal) + regresión HTTP v2
  **1687/1687 OK** = **1823/1823 OK**. La allowlist de 4 enlaces externos sigue intacta.
- **Navegador real**: Chromium 161 del entorno (Playwright del entorno;
  `NODE_PATH=$(npm root -g)` y navegador en `$HOME/.cache/ms-playwright` o Chromium del
  sistema), viewports `1440x1000`, `1280x900`, `768x1024` y `390x844`:
  - **v2.1.1 syntax highlighting**: **136/136 OK** (`.tok` en blood/bloodrun/go/sh/c/asm/js,
    `text/plain` sin spans, `textContent` exacto frente a SSR, copiar/Abrir en lab exactos,
    contraste tokens, pasos, 390/1440 sin overflow, 0 errores/CSP/externos);
  - **v2.1.1 regresión**: **19/19 OK** (lab preset/error/reset, índice Go click+scroll 14/14,
    lección por pasos, banner/CTA, 404);
  - **v2.1 Go ↔ Blood**: **52/52 OK** y regresión **19/19 OK** (histórico v2.1);
  - baseline v2.0.0 previo conservado: **233/233 OK**.
- **Medios**: los **13** archivos `/assets/media/*` responden **200** con MIME correcto y
  tamaño válido; 4 MP4 H.264 1280×720 (hero 7 s; memory/effects/wasm 6 s, sin pista de audio)
  y 9 JPG 1280×720/800. Revisión visual de los 13 (hoja de contacto temporal) + capturas
  confirman estética Bloodshot real, sin placeholders ni imágenes de referencia.
- **Docker**: `docker build -t bloody-manual:v2-qa .` → OK tras reintento (el primer intento
  falló por error transitorio de red en `blood pkg fetch`; el segundo completó en 42 s);
  imagen **158 MB** (`158280845` bytes). Contenedor `healthy`, `uid=10001(appuser)`,
  `v2.0.0 · MIT` en footer, 13/13 medios `200`, fuentes/presets/wasm `200`, CSP correcta;
  Playwright contra `127.0.0.1:18081` **6/6 OK**. Contenedor eliminado tras la prueba.
- Los scripts auxiliares se ejecutaron fuera del repo con `TMPDIR=$HOME/.tmp`; no quedaron
  temporales en el diff. Solo se modificaron `docs/QA.md` y `docs/screenshots/**`.

## Entornos y referencias

- **Sistema**: Linux x86-64 local, Blood `0.0.24`, Node `v26.3.0`, Python 3, Docker 29.
- **Servidor**: `./target/bloody-manual --port 18080` (binario real v2.1.0) y contenedor
  `bloody-manual:v2-qa` en `127.0.0.1:18081`.
- **Navegador**: Chromium 161 headless real (Playwright). **Firefox NO PROBADO**: no hay
  binario de Firefox instalado en el entorno (`which firefox` vacío); queda como reserva.
- **Referencias visuales**: se consultaron las referencias de diseño del proyecto (ver
  `odd.config.json` → `design.references`: fondos `#090909`/`#0a0a0a`, Anton + IBM Plex
  Mono, acento rojo y gota) y se comparó cualitativamente con las capturas: la v2 usa
  `#050505`/`#0a0a0a`, Anton + IBM Plex Mono, `#dc1f3a`, display gigante, marcadores rojos
  y bandas con medios Bloodshot; identidad alineada sin copiar contenido ni recursos
  remotos.
- **Versión**: binario/footer actuales `2.1.0` (`v2.1.0 · MIT`); `v2.1.1` es la iteración de
  QA del fix de highlighting (PR #40) sobre `dev` `4f0f871`. El bump a `v2.1.1` corresponde a
  docs/release, fuera del alcance de este PR de QA.

## QA v2.1.1 — Syntax highlighting de codeblocks estáticos

Revalidación real del fix UX de PR #40 (`c9a5efe`): los codeblocks estáticos de lecciones y
del comparador se tokenizan en spans `.tok tok--*` (Blood/Bloodrun, Go, shell, C, JS, ASM y
JSON) reutilizando `--syntax-*`; `text`/`plain` quedan planos y el resaltado es lossless.

| ID | Caso | Tipo | Entorno | Esperado | Resultado | Evidencia |
|----|------|------|---------|----------|-----------|-----------|
| SH1 | Spans `.tok` visibles y coloreados por lenguaje | visual/funcional | Chromium 1440 | `/es/install` (sh + Blood Package), `/es/syntax`, `/en/syntax`, `/es/go`, `/en/go`, `/es/asm`, `/en/asm` (blood/bloodrun/go/sh/c/asm/js) con spans `.tok`; `text/plain` sin spans; `/es/lab` editor con overlay `.tok` | **OK** | Playwright 136/136; `/es/install`: 5 sh + 1 blood; `/es/go` 28 codeblocks (14 Go, 12 blood, 2 bloodrun); `/en/asm`: 2 asm, 1 c, 1 js, 7 sh, 8 blood; `text` 0 spans |
| SH2 | `textContent` exacto frente a SSR | contrato/regresión | Chromium | Mismos codeblocks y mismo texto exacto (espacios, tabs y saltos de línea) antes/después de resaltar en las 7 rutas | **OK** | Playwright comparó DOM resaltado vs SSR sin JS: 0 diferencias de texto/clase; copy y draft exactos |
| SH3 | Paleta y contraste de tokens | accesibilidad | Chromium 1440 | Colores computados según tokens y contraste ≥ 4.5:1 sobre código `#0a0a0a` | **OK** | Playwright: keyword `6.13`, type `15.16`, string `10.18`, number `9.13`, comment `8.08`, function `17.71`, operator `8.08`; paleta exacta |
| SH4 | Copiar sigue funcionando con source exacto | funcional | Chromium 1440 | Copiar en sh, blood, bloodrun, text, go, c, asm, js copia el texto exacto; feedback localizado (`Copiado`/`Copied`) y `.is-copied`; restaura label | **OK** | Playwright en `/es/install`, `/es/syntax`, `/es/go`, `/en/asm`; clipboard idéntico al original |
| SH5 | Abrir en laboratorio conserva source exacto | funcional | Chromium 1440 | Botón en Blood/Bloodrun guarda draft `{code,title,lang}` exacto; lab carga el código sin cambios y ejecuta | **OK** | `/es/syntax?paso=6` bloodrun → draft `lang:"es"` exacto → `/es/lab` editor exacto → `ok sintaxis y operadores` + `summary: 1 passed, 0 failed` |
| SH6 | Editor del lab con overlay | visual/funcional | Chromium 1440 | `[data-lab-highlight]` con spans `.tok` coloreados y mismo `textContent` que textarea; Copiar exacto; preset ejecuta | **OK** | Playwright `/es/lab`: overlay exacto, spans coloreados, copia exacta, presets worker OK |
| SH7 | Pasos de lección con código resaltado | funcional/visual | Chromium 1440 | Recorrer todos los pasos de `/es/install`, `/es/syntax`, `/en/syntax`: todo step con codeblocks visibles tiene spans `.tok` (excepto text) | **OK** | Playwright recorrió 100% de pasos; 0 codeblocks sin resaltar |
| SH8 | Sin overflow 390/1440 | responsive | Chromium 1440/390 | `scrollWidth <= innerWidth + 1` en `/es/install`, `/es/syntax`, `/en/syntax`, `/es/go`, `/en/go`, `/en/asm` | **OK** | 12/12 comprobaciones OK; `pre` conserva scroll horizontal interno |
| SH9 | Sin errores consola/página/CSP/requests externos | seguridad | Chromium | 0 errores de consola/página, 0 violaciones CSP, requests solo mismo origen; sin workers en páginas estáticas | **OK** | Playwright en todas las rutas; `window.__csp` vacío; requests solo `127.0.0.1:18080` |
| SH10 | Regresión rápida v2.1.1 | funcional | Chromium 1440/390 | Lab preset/error/reset OK; Go índice click+scroll 14/14; lección pasos con teclado/URL/progress; banner `.go-banner`; CTA landing; 404 localizada; 0 errores | **OK** | Playwright regresión **19/19 OK**; Go click 14/14 + scroll 14/14 |
| SH11 | Capturas coherentes tras highlighting | visual | Chromium | Refrescar las que muestran código (7 mínimas + lab); no tocar las que no muestran código; 17 PNG < 400 KB | **OK** | 10 refrescadas (`go-compare-*`, `leccion-syntax-paso1/2`, `leccion-mobile`, `lab-*`); `leccion-ownership-media` sin codeblocks (no tocada); 17/17 < 400 KB |

**Incidencia v2.1.1**: `UX1` (resuelta en PR #40) — los codeblocks estáticos se renderizaban
como texto plano; ahora usan tokens `.tok--*` con colores, conservando source exacto, copia y
laboratorio. Sin incidencias abiertas.

## QA v2.1 — Comparador Go ↔ Blood

Verificación real de `/es/go` y `/en/go` (PRs #34/#35) y de la regresión de la web v2 sobre
`dev` `3fb98e1`. La matriz v2.0.0 se conserva debajo como histórico.

| ID | Caso | Tipo | Entorno | Esperado | Resultado | Evidencia |
|----|------|------|---------|----------|-----------|-----------|
| C1 | `/es/go` y `/en/go`: 14 casos, anchors e índice | funcional/contrato | HTTP + Chromium | 200, `data-page="go"`, 14 cases/anchors `#go-*`, numeración `01`..`14`, títulos/tags/resúmenes/notas/veredictos ES/EN | **OK** | sonda Go 136/136; Playwright: 14/14 títulos ES/EN y tags; `go-compare-es.png`, `go-compare-en.png` |
| C2 | Bloques de código y controles | contrato/UI | HTTP + Chromium | 14 `language-go`, 12 `language-blood` + 2 `language-bloodrun` (28 codeblocks); 28 botones Copiar + 14 enlaces Abrir en laboratorio = 42 controles; 0 Abrir en Go; HTML escapado | **OK** | Playwright: `blocks=28`, `copy=28`, `labBlood=14`, `labGo=0`, `controls=42`; `<T` escapado en `genericos` |
| C3 | Sin editor/worker ejecución en `/go` | seguridad/contrato | Chromium | Sin `textarea`, `[data-lab-editor]`, `[data-run]`, `[data-playground]`, sidebar/TOC, scripts/estilos inline; 0 workers/requests a worker o wasm | **OK** | Playwright `/es/go`: 0 elementos/0 workers; requests solo origen |
| C4 | Grid 2 columnas desktop y stack móvil/tablet | visual/responsive | Chromium 1440/1280/768/390 | 2 columnas Go/Blood lado a lado en 1440/1280; 1 columna apilada en 768/390; `scrollWidth <= innerWidth + 1`; `pre` con scroll horizontal interno | **OK** | Playwright: 2col 1440/1280, stack 768/390, sin overflow; `go-compare-mobile.png` |
| C5 | Tipografía, contraste y legibilidad de código | visual/accesibilidad | Chromium 1440 | Anton en hero, IBM Plex Mono en cuerpo/código; código 13px/20.8px; contraste código/nota/título/tag ≥ 4.5:1; borde rojo en nota | **OK** | Playwright: fuentes cargadas, ratio código/nota/título/tag ≥ 4.5, `border-left` `rgb(220, 31, 58)` |
| C6 | Copiar Go y Blood | funcional | Chromium 1440 | Copiar en Go y Blood copia el texto exacto, feedback “Copiado”/`.is-copied` y restaura label | **OK** | Playwright en `#go-hola-mundo`: clipboard Go y Blood exactos; restauración 1.5 s |
| C7 | Abrir en laboratorio desde `/go` | funcional | Chromium 1440 | Solo Blood muestra Abrir en laboratorio; guarda draft `{code,title,lang}` correcto en `bloody-manual:lab-draft:v2`; lab lo carga sin preset activo y ejecuta | **OK** | `#go-funciones` bloodrun → draft `lang:"es"`, título `Funciones y retornos`; lab ejecuta `ok funciones` + `summary: 1 passed, 0 failed` |
| C8 | Índice activo 14/14 click+scroll | funcional/accesibilidad | Chromium 1440 y 390 | Cada click y cada scroll a los 14 casos marca exactamente el `aria-current="true"` correspondiente | **OK** | Playwright: click 14/14 y scroll 14/14 en 1440 y 390; click asentado 14/14 en ambos anchos |
| C9 | Idioma `/es/go`↔`/en/go` y topbar Go | funcional/i18n | HTTP + Chromium | Selector conserva `/go`; títulos/tags/notas EN; `Go` en topbar con `aria-current="page"` solo en `/go`; Ruta/Lab no activos en `/go` | **OK** | HTTP + Playwright click ES↔EN; topbar `Go` `cur=page`; `go-compare-en.png` |
| C10 | Banner `.go-banner` en ruta | funcional/visual | Chromium 1440 + HTTP | Visible en `/es/ruta` y `/en/ruta`, texto localizado, CTA a `/{lang}/go`, borde rojo; click navega a `/go` | **OK** | Playwright: banner ES/EN visible y click a `/es/go`; `ruta-es.png` |
| C11 | CTA “Comparar con Go” en landing | funcional/visual | Chromium 1440 y 390 | Enlace `btn--ghost` a `/es/go` y `/en/go` en `.closing-band`; en 390 ambos CTA a ancho completo sin overflow | **OK** | Playwright 1440/390; en 390 ancho botones = ancho banda (358px); `home-es.png`, `home-en.png`, `home-full-es.png`, `home-mobile.png` |
| C12 | Cero errores consola/página/CSP/requests externos | seguridad | Chromium/HTTP | 0 errores de consola/página, 0 violaciones CSP, requests solo mismo origen, allowlist de 4 enlaces | **OK** | Playwright en todas las rutas `/go` y regresión; HTTP 136/136 + 1687/1687 |
| C13 | Regresión web v2 | funcional/visual | Chromium 1440/390 | Landing/hero video real, fuentes, ruta/banner/`.is-done`, lección por pasos, media video ownership, lab 7 presets, 404 y CTA móvil siguen OK | **OK** | Playwright regresión **19/19 OK**; `home-es.png`, `ruta-es.png`, `leccion-ownership-media.png`, `lab-ejecutando.png`, `404-es.png` |

**Incidencias v2.1**: ninguna (0 bloqueantes, 0 mayores, 0 menores, 0 cosméticas).

## Matriz de pruebas v2.0.0

| ID | Caso | Tipo | Entorno | Esperado | Resultado | Evidencia |
|----|------|------|---------|----------|-----------|-----------|
| E1 | Build y validación completa | humo | local | `validate all` verde, binario/wasm generados | **OK** | 56 Blood + 21 Node, lint 0, build; `check-wasm` 9/9 |
| E2 | CLI, arranque y `/healthz` | humo | local | `--version` 2.0.0/`--help`, puerto inválido 1, healthz `ok\n` | **OK** | comandos de la sección anterior |
| E3 | Docker build + contenedor | despliegue | Docker 29 | Imagen construida, `healthy`, no-root, medios 200, Playwright OK | **OK** | imagen `158280845` bytes; `healthy`, `uid=10001`; 6/6 Playwright; footer `v2.0.0` |
| H1 | Rutas y redirecciones | contrato | HTTP | `/`→`/es/`, `/es`→`/es/`, `/en`→`/en/`; home/map/lab/lesson/404 con `data-page` correcto | **OK** | sonda HTTP 1687 OK |
| H2 | Cabeceras de seguridad y cache | seguridad | HTTP | CSP con `media-src 'self'` y `'wasm-unsafe-eval'`, nosniff, Referrer, Permissions, cache HTML `no-store`/assets `no-cache` en todas las respuestas | **OK** | sonda HTTP en HTML, redirects, 404, 405, assets, healthz |
| H3 | Métodos, traversal, favicon y asset ausente | límites/seguridad | HTTP | POST/PUT/DELETE/OPTIONS → 405 con `Allow: GET, HEAD`; traversal → 400/403/404; asset ausente → 404; favicon 302 | **OK** | sonda HTTP |
| H4 | Assets anidados y MIME | contrato | HTTP | 5 fuentes `font/woff2`; 13 medios `video/mp4` o `image/jpeg`; JSON `application/json`; wasm `application/wasm`; CSS/JS/SVG correctos | **OK** | sonda HTTP; `web/assets/media/` contiene exactamente 13 archivos |
| H5 | 13 medios Bloodshot reales | visual/datos | HTTP + revisión visual | Todos 200, no vacíos, sin placeholders ni imágenes de referencia | **OK** | 13/13 200; ffprobe de MP4 y dimensiones JPG; hoja de contacto revisada |
| H6 | Enlaces externos y recursos remotos | seguridad | HTTP + Chromium | Solo allowlist (`blood-lang.org`, `anomalyco/blood`, `keiberup.dev`, repo), `rel/target` seguros; 0 requests externos; sin `eval`/`innerHTML`/`@import` | **OK** | sonda HTTP + Playwright (todos los requests al mismo origen) |
| H7 | i18n ES/EN y labels | contrato | HTTP + Chromium | `data-label-*` completos ES/EN, títulos/descripciones únicos en 34 páginas, contenido localizado | **OK** | sonda HTTP; `home-en.png`, `404-es.png` |
| H8 | Selector de idioma conserva ruta | funcional | HTTP + Chromium | home/ruta/lección/lab/404 → equivalente en el otro idioma; `aria-current` correcto | **OK** | i18n Playwright 19/19 (clic ES↔EN en las 5 rutas) |
| V1 | Landing hero y estructura | visual | Chromium 1440 | Hero con video `hero-loop.mp4` (1280×720, 16:9), poster local, autoplay muted loop playsinline, `readyState=4`, reproduciendo; fuentes Anton/Plex cargadas; negro `#050505` y rojo `#dc1f3a`; 3 bandas + 4 niveles + cierre | **OK** | Playwright (video `currentTime` avanza, fuentes `loaded`); `home-es.png`, `home-en.png`, `home-full-es.png` |
| V2 | Comparación con referencias Blood | visual | Chromium + referencias | Identidad Blood cinematográfica alineada con las referencias de diseño del proyecto | **OK** | revisión de capturas y HTML/CSS de referencias de diseño; paleta/Anton/Plex/markers coinciden |
| V3 | Medios en lecciones | visual | Chromium 1440 | `figure.media--video`/`still` con `figcaption`, poster/source locales; video de ownership reproduciendo `readyState>=2`, muted/loop/autoplay | **OK** | `/es/ownership`: `memory-loop.mp4` 1280×720; `leccion-ownership-media.png`; 12 figuras en 12 lecciones (6 ES + 6 EN) |
| V4 | Responsive 390/768/1280/1440 | visual | Chromium | Sin desbordes horizontales en home, home EN, ruta, lección, ownership, lab y 404 en 4 anchos | **OK** | 28/28 comprobaciones `scrollWidth <= innerWidth + 1`; `home-mobile.png`, `leccion-mobile.png`, `lab-mobile.png` |
| V5 | Contraste AA de tokens | accesibilidad | Chromium | Textos/superficies, estados y sintaxis ≥ 4.5:1 | **OK** | 21/21 pares OK; `--syntax-comment` ahora `var(--color-muted)` `#a9a59f`: comentario/panel `#0e0e0e` 7.88, /ink-2 `#0a0a0a` 8.08 y /ink `#050505` 8.32; bone/ink 15.61, muted/ink 8.32, faint/panel 5.41, blood-bright/ink 6.31, white/blood 4.88 |
| V6 | `prefers-reduced-motion` | accesibilidad | Chromium | Video pausado y sin `autoplay`/`data-motion="reduced"`; reveal visible directo; scroll/transiciones ~0 | **OK** | Playwright `reducedMotion:'reduce'` en `/es/` |
| V7 | 404 localizada ES/EN | límites | Chromium | 404, `data-page="notfound"`, topbar/footer, mensaje y enlace a inicio localizados | **OK** | `404-es.png`; `/en/no-existe` con labels EN |
| V8 | Estado activo de topbar | visual/a11y | Chromium | Ruta/Lab marcan `aria-current="page"` y línea roja en su página; ninguna en home/lección | **OK** (I3 resuelta) | Playwright en `/es/` `/es/ruta` `/es/lab` `/es/syntax` `/en/ruta` `/en/lab` `/en/syntax`; `ruta-es.png`, `lab-ejecutando.png` |
| V9 | Póster del laboratorio (`lab-poster.jpg`) | visual | Chromium 1440/390 | Figura `.lab__poster` referencia el medio local, carga 1280×800 y se oculta en móvil sin desborde | **OK** (I4 resuelta) | `[data-lab]` figure visible en desktop (`naturalWidth=1280`), oculta por CSS en 390; `lab-ejecutando.png`, `lab-error.png` |
| A1 | Lección por etapas (solo paso activo) | funcional | Chromium 1440 | 7 pasos en DOM, solo 1 visible; rail 7 botones, `aria-current="step"`, `progress`, prev/next, finish oculto hasta el final | **OK** | Playwright (36/36) en `/es/syntax`; `leccion-syntax-paso1.png`, `leccion-syntax-paso2.png` |
| A2 | Navegación, URL/hash y teclado | funcional/accesibilidad | Chromium 1440 | Siguiente/Anterior y rail actualizan paso, `?paso=N`, `history.replaceState`, `#paso-N`; flechas ←/→; Enter en botones; skip-link visible y `#main` | **OK** | Playwright: `?paso=2`, recarga conserva paso, `#paso-3`, flechas, skip-link |
| A3 | Progreso v2 y persistencia | funcional | Chromium 1440 | `bloody-manual:progress:v2` = `{sections,steps}`; `steps.syntax=2` al navegar; finish guarda `sections.syntax=true` y `steps=7`; mapa marca `.is-done`; JSON corrupto se ignora | **OK** | Playwright + `/es/ruta` con `.lesson-row.is-done` |
| A4 | Bloques de código en lecciones | funcional | Chromium 1440 | Copiar por bloque (independiente, feedback y restauración); botón Abrir en laboratorio guarda el snippet correcto; sin `<textarea>`, editor, worker ni ejecución inline | **OK** | Playwright en `/es/syntax` (copiar 2 bloques distintos); `bad.workers=0` en lecciones |
| L1 | Laboratorio y 7 presets | funcional | Chromium 1440 | 7 presets con título ES/EN, `aria-pressed`, activo único, editor cargado, reset al preset | **OK** | Playwright: los 7 cargan, activan y ejecutan con `summary: 1 passed, 0 failed`; `lab-ejecutando.png` |
| L2 | Ejecución válida/error/reset/copia/atajos | funcional | Chromium 1440 | `is-ok` con salida `dbg`/`ok`/`summary`; error de sintaxis `.is-error`; reset restaura código+placeholder; copiar feedback; `Ctrl/Cmd+Enter` | **OK** | Playwright; `lab-ejecutando.png`, `lab-error.png` |
| L3 | Editor: highlight, gutter, líneas | funcional | Chromium 1440 | Overlay de tokens conserva el texto; gutter/líneas/contador se actualizan; tokens keyword/type/string/number/function/comment | **OK** | Playwright con código multilínea; 9 líneas / gutter 1..9; tokens presentes |
| L4 | Borrador del lab (`lab-draft:v2`) | funcional | Chromium 1440 | Edición persiste con `lang` del sitio; recarga en el mismo idioma carga borrador; draft de otro idioma/corrupto se ignora; reset usa código base | **OK** (I2 resuelta) | Playwright: draft ES `{lang:"es"}`, guard en `/en/lab`, vuelta ES; `{roto` ignorado |
| L5 | Abrir en laboratorio desde lección | funcional | Chromium 1440 | Guarda `{code,title,lang}` (idioma de sitio) en `bloody-manual:lab-draft:v2`; lab carga borrador (sin preset activo), ejecuta y reset restaura | **OK** | Playwright desde `/es/syntax?paso=6` (bloque `bloodrun`), draft `lang:"es"`, ejecución `ok sintaxis y operadores` |
| L6 | Timeout 5 s y wasm ausente | límites | Chromium 1440 | `.is-running` + botón ocupado; a los 5 s `.is-error` con “Tiempo de ejecución agotado”; worker se recrea y siguiente ejecución OK; wasm ausente error claro sin `pageerror` | **OK** | Playwright con worker de ruta que no responde y ruta wasm abortada |
| L7 | Worker/wasm solo en lab | seguridad | Chromium 1440 | Lab crea worker y pide wasm solo al ejecutar; lecciones 0 workers; requests mismo origen; sin violaciones CSP | **OK** | Playwright `workers` en lab vs lecciones; `bad.req` solo `127.0.0.1:18080` |
| L8 | Lab i18n ES/EN y ruta | funcional | Chromium 1440 | `/es/lab`↔`/en/lab` conserva ruta, labels y preset localizados; draft de otro idioma no contamina | **OK** (I2 resuelta) | ES→EN: `Basic sum`, preset 0 activo, `lang:"en"`; EN→ES: `Suma básica`, preset 0 activo |
| D1 | Docker real | despliegue | Docker 29 | Imagen v2-qa (v2.0.0), contenedor healthy, no-root, medios 200, Playwright | **OK** | `bloody-manual:v2-qa` 158 MB; build 42 s tras reintento; 6/6 Playwright contra `:18081` |
| F1 | Firefox de escritorio | cross-browser | Firefox | Flujo principal y visual equivalentes | **NO PROBADO** | Firefox no instalado en el entorno (reserva declarada) |

## Checklist de interfaz

- [x] Regiones y jerarquía claras: hero + manifiesto + bandas + preview de ruta + cierre;
      mapa por niveles; stage con rail; lab en 3 columnas con póster; 404 con topbar/footer.
- [x] Identidad Blood: negro `#050505`/`#0a0a0a`, rojo `#dc1f3a`, Anton + IBM Plex Mono,
      display gigante, marcadores y halftone/grid; sin look dashboard ni radios blandos.
- [x] Hero con video Bloodshot real (`readyState=4`, muteado, loop, 16:9 sin deformar) y
      fuentes locales cargadas; sin fuentes ni medios remotos.
- [x] Lecciones con `figure.media` (video/still + caption), solo paso activo, sin editor ni
      ejecución inline; lab dedicado con póster, presets, highlight/gutter, consola y estados.
- [x] Responsive sin desbordes en 390/768/1280/1440; capturas móviles de home, lección y lab.
- [x] Estados vacío/carga/error/éxito del lab (incluido timeout 5 s y wasm ausente), copiar con
      feedback y restauración, progreso v2 y `.is-done` en el mapa.
- [x] Movimiento reducido pausa videos, retira autoplay y elimina transiciones/scroll suave.
- [x] Contraste AA: 21/21 pares ≥ 4.5:1; comentarios del editor ahora usan
      `var(--color-muted)` (`7.88:1` sobre panel `#0e0e0e`, `8.08:1` sobre ink-2 `#0a0a0a` y
      `8.32:1` sobre ink `#050505`).
- [x] Estado activo de navegación en topbar (Ruta/Lab): `aria-current="page"` y línea roja;
      ninguna marca en home/lección.
- [x] Comparador Go ↔ Blood: 14 casos/anchors con grid 2 columnas en desktop y stack en
      móvil/tablet, 14 Go + 12 Blood + 2 bloodrun, 28 Copiar + 14 Abrir en laboratorio,
      índice activo 14/14, i18n, banner de ruta y CTA de landing (móvil a ancho completo).
- [x] Syntax highlighting de codeblocks estáticos (PR #40): spans `.tok` coloreados en
      blood/bloodrun/go/sh/c/asm/js sobre `/es/install`, `/es/syntax`, `/en/syntax`,
      `/es/go`, `/en/go`, `/es/asm`, `/en/asm` y editor `/es/lab`; `text/plain` plano;
      `textContent` exacto frente a SSR; Copiar y Abrir en laboratorio conservan source exacto.
- [x] 17 capturas PNG reales en `docs/screenshots/` (13 v2.0 + 4 v2.1 Go), todas < 400 KB,
      nombres exactos; 10 refrescadas tras PR #40 por mostrar código, `leccion-ownership-media`
      sin codeblocks intacta; capturas v1 obsoletas eliminadas.

## Capturas

Capturas reales de Chromium 161 sobre el servidor real (`docs/screenshots/`): **17 PNG**
(13 v2.0 + 4 v2.1 Go), optimizadas y todas < 400 KB. Tras el fix de highlighting de PR #40
se refrescaron las 10 que muestran código; las 7 sin codeblocks no se tocaron.

| Archivo | Dimensiones | Peso | Descripción |
|---------|-------------|------|-------------|
| [home-es.png](screenshots/home-es.png) | 1440×1000 | 162 KB | Landing ES: hero con video Bloodshot, topbar con Go y CTA |
| [home-en.png](screenshots/home-en.png) | 1440×1000 | 164 KB | Landing EN |
| [home-full-es.png](screenshots/home-full-es.png) | 1440×4484 | 350 KB | Landing ES completa (manifiesto, 3 bandas, ruta y cierre con CTA “Comparar con Go”) |
| [home-mobile.png](screenshots/home-mobile.png) | 390×844 | 35 KB | Landing móvil: cierre con CTA “Abrir el laboratorio” y “Comparar con Go” a ancho completo |
| [ruta-es.png](screenshots/ruta-es.png) | 1440×3241 | 303 KB | Mapa completo con `.go-banner`, 4 niveles, 16 filas y Ruta activa en topbar |
| [leccion-syntax-paso1.png](screenshots/leccion-syntax-paso1.png) | 1440×1000 | 328 KB | Lección `syntax` paso 1/7 con código Blood resaltado en tokens |
| [leccion-syntax-paso2.png](screenshots/leccion-syntax-paso2.png) | 1440×1000 | 310 KB | Misma lección, paso 2/7 (solo el paso activo visible) |
| [leccion-ownership-media.png](screenshots/leccion-ownership-media.png) | 1440×1000 | 188 KB | Ownership con `figure.media--video` y caption (sin codeblocks; intacta) |
| [leccion-mobile.png](screenshots/leccion-mobile.png) | 390×844 | 91 KB | Lección por pasos en móvil con bloque resaltado |
| [lab-ejecutando.png](screenshots/lab-ejecutando.png) | 1440×1000 | 264 KB | Lab ES ejecutado con póster, preset, tokens, consola `OK` y Lab activo |
| [lab-error.png](screenshots/lab-error.png) | 1440×1000 | 251 KB | Lab con error de sintaxis controlado y póster visible |
| [lab-mobile.png](screenshots/lab-mobile.png) | 390×844 | 78 KB | Lab en móvil con estado `CORRECTO` (póster oculto por CSS) |
| [404-es.png](screenshots/404-es.png) | 1440×1000 | 227 KB | 404 localizada en español (sin codeblocks; intacta) |
| [go-compare-es.png](screenshots/go-compare-es.png) | 1440×1000 | 262 KB | Comparador ES 1440: índice y caso 01 con Go/Blood resaltados |
| [go-compare-en.png](screenshots/go-compare-en.png) | 1440×1000 | 260 KB | Comparador EN 1440: índice y caso 01 con código resaltado |
| [go-compare-detail.png](screenshots/go-compare-detail.png) | 1440×1000 | 270 KB | Detalle 1440 del caso 13 “Genéricos y traits” con columnas Go/Blood resaltadas, notas y veredicto |
| [go-compare-mobile.png](screenshots/go-compare-mobile.png) | 390×844 | 59 KB | Comparador ES en móvil: caso 01 apilado con Go/Blood resaltados |

## Incidencias

| ID | Severidad | Descripción | Estado | PR/enlace |
|----|-----------|-------------|--------|-----------|
| I1 | **menor** (resuelta) | `--syntax-comment` era `#7c7771` (4.35:1 sobre editor). Ahora es `var(--color-muted)` `#a9a59f`: **7.88:1** sobre `#0e0e0e`, **8.08:1** sobre `#0a0a0a` y **8.32:1** sobre `#050505`. | **resuelta y revalidada** | PR #29 (`9b8b2f8`) |
| I2 | **menor** (resuelta) | El draft del lab guarda `lang` del sitio (`es`/`en`), `sanitizeLabDraft` valida valores y `applyDraftOrFirst` solo lo aplica si `draft.lang === siteLang`; al cambiar `/es/lab`→`/en/lab` se ignora el draft ES y carga el preset 0 localizado (`Basic sum`, activo, `lang:"en"`). | **resuelta y revalidada** | PR #29 (`9b8b2f8`) |
| I3 | **cosmética** (resuelta) | `render_shell` marca `aria-current="page"` en Ruta (mapa) y Laboratorio (lab), con estado activo rojo en CSS; home/lección no marcan ninguno. | **resuelta y revalidada** | PR #28 (`23a2f49`) |
| I4 | **cosmética** (resuelta) | `render_lab` incluye `<figure class="lab__poster" aria-hidden="true"><img src="/assets/media/lab-poster.jpg" alt="" loading="lazy">` con estilos; visible/cargado en escritorio (1280×800) y oculto en móvil. | **resuelta y revalidada** | PR #28 (`23a2f49`) |

| UX1 | **UX** (resuelta) | Los codeblocks estáticos de lecciones y comparador se renderizaban como texto plano sin resaltado. PR #40 los tokeniza de forma lossless en spans `.tok tok--*` (Blood/Bloodrun, Go, shell, C, JS, ASM, JSON) reutilizando `--syntax-*`, deja `text`/`plain` sin spans y conserva source exacto para Copiar y Abrir en laboratorio. | **resuelta y revalidada** | PR #40 (`c9a5efe`) |

No quedan incidencias abiertas.

### Evidencia de revalidación UX1 / v2.1.1

- **Spans y colores**: en `/es/install` los 6 codeblocks (5 `sh` + 1 `blood` Package) tienen
  spans `.tok` coloreados; `/es/syntax` (3 blood + 1 bloodrun + 1 text) y `/en/syntax`
  (11 blood + 1 bloodrun + 1 text) resaltan todo menos `text`; `/es/go` y `/en/go` tienen
  14 Go + 12 blood + 2 bloodrun con 7 clases de token; `/en/asm` resalta asm, c, js, sh y
  blood; `text`/`plain` tienen 0 spans. `/es/lab` mantiene overlay `.tok` exacto.
- **Lossless**: para las 7 rutas, `textContent` de cada `pre > code` tras el resaltado es
  idéntico al HTML SSR sin JS (mismos espacios, tabuladores y saltos); mismas clases
  `language-*` y mismo número de bloques.
- **Contraste**: paleta computada exacta (`keyword` `#ff4d66`, `type` `#e3e1dd`, `string`
  `#cdb886`, `number` `#ff8fa0`, `comment` `#a9a59f`, `function` `#f4f2ee`, `operator`
  `#a9a59f`) y ratios sobre `#0a0a0a` 6.13 / 15.16 / 10.18 / 9.13 / 8.08 / 17.71 / 8.08,
  todos ≥ 4.5.
- **Copiar / laboratorio**: Copiar en `sh`, `blood`, `bloodrun`, `text`, `go`, `c`, `asm` y
  `js` devuelve el source exacto con feedback localizado; Abrir en laboratorio desde
  `/es/syntax?paso=6` guarda draft exacto `lang:"es"`, el editor lo carga sin cambios y
  ejecuta `ok sintaxis y operadores` + `summary: 1 passed, 0 failed`.

- **I1**: en `/es/lab` con un comentario `// comentario de contraste`, el token computa
  `rgb(169, 165, 159)` (`--color-muted #a9a59f`) sobre editor `rgb(14, 14, 14)`; contraste
  7.88:1 sobre `#0e0e0e` (8.08:1 sobre `#0a0a0a` y 8.32:1 sobre `#050505`) ≥ 4.5.
  `--syntax-comment` resuelve a `var(--color-muted)`.
- **I2**: `/es/lab` guarda `{"title":"Suma básica","lang":"es"}`; al navegar a `/en/lab` se
  ignora y se carga preset 0 `Basic sum` (`aria-pressed=true`, `status=Ready`, draft
  `{"title":"Basic sum","lang":"en"}`); al volver a `/es/lab` carga `Suma básica`; un draft
  del mismo idioma se respeta y uno de otro idioma se ignora.
- **I3**: en `/es/ruta` y `/en/ruta` el enlace Ruta tiene `aria-current="page"` y borde
  `rgb(220, 31, 58)` (otro sin `aria-current`); en `/es/lab` y `/en/lab` ocurre lo mismo con
  Laboratorio; en `/es/`, `/es/syntax`, `/en/syntax` ambos sin `aria-current` y borde
  transparente.
- **I4**: `/es/lab` 1440 contiene `.lab__poster img[src="/assets/media/lab-poster.jpg"]`,
  `complete`, `naturalWidth=1280`, `naturalHeight=800`, visible, `aria-hidden="true"`,
  `alt=""`; en 390 el póster es `display:none`, sin desborde; `lab-ejecutando.png` y
  `lab-error.png` lo muestran.
- **Versión**: footer `v2.0.0 · MIT` y CLI `bloody-manual 2.0.0`; `validate all` 56 Blood +
  21 JS en verde; Docker reconstruido sobre el código final (158 MB) y Playwright 6/6.

## Resultados por release

### v2.0.0 — QA de rediseño y revalidación (2026-12-27)

- Validación automática: **verde** (`validate all`: 56 Blood + 21 JS, lint 0, build;
  `check-wasm` 9/9).
- Sonda HTTP/seguridad: **1687/1687 OK**; recursos, cabeceras, MIME y rutas completos.
- Chromium 161: **233 OK / 0 FALLA** (revalidación I1–I4 22/22, visual 103/103, etapas 36/36,
  lab 47/47, i18n 19/19, Docker 6/6); 13 capturas reales (< 400 KB) con nombres exactos.
- Docker: imagen `bloody-manual:v2-qa` v2.0.0 construida (158 MB), contenedor `healthy`,
  no-root, 13/13 medios 200 y Playwright 6/6 OK.
- Incidencias: **I1, I2, I3 e I4 resueltas** en PR #28/#29 y revalidadas; **0 abiertas**.
- Reservas: **Firefox no disponible** en el entorno (F1 NO PROBADO); única reserva del
  veredicto.
- **Veredicto QA: APTO CON RESERVAS** para v2.0.0: flujo principal, medios Bloodshot, etapas,
  laboratorio, seguridad, responsive, accesibilidad (incluido contraste de comentarios),
  i18n y Docker verificados en Chromium 161; única reserva pendiente: ejecutar la matriz en
  Firefox cuando haya binario disponible.

### v2.1.0 — Comparador Go ↔ Blood (2026-12-27)

- Validación automática: **verde** (`validate all`: **60/60** pruebas Blood + **25/25**
  pruebas Node, lint 0, build; `check-wasm` 9/9). Binario/footer actuales `2.0.0`; bump de
  versión a `v2.1.0` pendiente de docs/release (fuera del alcance de QA).
- Sonda HTTP v2.1: **136/136 OK** (`/es/go`, `/en/go`, 14 casos/anchors, counts, topbar,
  language switch, CTA/banner, 405/traversal) + regresión HTTP v2 **1687/1687 OK**.
- Chromium 161: **52/52 OK** en Go ↔ Blood (14 casos, grid 2col 1440/1280 y stack 768/390,
  contraste/legibilidad, 28 Copiar + 14 Abrir lab = 42 controles, copy, draft desde `/go`,
  índice click+scroll 14/14 a 1440 y 390, i18n, topbar, banner, CTA móvil, 0 errores/CSP/
  requests externos) + **19/19 OK** en regresión web v2 = **71/71 OK**. Extra: click asentado
  14/14 en ambos anchos.
- Capturas: **17 PNG** reales (< 400 KB) — 13 v2.0 regeneradas/actualizadas (4 de ellas por
  CTA/banner) + 4 nuevas de Go (`go-compare-es.png`, `go-compare-en.png`,
  `go-compare-detail.png`, `go-compare-mobile.png`).
- Incidencias: **0 bloqueantes, 0 mayores, 0 menores, 0 cosméticas**; sin incidencias abiertas.
- Reservas: **Firefox no disponible** en el entorno (NO PROBADO), única reserva real.
- **Veredicto QA: APTO CON RESERVAS** para v2.1.0: comparador Go ↔ Blood, i18n, accesibilidad,
  responsive, seguridad, CTA/banner y regresión v2 verificados en Chromium 161; única reserva
  pendiente: ejecutar la matriz en Firefox cuando haya binario disponible.

### v2.1.1 — Syntax highlighting de codeblocks estáticos (2026-12-27)

- Validación automática: **verde** (`validate all`: **60/60** pruebas Blood + **28/28**
  pruebas Node, lint 0, build; `check-wasm` 9/9). Binario/footer actuales `2.1.0`; bump a
  `v2.1.1` pendiente de docs/release.
- Chromium 161: **136/136 OK** en highlighting (spans `.tok` en blood/bloodrun/go/sh/c/asm/js,
  `text/plain` sin spans, `textContent` exacto vs SSR, paleta/contraste ≥ 4.5, Copiar y
  Abrir en laboratorio exactos, editor lab, pasos, 390/1440 sin overflow, 0 errores/CSP/
  requests externos) + **19/19 OK** en regresión rápida = **155/155 OK**.
- Capturas: **17 PNG** reales (< 400 KB) coherentes; 10 refrescadas por mostrar código
  (7 mínimas: `go-compare-es/en/detail/mobile`, `leccion-syntax-paso1/2`, `leccion-mobile`;
  más `lab-ejecutando/error/mobile`); `leccion-ownership-media` y las 6 sin codeblocks se
  mantuvieron intactas.
- Incidencias: **UX1 resuelta** en PR #40 y revalidada; **0 abiertas** (0 bloqueantes, 0
  mayores, 0 menores, 0 cosméticas).
- Reservas: **Firefox no disponible** en el entorno (NO PROBADO), única reserva real.
- **Veredicto QA: APTO CON RESERVAS** para v2.1.1: highlighting de codeblocks estáticos,
  losslessness, copiar/Abrir en laboratorio, contraste, responsive y regresión v2.1
  verificados en Chromium 161; única reserva pendiente: matriz en Firefox cuando haya
  binario disponible.
