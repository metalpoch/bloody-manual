#!/usr/bin/env bash
# Renderiza los medios Bloodshot de motion/films a web/assets/media/.
# Uso: ./scripts/render-media.sh
# Variables: BLOODSHOT_SRC (checkout con scripts/bloodshot) y BLOODSHOT_FONT_DIR.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${BLOODSHOT_SRC:-/home/poch/bsbuild/src}"
FONTS="${BLOODSHOT_FONT_DIR:-/home/poch/.tmp/fonts}"
OUT="$ROOT/web/assets/media"

for f in Anton-Regular.ttf IBMPlexMono-Regular.ttf IBMPlexMono-SemiBold.ttf; do
  if [[ ! -s "$FONTS/$f" ]]; then
    echo "render-media: falta la fuente $FONTS/$f (usa BLOODSHOT_FONT_DIR)" >&2
    exit 1
  fi
done
if [[ ! -x "$SRC/scripts/bloodshot" ]]; then
  echo "render-media: no hay checkout de Bloodshot en $SRC (usa BLOODSHOT_SRC)" >&2
  exit 1
fi

# Entorno local del checkout (si existe); respeta overrides ya exportados.
if [[ -z "${BLOOD_CC:-}" && -x /home/poch/bsbuild/cc ]]; then export BLOOD_CC=/home/poch/bsbuild/cc; fi
if [[ -z "${WGPU_HOME:-}" && -f /home/poch/bsbuild/wgpu/lib/libwgpu_native.so ]]; then export WGPU_HOME=/home/poch/bsbuild/wgpu; fi
if [[ -d /home/poch/bsbuild/fakebin ]]; then export PATH="/home/poch/bsbuild/fakebin:$PATH"; fi
if [[ -d /home/poch/.local/lib/bloodshot ]]; then
  export LD_LIBRARY_PATH="/home/poch/.local/lib/bloodshot${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi
if [[ -n "${WGPU_HOME:-}" && -d "$WGPU_HOME/lib" ]]; then
  export LD_LIBRARY_PATH="$WGPU_HOME/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi
if [[ -d /home/poch/.tmp && -z "${TMPDIR:-}" ]]; then export TMPDIR=/home/poch/.tmp; fi
export BLOODSHOT_FONT_DIR="$FONTS"

STUDIES="$SRC/src/examples/studies"
mkdir -p "$STUDIES" "$OUT"
cp "$ROOT"/motion/films/*.blood "$STUDIES"/
if ! grep -q 'src/examples/studies/\*\.blood' "$SRC/src/package.blood"; then
  if grep -q 'src/examples/flagship/\*\.blood' "$SRC/src/package.blood"; then
    sed -i 's#"src/examples/flagship/\*\.blood",#"src/examples/flagship/*.blood", "src/examples/studies/*.blood",#' "$SRC/src/package.blood"
    echo "render-media: añadido src/examples/studies/*.blood al batch leaf de $SRC/src/package.blood"
  else
    echo "render-media: no se pudo registrar studies en $SRC/src/package.blood" >&2
    exit 1
  fi
fi

cd "$SRC"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/bloody-media.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

build_and_verify() {
  local film="$1"
  ./scripts/bloodshot build "$film" >&2
  local json
  json="$("./target/$film" --lint --no-audio --json)"
  if ! printf '%s' "$json" | grep -q '"clean":true'; then
    echo "render-media: verify falló para $film: $json" >&2
    exit 1
  fi
  echo "verify $film: CLEAN" >&2
}

jpg_from_png() {
  local png="$1" jpg="$2"
  ffmpeg -v error -y -i "$png" -q:v 2 "$jpg"
}

render_loop() {
  local film="$1" out="$2" end_frame="$3"
  ./target/"$film" --render "$out" --from f0 --to "f$end_frame" --preset print --crf 20 --no-audio >&2
}

render_poster() {
  local film="$1" frame="$2" jpg="$3"
  local dir="$TMP/poster-$film"
  mkdir -p "$dir"
  ./target/"$film" --stills "$dir" --at "f$frame" --json >/dev/null
  jpg_from_png "$dir/f$frame.png" "$jpg"
}

for film in bloody_hero bloody_memory bloody_effects bloody_wasm bloody_stills; do
  build_and_verify "$film"
done

# Posters de los loops (fotograma 0, coherente con el inicio del clip).
render_poster bloody_hero 0 "$OUT/hero-poster.jpg"
render_poster bloody_memory 0 "$OUT/memory-poster.jpg"
render_poster bloody_effects 0 "$OUT/effects-poster.jpg"
render_poster bloody_wasm 0 "$OUT/wasm-poster.jpg"

# Stills 1280x800 de bloody_stills (shots de 1.5 s: f30, f75, f120, f165, f210).
mkdir -p "$TMP/stills"
./target/bloody_stills --stills "$TMP/stills" --at f30,f75,f120,f165,f210 --json >/dev/null
jpg_from_png "$TMP/stills/f30.png" "$OUT/level-0.jpg"
jpg_from_png "$TMP/stills/f75.png" "$OUT/level-1.jpg"
jpg_from_png "$TMP/stills/f120.png" "$OUT/level-2.jpg"
jpg_from_png "$TMP/stills/f165.png" "$OUT/level-3.jpg"
jpg_from_png "$TMP/stills/f210.png" "$OUT/lab-poster.jpg"

# Clips 1280x720 30 fps H.264, sin audio.
render_loop bloody_hero "$OUT/hero-loop.mp4" 210
render_loop bloody_memory "$OUT/memory-loop.mp4" 180
render_loop bloody_effects "$OUT/effects-loop.mp4" 180
render_loop bloody_wasm "$OUT/wasm-loop.mp4" 180

echo "--- web/assets/media ---"
for f in hero-loop.mp4 memory-loop.mp4 effects-loop.mp4 wasm-loop.mp4 \
         hero-poster.jpg memory-poster.jpg effects-poster.jpg wasm-poster.jpg \
         level-0.jpg level-1.jpg level-2.jpg level-3.jpg lab-poster.jpg; do
  if [[ ! -s "$OUT/$f" ]]; then
    echo "render-media: falta salida $OUT/$f" >&2
    exit 1
  fi
  size="$(stat -c %s "$OUT/$f")"
  if [[ "$f" == *.mp4 ]]; then
    probe="$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,avg_frame_rate,nb_frames -of default=nw=1:nk=1 "$OUT/$f" | tr '\n' ' ')"
    audio="$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$OUT/$f" || true)"
    if [[ -n "$audio" ]]; then
      echo "render-media: $f tiene pista de audio inesperada" >&2
      exit 1
    fi
    printf '%-22s %8s bytes  %s\n' "$f" "$size" "$probe"
  else
    printf '%-22s %8s bytes\n' "$f" "$size"
  fi
done
