# Orquestación ODD — Organic Driven Development

ODD es un flujo de desarrollo por etapas que combina planificación explícita, agentes de IA
trabajando en paralelo sobre **archivos disjuntos**, revisión independiente y releases usables.
La metáfora orgánica: **semilla → raíces → ramas → poda → cosecha**.

- **Semilla**: configuración del proyecto (stack, alcance, hitos, diseño, QA).
- **Raíces**: scaffold, ramas `main`/`dev` y validación automática.
- **Ramas**: workstreams paralelos en worktrees/ramas separadas, un agente por panel.
- **Poda**: revisión de cada PR contra la integración actualizada; correcciones y revalidación.
- **Cosecha**: hitos usables → `main`, tag, release, QA y docs.

> Fuente de verdad estructurada: `odd.config.json`. Este documento explica cómo se trabaja;
> los prompts de `odd/prompts/` operacionalizan cada rol.

## 1. Artefactos y responsabilidades

| Artefacto | Contenido | Quién lo mantiene |
|-----------|-----------|-------------------|
| `odd.config.json` | stack, alcance, comandos, workflow, agentes, diseño, hitos, QA | humano/orquestador |
| `docs/SCOPE.md` | alcance narrativo, objetivos, no-objetivos, DoD | humano/orquestador |
| `docs/PLAN.md` | hitos y estado de releases | orquestador/docs |
| `docs/ARCHITECTURE.md` | stack, módulos, flujos, decisiones, pruebas | implementadores/docs |
| `docs/DESIGN.md` | tokens y sistema visual/UX | diseño/implementadores/QA |
| `docs/QA.md` | matriz y resultados de QA, incidencias | QA |
| `odd/prompts/*.md` | briefs por rol (implementer, reviewer, qa, docs, orchestrator) | orquestador |
| `odd/tasks/` | tareas concretas por workstream (desde `task-template.md`) | orquestador |
| `odd/checklists/release.md` | checklist de cierre de hito/release | orquestador/docs |

## 2. Roles

1. **Orquestador (humano o agente lead)**: planifica hitos, divide workstreams disjuntos, crea
   worktrees/paneles, lanza agentes, asigna PRs al revisor, fusiona lo aprobado, decide releases
   y comunica bloqueos.
2. **Implementadores**: uno por workstream/rama/worktree. Implementan + tests + docs de su
   alcance, validan y abren PR a `dev`. No lanzan subagentes ni tocan archivos
   ajenos.
3. **Revisor/integrador**: valida PRs contra la rama de integración actualizada (merge temporal,
   `./scripts/odd.sh validate all`, revisión de alcance/calidad/diseño), publica veredicto en
   GitHub y avisa al orquestador. No implementa features.
4. **QA / verificación real y visual**: prueba el producto real en los entornos/tamaños de
   `docs/QA.md`, toma capturas (`docs/screenshots`), registra resultados e incidencias.
5. **Docs/release**: sincroniza README/guías/arquitectura/diseño/plan con el código y prepara
   versión, notas y checklist de release.

Una misma persona/agente puede cubrir varios roles en proyectos pequeños, pero **quien revisa un
PR no debe ser quien lo implementó**.

## 3. Flujo paso a paso

### Fase 0 — Semilla

1. Edita `odd.config.json`: `project`, `scope`, `stack`, `commands`, `workflow`, `agents`,
   `design`, `milestones`, `qa`.
2. Completa `docs/SCOPE.md`, `docs/PLAN.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`,
   `docs/QA.md`.
3. Define comandos reales en `commands` (si están vacíos, `scripts/odd.sh validate` los omite
   avisando). Comprueba `./scripts/odd.sh status`.
4. Crea el repo: instrucciones en `CONTRIBUTING.md` (ramas `main` y
   `dev`, protección de ramas recomendada, CI).

### Fase 1 — Raíces (scaffold)

- Commit inicial en `main`, rama `dev` creada desde ahí.
- El scaffold mínimo debe poder validarse (`./scripts/odd.sh validate all`) y, si aplica, arrancar.
- Todo el trabajo posterior de agentes sale de `dev` (actualizada con
  `git fetch origin`).

