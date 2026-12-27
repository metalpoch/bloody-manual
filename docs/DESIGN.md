# Sistema visual y UX v2 — bloody-manual

> Fuente de verdad de tokens y principios visuales del proyecto.
> Implementación: `web/assets/styles.css` (`:root`, `@font-face` y componentes),
> `web/assets/app.js` (estados dinámicos) y `web/assets/lab-presets.json` (retos del lab).
> Contrato de páginas y markup: `docs/REDESIGN.md`.
> Referencias visuales: `odd.config.json` → `design.references`.
> Todos los assets son locales: sin CDNs, sin fuentes remotas, sin `@import` y sin `style=""`
> inline. Los únicos enlaces externos visibles del sitio son los 4 permitidos en
> `odd.config.json`.

## 1. Identidad y principios

- **Blood cinematográfico**: negro casi puro (`--color-ink` / `--color-ink-2`), rojo sangre
  `#dc1f3a` (`--color-blood`), blanco hueso `#e3e1dd` (`--color-bone`), bordes de 1px y
  mucho espacio negativo. Sin tarjetas genéricas tipo dashboard ni radios blandos.
- **Tipografía editorial**: display condensada **Anton** gigante (hasta
  `--text-display-xl`, 150px en pantallas anchas) con tracking apretado y mayúsculas;
  cuerpo, etiquetas, navegación, código y consola en **IBM Plex Mono**.
- **Acentos Blood**: marcadores rojos tipo rotulador (`.marker`), líneas de 1px, halftone,
  dot-grid y grano sutiles hechos solo con CSS; planos duros (`--radius-none`, `--radius-xs`).
- **Una sola idea visible**: en la lección solo se muestra el paso activo; sin sidebar global
  ni TOC. La ruta vive en `/{lang}/ruta` y el código ejecutable en `/{lang}/lab`.
- **Laboratorio dedicado**: las lecciones muestran código estático con Copiar y Abrir en
  laboratorio; el editor ejecutable con worker aislado existe solo en `/{lang}/lab`.
- **Tokens como contrato**: todo color, tamaño, radio, sombra, duración, breakpoint y capa de
  `styles.css` está definido aquí y expuesto como custom property en `:root`. Los componentes
  no hardcodean colores ni medidas mágicas; se permiten primitivas geométricas (`0`, `100%`,
  `auto`, porcentajes de posición de gradientes/medias y `calc()` sobre tokens). Los SVG de
  marca pueden usar los valores de paleta aquí indicados.
- **Mejora progresiva y seguridad**: el HTML SSR es navegable sin JS; `app.js` añade reveal,
  video ambiente, teclado, pasos, copiar/abrir en lab, progreso local, laboratorio y worker.
  Sin `eval`, sin `new Function`, sin `innerHTML` con código, sin scripts inline; el código
  Blood solo se ejecuta en un Web Worker que carga `playground.wasm` con cero imports.
- **Accesibilidad AA y movimiento reducido**: contraste suficiente, foco visible 2px,
  navegación completa por teclado, `aria-current`/`aria-live` y respeto a
  `prefers-reduced-motion`.

## 2. Fuentes locales y licencias

Servidas desde `/assets/fonts/` con `@font-face` local (`font-display: swap`), sin peticiones
externas:

| Archivo | Familia | Peso | Uso |
|---------|---------|------|-----|
| `Anton-400.woff2` | Anton | 400 | Títulos display `.display`, hero, cabeceras de página y pasos |
| `IBMPlexMono-400.woff2` | IBM Plex Mono | 400 | Cuerpo, prose y consola |
| `IBMPlexMono-500.woff2` | IBM Plex Mono | 500 | Enlaces/énfasis y etiquetas |
| `IBMPlexMono-600.woff2` | IBM Plex Mono | 600 | Kickers, botones, navegación y títulos de paso |
| `IBMPlexMono-700.woff2` | IBM Plex Mono | 700 | Énfasis fuerte y estados |

Licencia OFL 1.1 en `web/assets/fonts/OFL.txt` (Anton Project Authors e IBM Corp.).

## 3. Tokens

Declarados en `web/assets/styles.css` `:root`. El color scheme es oscuro por defecto
(`color-scheme: dark`).

### 3.1 Color

