# Sistema visual y UX — bloody-manual

> Fuente de verdad de tokens y principios visuales del proyecto.
> Implementación: `web/assets/styles.css` (`:root` y componentes) y `web/assets/app.js`
> (estados dinámicos).
> Referencias de diseño: `odd.config.json` → `design.references`.
> Los únicos enlaces externos visibles del sitio son los 4 permitidos en `odd.config.json`.

## 1. Principios

- **Claridad antes que decoración**: la lectura, la navegación por niveles y el playground
  mandan; el grano, la rejilla y los brillos son textura de fondo sutil, nunca ruido que
  compita con el contenido.
- **Identidad Blood**: fondo oscuro casi negro, superficies elevadas con tinte violáceo,
  acento rojo sangre `#dc1f3a`, tipografía de sistema y monoespaciada técnica, estética
  editorial con bordes finos y etiquetas en monoespaciada.
- **Jerarquía explícita**: cada región (header, sidebar, contenido, TOC, footer) está
  delimitada por borde, fondo y espaciado; títulos, eyebrows, separadores y estados tienen
  un rol claro.
- **Consistencia por tokens**: todo color, tamaño, radio, sombra, duración y breakpoint de
  `styles.css` está definido aquí y expuesto como CSS custom property en `:root`. Prohibido
  hardcodear colores o tamaños mágicos en componentes; se permiten únicamente primitivas
  geométricas (`0`, `100%`, `auto`, porcentajes de gradiente/posición y `calc()` sobre
  tokens). Los SVG (`logo.svg`, `favicon.svg`) usan los mismos valores de paleta indicados
  abajo y no cargan fuentes ni recursos externos.
- **Mejora progresiva**: el HTML SSR es legible y navegable sin JS; `app.js` solo añade menú
  móvil, TOC, copiar código, progreso local y playground.
- **Seguridad y aislamiento**: sin estilos inline (`style=""`), sin scripts inline, sin
  `eval`, sin recursos remotos ni `@import`; el código Blood solo se ejecuta dentro de un
  Web Worker que carga `playground.wasm` con cero imports de host.
- **Accesibilidad AA y movimiento reducido**: contraste suficiente, foco visible, teclado
  completo y respeto a `prefers-reduced-motion`.

## 2. Tokens

Todos los tokens son CSS custom properties declaradas en `web/assets/styles.css` dentro de
`:root`. El color scheme es oscuro por defecto (`color-scheme: dark`).

