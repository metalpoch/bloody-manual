# Tarea — QA real y visual, capturas y evidencias

- **Rol**: qa
- **Rama**: `docs/qa-evidence` (base: `dev`)
- **Worktree / panel**: `mbqa` / `mb-qa`
- **Hito / issue**: `docs/PLAN.md` → `v1.0.0` (QA de todos los hitos)

## Alcance de archivos

Puedes tocar:
- `docs/QA.md`
- `docs/screenshots/**` (capturas PNG reales)

NO toques código, configs, otros docs ni archivos temporales dentro del repo. Si encuentras un
bug, repórtalo con severidad y evidencia al orquestador; no implementes features.

## Contexto

La app está integrada en `dev`: servidor Blood (`app/`), frontend (`web/assets/`), motor
playground Blood→Wasm (`engine/`), 16 lecciones ES + 16 EN (`content/`). Debes verificar el
producto real en navegador y autenticar con evidencia reproducible, y registrar resultados e
incidencias en `docs/QA.md` + capturas en `docs/screenshots/`.

Lee antes:
- `AGENTS.md`, `odd.config.json` (bloque `qa`), `docs/QA.md`, `docs/CONTRACTS.md`,
  `docs/DESIGN.md`, `docs/CONTENT.md`, `docs/SCOPE.md`.
- `odd/prompts/qa.md`.

## Requisitos

1. Prepara el entorno: `./scripts/odd.sh validate all` y `./scripts/build.sh` en tu worktree
   (genera `target/bloody-manual` y `web/assets/playground.wasm`). Si `/tmp` está lleno, usa
   `TMPDIR` dentro de tu home; no dejes temporales en el repo.
2. Ejecuta el servidor real (`./target/bloody-manual --port <puerto-libre>`) y pruébalo con
   navegador real (Chromium/Playwright disponible en el entorno; también puede usarse
   `chromium --headless --screenshot`/CDP). Comprueba al menos:
   - Arranque desde cero, `/healthz`, `/`→`/es/`, `/es/`, `/en/`, las 16 lecciones ES y EN
     (status 200, título/contenido correcto, sin `{{lang}}` sin sustituir, sidebar 16 items,
     activo correcto, TOC rellenado por JS, pager, labels traducidos).
   - Selector de idioma ES↔EN en home y lección (mismo slug, `aria-current` correcto).
   - Navegación por teclado: skip-link, Tab/Enter en nav/enlaces/botones, foco visible.
   - Progreso: marcar lección completada, recargar y comprobar persistencia localStorage;
     barra `<progress>` y contador actualizados; desmarcar.
   - Copiar código: botón `.code-copy`, feedback visible (si clipboard no está disponible probar
     fallback/manejo sin romper).
   - Playground: en `/es/playground` (y un ejemplo en lección) pulsar Ejecutar con código
     válido → salida con tests `ok` y `summary`; editar a código inválido → error controlado;
     Restablecer vuelve al código original; Ctrl/Cmd+Enter; comprobar que el worker/wasm no
     solicita recursos externos; sin errores de consola/página; CSP sin violaciones; probar
     ausencia de `eval` y requests del navegador (solo mismo origen).
   - Estados límite: `/es/no-existe` y ruta desconocida → 404 localizada; `/en/no-existe`;
     asset inexistente → 404; método POST a `/es/`/`/assets/styles.css` → 405 o controlado;
     path traversal `/assets/../package.blood` → 404; comprobar cabeceras de seguridad
     (CSP, nosniff, Referrer-Policy, Permissions-Policy, Cache-Control) en HTML, assets,
     healthz, 404; Content-Type wasm `application/wasm`, CSS/JS/SVG correctos.
   - Responsive/visual: capturas a 1440×1000 (escritorio), 768×1024 (tablet) y 390×844
     (móvil): home ES y EN, lección con código, playground ejecutado con éxito, playground con
     error, 404, menú móvil abierto; sin desbordes horizontales (`scrollWidth <=
     innerWidth+1`) en las vistas; contraste/legibilidad; `prefers-reduced-motion`.
   - Enlaces externos: todos los `<a href>` externos pertenecen solo a la allowlist de
     `odd.config.json`; sin recursos remotos cargados.
   - Motor/worker: comprobar `engine/check-wasm.mjs` si aplica y que un snippet inválido
     devuelve error sin colgar; sin trap que rompa la página.
   - Navegador(es): usa Chromium real; si Firefox no está disponible en el entorno, regístralo
     como limitación en QA (no inventes haberlo probado).
3. Captura PNG reales en `docs/screenshots/` con nombres descriptivos y estables (p. ej.
   `home-es.png`, `home-en.png`, `lesson-syntax-es.png`, `playground-success.png`,
   `playground-error.png`, `mobile-home.png`, `mobile-nav-open.png`, `notfound-es.png`,
   `tablet-home.png`). Optimiza tamaño razonable (< ~400 KB por PNG si es posible), sin datos
   sensibles; evita rutas /tmp en documentación.
4. Actualiza `docs/QA.md`: rellena validación automática (comandos reales), entornos, matriz de
   casos con IDs, tipo, entorno, esperado, resultado (`OK`/`FALLA`/`NO PROBADO` con motivo),
   evidencia (ruta de captura/comando), checklist de interfaz, capturas, incidencias
   (severidad/estado/PR) y resultados por release `v1.0.0`. Sé riguroso: no marques OK sin
   evidencia ejecutada.
5. Si encuentras incidencias bloqueantes o mayores, repórtalas al orquestador con evidencia
   (comando, salida, captura, URL/archivo) para que se corrijan; deja la rama/PR de QA abierta
   para revalidar tras los fixes. Si todo está apto, registra veredicto `APTO` (o `APTO CON
   RESERVAS` con justificación).
6. `./scripts/odd.sh validate all` en verde (no debe romperse por tus cambios). Commit(s)
   `docs(qa): ...`/`test(qa): ...` en español, push de la rama, PR a `dev` con gh, y reporte al
   orquestador: `hc send t10x "QA: resumen de resultados + bloqueantes + URL del PR"`.

## Criterios de aceptación

- [ ] App real servida y probada en navegador real; flujo principal, idioma, progreso, copiar,
      playground, 404, seguridad y responsive verificados.
- [ ] Capturas PNG reales en `docs/screenshots/` referenciadas en `docs/QA.md`.
- [ ] `docs/QA.md` completo con matriz, resultados, incidencias y veredicto; incidencias
      bloqueantes reportadas con evidencia.
- [ ] Solo cambios en `docs/QA.md` y `docs/screenshots/**`; sin temporales.
- [ ] `./scripts/odd.sh validate all` en verde; commits/push/PR/reporte a `t10x`.

## Entrega

- Commits convencionales (`es`), `git push -u origin docs/qa-evidence`, PR a `dev` con cuerpo
  detallado, reporte a `t10x` con veredicto y bloqueantes.
