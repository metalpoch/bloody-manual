# Plan de QA — bloody-manual

> Configuración: `odd.config.json` → `qa`. Este documento registra el plan y los resultados
> reales de cada hito/release. Última ejecución: **2026-12-27** (worktree `mbqa`, rama
> `docs/qa-evidence`, sobre `dev` `9be48af`, v1.0.0).

## Validación automática

```sh
TMPDIR="$HOME/tmp/mbqa" ./scripts/odd.sh validate all
```

Resultado real: **verde** (check, test, lint y build ejecutados; no se omitió ningún comando).

| Comando | Definición en `odd.config.json` | Resultado |
|---------|----------------------------------|-----------|
| check | `blood check` | OK (`ok: check`) |
| test | `./scripts/test.sh` | OK: 48/48 pruebas Blood + 11/11 pruebas Node (`node --test web/tests/*.test.mjs`) |
| lint | `blood lint` | OK (`0 lint findings`) |
| build | `./scripts/build.sh` | OK: `target/bloody-manual` y `web/assets/playground.wasm` generados desde cero |

Comprobaciones adicionales ejecutadas:

```sh
node engine/check-wasm.mjs             # 9/9 ok (imports vacíos, ABI blood_run, errores, límite, buffer)
./target/bloody-manual --version       # bloody-manual 1.0.0
./target/bloody-manual --help          # ayuda y salida 0
./target/bloody-manual --port 0        # salida 1 y error en stderr (puerto inválido)
./target/bloody-manual --port 18080    # servidor real en 127.0.0.1:18080
curl -si http://127.0.0.1:18080/healthz # 200, text/plain; charset=utf-8, cuerpo "ok\n"
```

- Sonda HTTP real (Node `fetch`, sin modificar el repo): **954 comprobaciones OK, 0 FALLA**
  sobre redirecciones, 32 lecciones, home, 404, assets, cabeceras de seguridad, métodos no
  permitidos, path traversal y allowlist de enlaces.
- Navegador real: **Chromium 161** (`/home/poch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome`,
  Playwright en `NODE_PATH=/home/poch/.npm/_npx/e41f203b7505f1fb/node_modules`), sesiones
  nuevas con viewports `1440x1000`, `768x1024` y `390x844`. Resultado de la matriz Playwright:
  **475 OK, 3 FALLA**; las 3 fallas son las incidencias bloqueantes I1/I2 (playground). La UI,
  contenido y motor son idénticos entre `b0d03ba` y `9be48af` (solo cambia `APP_VERSION` y
  documentación); tras el rebase se repitieron `validate all`, la sonda HTTP (954/954 OK) y
  `check-wasm.mjs` (9/9 OK) sobre el binario `bloody-manual 1.0.0`.
- Los scripts auxiliares de QA se ejecutaron fuera del repo con `TMPDIR=$HOME/tmp/mbqa` porque
  `/tmp` estaba al 94 %; no se dejaron temporales en el repositorio.

## Entornos

- **Sistema**: Linux x86-64 local (desarrollo), Blood `0.0.24`, Node `v26.3.0`, Python 3.
- **Servidor**: binario real `./target/bloody-manual --port 18080` (directorio raíz del repo).
- **Navegador**: Chromium 161 headless real (Playwright). **Firefox NO PROBADO**: no hay
  binario de Firefox instalado en el entorno (`which firefox` no lo encuentra); queda como
  limitación declarada, no como aprobado.
- **Viewports**: escritorio `1440x1000`, tablet `768x1024`, móvil `390x844`.
- **Datos**: contenido `content/{es,en}` del repo (16 lecciones por idioma), almacenamiento
  local limpio entre casos; sin credenciales ni datos sensibles.

## Matriz de pruebas