### 2.1 Paleta

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-bg` | `#09090b` | Fondo principal de la página |
| `--color-bg-elevated` | `#100e13` | Cabecera de tablas, salida de playground, footer, fondo del logo |
| `--color-surface` | `#151319` | Tarjetas, sidebar, TOC, bloques de código y playground |
| `--color-surface-2` | `#1c1921` | Hover de superficies, barra de playground, cabecera de tabla |
| `--color-surface-3` | `#24202b` | Hover activo y pista de progreso |
| `--color-overlay` | `rgba(5, 4, 7, 0.72)` | Backdrop del menú móvil |
| `--color-header-bg` | `rgba(9, 9, 11, 0.86)` | Fondo translúcido de cabecera sticky |
| `--color-code-bg` | `#0d0b10` | Fondo de código inline y `pre` |
| `--color-border` | `#2a2631` | Borde por defecto |
| `--color-border-strong` | `#3b3545` | Borde de controles y hover |
| `--color-text` | `#f5f2f7` | Texto principal |
| `--color-text-muted` | `#aca4b3` | Texto secundario y prose atenuada |
| `--color-text-faint` | `#8f8698` | Metadatos, etiquetas y texto de apoyo (>= AA sobre superficies) |
| `--color-accent` | `#dc1f3a` | Acento Blood: botón primario, indicadores, enlaces de énfasis |
| `--color-accent-hover` | `#c41a31` | Hover del botón primario (mantiene contraste con texto blanco) |
| `--color-accent-active` | `#aa1328` | Estado activo del botón primario |
| `--color-accent-text` | `#ff5a72` | Texto/acento legible sobre fondo oscuro (enlaces, eyebrows) |
| `--color-accent-text-hover` | `#ff8194` | Hover de texto de acento |
| `--color-accent-soft` | `rgba(220, 31, 58, 0.14)` | Fondo de enlace activo en sidebar |
| `--color-accent-border` | `rgba(220, 31, 58, 0.48)` | Borde de foco/hover con acento |
| `--color-accent-contrast` | `#ffffff` | Texto sobre acento sólido |
| `--color-focus` | `#ff7085` | Outline de `:focus-visible` |
| `--color-success` | `#47c98a` | Éxito: check de lección completada, botón completada, salida correcta |
| `--color-success-soft` | `rgba(71, 201, 138, 0.13)` | Fondo de estado éxito |
| `--color-success-border` | `rgba(71, 201, 138, 0.45)` | Borde de estado éxito |
| `--color-warn` | `#e5b04d` | Advertencia: estado ejecutando |
| `--color-warn-soft` | `rgba(229, 176, 77, 0.13)` | Fondo de estado ejecutando |
| `--color-warn-border` | `rgba(229, 176, 77, 0.45)` | Borde de estado advertencia |
| `--color-danger` | `#ff6677` | Error: salida fallida del playground |
| `--color-danger-soft` | `rgba(255, 102, 119, 0.13)` | Fondo de estado error |
| `--color-danger-border` | `rgba(255, 102, 119, 0.45)` | Borde de estado error |
| `--color-selection` | `rgba(220, 31, 58, 0.36)` | Selección de texto |
| `--color-grid-line` | `rgba(255, 255, 255, 0.025)` | Rejilla y grano sutil de fondo |
| `--color-glow` | `rgba(220, 31, 58, 0.16)` | Halo rojo de hero, logo y foco ambiental |
| `--color-shadow` | `rgba(0, 0, 0, 0.45)` | Sombra base |
| `--color-shadow-strong` | `rgba(0, 0, 0, 0.32)` | Sombra de elevación/tarjetas |
| `--color-print-bg` | `#ffffff` | Fondo de impresión |
| `--color-print-ink` | `#111111` | Texto de impresión |

Uso en SVG: `logo.svg` y `favicon.svg` emplean `#100e13` (`--color-bg-elevated`),
`#2a2631` (`--color-border`), `#dc1f3a` (`--color-accent`), `#ffffff`
(`--color-accent-contrast`) y `#ff7085` (`--color-focus`). No contienen fuentes ni enlaces.

### 2.2 Tipografía

| Token | Valor | Uso |
|-------|-------|-----|
| `--font-sans` | `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | Cuerpo, títulos y botones |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` | Código, índices, etiquetas, metadatos, botones de playground |
| `--text-xs` | `0.75rem` | Etiquetas, eyebrows, metadatos, TOC nivel 3 |
| `--text-sm` | `0.875rem` | Navegación, código, botones, pager y prosa de tablas |
| `--text-base` | `1rem` | Cuerpo base |
| `--text-md` | `1.125rem` | Lead, subtítulos de tarjeta, títulos de marca |
| `--text-lg` | `1.375rem` | `h3` de prosa |
| `--text-xl` | `1.75rem` | `h1`/`h2` de prosa, títulos de sección |
| `--text-2xl` | `clamp(2rem, 4vw + 1rem, 3.125rem)` | Título de lección y 404 (fluido) |
| `--text-3xl` | `clamp(2.5rem, 6vw + 1rem, 4.375rem)` | Título hero (fluido) |
| `--leading-tight` | `1.12` | Títulos grandes |
| `--leading-snug` | `1.35` | Títulos medianos, enlaces de navegación, pager |
| `--leading-normal` | `1.65` | Cuerpo de texto |
| `--leading-code` | `1.6` | Código y editores |
| `--weight-regular` | `400` | Texto base |
| `--weight-medium` | `500` | Enlaces de prosa |
| `--weight-semibold` | `600` | Botones, etiquetas, títulos de nav |
| `--weight-bold` | `700` | Títulos de tarjeta y `h1..h6` de prosa |
| `--weight-black` | `800` | Títulos hero, lección y 404 |
| `--tracking-tight` | `-0.02em` | Títulos display |
| `--tracking-wide` | `0.08em` | Etiquetas mono en mayúsculas |
| `--tracking-wider` | `0.14em` | Eyebrows y títulos de playground |
| `--measure` | `68ch` | Ancho máximo de lectura de párrafos destacados |

Reglas:

- Títulos con `text-wrap: balance` en hero/lección; sin mayúsculas forzadas salvo etiquetas
  monoespaciadas acentuadas.
- Código, índices (`00`..`15`), progreso y metadatos usan `--font-mono` con
  `font-variant-numeric: tabular-nums` donde hay contadores.
- No se cargan fuentes remotas; todo es stack del sistema.

### 2.3 Espaciado

Escala basada en `rem` (raíz 16px). El layout usa `clamp` fluido en padding.

| Token | Valor | | Token | Valor |
|-------|-------|-|-------|-------|
| `--space-0` | `0` | | `--space-6` | `1.5rem` |
| `--space-1` | `0.25rem` | | `--space-8` | `2rem` |
| `--space-2` | `0.5rem` | | `--space-10` | `2.5rem` |
| `--space-3` | `0.75rem` | | `--space-12` | `3rem` |
| `--space-4` | `1rem` | | `--space-16` | `4rem` |
| `--space-5` | `1.25rem` | | `--space-20` | `5rem` |

`--space-24` = `6rem` (reserva de escala para secciones amplias).

### 2.4 Radios, bordes y sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-sm` | `0.375rem` | Código inline, botón copiar |
| `--radius-md` | `0.625rem` | Enlaces de nav, botones de menú, skip-link, citas |
| `--radius-lg` | `0.875rem` | Tarjetas, sidebar, TOC, bloques de código, playground, pager |
| `--radius-xl` | `1.25rem` | Hero |
| `--radius-pill` | `999px` | Botones, badges de idioma, barra de progreso |
| `--border-width` | `1px` | Borde por defecto, grano y líneas |
| `--border-width-strong` | `2px` | Bordes de control y marcador de TOC |
| `--border-width-accent` | `3px` | Barra activa de nav y cita |
| `--outline-width` | `2px` | Outline de foco visible |
| `--outline-offset` | `2px` | Separación del outline |
| `--shadow-sm` | `0 1px 2px var(--color-shadow)` | Sombra discreta de superficies |
| `--shadow-md` | `0 12px 32px var(--color-shadow-strong)` | Elevación de hero/tarjetas/menú móvil |
| `--shadow-glow` | `0 18px 48px var(--color-glow)` | Halo rojo del hero |

### 2.5 Layout y dimensiones

| Token | Valor | Uso |
|-------|-------|-----|
| `--layout-sidebar` | `280px` | Columna de navegación lateral |
| `--layout-content` | `760px` | Ancho máximo del contenido de lectura |
| `--layout-toc` | `220px` | Columna de tabla de contenidos |
| `--layout-gap` | `2rem` | Separación entre columnas |
| `--layout-gap-sm` | `1.25rem` | Separación en layout de una columna |
| `--layout-max` | `1320px` | Ancho máximo de header/layout/footer |
| `--layout-pad` | `clamp(1rem, 3vw, 2rem)` | Padding horizontal fluido |
| `--header-height` | `4rem` | Altura de cabecera sticky (`--header-height-compact` en `<=768px`) |
| `--header-height-compact` | `3.5rem` | Altura compacta de cabecera en `<=768px` |
| `--brand-mark-size` | `28px` | Tamaño del logo en cabecera (16px en favicon; 24px en `<=520px`) |
| `--nav-panel-width` | `min(86vw, 320px)` | Ancho del sidebar off-canvas en móvil |
| `--nav-closed-offset` | `-110%` | Desplazamiento inicial oculto del sidebar |
| `--skip-closed-offset` | `-200%` | Desplazamiento inicial oculto del skip-link |
| `--glow-size` | `520px` | Diámetro del aro decorativo del hero |
| `--hero-ring-overlap` | `0.35` | Factor de solapamiento del aro decorativo sobre el hero |
| `--hero-title-max` | `18ch` | Ancho máximo del título hero |
| `--hero-pad` | `clamp(var(--space-8), 5vw, var(--space-16))` | Padding fluido del hero |
| `--inline-code-size` | `0.9em` | Tamaño relativo del código inline |
| `--pager-min-width` | `14rem` | Ancho mínimo flexible de los pagers |
| `--grain-opacity` | `0.35` | Opacidad de la capa de grano/rejilla |
| `--opacity-disabled` | `0.55` | Opacidad de botones deshabilitados |
| `--grid-size` | `32px 32px` | Paso de la rejilla de fondo |
| `--grain-step` | `3px` | Paso del grano sutil CSS |
| `--textarea-min-height` | `11rem` | Altura mínima del editor del playground |
| `--output-min-height` | `3.5rem` | Altura mínima de la salida del playground |
| `--progress-height` | `0.5rem` | Grosor de la barra de progreso |
| `--copy-button-size` | `2rem` | Tamaño mínimo del botón copiar |