### Fase 2 — Ramas (crecer en paralelo)

1. **Divide el hito en workstreams con archivos disjuntos.** Si dos tareas necesitan el mismo
   archivo, secuéncialas o crea una interfaz/archivo puente primero. Deja un trabajo de
   integración final si hace falta cablear piezas.
2. Para cada workstream prepara:
   - una rama `feat/<area>-<descripcion>` desde `dev`;
   - un worktree con `./scripts/odd.sh worktree <nombre> <rama>`;
   - una tarea desde `odd/tasks/task-template.md` (alcance de archivos, requisitos, criterios de
     aceptación, validación, entrega);
   - un panel/terminal persistente visible para el humano.
3. Lanza el agente implementador con el brief generado:
   ```sh
   ./scripts/odd.sh brief implementer odd/tasks/<tarea>.md > /tmp/brief-<nombre>.md
   # o directamente en tu runner/agente preferido
   ```
   Con `hc`/herdr (opcional; ver §4):
   ```sh
   hc run --bg --name mb-1 --cwd <ruta-worktree> <agente> --model opencode-go/deepseek-v4.1-flash
   hc send mb-1 "$(cat /tmp/brief-<nombre>.md)"
   herdr-app do terminal.keep --terminal <id> --place tab
   ```
4. Máximo recomendado en paralelo: `3` implementadores (más un
   revisor y, si hay UI, QA/docs). Demasiados agentes aumentan conflictos y ruido.

**Regla de oro del paralelismo**: cada agente declara en su tarea `Puedes tocar` / `NO toques`;
si un PR toca archivos fuera de su lista, el revisor pide cambios.

### Fase 3 — Poda (revisión)

1. Cuando un implementador reporte su PR, asígnalo al revisor con `./scripts/odd.sh brief reviewer <tarea-revision>.md`.
2. El revisor:
   - inspecciona diff y alcance (`gh pr view`, `gh pr diff`);
   - fusiona el PR en un worktree temporal sobre `origin/dev`;
   - ejecuta `./scripts/odd.sh validate all` (y build/ejecución real si aplica);
   - revisa calidad, tests, errores/vacíos, diseño y cambios fuera de alcance;
   - publica veredicto `APROBADO` o `CAMBIOS SOLICITADOS` en GitHub con detalle archivo/línea;
   - reporta al orquestador.
3. Si hay cambios solicitados, el orquestador se los pasa al autor (mismo panel/worktree). El
   autor corrige, pushea a la misma rama y el revisor revalida contra la integración actualizada
   (que puede haber avanzado con otros PRs fusionados).
4. Solo con `APROBADO` el orquestador fusiona el PR a `dev`.

### Fase 4 — Cosecha (integración y release)

1. Tras fusionar PRs, ejecuta `./scripts/odd.sh validate all` en `dev`
   (o pide al revisor que lo confirme).
2. Cuando el hito esté completo y sea **usable** (ver `milestones` y `docs/PLAN.md`):
   - QA real (ver Fase 5) y docs sincronizados;
   - PR/merge `dev` → `main`;
   - tag anotado `vX.Y.Z` y push;
   - release en GitHub con notas y capturas;
   - `docs/PLAN.md` actualizado (publicado).
3. No acumules varios hitos sin publicar si el plan dice que cada hito es usable: releases
   pequeñas y frecuentes reducen riesgo.

### Fase 5 — QA real y visual

1. Ejecuta el checklist de `docs/QA.md` con el binario/app real (no solo tests unitarios).
2. Si hay interfaz, pruébala en un terminal/entorno real con los tamaños/entornos definidos;
   toma capturas en `docs/screenshots` y referéncialas en QA/README.
3. Registra comandos exactos, resultados e incidencias con severidad. Las bloqueantes deben
   corregirse y revalidarse antes de la release; las cosméticas se priorizan o se documentan.
4. Guarda la captura principal en el repo si el README la referencia (evita rutas `/tmp`).

### Fase 6 — Reflexión

