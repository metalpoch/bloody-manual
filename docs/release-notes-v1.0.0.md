# Notas de release — bloody-manual v1.0.0

**Fecha:** 2026-12-27
**Estado:** preparada en la rama `docs/release-v1` (pendiente de merge a `dev`, merge final a
`main`, tag anotado `v1.0.0` y publicación de la release en GitHub).

## Resumen

`v1.0.0` consolida los hitos `v0.1.0` (fundaciones), `v0.2.0` (contenido por niveles) y
`v0.3.0` (aplicaciones reales y ejecución segura) en un tutorial web bilingüe completo sobre
Blood, con servidor propio en Blood, identidad visual propia y un playground aislado que ejecuta
un subconjunto didáctico de Blood en el navegador mediante WebAssembly.

## Características principales

- **16 lecciones en español e inglés** organizadas en cuatro niveles (Fundamentos, Esenciales,
  Sistemas y Aplicaciones): instalación, sintaxis, tipos, control de flujo, funciones, errores y
  efectos, ownership, librería estándar, ejercicios prácticos y aplicaciones reales (CLI,
  servidor web, escritorio y ASM/FFI/WASM), además del playground.
- **Servidor SSR en Blood** (`app/` con `pkg/http` y `pkg/md`): rutas `/es/` y `/en/`, lecciones
  por slug, `/healthz`, `/favicon.ico`, assets estáticos seguros (`/assets/*`, GET/HEAD, MIME
  correcto, sin path traversal), páginas 404/500 localizadas y cabeceras de seguridad en todas
  las respuestas (CSP estricta, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y
  `Cache-Control`). CLI con `--port N`/`--port=N`, `--help`/`-h`, `--version`, `PORT`,
  `BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`.
- **Frontend con identidad Blood** (`web/assets/`): tema oscuro con acento rojo `#dc1f3a`,
  tokens en `docs/DESIGN.md`, layout responsive con sidebar, TOC activo, selector de idioma
  ES/EN que conserva la lección, progreso local en `localStorage` (`N / 16`), botón para marcar
  lecciones completadas, copiar código con fallback y menú móvil accesible. Sin dependencias
  npm, sin recursos externos y sin estilos/scripts inline.
- **Playground WebAssembly aislado** (`engine/` + `web/assets/playground-worker.js`): intérprete
  didáctico de Blood compilado a `wasm32-unknown-unknown` sin imports de host (`caps: []`),
  ejecutado en un Web Worker con `blood_run(src, mut out) -> i32` (buffer de salida de 65540
  bytes con cabecera u32 little-endian y truncado seguro), límite de 250 000 pasos, profundidad
  máxima 256, salida máxima 64 KiB y timeout de 5 s en cliente.

## Cómo instalar y ejecutar

Requisitos: Blood `0.0.24`, Clang 16+ (con `wasm-ld`), Python 3 y Node 20+ para las pruebas JS;
navegador moderno con WebAssembly y Web Workers para el playground.

```sh
# 1. Instalar toolchain fijado
blood toolchain install 0.0.24

# 2. Validar (check, test, lint y build)
./scripts/odd.sh validate all

# 3. Construir motor wasm + binario servidor
./scripts/build.sh

# 4. Arrancar el servidor local en http://127.0.0.1:8080/ (redirige a /es/)
./scripts/run.sh
# Alternativas: PORT=9000 ./scripts/run.sh
#               ./target/bloody-manual --port 9000
```

La aplicación queda disponible en `http://127.0.0.1:8080/es/` y `http://127.0.0.1:8080/en/`.
El binario informa `bloody-manual 1.0.0` con `--version`.

## Cambios relevantes

- Versión sincronizada a `1.0.0` en `app/package.blood`, `engine/package.blood`,
  `odd.config.json` (`project.version: "v1.0.0"`) y salida `--version` del CLI.
- Documentación sincronizada con el código real: README, arquitectura (módulos, ABI
  `blood_run(src, out)` con cabecera u32 LE y clamp, flujo de datos y pruebas), contratos y
  plan de hitos. Notas de release y checklist de release actualizados.
- **CI** (`.github/workflows/ci.yml`) para push/PR a `dev`/`main`: Ubuntu, Clang y lld,
  Python 3, Node 20, instalación de Blood 0.0.24 con el instalador oficial y ejecución de
  `./scripts/odd.sh validate all`.
- **Plantilla de PR** (`.github/pull_request_template.md`) con resumen, motivación, cambios,
  cómo se probó y riesgos.
- Validación local: `./scripts/odd.sh validate all` en verde con **48 pruebas Blood**
  (27 `app/` + 21 `engine/`) y **11 pruebas JS** (`node --test`), además de
  `engine/check-wasm.mjs` para el wasm compilado.

## Requisitos y limitaciones conocidas

- **Blood 0.0.24 es pre-alpha**: la sintaxis, APIs y comportamiento pueden cambiar entre
  versiones. El proyecto fija la toolchain `0.0.24` en `workspace.blood`.
- **Criptografía/TLS no auditados**: no se usan en este proyecto; no se recomienda su uso en
  producción.
- **Subconjunto del playground**: el intérprete del navegador solo soporta el subconjunto
  documentado en `docs/CONTENT.md` §6 (funciones, `let`, `if`, `for`, `test`/`assert`,
  `dbg`, strings e interpolación, aritmética/lógica, `std.text.show` y `std.num.*` acotados).
  No soporta ownership, efectos, structs, enums, `match`, `Option`/`Vec`, cierres ni
  `std.sys.*`; no sustituye al compilador real de Blood.
- **Servidor local**: escucha en `127.0.0.1` y está pensado para desarrollo/QA; el progreso se
  guarda solo en `localStorage` del navegador, sin cuentas ni backend de usuarios.
- **Build del playground**: requiere generar `web/assets/playground.wasm` con
  `./scripts/build.sh` (no se versiona).
- **QA visual**: capturas reales en `docs/screenshots/` (p. ej. `home-es.png` y
  `playground-success.png`) y resultados en `docs/QA.md`, a cargo del workstream de QA (en
  curso, aún sin PR abierto).
- **CI**: el workflow no se ha ejecutado en GitHub Actions desde el entorno local; su primera
  ejecución real queda pendiente tras el merge a `dev`.

## Enlaces permitidos

Los únicos enlaces externos del sitio y la documentación son:

- https://blood-lang.org/
- https://github.com/anomalyco/blood
- https://keiberup.dev/
- https://github.com/metalpoch/bloody-manual
