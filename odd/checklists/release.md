# Checklist de release ODD — v2.0.0

## Antes del merge a la rama estable

- [x] Rediseño v2 implementado e integrado en `dev` con **PRs #17–#29 fusionados**:
  contrato (`docs/REDESIGN.md` #17), contenido EN/ES por pasos y medios (#18/#19), backend v2
  con `--host`/`HOST` (#20), frontend v2 (#21/#25), medios Bloodshot (#23), Docker
  (#22/#24), release docs v2 (`docs/release-v2` #26), QA v2 (#27) y fixes de backend/frontend
  para QA (#28/#29).
- [x] **QA v2 completada** y registrada en `docs/QA.md` (PR #27): sonda HTTP/seguridad
  **1687/1687 OK**, Chromium 161 **233 OK / 0 FALLA**, incidencias I1–I4 resueltas y
  revalidadas (22/22), 0 incidencias abiertas, veredicto **APTO CON RESERVAS** con reserva
  declarada: Firefox no disponible en el entorno (`F1 NO PROBADO`).
- [x] Capturas v2 finales en `docs/screenshots/` (**13 PNG**, todas < 400 KB): `home-es.png`,
  `home-en.png`, `home-full-es.png`, `home-mobile.png`, `ruta-es.png`,
  `leccion-syntax-paso1.png`, `leccion-syntax-paso2.png`, `leccion-ownership-media.png`,
  `leccion-mobile.png`, `lab-ejecutando.png`, `lab-error.png`, `lab-mobile.png`,
  `404-es.png`; referenciadas en README y `docs/QA.md`.
- [x] `./scripts/odd.sh validate all` en verde en `main` (`docs/post-release-v2`, tras PR #31):
  check OK, test (**56 pruebas Blood + 21 JS = 77 tests**), lint 0 findings y build OK
  (`target/bloody-manual` 2.0.0 y `web/assets/playground.wasm`). CI en GitHub Actions verde
  en `dev` (run `52129508998`, `validate all`).
- [x] **Docker final** reconstruido con QA + fixes: `docker build -t bloody-manual:v2 .` OK
  (`158 280 845` bytes, ~158 MB disco / 44.4 MB contenido); contenedor `healthy`, no-root
  `uid=10001(appuser)`, `--host 0.0.0.0 --port 8080`; curls a `/healthz`, `/es/`, `/es/lab`
  (incluye `lab-poster.jpg` y `aria-current="page"` en Laboratorio), `/es/ruta`,
  `/assets/media/hero-loop.mp4`, `/assets/lab-presets.json`, `/assets/styles.css`,
  `/assets/fonts/Anton-400.woff2`, `/assets/playground.wasm` y footer `v2.0.0 · MIT`;
  Playwright QA contra contenedor 6/6 OK. Evidencia en `docs/DOCKER.md`.
- [x] Versión actualizada a `2.0.0` en `app/package.blood`, `engine/package.blood`,
  `odd.config.json` (`project.version: "v2.0.0"` y milestone `v2.0.0`), `APP_VERSION` del
  CLI, footer (`v2.0.0 · MIT`) y tests correspondientes; `--version` devuelve
  `bloody-manual 2.0.0`.
- [x] Documentación v2 sincronizada con el código real: `README.md` (experiencia v2,
  quickstart local/Docker, imágenes reales embebidas y 13 capturas, resumen QA),
  `docs/PLAN.md` (v2.0.0 **publicado** con merge PR #31, tag y GitHub Release; QA APTO CON
  RESERVAS; v1.0.0 histórico superseded; workstreams PRs #17–#31), `docs/ARCHITECTURE.md`
  (77 tests, QA/Docker/PRs finales),
  `docs/CONTRACTS.md`, `docs/CONTENT.md`, `docs/DESIGN.md` (`--syntax-comment`
  `var(--color-muted)` `#a9a59f`; ratios 7.88/8.08/8.32), `docs/DOCKER.md`,
  `docs/release-notes-v2.0.0.md` y este checklist.
- [x] `docs/QA.md` y `docs/screenshots/**` no modificados por este PR de docs (los mantiene
  QA); sin cambios en `web/**`, `content/**`, `engine/src/**`, `motion/**`, `scripts/**` ni
  `app/src/**`.
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
  `web/assets/playground.wasm`) en el diff.

## Publicación (completada por el orquestador)

- [x] Merge `dev` → `main` revisado y fusionado: PR #31 (commit `d74bea9`).
- [x] Tag anotado `v2.0.0` creado y pusheado.
- [x] Release en GitHub publicada con `docs/release-notes-v2.0.0.md` y capturas v2:
      https://github.com/metalpoch/bloody-manual/releases/tag/v2.0.0
- [x] Capturas v2 y artefactos adjuntos/enlazados (`docs/screenshots/`, 13 PNG; evidencia
      Docker en `docs/DOCKER.md`).
- [x] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release de `v2.0.0`.
- [x] Worktrees/paneles/ramas temporales: el orquestador conserva el tablero visible/archivado
      tras la publicación (nota operativa; no se eliminan desde este PR).

## Aprendizajes y siguientes pasos

- [x] Aprendizajes v2 anotados: la QA real en navegador detectó I1–I4 (contraste de
  comentarios, borrador del lab por idioma, `aria-current` en topbar y póster del lab) y se
  revalidó 22/22; los medios Bloodshot reproducibles en Blood se versionan en
  `web/assets/media/` sin depender de ellos en build/runtime; `clang-16`/`lld-16` de bookworm
  requieren enlaces/`BLOOD_CC`; el `CMD` de Docker prevalece sobre `HOST`/`PORT`; `blood pkg
  fetch` es imprescindible antes de validar en CI/Docker.
- Candidatos para el siguiente hito: QA en Firefox de escritorio (reserva declarada),
  hosting/despliegue público continuo y ampliación de medios/lab.