| Token | Valor | Uso |
|-------|-------|-----|
| `--color-ink` | `#050505` | Fondo principal casi negro |
| `--color-ink-2` | `#0a0a0a` | Bandas, paneles de código, footer y cabeceras de tarjeta |
| `--color-panel` | `#0e0e0e` | Rail de pasos, rail del lab, cabeceras de código y paneles |
| `--color-panel-2` | `#141414` | Hover de superficies, barra de editor/consola |
| `--color-panel-3` | `#1b1b1b` | Superficie de apoyo para controles y estados |
| `--color-line` | `#262626` | Borde de 1px por defecto y líneas editoriales |
| `--color-line-strong` | `#3b3b3b` | Borde de controles y separadores fuertes |
| `--color-bone` | `#e3e1dd` | Texto principal blanco hueso |
| `--color-white` | `#ffffff` | Máximo contraste en énfasis, hover y texto sobre rojo |
| `--color-muted` | `#a9a59f` | Texto secundario y prosa atenuada |
| `--color-faint` | `#8b8781` | Metadatos, kickers y texto de apoyo (>= AA sobre fondos oscuros) |
| `--color-blood` | `#dc1f3a` | Acento rojo sangre Blood: botones primarios, marcadores y foco de marca |
| `--color-blood-bright` | `#ff4d66` | Texto/acento rojo legible sobre fondo oscuro (enlaces, kickers activos) |
| `--color-blood-hover` | `#c41831` | Hover del botón primario (mantiene contraste con blanco) |
| `--color-blood-active` | `#a31228` | Estado activo del botón primario |
| `--color-blood-deep` | `#7d1020` | Reserva de profundidad para degradados/estados de marca |
| `--color-blood-soft` | `rgba(220, 31, 58, 0.14)` | Fondo de enlace/preset activo y selección suave |
| `--color-blood-line` | `rgba(220, 31, 58, 0.52)` | Bordes/hover de acento y marcos decorativos |
| `--color-blood-glow` | `rgba(220, 31, 58, 0.2)` | Halos de hero, logo y ambiente |
| `--color-focus` | `#ff7085` | Outline de `:focus-visible` |
| `--color-success` | `#62d69e` | Éxito: salida correcta, check `.is-done`, copiar confirmado |
| `--color-success-soft` | `rgba(98, 214, 158, 0.1)` | Fondo de éxito |
| `--color-success-line` | `rgba(98, 214, 158, 0.42)` | Borde de éxito |
| `--color-warn` | `#e5b04d` | Advertencia/estado ejecutando |
| `--color-warn-soft` | `rgba(229, 176, 77, 0.1)` | Fondo de estado ejecutando |
| `--color-warn-line` | `rgba(229, 176, 77, 0.42)` | Borde de advertencia |
| `--color-danger` | `#ff6677` | Error de código/carga/timeout |
| `--color-danger-soft` | `rgba(255, 102, 119, 0.1)` | Fondo de error |
| `--color-danger-line` | `rgba(255, 102, 119, 0.42)` | Borde de error |
| `--color-overlay` | `rgba(5, 5, 5, 0.78)` | Backdrop del menú móvil |
| `--color-header-bg` | `rgba(5, 5, 5, 0.86)` | Fondo de topbar sticky con blur |
| `--color-panel-translucent` | `rgba(14, 14, 14, 0.72)` | Rail de pasos sticky translúcido |
| `--color-selection` | `rgba(220, 31, 58, 0.38)` | Selección de texto y editor |
| `--color-grid` | `rgba(227, 225, 221, 0.035)` | Rejilla de fondo |
| `--color-halftone` | `rgba(227, 225, 221, 0.08)` | Trama halftone/dot-grid |
| `--color-grain` | `rgba(255, 255, 255, 0.035)` | Grano CSS sutil |
| `--color-shadow` | `rgba(0, 0, 0, 0.55)` | Sombras de paneles/medios |
| `--color-print-bg` | `#ffffff` | Fondo de impresión |
| `--color-print-ink` | `#111111` | Tinta de impresión |

### 3.2 Sintaxis de código (lab, lecciones y comparador)

Los mismos tokens `--syntax-*` y clases `.tok--*` se reutilizan en el overlay del editor del
lab y en todos los codeblocks estáticos de lecciones y comparador Go ↔ Blood (Blood/Bloodrun,
Go, shell, C, JavaScript, ASM, JSON); `text`/`plain` no se resalta.

| Token | Valor | Uso |
|-------|-------|-----|
| `--syntax-keyword` | `#ff4d66` | Palabras clave (`fn`, `let`, `test`, `assert`, `for`…) |
| `--syntax-type` | `#e3e1dd` | Tipos (`u64`, `i64`, `f64`, `bool`, `str`…) y nombres de tipo |
| `--syntax-string` | `#cdb886` | Cadenas e interpolaciones |
| `--syntax-number` | `#ff8fa0` | Literales numéricos |
| `--syntax-comment` | `var(--color-muted)` (`#a9a59f`) | Comentarios `//`, `/* */`, `#`, `;` (itálica) |
| `--syntax-function` | `#f4f2ee` | Nombres de función declarados o invocados |
| `--syntax-operator` | `#a9a59f` | Operadores |

Contraste AA de `--syntax-comment` (`#a9a59f`): **7.88:1** sobre `--color-panel`
(`#0e0e0e`), **8.08:1** sobre `--color-ink-2` (`#0a0a0a`) y **8.32:1** sobre `--color-ink`
(`#050505`).

### 3.3 Tipografía

