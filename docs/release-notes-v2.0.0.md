# Notas de release — bloody-manual v2.0.0

**Fecha:** 2026-12-27
**Estado:** publicada (tag `v2.0.0`; merge `dev` → `main` PR #31, commit `d74bea9`; [GitHub
Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.0.0)). QA **APTO CON
RESERVAS** (Chromium 161; reserva: Firefox no disponible en el entorno).

## Resumen

`v2.0.0` es el rediseño visual y experiencial del tutorial: pasa de una enciclopedia con
sidebar/TOC y playground inline a una experiencia cinematográfica por etapas con **landing**
con vídeo, **ruta** del curso, **lecciones por pasos**, **laboratorio dedicado** y medios
generados con **Bloodshot**. Se añaden fuentes locales, backend v2 con `--host`/`HOST` y
assets anidados, y despliegue en **Docker** multi-stage. Supersede a `v1.0.0` (que se conserva
como release histórica).

## Características principales

- **Landing cinematográfica** (`/{lang}/`): hero con `video` Bloodshot (`hero-loop.mp4` +
  `hero-poster.jpg`), manifiesto, bandas por nivel, avance de ruta y CTA al laboratorio; sin
  Markdown de `overview` ni sidebar.
- **Ruta del curso** (`/{lang}/ruta`): mapa de las 16 lecciones agrupadas en 4 niveles, con
  progreso local (`localStorage` v2) y acceso directo a cada lección.
- **Lecciones por pasos** (`/{lang}/{slug}`): el cuerpo Markdown se divide por encabezados
  `##` en pasos navegables (botones, teclado, progreso y URL); el preámbulo se fusiona al paso
  0. El código es estático con Copiar y "Abrir en laboratorio"; no hay editor ni botón Ejecutar
  inline. Directivas de medio `video` y `still` para insertar medios Bloodshot con leyenda.
- **Laboratorio dedicado** (`/{lang}/lab`): editor con resaltado de sintaxis Blood, numeración
  de líneas, 7 retos bilingües (`lab-presets.json`), borrador persistente, atajos Ctrl/Cmd+Enter,
  Copiar/Reiniciar y ejecución aislada en Web Worker + WebAssembly (cero imports de host,
  250 000 pasos, salida 64 KiB y timeout de 5 s).
- **Medios Bloodshot reales**: 13 archivos en `web/assets/media/` (`hero-loop.mp4`,
  `memory-loop.mp4`, `effects-loop.mp4`, `wasm-loop.mp4`, sus pósters, `level-0.jpg`..`level-3.jpg`
  y `lab-poster.jpg`) generados desde `motion/films/*.blood` con `scripts/render-media.sh`.
  Fuentes locales Anton e IBM Plex Mono (`web/assets/fonts/`, OFL), sin CDNs.
- **Backend Blood v2** (`pkg/http` + `pkg/md`): nuevas rutas landing/mapa/lab/lección, pasos y
  directivas de medios; assets anidados (`fonts/`, `media/`, JSON, wasm) con MIME correcto
  (`application/json`, `font/woff2`, `video/mp4`, `image/jpeg`); CSP con `'wasm-unsafe-eval'`
  y `media-src 'self'`; `--host HOST`/`HOST` (default `127.0.0.1`, `0.0.0.0` para contenedores);
  footer con versión `v2.0.0`.
- **Docker**: `Dockerfile` multi-stage (`node:22-bookworm` con `clang-16`/`lld-16` y Blood
  0.0.24 → `debian:bookworm-slim` no-root con healthcheck) y `docker-compose.yml` con puerto
  `8080`, `restart: unless-stopped` y healthcheck en `/healthz`. Guía completa en
  `docs/DOCKER.md`.
- **Calidad**: 56 pruebas Blood (35 `app/` = 24 unitarias + 11 de integración; 21 `engine/`)
  y **21 pruebas JS** (`node --test`), **77 tests** en total; `./scripts/odd.sh validate all`
  en verde; Docker verificado con medios (`bloody-manual:v2`, ~158 MB), healthcheck `healthy`,
  usuario no-root UID 10001 y curls a rutas/assets/medios. CI en verde en los PRs v2.
- **QA v2**: sonda HTTP/seguridad **1687/1687 OK**; Chromium 161 **233 OK / 0 FALLA**
  (revalidación I1–I4 22/22, visual 103/103, etapas 36/36, lab 47/47, i18n 19/19, Docker
  6/6); **13 capturas reales** en `docs/screenshots/`; incidencias I1–I4 resueltas; veredicto
  **APTO CON RESERVAS**.

## Cómo ejecutar

### Local

Requisitos: Blood `0.0.24`, Clang 16+ (con `wasm-ld`), Python 3 y Node 20+; navegador moderno
con WebAssembly y Web Workers.

```sh
blood toolchain install 0.0.24
./scripts/odd.sh validate all
./scripts/build.sh
./scripts/run.sh
# http://127.0.0.1:8080/ -> /es/ ; también /es/ruta, /es/lab, /es/syntax, /healthz
```

El binario responde `bloody-manual 2.0.0` con `--version`; para exponerlo en red:
`./target/bloody-manual --host 0.0.0.0 --port 8080` (o `HOST=0.0.0.0`). Variables de
contenido/web: `BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`.

