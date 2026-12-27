# bloody-manual

> Tutorial web interactivo para conocer y dominar el lenguaje de programación Blood.

Manual bilingüe (ES/EN) con una experiencia v2 por etapas: landing cinematográfica, ruta del
curso, lecciones divididas en pasos con medios **Bloodshot**, laboratorio dedicado de Blood en
WebAssembly, comparador **Go ↔ Blood** y un servidor propio escrito en Blood. También se
distribuye como imagen Docker multi-stage.

## Estado actual

- Versión: **v2.1.1** publicada (tag `v2.1.1`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1)).
  Ver `docs/PLAN.md` y `docs/release-notes-v2.1.1.md`; `v2.1.0` y `v2.0.0` quedan como
  releases históricas superseded.
- Calidad: `./scripts/odd.sh validate all` en verde (**60 pruebas Blood + 28 JS = 88 tests**,
  lint 0 findings y build completo); CI en verde en los PRs v2 fusionados.
- QA v2.1.1 completada en Chromium 161 con veredicto **APTO CON RESERVAS**: **155/155 OK**
  (136 de syntax highlighting + 19 de regresión rápida), **0 incidencias** y **17 capturas**
  reales en `docs/screenshots/` (10 refrescadas por el resaltado de código; la sonda HTTP
  v2.1 de 1823/1823 se conserva). Reserva declarada: Firefox no disponible en el entorno.
  Resultados completos en `docs/QA.md`.
- Flujo de trabajo: **ODD (Organic Driven Development)** — ver `docs/ORCHESTRATION.md`.
- Configuración del proyecto: `odd.config.json` (stack, alcance, comandos, hitos, agentes, QA).
- Contratos de integración: `docs/REDESIGN.md` (experiencia v2), `docs/GO-COMPARE.md`
  (comparador Go ↔ Blood), `docs/CONTRACTS.md` y `docs/CONTENT.md`.

## Experiencia v2

- **Landing cinematográfica** (`/{lang}/`): hero con vídeo Bloodshot, manifiesto, bandas por
  nivel, avance de la ruta y CTA al comparador Go ↔ Blood; sin enciclopedia ni sidebar.
- **Ruta del curso** (`/{lang}/ruta`): mapa de 16 lecciones en 4 niveles con progreso local y
  banner `.go-banner` hacia el comparador.
- **Lecciones por pasos** (`/{lang}/{slug}`): el cuerpo se divide por encabezados `##` en pasos
  navegables (teclado ←/→, progreso y URL); directivas `video`/`still` con medios Bloodshot y
  lecciones sin editor inline.
- **Syntax highlighting en codeblocks estáticos**: tokenizadores **lossless** en `app.js` para
  Blood/Bloodrun, Go, shell, C, JS, ASM y JSON que emiten spans `.tok .tok--*` con los tokens
  `--syntax-*`; `text`/`plain` quedan planos, el `textContent` es idéntico al original y
  Copiar / "Abrir en laboratorio" conservan el source exacto. Aplica a lecciones y comparador
  (las capturas reflejan el resaltado).
- **Comparador Go ↔ Blood** (`/{lang}/go`): **14 comparaciones 1 a 1** bilingües con ejemplos
  Go 1.26 y Blood 0.0.24 verificados (sintaxis, tipos, errores, datos, memoria, concurrencia y
  tooling), índice de 14 anclas con activo por scroll/click, columnas Go/Blood lado a lado
  (stack en móvil), Copiar en ambos, Abrir en laboratorio solo para Blood, sin editores ni
  ejecución inline. Enlace `Go` en topbar con `aria-current="page"` y selector de idioma que
  conserva `/go`.
- **Laboratorio dedicado** (`/{lang}/lab`): editor con resaltado, 7 retos bilingües
  (`lab-presets.json`), borrador en `localStorage`, atajo Ctrl/Cmd+Enter y ejecución aislada en
  Web Worker + WebAssembly (cero imports de host, 250 000 pasos, timeout de 5 s).
