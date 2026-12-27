# Checklist de release ODD — v1.0.0

## Antes del merge a la rama estable

- [x] PRs del hito fusionados en `dev` con veredicto APROBADO del revisor: #1–#14
      (implementadores, docs/release #9, QA #10, fixes #11/#12, CI #13 y sincronización
      pre-release #14).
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

## Merge y publicación

- [x] PR o merge `dev` → `main` revisado y fusionado: PR #15 (commit `1f66305`).
- [x] Tag anotado `v1.0.0` creado y pusheado.
- [x] Release en GitHub publicada con `docs/release-notes-v1.0.0.md` (features, fixes,
      requisitos/limitaciones y veredicto QA): https://github.com/metalpoch/bloody-manual/releases/tag/v1.0.0
- [x] Capturas adjuntas/enlazadas si aplica (`docs/screenshots/` con 14 PNG).
- [x] `docs/PLAN.md` actualizado con el estado `publicado` tras el tag/release.
- [ ] Worktrees/paneles/ramas temporales: el orquestador los conserva/cierra tras la
      publicación (nota operativa; fuera de este PR).

## Después

- [x] Aprendizajes anotados para la siguiente etapa:
  - El CI debe ejecutar `blood pkg fetch` para verificar los recibos de procedencia de
    `package.lock` antes de `validate all`.
  - La CSP necesita `'wasm-unsafe-eval'` en documento y worker para permitir
    `WebAssembly.compile()`; conviene validar la CSP con navegador real, no solo con tests.
  - Los bloques `bloodrun` múltiples exigen estado, worker y listeners aislados por bloque y
    tests JS específicos de aislamiento.
  - Declarar las limitaciones del entorno (Firefox no disponible) como reserva de QA, sin
    marcarlas como probadas.
  - Mantener documentación y versión sincronizadas en una rama dedicada antes del merge final.
- [ ] Definir el siguiente hito y repartir workstreams disjuntos.
      Candidatos: QA en Firefox de escritorio (reserva declarada), prueba dedicada del timeout
      de 5 s (G7) y hosting/despliegue público continuo.