| Token | Valor | Uso |
|-------|-------|-----|
| `--font-display` | `"Anton", Impact, "Arial Narrow", sans-serif` | Display gigante |
| `--font-mono` | `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace` | Cuerpo, labels, código y consola |
| `--text-2xs` | `0.6875rem` | Kickers, etiquetas y metadatos pequeños |
| `--text-xs` | `0.75rem` | Navegación, botones, captions y metadatos |
| `--text-sm` | `0.8125rem` | Código, listas del mapa y editor |
| `--text-base` | `0.9375rem` | Cuerpo base |
| `--text-md` | `1.0625rem` | Lead y marca |
| `--text-lg` | `1.25rem` | Subtítulos de prose |
| `--text-xl` | `1.5rem` | Títulos de tarjeta de nivel |
| `--hero-marker-size` | `0.28em` | Tamaño relativo del marcador dentro del título hero |
| `--inline-code-size` | `0.9em` | Tamaño relativo del código inline en prose |
| `--text-display-sm` | `clamp(2rem, 4vw, 3.25rem)` | Cabeceras de nivel/paso y prose `h2` |
| `--text-display-md` | `clamp(2.75rem, 5.4vw, 4.75rem)` | Bandas, título de lección y lab |
| `--text-display-lg` | `clamp(3.5rem, 8vw, 7rem)` | Manifiesto/cierre y cabecera de página |
| `--text-display-xl` | `clamp(4rem, 10.5vw, 9.375rem)` | Hero y 404 (64–150px) |
| `--leading-display` | `0.9` | Interlineado display apretado |
| `--leading-tight` | `1.15` | Títulos y controles |
| `--leading-snug` | `1.38` | Etiquetas y textos cortos |
| `--leading-normal` | `1.65` | Cuerpo y prosa |
| `--leading-code` | `1.6` | Código, editor y consola |
| `--weight-regular` | `400` | Texto y display Anton |
| `--weight-medium` | `500` | Énfasis medio y marcadores |
| `--weight-semibold` | `600` | Labels, botones, títulos de paso |
| `--weight-bold` | `700` | Énfasis fuerte |
| `--tracking-display` | `-0.015em` | Tracking apretado de Anton |
| `--tracking-tight` | `-0.01em` | Títulos mono |
| `--tracking-wide` | `0.12em` | Kickers, labels y botones en mayúsculas |
| `--tracking-wider` | `0.18em` | Etiquetas de sección/eyebrow |
| `--measure` | `68ch` | Ancho de lectura de párrafos |
| `--measure-wide` | `82ch` | Ancho de lectura amplio de prose |

Reglas: display siempre en mayúsculas con `text-wrap: balance`; cuerpo y etiquetas en IBM Plex
Mono; números y contadores con `font-variant-numeric: tabular-nums`; sin fuentes remotas.

### 3.4 Espaciado

| Token | Valor | | Token | Valor |
|-------|-------|-|-------|-------|
| `--space-0` | `0` | | `--space-10` | `2.5rem` |
| `--space-1` | `0.25rem` | | `--space-12` | `3rem` |
| `--space-2` | `0.5rem` | | `--space-16` | `4rem` |
| `--space-3` | `0.75rem` | | `--space-20` | `5rem` |
| `--space-4` | `1rem` | | `--space-24` | `6rem` |
| `--space-5` | `1.25rem` | | `--space-32` | `8rem` |
| `--space-6` | `1.5rem` | | `--section-pad` | `clamp(3.5rem, 8vw, 7.5rem)` |
| `--space-8` | `2rem` | | | |

### 3.5 Radios, bordes y sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-none` | `0` | Plano duro por defecto: botones, paneles, tarjetas, editor |
| `--radius-xs` | `2px` | Código inline, `.kbd` y microdetalles |
| `--radius-sm` | `4px` | Reserva para controles compactos |
| `--radius-pill` | `999px` | Puntos de estado y aros decorativos |
| `--border-width` | `1px` | Borde editorial por defecto |
| `--border-width-strong` | `2px` | Énfasis de borde |
| `--border-width-marker` | `3px` | Marcador izquierdo activo de pasos/presets y citas |
| `--outline-width` | `2px` | Outline de foco visible |
| `--outline-offset` | `2px` | Separación del outline |
| `--hairline` | `1px` | Línea fina de detalle |
| `--shadow-panel` | `0 24px 60px var(--color-shadow)` | Elevación de tarjetas/medios en hover |
| `--shadow-glow` | `0 0 80px var(--color-blood-glow)` | Halo rojo del hero |

### 3.6 Layout y dimensiones

