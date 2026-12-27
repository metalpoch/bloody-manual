# Plan de proyecto — bloody-manual

Cada hito termina en una versión **usable** publicada en `main`.
Los hitos viven también en `odd.config.json` → `milestones`; mantén ambos sincronizados.

## Hitos

| Versión | Hito | Contenido | Estado |
|---------|------|-----------|--------|
| `v0.1.0` | Fundaciones | Scaffold web en Blood + HTML5 que compila y se sirve; comandos reales y `validate all` en verde; estructura de navegación, tokens visuales de Blood y páginas base (instalación y sintaxis) | completado / consolidado en `v1.0.0` |
| `v0.2.0` | Contenido por niveles | 16 lecciones ES/EN (instalación, sintaxis, primeros pasos, librería estándar, ownership, ejercicios), ejercicios con resultados esperados, selector de idioma ES/EN | completado / consolidado en `v1.0.0` |
| `v0.3.0` | Aplicaciones reales y ejecución segura | Tutoriales de CLI, servidor web, app de escritorio y ASM/FFI/WASM; playground Blood en WebAssembly aislado y seguro en el navegador | completado / consolidado en `v1.0.0` |
| `v1.0.0` | Pulido y release | QA real y visual con capturas en `docs/screenshots/`, documentación sincronizada, release estable publicada y etiquetada | **publicado** (histórico; superseded por `v2.0.0`; tag `v1.0.0`) |
| `v2.0.0` | Rediseño visual y experiencial | Landing cinematográfica, ruta del curso, lecciones por pasos con medios Bloodshot, laboratorio dedicado, fuentes locales, Docker multi-stage y documentación/release v2 | **preparado para merge/tag/release** (QA APTO CON RESERVAS; pendiente del orquestador: merge `dev` → `main`, tag `v2.0.0` y GitHub Release) |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.
> `v1.0.0` se conserva como release histórica y queda superseded por `v2.0.0`.
> `v2.0.0` está implementado, validado y con QA cerrada; solo falta la publicación final.

## Estado de releases

