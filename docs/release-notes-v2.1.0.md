# Notas de release — bloody-manual v2.1.0

**Fecha:** 2026-12-27
**Estado:** publicada (tag `v2.1.0`; merge `dev` → `main` PR #38, commit `70122e2`; [GitHub
Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0)). QA **APTO CON
RESERVAS** (Chromium 161; reserva: Firefox no disponible en el entorno).

## Resumen

`v2.1.0` añade el **comparador Go ↔ Blood**: una ruta `/{lang}/go` con **14 comparaciones 1 a
1** bilingües (ES/EN) para quien viene de Go, con ejemplos Go 1.26 y Blood 0.0.24 verificados,
navegación integrada en la topbar (`Ruta`/`Go`/`Laboratorio`), banner en la ruta del curso y
CTA en la landing. Supersede a `v2.0.0` (release histórica del rediseño visual).

## Características principales

- **Comparador Go ↔ Blood** (`/{lang}/go`, `data-page="go"`): 14 casos con categorías
  (Sintaxis, Tipos, Errores, Datos, Memoria, Concurrencia, Tooling), resumen, código Go y
  código Blood lado a lado, notas por lenguaje y veredicto "En una frase":
  `hola-mundo`, `variables`, `funciones`, `errores`, `structs`, `interfaces`, `colecciones`,
  `nil-ownership`, `defer`, `concurrencia`, `tests`, `modulos`, `genericos` y `build`.
  Numeración `01`..`14` e índice de 14 anclas con `aria-current="true"` por scroll/click.
- **Código verificado y seguro**: los 14 snippets Go se validaron con Go 1.26 (`gofmt`/`go
  vet`/`go test` según aplique) y los 14 Blood con Blood 0.0.24 real (`blood check`/`blood
  test`); el HTML se escapa sin `unsafe_html`. En `/go` no hay `<textarea>`, editor, worker ni
  ejecución inline: Copiar en todos los bloques y "Abrir en laboratorio" solo en Blood
  (`language-blood`/`language-bloodrun`, 12+2 bloques; 14 Go).
- **Navegación**: enlace `Go` en topbar entre Ruta y Laboratorio con
  `aria-current="page"` solo en `/go`; ruta estática `/{lang}/go` con precedencia sobre
  `/{lang}/{slug}`; selector de idioma conserva `/es/go` ↔ `/en/go`; banner `.go-banner` en
  `/{lang}/ruta` y CTA "Comparar con Go" / "Compare with Go" en la landing (también en móvil).
- **QA v2.1** (PR #36): sonda HTTP/seguridad **1823/1823 OK** (136 de `/es/go` y `/en/go` +
  1687 de regresión v2), Chromium 161 **71/71 OK** (52 del comparador + 19 de regresión sobre
  baseline v2.0.0 233/233), **17 capturas** reales en `docs/screenshots/` (13 v2.0 + 4 nuevas:
  `go-compare-es.png`, `go-compare-en.png`, `go-compare-detail.png`,
  `go-compare-mobile.png`), **0 incidencias** y veredicto **APTO CON RESERVAS**.
- **Versión y pruebas**: versión `2.1.0` en `app/package.blood`, `engine/package.blood`,
  `odd.config.json`, CLI (`--version` → `bloody-manual 2.1.0`) y footer (`v2.1.0 · MIT`);
  `./scripts/odd.sh validate all` en verde con **60 pruebas Blood** (39 `app/` = 26 unitarias +
  13 integración; 21 `engine/`) y **25 pruebas JS** = **85 tests**.
- **Docker**: imagen `bloody-manual:v2.1.0` reconstruida y verificada con `/es/go` y `/en/go`;
  alias `bloody-manual:v2`; `~158 MB` en disco (`158 446 257` bytes, ~44.4 MB de contenido);
  contenedor `healthy`, usuario no-root UID 10001 y footer `v2.1.0 · MIT`.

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

`./target/bloody-manual --version` responde `bloody-manual 2.1.0`; para exponer en red usar
`--host 0.0.0.0` (o `HOST=0.0.0.0`). Variables de contenido/web:
`BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`.

### Docker

```sh
docker build -t bloody-manual:v2.1.0 -t bloody-manual:v2 .
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:v2.1.0
# o:
docker compose up --build -d
```

