# Checklist de release ODD — v2.0.0

## Antes del merge a la rama estable

- [x] Rediseño v2 definido e implementado en `dev` con PRs #17–#25 fusionados: contrato
      (`docs/REDESIGN.md` #17), contenido EN/ES por pasos y medios (#18/#19), backend v2 con
      `--host`/`HOST` (#20), frontend v2 (#21/#25), medios Bloodshot (#23) y Docker
      (#22/#24).
- [ ] QA v2 real/visual completada y registrada en `docs/QA.md`, con incidencias cerradas y
      capturas v2 en `docs/screenshots/` (en curso por `mb-qa`: `home-es.png`,
      `home-full-es.png`, `ruta-es.png`, `leccion-syntax-paso1.png`,
      `leccion-ownership-media.png`, `lab-ejecutando.png`, `home-mobile.png`, `404-es.png`).
      Este PR de docs no toca `docs/QA.md` ni `docs/screenshots/**`.
- [x] `./scripts/odd.sh validate all` en verde en la rama `docs/release-v2` sobre `dev`:
      check OK, test (**56 pruebas Blood + 20 JS**), lint 0 findings y build OK
      (`target/bloody-manual` y `web/assets/playground.wasm`). Revalidar en `dev` tras
      fusionar docs/release-v2 y QA v2.
- [x] Docker final reconstruido y verificado con medios Bloodshot reales
      (`docker build -t bloody-manual:v2 .`): healthcheck `healthy`, proceso no-root
      `uid=10001(appuser)`, curls a `/healthz`, `/es/`, `/es/ruta`, `/es/lab`,
      `/assets/media/hero-loop.mp4`, `/assets/fonts/Anton-400.woff2`,
      `/assets/lab-presets.json`, etc., y footer visible con `v2.0.0`. Evidencia en
      `docs/DOCKER.md`.
- [x] Versión actualizada a `2.0.0` en `app/package.blood`, `engine/package.blood`,
      `odd.config.json` (`project.version: "v2.0.0"` y milestone `v2.0.0`), `APP_VERSION` del
      CLI, footer (`v2.0.0 · MIT`) y tests correspondientes; `--version` devuelve
      `bloody-manual 2.0.0`.
- [x] Documentación v2 sincronizada con el código real: README (experiencia v2, quickstart
      local/Docker, capturas v2 previstas), `docs/PLAN.md` (hito v2.0.0 preparado para tag,
      v1.0.0 histórico superseded), `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md`,
      `docs/CONTENT.md`, `docs/DOCKER.md`, `docs/release-notes-v2.0.0.md` y este checklist.
      `docs/QA.md`/capturas los mantiene QA; `docs/DESIGN.md` lo mantiene frontend.
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
      `web/assets/playground.wasm`) en el diff.

## Merge y publicación (pendiente del orquestador)

- [ ] PR de sincronización docs/release-v2 (`docs/release-v2`) y PR de QA v2 fusionados en
      `dev`; revalidación final de `./scripts/odd.sh validate all` en `dev`.
- [ ] PR o merge `dev` → `main` revisado y fusionado.
- [ ] Tag anotado `v2.0.0` creado y pusheado.
- [ ] Release en GitHub publicada con `docs/release-notes-v2.0.0.md` (rediseño, medios,
      laboratorio, Docker, cambios desde v1.0.0 y limitaciones).
- [ ] Capturas v2 adjuntas/enlazadas (`docs/screenshots/`).
- [ ] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release de `v2.0.0`.
- [ ] Worktrees/paneles/ramas temporales: el orquestador los conserva/cierra tras la
      publicación (nota operativa; fuera de este PR).

## Después

- [ ] Anotar aprendizajes/ajustes de la etapa v2 (rediseño por pasos, laboratorio dedicado,
      medios Bloodshot reproducibles, Docker multi-stage y `--host`).
- [ ] Definir el siguiente hito y repartir workstreams disjuntos.
      Candidatos: QA en Firefox de escritorio (reserva declarada desde v1.0.0), prueba dedicada
      del timeout de 5 s (G7), hosting/despliegue público continuo y ampliación de medios.
