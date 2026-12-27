# Tarea v2 — Medios Blood con Bloodshot (imágenes + micro-videos)

- **Rol**: implementer
- **Rama**: `feat/v2-bloodshot-media` (base: `dev`)
- **Worktree / panel**: `mbmotion` / `mb-motion`
- **Hito**: rediseño visual v2 (ver `docs/REDESIGN.md` §7)

## Alcance

Puedes tocar: `motion/**`, `scripts/render-media.sh`, `web/assets/media/**`.
NO toques: `web/assets/styles.css`, `web/assets/app.js`, `app/**`, `content/**`, `docs/**`, `engine/**`, `odd.config.json`, `workspace.blood`.

## Contexto y herramientas

- Lee `/home/poch/.agents/skills/bloodshot/SKILL.md` y referencias (`graphics.md`, `type-effects.md`, `direction.md`, `iteration.md`, `qa.md`), y explora el checkout `/home/poch/bsbuild/src` (tiene films de ejemplo, `scripts/bloodshot`, toolchain y setup). Binario `bloodshot` instalado en `~/.local/bin/bloodshot` (v0.1.1) para demos/project/image/qa, pero para films propios usa el checkout `/home/poch/bsbuild/src` (copia tus films a `src/examples/studies/` y renderiza con `./scripts/bloodshot`; no modifiques los films existentes).
- Fuentes locales para Bloodshot: `/home/poch/.tmp/fonts/Anton-Regular.ttf`, `IBMPlexMono-Regular.ttf`, `IBMPlexMono-SemiBold.ttf` (regístralas en los films con la API de Bloodshot si se puede; si no, usa las fuentes disponibles y documenta).
- Meta visual: estética Blood de las referencias (`blood-lang.org`, `blood-rite.org`): negro casi puro, rojo sangre `#dc1f3a`, blanco hueso, alto contraste, tipografía gigante, halftone/puntos, grano, tinta/gota, grids técnicos, cinematic. Nada de cajas genéricas; composiciones editoriales con movimiento.

## Entregables (en `web/assets/media/`)

1. `hero-loop.mp4` + `hero-poster.jpg`: loop sin audio, 6–8 s, ~1280×720 o 960×540, 30/60 fps, H.264, ideal < 2 MB; visual central de la landing: "BLOOD" kinético / gota de tinta/ sangre / aros, negro+rojo, loop cerrado sin salto.
2. `memory-loop.mp4` + `memory-poster.jpg`: loop 5–6 s sobre ownership/memoria ("BORROW / MUT / MOVE" o columnas/grids y tinta roja).
3. `effects-loop.mp4` + `effects-poster.jpg`: loop 5–6 s sobre efectos ("NEEDS / FAILS / PROVIDE" o capas/tarjetas técnicas).
4. `wasm-loop.mp4` + `wasm-poster.jpg`: loop 5–6 s sobre nativo/WASM ("NATIVE / WASM", matriz de puntos/grid, módulo).
5. `level-0.jpg`..`level-3.jpg`: 4 stills 1280×800/960×600 de alta calidad (Fundamentos/gota; Esenciales/tinta y formas; Sistemas/memoria y grid; Aplicaciones/circuito y ventana UI), con la misma dirección de arte.
6. `lab-poster.jpg`: still/portada del laboratorio (editor/terminal/ink/grid, sin texto ilegible).
7. Fuentes reproducibles en `motion/films/*.blood`, `motion/README.md` (cómo se renderizó) y `scripts/render-media.sh` (copia los films a `$BLOODSHOT_SRC/src/examples/studies/`, ejecuta verify/render/stills y copia resultados a `web/assets/media/`). `BLOODSHOT_SRC` por defecto `/home/poch/bsbuild/src`.
8. QA de medios: `bloodshot verify`/lint sin defectos, revisar stills con `--stills` y contact sheets (`bloodshot sheet`) o ver imágenes con la herramienta read; verificar que los MP4 reproducen (duración/códec con ffprobe/bloodshot), loop sin corte evidente, peso razonable, sin audio. Usa `--preset`/calidad que Bloodshot indique en la skill.
9. `./scripts/odd.sh validate all` verde (TMPDIR=/home/poch/.tmp) — los binarios pesados no deben quedar en el diff, solo `web/assets/media/*` finales + fuentes de films/script. Commit(s) `feat(motion): ...`, push, PR a dev, reporte `hc send t10x "resumen + URL PR + tamaños/verificación"`. No subagentes.

## Notas

- Prioriza 2D (rápido) y renderiza stills primero; revisa visualmente cada pieza antes de renderizar el video. Si GPU/path-trace falla o es muy lento, usa 2D determinista de Bloodshot (paneles, tipos, shaders/ink) — no inventes assets por fuera de Bloodshot salvo recortes/optimización (JPG/MP4) con `bloodshot image`/ffmpeg locales.
- Tiempos: renderiza rangos cortos y verifica; no dejes procesos colgados. Si el checkout `/home/poch/bsbuild/src` necesita setup, ejecuta lo mínimo y documenta el bloqueo si es de entorno.
