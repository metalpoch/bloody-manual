# Tarea — Frontend: identidad visual Blood, CSS, JS, worker y playground

- **Rol**: implementer
- **Rama**: `feat/frontend-web` (base: `dev`)
- **Worktree / panel**: `mb3` / `mb-3`
- **Hito / issue**: `docs/PLAN.md` → `v0.1.0`, `v0.2.0`, `v0.3.0`

## Alcance de archivos

Puedes tocar:
- `web/**` (`web/assets/**`, `web/tests/**` si añades pruebas JS)
- `docs/DESIGN.md` (fuente de verdad de tokens y sistema visual)

NO toques:
- `app/**`, `engine/**`, `content/**`, `docs/CONTRACTS.md`, `docs/CONTENT.md`,
  `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/QA.md`, `scripts/**`, `odd.config.json`,
  `workspace.blood`, `.github/**`.

## Contexto

El backend Blood renderiza HTML5 según `docs/CONTRACTS.md` §4. Tú construyes los assets
estáticos en `web/assets/` y el sistema visual en `docs/DESIGN.md`. El playground ejecuta el
motor `engine/` compilado a `web/assets/playground.wasm` (generado por `scripts/build.sh`, no
lo commitees). El contenido de lecciones usará bloques ```bloodrun que tu JS convierte en
editor + ejecución.

Referencias de identidad (sin copiar recursos externos ni enlazarlos): Blood usa un fondo
oscuro casi negro, acento rojo sangre `#dc1f3a`, tipografía de sistema/monoespaciada, estética
técnica/editorial con grano sutil. Puedes consultar `https://blood-lang.org/` y
`https://blood-rite.org/` como inspiración, pero todo asset debe ser local (SVG/CSS propios) y
los únicos enlaces externos visibles del sitio son los 4 permitidos en `odd.config.json`.

Lee antes de empezar:
- `AGENTS.md`, `odd.config.json`, `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md` (§4-§6),
  `docs/CONTENT.md` (§3, §4, §6), `docs/DESIGN.md` (actual y reescríbelo).
- `/home/poch/.agents/skills/blood/SKILL.md` si está disponible (contexto del lenguaje).

## Requisitos

1. **Sistema visual (`docs/DESIGN.md`)**:
   - Fuente de verdad de tokens: paleta (fondos, superficies, texto, muted, acento Blood
     `#dc1f3a` y estados hover/focus, success/warn/danger), tipografía (familias del sistema +
     monoespaciada, escalas, pesos, line-height), espaciado, radios, sombras, bordes, layout
     (sidebar 280px, contenido ~760px, TOC ~220px), breakpoints, movimiento/transiciones y
     accesibilidad.
   - Principios, componentes/regiones (header, sidebar, nav por niveles, hero, curriculum,
     lesson, prose, codeblock, playground, pager, toc, footer, progress, 404), estados
     (vacío/carga/error/éxito), checklist de PRs y referencias permitidas. Todo valor usado en
     CSS debe estar documentado en `docs/DESIGN.md` (sin colores/tamaños mágicos sueltos).
