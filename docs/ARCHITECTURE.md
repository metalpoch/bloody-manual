# Arquitectura — bloody-manual

> Fuente de verdad de stack y comandos: `odd.config.json`. Contrato de integración detallado:
> `docs/CONTRACTS.md`. Formato de contenido: `docs/CONTENT.md`.

## Stack

- Lenguajes: Blood 0.0.24, HTML5, CSS (y JavaScript de mejora progresiva del navegador para
  interacción/playground, sin dependencias npm).
- Toolchain: Blood (mín. 0.0.24) — instalación oficial; Clang 16+ para build nativo/WASM;
  Python 3 para `scripts/odd.sh`; Node 20+ opcional para pruebas JS.
- Gestor de paquetes: `blood pkg` (workspace con `workspace.blood`).
- Plataformas: Linux (desarrollo/servidor) y navegadores web de escritorio (Chromium/Firefox).
- Entrypoint servidor: `bloody_manual.main` (`app/src/main.blood`).
- Entrypoint motor Wasm: `bloody_engine.run` (`engine/src/main.blood`).

## Estructura del repositorio

```text
bloody-manual/
├── workspace.blood        # workspace Blood: app + engine, toolchain 0.0.24
├── app/                   # paquete Blood del servidor (bloody_manual)
│   ├── package.blood      # deps: http, md
│   └── src/               # main, router/handlers, content parser, i18n, render, tests
├── engine/                # paquete Blood del intérprete didáctico (bloody_engine)
│   └── src/               # lexer, parser, eval, runtime, exports wasm, tests
├── web/                   # frontend estático
│   ├── assets/            # styles.css, app.js, playground-worker.js, logo.svg, favicon.svg
│   │                      # (playground.wasm generado por build; ignorado en git)
│   └── tests/             # pruebas JS opcionales (node --test)
├── content/
│   ├── es/*.lesson        # 16 lecciones en español
│   └── en/*.lesson        # 16 lecciones en inglés
├── docs/                  # alcance, plan, arquitectura, contratos, contenido, diseño, QA
├── odd/                   # prompts, tareas, checklists
├── scripts/               # odd.sh, build.sh, run.sh, test.sh
├── odd.config.json        # configuración ODD (fuente de verdad)
└── target/                # artefactos de build (ignorado en git)
```

## Componentes y módulos

| Módulo / ruta | Responsabilidad | Depende de |
|---------------|-----------------|------------|
| `app/src/main.blood` | CLI (`--port`, `--help`, `--version`), resolución de dirs, arranque `http.serve` | `http`, `std.sys.Host` |
| `app/src/site.blood` (o similar) | Capa `http.App`: rutas, assets, cabeceras de seguridad, errores | `http`, `site.content` |
| `app/src/content.blood` | Parseo de `.lesson` (cabecera + cuerpo), catálogo/navegación, sustitución `{{lang}}`, render Markdown | `md`, `std.sys.Fs` |
| `app/src/i18n.blood` | Cadenas de UI ES/EN, nombres de nivel, labels `data-label-*` | — |
| `app/src/view.blood` | Plantillas HTML5 (layout, home, lección, 404), escape seguro | `html` (vía `http`/`pkg/html`) |
| `engine/src/*` | Lexer/parser/evaluador del subconjunto Blood, límites, formato de salida, exports wasm | `std` puro (`caps: []`) |
| `web/assets/styles.css` | Tokens visuales Blood, layout responsive, componentes, estados | `docs/DESIGN.md` |
| `web/assets/app.js` | Menú móvil, TOC, copiar, progreso localStorage, loaders de playground | DOM APIs |
| `web/assets/playground-worker.js` | Carga `playground.wasm`, protocolo de mensajes, timeout/límites | Web Worker + WebAssembly |
| `content/{es,en}` | Lecciones Markdown + ejemplos `bloodrun` | Contrato `docs/CONTENT.md` |

## Flujo de datos / control

