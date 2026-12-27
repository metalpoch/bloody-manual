# Plan de proyecto — bloody-manual

Cada hito termina en una versión **usable** publicada en `main`.
Los hitos viven también en `odd.config.json` → `milestones`; mantén ambos sincronizados.

## Hitos

| Versión | Hito | Contenido | Estado |
|---------|------|-----------|--------|
| `v0.1.0` | Fundaciones | Scaffold web en Blood + HTML5 que compila y se sirve; comandos reales y `validate all` en verde; estructura de navegación, tokens visuales de Blood y páginas base (instalación y sintaxis) | completado / consolidado en `v1.0.0` |
| `v0.2.0` | Contenido por niveles | 16 lecciones ES/EN (instalación, sintaxis, primeros pasos, librería estándar, ownership, ejercicios), ejercicios con resultados esperados, selector de idioma ES/EN | completado / consolidado en `v1.0.0` |
| `v0.3.0` | Aplicaciones reales y ejecución segura | Tutoriales de CLI, servidor web, app de escritorio y ASM/FFI/WASM; playground Blood en WebAssembly aislado y seguro en el navegador | completado / consolidado en `v1.0.0` |
| `v1.0.0` | Pulido y release | QA real y visual con capturas en `docs/screenshots/`, documentación sincronizada, release estable publicada y etiquetada | preparado (pendiente de QA en curso, merge final y tag) |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.
> Los hitos `v0.1.0`–`v0.3.0` se integraron de forma continua en `dev` y se consolidan en la
> release `v1.0.0`; no se publicaron tags intermedios.

## Estado de releases

- **`v0.1.0`** — completado e integrado en `dev` (PRs #1, #2, #3, #4, #8); consolidado en
  `v1.0.0`.
- **`v0.2.0`** — completado e integrado en `dev` (PRs #5 y #6); consolidado en `v1.0.0`.
- **`v0.3.0`** — completado e integrado en `dev` (PR #7, backend y frontend); consolidado en
  `v1.0.0`.
- **`v1.0.0`** — preparado en la rama `docs/release-v1`: versión `1.0.0` en manifiestos/CLI,
  README y arquitectura sincronizados, notas de release y checklist listos, CI y plantilla de
  PR añadidos. Pendiente: finalizar QA real/visual en curso (`docs/QA.md` + capturas, aún sin
  PR abierto), fusionar este PR en `dev`, `validate all` final, merge `dev` → `main`, tag
  anotado `v1.0.0` y GitHub Release.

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
| `mb-2` | Backend Blood (HTTP, contenido, i18n, plantillas, tests) | `feat/backend-web` | `app/**` | fusionado en `dev` (PR #4) |
| `mb-3` | Frontend (tokens, CSS, JS, worker, logos) | `feat/frontend-web` | `web/**`, `docs/DESIGN.md` | fusionado en `dev` (PR #1; ABI en PR #3) |
| `mb-4` | Contenido en español (16 lecciones) | `feat/content-es` | `content/es/**` | fusionado en `dev` (PR #5) |
| `mb-5` | Contenido en inglés (16 lecciones) | `feat/content-en` | `content/en/**` | fusionado en `dev` (PR #6) |
| `mb-review` | Revisión independiente de PRs | — | solo lectura | PRs #1–#8 revisados y fusionados |
| `mb-qa` | QA real y visual / capturas | `docs/qa-evidence` | `docs/QA.md`, `docs/screenshots/**` | en curso (sin PR abierto aún) |
| `mb-docs` | Sincronización de docs y release | `docs/release-v1` | `README.md`, `docs/**`, `odd/**`, `.github/**`, versión | en curso (este PR, pendiente de merge) |

## Próximos pasos / backlog

- [x] Definir tareas y contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`, `odd/tasks/`).
- [x] Asignar workstreams con archivos disjuntos y paneles.
- [x] Revisar y fusionar PRs de implementadores en `dev` (#1–#8).
- [x] Integrar y validar `validate all` en `dev` (48 tests Blood + 11 JS en verde).
- [x] Configurar CI en `.github/workflows/ci.yml` con Blood 0.0.24 + Clang + Node.
- [x] Añadir plantilla de PR y sincronizar documentación/versión `1.0.0`.
- [ ] Completar QA real/visual en Chromium y Firefox con capturas en `docs/screenshots/`
      (rama `docs/qa-evidence` en curso, aún sin PR abierto; si Firefox no está disponible,
      documentar la limitación).
- [ ] Fusionar el PR de docs/release en `dev`; cuando QA abra y fusione su PR, revalidar
      `./scripts/odd.sh validate all` en `dev`.
- [ ] Publicar `v1.0.0`: PR/merge `dev` → `main`, tag anotado `v1.0.0` y GitHub Release con
      `docs/release-notes-v1.0.0.md` y capturas.
- [ ] Verificar la primera ejecución real del workflow de CI en GitHub tras el merge a `dev`
      (no se ejecutó Actions localmente).
- [ ] Hosting/despliegue público continuo (fuera de alcance de `v1.0.0`; ejecución local).