2. **`web/assets/styles.css`**:
   - Tokens como CSS custom properties en `:root` (oscuro por defecto; `color-scheme: dark`).
   - Layout responsive con las clases/atributos de `docs/CONTRACTS.md` §4: `.site-header`,
     `.brand`, `.lang-switch`, `.nav-toggle`, `.layout`, `.sidebar`, `.nav-level`, `.nav-list`,
     `.nav-link` (activa, completada `.is-done`), `.progress`, `.content`, `.hero`,
     `.curriculum`, `.level-group`, `.lesson-cards`, `.lesson-card`, `.lesson__header`,
     `.lesson__eyebrow`, `.lesson__title`, `.lesson__summary`, `.lesson__actions`,
     `.button`/`--primary`, `.prose` (h1-h6, p, ul/ol, blockquote, table, hr, links,
     `pre`/`code`), `.toc`/`.toc__list`, `.lesson__pager`/`.pager`, `.site-footer`, `.skip-link`,
     `.playground` (barra, editor textarea, botón, salida, estados running/error/ok), `.codeblock`
     (botón copiar), `.nav-open` para menú móvil, `.is-hidden`/`[hidden]`, 404.
   - Estética Blood cuidada: dark rica, acento rojo, grano/ruido sutil con CSS (sin imágenes
     externas), tipografía mono para código/etiquetas, jerarquía clara, código legible con
     scroll horizontal, tablas responsive, foco visible (`:focus-visible` con outline 2px),
     contraste AA, `@media (prefers-reduced-motion: reduce)` sin animaciones, móvil con
     sidebar off-canvas y botón de menú, anchos sin desbordes a 360px/768px/1280px/1440px.
   - No usar `style=""` inline ni recursos externos/fuentes remotas; `@import` prohibido.
   - Impresión básica opcional (ocultar nav/toc/playground).
3. **`web/assets/app.js`** (JS clásico, `defer`, sin dependencias, compatible Chromium/Firefox,
   estricto y sin eval):
   - Menú móvil: `[data-nav-toggle]` alterna clase `nav-open` en `body`/root, actualiza
     `aria-expanded`, cierra con Escape/click en backdrop/enlace; label desde `data-label-menu`
     / `data-label-close` si existe.
   - TOC: construye `<ol data-toc>` desde `h2[id]`, `h3[id]` dentro de `[data-prose]`; enlaces
     con título recortado/limpio; `aria-current`/clase activa con `IntersectionObserver` o scroll
     pasivo; si no hay headings, oculta el TOC (`hidden` o clase) sin errores.
   - Copiar código: para cada `pre > code.language-blood`/`language-bash`/`language-sh`/etc.
     (no `bloodrun`, que se convierte en playground), envuelve o añade botón `.code-copy` con
     labels `data-label-copy`/`data-label-copied`; usa `navigator.clipboard.writeText` con
     fallback a selección si falla; feedback accesible (`aria-live` o texto del botón) y se
     restaura a los ~1.5s.
   - Progreso: lee/escribe `localStorage` clave `bloody-manual:progress:v1` (JSON objeto
     slug→true; tolera JSON inválido/cuota/storage deshabilitado sin romper). Los slugs son
     los `.nav-link[data-slug]` y el total `16` (o cuenta de enlaces). Actualiza:
     `progress[data-progress-bar].value` y `[data-progress-text]` (`N / 16`), clases
     `.is-done` en enlaces de sidebar y estado del botón `[data-complete-toggle]`
     (`aria-pressed`, texto complete/completed desde labels). Toggle guarda y actualiza todo.
   - Playground: convierte cada `pre > code.language-bloodrun` en `.playground`:
     - Lee `textContent` como fuente inicial, crea `<textarea class="playground__editor">`
       (sin `innerHTML` con código), barra con título "Blood" + botones `[data-run]` y
       `[data-reset]`, `<pre class="playground__output" data-output aria-live="polite">` con
       placeholder (label placeholder). Conserva el HTML original o reconstruye sin perder la
       fuente; reset restaura la fuente inicial y limpia salida.
     - Crea un Web Worker perezoso (`new Worker('/assets/playground-worker.js')`) al primer
       Ejecutar; usa el protocolo `docs/CONTRACTS.md` §5 con ids incrementales. Mientras corre:
       deshabilita botón, texto running; al recibir result: `ok` clase `.is-ok`/`.is-error`,
       muestra output; error/timeout (5 s): mensaje localizado, termina y recrea el worker.
     - Si `WebAssembly`/Worker no existe o falla carga: muestra error legible.
     - Atajo Ctrl/Cmd+Enter dentro del textarea ejecuta.
     - No usar `eval`/`new Function`; el código Blood solo se envía al worker.
   - `app.js` no debe lanzar errores en home/404/sin playground; usar guardas y
     `DOMContentLoaded`/defer. Todo texto dinámico con `textContent`.
