# Arquitectura — bloody-manual

> Fuente de verdad de stack y comandos: `odd.config.json`. Contrato de integración detallado:
> `docs/CONTRACTS.md`. Formato de contenido: `docs/CONTENT.md`.

## Stack

- Lenguajes: Blood 0.0.24, HTML5, CSS (y JavaScript clásico de mejora progresiva del
  navegador para interacción/playground, sin dependencias npm).
- Toolchain: Blood (mín. 0.0.24) — instalación oficial; Clang 16+ para build nativo/WASM;
  Python 3 para `scripts/odd.sh`; Node 20+ para las pruebas JS del frontend.
- Gestor de paquetes: `blood pkg` (workspace con `workspace.blood` y `package.lock`).
- Plataformas: Linux (desarrollo/servidor) y navegadores web de escritorio (Chromium/Firefox).
- Entrypoint servidor: `bloody_manual.main` (`app/src/main.blood`).
- Entrypoint motor Wasm: `bloody_engine.run` → export `blood_run` (`engine/src/main.blood`).

## Estructura del repositorio

```text
bloody-manual/
├── workspace.blood        # workspace Blood: app + engine, toolchain 0.0.24
├── package.lock           # dependencias fijadas (http, md y transitivas)
├── app/                   # paquete Blood del servidor (bloody_manual)
│   ├── package.blood      # deps: http, md; version 1.0.0
│   └── src/
│       ├── main.blood     # CLI, entorno, resolución de dirs, arranque http.serve y tests
│       ├── site.blood     # capa Site: rutas, assets, cabeceras, 404/500/healthz
│       ├── content.blood  # parser .lesson, catálogo de 16 lecciones, Markdown y tests
│       ├── i18n.blood     # cadenas ES/EN, nombres de nivel, APP_VERSION y tests
│       ├── view.blood     # plantillas HTML5 (home/lección/404/500) y escape y tests
│       └── site_tests.blood # integración HTTP con http.TestReq/MemFs
├── engine/                # paquete Blood del intérprete didáctico (bloody_engine)
│   ├── package.blood      # caps: [], ffi symbols: ["blood_run"]; version 1.0.0
│   ├── check-wasm.mjs     # verificación Node del wasm (cero imports, salida, límites)
│   └── src/
│       ├── main.blood     # export wasm blood_run(src, mut out) -> i32
│       ├── lexer.blood    # tokens, literales, strings e interpolación
│       ├── parser.blood   # AST del subconjunto didáctico y errores con línea/columna
│       ├── eval.blood     # intérprete, límites (250k pasos, 256 depth, 64 KiB salida)
│       └── engine_tests.blood # suite nativa del motor
├── web/                   # frontend estático
│   ├── assets/            # styles.css, app.js, playground-worker.js, logo.svg, favicon.svg
│   │                      # (playground.wasm generado por build; ignorado en git)
│   └── tests/frontend.test.mjs # pruebas node:test de lógica JS y worker
├── content/
│   ├── es/*.lesson        # 16 lecciones en español
│   └── en/*.lesson        # 16 lecciones en inglés
├── docs/                  # alcance, plan, arquitectura, contratos, contenido, diseño, QA, notas
├── odd/                   # prompts, tareas, checklists
├── scripts/               # odd.sh, build.sh, run.sh, test.sh
├── .github/               # workflows/ci.yml y pull_request_template.md
├── odd.config.json        # configuración ODD (fuente de verdad)
└── target/                # artefactos de build (ignorado en git)
```

## Componentes y módulos