| ID | Caso | Tipo | Entorno | Esperado | Resultado | Evidencia |
|----|------|------|---------|----------|-----------|-----------|
| E1 | Build y arranque desde cero | humo | local | `validate all` verde; binario y wasm generados | **OK** | sección anterior; `target/bloody-manual`, `web/assets/playground.wasm` |
| E2 | CLI `--help`, `--version`, `--port` inválido | límites | local | salida 0 / 0 / 1 con error legible | **OK** | comandos de la sección anterior |
| E3 | `/healthz` GET/HEAD | humo | HTTP | 200 `text/plain; charset=utf-8`, cuerpo `ok\n` | **OK** | `curl -si http://127.0.0.1:18080/healthz` |
| H1 | Redirecciones `/`, `/es`, `/en` | funcional | HTTP | 302 a `/es/` o `/<lang>/` | **OK** | sonda HTTP (954 OK) |
| H2 | Home ES y EN | funcional/visual | Chromium 1440/768/390 | 200, `data-page="home"`, `lang` correcto, sidebar 16, activo `overview`, labels traducidos, CTA y 16 tarjetas | **OK** | `docs/screenshots/home-es.png`, `home-en.png`, `tablet-home.png`, `mobile-home.png`, `mobile-home-en.png` |
| H3 | 16 lecciones ES + 16 EN | funcional/visual | Chromium + HTTP | 200, `data-page="lesson"`, slug y activo correctos, título/prosa, sidebar 16, sin `{{lang}}`, TOC rellenado por JS, pager anterior/siguiente, labels traducidos | **OK** (32/32) | navegación Playwright por las 32 rutas; `lesson-syntax-es.png`, `mobile-lesson.png`, `tablet-lesson.png` |
| H4 | 404 localizada (`/es/no-existe`, `/en/no-existe`, `/ruta-desconocida`) | límites | HTTP + Chromium | 404, `data-page="notfound"`, idioma correcto, enlace a inicio, sidebar 16 | **OK** | `docs/screenshots/notfound-es.png`; sonda HTTP |
| H5 | Cabeceras de seguridad | seguridad | HTTP | CSP, nosniff, Referrer-Policy, Permissions-Policy, Cache-Control en HTML/assets/healthz/404/405 | **OK** | sonda HTTP sobre 954 casos |
| H6 | Content-Type y cache de assets | contrato | HTTP | CSS `text/css`, JS `javascript`, SVG `image/svg+xml`, wasm `application/wasm`; estáticos `no-cache`, HTML `no-store` | **OK** | sonda HTTP |
| H7 | Métodos no permitidos, traversal y asset ausente | seguridad/límites | HTTP | POST/PUT/DELETE/OPTIONS → 405 con `Allow: GET, HEAD`; traversal → 404; asset inexistente → 404 localizado | **OK** | sonda HTTP |
| H8 | Enlaces externos y recursos remotos | seguridad | Chromium + HTTP | Todos los `<a href^="http">` en allowlist de `odd.config.json`; footer con `target="_blank"` y `rel="noopener noreferrer"`; 0 requests externos | **OK** | Playwright en home y 32 lecciones; sonda HTTP |
| H9 | CSP sin inline, sin eval, CSS sin remotos | seguridad | Chromium + HTTP | Sin `style=""`/scripts inline; `app.js`/`playground-worker.js` sin `eval`/`new Function`; CSS sin `@import` ni `url(http…)` | **OK** | asserts Playwright + inspección de assets servidos |
| L1 | Selector de idioma ES↔EN | funcional | Chromium | Home y lección cambian al mismo slug; `aria-current` correcto; labels traducidos | **OK** | Playwright en `/es/`→`/en/` y `/es/syntax`→`/en/syntax` (y vuelta) |
| N1 | Navegación por teclado y foco visible | accesibilidad | Chromium 1440 | Primer Tab muestra skip-link (`outline` sólido 2px), Enter va a `#main`; foco visible en nav/enlaces/botones; botones activan con Enter | **OK** | Playwright: 12 tabs + skip-link + toggle |
| N2 | Menú móvil off-canvas por teclado | accesibilidad/responsive | Chromium 390 | Enter abre (`aria-expanded`, label “Cerrar”, backdrop, foco al primer enlace), Escape cierra y devuelve foco al botón | **OK** | `docs/screenshots/mobile-nav-open.png` |
| P1 | Copiar código (clipboard) | funcional | Chromium 1440 | Botón `.code-copy` cambia a “Copiado”/`.is-copied` con `aria-live`, copia el texto exacto y se restaura | **OK** | Playwright en `/es/syntax` |
| P2 | Copiar con clipboard denegado (fallback) | límites | Chromium 1440 | Selecciona el código como fallback, sin errores ni ruptura de página | **OK** | Playwright con `navigator.clipboard.writeText` rechazando |
| P3 | Progreso y persistencia | funcional | Chromium 1440 | Marcar actualiza `aria-pressed`, texto `1 / 16`, `<progress value="1">`, `.is-done` y `localStorage`; recarga persiste; desmarcar vuelve a `0 / 16` | **OK** | Playwright en `/es/syntax` |
| P4 | `localStorage` corrupto | límites | Chromium 1440 | JSON roto se ignora sin errores y progreso queda `0 / 16` | **OK** | Playwright con `{roto` en `bloody-manual:progress:v1` |
| G1 | Playground válido en `/es/playground` y en lección | funcional | Chromium 1440/390 | Ejecutar produce salida con `ok` y `summary: 1 passed, 0 failed` | **FALLA (I1, I2)** | error CSP visible; `docs/screenshots/playground-error.png`, `playground-multiblock.png`; salida exacta en I1 |
| G2 | Aislamiento entre bloques `bloodrun` múltiples | funcional | Chromium 1440 | Cada botón/editor/salida actúa solo sobre su bloque | **FALLA (I2)** | `/es/playground` (2 bloques) y `/es/exercises` (5): clic en el primero ejecuta/actualiza el último |
| G3 | Código inválido en playground | límites | Chromium 1440 | Error de sintaxis controlado del motor sin colgar ni romper la página | **FALLA (I1)** | en producto el motor ni compila por CSP; diagnóstico con CSP parcheada da `error: line 3, col 1: expected expression` |
| G4 | Restablecer en playground | funcional | Chromium 1440 | Restablece editor y salida al placeholder del bloque pulsado | **FALLA (I2)** | en bloque único restaura; en multi-bloque Restablecer del primero resetea el último `var root` |
| G5 | Atajo Ctrl/Cmd+Enter | funcional | Chromium 1440 | Dispara ejecución del bloque activo | **FALLA (I1)** | el atajo dispara el worker (se ve estado de error), pero la ejecución falla por CSP; ver I1 |
| G6 | Límite de pasos | límites | Node + diagnóstico | Estado controlado sin trap | **OK** en motor Node (`check-wasm.mjs` 9/9); **NO PROBADO** en producto por I1; con CSP parcheada en cliente: `error: step limit exceeded` | `node engine/check-wasm.mjs`; diagnóstico Playwright |
| G7 | Timeout de ejecución (5 s) | límites | Chromium | Mensaje localizado y worker recreado | **NO PROBADO** | I1 impide llegar a una ejecución real; no se simuló espera del worker |
| G8 | `playground.wasm` ausente | límites | Chromium 1440 | Error claro y controlado, sin `pageerror` | **OK** | Playwright abortando `/assets/playground.wasm`: mensaje de error visible en `.playground.is-error` |
| G9 | Worker/recursos del playground | seguridad | Chromium | Solo mismo origen, pide `/assets/playground.wasm` y worker, sin `eval` | **OK** | requests registrados por Playwright; `docs/CONTRACTS.md` §5/§6 |
| V1 | Responsive escritorio 1440 | visual | Chromium 1440 | Sin desbordes (`scrollWidth <= innerWidth + 1`), jerarquía y estados legibles | **OK** (éxito de playground bloqueado por I1) | `home-es.png`, `home-en.png`, `lesson-syntax-es.png`, `notfound-es.png`, `playground-error.png` |
| V2 | Responsive tablet 768 y móvil 390 | visual | Chromium 768/390 | Sin desbordes, sidebar off-canvas, nav toggle visible, menú operable | **OK** | `tablet-home.png`, `tablet-lesson.png`, `mobile-home.png`, `mobile-home-en.png`, `mobile-lesson.png`, `mobile-nav-open.png`, `mobile-playground.png` |
| V3 | Contraste AA de tokens | accesibilidad | Chromium 1440 | ≥ 4.5:1 en texto/superficies y estados | **OK** | ratios calculados: texto/bg 17.93, muted/bg 8.26, faint/surface 5.29, accent-text/bg 6.59, blanco/acento 4.88, danger/bg 7.03, success/surface 8.77 |
| V4 | `prefers-reduced-motion` | accesibilidad | Chromium 1440 | `scroll-behavior: auto` y transiciones ~0 | **OK** | Playwright con `reducedMotion: 'reduce'` |
| V5 | Firefox de escritorio | cross-browser | Firefox | Flujo principal y visual equivalentes | **NO PROBADO** | Firefox no está instalado en el entorno (limitación declarada) |