- Actualiza `docs/PLAN.md` con lo aprendido y el siguiente hito.
- Ajusta `odd.config.json` (comandos, modelos, reglas) y prompts si algo funcionó mal.
- Limpia worktrees/ramas/paneles temporales que ya no se usen.

## 4. Paneles, worktrees y `hc`/herdr (opcional)

El flujo no depende de una herramienta concreta, pero con `hc` (herdr-core) se puede montar un
tablero visible con un panel por agente:

```sh
# Worktree por workstream (crea la rama desde dev si no existe)
./scripts/odd.sh worktree mb1 feat/api-core

# Lanzar agente en segundo plano dentro de su worktree
hc run --bg --name mb-1 --cwd ../bloody-manual-wt/mb1 \
  <comando-agente> --model opencode-go/deepseek-v4.1-flash --thinking medium

# Pasarela de tareas
hc send mb-1 "$(./scripts/odd.sh brief implementer odd/tasks/api-core.md)"

# Mostrar los paneles abiertos en la ventana de herdr
herdr-app do terminal.keep --terminal <id> --place tab

# Esperar reportes (sin bucles de polling)
hc wait mb-1 --timeout 180

# Limpiar al terminar
hc kill mb-1 && hc rm mb-1 && git worktree remove ../bloody-manual-wt/mb1
```

Buenas prácticas de orquestación con paneles:

- Un panel por agente, con nombre explícito (`mb-1`...); no lances agentes
  en modo one-shot si quieres poder dirigirlos y corregir sin reiniciar.
- Usa `--bg` y `hc wait`/`hc send`; no sondees con `sleep` en bucle.
- No dejes agentes hijos lanzando más agentes salvo que la tarea lo permita explícitamente.
- Si un agente falla por red/entorno, reintenta el mensaje o reasigna la tarea; no pierdas el
  worktree (los cambios están en disco/rama).
- El orquestador debe poder ver los paneles; si no aparecen, `herdr-app do terminal.keep` les
  asigna pestaña visible.

## 5. Reglas de convivencia

1. **Disjunción de archivos** entre implementadores activos.
2. **Nada de push directo** a `dev` ni a `main`; solo PRs revisados.
3. **Commits convencionales** (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `perf`, `ci`)
   en `es`.
4. **Validación obligatoria** antes de PR y en cada revalidación.
5. **Sin secretos ni temporales** en commits; artefactos y capturas en rutas del repo.
6. **Paquetes/dependencias**: justifica nuevas dependencias; prefiere lo existente cuando cubra
   la necesidad.
7. **Docs sincronizados** con código y versión; un PR que cambia comportamiento actualiza la doc
   dentro de su alcance o lo pide en el reporte.
8. **Revisión independiente**: el revisor no es el autor; los veredictos se publican en GitHub.
9. **Releases por etapa**: cada hito usable se fusiona a `main` y se etiqueta.
10. **Trazabilidad**: cada PR enlaza hito/tarea; cada release tiene notas y checklist completada.

## 6. Anti-patrones

- Dos agentes editando el mismo archivo a la vez (conflictos y trabajo perdido).
- Fusionar PRs sin revalidar contra la integración actualizada (rompe la combinación).
- Pedir "haz todo el proyecto" a un agente sin alcance de archivos ni criterios de aceptación.
- Revisar solo por lectura sin ejecutar validación real.
- Acumular features sin releases usables ni QA visual.
- Dejar worktrees/paneles huérfanos o ramas sin PR.
- Documentar comandos/flags que no existen o no se probaron.
- Ocultar bloqueos rellenando con suposiciones: mejor reportar con evidencia.

## 7. Plantillas rápidas

- Tarea de implementación: copia `odd/tasks/task-template.md` a `odd/tasks/<nombre>.md`.
- Revisión: usa `odd/prompts/reviewer.md` + un archivo con el número de PR y el foco de revisión.
- QA: usa `odd/prompts/qa.md` + checklist de `docs/QA.md`.
- Docs/release: usa `odd/prompts/docs.md` + `odd/checklists/release.md`.