| Token | Valor | Uso |
|-------|-------|-----|
| `--page-max` | `1200px` | Ancho máximo editorial de landing/map/stage |
| `--page-wide` | `1320px` | Ancho máximo del laboratorio |
| `--compare-max` | `1240px` | Ancho máximo del comparador Go ↔ Blood |
| `--page-pad` | `clamp(1rem, 4vw, 2.5rem)` | Padding horizontal fluido |
| `--hero-min-height` | `46rem` | Altura mínima del hero en escritorio (78vh como límite fluido) |
| `--topbar-height` | `4.25rem` | Altura de topbar sticky |
| `--topbar-height-sm` | `3.5rem` | Altura compacta `<=768px` |
| `--brand-mark-size` | `28px` | Logo de marca en topbar |
| `--hero-copy-max` | `780px` | Ancho de reserva para copy hero |
| `--hero-art-min` | `360px` | Ancho mínimo del arte hero |
| `--hero-art-ratio` | `16 / 9` | Proporción del arte hero (película Bloodshot 16:9 sin recorte) |
| `--stage-rail` | `260px` | Columna rail de pasos |
| `--stage-body-max` | `820px` | Ancho máximo del cuerpo de lección |
| `--stage-gap` | `clamp(1.5rem, 4vw, 4rem)` | Separación rail/contenido |
| `--lab-rail` | `240px` | Columna de retos del lab |
| `--lab-console-col-min` | `17rem` | Ancho mínimo de la columna de consola del lab en escritorio |
| `--lab-gutter` | `3rem` | Ancho de gutter de números de línea (`--lab-gutter-sm` en `<=520px`) |
| `--lab-editor-height` | `31rem` | Altura mínima del editor (`--lab-editor-height-sm` en `<=520px`) |
| `--lab-console-min` | `12rem` | Altura mínima de consola |
| `--band-media-ratio` | `16 / 10` | Proporción de medios en bandas |
| `--card-media-ratio` | `16 / 10` | Proporción de medios en tarjetas de nivel |
| `--level-card-min` | `13rem` | Reserva de ancho mínimo de level-card |
| `--progress-height` | `0.375rem` | Grosor de la barra de progreso de pasos |
| `--step-nav-width` | `10rem` | Ancho mínimo de botón previo |
| `--lab-gutter-sm` | `2.5rem` | Gutter compacto de números de línea en `<=520px` |
| `--lab-editor-height-sm` | `22rem` | Altura compacta del editor en `<=520px` |
| `--lesson-row-num-width` | `3rem` | Columna de número en `.lesson-row` de escritorio |
| `--lesson-row-num-width-sm` | `2.5rem` | Columna de número en `.lesson-row` móvil (`<=768px`) |
| `--step-link-min-width` | `11rem` | Ancho mínimo de `.step-link` en rail horizontal (`<=1024px`) |
| `--media-max-height` | `32rem` | Altura máxima de medios de lección en escritorio |
| `--media-max-height-sm` | `22rem` | Altura máxima de medios de lección en móvil (`<=768px`) |

### 3.7 Efectos de fondo

| Token | Valor | Uso |
|-------|-------|-----|
| `--grid-size` | `64px` | Paso de la rejilla editorial de fondo |
| `--halftone-size` | `6px` | Paso de la trama halftone/dot-grid |
| `--grain-step` | `3px` | Paso del grano CSS |
| `--grain-opacity` | `0.28` | Opacidad de la capa de grano |
| `--hero-glow-size` | `620px` | Diámetro del aro decorativo del hero |
| `--hero-overlap` | `0.34` | Factor de solapamiento del aro sobre hero |
| `--marker-pad-y` | `0.06em` | Padding vertical del marcador rojo |
| `--marker-pad-x` | `0.24em` | Padding horizontal del marcador rojo |

### 3.8 Movimiento y capas

| Token | Valor | Uso |
|-------|-------|-----|
| `--dur-fast` | `120ms` | Hover/focus de enlaces y botones |
| `--dur-base` | `220ms` | Transiciones de tarjetas, backdrop y botones |
| `--dur-slow` | `520ms` | Entrada de paso y transiciones amplias |
| `--dur-reveal` | `620ms` | Reveal on scroll `[data-reveal]` |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Salida suave de reveal/entrada de paso |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Transiciones estándar |
| `--ease-linear` | `linear` | Reserva lineal |
| `--reveal-shift` | `18px` | Desplazamiento inicial de `[data-reveal]` |
| `--reduced-motion-duration` | `0.01ms` | Duración efectiva con movimiento reducido |
| `--z-behind` | `-1` | Capa de grano/halftone bajo el contenido |
| `--z-content` | `1` | Contenido sobre fondos decorativos |
| `--z-backdrop` | `30` | Backdrop del menú móvil |
| `--z-nav` | `35` | Panel de navegación móvil |
| `--z-topbar` | `40` | Topbar sticky |
| `--z-skip` | `50` | Skip-link |
| `--blur-topbar` | `12px` | `backdrop-filter` de topbar y rail |
| `--blur-overlay` | `2px` | `backdrop-filter` del backdrop |
| `--opacity-disabled` | `0.5` | Botones deshabilitados |

## 4. Breakpoints

Los media queries no admiten custom properties; se documentan aquí y se usan literalmente en
`styles.css`:

