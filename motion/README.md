# Medios Bloodshot — bloody-manual v2

Fuentes reproducibles de los medios de `web/assets/media/` (rediseño v2, `docs/REDESIGN.md` §7).
Todos los films están escritos en Blood y renderizados con **Bloodshot** (`t_ns -> Frame`,
2D determinista sobre `ui.View` + `Stage`, `InkWater`/`CausticDrop` nativos, `FaceTable` para
Anton e IBM Plex Mono).

## Piezas

| Film (`motion/films/`) | Salida | Formato |
|---|---|---|
| `bloody_hero.blood` | `hero-loop.mp4`, `hero-poster.jpg` | loop 7 s, 1280×720 @ 30 fps, H.264, mudo |
| `bloody_memory.blood` | `memory-loop.mp4`, `memory-poster.jpg` | loop 6 s, 1280×720 @ 30 fps, H.264, mudo |
| `bloody_effects.blood` | `effects-loop.mp4`, `effects-poster.jpg` | loop 6 s, 1280×720 @ 30 fps, H.264, mudo |
| `bloody_wasm.blood` | `wasm-loop.mp4`, `wasm-poster.jpg` | loop 6 s, 1280×720 @ 30 fps, H.264, mudo |
| `bloody_stills.blood` | `level-0.jpg`..`level-3.jpg`, `lab-poster.jpg` | 5 shots × 1.5 s con cortes declarados; stills 1280×800 |

Contenido: hero `BLOOD / LANGUAGE / 0.0.24` + gota caústica; memoria `BORROW / MUT / MOVE` +
grid de slots y ownership; efectos `NEEDS / FAILS / PROVIDE` + tarjetas técnicas; WASM
`NATIVE / WASM` + matriz de módulo; stills de nivel 0..3 (fundamentos/gota, esenciales/tipos,
sistemas/memoria, aplicaciones/ventana) y póster del laboratorio (editor + consola).

Estética: negro `#050505`/`#0A0A0A`, rojo sangre `#dc1f3a`, blanco hueso `#e3e1dd`, Anton
condensada para display, IBM Plex Mono para etiquetas/código, rejilla editorial, halftone,
grano/halación de película y movimiento periódico para que los loops cierren sin salto.

## Cómo renderizar

```sh
./scripts/render-media.sh
```

El script:

1. Copia `motion/films/*.blood` a `$BLOODSHOT_SRC/src/examples/studies/` y registra
   `src/examples/studies/*.blood` en el batch `leaf` de `$BLOODSHOT_SRC/src/package.blood`
   solo si falta (checkouts de Bloodshot donde `leaf` aún solo incluía `flagship/`).
2. Compila y verifica cada film con `./scripts/bloodshot build` y
   `./target/<film> --lint --no-audio --json` (`"clean":true` obligatorio).
3. Renderiza posters y stills (PNG de Bloodshot → JPG `-q:v 2` con ffmpeg local) y los loops
   con `--render --preset print --crf 20 --no-audio` (H.264, sin pista de audio).
4. Comprueba que todas las salidas existen y que los MP4 son H.264, sin audio.

Variables de entorno:

- `BLOODSHOT_SRC` — checkout de Bloodshot (defecto `/home/poch/bsbuild/src`).
- `BLOODSHOT_FONT_DIR` — carpeta con `Anton-Regular.ttf`, `IBMPlexMono-Regular.ttf`,
  `IBMPlexMono-SemiBold.ttf` (defecto `/home/poch/.tmp/fonts`). Las fuentes no se versionan
  aquí; el frontend sirve sus `.woff2` locales.
- En Linux sin toolchain en `PATH`, el script usa si existen `/home/poch/bsbuild/cc`,
  `/home/poch/bsbuild/wgpu` y `/home/poch/.local/lib/bloodshot` (override con `BLOOD_CC`,
  `WGPU_HOME`, `LD_LIBRARY_PATH`).

En los films las fuentes se registran dos veces: `Scene.fonts` (`Window.font`, para pintar
los glifos) y `register_font_file` + `FaceTable.measure` (métricas exactas para componer y
evitar overflow del verificador).

## Verificación

```sh
# Verificador CPU de Bloodshot en cada film
for f in bloody_hero bloody_memory bloody_effects bloody_wasm bloody_stills; do
  "$BLOODSHOT_SRC/scripts/bloodshot" verify "$f" --no-audio
done
```

Los loops usan `InkWater.looped(periodo)` y movimiento periódico (`sin`/`cos` del mismo
periodo), grano sembrado con `CinemaGrade.with_grain_frame(frame, loop_frames)` y pulsos de
tinta que no están activos en el empalme; la gota del hero tiene caústicas estáticas para
cerrar el loop. Los stills declaran `Scene.cuts` en 1.5/3.0/4.5/6.0 s.

QA de entrega: `bloodshot verify` limpio en los 5 films; `ffprobe` confirma H.264 1280×720
30 fps sin pista de audio; revisión visual de stills y frames decodificados de los MP4;
`./scripts/odd.sh validate all` en verde (TMPDIR=/home/poch/.tmp).
