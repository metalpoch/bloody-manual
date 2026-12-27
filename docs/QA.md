# Plan de QA — bloody-manual

> Configuración: `odd.config.json` → `qa`. Resultados reales de la **QA v2** (rediseño
> visual/etapa/lab/Bloodshot/Docker) y su **revalidación post-fixes** sobre `dev` `0763c18`
> (merge de PR #28 y PR #29; rama `docs/qa-v2`, worktree `mbqa`). Fecha: **2026-12-27**.

## Validación automática

```sh
TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all
```

Resultado real: **verde** (check, test, lint y build ejecutados; nada omitido).

| Comando | Definición en `odd.config.json` | Resultado |
|---------|----------------------------------|-----------|
| check | `blood check` | OK (`ok: check`) |
| test | `./scripts/test.sh` | OK: **56/56** pruebas Blood + **21/21** pruebas Node |
| lint | `blood lint` | OK (`0 lint findings`) |
| build | `./scripts/build.sh` | OK: `target/bloody-manual` (`2.0.0`) y `web/assets/playground.wasm` regenerados |

Otras comprobaciones ejecutadas:

```sh
node engine/check-wasm.mjs          # 9/9 ok (sin imports, ABI blood_run, errores, límite)
./target/bloody-manual --version    # bloody-manual 2.0.0
./target/bloody-manual --help       # ayuda y salida 0
./target/bloody-manual --port 0     # salida 1 + error en stderr
./target/bloody-manual --port 18080 # servidor real en 127.0.0.1:18080
curl -si http://127.0.0.1:18080/healthz # 200 text/plain; charset=utf-8, cuerpo "ok\n"
```

- **Sonda HTTP/seguridad**: **1687/1687 OK**. Cubre redirecciones, `/es/` y `/en/`, mapa,
  lab, 32 lecciones, 404 (`/es/no-existe`, `/en/no-existe`, `/ruta`, `/lab`), assets anidados
  (5 fuentes `woff2`, 13 medios, `lab-presets.json`, wasm, CSS/JS/SVG), MIME, Content-Type,
  cache, CSP (`media-src 'self'`, `'wasm-unsafe-eval'`), nosniff/Referrer/Permissions, métodos
  no permitidos (405 + `Allow`), path traversal, favicon, healthz, labels ES/EN, ausencia de
  `<textarea>`/editor/run en lecciones, allowlist de 4 enlaces externos y footer `v2.0.0 · MIT`.
- **Navegador real**: Chromium 161 del entorno (Playwright del entorno;
  `NODE_PATH=$(npm root -g)` y navegador en `$HOME/.cache/ms-playwright` o Chromium del
  sistema), viewports `1440x1000`,
  `1280x900`, `768x1024` y `390x844`:
  - revalidación focalizada I1–I4: **22/22 OK**;
  - visual/landing/video/fuentes/responsive/404/reduced-motion: **103/103 OK**;
  - aprendizaje por etapas: **36/36 OK**;
  - laboratorio dedicado: **47/47 OK**;
  - routing/i18n/labels/skip-link: **19/19 OK**;
  - Docker (contenedor): **6/6 OK**.
  - Total aserciones Chromium: **233 OK / 0 FALLA**.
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
- **Servidor**: `./target/bloody-manual --port 18080` (binario real v2.0.0) y contenedor
  `bloody-manual:v2-qa` en `127.0.0.1:18081`.
- **Navegador**: Chromium 161 headless real (Playwright). **Firefox NO PROBADO**: no hay
  binario de Firefox instalado en el entorno (`which firefox` vacío); queda como reserva.
- **Referencias visuales**: se consultaron las referencias de diseño del proyecto (ver
  `odd.config.json` → `design.references`: fondos `#090909`/`#0a0a0a`, Anton + IBM Plex
  Mono, acento rojo y gota) y se comparó cualitativamente con las capturas: la v2 usa
  `#050505`/`#0a0a0a`, Anton + IBM Plex Mono, `#dc1f3a`, display gigante, marcadores rojos
  y bandas con medios Bloodshot; identidad alineada sin copiar contenido ni recursos
  remotos.
- **Versión**: binario, footer y manifiestos ya reportan **`2.0.0`** (PR #26 de release
  fusionado en `dev`); la revalidación se ejecutó sobre `dev` `0763c18` con fixes #28/#29.

## Matriz de pruebas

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
- [x] 13 capturas PNG reales en `docs/screenshots/` con los nombres exactos solicitados,
      todas < 400 KB; capturas v1 obsoletas eliminadas.

## Capturas

Capturas reales de Chromium 161 sobre el servidor real (`docs/screenshots/`), regeneradas
tras los fixes #28/#29 y optimizadas:

| Archivo | Dimensiones | Peso | Descripción |
|---------|-------------|------|-------------|
| [home-es.png](screenshots/home-es.png) | 1440×1000 | 163 KB | Landing ES: hero con video Bloodshot, Anton, negro/rojo y CTAs |
| [home-en.png](screenshots/home-en.png) | 1440×1000 | 164 KB | Landing EN |
| [home-full-es.png](screenshots/home-full-es.png) | 1440×4484 | 357 KB | Landing ES completa (manifiesto, 3 bandas, ruta y cierre) |
| [home-mobile.png](screenshots/home-mobile.png) | 390×844 | 133 KB | Landing ES en móvil |
| [ruta-es.png](screenshots/ruta-es.png) | 1440×3150 | 301 KB | Mapa completo: 4 niveles, 16 filas y Ruta activa en topbar |
| [leccion-syntax-paso1.png](screenshots/leccion-syntax-paso1.png) | 1440×1000 | 324 KB | Lección `syntax` paso 1/7 con rail y bloque de código |
| [leccion-syntax-paso2.png](screenshots/leccion-syntax-paso2.png) | 1440×1000 | 310 KB | Mismo lección, paso 2/7 (solo el paso activo visible) |
| [leccion-ownership-media.png](screenshots/leccion-ownership-media.png) | 1440×1000 | 188 KB | Ownership con `figure.media--video` y caption |
| [leccion-mobile.png](screenshots/leccion-mobile.png) | 390×844 | 91 KB | Lección por pasos en móvil |
| [lab-ejecutando.png](screenshots/lab-ejecutando.png) | 1440×1000 | 264 KB | Lab ES ejecutado con póster, preset, consola `OK` y Lab activo |
| [lab-error.png](screenshots/lab-error.png) | 1440×1000 | 251 KB | Lab con error de sintaxis controlado y póster visible |
| [lab-mobile.png](screenshots/lab-mobile.png) | 390×844 | 77 KB | Lab en móvil con estado `CORRECTO` (póster oculto por CSS) |
| [404-es.png](screenshots/404-es.png) | 1440×1000 | 227 KB | 404 localizada en español (footer `v2.0.0`) |

## Incidencias

| ID | Severidad | Descripción | Estado | PR/enlace |
|----|-----------|-------------|--------|-----------|
| I1 | **menor** (resuelta) | `--syntax-comment` era `#7c7771` (4.35:1 sobre editor). Ahora es `var(--color-muted)` `#a9a59f`: **7.88:1** sobre `#0e0e0e`, **8.08:1** sobre `#0a0a0a` y **8.32:1** sobre `#050505`. | **resuelta y revalidada** | PR #29 (`9b8b2f8`) |
| I2 | **menor** (resuelta) | El draft del lab guarda `lang` del sitio (`es`/`en`), `sanitizeLabDraft` valida valores y `applyDraftOrFirst` solo lo aplica si `draft.lang === siteLang`; al cambiar `/es/lab`→`/en/lab` se ignora el draft ES y carga el preset 0 localizado (`Basic sum`, activo, `lang:"en"`). | **resuelta y revalidada** | PR #29 (`9b8b2f8`) |
| I3 | **cosmética** (resuelta) | `render_shell` marca `aria-current="page"` en Ruta (mapa) y Laboratorio (lab), con estado activo rojo en CSS; home/lección no marcan ninguno. | **resuelta y revalidada** | PR #28 (`23a2f49`) |
| I4 | **cosmética** (resuelta) | `render_lab` incluye `<figure class="lab__poster" aria-hidden="true"><img src="/assets/media/lab-poster.jpg" alt="" loading="lazy">` con estilos; visible/cargado en escritorio (1280×800) y oculto en móvil. | **resuelta y revalidada** | PR #28 (`23a2f49`) |

No quedan incidencias abiertas.

### Evidencia de revalidación I1–I4 (22/22 OK)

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