- **`v0.1.0`** — completado e integrado en `dev` (PRs #1, #2, #3, #4, #8); consolidado en
  `v1.0.0`.
- **`v0.2.0`** — completado e integrado en `dev` (PRs #5 y #6); consolidado en `v1.0.0`.
- **`v0.3.0`** — completado e integrado en `dev` (PR #7, backend y frontend); consolidado en
  `v1.0.0`.
- **`v1.0.0`** — **publicado** (histórico; merge `dev` → `main` PR #15, commit `1f66305`; tag
  anotado `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)).
  Queda **superseded por `v2.0.0`**. Se mantiene documentado en `docs/release-notes-v1.0.0.md`.
- **`v2.0.0`** — **preparado para merge/tag/release** en `dev` (PRs v2 #17–#29 fusionados):
  - rediseño visual/experiencial v2: landing cinematográfica (`/{lang}/`), ruta
    (`/{lang}/ruta`), lecciones por pasos con encabezados `##`, laboratorio dedicado
    (`/{lang}/lab`) y navegación sin sidebar/TOC;
  - medios Bloodshot reales en `web/assets/media/` (13 archivos) generados desde
    `motion/films/` con `scripts/render-media.sh` y fuentes locales Anton/IBM Plex Mono;
  - backend v2 con `--host`/`HOST`, MIME `application/json`/`font/woff2`/`video/mp4`/`image/jpeg`,
    assets anidados y CSP con `media-src 'self'`; fixes de QA #28 (topbar `aria-current` y
    póster del lab) y #29 (contraste de comentarios y borrador por idioma);
  - Docker multi-stage verificado con medios (`bloody-manual:v2`, ~158 MB, healthy, no-root);
  - versión `2.0.0` en manifiestos, CLI, footer y `odd.config.json`; validación
    `./scripts/odd.sh validate all` en verde (**56 pruebas Blood + 21 JS = 77 tests**);
  - **QA v2 completada** en `docs/QA.md` (PR #27): sonda HTTP/seguridad **1687/1687 OK**,
    Chromium 161 **233 OK / 0 FALLA**, **13 capturas** en `docs/screenshots/`, incidencias
    I1–I4 resueltas, veredicto **APTO CON RESERVAS** con reserva declarada: Firefox no
    disponible en el entorno (`NO PROBADO`);
  - documentación v2 sincronizada (`README`, arquitectura, contratos, contenido, Docker, notas
    y checklist); sincronización final pre-release en este PR (`docs/release-v2-final`).
  - Pendiente (orquestador): fusionar este PR, merge `dev` → `main`, tag anotado `v2.0.0` y
    GitHub Release con `docs/release-notes-v2.0.0.md` y capturas.

## Flujo de ramas

- `main`: solo versiones estables etiquetadas (`vX.Y.Z`).
- `dev`: integración; todo PR de agente apunta aquí.
- Ramas de trabajo: `<tipo>/<area>-<descripcion>` (`feat/...`, `fix/...`, `docs/...`,
  `test/...`, `chore/...`).

## Etapas ODD

1. **Semilla**: `odd.config.json` + `docs/SCOPE.md` + `docs/PLAN.md` + `docs/DESIGN.md` +
   contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`, `docs/REDESIGN.md`).
2. **Raíces**: scaffold validable y ramas `main`/`dev`.
3. **Ramas**: workstreams disjuntos en worktrees/paneles; PRs a `dev`.
4. **Poda**: revisión independiente contra `dev` actualizado.
5. **Cosecha**: merge a `main`, tag, release, QA y docs.
6. **Reflexión**: actualizar plan y configuración.

## Workstreams v2.0.0

| Panel | Workstream | Rama / PR | Archivos | Estado |
|-------|------------|-----------|----------|--------|
| `mb-docs` | Contrato de rediseño v2 (`REDESIGN.md`) | `chore/v2-redesign-plan` (PR #17) | `docs/REDESIGN.md`, plan v2 | fusionado en `dev` |
| `mb-5` | Contenido EN v2: pasos y medios | `feat/v2-content-en` (PR #18) | `content/en/**` | fusionado en `dev` |
| `mb-4` | Contenido ES v2: pasos y medios | `feat/v2-content-es` (PR #19) | `content/es/**` | fusionado en `dev` |
| `mb-2` | Backend v2: `--host`/`HOST`, pasos, lab, assets anidados, CSP y fixes QA | `feat/v2-backend-stages` (PR #20), `fix/v2-backend-qa-minor` (PR #28) | `app/**` | fusionado en `dev` |
| `mb-3` | Frontend v2: landing, ruta, pasos, lab, fuentes y fixes QA | `feat/v2-frontend-redesign` (PR #21), `fix/v2-frontend-media-pasada` (PR #25), `fix/v2-frontend-qa-minor` (PR #29) | `web/**`, `docs/DESIGN.md` | fusionado en `dev` |
| `mbmotion` | Medios Bloodshot y fuentes | `feat/v2-bloodshot-media` (PR #23) | `motion/**`, `web/assets/media/**`, `scripts/render-media.sh` | fusionado en `dev` |
| `mb-docs` | Docker multi-stage y verificación final | `feat/docker` (PR #22) y `fix/docker-final` (PR #24) | `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `docs/DOCKER.md` | fusionado en `dev` |
| `mb-qa` | QA v2 real/visual, capturas e incidencias | `docs/qa-v2` (PR #27) | `docs/QA.md`, `docs/screenshots/**` | fusionado en `dev` (APTO CON RESERVAS; 13 capturas; I1–I4 resueltas) |
| `mb-review` | Revisión independiente de PRs v2 | — | solo lectura | PRs #17–#29 revisados y fusionados |
| `mb-docs` | Sincronización release v2.0.0 y cierre documental | `docs/release-v2` (PR #26) y `docs/release-v2-final` (este PR) | `README.md`, `docs/**`, `odd/checklists/**`, versión `2.0.0` | PR #26 fusionado; cierre final en este PR (pendiente de merge) |

Workstreams de `v1.0.0` (histórico): PRs #1–#16, cerrados y documentados en
`docs/release-notes-v1.0.0.md`.

## Próximos pasos / backlog

- [x] Publicar `v1.0.0` (merge PR #15, tag `v1.0.0`, GitHub Release y post-release PR #16).
- [x] Definir contrato de rediseño v2 (`docs/REDESIGN.md`, PR #17).
- [x] Implementar contenido v2 por pasos + directivas de medios (PRs #18/#19).
- [x] Implementar backend v2 (`--host`/`HOST`, mapa, lab, pasos y assets anidados, PR #20) y
      fixes de QA #28.
- [x] Implementar frontend v2, pasada visual con medios reales y fixes de QA (PRs #21/#25/#29).
- [x] Generar medios Bloodshot reales y fuentes OFL (PR #23).
- [x] Dockerizar con imagen multi-stage verificada y documentación (PRs #22/#24).
- [x] Bump a versión `2.0.0` en manifiestos, CLI, footer y `odd.config.json`; validar
      `validate all` (56 pruebas Blood + 21 JS) y sincronizar documentación v2 (PR #26).
- [x] QA v2 real/visual en Chromium con 13 capturas v2 en `docs/screenshots/`, sonda HTTP
      1687/1687 OK, 233 OK / 0 FALLA, incidencias I1–I4 cerradas y veredicto **APTO CON
      RESERVAS** (Firefox no disponible en el entorno) — PR #27 y fixes #28/#29.
- [x] Cierre documental pre-release v2.0.0 (este PR `docs/release-v2-final`).
- [ ] Orquestador: fusionar `docs/release-v2-final` en `dev`, merge `dev` → `main`, tag anotado
      `v2.0.0` y GitHub Release con `docs/release-notes-v2.0.0.md` y capturas v2.
- [ ] QA en Firefox de escritorio cuando haya binario disponible (reserva declarada del
      veredicto v2.0.0).
- [ ] Worktrees/paneles/ramas temporales: el orquestador los conserva/cierra tras la
      publicación.
- [ ] Hosting/despliegue público continuo (fuera de alcance de `v2.0.0`; ejecución local/Docker).
