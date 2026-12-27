# Contribuir — bloody-manual

## Ramas

- `main` — rama estable; solo versiones usables etiquetadas (`vX.Y.Z`).
  No se hace push directo.
- `dev` — integración; destino de todos los PRs.
- Ramas de trabajo: `<tipo>/<area>-<descripcion>` con tipos
  `feat, fix, docs, refactor, test, chore, perf, ci`. Ejemplos: `feat/api-auth`, `fix/parse-empty`, `docs/readme-ci`.

## Commits (conventional-commits)

```text
<tipo>(<area>): <resumen imperativo, <= 72 caracteres>

<cuerpo opcional: por qué, no qué>
```

Tipos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `ci`.
Idioma: `es`.

## Pull requests

1. Rama desde `dev` actualizado (`git fetch origin`).
2. Antes de abrir/actualizar el PR: `./scripts/odd.sh validate all` en verde.
3. Base del PR: `dev`. Título con la misma convención que el commit principal.
4. Completa la plantilla `.github/pull_request_template.md` (resumen, motivación, cambios,
   cómo se probó, riesgos).
5. **Revisión obligatoria**: un revisor independiente valida el PR contra la integración
   actualizada y publica su veredicto en GitHub (`APROBADO` / `CAMBIOS SOLICITADOS`). Solo con
   aprobación se fusiona. Si hay cambios solicitados, corrige en la misma rama y pide revalidación.
6. No mezcles refactors ajenos ni archivos fuera del alcance de la tarea.

## Flujo de trabajo ODD

Ver `docs/ORCHESTRATION.md`. Resumen: semilla (config+docs) → raíces (scaffold) → ramas
(workstreams disjuntos en worktrees/paneles, un agente por panel) → poda (revisión) → cosecha
(hito usable a `main`, tag, release, QA) → reflexión.

Herramientas:

```sh
./scripts/odd.sh worktree mb1 feat/mi-tarea   # crea worktree + rama desde dev
./scripts/odd.sh brief implementer odd/tasks/mi-tarea.md
./scripts/odd.sh validate all
```

## Releases

Cada hito usable de `docs/PLAN.md` se fusiona de `dev` a
`main` y se etiqueta según `workflow.stable_release_tag_format`. Completa
`odd/checklists/release.md` y publica notas de release con capturas/artefactos si aplica.

## Estilo y calidad

- Sigue el estilo/nomenclatura del stack y las convenciones existentes del repo.
- Pruebas significativas para lógica nueva y correcciones; no rompas las existentes.
- Documentación sincronizada con comportamiento y versiones.
- Sin secretos ni datos personales en commits, capturas o logs.
