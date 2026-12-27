# Plan de proyecto — bloody-manual

Cada hito termina en una versión **usable** publicada en `main`.
Los hitos viven también en `odd.config.json` → `milestones`; mantén ambos sincronizados.

## Hitos

| Versión | Hito | Contenido | Estado |
|---------|------|-----------|--------|
| `v0.1.0` | Fundaciones | Scaffold web en Blood + HTML5 que compila y se sirve; comandos reales y `validate all` en verde; estructura de navegación, tokens visuales de Blood y páginas base (instalación y sintaxis) | completado / consolidado en `v1.0.0` |
| `v0.2.0` | Contenido por niveles | 16 lecciones ES/EN (instalación, sintaxis, primeros pasos, librería estándar, ownership, ejercicios), ejercicios con resultados esperados, selector de idioma ES/EN | completado / consolidado en `v1.0.0` |
| `v0.3.0` | Aplicaciones reales y ejecución segura | Tutoriales de CLI, servidor web, app de escritorio y ASM/FFI/WASM; playground Blood en WebAssembly aislado y seguro en el navegador | completado / consolidado en `v1.0.0` |
| `v1.0.0` | Pulido y release | QA real y visual con capturas en `docs/screenshots/`, documentación sincronizada, release estable publicada y etiquetada | **publicado** (tag `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)) |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.
> Los hitos `v0.1.0`–`v0.3.0` se integraron de forma continua en `dev` y se consolidaron en la
> release `v1.0.0`.

## Estado de releases

- **`v0.1.0`** — completado e integrado en `dev` (PRs #1, #2, #3, #4, #8); consolidado en
  `v1.0.0`.
- **`v0.2.0`** — completado e integrado en `dev` (PRs #5 y #6); consolidado en `v1.0.0`.
- **`v0.3.0`** — completado e integrado en `dev` (PR #7, backend y frontend); consolidado en
  `v1.0.0`.
- **`v1.0.0`** — **publicado** (merge `dev` → `main` PR #15, commit `1f66305`; tag anotado
  `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)):
  - versión `1.0.0` en manifiestos/CLI/`odd.config.json`;
  - `./scripts/odd.sh validate all` en verde (48 pruebas Blood + 12 JS, lint 0 findings, build);
  - CI en GitHub Actions verde (run `52063388299`, `validate all` en 1m57s);
  - QA real/visual en Chromium 161 completada en `docs/QA.md`, con 14 capturas en
    `docs/screenshots/`, I1/I2 resueltas y veredicto **APTO CON RESERVAS** (reserva: Firefox no
    disponible en el entorno, V5 `NO PROBADO`);
  - README, arquitectura, plan, checklist y notas de release sincronizados; sincronización
    post-release en este PR (`docs/post-release`, base `main`).

## Flujo de ramas

- `main`: solo versiones estables etiquetadas (`vX.Y.Z`).
- `dev`: integración; todo PR de agente apunta aquí.
- Ramas de trabajo: `<tipo>/<area>-<descripcion>` (`feat/...`, `fix/...`, `docs/...`,
  `test/...`, `chore/...`).

## Etapas ODD

1. **Semilla**: `odd.config.json` + `docs/SCOPE.md` + `docs/PLAN.md` + `docs/DESIGN.md` +
   contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`).
2. **Raíces**: scaffold validable y ramas `main`/`dev`.
3. **Ramas**: workstreams disjuntos en worktrees/paneles; PRs a `dev`.
4. **Poda**: revisión independiente contra `dev` actualizado.
5. **Cosecha**: merge a `main`, tag, release, QA y docs.
6. **Reflexión**: actualizar plan y configuración.

## Workstreams

| Panel | Workstream | Rama | Archivos | Estado |
|-------|------------|------|----------|--------|
| `mb-1` | Motor del playground Blood→Wasm | `feat/engine-playground` | `engine/**` | fusionado en `dev` (PR #7) |
| `mb-2` | Backend Blood (HTTP, contenido, i18n, plantillas, tests) | `feat/backend-web`, `fix/backend-csp-wasm` | `app/**` | fusionado en `dev` (PR #4; CSP `'wasm-unsafe-eval'` en PR #11) |
| `mb-3` | Frontend (tokens, CSS, JS, worker, logos) | `feat/frontend-web`, `fix/frontend-engine-abi`, `fix/frontend-playground-multi` | `web/**`, `docs/DESIGN.md` | fusionado en `dev` (PR #1; ABI en PR #3; multi-playground en PR #12) |
| `mb-4` | Contenido en español (16 lecciones) | `feat/content-es` | `content/es/**` | fusionado en `dev` (PR #5) |
| `mb-5` | Contenido en inglés (16 lecciones) | `feat/content-en` | `content/en/**` | fusionado en `dev` (PR #6) |
| `mb-review` | Revisión independiente de PRs | — | solo lectura | PRs #1–#14 revisados y fusionados; merge `dev` → `main` en PR #15 |
| `mb-qa` | QA real y visual / capturas | `docs/qa-evidence` | `docs/QA.md`, `docs/screenshots/**` | fusionado en `dev` (PR #10; 14 capturas, I1/I2 resueltas, APTO CON RESERVAS, Firefox no disponible) |
| `mb-docs` | Sincronización de docs y release | `docs/release-v1`, `docs/release-final`, `docs/post-release` | `README.md`, `docs/**`, `odd/**`, `.github/**`, versión | PRs #9 y #14 fusionados; sincronización post-release en este PR (`docs/post-release`) |
| — | Fix CI | `fix/ci-pkg-fetch` | `.github/workflows/ci.yml` | fusionado en `dev` (PR #13; CI verde run `52063388299`) |

## Próximos pasos / backlog

- [x] Definir tareas y contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`, `odd/tasks/`).
- [x] Asignar workstreams con archivos disjuntos y paneles.
- [x] Revisar y fusionar PRs en `dev` (#1–#14: implementadores, docs/release #9, QA #10,
      fixes #11/#12, CI #13 y sincronización pre-release #14).
- [x] Validar `./scripts/odd.sh validate all` en `dev` (48 pruebas Blood + 12 JS, lint 0
      findings, build OK).
- [x] Configurar y verificar CI en `.github/workflows/ci.yml` (Blood 0.0.24 + Clang + Node +
      `blood pkg fetch`); run verde `52063388299` (`validate all` en 1m57s).
- [x] QA real/visual en Chromium 161 con 14 capturas en `docs/screenshots/`, I1/I2 resueltas y
      veredicto **APTO CON RESERVAS** (reserva declarada: Firefox no disponible en el entorno).
- [x] Sincronizar README, arquitectura, versión `1.0.0`, notas de release y checklist.
- [x] Publicar `v1.0.0`: merge `dev` → `main` (PR #15, commit `1f66305`), tag anotado
      `v1.0.0` y GitHub Release con `docs/release-notes-v1.0.0.md` y capturas
      (https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0).
- [ ] QA en Firefox de escritorio cuando haya binario disponible (reserva del veredicto QA,
      V5 `NO PROBADO`).
- [ ] Añadir prueba dedicada del timeout de 5 s en cliente (G7 figura como `NO PROBADO` en
      `docs/QA.md`; el límite de pasos del motor sí está cubierto).
- [ ] Worktrees/paneles/ramas temporales: el orquestador los conserva/cierra tras la
      publicación (nota; fuera de este PR).
- [ ] Hosting/despliegue público continuo (fuera de alcance de `v1.0.0`; ejecución local).