| Breakpoint lógico | Valor | Comportamiento |
|-------------------|-------|----------------|
| `bp-lg` | `max-width: 1024px` | Hero 1 columna y arte 16/9; manifiesto 1 columna; level-strip 2 columnas; stage 1 columna con rail horizontal scroll; lab 1 columna (rail → editor → consola); se oculta arte de cabecera de nivel |
| `bp-compare` | `max-width: 960px` | Comparador Go ↔ Blood: `.compare__grid` pasa de 2 columnas a 1; `.compare-index` es estático por defecto (no sticky) y se compacta; cabecera y banner se compactan |
| `bp-md` | `max-width: 768px` | Topbar compacta (`--topbar-height-sm`); nav móvil con toggle opcional y backdrop; bandas y level-strip 1 columna; filas de lección en 3 áreas; acciones de lab apiladas; footer en columna |
| `bp-sm` | `max-width: 520px` | Displays escalan (`--text-display-*`); padding táctil compacto; gutter y editor/consola compactos (`--lab-gutter-sm: 2.5rem`, `--lab-editor-height-sm: 22rem`, `--lab-console-min: 9rem`); acciones hero a ancho completo; editor/consola/código a `--text-xs` |
| `max-width` | `1280px` / `1440px` | Sin media propia: layout fluido con `--page-max`/`--page-wide` y `clamp()` |
| `prefers-reduced-motion` | `reduce` | Duraciones pasan a `--reduced-motion-duration`; reveal visible sin transformación; scroll automático; video sin autoplay |
| `print` | `@media print` | Oculta topbar, footer, rails, navegación y acciones; fondo/tinta de impresión; bloques sin cortes |

## 5. Componentes y regiones

### 5.1 Topbar, navegación y footer

- `.topbar`: sticky, 1px `--color-line`, fondo `--color-header-bg` con blur, padding lateral
  alineado a `--page-max`. `.brand` con logo `--brand-mark-size` y nombre display; el acento
  en `--color-blood`. `.topbar__nav` a la derecha con `.topbar__link` mono mayúsculas;
  estado activo con línea inferior roja. `.lang-switch` con separador `/` y activo
  `--color-blood-bright`.
- `.nav-toggle` y `.nav-backdrop`: solo si el backend/JS añade toggle; en `<=768px` el body
  recibe `.has-nav-toggle` y `.nav-open` para panel desplegable, `Escape`/backdrop cierran.
- `.skip-link` fijo oculto hasta foco; `.site-footer` con fondo `--color-ink-2`, borde
  superior, `.site-footer__inner` en fila (marca `.site-footer__brand`/`.site-footer__accent`,
  `.site-footer__links` y `.site-footer__version`); en móvil se apila y alinea a la izquierda.

### 5.2 Landing (`.landing`)

- `.hero`: grid 2 columnas con `.hero__copy` y `.hero__art` (video `hero-loop.mp4` con
  `poster` real Bloodshot 16:9, `object-fit: cover` en una proporción `--hero-art-ratio`
  idéntica a la película para no recortar su composición, marco rojo y aro decorativo CSS).
  `.hero__eyebrow` monopspaciado
  con `.marker` rojo; `.hero__title.display` con `--text-display-xl` y `.hero__blood` en rojo;
  `.hero__lead` muted con `--measure`; `.hero__actions` con `.btn--blood` y `.btn--ghost`;
  `.hero__note` disclaimer pre-alpha en `--color-faint`.
- `.manifesto`: bloque `[data-reveal]` con `.kicker`, `.display` y `.manifesto__list` en grid
  de 3 columnas separadas por líneas; cada ítem con `.manifesto__num` rojo, título mono en
  mayúsculas y descripción muted.
- `.bands` / `.band`: bandas alternas (la par invierte copy/medios), `.band__copy` con kicker,
  display, párrafo y botón fantasma; `.band__media` con `level-N.jpg`, marco y halftone.
- `.path-preview` + `.level-strip` + `.level-card`: preview de los 4 niveles con figura,
  número rojo, nombre display y meta; hover eleva con borde rojo y `--shadow-panel`.
- `.closing-band`: cierre con display grande y CTA final al laboratorio. Acepta dos acciones
  (`.closing-band__actions` en flex wrap o `.btn` hermanos directos con separación) para el
  CTA secundario a `/{lang}/go`; en `<=520px` los botones pasan a ancho completo.

### 5.3 Mapa del curso (`.map-page`)

- `.page-head`: kicker, `.display` y `.page-head__lead`; borde inferior de sección.
- `.level-block`: cabecera `.level-block__head` con número display gigante rojo, título +
  descripción y `.level-block__art`; `ol.lesson-list` con filas `.lesson-row` en grid
  (número, título, resumen, minutos, estado). Hover resalta fondo y desplaza padding; las
  lecciones completadas (`.is-done`) muestran check `✓` verde en `.lesson-row__state`.

### 5.4 Lección por pasos (`.stage-page`)