4. **`web/assets/playground-worker.js`**:
   - `self.onmessage` atiende `{id, type:"run", source}`; carga el wasm una vez por worker con
     `fetch('/assets/playground.wasm')` + `WebAssembly.instantiate(bytes, {})` (cero imports;
     rechaza si `WebAssembly.Module.imports` no está vacío); llama `__wasm_call_ctors` si
     existe; usa `blood_alloc`/`blood_free` para copiar la fuente UTF-8 y reservar `out`
     (65540 bytes); llama `blood_run(src_ptr, src_len, out_ptr, out_cap)` y relee
     `memory.buffer`; lee los 4 primeros bytes de `out` como u32 little-endian (longitud `N`
     acotada a `out_cap - 4`) y decodifica los `N` bytes siguientes con `TextDecoder`; libera
     ambos buffers y responde `{id,type:"result",ok:rc===0,output}` (sin
     `blood_result_ptr`/`blood_result_len`).
   - Errores de carga/instanciación/ejecución → `{id,type:"error",message}`. Si el wasm falta
     (`fetch` 404), mensaje claro. Limpia la memoria de la fuente (`blood_free`).
   - Sin `importScripts`, sin red externa, sin acceso a DOM/IndexedDB.
5. **Logos**: `web/assets/logo.svg` y `web/assets/favicon.svg` propios (marca Bloody Manual,
   acento rojo Blood, legibles a 28px/16px), SVG local sin fuentes externas.
6. **Pruebas JS opcionales pero recomendadas**:
   - Si factorizas lógica pura (p. ej. `web/tests/*.test.mjs`), `node --test` debe pasar; el
     script `scripts/test.sh` ya ejecuta `web/tests/*.test.mjs`. Si no añades tests JS, valida
     al menos la sintaxis con `node --check web/assets/app.js web/assets/playground-worker.js`.
   - Deja `web/assets/playground.wasm` fuera de git (ya ignorado); para probar el worker en
     local ejecuta `./scripts/build.sh` (motor placeholder puede no devolver nada aún; coordina
     con el contrato).
7. `./scripts/odd.sh validate all` debe quedar en verde en tu worktree (el build compila
   binario/wasm; tus assets no rompen nada). Verifica `node --check` de ambos JS y que no haya
   URLs externas en CSS/JS/HTML.

## Criterios de aceptación

- [ ] `docs/DESIGN.md` completo y coherente con `styles.css` (tokens, componentes, estados,
      accesibilidad, motion, checklist).
- [ ] `styles.css`, `app.js`, `playground-worker.js`, `logo.svg`, `favicon.svg` implementados
      según `docs/CONTRACTS.md` §4-§5 y probados sintácticamente.
- [ ] Responsive 360/768/1280/1440, foco visible, teclado, contraste, reduced motion.
- [ ] Sin recursos/enlaces externos no permitidos, sin eval, sin scripts inline.
- [ ] Sin cambios fuera de `web/**` y `docs/DESIGN.md`; sin temporales/binarios.
- [ ] `./scripts/odd.sh validate all` en verde; commits conventional-commits (`es`), rama
      pusheada, PR a `dev`, reporte a `t10x`.

## Verificación sugerida

```sh
node --check web/assets/app.js
node --check web/assets/playground-worker.js
node --test web/tests/*.test.mjs 2>/dev/null || true
./scripts/odd.sh validate all
# Revisión manual tras integrar backend+contenido:
# ./scripts/build.sh && (cd /tmp && /path/to/target/bloody-manual --port 8080)
```

## Entrega

- Commits atómicos conventional-commits (`es`), p. ej. `feat(frontend): ...`.
- `git push -u origin feat/frontend-web`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se probó,
  Riesgos) y enlace a tarea/hito.
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`.
  No envíes reportes intermedios salvo bloqueo con evidencia.
