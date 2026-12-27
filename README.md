# bloody-manual

> Tutorial web interactivo para conocer y dominar el lenguaje de programación Blood.

Manual bilingüe (ES/EN) con 16 lecciones por niveles (Fundamentos, Esenciales, Sistemas y
Aplicaciones), ejercicios prácticos y un playground que ejecuta un subconjunto de Blood en el
navegador dentro de un WebAssembly aislado (Web Worker, cero imports).

## Estado actual

- Versión: **v1.0.0** publicada (tag `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)).
  QA real y visual completada en Chromium 161 con veredicto **APTO CON RESERVAS** (reserva:
  Firefox no disponible en el entorno); ver `docs/QA.md`, `docs/PLAN.md` y
  `docs/release-notes-v1.0.0.md`.
- Calidad: `./scripts/odd.sh validate all` en verde (48 pruebas Blood + 12 JS) y CI de GitHub
  Actions en verde (run `52063388299`).
- Flujo de trabajo: **ODD (Organic Driven Development)** — ver `docs/ORCHESTRATION.md`.
- Configuración del proyecto: `odd.config.json` (stack, alcance, comandos, hitos, agentes, QA).
- Contratos de integración: `docs/CONTRACTS.md` y `docs/CONTENT.md`.

## Funcionalidades

- **16 lecciones en español e inglés** organizadas en 4 niveles:
  Fundamentos, Esenciales, Sistemas y Aplicaciones.
- **Selector de idioma** ES/EN que conserva la lección actual.
- **Progreso local** en `localStorage` (barra, contador `N / 16` y lecciones completadas).
- **Navegación** por sidebar, lección anterior/siguiente y tabla de contenidos (TOC).
- **Copiar código** con botón por bloque y feedback accesible.
- **Playground aislado**: ejecuta ejemplos `bloodrun` en un Web Worker con un motor Blood
  compilado a WebAssembly, sin imports de host, con límites de pasos, salida y timeout.
- **Servidor SSR en Blood** (`pkg/http` + `pkg/md`) con rutas ES/EN, `/healthz`, assets
  estáticos seguros y cabeceras de seguridad (CSP estricta incluida).
- **Identidad visual Blood** propia (tema oscuro, acento rojo, SVG locales, accesible y
  responsive; ver `docs/DESIGN.md`).

## Requisitos

- [Blood](https://blood-lang.org/) `0.0.24` (ver `odd.config.json` → `stack.toolchain`)
- Clang 16+ (build nativo y WebAssembly con `wasm-ld`)
- Python 3 (`scripts/odd.sh`)
- Node 20+ (pruebas JS del frontend incluidas en `./scripts/odd.sh validate all`)
- Navegador moderno con WebAssembly y Web Workers para el playground

## Inicio rápido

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
```

El servidor lee `content/` y `web/` desde la raíz del repo; se pueden cambiar con
`BLOODY_MANUAL_CONTENT_DIR` y `BLOODY_MANUAL_WEB_DIR`. `--help` y `--version` muestran la ayuda
y la versión del binario.

## Docker

La imagen multi-stage compila el motor wasm y el servidor Blood (Blood 0.0.24 + Clang/LLD +
Node 22) y ejecuta una imagen final mínima `debian:bookworm-slim` como usuario no-root con
`HEALTHCHECK` en `/healthz`.

```sh
# Construir la imagen
docker build -t bloody-manual:local .

# Ejecutar en http://127.0.0.1:8080/ (redirige a /es/)
docker run --rm --name bloody-manual -p 8080:8080 bloody-manual:local

# O con Docker Compose (incluye healthcheck y restart unless-stopped)
docker compose up --build -d
```

Guía completa (variables, puerto/`HOST`, validación con `curl`, playground, tamaño y
troubleshooting): [docs/DOCKER.md](docs/DOCKER.md).

## Estructura

```text
bloody-manual/
├── workspace.blood       # workspace Blood: app + engine (toolchain 0.0.24)
├── app/                  # servidor HTTP Blood (pkg/http + pkg/md), i18n, vistas y tests
├── engine/               # intérprete didáctico Blood → WebAssembly, tests y check-wasm.mjs
├── web/                  # assets estáticos (CSS, JS, worker, logos) y tests JS
├── content/{es,en}/      # 16 lecciones por idioma en formato .lesson
├── docs/                 # alcance, plan, arquitectura, contratos, diseño, QA y release notes
├── odd/                  # prompts, tareas, checklists
├── scripts/              # odd.sh, build.sh, run.sh, test.sh
├── .github/              # workflow de CI y plantilla de PR
├── Dockerfile            # build multi-stage (builder Blood/Wasm + runtime slim no-root)
├── docker-compose.yml    # servicio web con healthcheck y puerto 8080
└── odd.config.json       # configuración ODD (fuente de verdad)
```

## Capturas

Capturas reales de QA en Chromium 161 sobre el servidor real: **14 PNG** en
`docs/screenshots/` (ver `docs/QA.md`).

![Home en español](docs/screenshots/home-es.png)

*Home ES (`docs/screenshots/home-es.png`).*

![Playground con ejecución correcta](docs/screenshots/playground-success.png)

*Playground en `/es/syntax` con ejecución correcta (`docs/screenshots/playground-success.png`).*

Otras capturas: `home-en.png`, `lesson-syntax-es.png`, `playground-error.png`,
`playground-multiblock.png`, `notfound-es.png`, `tablet-home.png`, `tablet-lesson.png`,
`mobile-home.png`, `mobile-home-en.png`, `mobile-lesson.png`, `mobile-nav-open.png` y
`mobile-playground.png`.

## Documentación

- [Alcance](docs/SCOPE.md) — problema, objetivos, no-objetivos y definición de hecho.
- [Plan y releases](docs/PLAN.md) — hitos y estado de versiones.
- [Arquitectura](docs/ARCHITECTURE.md) — stack, módulos, decisiones y pruebas.
- [Contratos](docs/CONTRACTS.md) — rutas HTTP, HTML, assets, motor Wasm y protocolo worker.
- [Contenido](docs/CONTENT.md) — formato `.lesson`, lecciones y subconjunto `bloodrun`.
- [Diseño](docs/DESIGN.md) — sistema visual, tokens y principios.
- [QA](docs/QA.md) — matriz de validación, checklist y resultados.
- [Docker](docs/DOCKER.md) — build, ejecución, Compose, healthcheck y troubleshooting.
- [Notas de release v1.0.0](docs/release-notes-v1.0.0.md) — características, instalación y
  limitaciones conocidas.
- [Orquestación ODD](docs/ORCHESTRATION.md) — cómo trabajan agentes y humano.
- [Contribuir](CONTRIBUTING.md) — ramas, commits, PRs y revisión.

## Licencia

MIT © 2026 Metalpoch