- `.stage`: grid `--stage-rail` + contenido; `.stage__rail` sticky con kicker
  `Paso N / M`, lista `.step-list` de botones `.step-link` (índice + título), barra
  `progress.stage__progress` roja y enlace `.stage__exit`.
- `.step-link.is-active` / `[aria-current="step"]`: borde izquierdo rojo, fondo
  `--color-blood-soft` y texto principal. En `<=1024px` la lista se vuelve horizontal con
  scroll interno.
- `.stage__head`: eyebrow rojo (`.stage__eyebrow`) y `.stage__lesson-title` mono muted.
- `.steps` / `.step`: solo el paso activo es visible (los demás con `hidden`); entrada suave
  `step-in` con `--dur-slow`/`--ease-out`. `.step__count` rojo, `.step__title.display` con
  `--text-display-md`, `.prose` para el Markdown.
- `.stage__nav`: botones Anterior/Siguiente (`btn--ghost`/`btn--blood`) y enlace Completar
  (`btn--blood`, visible en el último paso).
- `.prose`: tipografía mono con `h2` display, listas con marcador rojo, citas con barra roja,
  tablas con scroll horizontal, código inline con borde de 1px y `pre`/`code` con fondo
  `--color-ink-2`, scroll horizontal y `tab-size: 2`.
- `.codeblock` (mejorado por JS en lecciones y comparador): cabecera `.codeblock__head` con
  `.codeblock__lang` rojo y `.codeblock__actions` con `.codeblock__copy` (feedback
  `is-copied`) y `.codeblock__btn--lab` (para `blood`/`bloodrun`, guarda borrador y enlaza a
  `/{lang}/lab`). No hay textarea ni ejecución inline; `language-video/still` se dejan como
  texto si aparecieran. El contenido se resalta en tokens `.tok tok--*` reutilizando los
  tokens `--syntax-*` (Blood/Bloodrun, Go, shell, C, JS, ASM, JSON); `text`/`plain` quedan
  planos. El resaltado es lossless (mismos saltos/espacios) y Copiar/Abrir en laboratorio
  conservan el `source` original exacto.
- `.media`: `figure.media--video` / `media--still` con marco 1px, `object-fit: cover`,
  `max-height` y `.media__caption` mono mayúsculas en `--color-faint`.

### 5.5 Laboratorio (`.lab`)

- `.lab__head`: kicker, `.lab__title.display` y `.lab__actions` con botones Copiar
  (`[data-lab-copy]`), Reiniciar (`[data-lab-reset]`) y Ejecutar (`[data-lab-run]` con
  `.kbd`). En móvil las acciones se reparten a ancho completo.
- `.lab__grid`: escritorio en 3 columnas (`--lab-rail`, editor flexible, consola ~1/3); en
  `<=1024px` se apila rail → editor → consola.
- `.lab__rail`: título, `ul.lab__presets` con `button.lab-preset[data-preset-id]` (activo
  `.is-active`/`aria-pressed="true"` con borde rojo), `.lab__status` con `.lab__dot` de estado,
  `.lab__note` y enlace de vuelta.
- `.editor`: panel con cabecera `.editor__head` (`.editor__file` y contador de líneas),
  `.editor__body` con gutter `.editor__gutter` (`--lab-gutter`), `.editor__wrap` y overlay
  `.editor__highlight` + `textarea.editor__input`. Cuando JS añade `.is-enhanced`, el
  textarea es transparente con caret rojo y el overlay coloreado por tokens (`tok--keyword`,
  `tok--type`, `tok--string`, `tok--number`, `tok--comment`, `tok--function`,
  `tok--operator`). Sin JS el textarea sigue siendo editable y visible.
- `.console`: panel con cabecera `.console__head` (título y `[data-lab-result-state]`) y
  `pre.console__out[data-lab-output]` con `aria-live="polite"`; placeholder
  `.console__hint` con `data-label-placeholder`.

Estados del lab (clases en `.lab` + textos en `[data-lab-status]`/`[data-lab-result-state]`):

| Estado | Clase | Apariencia y comportamiento |
|--------|-------|-----------------------------|
| Listo / vacío | — | Placeholder en consola; punto neutro; botón Ejecutar activo |
| Ejecutando | `.is-running` | Punto y estado ámbar (`--color-warn`), consola `--color-warn-soft`, botón deshabilitado con `aria-busy`; salida muestra `data-label-loading` |
| Éxito | `.is-ok` | Punto/estado verde (`--color-success`), consola `--color-success-soft` con salida del motor |
| Error de código/carga/timeout | `.is-error` | Punto/estado rojo (`--color-danger`), consola `--color-danger-soft`; mensaje localizado (`timeout`/`error`) o detalle del worker (wasm ausente, imports…) |

El timeout de 5 s (`RUN_TIMEOUT_MS`) y la terminación/recreación del worker viven en `app.js`;
el worker (`playground-worker.js`) carga `/assets/playground.wasm` con cero imports y usa el
ABI `blood_run(src_ptr, src_len, out_ptr, out_cap)`.

