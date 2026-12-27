# Fuentes locales de los medios

TTF usados por los films de `motion/films/` (Bloodshot los registra con `Scene.fonts` y
`FaceTable.measure`):

- `Anton-Regular.ttf` — display condensada (Anton, The Anton Project Authors).
- `IBMPlexMono-Regular.ttf` y `IBMPlexMono-SemiBold.ttf` — etiquetas, código y metadatos
  (IBM Plex Mono, IBM Corp.).

Ambas familias se distribuyen bajo SIL Open Font License 1.1; el texto completo de la licencia
está en `OFL.txt`. `scripts/render-media.sh` usa esta carpeta por defecto
(`BLOODSHOT_FONT_DIR="$PWD/motion/fonts"`), por lo que el repo es reproducible sin rutas
externas. Para usar otras fuentes, exporta `BLOODSHOT_FONT_DIR` apuntando a una carpeta con
esos tres nombres de archivo.