### Docker

```sh
docker build -t bloody-manual:v2 .
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:v2
# o:
docker compose up --build -d
```

Abrir http://127.0.0.1:8080/es/ (landing), `/es/ruta`, `/es/lab`, `/es/syntax` y
`/healthz`. La guía `docs/DOCKER.md` documenta build, puerto/`HOST`, variables, healthcheck,
validación con `curl` (incluidos `hero-loop.mp4`, fuentes y `lab-presets.json`), tamaño y
troubleshooting.

## Cambios relevantes desde v1.0.0

- **Rutas**: nuevas `/{lang}/ruta` (mapa) y `/{lang}/lab` (laboratorio); `/{lang}/` pasa a ser
  landing cinematográfica sin Markdown de `overview`; `/{lang}/{slug}` pasa a lección por pasos;
  se eliminan sidebar y TOC globales.
- **Contenido**: 16 lecciones ES/EN reorganizadas en pasos `##` con directivas `video`/`still`
  y medios Bloodshot; `content/` mantiene slugs y cabeceras.
- **Progreso y lab**: `localStorage` v2 (`bloody-manual:progress:v2` y
  `bloody-manual:lab-draft:v2`), 7 presets y editor con resaltado; el playground inline muta a
  laboratorio dedicado.
- **Backend/CLI**: `--host`/`HOST`, MIME `application/json`/`font/woff2`/`video/mp4`/
  `image/jpeg`, CSP con `media-src 'self'`, assets anidados seguros y versión `2.0.0` en
  manifiestos, `--version` y footer.
- **Assets/medios**: fuentes locales Anton/IBM Plex Mono y 13 medios Bloodshot versionados;
  films reproducibles en `motion/` y `scripts/render-media.sh`.
- **Docker**: `Dockerfile`, `.dockerignore`, `docker-compose.yml` y `docs/DOCKER.md`.
- **Pruebas**: de 48 Blood + 12 JS a **56 Blood + 21 JS = 77 tests** (pasos, directivas,
  rutas v2, lab, tokens/contraste, resaltado, timeout y borrador por idioma).
- **QA v2**: `docs/QA.md` con 1687/1687 comprobaciones HTTP/seguridad, 233 OK / 0 FALLA en
  Chromium 161, 13 capturas en `docs/screenshots/` (`home-es.png`, `home-en.png`,
  `home-full-es.png`, `home-mobile.png`, `ruta-es.png`, `leccion-syntax-paso1.png`,
  `leccion-syntax-paso2.png`, `leccion-ownership-media.png`, `leccion-mobile.png`,
  `lab-ejecutando.png`, `lab-error.png`, `lab-mobile.png`, `404-es.png`) e incidencias I1–I4
  resueltas (PRs #27/#28/#29).

## Requisitos y limitaciones conocidas

- **Blood 0.0.24 es pre-alpha**: sintaxis, APIs y comportamiento pueden cambiar; el proyecto
  fija la toolchain `0.0.24` en `workspace.blood`.
- **Criptografía/TLS no auditados**: no se usan en el proyecto; no se recomienda su uso en
  producción. El servidor escucha en `127.0.0.1` por defecto; para exponerlo usar
  `--host 0.0.0.0`/`HOST=0.0.0.0` (idealmente detrás de un proxy TLS).
- **Subconjunto del laboratorio**: solo soporta `docs/CONTENT.md` §6 (funciones, `let`, `if`,
  `for`, `test`/`assert`, `dbg`, strings/interpolación, aritmética/lógica y builtins acotados);
  no soporta ownership, efectos, structs, enums, `match`, `Option`/`Vec`, cierres ni
  `std.sys.*`; no sustituye al compilador real de Blood.
- **Medios Bloodshot**: los 13 archivos finales están versionados en `web/assets/media/` y no
  requieren Bloodshot en build/runtime; regenerarlos exige un checkout de Bloodshot y
  `ffmpeg`/`ffprobe` (`scripts/render-media.sh`).
- **Build del wasm**: requiere generar `web/assets/playground.wasm` con `./scripts/build.sh`
  (no se versiona).
- **Veredicto QA APTO CON RESERVAS**: QA v2 se ejecutó en Chromium 161 real (1687/1687 HTTP,
  233 OK / 0 FALLA, 13 capturas, I1–I4 resueltas). **Firefox no estaba disponible en el
  entorno** y queda como reserva declarada (`F1 NO PROBADO`), pendiente de ejecutar cuando
  haya binario.
- **Publicación**: `v2.0.0` publicada desde `main` con tag anotado `v2.0.0` y GitHub Release
  (https://github.com/metalpoch/bloody-manual/releases/tag/v2.0.0); merge `dev` → `main` en
  PR #31, commit `d74bea9`; `v1.0.0` queda como release histórica superseded por `v2.0.0`.

## Enlaces permitidos

Los únicos enlaces externos del sitio y la documentación son:

- https://blood-lang.org/
- https://github.com/anomalyco/blood
- https://keiberup.dev/
- https://github.com/metalpoch/bloody-manual