## Checklist de interfaz

- [x] Regiones delimitadas y títulos legibles (header, sidebar, contenido, TOC, footer).
- [x] Sin desbordes/truncados en 1440×1000, 768×1024 y 390×844 (incluido menú abierto).
- [ ] Estados vacío/error/carga correctos: placeholder, carga y error de wasm ausente/CSP se
      muestran controlados; **el estado de éxito del playground no es verificable por I1** y
      los estados multi-bloque están afectados por I2.
- [x] Colores/contraste según `docs/DESIGN.md` (ratios AA medidos); foco visible y
      movimiento reducido respetados.
- [ ] Captura de éxito del playground (`playground-success.png`) no generada: el estado es
      irrealizable en el producto actual por I1; no se fabrican capturas de estados no
      reproducibles. Resto de capturas reales guardadas y referenciadas.

## Capturas

Todas son capturas PNG reales de Chromium sobre el binario real, optimizadas (< ~400 KB):

| Archivo | Dimensiones | Descripción |
|---------|-------------|-------------|
| [home-es.png](screenshots/home-es.png) | 1440×1000 | Home en español (hero, CTA, currículo, sidebar y TOC) |
| [home-en.png](screenshots/home-en.png) | 1440×1000 | Home en inglés tras cambiar idioma |
| [lesson-syntax-es.png](screenshots/lesson-syntax-es.png) | 1440×1000 | Lección `syntax` ES con TOC, código y playground |
| [playground-error.png](screenshots/playground-error.png) | 1440×1000 | Error CSP real al pulsar Ejecutar en `/es/syntax` (I1) |
| [playground-multiblock.png](screenshots/playground-multiblock.png) | 740×1090 | `/es/playground`: bloque 1 sin cambios y bloque 2 en error tras pulsar Ejecutar del primero (I1+I2) |
| [notfound-es.png](screenshots/notfound-es.png) | 1440×1000 | 404 localizada en español |
| [tablet-home.png](screenshots/tablet-home.png) | 768×1024 | Home ES en tablet |
| [tablet-lesson.png](screenshots/tablet-lesson.png) | 768×1024 | Lección `syntax` ES en tablet con sidebar off-canvas |
| [mobile-home.png](screenshots/mobile-home.png) | 390×844 | Home ES en móvil |
| [mobile-home-en.png](screenshots/mobile-home-en.png) | 390×844 | Home EN en móvil |
| [mobile-lesson.png](screenshots/mobile-lesson.png) | 390×844 | Lección `syntax` ES en móvil |
| [mobile-nav-open.png](screenshots/mobile-nav-open.png) | 390×844 | Menú móvil abierto con foco en el primer enlace |
| [mobile-playground.png](screenshots/mobile-playground.png) | 390×844 | Playground en móvil tras Ejecutar (estado de error por I1/I2) |

