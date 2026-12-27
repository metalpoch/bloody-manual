# Plan de QA — bloody-manual

> Configuración: `odd.config.json` → `qa`. Este documento registra el plan y los resultados
> reales de cada hito/release. Última revalidación: **2026-12-27** (worktree `mbqa`, rama
> `docs/qa-evidence`, merge de `origin/dev` `a716042` con PR #11 y PR #12; commit de merge
> `11323af`, versión `1.0.0`).

## Validación automática

```sh
TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all
```

Resultado real tras el merge de fixes: **verde** (check, test, lint y build ejecutados; no se
omitió ningún comando).

| Comando | Definición en `odd.config.json` | Resultado |
|---------|----------------------------------|-----------|
| check | `blood check` | OK (`ok: check`) |
| test | `./scripts/test.sh` | OK: 48/48 pruebas Blood + 12/12 pruebas Node (`node --test web/tests/*.test.mjs`, incluye aislamiento de playgrounds) |
| lint | `blood lint` | OK (`0 lint findings`) |
| build | `./scripts/build.sh` | OK: `target/bloody-manual` (`1.0.0`) y `web/assets/playground.wasm` regenerados |

Comprobaciones adicionales ejecutadas:

```sh
node engine/check-wasm.mjs             # 9/9 ok (imports vacíos, ABI blood_run, errores, límite, buffer)
./target/bloody-manual --version       # bloody-manual 1.0.0
./target/bloody-manual --help          # ayuda y salida 0
./target/bloody-manual --port 0        # salida 1 y error en stderr (puerto inválido)
./target/bloody-manual --port 18080    # servidor real en 127.0.0.1:18080
curl -si http://127.0.0.1:18080/healthz # 200, text/plain; charset=utf-8, cuerpo "ok\n"
```

- Sonda HTTP real de revalidación (Node `fetch`, sin modificar el repo): **601 comprobaciones
  OK, 0 FALLA** sobre redirecciones, 32 lecciones ES/EN, homes, 404, assets, cabeceras de
  seguridad (incluida CSP con `'wasm-unsafe-eval'` en documento y worker), Content-Type/cache,
  métodos no permitidos, path traversal y asset ausente.
- Navegador real: **Chromium 161** (`/home/poch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome`,
  Playwright en `NODE_PATH=/home/poch/.npm/_npx/e41f203b7505f1fb/node_modules`), sesiones
  nuevas con viewports `1440x1000`, `768x1024` y `390x844`.
  - Matriz funcional completa previa a los fixes (home, 32 lecciones, idioma, progreso, copiar,
    teclado, responsive, contraste, assets): **475 OK / 3 FALLA**, las 3 atribuibles a I1/I2.
  - Revalidación post-fix (I1/I2 y regresión del playground en `/es/playground`,
    `/es/exercises`, `/en/playground` y `/es/syntax`, con ejecución válida, error, reset,
    atajos, aislamiento, wasm ausente y móvil): **65 OK / 0 FALLA**.
