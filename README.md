# bloody-manual

> Tutorial web interactivo para conocer y dominar el lenguaje de programación Blood.

Manual bilingüe (ES/EN) con 16 lecciones por niveles (Fundamentos, Esenciales, Sistemas y
Aplicaciones), ejercicios prácticos y un playground que ejecuta un subconjunto de Blood en el
navegador dentro de un WebAssembly aislado (Web Worker, cero imports).

## Estado actual

- Versión: **v0.0.1** (ver `docs/PLAN.md` y releases).
- Flujo de trabajo: **ODD (Organic Driven Development)** — ver `docs/ORCHESTRATION.md`.
- Configuración del proyecto: `odd.config.json` (stack, alcance, comandos, hitos, agentes, QA).
- Contratos de integración: `docs/CONTRACTS.md` y `docs/CONTENT.md`.

## Requisitos

- [Blood](https://blood-lang.org/) `0.0.24` (ver `odd.config.json` → `stack.toolchain`)
- Clang 16+ (build nativo y WebAssembly con `wasm-ld`)
- Python 3 (scripts ODD) y Node 20+ opcional (pruebas JS del frontend)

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
```

## Estructura

```text
bloody-manual/
├── workspace.blood       # workspace Blood: app + engine (toolchain 0.0.24)
├── app/                  # servidor HTTP Blood (pkg/http + pkg/md) y tests
├── engine/               # intérprete didáctico Blood → WebAssembly y tests
├── web/                  # assets estáticos (CSS, JS, worker, logos)
├── content/{es,en}/      # 16 lecciones por idioma en formato .lesson
├── docs/                 # alcance, plan, arquitectura, contratos, diseño, QA
├── odd/                  # prompts, tareas, checklists
├── scripts/              # odd.sh, build.sh, run.sh, test.sh
└── odd.config.json       # configuración ODD (fuente de verdad)
```

## Documentación

- [Alcance](docs/SCOPE.md) — problema, objetivos, no-objetivos y definición de hecho.
- [Plan y releases](docs/PLAN.md) — hitos y estado de versiones.
- [Arquitectura](docs/ARCHITECTURE.md) — stack, módulos, decisiones y pruebas.
- [Contratos](docs/CONTRACTS.md) — rutas HTTP, HTML, assets, motor Wasm y protocolo worker.
- [Contenido](docs/CONTENT.md) — formato `.lesson`, lecciones y subconjunto `bloodrun`.
- [Diseño](docs/DESIGN.md) — sistema visual, tokens y principios.
- [QA](docs/QA.md) — matriz de validación, checklist y resultados.
- [Orquestación ODD](docs/ORCHESTRATION.md) — cómo trabajan agentes y humano.
- [Contribuir](CONTRIBUTING.md) — ramas, commits, PRs y revisión.

## Licencia

MIT © 2026 Metalpoch