Layout de escritorio (`>1024px`): grid de 3 columnas
`var(--layout-sidebar) minmax(0, 1fr) var(--layout-toc)` con `gap: var(--layout-gap)`,
contenido centrado con `max-width: var(--layout-content)`. El sidebar y el TOC son sticky
bajo la cabecera y con scroll propio.

### 2.6 Breakpoints

Los media queries no admiten CSS custom properties; se documentan aquí como fuente de verdad
y se usan literalmente en `styles.css`:

| Token lógico | Valor | Comportamiento |
|--------------|-------|----------------|
| `bp-lg` | `1024px` (`max-width: 1024px`) | Layout a una columna; sidebar pasa a off-canvas con `.nav-open` y backdrop; TOC se oculta; aparece `.nav-toggle` |
| `bp-md` | `768px` (`max-width: 768px`) | Header compacto (`--header-height: 3.5rem`); currículo a 1 columna; hero y pager apilados; footer en columna |
| `bp-sm` | `520px` (`max-width: 520px`) | Padding horizontal `1rem`; títulos hero con `--text-2xl`; barra de playground apilada; código y playground con `--text-xs` y padding reducido |
| `max-width` | `1280px` / `1440px` | Sin media query propia: el layout fluido (`--layout-max` + `minmax(0, 1fr)`) debe verse sin desbordes |
| `print` | `@media print` | Oculta nav/toc/footer/controles/copiar; fondo y tinta de impresión |

### 2.7 Movimiento y capas

| Token | Valor | Uso |
|-------|-------|-----|
| `--duration-fast` | `120ms` | Hover/focus de enlaces, botones, nav y copiar |
| `--duration-base` | `200ms` | Backdrop, sidebar off-canvas y hover de tarjetas |
| `--duration-slow` | `320ms` | Reserva para transiciones amplias |
| `--reduced-motion-duration` | `0.01ms` | Duración efectiva con `prefers-reduced-motion: reduce` |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Transiciones estándar |
| `--ease-emphasized` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Off-canvas y elevación de tarjetas |
| `--z-behind` | `-1` | Capa de grano/rejilla bajo el contenido |
| `--z-backdrop` | `25` | Backdrop del menú móvil |
| `--z-sidebar` | `30` | Sidebar off-canvas |
| `--z-header` | `40` | Cabecera sticky (siempre clicable sobre backdrop) |
| `--z-skip` | `50` | Skip-link |
| `--blur-header` | `12px` | `backdrop-filter` de cabecera |
| `--blur-overlay` | `2px` | `backdrop-filter` del backdrop |

Con `@media (prefers-reduced-motion: reduce)` las duraciones pasan a
`--reduced-motion-duration` (`0.01ms`), se desactiva `scroll-behavior: auto` y se anulan
animaciones/transformaciones de hover.

## 3. Componentes y regiones

### 3.1 Cabecera (`.site-header`, `.site-header__inner`)

- Sticky superior, borde inferior `--color-border`, fondo `--color-header-bg` con blur y
  `z-index: --z-header`. Ancho máximo `--layout-max` y padding `--layout-pad`.
- `.brand`: enlace a inicio con `logo.svg` (`--brand-mark-size`), nombre
  `Bloody` + `.brand__accent` `Manual` en `--color-accent-text`.
- `.lang-switch`: pill con borde/fondo; enlaces ES/EN monoespaciados; el activo
  (`aria-current="true"`) usa fondo `--color-accent` y texto `--color-accent-contrast`.
- `.nav-toggle`: oculto en escritorio; visible `<=1024px`, botón con borde
  `--color-border-strong`, etiqueta desde `data-label-menu`/`data-label-close`. Ausencia de JS
  mantiene el botón inerte sin romper la lectura.

### 3.2 Layout y sidebar (`.layout`, `.sidebar`, `.nav-*`, `.progress`)