## Incidencias

| ID | Severidad | Descripción | Estado | PR/enlace |
|----|-----------|-------------|--------|-----------|
| I1 | **bloqueante** | El playground no ejecuta en Chromium: la CSP `script-src 'self'` en documento y worker bloquea `WebAssembly.compile()` con `violates the following Content Security policy directive ... because 'unsafe-eval' is not an allowed source of script in ... "script-src 'self'"`. Requiere `'wasm-unsafe-eval'` en `script-src` (en la CSP de todas las respuestas, incluidas las del worker) y actualizar el contrato/plantilla/tests. | abierta | — |
| I2 | **bloqueante** | `initPlaygrounds` en `web/assets/app.js` declara con `var` el estado del bloque (`root`, `editor`, `output`, `runButton`, `resetButton`, `worker`, `pending`, `nextId`) dentro de un `for` y crea closures por iteración que comparten esas variables con ámbito de función. Con más de un bloque `bloodrun`, todos los botones/controles operan sobre el último bloque: en `/es/playground` pulsar Ejecutar en el bloque 1 ejecuta el código del bloque 2 y actualiza su salida; en `/es/exercises` (5 bloques) el primer botón ejecuta el reto final. | abierta | — |

### Detalle I1 — Evidencia reproducible

- `app/src/site.blood:3` define `CSP` con `script-src 'self'`; `app/src/site.blood:18` la aplica
  a todas las respuestas. `docs/CONTRACTS.md:53` documenta el mismo valor. El worker recibe su
  propia respuesta con la misma CSP.