### 5.6 Comparador Go ↔ Blood (`.compare-page`)

- `.compare-page`: `main` centrado con `--compare-max`, padding `--page-pad`, sin sidebar ni
  contador de lecciones; se apoya en el fondo negro/grid y tipografía Blood.
- `.compare-hero`: cabecera editorial con kicker rojo, `.compare-hero__title.display`
  (`--text-display-lg`), lead mono `--color-muted` y `.compare-hero__note` con borde izquierdo
  de acento rojo (honestidad Go vs Blood pre-alpha).
- `.compare-index`: índice de chips mono en flex wrap; **base no es sticky** (el contrato lo
  deja opcional; se mantiene estático en todos los tamaños). `.compare-index__item` con borde
  1px, número rojo `.compare-index__num`, hover y estado activo `[aria-current="true"]` con
  borde y fondo `--color-blood-soft`; `app.js` mantiene el activo con `IntersectionObserver`
  y cálculo geométrico: umbral combinado de `scroll-padding-top` (global en `html`) +
  `scroll-margin-top` de la sección + margen de seguridad, última sección con
  `top <= umbral`, override de la última sección al final del scroll, fallback de mayor
  intersección normalizada y click directo con target fijado hasta que el layout lo alcanza
  (al expirar, sección con `top` más cercano al umbral).
- `.compare-list`: lista de 14 `.compare` (uno por caso, ancla `#go-<slug>`). Cada `.compare`
  tiene borde inferior 1px, `.compare__head` con número
  display rojo `.compare__num`, tag de categoría `.compare__tag`, título display
  `.compare__title` y resumen `.compare__summary`. Las anclas usan únicamente el
  `scroll-padding-top` global de `html` (sin `scroll-margin-top` duplicado en `.compare`).
- `.compare__grid`: grid de 2 columnas iguales (`repeat(2, minmax(0, 1fr))`) con gap de tokens.
  `.compare__side` es panel con borde 1px, `min-width: 0` y overflow contenido; cabecera
  `.compare__side-head` con badge `.compare__lang` (Go: neutro hueso sobre `--color-panel-2`;
  Blood: blanco sobre `--color-blood`). El lado Blood marca su borde con `--color-blood-line`.
  Los `pre > code` reutilizan el `codeblock` enhancer (Copiar en Go y Blood; Abrir en
  laboratorio solo Blood/Bloodrun), adaptado a ancho completo con scroll horizontal interno y
  sin editores/ejecución en la página. `.compare__note` mono pequeña al pie de cada lado.
- `.compare__verdict`: línea inferior con borde izquierdo rojo `--border-width-marker`, kicker
  rojo y `.compare__verdict-text` mono en `--text-md`.
- `.go-banner`: banda 1px en `/{lang}/ruta` con borde izquierdo rojo, texto muted/strong y CTA
  flexible (`.btn`), se apila y ocupa ancho completo en móvil.
- Breakpoint `bp-compare` (`max-width: 960px`): `.compare__grid` pasa a 1 columna,
  `.compare-index` (ya estático por defecto) se compacta, `.compare__head` reduce gap y el
  banner se alinea al inicio; en `<=520px` la cabecera del caso se apila y los botones del
  cierre de landing (`.closing-band__actions .btn` y hermanos directos `.closing-band > .btn`)
  pasan a ancho completo con `display: flex; width: 100%; margin-left: 0`.

### 5.7 404 y utilidades

- `.notfound` (también `.notfound-page` como alias): `main` centrado en `--page-max`;
  `.notfound__inner` en columna con kicker, `.notfound__title.display`
  (`--text-display-md`), `.notfound__text` muted y botón de vuelta a inicio; conserva
  topbar/footer. `.notfound__code` display rojo gigante disponible si se muestra el código
  404.
- `.sr-only`, `[hidden]`, `.is-hidden`: utilidades de accesibilidad/ocultación.
- `.marker`: resaltado rojo inline con `box-decoration-break: clone`.
- `.display`, `.kicker`, `.btn` (`--blood`, `--ghost`), `.kbd`: primitivas tipográficas y de
  acción reutilizadas en todas las páginas.

## 6. Estados vacío, carga, error y éxito

| Contexto | Vacío | Carga | Error | Éxito |
|----------|-------|-------|-------|-------|
| Landing/mapa | Sin progreso → sin `.is-done` | — | 404 localizada | Filas completadas `.is-done` |
| Stage | Un solo paso → Anterior deshabilitado, Completar visible | Entrada de paso suave | Ruta inválida → 404 | Al completar se guarda `sections[slug]` y `steps[slug]` |
| Copiar código/lab | — | — | Clipboard falla → selección/fallback | Botón `.is-copied` + `data-label-copied` ~1.5 s |
| Lab | Placeholder mono | `.is-running` + estado ejecutando + botón deshabilitado | `.is-error` + mensaje de motor/worker/timeout | `.is-ok` + salida del motor y estado OK |
| Reveal | Sin JS/`reduce` → visible directo | Transición opacity/translate | — | `.is-visible` |

