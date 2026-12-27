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
| `v2.1.0` | Comparador Go ↔ Blood | Ruta `/{lang}/go` con 14 comparaciones 1 a 1 Go/Blood verificadas, topbar Go, banner en ruta, CTA en landing, QA/17 capturas y release v2.1.0 | **publicado** (histórico; superseded por `v2.1.1`; tag `v2.1.0`) |
| `v2.1.1` | Patch: syntax highlighting estático | Tokenizadores lossless en `app.js` (Blood/Bloodrun, Go, shell, C, JS, ASM, JSON), spans `.tok` en codeblocks estáticos con copia/borrador exactos, QA 155/155 y 10 capturas refrescadas | **publicado** (tag `v2.1.1`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1)) |

> Marca cada hito como `planificado`, `en curso`, `preparado` (pendiente de tag) o `publicado`.
> `v1.0.0`, `v2.0.0` y `v2.1.0` se conservan como releases históricas; `v2.1.1` está publicada
> en `main` con tag y GitHub Release y QA cerrada APTO CON RESERVAS.

## Estado de releases

- **`v0.1.0`** — completado e integrado en `dev` (PRs #1, #2, #3, #4, #8); consolidado en
  `v1.0.0`.
- **`v0.2.0`** — completado e integrado en `dev` (PRs #5 y #6); consolidado en `v1.0.0`.
- **`v0.3.0`** — completado e integrado en `dev` (PR #7, backend y frontend); consolidado en
  `v1.0.0`.
- **`v1.0.0`** — **publicado** (histórico; merge `dev` → `main` PR #15, commit `1f66305`; tag
  anotado `v1.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0)).
  Queda **superseded por `v2.0.0`**.
- **`v2.0.0`** — **publicado** (histórico; merge `dev` → `main` PR #31, commit `d74bea9`; tag
  anotado `v2.0.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.0.0)):
  rediseño visual/experiencial, medios Bloodshot, laboratorio, fuentes locales, Docker,
  QA 1687/1687 HTTP y 233 OK / 0 FALLA en Chromium, 13 capturas. Queda **superseded por
  `v2.1.0`**.
- **`v2.1.0`** — **publicado** (histórico; merge `dev` → `main` PR #38, commit `70122e2`; tag
  anotado `v2.1.0`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0)):
  comparador Go ↔ Blood en `/{lang}/go` (14 casos 1 a 1 verificados), topbar `Ruta`/`Go`/
  `Laboratorio`, banner en ruta y CTA landing; QA v2.1 con 1823/1823 HTTP, 71/71 Chromium,
  17 capturas y APTO CON RESERVAS (Firefox no disponible). Queda **superseded por `v2.1.1`**
  y se documenta en `docs/release-notes-v2.1.0.md`.
- **`v2.1.1`** — **publicado** (merge `dev` → `main` PR #43, commit `7af3c2c`; tag anotado
  `v2.1.1`; [GitHub Release](https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1)):
  PRs v2.1.1 #40–#41 fusionados en `dev`:
  - **fix de syntax highlighting** (PR #40): los codeblocks estáticos de lecciones y del
    comparador se renderizaban como texto plano porque solo el editor del lab tokenizaba;
    ahora `app.js` incluye tokenizadores **lossless** (`tokenizeWithSpec` +
    `tokenizeBlood`/`Go`/`Shell`/`C`/`Js`/`Asm`/`Json`, despachados por `language-*`) que
    emiten spans `.tok .tok--*` reutilizando `--syntax-*` (Blood/Bloodrun, Go, shell, C, JS,
    ASM y JSON). `text`/`plain` quedan planos; `textContent` es idéntico al fuente original y
    Copiar / "Abrir en laboratorio" conservan el source exacto; sin `innerHTML` ni editores
    inline;
  - versión `2.1.1` en manifiestos, CLI, footer y `odd.config.json`; validación
    `./scripts/odd.sh validate all` en verde (**60 pruebas Blood = 39 app + 21 engine;
    28 pruebas JS = 88 tests**); Docker reconstruido `bloody-manual:v2.1.1` con tags
    `bloody-manual:v2.1` y `bloody-manual:v2`;
  - **QA v2.1.1 completada** en `docs/QA.md` (PR #41): Chromium 161 **155/155 OK** (136
    highlighting + 19 regresión), **0 incidencias** (UX1 resuelta en PR #40), **17 capturas**
    en `docs/screenshots/` (10 refrescadas por mostrar código), sonda HTTP v2.1 conservada
    (1823/1823), veredicto **APTO CON RESERVAS** con reserva declarada: Firefox no disponible
    en el entorno;
  - documentación v2.1.1 sincronizada (`README`, arquitectura, Docker, notas v2.1.1 y
    checklist); `docs/DESIGN.md` ya documentaba los tokens `--syntax-*` y `.tok` para
    codeblocks estáticos; cierre docs/release en PR #42 (`docs/release-v2.1.1`) y
    sincronización post-release en este PR (`docs/post-release-v2.1.1`, base `main`).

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

## Workstreams v2.1.1

| Panel | Workstream | Rama / PR | Archivos | Estado |
|-------|------------|-----------|----------|--------|
| `mb-3` | Fix syntax highlighting en codeblocks estáticos (tokenizadores lossless, `.tok`) | `fix/codeblock-highlight` (PR #40) | `web/assets/app.js`, `web/assets/styles.css`, `web/tests/frontend.test.mjs` | fusionado en `dev` |
| `mb-qa` | QA v2.1.1 de highlighting, regresión y capturas actualizadas | `docs/qa-v2.1.1` (PR #41) | `docs/QA.md`, `docs/screenshots/**` | fusionado en `dev` (APTO CON RESERVAS; 155/155; 0 incidencias) |
| `mb-review` | Revisión independiente de PRs v2.1.1 | — | solo lectura | PRs #40–#42 revisados y fusionados; merge `dev` → `main` en PR #43 |
| `mb-docs` | Sincronización release v2.1.1 y cierre documental | `docs/release-v2.1.1` (PR #42) y `docs/post-release-v2.1.1` (este PR) | `README.md`, `docs/**`, `odd/checklists/**`, versión `2.1.1` | PR #42 fusionado; post-release en este PR |

Workstreams v2.1.0 (histórico): PRs #33–#38, cerrados y documentados en
`docs/release-notes-v2.1.0.md`. Workstreams v2.0.0 (histórico): PRs #17–#31.

## Próximos pasos / backlog

- [x] Publicar `v2.0.0` (PR #31, tag `v2.0.0`, GitHub Release y post-release PR #32).
- [x] Implementar y publicar `v2.1.0` (comparador Go ↔ Blood, QA v2.1, PR #38, tag y release
  `v2.1.0`, post-release PR #39).
- [x] Corregir syntax highlighting de codeblocks estáticos con tokenizadores lossless
  Blood/Go/shell/C/JS/ASM/JSON (PR #40).
- [x] QA v2.1.1: 155/155 Chromium (136 highlighting + 19 regresión), 17 capturas con 10
  refrescadas, 0 incidencias y veredicto **APTO CON RESERVAS** (Firefox no disponible) —
  PR #41.
- [x] Bump a `2.1.1` en manifiestos, CLI, footer y `odd.config.json`; validar
  `validate all` (60 Blood + 28 JS = 88 tests), Docker v2.1.1/v2.1/v2 y sincronizar
  documentación v2.1.1 (PR #42).
- [x] Publicar `v2.1.1`: merge `dev` → `main` (PR #43, commit `7af3c2c`), tag anotado
  `v2.1.1` y GitHub Release con `docs/release-notes-v2.1.1.md` y las 17 capturas
  (https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1).
- [ ] QA en Firefox de escritorio cuando haya binario disponible (reserva declarada del
  veredicto v2.1.1).
- [ ] Worktrees/paneles/ramas temporales: el orquestador conserva el tablero visible/archivado
  tras la publicación (nota operativa).
- [ ] Hosting/despliegue público continuo (fuera de alcance de `v2.1.1`; ejecución local/Docker).