- `.layout`: grid de 3 columnas; en `<=1024px` una columna.
- `.sidebar`: tarjeta `--color-surface`, borde, radio `--radius-lg`, sticky con scroll
  propio. En `<=1024px` es panel off-canvas fijo bajo la cabecera, ancho
  `--nav-panel-width`, se muestra con `body.nav-open` y backdrop `.nav-backdrop`.
- `.nav-level`: agrupación por nivel 0..3; `.nav-level__title` es etiqueta monoespaciada
  superior en `--color-text-faint`.
- `.nav-list`: lista sin estilos; `.nav-link` en fila con índice mono `.nav-link__index` y
  título `.nav-link__title`; hover `--color-surface-2`; activa
  `[aria-current="page"]` con fondo `--color-accent-soft`, borde
  `--color-accent-border` y barra izquierda de acento; completada `.is-done` muestra check
  `✓` en `--color-success` y título en `--color-text`.
- `.progress`: cabecera `.progress__head` con etiqueta y `[data-progress-text]` en mono
  tabular; `<progress class="progress__bar" data-progress-bar max="16">` con pista
  `--color-surface-3` y relleno degradado acento.

### 3.3 Contenido y home (`.content`, `.hero`, `.curriculum`, `.lesson-card`)

- `.content`: columna principal, `max-width: --layout-content`, `min-width: 0` para evitar
  desbordes de código/tablas.
- `.hero`: tarjeta grande con borde, radio `--radius-xl`, gradiente de superficie + glow rojo
  y aro decorativo (`::after` con `--glow-size`). Contiene `p.hero__eyebrow` (mono acento),
  `h1.hero__title` (`--text-3xl`), `p.hero__lead` (muted, `--measure`) y `.hero__actions`
  con botones (primario a `/install` y secundario a `/playground`).
- `.curriculum`: separada del hero por `--space-16`; `.level-group` con título
  `.level-group__title`/`h3` mono con punto rojo; `ul.lesson-cards` en grid de 2 columnas
  (`1` en `<=768px`); cada `li > a.lesson-card` es tarjeta pulsable completa con
  `.lesson-card__meta` (mono), `.lesson-card__title` y `.lesson-card__summary` (muted). Hover
  eleva con `translateY(-0.25rem)`, borde acento y `--shadow-md`.

### 3.4 Lección y prose (`.lesson*`, `.prose`)

- `.lesson__header`: borde inferior y separación amplia; `p.lesson__eyebrow` mono acento,
  `h1.lesson__title` (`--text-2xl`), `p.lesson__summary` (muted, `--measure`) y
  `.lesson__actions` con `[data-complete-toggle]` (`.button`; estado `aria-pressed="true"`
  en éxito).
- `.prose`: tipografía editorial. `h1..h6` con `scroll-margin-top` para anclas; `h2` con
  borde inferior; párrafos/listas con `--leading-normal`; `li::marker` acento; enlaces
  `--color-accent-text` con subrayado; `blockquote` con barra acento y fondo superficie;
  `hr` con borde; `code` inline mono en `--color-code-bg` con borde y radio `--radius-sm`;
  `pre` en `--color-code-bg`, borde, radio `--radius-lg`, `overflow-x: auto` y
  `white-space: pre` (scroll horizontal sin romper el layout); tablas como bloque con scroll
  horizontal, cabecera mono en `--color-surface-2` y filas alternas.
- `.home-prose`: separación superior y borde para el cuerpo Markdown de overview.

### 3.5 Botones y controles (`.button`)

- Base tipo pill con borde, fondo `--color-surface-2`, texto `--color-text`, altura mínima
  `--space-10`, padding `--space-2`/`--space-5`, transición rápida.
- `.button--primary`: fondo/borde `--color-accent`, texto blanco; hover
  `--color-accent-hover`; activo `--color-accent-active`.
- `.button--small` / `.playground__button`: monoespaciado, mayúsculas, `--space-8` de alto.
- Estados: hover, focus-visible (outline global), `:disabled` y `[aria-disabled="true"]`
  con opacidad `0.55` y `cursor: not-allowed`; `[aria-pressed="true"]` en éxito.
- El botón copiar `.code-copy` es un control compacto (`--copy-button-size`) con estados
  normal, hover y `.is-copied` en éxito.