```text
Navegador
  GET /es/syntax
    -> Blood http.App (app/)
       -> lee content/es/syntax.lesson (std.sys.Fs)
       -> parsea cabecera + cuerpo, sustituye {{lang}}
       -> md.to_html_with(gfm) -> HTML del cuerpo
       -> plantilla HTML (layout + sidebar + TOC + pager + labels)
       -> respuesta 200 con CSP/seguridad
  GET /assets/app.js, styles.css, playground-worker.js, playground.wasm
    -> http.serve_file seguro desde web/assets (GET/HEAD)

Playground (cliente)
  click Ejecutar
    -> app.js -> postMessage({type:"run", source})
    -> Web Worker (playground-worker.js)
       -> fetch("/assets/playground.wasm") (cero imports)
       -> blood_alloc + copiar UTF-8
       -> blood_run(ptr, len) -> intérprete Blood en Wasm (límite 250k pasos)
       -> leer buffer resultado (blood_result_ptr/len)
       -> postMessage({type:"result", ok, output})
    -> app.js muestra salida/errores (timeout 5s, recrea worker si cuelga)
```

Efectos externos: solo `std.sys.Fs` (lectura de contenido y assets) y `std.sys.Net`
servidor HTTP en `app/`; el motor `engine/` es puro (`caps: []`, sin imports Wasm) y el
frontend no usa red externa (CSP `connect-src 'self'`).

## Decisiones de diseño (ADR ligero)

| Fecha | Decisión | Alternativas | Motivo |
|-------|----------|--------------|--------|
| 2026-12-27 | Servidor HTTP en Blood con `pkg/http` sirviendo páginas SSR + assets | Sitio estático puro; generador offline | Usa Blood como lenguaje principal, permite i18n/rutas y cabeceras de seguridad dinámicas; mantiene assets simples |
| 2026-12-27 | Contenido en archivos `.lesson` Markdown con cabecera simple y render `pkg/md` | JSON/Blood data; HTML escrito a mano | Autores escriben contenido cómodamente por idioma, sin editar código; parser simple y testeable |
| 2026-12-27 | Playground como intérprete didáctico en Blood compilado a `wasm32-unknown-unknown` con cero imports | Compilar Blood en navegador; ejecución en servidor; intérprete JS | Aislamiento real (WebAssembly sandbox sin host), sin riesgo de ejecutar código en servidor, y mantiene Blood como lenguaje del motor |
| 2026-12-27 | Subconjunto didáctico documentado en `docs/CONTENT.md` §6 | Intentar Blood completo | Alcance acotado y verificable; el sitio remite al compilador real para casos avanzados |
| 2026-12-27 | Progreso solo en `localStorage`; sin backend de usuarios | Cuentas/DB | Simplicidad, privacidad y cero persistencia en servidor |
| 2026-12-27 | JS mínimo de mejora progresiva para interacción/playground | Solo SSR; framework frontend | El HTML funciona sin JS para lectura/navegación; JS solo para playground, TOC, progreso y menú móvil |

## Pruebas y validación

- Comandos ODD: `./scripts/odd.sh validate all` →
  - `check`: `blood check` (workspace app + engine)
  - `test`: `./scripts/test.sh` (`blood test` + `node --test web/tests/*.test.mjs` si existen)
  - `lint`: `blood lint`
  - `build`: `./scripts/build.sh` (wasm del motor + binario servidor)
- Estrategia:
  - **Motor**: tests unitarios/inyección de fallos en Blood (lexer/parser/eval, errores,
    límites, recursión); smoke en Node del wasm (cero imports, ejecución y estados).
  - **Backend**: tests unitarios de parser/contenido/i18n/render y tests de integración HTTP
    con `http` testkit/MemFs/TempDir: rutas, 200/302/404/405, cabeceras de seguridad,
    selector de idioma, assets seguros y path traversal.
  - **Frontend**: QA real en Chromium/Firefox (navegación, idioma, responsive, teclado,
    progreso, copiar, playground con ejemplos válidos e inválidos, error por wasm ausente).
  - **Contenido**: validación de 16 lecciones por idioma, paridad de slugs, enlaces permitidos
    y compilación real (`blood test`) de cada snippet `bloodrun`.
- CI: `.github/workflows/ci.yml` (pendiente en hito de release: setup Blood 0.0.24 + Clang +
  Node, ejecutar `./scripts/odd.sh validate all`).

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
