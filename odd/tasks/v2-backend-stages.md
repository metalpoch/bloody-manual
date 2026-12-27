# Tarea v2 — Backend: landing, ruta, lecciones por pasos y laboratorio

- **Rol**: implementer
- **Rama**: `feat/v2-backend-stages` (base: `dev`)
- **Worktree / panel**: `mb2` / `mb-2`
- **Hito**: rediseño visual/experiencial v2 (ver `docs/REDESIGN.md`)

## Alcance

Puedes tocar: `app/**`, `docs/CONTRACTS.md` (solo §3 CSP/ruta assets si hace falta), `docs/ARCHITECTURE.md` (solo si actualizas módulos; opcional).
NO toques: `web/**`, `content/**`, `motion/**`, `engine/**`, `scripts/**`, `docs/REDESIGN.md`, `docs/DESIGN.md`, `odd.config.json`, `workspace.blood`.

## Requisitos

1. Implementar en `app/` TODO `docs/REDESIGN.md` §1–§6, §8:
   - Rutas nuevas: `/{lang}/` (landing nueva, sin Markdown de overview), `/{lang}/ruta` (mapa), `/{lang}/lab` (laboratorio), `/{lang}/{slug}` (player por pasos), assets anidados `/assets/*path`.
   - Parser de pasos: dividir cuerpo Markdown por `##`; fusionar preámbulo al paso 0; `LessonStep { index, title, markdown/html }`; lección sin `##` = 1 paso. Mantener parser de `.lesson` y catálogo.
   - Directivas ```video /assets/... /assets/...``` y ```still /assets/...``` antes del render Markdown -> `<figure class="media ...">` según contrato; validar rutas `/assets/`, escapar atributos/leyenda; rutas inválidas como texto escapado.
   - Plantillas HTML nuevas: topbar minimal (brand, Ruta, Laboratorio, selector idioma que conserva ruta), sin sidebar global ni TOC, sin `<textarea>`/botón Ejecutar/worker en lecciones; `data-page` home/map/lesson/lab/notfound; `data-label-*` ES/EN nuevos; landing con hero + video `/assets/media/hero-loop.mp4`/poster + 3 bandas + path-preview (4 level-card con `level-N.jpg`) + closing; mapa con 4 level-block y 16 lesson-row; lección con stage rail (solo pasos de la lección), steps todas en DOM (0 `data-active`, resto `hidden`), pager buttons prev/next y finish link; lab con editor/console/rail marcadores del contrato; 404/500 con nuevo estilo y topbar.
   - i18n ES/EN de todos los textos nuevos (hero, bands, mapa, lab, 404, labels). Mantener `APP_VERSION` (lo bumpea docs).
   - CSP con `media-src 'self'` en TODAS las respuestas; assets anidados seguros (sin traversal; MIME correcto: woff2, mp4, jpg, svg, css, js, wasm) usando `http.serve_file`.
   - Actualizar/reescribir tests `app/src/site_tests.blood` (y demás) para cubrir §9; mantener ≥ tests significativos y actualizar los existentes que asumían sidebar/TOC/playground inline.
2. Verificar `./scripts/odd.sh validate all` (TMPDIR=/home/poch/.tmp). Los assets `web/assets/media/*` y fuentes los añaden otros; en tus tests usa fixtures/competencias sin requerir archivos reales de contenido; para probar estáticos usa TempDir con archivos fixture.
3. Reportar bloques/ambigüedades de contrato; no inventar rutas/HTML fuera de `docs/REDESIGN.md`.
4. Commit(s) conventional-commits (`es`), push, PR a `dev` con gh, reporte `hc send t10x "resumen + URL del PR"`. No subagentes.