### 3.6 Bloques de código y copiar (`.codeblock`, `.code-copy`)

- `app.js` envuelve cada `pre > code` (excepto `language-bloodrun` y bloques dentro de
  playground) en `.codeblock` y añade un botón `.code-copy` con etiquetas
  `data-label-copy`/`data-label-copied`, `aria-live="polite"`.
- `.codeblock` es relativo; `pre` reserva espacio a la derecha para el botón; `.code-copy` se
  posiciona arriba a la derecha. Al copiar cambia a `.is-copied` y se restaura a los ~1.5 s.
- Si `navigator.clipboard` falla se selecciona el contenido del código como fallback.

### 3.7 Playground (`.playground`)

Estructura generada por `app.js` desde `pre > code.language-bloodrun`:

- `.playground` (raíz, atributo `data-playground`): tarjeta con borde, radio `--radius-lg`,
  overflow oculto.
- `.playground__bar`: barra superior con `.playground__title` ("Blood" + punto acento) y
  `.playground__controls` con botones `[data-run]` (`.button--primary`) y `[data-reset]`.
- `textarea.playground__editor`: editor monoespaciado sin `innerHTML`, altura mínima
  `--textarea-min-height`, fondo `--color-code-bg`, resize vertical; `Ctrl/Cmd+Enter`
  ejecuta.
- `pre.playground__output[data-output][aria-live="polite"]`: salida monoespaciada con
  placeholder localizado (`data-label-placeholder`) y altura mínima `--output-min-height`.

Estados (clases en `.playground`):

| Estado | Clase | Apariencia y comportamiento |
|--------|-------|-----------------------------|
| Inicial / vacío | — | Salida con placeholder; botón Ejecutar activo |
| Cargando / ejecutando | `.is-running` | Botón Ejecutar deshabilitado con texto `data-label-running`; salida con `data-label-loading`; color/aviso `--color-warn` y fondo `--color-warn-soft` |
| Éxito | `.is-ok` | Salida con borde `--color-success-border`, fondo `--color-success-soft` y texto `--color-text` |
| Error de código | `.is-error` | Salida con borde `--color-danger-border`, fondo `--color-danger-soft` y texto `--color-danger`; muestra la salida del motor |
| Error de carga/timeout | `.is-error` | Mensaje legible localizado (`data-label-error`, `data-label-timeout`) o detalle del worker (p. ej. wasm ausente); el worker se termina y se recrea en la siguiente ejecución |

El worker (`playground-worker.js`) carga `/assets/playground.wasm` con cero imports,
ejecuta con `blood_alloc`/`blood_free`/`blood_run` y responde por el protocolo de
`docs/CONTRACTS.md` §5. El timeout de 5 s se aplica en `app.js`.

### 3.8 TOC (`.toc`, `.toc__list`, `.toc__link`)

- `aside.toc`: tarjeta sticky con scroll propio, visible en escritorio (`>1024px`);
  oculta en `<=1024px`.
- `.toc__title`: etiqueta monoespaciada. `ol.toc__list[data-toc]` se rellena desde
  `h2[id]`/`h3[id]` dentro de `[data-prose]`; si no hay headings, el `aside.toc` se oculta
  con `hidden` sin errores.
- `.toc__link`: borde izquierdo `--border-width-strong`; nivel 3 se indenta y reduce a
  `--text-xs` (`[data-level="3"]`); enlace activo `[aria-current]` con borde acento y texto
  principal.

### 3.9 Pager, footer, 404 y utilidades

- `.lesson__pager` / `.pager`: enlaces anterior/siguiente como tarjetas con
  `.pager__dir` mono y `.pager__title`; `.pager--next` alineado a la derecha; en `<=768px`
  se apilan.
- `.site-footer`: borde superior, fondo `--color-bg-elevated`; `.site-footer__inner` con
  `.site-footer__links` a los 4 enlaces externos permitidos (con
  `rel="noopener noreferrer"` y `target="_blank"` desde el backend).
- 404 (`.notfound` / `html[data-page="notfound"] .content`): columna con
  `.notfound__code` mono acento, `h1` y mensaje; conserva header/sidebar/footer.
- `.skip-link`: enlace "Saltar al contenido" oculto hasta recibir foco, con
  `--z-skip`.
