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
| `v2.0.0` | Rediseño visual y experiencial | Landing cinematográfica, ruta del curso, lecciones por pasos con medios Bloodshot, laboratorio dedicado, fuentes locales, Docker multi-stage y documentación/release v2 | **publicado** (histórico; superseded por `v2.1.0`; tag `v2.0.0`) |
| `v2.1.0` | Comparador Go ↔ Blood | Ruta `/{lang}/go` con 14 comparaciones 1 a 1 Go/Blood verificadas, topbar Go, banner en ruta, CTA en landing, QA/17 capturas y release v2.1.0 | **publicado** (tag `v2.1.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0)) |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.
> `v1.0.0` y `v2.0.0` se conservan como releases históricas; `v2.0.0` queda superseded por
> `v2.1.0`, que está publicada en `main` con tag y GitHub Release y QA cerrada APTO CON
> RESERVAS.

## Estado de releases

- **`v0.1.0`** — completado e integrado en `dev` (PRs #1, #2, #3, #4, #8); consolidado en
  `v1.0.0`.
- **`v0.2.0`** — completado e integrado en `dev` (PRs #5 y #6); consolidado en `v1.0.0`.
- **`v0.3.0`** — completado e integrado en `dev` (PR #7, backend y frontend); consolidado en
  `v1.0.0`.
- **`v1.0.0`** — **publicado** (histórico; merge `dev` → `main` PR #15, commit `1f66305`; tag
  anotado `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)).
  Queda **superseded por `v2.0.0`** y se documenta en `docs/release-notes-v1.0.0.md`.
