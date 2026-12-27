# Tarea — Comparador Go ↔ Blood: estilos y JS

- **Rol**: implementer
- **Rama**: `feat/go-compare-frontend` (base: `dev`)
- **Panel**: `mb-3`
- **Contrato**: `docs/GO-COMPARE.md`

## Alcance

Puedes tocar: `web/assets/styles.css`, `web/assets/app.js`, `web/tests/**`, `docs/DESIGN.md` (añadir tokens/componentes compare si hace falta).
NO toques: `app/**`, `content/**`, `docs/**` salvo DESIGN, `engine/**`, `motion/**`, `scripts/**`, `odd.config.json`.

## Requisitos

1. Estilos `.compare-page`/`.compare-hero`/`.compare-index`/`.compare-list`/`.compare`/
   `.compare__grid`/`.compare__side` (Go vs Blood)/`.compare__verdict`/`.go-banner` y landing
   con dos actions, según `docs/GO-COMPARE.md`, con los tokens existentes de Blood (negro/rojo,
   Anton + Plex Mono, bordes 1px, grano/grid), responsive 390/768/1280/1440 sin overflow, foco
   visible, reduced-motion. Tokens nuevos documentados en `docs/DESIGN.md`.
2. `app.js`: `initCompareIndex` con IntersectionObserver para `aria-current` en
   `.compare-index__item` (y scroll suave CSS con reduced-motion); reutilizar codeblock
   enhancer para Copiar en `language-go` y Copiar+Abrir en laboratorio solo Blood; NO crear
   editores/ejecución en /go; guardas si faltan nodos. Tests Node nuevos/actualizados
   (comparador, copy/lab solo en Blood, sin textarea, index activo, sin eval/URLs externas).
3. Verificación visual real: cuando el PR backend esté disponible (o usando fixture HTML del
   contrato), levanta servidor real (`./scripts/build.sh && ./target/bloody-manual --port 18090`),
   captura con Playwright/Chromium `/es/go`, `/en/go`, móvil 390, `/es/ruta` (banner) y landing
   (CTA Go) en `/home/poch/.tmp/go-shots`, revísalas con `read` e itera hasta que se vean
   editoriales y coherentes con Blood (comparación 1 a 1 clara, sin apretujar el código). No
   subas capturas al repo (las oficiales son de QA).
4. `./scripts/odd.sh validate all` verde (TMPDIR=/home/poch/.tmp). Commit(s) `feat(frontend): ...`,
   push, PR a `dev`, reporte `hc send t10x "resumen + URL PR"`. No subagentes.
