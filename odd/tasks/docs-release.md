# Tarea — Documentación sincronizada y preparación de release v1.0.0

- **Rol**: docs
- **Rama**: `docs/release-v1` (base: `dev`)
- **Worktree / panel**: `mbdocs` / `mb-docs`
- **Hito / issue**: `docs/PLAN.md` → `v1.0.0`

## Alcance de archivos

Puedes tocar:
- `README.md`
- `docs/PLAN.md`, `docs/ARCHITECTURE.md`, `docs/CONTENT.md`, `docs/CONTRACTS.md` (solo
  sincronización de referencias obsoletas, sin romper contratos), `docs/release-notes-v1.0.0.md`
  (nuevo)
- `odd/checklists/release.md`, `odd/tasks/*.md` (solo correcciones de referencias/estado)
- `.github/workflows/ci.yml` y `.github/pull_request_template.md` (nuevos)
- `odd.config.json` (solo `project.version` y ajustes de estado/notas si hace falta; conserva
  comandos/agentes/milestones/qa)
- Versión visible/manifiesto: `app/package.blood`, `engine/package.blood` y la cadena de
  versión del CLI (`--version`) + su test, solo para sincronizar `1.0.0` / `v1.0.0` (no
  cambies lógica).

NO toques:
- `docs/QA.md`, `docs/screenshots/**` (los tiene `mb-qa`).
- `docs/DESIGN.md` (lo mantiene frontend), `app/src/*` salvo la cadena de versión del CLI y su
  test, `engine/src/**` salvo nada, `content/**`, `web/**`, `scripts/**`.

## Contexto

Todo el producto está integrado en `dev`: backend Blood, frontend, motor Wasm, contenido ES/EN,
contratos y tests. QA trabaja en paralelo en `docs/QA.md` + capturas. Debes dejar la
documentación y la preparación de release `v1.0.0` sincronizadas con el código real y el flujo
ODD listo para el merge final a `main`/tag/release.

Lee antes:
- `AGENTS.md`, `odd.config.json`, `docs/PLAN.md`, `docs/SCOPE.md`, `docs/ARCHITECTURE.md`,
  `docs/CONTRACTS.md`, `docs/CONTENT.md`, `docs/DESIGN.md`, `docs/QA.md`, `README.md`,
  `odd/checklists/release.md`, `odd/prompts/docs.md`.
- El código real: `app/src/**`, `engine/src/**`, `web/assets/**`, `content/**`, `scripts/**`,
  `workspace.blood`, `package.lock`.

## Requisitos

1. **Sincronización documental**:
   - Verifica contra el código real: estructura de árbol, módulos/fuentes reales (app/engine/
     web/content/scripts), CLI (`--port`, `--help`, `--version`, env vars), rutas HTTP,
     cabeceras, build/run/test/validate, número real de tests (Blood + JS) y comandos.
   - Corrige referencias obsoletas en `docs/ARCHITECTURE.md` y `docs/CONTENT.md`/`tasks` (ABI
     del motor actual: `blood_run(src, mut out) -> i32` con buffer out de 65540, cabecera u32
     LE + clamp; sin `blood_result_ptr/len`; módulos reales del engine/app; `docs/CONTENT.md`
     si menciona algo antiguo).
   - Asegura que los enlaces internos relativos de docs/README existen y que los únicos
     externos son los permitidos.
2. **README**: estado actual y versión `v1.0.0` (pre-release/estable según release), requisitos,
   quickstart real (`blood toolchain install 0.0.24`, `./scripts/odd.sh validate all`,
   `./scripts/build.sh`, `./scripts/run.sh` y URL `/es/`), funcionalidades (16 lecciones ES/EN,
   selector idioma, progreso local, copiar, TOC, playground aislado Wasm), estructura, capturas
   principales (referencia a `docs/screenshots/...` que QA está generando; si aún no existen,
   usa las rutas previstas del contrato QA sin romper enlaces o actualiza tras merge; coordina:
   puedes referenciar `docs/screenshots/home-es.png` y `docs/screenshots/playground-success.png`
   que QA subirá en su PR), documentación y licencia.
3. **Plan y release**:
   - Actualiza `docs/PLAN.md`: hitos `v0.1.0`, `v0.2.0`, `v0.3.0` completados/consolidados en
     `v1.0.0`; `v1.0.0` preparado (pendiente de tag/merge final del orquestador). Tabla de
     workstreams con estado real/PRs fusionados. Backlog pendiente real (p. ej. Firefox QA si
     no está disponible, CI hosting).
   - Actualiza `odd/checklists/release.md` con versión `v1.0.0` y estado real de cada punto
     (marcando solo lo verificado; QA/capturas pueden quedar referenciadas al PR de QA).
   - Crea `docs/release-notes-v1.0.0.md` con: resumen, características principales (lecciones
     ES/EN, servidor Blood, frontend Blood identity, playground Wasm aislado), cómo instalar/
     ejecutar, cambios relevantes, requisitos/limitaciones conocidas (Blood pre-alpha,
     crypto/TLS no auditados, subconjunto playground), y enlaces permitidos.
   - Bump de versión a `1.0.0` en `app/package.blood`, `engine/package.blood`,
     `odd.config.json` (`project.version: "v1.0.0"`) y `--version` del CLI
     (`bloody-manual 1.0.0`); actualiza el test correspondiente si existe. Verifica que
     `blood check`/`test`/`build` sigan en verde.
4. **CI y plantilla de PR**:
   - `.github/workflows/ci.yml`: workflow válido (push/PR a `dev`/`main`), Ubuntu, instala
     Blood 0.0.24 (usa el instalador oficial: descarga `install.sh` y ejecútalo, añade
     `$HOME/.blood/bin` al PATH), Clang 16+ (paquete del runner), Python 3, Node 20+; ejecuta
     `./scripts/odd.sh validate all`; sin secretos ni claves; cache opcional de `~/.cache/blood`.
     No inventes flags de Blood; prueba localmente lo que puedas (no ejecutes Actions).
   - `.github/pull_request_template.md` con secciones Resumen, Motivación, Cambios, Cómo se
     probó, Riesgos (como cita CONTRIBUTING/README).
5. **Validación**: ejecuta `./scripts/odd.sh validate all` en tu worktree hasta verde (si `/tmp`
   está lleno, `TMPDIR` en tu home). Comprueba enlaces relativos de README/docs con un script
   temporal fuera del repo; no dejes temporales. No inventes comandos ni resultados.
6. Commit(s) `docs: ...` / `chore(release): ...` en español, push de tu rama, PR a `dev` con
   cuerpo detallado y reporte al orquestador: `hc send t10x "resumen + URL del PR"`.

## Criterios de aceptación

- [ ] README y docs sincronizados con el código real y versión `v1.0.0`; referencias obsoletas
      corregidas; enlaces válidos.
- [ ] `docs/PLAN.md`, `odd/checklists/release.md` y `docs/release-notes-v1.0.0.md` listos.
- [ ] Versión `1.0.0` en manifiestos/CLI/`odd.config.json` y tests en verde.
- [ ] `.github/workflows/ci.yml` y `.github/pull_request_template.md` añadidos.
- [ ] Sin cambios fuera del alcance (no tocar QA/screenshots/DESIGN/content/web/scripts ni
      lógica de app/engine).
- [ ] `./scripts/odd.sh validate all` en verde; commits/push/PR/reporte a `t10x`.

## Entrega

- Commits convencionales (`es`), `git push -u origin docs/release-v1`, PR a `dev`, reporte
  `hc send t10x "resumen + URL del PR"`.