| Módulo / ruta | Responsabilidad | Depende de |
|---------------|-----------------|------------|
| `app/src/main.blood` | CLI (`--port N`/`--port=N`/`-h`/`--help`/`--version`), `PORT`, `BLOODY_MANUAL_CONTENT_DIR`/`BLOODY_MANUAL_WEB_DIR`, resolución de dirs, arranque `http.serve` y errores | `http`, `std.sys.Host` |
| `app/src/site.blood` | Capa `http.App` (`Site`): rutas ES/EN, `/healthz`, `/favicon.ico`, assets `/assets/*` seguros, cabeceras de seguridad, páginas 404/405/500 | `http`, `site.content`, `view` |
| `app/src/content.blood` | Parseo validado de `.lesson`, catálogo fijo de 16 lecciones, fallback de sidebar, sustitución `{{lang}}`, render Markdown GFM con `md.to_html_with` | `md`, `std.sys.Fs` |
| `app/src/i18n.blood` | Cadenas de UI ES/EN, nombres de nivel/eyebrow, `DEFAULT_PORT`, `APP_VERSION` | — |
| `app/src/view.blood` | Plantillas HTML5 (shell, home, lección, 404, error), labels `data-label-*` y escape HTML propio (sin `unsafe_html`) | `content`, `i18n` |
| `engine/src/main.blood` | Exportación Wasm `blood_run(src: [u8], mut out: [u8]) -> i32`; escribe cabecera u32 LE + texto UTF-8 con truncado seguro | `lexer`, `parser`, `eval` |
| `engine/src/lexer.blood` | Tokenización del subconjunto (literales, operadores, strings e interpolación, comentarios) | `std` |
| `engine/src/parser.blood` | Parser del subconjunto: funciones, `test`, `let`, control de flujo, expresiones; errores con línea/columna | `std` |
| `engine/src/eval.blood` | Evaluación de tests, builtins, salida legible y límites (`250 000` pasos, profundidad `256`, salida `64 KiB`) | `std` |
| `web/assets/styles.css` | Tokens visuales Blood, layout responsive, componentes, estados y `prefers-reduced-motion` | `docs/DESIGN.md` |
| `web/assets/app.js` | Menú móvil, TOC, copiar, progreso `localStorage`, loaders de playground y timeout de 5 s | DOM APIs |
| `web/assets/playground-worker.js` | Carga `playground.wasm` con cero imports, valida exports, ABI `blood_run`, protocolo de mensajes | Web Worker + WebAssembly |
| `content/{es,en}` | 16 lecciones Markdown + ejemplos `bloodrun` | Contrato `docs/CONTENT.md` |

## Flujo de datos / control

```text
Navegador
  GET /es/syntax
    -> Blood http.App (app/src/site.blood)
       -> lee content/es/syntax.lesson (std.sys.Fs)
       -> parsea cabecera + cuerpo, sustituye {{lang}}
       -> md.to_html_with(gfm, heading_ids) -> HTML del cuerpo
       -> plantilla HTML (layout + sidebar + TOC + pager + labels)
       -> respuesta 200 con CSP y cabeceras de seguridad
  GET /assets/app.js, styles.css, playground-worker.js, playground.wasm
    -> http.serve_file seguro desde web/assets (GET/HEAD, sin traversal)

Playground (cliente)
  click Ejecutar
    -> app.js -> postMessage({id, type:"run", source})
    -> Web Worker (playground-worker.js)
       -> fetch("/assets/playground.wasm") (cero imports)
       -> blood_alloc para fuente UTF-8 y para out (65540 bytes)
       -> blood_run(src_ptr, src_len, out_ptr, out_cap) -> i32
       -> leer out: u32 little-endian N en out[0..4] (clamp a out_cap-4)
          + N bytes UTF-8 en out[4..4+N]
       -> blood_free; postMessage({id, type:"result", ok: rc===0, output})
    -> app.js muestra salida/errores (timeout 5 s; termina y recrea worker si cuelga)
```

Efectos externos: solo `std.sys.Fs` (lectura de contenido y assets) y `std.sys.Net`
servidor HTTP en `app/`; el motor `engine/` es puro (`caps: []`, sin imports Wasm) y el
frontend no usa red externa (CSP `connect-src 'self'`). Las respuestas HTML/ assets /errores
llevan CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
`Permissions-Policy` y `Cache-Control` según `docs/CONTRACTS.md` §3.

## Decisiones de diseño (ADR ligero)

