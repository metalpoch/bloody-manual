# Checklist de release ODD — v1.0.0

## Antes del merge a la rama estable

- [ ] Todos los PRs del hito están fusionados en `dev` con veredicto APROBADO del revisor.
      (Implementadores y tareas ya fusionados: PRs #1–#8. Pendientes: QA en curso
      `docs/qa-evidence`, aún sin PR abierto, y PR de docs/release `docs/release-v1`.)
- [ ] `./scripts/odd.sh validate all` en verde en `dev` tras fusionar docs/release y el futuro
      PR de QA.
      Verificado en la rama `docs/release-v1` sobre `dev`: check, test (48 pruebas Blood +
      11 JS), lint (0 findings) y build en verde; falta la revalidación final en `dev`.
- [ ] Si el stack lo requiere, build/ejecución real comprobados en los entornos de
      `docs/QA.md` (servidor real y navegador; lo cubre QA cuando termine, aún sin PR abierto).
- [ ] QA visual/funcional completada y registrada en `docs/QA.md` (incidencias bloqueantes
      cerradas). En curso en `mb-qa` (`docs/qa-evidence`, sin PR abierto aún).
- [ ] Capturas finales guardadas en `docs/screenshots/` y referenciadas en README/QA
      (`home-es.png`, `playground-success.png` y resto de capturas de QA, en curso).
- [x] Versión actualizada a `1.0.0` en manifiestos (`app/package.blood`, `engine/package.blood`),
      `odd.config.json` (`project.version: "v1.0.0"`), `--version` del CLI
      (`bloody-manual 1.0.0`) y test correspondiente; coherente con `docs/PLAN.md`.
- [x] README, guía de uso (inicio rápido/CLI), arquitectura, contratos y plan sincronizados con
      el código real; `docs/release-notes-v1.0.0.md` y CI/plantilla de PR añadidos.
      `docs/DESIGN.md` lo mantiene frontend y `docs/QA.md`/capturas los mantiene QA.
- [x] Sin secretos, temporales ni artefactos generados (`target/`,
      `web/assets/playground.wasm`) en el diff.

## Merge y publicación

- [ ] PR o merge `dev` → `main` (fast-forward/merge) revisado.
- [ ] Tag anotado `v1.0.0` creado y pusheado.
- [ ] Release en GitHub con notas claras (`docs/release-notes-v1.0.0.md`: features, fixes,
      requisitos/limitaciones, agradecimientos).
- [ ] Artefactos/capturas adjuntos si aplica (`docs/screenshots/` de QA, en curso).
- [ ] `docs/PLAN.md` actualizado con el estado `publicado`.
- [ ] Worktrees/paneles/ramas temporales de la etapa limpiados o archivados.

## Después

- [ ] Anotar aprendizajes/ajustes para la siguiente etapa (config, prompts, hitos).
- [ ] Definir el siguiente hito y repartir workstreams disjuntos.
      Candidatos: verificación real del CI en GitHub Actions, QA en Firefox si no estuvo
      disponible y hosting/despliegue público continuo.