- En Chromium 161 real, al pulsar **Ejecutar** en `/es/syntax` (1 bloque), el worker carga
  `/assets/playground-worker.js` y `/assets/playground.wasm` (200) y devuelve a la UI:

  ```text
  El archivo playground.wasm no es un módulo WebAssembly válido:
  WebAssembly.compile(): Compiling or instantiating WebAssembly module violates the following
  Content Security policy directive because 'unsafe-eval' is not an allowed source of script in
  the following Content Security policy directive: "script-src 'self'".
  ```

  Evidencia visual: `docs/screenshots/playground-error.png`.
- Diagnóstico (no cuenta como producto OK): en una sesión Playwright aislada, añadiendo
  `'wasm-unsafe-eval'` a `script-src` en las respuestas de documento y de worker **sin tocar el
  repo**, `/es/syntax` produce `dbg: 1\nok   sintaxis y operadores\nsummary: 1 passed, 0 failed\n`;
  un código inválido devuelve `error: line 3, col 1: expected expression`; el límite de pasos
  devuelve `error: step limit exceeded`. El motor WebAssembly y el ABI `blood_run` están bien;
  el bloqueo es la política CSP.
- `node engine/check-wasm.mjs` en Node: 9/9 ok (módulo sin imports, ejecución válida, recursión,
  errores, división por cero, límite de pasos, truncado de buffer).

### Detalle I2 — Evidencia reproducible

- `web/assets/app.js:509-698` (`initPlaygrounds`): `var` dentro del `for` de bloques
  `language-bloodrun`; las funciones `run`/`reset` y los listeners de `:690-691` capturan las
  mismas variables de función, que al terminar el bucle apuntan al último bloque creado.
- En `/es/playground` (2 bloques), tras pulsar Ejecutar del bloque 1:
  - bloque 1: sigue con clase `playground` y salida placeholder;
  - bloque 2: clase `playground is-error` (recibe la ejecución del código del bloque 2).
  Evidencia visual: `docs/screenshots/playground-multiblock.png`.
- En `/es/exercises` (5 bloques), pulsar Ejecutar en el bloque 1 ejecuta el último bloque
  (`ok   reto: MCD y MCM`). Con la CSP parcheada en el diagnóstico, el bloque 2 muestra la
  salida de `suma_cuadrados` al pulsar el botón del bloque 1.
- El mismo problema afecta a Restablecer y al atajo Ctrl/Cmd+Enter en páginas con varios bloques.

No se detectaron otras incidencias funcionales, visuales ni de seguridad en el resto de la
aplicación.

## Resultados por release

### v0.1.0 — Fundaciones

- Build/arranque real, `/healthz`, redirecciones y cabeceras de seguridad: **OK**.
- Layout responsive, tokens, foco visible, menú móvil y contraste AA: **OK**.

### v0.2.0 — Contenido por niveles

- 16 lecciones ES + 16 EN (32/32) servidas y renderizadas en Chromium con TOC, pager, activo,
  labels, selector de idioma, progreso persistente y copiar código: **OK**.
- Bloques `bloodrun` de `exercises` y lecciones con varios bloques: **afectados por I2**.

### v0.3.0 — Aplicaciones reales y ejecución segura

- Contenido de CLI, servidor web, escritorio y ASM/FFI/WASM presente y navegable: **OK**.
- Aislamiento del worker y allowlist de recursos: **OK** (solo mismo origen, sin `eval`).
- Ejecución real de Blood en el navegador (`bloodrun`): **FALLA** por I1 (CSP) e I2
  (multi-bloque); bloquea el criterio de aceptación del hito.

### v1.0.0 — Pulido y release (2026-12-27)

- Validación automática: **verde** (`check`, `test`, `lint`, `build`).
- Casos ejecutados: sonda HTTP 954/954 OK; Playwright 475 OK / 3 FALLA (las 3 atribuibles a
  I1/I2); 13 capturas PNG reales registradas.
- Incidencias bloqueantes: **2 abiertas** (I1 e I2). No hay fixes aplicados en esta rama de QA
  (alcance `docs/QA.md` + `docs/screenshots/**`).
- Veredicto QA: **NO APTO** para `v1.0.0` hasta corregir y revalidar I1 e I2. La rama/PR de QA
  queda abierta para revalidar tras los fixes y completar la captura de éxito del playground.