- `.is-hidden` y `[hidden]`: ocultación forzada (`display: none !important`).
- `.sr-only`: texto solo para lectores de pantalla.
- `.nav-backdrop`: capa fija con overlay y blur; inerte hasta `body.nav-open`.
- `overflow-wrap: break-word` en prosa y `overflow-wrap: anywhere` en código inline/salida
  para evitar desbordes a 360px.

## 4. Estados vacío, carga, error y éxito

| Contexto | Vacío | Carga | Error | Éxito |
|----------|-------|-------|-------|-------|
| TOC | Sin `h2/h3` con id → `aside` `hidden`, lista vacía | — | — | Enlaces con activo `aria-current` |
| Progreso | Sin lecciones completadas → `0 / 16` | — | Storage no disponible/JSON roto se ignora | Lecciones `.is-done` y botón `aria-pressed="true"` |
| Copiar | — | — | Clipboard falla → selección para copia manual | Botón `.is-copied` + texto `data-label-copied` ~1.5 s |
| Playground | Placeholder mono | `.is-running` + botón deshabilitado | `.is-error` + mensaje localizado/worker | `.is-ok` + salida del motor |
| Navegación | — | — | Ruta desconocida → página 404 localizada con enlace a inicio | Lección activa `aria-current="page"` |

## 5. Accesibilidad

- **Contraste AA**: texto principal y muted sobre fondos/superficies >= 4.5:1; textos de
  acento usan `--color-accent-text` (más claro que `--color-accent`) sobre fondo oscuro;
  botones primarios usan blanco sobre `--color-accent` / hover más oscuro. `--color-text-faint`
  se limita a metadatos y etiquetas sobre superficies oscuras con contraste suficiente.
- **Foco visible**: `:focus-visible` global con outline `--outline-width` (`2px`) sólido
  `--color-focus` y `--outline-offset` (`2px`); además del outline no se eliminan estilos de
  foco en controles.
- **Teclado**: skip-link al contenido principal; menú móvil operable con botón
  (`aria-expanded`, `aria-controls`), cierre con `Escape`, click en backdrop o enlace,
  foco al primer enlace y retorno al botón; TOC con enlaces ancla; playground con botones y
  atajo `Ctrl/Cmd+Enter`; copiar con botón `type="button"`.
- **Semántica y ARIA**: `aria-current="page"` en nav activa, `aria-current="location"` en
  TOC activo, `aria-live="polite"` en botón copiar y salida del playground,
  `aria-pressed` en botón completar, `role`/`aria-label` en SVG.
- **Movimiento reducido**: `prefers-reduced-motion: reduce` desactiva scroll suave,
  transiciones y animaciones; los estados nunca dependen solo de animación.
- **Responsive sin desbordes**: probado para 360px, 768px, 1280px y 1440px; sidebar
  off-canvas en `<=1024px`; código y tablas con scroll horizontal contenido.
- **Sin recursos externos**: sin fuentes remotas, sin iconos externos, sin `@import`, sin
  estilos/scripts inline; SVG locales.

## 6. Referencias y capturas

- Enlaces externos permitidos (solo en footer/backend):
  - `https://blood-lang.org/`
  - `https://github.com/anomalyco/blood`
  - `https://keiberup.dev/`
  - `https://github.com/metalpoch/bloody-manual`
- Referencia visual de diseño (no enlazada desde el sitio): `https://blood-rite.org/` y
  `https://blood-lang.org/`.
- Capturas reales de QA en `docs/screenshots/` (ver `docs/QA.md`). Nombres descriptivos;
  nunca rutas temporales en documentación.

## 7. Checklist de diseño para PRs

- [ ] Usa tokens de este documento (sin colores/tamaños hardcodeados fuera de `:root`).
- [ ] Regiones delimitadas y con jerarquía clara (header, sidebar, contenido, TOC, footer).
- [ ] Estados vacío, carga, error y éxito definidos y verificados.
- [ ] Foco visible, teclado y contraste AA comprobados.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Sin `style=""`, scripts inline, `@import`, fuentes remotas, `eval` ni recursos
  externos no permitidos.
- [ ] Probado en 360px, 768px, 1280px y 1440px (Chromium y Firefox).
- [ ] Captura actualizada en `docs/screenshots/` si afecta a README/QA.