- **Medios Bloodshot** generados con Blood (`motion/films/`): `hero-loop.mp4`,
  `memory-loop.mp4`, `effects-loop.mp4`, `wasm-loop.mp4` y stills `level-0.jpg`..`level-3.jpg`
  + `lab-poster.jpg`; fuentes locales Anton e IBM Plex Mono.
- **Progreso local v2**: `localStorage` (`bloody-manual:progress:v2`) para secciones y pasos, y
  `bloody-manual:lab-draft:v2` para el borrador del laboratorio.
- **Servidor SSR en Blood** (`pkg/http` + `pkg/md`): rutas ES/EN, `/es/ruta`, `/es/go`,
  `/es/lab`, assets anidados (fuentes, medios, JSON y wasm), `/healthz` y cabeceras de
  seguridad (CSP con `'wasm-unsafe-eval'` y `media-src 'self'`).
- **Docker**: `Dockerfile` multi-stage (builder con Blood 0.0.24 + Clang/LLD + Node 22; runtime
  `debian:bookworm-slim` no-root con healthcheck) y `docker-compose.yml`.

## Requisitos

- [Blood](https://blood-lang.org/) `0.0.24` (ver `odd.config.json` → `stack.toolchain`)
- Clang 16+ (build nativo y WebAssembly con `wasm-ld`)
- Python 3 (`scripts/odd.sh`) y Node 20+ (pruebas JS del frontend)
- Navegador moderno con WebAssembly y Web Workers para el laboratorio
- Opcional: Docker Engine 24+ y Docker Compose v2 para ejecutar en contenedor

## Inicio rápido

### Local

```sh
# 1. Instalar toolchain fijado
blood toolchain install 0.0.24

# 2. Validar (check, test, lint, build)
./scripts/odd.sh validate all

# 3. Construir motor wasm + binario servidor
./scripts/build.sh

# 4. Arrancar en http://127.0.0.1:8080/ (redirige a /es/)
./scripts/run.sh
# o: PORT=9000 ./scripts/run.sh
# o: ./target/bloody-manual --port 9000
# para exponer en todas las interfaces: --host 0.0.0.0 (o HOST=0.0.0.0)
```

Rutas principales: `/es/` (landing), `/es/ruta` (mapa), `/es/go` (comparador Go ↔ Blood),
`/es/lab` (laboratorio), `/es/syntax` (lección por pasos), `/en/...` (inglés) y `/healthz`. El
servidor lee `content/` y `web/` desde la raíz del repo; se pueden cambiar con
`BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`. `--help` y `--version` muestran la ayuda
y `bloody-manual 2.1.1`.

### Docker

```sh
# Construir la imagen multi-stage (versión v2.1.1; etiquetas v2.1 y v2)
docker build -t bloody-manual:v2.1.1 -t bloody-manual:v2.1 -t bloody-manual:v2 .

# Ejecutar en http://127.0.0.1:8080/ (redirige a /es/)
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:v2.1.1

# O con Docker Compose (healthcheck + restart unless-stopped)
docker compose up --build -d
```

Guía completa (variables, `HOST`/`--host`, healthcheck, validación con `curl`, tamaño y
troubleshooting): [docs/DOCKER.md](docs/DOCKER.md).

## Estructura

```text
bloody-manual/
├── workspace.blood       # workspace Blood: app + engine (toolchain 0.0.24)
├── app/                  # servidor HTTP Blood (pkg/http + pkg/md), go_compare, i18n, vistas y tests
├── engine/               # intérprete didáctico Blood → WebAssembly, tests y check-wasm.mjs
├── web/                  # CSS, JS, worker, logos, fuentes, medios y tests JS
│   └── assets/           # styles.css, app.js, playground-worker.js, fonts/, media/,
│                         # lab-presets.json (playground.wasm se genera en build)
├── content/{es,en}/      # 16 lecciones por idioma en formato .lesson (pasos ## y medios)
├── motion/               # films Bloodshot (.blood) y fuentes de render
├── docs/                 # alcance, plan, arquitectura, contratos, GO-COMPARE, diseño, QA y notas
├── odd/                  # prompts, tareas, checklists
├── scripts/              # odd.sh, build.sh, run.sh, test.sh, render-media.sh
├── .github/              # workflow de CI y plantilla de PR
├── Dockerfile            # build multi-stage (builder Blood/Wasm + runtime slim no-root)
├── docker-compose.yml    # servicio web con healthcheck y puerto 8080
└── odd.config.json       # configuración ODD (fuente de verdad)
```

## Capturas v2 y v2.1

Capturas reales de QA en Chromium 161 sobre el servidor real: **17 PNG** en
`docs/screenshots/` (13 de la v2.0 + 4 del comparador Go ↔ Blood; 10 refrescadas tras el
fix de syntax highlighting; ver `docs/QA.md`).

![Landing en español](docs/screenshots/home-es.png)

*Landing ES: hero con vídeo Bloodshot, Anton y acento rojo Blood (`docs/screenshots/home-es.png`).*

![Laboratorio ejecutando un preset](docs/screenshots/lab-ejecutando.png)

*Laboratorio dedicado ejecutando un preset con póster, consola y estado OK
(`docs/screenshots/lab-ejecutando.png`).*

![Comparador Go ↔ Blood](docs/screenshots/go-compare-es.png)

*Comparador Go ↔ Blood en español: índice de 14 casos y comparación lado a lado
(`docs/screenshots/go-compare-es.png`).*

Otras capturas: `docs/screenshots/home-en.png`, `docs/screenshots/home-full-es.png`,
`docs/screenshots/home-mobile.png`, `docs/screenshots/ruta-es.png`,
`docs/screenshots/leccion-syntax-paso1.png`, `docs/screenshots/leccion-syntax-paso2.png`,
`docs/screenshots/leccion-ownership-media.png`, `docs/screenshots/leccion-mobile.png`,
`docs/screenshots/lab-error.png`, `docs/screenshots/lab-mobile.png`,
`docs/screenshots/404-es.png`, `docs/screenshots/go-compare-en.png`,
`docs/screenshots/go-compare-detail.png` y `docs/screenshots/go-compare-mobile.png`.

## Documentación

- [Alcance](docs/SCOPE.md) — problema, objetivos, no-objetivos y definición de hecho.
- [Plan y releases](docs/PLAN.md) — hitos y estado de versiones.
- [Rediseño v2](docs/REDESIGN.md) — contrato visual/experiencial: landing, ruta, pasos, lab y
  medios Bloodshot (extendido por `docs/GO-COMPARE.md`).
- [Comparador Go ↔ Blood](docs/GO-COMPARE.md) — contrato y estado del comparador 1 a 1.
- [Arquitectura](docs/ARCHITECTURE.md) — stack, módulos, flujos, decisiones y pruebas.
- [Contratos](docs/CONTRACTS.md) — CLI, rutas HTTP, assets, motor Wasm y protocolo worker.
- [Contenido](docs/CONTENT.md) — formato `.lesson`, pasos `##`, directivas de medios y
  subconjunto `bloodrun`.
- [Diseño](docs/DESIGN.md) — sistema visual v2, tokens y principios.
- [QA](docs/QA.md) — matriz de validación, checklist y resultados.
- [Docker](docs/DOCKER.md) — build, ejecución, Compose, healthcheck y troubleshooting.
- [Notas de release v2.1.1](docs/release-notes-v2.1.1.md) — patch de syntax highlighting
  estático, QA 155/155, capturas y Docker v2.1.1.
- [Notas de release v2.1.0](docs/release-notes-v2.1.0.md) — comparador Go ↔ Blood histórico.
- [Notas de release v2.0.0](docs/release-notes-v2.0.0.md) — rediseño v2 histórico.
- [Notas de release v1.0.0](docs/release-notes-v1.0.0.md) — release histórica anterior.
- [Orquestación ODD](docs/ORCHESTRATION.md) — cómo trabajan agentes y humano.
- [Contribuir](CONTRIBUTING.md) — ramas, commits, PRs y revisión.

## Licencia

MIT © 2026 Metalpoch
