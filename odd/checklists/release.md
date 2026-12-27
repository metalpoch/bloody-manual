# Checklist de release ODD — v2.1.1

## Antes del merge a la rama estable

- [x] Patch de syntax highlighting implementado e integrado en `dev` con **PRs #40 y #41
  fusionados**: `fix/codeblock-highlight` (tokenizadores lossless, spans `.tok`, estilos y
  tests JS, PR #40) y `docs/qa-v2.1.1` (QA v2.1.1 y capturas actualizadas, PR #41). El cierre
  docs/release se entregó en PR #42 (`docs/release-v2.1.1`) y la sincronización post-release
  en este PR (`docs/post-release-v2.1.1`).
- [x] **QA v2.1.1 completada** y registrada en `docs/QA.md` (PR #41): Chromium 161
  **155/155 OK** (136 de syntax highlighting + 19 de regresión rápida), incidente **UX1
  resuelta**, **0 incidencias abiertas**, sonda HTTP v2.1 conservada (1823/1823) y veredicto
  **APTO CON RESERVAS** con reserva declarada: Firefox no disponible en el entorno.
- [x] Capturas finales en `docs/screenshots/` (**17 PNG**): 10 refrescadas por mostrar código
  tras el fix (`go-compare-*`, `leccion-syntax-paso1/2`, `leccion-mobile`, `lab-*`), el resto
  intactas; referenciadas en README y `docs/QA.md`.
- [x] `TMPDIR="$HOME/.tmp" ./scripts/odd.sh validate all` en verde en `docs/release-v2.1.1`
  sobre `dev`: check OK, test (**60 pruebas Blood = 39 app (26 unitarias + 13 integración) +
  21 engine, y 28 pruebas JS = 88 tests**), lint 0 findings y build OK
  (`target/bloody-manual` 2.1.1 y `web/assets/playground.wasm`).
- [x] **Docker final** reconstruido y verificado: `docker build -t bloody-manual:v2.1.1 .` con
  tags `bloody-manual:v2.1` y `bloody-manual:v2` (`158 487 059` bytes, ~158 MB disco / 44.5 MB
  contenido); contenedor `healthy`, no-root `uid=10001(appuser)`, `--host 0.0.0.0 --port 8080`;
  curls a `/healthz`, `/es/install` (200, 5 bloques `sh` + 1 `blood`), `/es/go` (200),
  `/es/lab` (200), `/assets/styles.css`, `/assets/lab-presets.json` y footer
  `v2.1.1 · MIT`; Playwright contra el contenedor confirma 27 spans `.tok` en `/es/install`
  (6 codeblocks) y 992 tokens en 14 casos de `/es/go`. Evidencia en `docs/DOCKER.md`.
- [x] Versión actualizada a `2.1.1` en `app/package.blood`, `engine/package.blood`,
  `odd.config.json` (`project.version: "v2.1.1"` y milestone `v2.1.1`), `APP_VERSION` del
  CLI, footer (`v2.1.1 · MIT`) y tests correspondientes; `--version` devuelve
  `bloody-manual 2.1.1`.
- [x] Documentación v2.1.1 sincronizada con el código real: `README.md` (estado v2.1.1,
  syntax highlighting static codeblocks, capturas que reflejan el resaltado, 60 Blood + 28 JS
  = 88, QA 155/155, Docker v2.1.1/v2.1/v2), `docs/PLAN.md` (hito patch v2.1.1 **publicado**
  con merge PR #43, tag y GitHub Release; v2.1.0 histórico; workstreams PRs #40–#43), `docs/ARCHITECTURE.md`
  (tokenizadores lossless, `.tok`, `text/plain`, copia/borrador exactos, 88 tests, QA
  v2.1.1, Docker), `docs/DESIGN.md` (ya documentaba `.tok`/`--syntax-*` en codeblocks
  estáticos; verificado), `docs/DOCKER.md` y `docs/release-notes-v2.1.1.md` nuevos; este
  checklist.
- [x] `docs/QA.md` y `docs/screenshots/**` no modificados por este PR de docs (los mantiene
  QA); sin cambios en `web/**`, `content/**`, `engine/src/**`, `motion/**`, `scripts/**` ni
  lógica de `app/src/**` (solo bump de versión y expectativas de tests de versión/footer).
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
  `web/assets/playground.wasm`) en el diff.

## Publicación (completada por el orquestador)

- [x] Merge `dev` → `main` revisado y fusionado: PR #43 (commit `7af3c2c`).
- [x] Tag anotado `v2.1.1` creado y pusheado.
- [x] Release en GitHub publicada con `docs/release-notes-v2.1.1.md` y las 17 capturas:
      https://github.com/metalpoch/bloody-manual/releases/tag/v2.1.1
- [x] Capturas v2/v2.1/v2.1.1 y artefactos adjuntos/enlazados (`docs/screenshots/`, 17 PNG;
      evidencia Docker en `docs/DOCKER.md`).
- [x] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release de `v2.1.1`.
- [x] Worktrees/paneles/ramas temporales: el orquestador conserva el tablero visible/archivado
      tras la publicación (nota operativa; no se eliminan desde este PR).

## Aprendizajes y siguientes pasos

- [x] Aprendizajes v2.1.1 anotados: el resaltado estaba acoplado al overlay del lab; ahora los
  tokenizadores (`tokenizeWithSpec` + por lenguaje) son lossless y compartidos por codeblocks
  estáticos y editor, con render seguro (`createTextNode`/`textContent`, sin `innerHTML`),
  `text`/`plain` planos y copia/borrador exactos; las pruebas deben comparar `textContent`
  contra el SSR para garantizar losslessness; las capturas que muestran código deben
  refrescarse tras cambios de resaltado.
- Candidatos para el siguiente hito: QA en Firefox de escritorio (reserva declarada),
  hosting/despliegue público continuo y ampliación de medios/lab.