- Los scripts auxiliares de QA se ejecutaron fuera del repo con `TMPDIR=$HOME/.tmp`; no se
  dejaron temporales ni artefactos en el diff (solo `docs/QA.md` y `docs/screenshots/**`).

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
| H1 | Redirecciones `/`, `/es`, `/en` | funcional | HTTP | 302 a `/es/` o `/<lang>/` | **OK** | sonda HTTP (601 OK) |
| H2 | Home ES y EN | funcional/visual | Chromium 1440/768/390 | 200, `data-page="home"`, `lang` correcto, sidebar 16, activo `overview`, labels traducidos, CTA y 16 tarjetas | **OK** | `docs/screenshots/home-es.png`, `home-en.png`, `tablet-home.png`, `mobile-home.png`, `mobile-home-en.png` |
| H3 | 16 lecciones ES + 16 EN | funcional/visual | Chromium + HTTP | 200, `data-page="lesson"`, slug y activo correctos, título/prosa, sidebar 16, sin `{{lang}}`, TOC rellenado por JS, pager anterior/siguiente, labels traducidos | **OK** (32/32) | Playwright por las 32 rutas; sonda HTTP; `lesson-syntax-es.png`, `mobile-lesson.png`, `tablet-lesson.png` |
| H4 | 404 localizada (`/es/no-existe`, `/en/no-existe`, `/ruta-desconocida`) | límites | HTTP + Chromium | 404, `data-page="notfound"`, idioma correcto, enlace a inicio, sidebar 16 | **OK** | `docs/screenshots/notfound-es.png`; sonda HTTP |
| H5 | Cabeceras de seguridad | seguridad | HTTP | CSP (con `'wasm-unsafe-eval'`), nosniff, Referrer-Policy, Permissions-Policy, Cache-Control en HTML/assets/healthz/404/405 | **OK** | sonda HTTP (601 OK); CSP verificada en documento y worker |
| H6 | Content-Type y cache de assets | contrato | HTTP | CSS `text/css`, JS `javascript`, SVG `image/svg+xml`, wasm `application/wasm`; estáticos `no-cache`, HTML `no-store` | **OK** | sonda HTTP |
| H7 | Métodos no permitidos, traversal y asset ausente | seguridad/límites | HTTP | POST/PUT/DELETE/OPTIONS → 405 con `Allow: GET, HEAD`; traversal → 404; asset inexistente → 404 | **OK** | sonda HTTP |
| H8 | Enlaces externos y recursos remotos | seguridad | Chromium + HTTP | Todos los `<a href^="http">` en allowlist de `odd.config.json`; footer con `target="_blank"` y `rel="noopener noreferrer"`; 0 requests externos | **OK** | Playwright en home/32 lecciones y revalidación playground; requests solo mismo origen |
| H9 | CSP sin inline, sin eval, CSS sin remotos | seguridad | Chromium + HTTP | Sin `style=""`/scripts inline; `app.js`/`playground-worker.js` sin `eval`/`new Function`; CSS sin `@import` ni `url(http…)` | **OK** | asserts Playwright + inspección de assets servidos |
| L1 | Selector de idioma ES↔EN | funcional | Chromium | Home y lección cambian al mismo slug; `aria-current` correcto; labels traducidos | **OK** | Playwright en `/es/`→`/en/` y `/es/syntax`→`/en/syntax` (y vuelta) |
| N1 | Navegación por teclado y foco visible | accesibilidad | Chromium 1440 | Primer Tab muestra skip-link (`outline` sólido 2px), Enter va a `#main`; foco visible en nav/enlaces/botones; botones activan con Enter | **OK** | Playwright: 12 tabs + skip-link + toggle |
| N2 | Menú móvil off-canvas por teclado | accesibilidad/responsive | Chromium 390 | Enter abre (`aria-expanded`, label “Cerrar”, backdrop, foco al primer enlace), Escape cierra y devuelve foco al botón | **OK** | `docs/screenshots/mobile-nav-open.png` |
| P1 | Copiar código (clipboard) | funcional | Chromium 1440 | Botón `.code-copy` cambia a “Copiado”/`.is-copied` con `aria-live`, copia el texto exacto y se restaura | **OK** | Playwright en `/es/syntax` |
| P2 | Copiar con clipboard denegado (fallback) | límites | Chromium 1440 | Selecciona el código como fallback, sin errores ni ruptura de página | **OK** | Playwright con `navigator.clipboard.writeText` rechazando |
| P3 | Progreso y persistencia | funcional | Chromium 1440 | Marcar actualiza `aria-pressed`, texto `1 / 16`, `<progress value="1">`, `.is-done` y `localStorage`; recarga persiste; desmarcar vuelve a `0 / 16` | **OK** | Playwright en `/es/syntax` |
| P4 | `localStorage` corrupto | límites | Chromium 1440 | JSON roto se ignora sin errores y progreso queda `0 / 16` | **OK** | Playwright con `{roto` en `bloody-manual:progress:v1` |
| G1 | Playground válido en `/es/playground`, `/en/playground` y lección | funcional/visual | Chromium 1440/390 | Ejecutar produce salida con `ok` y `summary: 1 passed, 0 failed` | **OK** | `playground-success.png`; `/es/playground`: `suma básica` y `suma de cuadrados`; `/en/playground`: `computes a BMI` y `sums evens and stops early`; `/es/syntax`: `sintaxis y operadores`; móvil OK |
| G2 | Aislamiento entre bloques `bloodrun` múltiples | funcional | Chromium 1440 | Cada botón/editor/salida actúa solo sobre su bloque | **OK** | `/es/playground` (2 bloques), `/es/exercises` (5 bloques, 5 salidas independientes), `/en/playground` (2 bloques); `playground-multiblock.png` |
| G3 | Código inválido en playground | límites | Chromium 1440 | Error de sintaxis controlado del motor sin colgar ni romper la página | **OK** | `fn roto() -> u64 { let x = }` → `.is-error`, `error: line 3, col 1: expected expression`, sin `pageerror`; `playground-error.png` |
| G4 | Restablecer en playground | funcional | Chromium 1440 | Restablece editor y salida al placeholder del bloque pulsado | **OK** | Reset bloque 0/1 en `/es/playground`, bloque 2 en `/es/exercises` y bloque 0 EN restaura su fuente y no altera los demás bloques `is-ok` |
| G5 | Atajo Ctrl/Cmd+Enter | funcional | Chromium 1440 | Dispara ejecución del bloque activo | **OK** | Ctrl+Enter bloque 0 ES ok sin tocar bloque 1; Meta+Enter bloque 1 ES ok; Ctrl/Meta+Enter en `/es/syntax` ok |
| G6 | Límite de pasos | límites | Chromium + Node | Estado controlado sin trap | **OK** | browser `test "inf" { for i in 0..1000000 ... }` → `.is-error`, `error: step limit exceeded`; `node engine/check-wasm.mjs` 9/9 |
| G7 | Timeout de ejecución (5 s) | límites | Chromium | Mensaje localizado y worker recreado | **NO PROBADO** | no se simuló un worker colgado; el límite de pasos del motor devuelve estado 2 antes de 5 s; el timeout de `app.js` queda sin prueba dedicada |
| G8 | `playground.wasm` ausente | límites | Chromium 1440 | Error claro y controlado, sin `pageerror` | **OK** | Playwright abortando `/assets/playground.wasm`: `.is-error` con mensaje claro y 0 `pageerror` |
| G9 | Worker/recursos del playground | seguridad | Chromium | Solo mismo origen, pide `/assets/playground.wasm` y worker, sin `eval` | **OK** | requests registrados por Playwright (incluye `/assets/playground.wasm`); CSP respuesta doc y worker con `'wasm-unsafe-eval'`; sin violaciones CSP |
| V1 | Responsive escritorio 1440 | visual | Chromium 1440 | Sin desbordes (`scrollWidth <= innerWidth + 1`), jerarquía y estados legibles | **OK** | `home-es.png`, `home-en.png`, `lesson-syntax-es.png`, `notfound-es.png`, `playground-success.png`, `playground-error.png`, `playground-multiblock.png` |
| V2 | Responsive tablet 768 y móvil 390 | visual | Chromium 768/390 | Sin desbordes, sidebar off-canvas, nav toggle visible, menú operable | **OK** | `tablet-home.png`, `tablet-lesson.png`, `mobile-home.png`, `mobile-home-en.png`, `mobile-lesson.png`, `mobile-nav-open.png`, `mobile-playground.png` |
| V3 | Contraste AA de tokens | accesibilidad | Chromium 1440 | ≥ 4.5:1 en texto/superficies y estados | **OK** | ratios calculados: texto/bg 17.93, muted/bg 8.26, faint/surface 5.29, accent-text/bg 6.59, blanco/acento 4.88, danger/bg 7.03, success/surface 8.77 |
| V4 | `prefers-reduced-motion` | accesibilidad | Chromium 1440 | `scroll-behavior: auto` y transiciones ~0 | **OK** | Playwright con `reducedMotion: 'reduce'` |
| V5 | Firefox de escritorio | cross-browser | Firefox | Flujo principal y visual equivalentes | **NO PROBADO** | Firefox no está instalado en el entorno (limitación declarada) |

