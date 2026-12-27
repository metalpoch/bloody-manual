# Instrucciones para agentes — bloody-manual

Este proyecto sigue **ODD (Organic Driven Development)**. Antes de actuar:

1. Lee `odd.config.json` (stack, alcance, comandos, workflow, agentes, hitos, QA),
   `docs/ORCHESTRATION.md`, `docs/SCOPE.md`, `docs/PLAN.md` y la documentación del módulo que toques.
2. Respeta el alcance de tu tarea: **solo los archivos asignados**; si necesitas tocar otro,
   pídelo en tu reporte en lugar de editarlo.

## Reglas obligatorias

- Trabaja solo en tu worktree/rama. No hagas push a `dev` ni a
  `main`; los cambios entran por PR a `dev`.
- No lances subagentes salvo indicación explícita del orquestador.
- Antes de abrir o actualizar un PR: `./scripts/odd.sh validate all` (check, test, lint, build;
  los comandos vacíos en `odd.config.json` se omiten con aviso, indícalo).
- Commits en conventional-commits (`es`):
  `<tipo>(<area>): <resumen imperativo>`; cuerpo si hace falta explicar el porqué.
- No dejes temporales, artefactos de build, secretos ni credenciales en el diff.
- Las pruebas deben ser significativas (lógica pura + integración; no solo humo).
- Si cambias comportamiento/CLI/UI, actualiza la documentación dentro de tu alcance o pídelo.
- Diseño: usa los tokens/principios de `docs/DESIGN.md`; nada de colores/tamaños hardcodeados
  fuera de la fuente de tokens.
- Si te bloqueas o el entorno falla (red, herramienta ausente), reporta el bloqueo concreto con
  evidencia (comando, salida, archivo/línea) en lugar de inventar.

## Entrega y reporte

- Commit(s) atómicos y `git push -u origin <tu-rama>`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación,
  Cambios, Cómo se probó, Riesgos).
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo)"`.
  No envíes reportes intermedios salvo bloqueo.

## Roles y prompts

- Implementación: `odd/prompts/implementer.md`
- Revisión: `odd/prompts/reviewer.md`
- QA real/visual: `odd/prompts/qa.md`
- Docs/release: `odd/prompts/docs.md`
- Orquestación: `odd/prompts/orchestrator.md`

Genera un brief completo con:

```sh
./scripts/odd.sh brief <rol> odd/tasks/<tarea>.md
```

## Validación rápida

```sh
./scripts/odd.sh status
./scripts/odd.sh validate all
./scripts/odd.sh worktree mb1 feat/<area>-<descripcion>
```
