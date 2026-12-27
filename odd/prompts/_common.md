CONTEXTO COMÚN (bloody-manual — ODD):
- Repo: https://github.com/metalpoch/bloody-manual · rama de integración: `dev` · rama estable: `main`.
- Fuente de verdad: `odd.config.json`; alcance en `docs/SCOPE.md`; hitos en `docs/PLAN.md`; arquitectura en `docs/ARCHITECTURE.md`; diseño en `docs/DESIGN.md`; QA en `docs/QA.md`; flujo en `docs/ORCHESTRATION.md`.
- Stack: Blood, HTML5, CSS · toolchain Blood (mín. 0.0.24) · gestor blood pkg (manifiestos package.blood / workspace.blood) · entrypoint `main.blood`.
- Alcance resumido: Enseñar a trabajar con el lenguaje de programación Blood y sus buenas prácticas mediante un tutorial web interactivo.
- Reglas de convivencia:
  * Trabaja solo en tu worktree y tu rama; NO toques archivos fuera del alcance asignado.
  * NO lances subagentes salvo indicación explícita.
  * NO fusiones a `main` ni hagas push a `dev`; solo a tu rama.
  * Valida con `./scripts/odd.sh validate all` (check: `(sin definir)`; test: `(sin definir)`; lint: `(sin definir)`; build: `(sin definir)`). Si un comando está vacío, indícalo en tu reporte.
  * Commits en conventional-commits (es), p. ej. `feat(area): ...`. Rama `<tipo>/<area>-<descripcion>`.
  * Entrega: commit(s), `git push -u origin <tu-rama>`, PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se probó, Riesgos), y reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`. No envíes reportes intermedios salvo bloqueo.
  * Si un archivo compartido necesita cambios fuera de tu alcance, pídelo en el reporte en lugar de editarlo.
