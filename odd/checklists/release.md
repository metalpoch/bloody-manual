# Checklist de release ODD — v2.1.0

## Antes del merge a la rama estable

- [x] Comparador Go ↔ Blood implementado e integrado en `dev` con **PRs #33–#36 fusionados**:
  contrato/tareas (`docs/GO-COMPARE.md`, PR #33), frontend (CSS/índice/CTA, PR #34), backend
  (`app/src/go_compare.blood`, 14 casos ES/EN, ruta `/{lang}/go`, topbar Go, banner y CTA,
  PR #35) y QA v2.1 (PR #36). El cierre docs/release se entrega en este PR
  (`docs/release-v2.1`, PR #37; sincronización post-release en `docs/post-release-v2.1`).
- [x] **QA v2.1 completada** y registrada en `docs/QA.md` (PR #36): sonda HTTP/seguridad
  **1823/1823 OK** (136 de `/es/go` y `/en/go` + 1687 de regresión v2), Chromium 161
  **71/71 OK** (52 del comparador + 19 de regresión; baseline v2.0.0 233/233), **0
  incidencias**, veredicto **APTO CON RESERVAS** con reserva declarada: Firefox no disponible
  en el entorno.
- [x] Capturas finales en `docs/screenshots/` (**17 PNG**): 13 de v2.0 actualizadas +
  `go-compare-es.png`, `go-compare-en.png`, `go-compare-detail.png` y
  `go-compare-mobile.png`; referenciadas en README y `docs/QA.md`.
- [x] `TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all` en verde en `docs/release-v2.1`
  sobre `dev`: check OK, test (**60 pruebas Blood = 39 app (26 unitarias + 13 integración) +
  21 engine, y 25 pruebas JS = 85 tests**), lint 0 findings y build OK
  (`target/bloody-manual` 2.1.0 y `web/assets/playground.wasm`).
- [x] **Docker final** reconstruido y verificado: `docker build -t bloody-manual:v2.1.0 .` +
  tag `bloody-manual:v2` (`158 446 257` bytes, ~158 MB disco / 44.4 MB contenido); contenedor
  `healthy`, no-root `uid=10001(appuser)`, `--host 0.0.0.0 --port 8080`; curls a `/healthz`,
  `/es/go` (200, 14 casos, índice 14, topbar `Go` con `aria-current="page"`), `/en/go` (200),
  `/assets/styles.css`, `/assets/lab-presets.json`, `/assets/media/hero-loop.mp4` y footer
  `v2.1.0 · MIT`. Evidencia en `docs/DOCKER.md`.
- [x] Versión actualizada a `2.1.0` en `app/package.blood`, `engine/package.blood`,
  `odd.config.json` (`project.version: "v2.1.0"` y milestone `v2.1.0`), `APP_VERSION` del
  CLI, footer (`v2.1.0 · MIT`) y tests correspondientes; `--version` devuelve
  `bloody-manual 2.1.0`.
- [x] Documentación v2.1 sincronizada con el código real: `README.md` (estado v2.1.0,
  comparador Go ↔ Blood, 17 capturas con `go-compare-es.png` embebida, quickstart local/Docker
  `v2.1.0`, resumen QA), `docs/PLAN.md` (hito v2.1.0 **publicado** con merge PR #38, tag y
  GitHub Release; v2.0.0 histórico; workstreams PRs #33–#38), `docs/ARCHITECTURE.md` (ruta/módulo Go, topbar,
  `initCompareIndex`, 85 tests, QA v2.1 y Docker), `docs/CONTRACTS.md`, `docs/REDESIGN.md`,
  `docs/GO-COMPARE.md`, `docs/DOCKER.md`, `docs/release-notes-v2.1.0.md` y este checklist.
- [x] `docs/QA.md` y `docs/screenshots/**` no modificados por este PR de docs (los mantiene
  QA); sin cambios en `web/**`, `content/**`, `engine/src/**`, `motion/**`, `scripts/**` ni
  lógica de `app/src/**` (solo bump de versión y expectativas de tests de versión/footer).
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
  `web/assets/playground.wasm`) en el diff.

## Publicación (completada por el orquestador)

- [x] Merge `dev` → `main` revisado y fusionado: PR #38 (commit `70122e2`).
- [x] Tag anotado `v2.1.0` creado y pusheado.
- [x] Release en GitHub publicada con `docs/release-notes-v2.1.0.md` y las 17 capturas:
      https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.0
- [x] Capturas v2/v2.1 y artefactos adjuntos/enlazados (`docs/screenshots/`, 17 PNG; evidencia
      Docker en `docs/DOCKER.md`).
- [x] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release de `v2.1.0`.
- [x] Worktrees/paneles/ramas temporales: el orquestador conserva el tablero visible/archivado
      tras la publicación (nota operativa; no se eliminan desde este PR).

## Aprendizajes y siguientes pasos

- [x] Aprendizajes v2.1 anotados: el comparador se sirve como ruta estática `/{lang}/go`
  (precedencia sobre `/{lang}/{slug}`) con datos bilingües tipados en `go_compare.blood`; el
  índice activo necesita umbral combinado scroll-padding/scroll-margin y `closest` para 14
  secciones altas; los snippets Go/Blood se validaron con toolchains reales fuera del runtime
  del sitio; en `/go` no hay editores inline y "Abrir en laboratorio" solo aplica a Blood.
- Candidatos para el siguiente hito: QA en Firefox de escritorio (reserva declarada),
  hosting/despliegue público continuo y ampliación de medios/lab.