| Fecha | Decisión | Alternativas | Motivo |
|-------|----------|--------------|--------|
| 2026-12-27 | Servidor HTTP en Blood con `pkg/http` sirviendo páginas SSR + assets | Sitio estático puro; generador offline | Usa Blood como lenguaje principal, permite i18n/rutas y cabeceras de seguridad dinámicas; mantiene assets simples |
| 2026-12-27 | Contenido en archivos `.lesson` Markdown con cabecera simple y render `pkg/md` | JSON/Blood data; HTML escrito a mano | Autores escriben contenido cómodamente por idioma, sin editar código; parser simple y testeable |
| 2026-12-27 | Playground como intérprete didáctico en Blood compilado a `wasm32-unknown-unknown` con cero imports | Compilar Blood en navegador; ejecución en servidor; intérprete JS | Aislamiento real (WebAssembly sandbox sin host), sin riesgo de ejecutar código en servidor, y mantiene Blood como lenguaje del motor |
| 2026-12-27 | ABI sin estado global: `blood_run(src, mut out) -> i32` con buffer `out` de 65540 bytes (u32 LE + texto, truncado/clamp) | Buffers globales con `result_ptr`/`result_len` | Llamada pura y reentrante, sin memoria global mutable; el host controla tamaño y liberación con `blood_alloc`/`blood_free` |
| 2026-12-27 | Subconjunto didáctico documentado en `docs/CONTENT.md` §6 | Intentar Blood completo | Alcance acotado y verificable; el sitio remite al compilador real para casos avanzados |
| 2026-12-27 | Progreso solo en `localStorage`; sin backend de usuarios | Cuentas/DB | Simplicidad, privacidad y cero persistencia en servidor |
| 2026-12-27 | JS mínimo de mejora progresiva para interacción/playground | Solo SSR; framework frontend | El HTML funciona sin JS para lectura/navegación; JS solo para playground, TOC, progreso y menú móvil |

## Pruebas y validación

- Comandos ODD: `./scripts/odd.sh validate all` →
  - `check`: `blood check` (workspace app + engine)
  - `test`: `./scripts/test.sh` (`blood test` + `node --test web/tests/*.test.mjs`)
  - `lint`: `blood lint` (0 findings al cierre de v1.0.0)
  - `build`: `./scripts/build.sh` (wasm del motor + binario servidor)
- Suite actual: **48 pruebas Blood** (27 en `app/`, 21 en `engine/`) y **11 pruebas JS**
  (`node --test`), 59 en total. `engine/check-wasm.mjs` verifica además el wasm compilado con
  Node (`node engine/check-wasm.mjs` tras `./scripts/build.sh`).
- Estrategia:
  - **Motor**: pruebas nativas en `engine/src/engine_tests.blood` (lexer/parser/eval,
    errores, recursión, límites de pasos/profundidad/salida, ABI `blood_run` con truncado) y
    smoke/verificación del wasm en Node (cero imports, ejecución y estados).
  - **Backend**: 19 pruebas unitarias de parser/contenido/i18n/render/CLI y 8 pruebas de
    integración HTTP (`app/src/site_tests.blood`) con `http.TestReq`/`MemFs` (27 en total en
    `app/`): rutas, 200/302/404/405/500, cabeceras de seguridad, selector de idioma, assets
    seguros, MIME y path traversal.
  - **Frontend**: pruebas `node:test` de lógica pura (progreso, TOC, labels, persistencia),
    protocolo del worker y ABI/decodificación (11); QA real en Chromium/Firefox para
    navegación, idioma, responsive, teclado, progreso, copiar y playground (ver `docs/QA.md`).
  - **Contenido**: catálogo de 16 lecciones por idioma, paridad de slugs, enlaces permitidos
    y ejemplos `bloodrun` validados con Blood real.
- CI: `.github/workflows/ci.yml` (push/PR a `dev`/`main`): Ubuntu, Clang + lld, Python 3,
  Node 20, instalación de Blood 0.0.24 con el instalador oficial y ejecución de
  `./scripts/odd.sh validate all`. Sin secretos.

## Restricciones y limitaciones conocidas

- Blood 0.0.24 es pre-alpha; criptografía/TLS no auditados (no se usan en el proyecto).
- El playground solo ejecuta el subconjunto de `docs/CONTENT.md` §6; no compila Blood real ni
  soporta ownership/efectos/structs/enums/match/`Option`/`Vec`.
- El servidor escucha en `127.0.0.1`; pensado para ejecución local/desarrollo y QA.
- Requiere `web/assets/playground.wasm` generado por `./scripts/build.sh` (no versionado).
- Navegadores modernos con WebAssembly y Web Workers.

## Cómo extender

1. Lee `odd.config.json`, `docs/SCOPE.md`, `docs/CONTRACTS.md` y `docs/CONTENT.md`.
2. Crea una rama desde `dev` con `./scripts/odd.sh worktree <nombre> <rama>`.
3. Añade módulo + pruebas; actualiza contratos/docs dentro de tu alcance o pídelo en el PR.
4. Valida con `./scripts/odd.sh validate all` y abre PR a `dev`.
