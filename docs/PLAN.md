# Plan de proyecto — bloody-manual

Cada hito termina en una versión **usable** publicada en `main`.
Los hitos viven también en `odd.config.json` → `milestones`; mantén ambos sincronizados.

## Hitos

| Versión | Hito | Contenido | Estado |
|---------|------|-----------|--------|
| `v0.1.0` | Fundaciones | Scaffold web en Blood + HTML5 que compila y se sirve; comandos reales y `validate all` en verde; estructura de navegación, tokens visuales de Blood y páginas base (instalación y sintaxis) | en curso |
| `v0.2.0` | Contenido por niveles | 16 lecciones ES/EN (instalación, sintaxis, primeros pasos, librería estándar, ownership, ejercicios), ejercicios con resultados esperados, selector de idioma ES/EN | en curso |
| `v0.3.0` | Aplicaciones reales y ejecución segura | Tutoriales de CLI, servidor web, app de escritorio y ASM/FFI/WASM; playground Blood en WebAssembly aislado y seguro en el navegador | en curso |
| `v1.0.0` | Pulido y release | QA real y visual con capturas en `docs/screenshots/`, documentación sincronizada, release estable publicada y etiquetada | planificado |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.

## Estado de releases

- **`v0.1.0`** — en curso: scaffold, contratos, servidor, frontend, motor y contenido inicial.
- **`v0.2.0`** — en curso: contenido ES/EN y selector de idioma.
- **`v0.3.0`** — en curso: tutoriales de aplicaciones reales y playground aislado.
- **`v1.0.0`** — pendiente: QA real/visual, capturas, docs y release.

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

## Workstreams activos

| Panel | Workstream | Rama | Archivos |
|-------|------------|------|----------|
| `mb-1` | Motor del playground Blood→Wasm | `feat/engine-playground` | `engine/**` |
| `mb-2` | Backend Blood (HTTP, contenido, i18n, plantillas, tests) | `feat/backend-web` | `app/**` |
| `mb-3` | Frontend (tokens, CSS, JS, worker, logos) | `feat/frontend-web` | `web/**`, `docs/DESIGN.md` |
| `mb-4` | Contenido en español (16 lecciones) | `feat/content-es` | `content/es/**` |
| `mb-5` | Contenido en inglés (16 lecciones) | `feat/content-en` | `content/en/**` |
| `mb-review` | Revisión independiente de PRs | — | solo lectura |
| `mb-qa` | QA real y visual / capturas | `docs/qa-evidence` | `docs/QA.md`, `docs/screenshots/**` |
| `mb-docs` | Sincronización de docs y release | `docs/release-docs` | `README.md`, `docs/**` (excepto QA/screenshots) |

## Próximos pasos / backlog

- [x] Definir tareas y contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`, `odd/tasks/`).
- [x] Asignar workstreams con archivos disjuntos y paneles.
- [ ] Revisar y fusionar PRs de implementadores en `dev`.
- [ ] Integrar, validar `validate all` en `dev`.
- [ ] Configurar CI (`.github/workflows/ci.yml`) con Blood 0.0.24 + Clang + Node.
- [ ] QA real/visual en Chromium y Firefox con capturas en `docs/screenshots/`.
- [ ] Publicar hitos `v0.1.0` → `v0.3.0` → `v1.0.0` con tag y GitHub Release.