- **`v2.0.0`** — **publicado** (histórico; merge `dev` → `main` PR #31, commit `d74bea9`; tag
  anotado `v2.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.0.0)):
  rediseño visual/experiencial, medios Bloodshot, laboratorio dedicado, fuentes locales, Docker
  multi-stage, QA 1687/1687 HTTP y 233 OK / 0 FALLA en Chromium, 13 capturas y APTO CON
  RESERVAS. Queda **superseded por `v2.1.0`** y se documenta en
  `docs/release-notes-v2.0.0.md`.
- **`v2.1.0`** — **publicado** (merge `dev` → `main` PR #38, commit `70122e2`; tag anotado
  `v2.1.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0)):
  PRs v2.1 #33–#36 fusionados en `dev`:
  - **Comparador Go ↔ Blood** en `/{lang}/go` (`data-page="go"`): 14 comparaciones 1 a 1
    bilingües (sintaxis, tipos, errores, datos, memoria, concurrencia y tooling) con ejemplos
    Go 1.26 y Blood 0.0.24 verificados; índice de 14 anclas, grid Go/Blood 2 columnas (stack en
    móvil), Copiar en ambos y Abrir en laboratorio solo Blood, sin editores inline;
  - navegación: enlace `Go` en topbar con `aria-current="page"`, ruta estática `/{lang}/go`
    con precedencia sobre `/{lang}/{slug}`, selector de idioma conserva `/go`, banner
    `.go-banner` en `/{lang}/ruta` y CTA en landing;
  - versión `2.1.0` en manifiestos, CLI, footer y `odd.config.json`; validación
    `./scripts/odd.sh validate all` en verde (**60 pruebas Blood = 39 app + 21 engine;
    25 pruebas JS = 85 tests**); Docker reconstruido `bloody-manual:v2.1.0` (+ alias `v2`);
  - **QA v2.1 completada** en `docs/QA.md` (PR #36): sonda HTTP/seguridad **1823/1823 OK**
    (136 Go + 1687 regresión), Chromium 161 **71/71 OK** (52 Go + 19 regresión) sobre baseline
    v2.0.0 233/233, **17 capturas** en `docs/screenshots/` (13 v2.0 + 4 Go), **0 incidencias**,
    veredicto **APTO CON RESERVAS** con reserva declarada: Firefox no disponible en el entorno;
  - documentación v2.1 sincronizada (`README`, arquitectura, contratos, REDESIGN, GO-COMPARE,
    Docker, notas v2.1.0 y checklist); cierre docs/release en PR #37 (`docs/release-v2.1`) y
    sincronización post-release en este PR (`docs/post-release-v2.1`, base `main`).

## Flujo de ramas

- `main`: solo versiones estables etiquetadas (`vX.Y.Z`).
- `dev`: integración; todo PR de agente apunta aquí.
- Ramas de trabajo: `<tipo>/<area>-<descripcion>` (`feat/...`, `fix/...`, `docs/...`,
  `test/...`, `chore/...`).

## Etapas ODD

1. **Semilla**: `odd.config.json` + `docs/SCOPE.md` + `docs/PLAN.md` + `docs/DESIGN.md` +
   contratos (`docs/CONTRACTS.md`, `docs/CONTENT.md`, `docs/REDESIGN.md`,
   `docs/GO-COMPARE.md`).
2. **Raíces**: scaffold validable y ramas `main`/`dev`.
3. **Ramas**: workstreams disjuntos en worktrees/paneles; PRs a `dev`.
4. **Poda**: revisión independiente contra `dev` actualizado.
5. **Cosecha**: merge a `main`, tag, release, QA y docs.
6. **Reflexión**: actualizar plan y configuración.

## Workstreams v2.1.0

| Panel | Workstream | Rama / PR | Archivos | Estado |
|-------|------------|-----------|----------|--------|
| `mb-docs` | Contrato y tareas del comparador Go ↔ Blood | `chore/go-compare-plan` (PR #33) | `docs/GO-COMPARE.md`, `odd/tasks/` | fusionado en `dev` |
| `mb-2` | Backend: 14 casos Go ↔ Blood, ruta `/{lang}/go`, topbar Go, banner y CTA | `feat/go-compare-backend` (PR #35) | `app/src/go_compare.blood`, `site.blood`, `view.blood`, `i18n.blood`, tests | fusionado en `dev` |
| `mb-3` | Frontend: estilos del comparador, índice activo y ajustes de CTA/índice | `feat/go-compare-frontend` (PR #34) | `web/assets/styles.css`, `app.js` y tests JS | fusionado en `dev` |
| `mb-qa` | QA v2.1, capturas e incidencias Go ↔ Blood | `docs/qa-v2.1` (PR #36) | `docs/QA.md`, `docs/screenshots/**` | fusionado en `dev` (APTO CON RESERVAS; 17 capturas; 0 incidencias) |
| `mb-review` | Revisión independiente de PRs v2.1 | — | solo lectura | PRs #33–#37 revisados y fusionados; merge `dev` → `main` en PR #38 |
| `mb-docs` | Sincronización release v2.1.0 y cierre documental | `docs/release-v2.1` (PR #37) y `docs/post-release-v2.1` (este PR) | `README.md`, `docs/**`, `odd/checklists/**`, versión `2.1.0` | PR #37 fusionado; post-release en este PR |

Workstreams v2.0.0 (histórico): PRs #17–#31, cerrados y documentados en
`docs/release-notes-v2.0.0.md`. Workstreams v1.0.0 (histórico): PRs #1–#16.

## Próximos pasos / backlog

- [x] Publicar `v2.0.0` (merge PR #31, tag `v2.0.0`, GitHub Release y post-release PR #32).
- [x] Definir contrato y tareas del comparador Go ↔ Blood (`docs/GO-COMPARE.md`, PR #33).
- [x] Implementar backend Go ↔ Blood: 14 casos ES/EN verificados, `/{lang}/go`, topbar Go,
  banner en ruta y CTA en landing (PR #35).
- [x] Implementar frontend del comparador: CSS, índice activo y ajustes de interacción (PR #34).
- [x] QA v2.1 real/visual: 1823/1823 HTTP, 71/71 Chromium, 17 capturas, 0 incidencias y
  veredicto **APTO CON RESERVAS** (Firefox no disponible) — PR #36.
- [x] Bump a `2.1.0` en manifiestos, CLI, footer y `odd.config.json`; validar
  `validate all` (60 Blood + 25 JS = 85 tests) y sincronizar documentación v2.1 (PR #37).
- [x] Publicar `v2.1.0`: merge `dev` → `main` (PR #38, commit `70122e2`), tag anotado
  `v2.1.0` y GitHub Release con `docs/release-notes-v2.1.0.md` y las 17 capturas
  (https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0).
- [ ] QA en Firefox de escritorio cuando haya binario disponible (reserva declarada del
  veredicto v2.1.0).
- [ ] Worktrees/paneles/ramas temporales: el orquestador conserva el tablero visible/archivado
  tras la publicación (nota operativa).
- [ ] Hosting/despliegue público continuo (fuera de alcance de `v2.1.0`; ejecución local/Docker).
