# Checklist de release ODD — <vX.Y.Z>

## Antes del merge a la rama estable

- [ ] Todos los PRs del hito están fusionados en `dev` con veredicto APROBADO del revisor.
- [ ] `./scripts/odd.sh validate all` en verde en `dev` (check/test/lint/build).
- [ ] Si el stack lo requiere, build/ejecución real comprobados en los entornos de `docs/QA.md`.
- [ ] QA visual/funcional completada y registrada en `docs/QA.md` (incidencias bloqueantes cerradas).
- [ ] Capturas finales guardadas en `docs/screenshots` (si aplica) y referenciadas en README/QA.
- [ ] Versión actualizada en manifiesto/config/UI y coherente con `docs/PLAN.md`.
- [ ] README, guía de uso, arquitectura, diseño y plan sincronizados con el código real.
- [ ] Sin secretos, temporales ni artefactos generados en el diff.

## Merge y publicación

- [ ] PR o merge `dev` → `main` (fast-forward/merge) revisado.
- [ ] Tag anotado `vX.Y.Z` creado y pusheado.
- [ ] Release en GitHub con notas claras (features, fixes, breaking changes, agradecimientos).
- [ ] Artefactos/capturas adjuntos si aplica.
- [ ] `docs/PLAN.md` actualizado con el estado publicado.
- [ ] Worktrees/paneles/ramas temporales de la etapa limpiados o archivados.

## Después

- [ ] Anotar aprendizajes/ajustes para la siguiente etapa (config, prompts, hitos).
- [ ] Definir el siguiente hito y repartir workstreams disjuntos.