Abrir http://127.0.0.1:8080/es/ (landing), `/es/ruta`, `/es/go`, `/es/lab`, `/es/syntax` y
`/healthz`. La guía `docs/DOCKER.md` documenta build, puerto/`HOST`, variables, healthcheck,
validación con `curl` (incluidos `/es/go`, medios, fuentes y `lab-presets.json`), tamaño y
troubleshooting.

## Cambios desde v2.0.0

- **Nueva ruta y módulo**: `app/src/go_compare.blood` (datos ES/EN de los 14 casos) y
  `GET/HEAD /{lang}/go` (`data-page="go"`), con precedencia estática sobre `/{lang}/{slug}`.
- **Navegación**: topbar `Ruta`/`Go`/`Laboratorio` (`aria-current="page"` en la activa),
  language switch conserva `/go`, banner `.go-banner` en `/{lang}/ruta` y CTA en landing.
- **Frontend**: estilos del comparador (`.compare-page`, `.compare-hero`, `.compare-index`,
  `.compare`, grid 2 columnas → stack responsive, `.compare__verdict`), `initCompareIndex`
  (índice activo por scroll/click con umbral combinado) y controles Copiar/Abrir en lab solo
  Blood; sin editores inline.
- **Tests**: de 56 Blood + 21 JS (77) a **60 Blood + 25 JS (85)**; nuevos tests de los 14
  casos, render Go escapado, rutas/HTTP `/go`, topbar/banner/CTA y del índice/comportamiento del
  comparador.
- **QA y capturas**: QA v2.1 (PR #36) con **17 capturas** (4 nuevas de Go) y 0 incidencias.
- **Documentación**: `docs/GO-COMPARE.md` con estado implementado/verificado,
  `docs/CONTRACTS.md`/`docs/REDESIGN.md` sincronizados con la extensión GO-COMPARE,
  `docs/release-notes-v2.1.0.md`, README, arquitectura, Docker y checklist.
- **Docker**: reconstruido con la versión `v2.1.0` (alias `v2`); ver evidencia final de
  `/es/go` (14 casos, topbar Go, footer `v2.1.0 · MIT`) en `docs/DOCKER.md`.
- **Histórico**: `v2.0.0` (rediseño visual, medios Bloodshot, laboratorio y Docker) queda
  superseded por `v2.1.0`; `v1.0.0` se mantiene como release histórica anterior.

## Requisitos y limitaciones conocidas

- **Blood 0.0.24 es pre-alpha**: sintaxis, APIs y comportamiento pueden cambiar; el proyecto
  fija la toolchain `0.0.24` en `workspace.blood`.
- **Criptografía/TLS no auditados**: no se usan en el proyecto; no se recomienda su uso en
  producción. El servidor escucha en `127.0.0.1` por defecto; para exponerlo usar
  `--host 0.0.0.0`/`HOST=0.0.0.0` (idealmente detrás de un proxy TLS).
- **Subconjunto del laboratorio**: solo soporta `docs/CONTENT.md` §6; no sustituye al
  compilador real de Blood. El comparador Go ↔ Blood muestra ejemplos verificados de forma
  estática (no ejecuta Go en el sitio); solo Blood puede abrirse en el laboratorio.
- **Medios Bloodshot**: los 13 archivos finales están versionados en `web/assets/media/` y no
  requieren Bloodshot en build/runtime; regenerarlos exige un checkout de Bloodshot y
  `ffmpeg`/`ffprobe` (`scripts/render-media.sh`).
- **Build del wasm**: requiere generar `web/assets/playground.wasm` con `./scripts/build.sh`
  (no se versiona).
- **Veredicto QA APTO CON RESERVAS**: QA v2.1 verificada en Chromium 161; **Firefox no estaba
  disponible en el entorno** y queda como reserva declarada, pendiente de ejecutar cuando haya
  binario.
- **Publicación**: `v2.1.0` publicada desde `main` con tag anotado `v2.1.0` y GitHub Release
  (https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0); merge `dev` → `main` en
  PR #38, commit `70122e2`; `v2.0.0` queda como release histórica superseded por `v2.1.0`.

## Enlaces permitidos

Los únicos enlaces externos del sitio y la documentación son:

- https://blood-lang.org/
- https://github.com/anomalyco/blood
- https://keiberup.dev/
- https://github.com/metalpoch/bloody-manual