## Checklist de interfaz

- [x] Regiones delimitadas y títulos legibles (header, sidebar, contenido, TOC, footer).
- [x] Sin desbordes/truncados en 1440×1000, 768×1024 y 390×844 (incluido menú abierto).
- [x] Estados vacío/carga/error/éxito correctos: placeholder inicial, error de sintaxis
      controlado, límite de pasos controlado, wasm ausente controlado y éxito con `ok` +
      `summary` en los bloques independientes; ejecución en lección y móvil.
- [x] Colores/contraste según `docs/DESIGN.md` (ratios AA medidos); foco visible y
      movimiento reducido respetados.
- [x] Capturas reales guardadas en `docs/screenshots/` y referenciadas, incluida
      `playground-success.png`; resto de estados y responsive cubiertos.

## Capturas

Todas son capturas PNG reales de Chromium sobre el binario real, optimizadas (< ~400 KB):

| Archivo | Dimensiones | Descripción |
|---------|-------------|-------------|
| [home-es.png](screenshots/home-es.png) | 1440×1000 | Home en español (hero, CTA, currículo, sidebar y TOC) |
| [home-en.png](screenshots/home-en.png) | 1440×1000 | Home en inglés tras cambiar idioma |
| [lesson-syntax-es.png](screenshots/lesson-syntax-es.png) | 1440×1000 | Lección `syntax` ES con TOC, código y playground |
| [playground-success.png](screenshots/playground-success.png) | 1440×1000 | Playground en `/es/syntax` ejecutado con éxito (`dbg: 1`, `ok sintaxis y operadores`, `summary`) |
| [playground-error.png](screenshots/playground-error.png) | 1440×1000 | Error de sintaxis controlado en `/es/syntax` (`error: line 3, col 1: expected expression`) |
| [playground-multiblock.png](screenshots/playground-multiblock.png) | 740×1088 | `/es/playground`: ambos bloques ejecutados de forma independiente con éxito (`suma básica` y `suma de cuadrados`) |
| [notfound-es.png](screenshots/notfound-es.png) | 1440×1000 | 404 localizada en español |
| [tablet-home.png](screenshots/tablet-home.png) | 768×1024 | Home ES en tablet |
| [tablet-lesson.png](screenshots/tablet-lesson.png) | 768×1024 | Lección `syntax` ES en tablet con sidebar off-canvas |
| [mobile-home.png](screenshots/mobile-home.png) | 390×844 | Home ES en móvil |
| [mobile-home-en.png](screenshots/mobile-home-en.png) | 390×844 | Home EN en móvil |
| [mobile-lesson.png](screenshots/mobile-lesson.png) | 390×844 | Lección `syntax` ES en móvil |
| [mobile-nav-open.png](screenshots/mobile-nav-open.png) | 390×844 | Menú móvil abierto con foco en el primer enlace |
| [mobile-playground.png](screenshots/mobile-playground.png) | 390×844 | Playground en móvil con ejecución válida del primer bloque |