## 7. Movimiento, medios y reduced-motion

- `[data-reveal]` arranca oculto solo cuando JS añade la clase `js` a `<html>`; al entrar en
  viewport con `IntersectionObserver` recibe `.is-visible`. Sin `IntersectionObserver` o con
  `prefers-reduced-motion: reduce` se muestran todos visibles de inmediato.
- Videos `hero-loop.mp4`/`memory-loop.mp4`/`effects-loop.mp4`/`wasm-loop.mp4`: `autoplay muted
  loop playsinline preload="metadata"` con poster local. Con `prefers-reduced-motion: reduce`
  o cambio de preferencia, `app.js` retira `autoplay` y pausa el video (`data-motion="reduced"`).
- Pasos: transición `step-in` (`opacity` + `--reveal-shift`) con `--dur-slow`; el scroll entre
  pasos usa `smooth` salvo movimiento reducido.
- Con `prefers-reduced-motion: reduce` todas las duraciones pasan a
  `--reduced-motion-duration` (`0.01ms`), `scroll-behavior: auto` y se anulan animaciones.

## 8. Accesibilidad

- **Contraste AA**: bone/muted/faint sobre `--color-ink`/`--color-panel` cumplen >= 4.5:1;
  los textos pequeños de acento (`.brand__accent`, `.manifesto__num`, `.level-card__num`,
  `.site-footer__accent`, marcadores de lista, navegación activa) usan `--color-blood-bright`
  (`#ff4d66`, >= 5.3:1 sobre todas las superficies oscuras) en lugar de `--color-blood`;
  `--color-blood` (`#dc1f3a`, >= 3.5:1) se reserva para fondos de botón/marcador y displays
  grandes (>= 3:1 en texto grande). Botones primarios usan blanco sobre `--color-blood` /
  `--color-blood-hover` (>= 4.5:1).
- **Foco visible**: `:focus-visible` global con outline `--outline-width` (`2px`) sólido
  `--color-focus` y `--outline-offset` (`2px`).
- **Teclado**: skip-link al main; topbar móvil con `aria-expanded` y cierre con `Escape` +
  foco devuelto; pasos con botones, `aria-current="step"`, flechas ←/→ (ignoradas en inputs,
  textareas, selects y contenteditable); lab con `Ctrl/Cmd+Enter`; botones copiar/enviar con
  feedback visible y `aria-live` en consola.
- **ARIA y semántica**: `aria-current="page"` en navegación principal, `aria-current="step"`
  en paso activo, `aria-pressed` en presets/botones de estado, `aria-label` en iconos/acciones,
  `aria-busy` en Ejecutar, `aria-hidden` en overlay de highlight y decoraciones.
- **Sin dependencias externas**: fuentes OFL locales, iconos/SVG propios, medios locales;
  `@font-face` solo desde `/assets/fonts/`.

## 9. Referencias y capturas

- Enlaces externos permitidos (solo footer/backend): `https://blood-lang.org/`,
  `https://github.com/anomalyco/blood`, `https://keiberup.dev/` y
  `https://github.com/metalpoch/bloody-manual`.
- Referencias visuales de diseño (no enlazadas desde el sitio): `https://blood-lang.org/` y
  `https://blood-rite.org/` (identidad Blood: negro/rojo, tipografía editorial y composición
  por bandas).
- Capturas reales de QA en `docs/screenshots/` (ver `docs/QA.md`). Nombres descriptivos; nunca
  rutas locales o temporales en documentación.

## 10. Checklist de diseño para PRs

- [ ] Usa los tokens de este documento; sin colores/tamaños mágicos fuera de `:root`.
- [ ] Estética Blood: negro/rojo/bone, Anton display + IBM Plex Mono, bordes 1px, halftone o
      dot-grid sutiles, sin tarjetas genéricas ni look dashboard.
- [ ] Regiones y jerarquía claras en landing, mapa, stage, lab, comparador Go ↔ Blood y 404.
- [ ] Estados vacío/carga/error/éxito definidos y verificados.
- [ ] Foco visible, teclado (←/→, Ctrl/Cmd+Enter, Escape), contraste AA y
      `prefers-reduced-motion` comprobados.
- [ ] Sin `style=""`, scripts inline, `@import`, fuentes remotas, `eval`, `innerHTML` con
      código ni recursos externos no permitidos.
- [ ] Las lecciones no crean textarea ni ejecución inline; el lab usa worker aislado y errores
      claros si falta wasm.
- [ ] Probado en 390px, 768px, 1280px y 1440px (Chromium y Firefox) y con capturas de trabajo
      revisadas visualmente.
- [ ] Captura actualizada en `docs/screenshots/` si afecta a README/QA.
