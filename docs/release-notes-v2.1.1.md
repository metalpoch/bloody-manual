# Notas de release — bloody-manual v2.1.1

**Fecha:** 2026-12-27
**Estado:** publicada (tag `v2.1.1`; merge `dev` → `main` PR #43, commit `7af3c2c`; [GitHub
Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1)). QA **APTO CON
RESERVAS** (Chromium 161; reserva: Firefox no disponible en el entorno).

## Resumen

`v2.1.1` es un **patch de syntax highlighting** para los codeblocks estáticos de lecciones y
del comparador Go ↔ Blood. Hasta `v2.1.0` solo el editor del laboratorio tokenizaba el código;
el resto de bloques se renderizaba como texto plano. Ahora `app.js` incluye tokenizadores
**lossless** y resalta los bloques estáticos reutilizando los tokens `--syntax-*`, conservando
exactamente el texto original para Copiar y para el borrador de "Abrir en laboratorio".
Supersede a `v2.1.0` (release histórica del comparador Go ↔ Blood).

## Causa y solución

- **Causa**: el resaltado por tokens (`.tok--*`) existía únicamente en el overlay del editor
  del laboratorio (`data-lab-highlight`); los `pre > code` de lecciones y comparador recibían
  cabecera/Copiar/Abrir en lab pero su contenido quedaba en texto plano (incidencia UX1 en
  `docs/QA.md`, resuelta en PR #40).
- **Solución**:
  - `tokenizeWithSpec` + tokenizadores `tokenizeBlood`, `tokenizeGo`, `tokenizeShell`,
    `tokenizeC`, `tokenizeJs`, `tokenizeAsm` y `tokenizeJson`, despachados por `tokenizeByLang`
    según `language-*`. Son **lossless**: la concatenación de tokens reproduce exactamente el
    fuente (espacios, tabs, saltos, comentarios).
  - `enhanceCodeBlock` / `initCodeBlocks` envuelven cada `pre > code` estático (lecciones y
    comparador) y reemplazan su contenido con `span.tok.tok--<tipo>` mediante `renderTokens`,
    reutilizando `--syntax-*` (keyword/type/string/number/comment/function/operator) o
    `createTextNode` para `plain`; `text`/`plain` quedan planos (0 spans). Sin `innerHTML` ni
    editores/textarea/workers en páginas estáticas.
  - El source original se conserva para que **Copiar** y **Abrir en laboratorio** guarden el
    texto exacto; el editor del lab mantiene su overlay con `tokenizeBlood`.
  - Las capturas de QA que muestran código se refrescaron (10 de 17); las que no muestran
    codeblocks permanecen intactas.

## Características y verificación

- **Lenguajes resaltados**: Blood/Bloodrun, Go, shell (`sh`/`bash`/`zsh`/`console`), C/C++,
  JavaScript/TS, ASM y JSON; `text`/`plain` sin spans.
- **QA v2.1.1** (PR #41): Chromium 161 **155/155 OK** (136 de syntax highlighting: spans
  `.tok` en `/es/install`, `/es/syntax`, `/en/syntax`, `/es/go`, `/en/go`, `/es/asm`,
  `/en/asm` y editor del lab; `text/plain` sin spans; `textContent` exacto frente a SSR;
  paleta/contraste ≥ 4.5:1; Copiar/Abrir en laboratorio exactos; 390/1440 sin overflow; 0
  errores/CSP/externos + 19 de regresión rápida), **0 incidencias** y veredicto **APTO CON
  RESERVAS** (reserva: Firefox no disponible en el entorno). Sonda HTTP v2.1 conservada:
  1823/1823 OK. Capturas: **17 PNG** reales (< 400 KB), **10 refrescadas**.
- **Pruebas**: `./scripts/odd.sh validate all` en verde con **60 pruebas Blood** (39 `app/` =
  26 unitarias + 13 integración; 21 `engine/`) y **28 pruebas JS** = **88 tests** (nuevos tests
  de tokenizadores lossless Blood/Go/shell/C/JS/ASM/JSON y de `enhanceCodeBlock`).
- **Versión**: `2.1.1` en `app/package.blood`, `engine/package.blood`, `odd.config.json`,
  CLI (`--version` → `bloody-manual 2.1.1`) y footer (`v2.1.1 · MIT`).
- **Docker**: `bloody-manual:v2.1.1` reconstruida y verificada con tags
  `bloody-manual:v2.1` y `bloody-manual:v2`; `~158 MB` en disco (`158 487 059` bytes, ~44.5 MB
  de contenido); contenedor `healthy`, no-root UID 10001, `/es/install` y `/es/go` con spans
  `.tok` verificados con Chromium contra el contenedor y footer `v2.1.1 · MIT`.
- **Diseño**: `docs/DESIGN.md` ya documentaba los tokens `--syntax-*`/`.tok--*` aplicados a
  codeblocks estáticos (Blood/Bloodrun, Go, shell, C, JS, ASM, JSON; `text`/`plain` planos).

## Cómo ejecutar

### Local

Requisitos: Blood `0.0.24`, Clang 16+ (con `wasm-ld`), Python 3 y Node 20+; navegador moderno
con WebAssembly y Web Workers.

```sh
blood toolchain install 0.0.24
TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all
./scripts/build.sh
./scripts/run.sh
# http://127.0.0.1:8080/ -> /es/ ; también /es/ruta, /es/go, /es/lab, /es/syntax, /healthz
```

`./target/bloody-manual --version` responde `bloody-manual 2.1.1`; para exponer en red usar
`--host 0.0.0.0` (o `HOST=0.0.0.0`). Variables de contenido/web:
`BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`.

### Docker

```sh
docker build -t bloody-manual:v2.1.1 -t bloody-manual:v2.1 -t bloody-manual:v2 .
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:v2.1.1
# o:
docker compose up --build -d
```

Abrir http://127.0.0.1:8080/es/ (landing), `/es/ruta`, `/es/go`, `/es/lab`, `/es/syntax` y
`/healthz`. La guía `docs/DOCKER.md` documenta build, puerto/`HOST`, variables, healthcheck,
validación con `curl`, evidencia del resaltado con Playwright, tamaño y troubleshooting.

## Cambios desde v2.1.0

- **Fix de syntax highlighting estático**: tokenizadores lossless + spans `.tok` en todos los
  codeblocks estáticos de lecciones y comparador Go ↔ Blood; sin cambios en el contrato de
  contenido, rutas ni HTML SSR (el resaltado es client-side y mejora progresiva).
- **Tests**: de 60 Blood + 25 JS (85) a **60 Blood + 28 JS (88)**; nuevos tests de
  tokenizadores y `enhanceCodeBlock`.
- **QA y capturas**: QA v2.1.1 con **155/155** en Chromium, UX1 resuelta (PR #40), 0
  incidencias y **10 capturas refrescadas** (17 en total) para reflejar el resaltado.
- **Versión/Docker**: `2.1.1` en manifiestos/CLI/footer/`odd.config.json`; imagen
  `bloody-manual:v2.1.1` con tags `v2.1` y `v2` y evidencia de tokens en `/es/install` y
  `/es/go`.
- **Histórico**: `v2.1.0` (comparador Go ↔ Blood), `v2.0.0` (rediseño visual) y `v1.0.0` se
  conservan como releases históricas; `v2.1.1` superse a `v2.1.0`.

## Requisitos y limitaciones conocidas

- **Blood 0.0.24 es pre-alpha**: sintaxis, APIs y comportamiento pueden cambiar; el proyecto
  fija la toolchain `0.0.24` en `workspace.blood`.
- **Criptografía/TLS no auditados**: no se usan en el proyecto; no se recomienda su uso en
  producción. El servidor escucha en `127.0.0.1` por defecto; para exponerlo usar
  `--host 0.0.0.0`/`HOST=0.0.0.0` (idealmente detrás de un proxy TLS).
- **Subconjunto del laboratorio**: solo soporta `docs/CONTENT.md` §6; no sustituye al
  compilador real de Blood. El resaltado de codeblocks estáticos es client-side y sin JS el
  SSR sigue mostrando texto plano legible.
- **Medios Bloodshot**: los 13 archivos finales están versionados en `web/assets/media/` y no
  requieren Bloodshot en build/runtime; regenerarlos exige un checkout de Bloodshot y
  `ffmpeg`/`ffprobe` (`scripts/render-media.sh`).
- **Build del wasm**: requiere generar `web/assets/playground.wasm` con `./scripts/build.sh`
  (no se versiona).
- **Veredicto QA APTO CON RESERVAS**: QA v2.1.1 verificada en Chromium 161; **Firefox no
  estaba disponible en el entorno** y queda como reserva declarada, pendiente de ejecutar
  cuando haya binario.
- **Publicación**: `v2.1.1` publicada desde `main` con tag anotado `v2.1.1` y GitHub Release
  (https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1); merge `dev` → `main` en
  PR #43, commit `7af3c2c`; `v2.1.0` y `v2.0.0` quedan como releases históricas superseded.

## Enlaces permitidos

Los únicos enlaces externos del sitio y la documentación son:

- https://blood-lang.org/
- https://github.com/anomalyco/blood
- https://keiberup.dev/
- https://github.com/metalpoch/bloody-manual