## Incidencias

| ID | Severidad | Descripción | Estado | PR/enlace |
|----|-----------|-------------|--------|-----------|
| I1 | **bloqueante** | La CSP `script-src 'self'` bloqueaba `WebAssembly.compile()` en Chromium; se añadió `'wasm-unsafe-eval'` a `script-src` en documento y worker, con contrato y tests actualizados. | **resuelta** | PR #11 (`502f52c`), fusionado en `dev` `be26b3e`; revalidada en `docs/qa-evidence` |
| I2 | **bloqueante** | `initPlaygrounds` compartía variables `var` y closures entre bloques `bloodrun`; se extrajo `createPlayground` con estado/closure independiente por bloque y tests de aislamiento. | **resuelta** | PR #12 (`a7ea195`), fusionado en `dev` `a716042`; revalidada en `docs/qa-evidence` |

No quedan incidencias abiertas.

### Resolución y revalidación de I1

- `app/src/site.blood` define ahora la CSP:
  `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`.
  `docs/CONTRACTS.md` y `app/src/site_tests.blood` están sincronizados (PR #11).
- En Chromium 161 real, la cabecera CSP de `/es/` y de `/assets/playground-worker.js` incluye
  `'wasm-unsafe-eval'`; el worker carga `/assets/playground.wasm` y ejecuta sin violaciones CSP.
- `/es/syntax` produce `dbg: 1\nok   sintaxis y operadores\nsummary: 1 passed, 0 failed\n`
  (captura `playground-success.png`); `/es/playground` produce `suma básica` y
  `suma de cuadrados`; `/en/playground` produce `computes a BMI` y `sums evens and stops early`.
- Código inválido devuelve `.is-error` con `error: line 3, col 1: expected expression` sin
  `pageerror` (`playground-error.png`); `node engine/check-wasm.mjs` sigue 9/9 OK.

### Resolución y revalidación de I2

- `web/assets/app.js` extrae `createPlayground(doc, win, labels, code)` y `initPlaygrounds`
  itera llamándola; cada bloque tiene su propio `root`, editor, salida, worker, `pending` y
  listeners (PR #12; test Node `initPlaygrounds aisla handlers y workers por cada bloque bloodrun`).
- Revalidación real en `/es/playground` (2 bloques): ejecutar bloque 0 deja bloque 1 en
  placeholder; ejecutar bloque 1 mantiene la salida del bloque 0; código inválido en bloque 0
  no altera bloque 1; reset de cada bloque solo restaura el suyo; Ctrl/Cmd+Enter actúa sobre
  el bloque enfocado (`playground-multiblock.png`).
- `/es/exercises` (5 bloques): cada bloque ejecuta y muestra su propia salida; el bloque 2
  inválido queda en error sin alterar los otros 4 (que siguen `is-ok`); reset del bloque 2
  solo restaura ese bloque.
- `/en/playground` (2 bloques, labels `Run`/`Reset`): ambos ejecutan y permanecen
  independientes ante ejecución, error y reset.

## Resultados por release

### v0.1.0 — Fundaciones

- Build/arranque real, `/healthz`, redirecciones, cabeceras de seguridad (CSP incluida):
  **OK**.
- Layout responsive, tokens, foco visible, menú móvil y contraste AA: **OK**.

### v0.2.0 — Contenido por niveles

- 16 lecciones ES + 16 EN (32/32) servidas y renderizadas en Chromium con TOC, pager, activo,
  labels, selector de idioma, progreso persistente y copiar código: **OK**.
- Bloques `bloodrun` de `exercises` (5) y lecciones con varios bloques: **OK** tras I2
  (aislamiento y reset independientes revalidados).

### v0.3.0 — Aplicaciones reales y ejecución segura

- Contenido de CLI, servidor web, escritorio y ASM/FFI/WASM presente y navegable: **OK**.
- Aislamiento del worker y allowlist de recursos: **OK** (solo mismo origen, sin `eval`, CSP
  sin violaciones, wasm sin imports).
- Ejecución real de Blood en el navegador (`bloodrun`): **OK** tras I1/I2; ejemplos válidos,
  error de sintaxis, límite de pasos, reset, atajos y wasm ausente controlados.

### v1.0.0 — Pulido y release (revalidación 2026-12-27)

- Validación automática: **verde** (`check`, `test`, `lint`, `build`); `engine/check-wasm.mjs`
  9/9 OK.
- Sonda HTTP de revalidación: **601/601 OK**.
- Playwright Chromium 161: matriz funcional previa 475 OK / 3 FALLA (I1/I2) + revalidación
  post-fix 65 OK / 0 FALLA; 0 errores de página/consola, 0 violaciones CSP, requests solo al
  mismo origen.
- Incidencias bloqueantes: **0 abiertas** (I1 e I2 resueltas en PR #11 y PR #12 y revalidadas).
- Capturas: **14** PNG reales en `docs/screenshots/`, incluida `playground-success.png`.
- Limitación declarada: Firefox no disponible en el entorno (V5 NO PROBADO).
- Veredicto QA: **APTO CON RESERVAS**. Reserva única: falta ejecutar la matriz en Firefox de
  escritorio cuando haya binario disponible; no quedan defectos bloqueantes ni funcionales
  abiertos en Chromium 161. La rama/PR de QA (`#10`) queda lista para revisión/merge.
