# Checklist de release ODD — v1.0.0

## Antes del merge a la rama estable

- [x] PRs del hito fusionados en `dev` con veredicto APROBADO del revisor: #1–#13
      (implementadores, docs/release #9, QA #10, fixes #11/#12 y CI #13). La sincronización
      final pre-release se entrega en el PR `docs/release-final`.
- [x] `./scripts/odd.sh validate all` en verde en `dev`: check OK, test (48 pruebas Blood +
      12 JS) en verde, lint 0 findings y build OK (`target/bloody-manual` y
      `web/assets/playground.wasm`).
- [x] CI en GitHub Actions verde: run `52063388299`, job `validate all` en 1m57s (incluye
      `blood pkg fetch` antes de validar y sin secretos).
- [x] Build/ejecución real comprobados por QA: binario real `./target/bloody-manual` y
      Chromium 161 headless en `1440x1000`, `768x1024` y `390x844`; sonda HTTP 601/601 OK.
- [x] QA visual/funcional registrada en `docs/QA.md`: 14 capturas reales en
      `docs/screenshots/`, I1/I2 resueltas y revalidadas, sin incidencias abiertas; veredicto
      **APTO CON RESERVAS** con reserva declarada (Firefox no disponible en el entorno,
      V5 `NO PROBADO`; G7 timeout de 5 s sin prueba dedicada, no bloqueante).
- [x] Capturas finales guardadas en `docs/screenshots/` (14 PNG, incluidas
      `home-es.png` y `playground-success.png`) y referenciadas en README y `docs/QA.md`.
- [x] Versión actualizada a `1.0.0` en manifiestos (`app/package.blood`, `engine/package.blood`),
      `odd.config.json` (`project.version: "v1.0.0"`), `--version` del CLI
      (`bloody-manual 1.0.0`) y test correspondiente; coherente con `docs/PLAN.md`.
- [x] README, guía de uso (inicio rápido/CLI), arquitectura, contratos, plan, notas de release
      (`docs/release-notes-v1.0.0.md`) y checklist sincronizados con el código real; CI y
      plantilla de PR añadidos. `docs/DESIGN.md` lo mantiene frontend y `docs/QA.md`/capturas
      los mantiene QA.
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
      `web/assets/playground.wasm`) en el diff.

## Merge y publicación (pendiente del orquestador)

- [ ] PR o merge `dev` → `main` (fast-forward/merge) revisado y fusionado.
- [ ] Tag anotado `v1.0.0` creado y pusheado (aún no existe).
- [ ] Release en GitHub publicada con `docs/release-notes-v1.0.0.md` (features, fixes,
      requisitos/limitaciones y veredicto QA).
- [ ] Capturas adjuntas/enlazadas si aplica (`docs/screenshots/` con 14 PNG).
- [ ] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release.
- [ ] Worktrees/paneles/ramas temporales de la etapa limpiados o archivados.

## Después

- [ ] Anotar aprendizajes/ajustes para la siguiente etapa (config, prompts, hitos).
- [ ] Definir el siguiente hito y repartir workstreams disjuntos.
      Candidatos: QA en Firefox de escritorio (reserva declarada), prueba dedicada del timeout
      de 5 s (G7) y hosting/despliegue público continuo.
