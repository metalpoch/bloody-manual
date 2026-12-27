# Tarea v2 — Frontend: rediseño Blood cinematográfico, pasos y laboratorio

- **Rol**: implementer
- **Rama**: `feat/v2-frontend-redesign` (base: `dev`)
- **Worktree / panel**: `mb3` / `mb-3`
- **Hito**: rediseño visual/experiencial v2 (ver `docs/REDESIGN.md`)

## Alcance

Puedes tocar: `web/**` (assets, fuentes, media no—los media los entrega motion en `web/assets/media/`; no los sobreescribas), `docs/DESIGN.md`, `web/tests/**`.
NO toques: `app/**`, `engine/**`, `content/**`, `motion/**`, `scripts/**`, `docs/REDESIGN.md`, `docs/CONTRACTS.md`, `docs/PLAN.md`, `odd.config.json`, `workspace.blood`.

## Requisitos

1. **Identidad visual**: estudia `https://blood-lang.org/` y `https://blood-rite.org/` (y `/home/poch/.tmp/ref/*.png` si existe) y aplica su lenguaje: negro `#050505/#0a0a0a`, rojo `#dc1f3a`, blanco hueso `#e3e1dd`, Anton gigante para display (clamp 64–150px, tracking apretado), IBM Plex Mono para cuerpo/labels, mayúsculas con tracking en kickers, marcadores rojos tipo `marker`, bordes 1px `#262626`, mucho negativo, grano/halftone/dot-grid CSS, planos duros (poco radius), sin tarjetas genéricas ni look “dashboard”.
   - Descarga/copia fuentes locales a `web/assets/fonts/` (Anton-400.woff2, IBMPlexMono-400/500/600/700.woff2; ya están en `/home/poch/.tmp/fonts/`; incluye aviso OFL en `web/assets/fonts/OFL.txt`). `@font-face` local, sin CDNs.
   - Reescribe `docs/DESIGN.md` como fuente de verdad v2 (tokens, tipografía, componentes landing/map/stage/lab, estados, motion, accesibilidad, checklist; referencias permitidas).
2. **`web/assets/styles.css`** completa nueva (puedes reemplazar la v1): estilos para TODO el contrato `docs/REDESIGN.md` §2–§6 (topbar, footer, landing hero con video/halftone/grid, manifesto, bands alternas, level-strip/cards, page-head/map level-block/lesson-row, stage rail/steps/prose/codeblock/media, lab fullscreen editor/console/presets, 404, botones/kbd/marker, estados is-done/is-active/is-ok/is-error, focus visible, prefers-reduced-motion, responsive 390/768/1280/1440 sin overflow). Sin `style=""` inline ni recursos externos.
3. **`web/assets/app.js`** nueva implementación de mejora progresiva (sin dependencias, sin `eval`):
   - Topbar/nav móvil si aplica; video hero con manejo de reduced-motion; reveal on scroll (`[data-reveal]` -> `.is-visible` via IntersectionObserver, fallback visible).
   - **Stage player**: activar paso desde `data-step`, botones rail `[data-step-goto]`, `[data-step-prev]`, `[data-step-next]`, `[data-step-finish]`; ocultar pasos no activos, actualizar `[data-step-now]`/`[data-step-total]`/`[data-step-progress]`/`.step-link.is-active`, `history.replaceState` con `?paso=N` o hash, soporte inicial desde URL; teclado ←/→ (sin interferir inputs); guardar `steps[slug]` y `sections[slug]` al completar en `localStorage` v2; en `map` marcar `.lesson-row.is-done`; en landing no romper si faltan nodos.
   - **Código**: mejorar `pre > code.language-*` en lecciones: cabecera con lenguaje + botón Copiar (feedback `copiado`) y, para `language-blood`/`language-bloodrun`, botón "Abrir en laboratorio" que guarda `{code,title,lang}` en `bloody-manual:lab-draft:v2` y navega `/{lang}/lab`; no crear ningún editor/ejecutor en lecciones. `code.language-video/still` ya no existirá (backend emite `<figure>`); si queda alguno, dejarlo como texto.
   - **Lab**: cargar `/assets/lab-presets.json`, pintar `button.lab-preset[data-preset-id]`, cargar borrador o primer preset, editor con line numbers + highlight Blood overlay (keywords/tipos/strings/números/comentarios) + textarea sincronizado, botones Copiar/Reiniciar/Ejecutar, Ctrl/Cmd+Enter, worker `/assets/playground-worker.js` (protocolo `docs/CONTRACTS.md` §5), estados `.is-running/.is-ok/.is-error`, salida en `[data-lab-output]`, timeout 5s, guardar borrador con debounce, no usar eval. Si el wasm falta, error claro.
   - Tests Node en `web/tests/` actualizados/ampliados (progreso v2, pasos, multi-bloque, apertura lab/draft, presets, highlight, sin eval/URLs externas). `node --test web/tests/*.test.mjs`.
4. **`web/assets/lab-presets.json`** con 6+ retos bilingües válidos en el subconjunto `docs/CONTENT.md` §6 (probarlos con `engine/check-wasm.mjs` o `blood test` real si aplica).
5. **Verificación visual real**: monta un fixture local o mergea `origin/feat/v2-backend-stages` cuando esté disponible; usa Playwright (Chromium en `/home/poch/.cache/ms-playwright/chromium-1260`, paquete en `/home/poch/.npm/_npx/e41f203b7505f1fb/node_modules`, `NODE_PATH`) para capturar landing, lección (pasos 1 y 2), ruta, lab y móvil (390/768/1440), revisar tú mismo las imágenes y corregir hasta que se vea como las referencias (tipografía gigante, negro/rojo, medios Bloodshot, sin saturación). Guarda capturas de trabajo en `/home/poch/.tmp/...` (no en el diff).
6. `./scripts/odd.sh validate all` verde (TMPDIR=/home/poch/.tmp). Commit(s) `feat(frontend): ...`, push, PR a dev, reporte `hc send t10x "resumen + URL PR"`. No subagentes.
