# Tarea v2 — Contenido ES: medios Bloodshot y secciones por etapa

- **Rol**: implementer
- **Rama**: `feat/v2-content-es` (base: `dev`)
- **Worktree / panel**: `mb4` / `mb-4`
- **Hito**: rediseño v2 (ver `docs/REDESIGN.md` §7–§8)

## Alcance

Puedes tocar solo `content/es/*.lesson`.
NO toques: `content/en/**`, `app/**`, `engine/**`, `web/**`, `motion/**`, `docs/**`, `scripts/**`, `odd.config.json`.

## Requisitos

1. Insertar directivas de medios Bloodshot (contrato `docs/REDESIGN.md` §5/§7) en las secciones adecuadas, con leyendas en español claras y cortas:
   - `overview.lesson`: ```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg``` (o hero-loop) explicando ideas clave.
   - `ownership.lesson`: ```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg```.
   - `errors-effects.lesson`: ```video /assets/media/effects-loop.mp4 /assets/media/effects-poster.jpg```.
   - `asm.lesson`: ```video /assets/media/wasm-loop.mp4 /assets/media/wasm-poster.jpg```.
   - `install.lesson` o `first-program.lesson`: ```still /assets/media/level-0.jpg```.
   - `web-server.lesson` o `desktop-app.lesson`: ```still /assets/media/level-3.jpg``` si encaja.
   Usa exactamente las rutas de `web/assets/media/` (se renderizan en paralelo; no necesitas los archivos para editar). No abuses: 5–8 medios en total.
2. Dividir secciones `##` demasiado largas en pasos más digeribles (cada `##` es un paso visible único). Revisa especialmente `types`, `syntax`, `stdlib`, `web-server`, `asm`, `desktop-app`, `cli-app`, `exercises`: si una sección supera ~1800 caracteres o mezcla varios conceptos/código, divídela en 2–3 `##` con títulos claros. No pierdas contenido, ejemplos ni enlaces; mantén ```bloodrun``` válidos. Máximo ~8–10 pasos por lección (no fragmentes en exceso).
3. Añadir en 2–3 lecciones clave un párrafo corto con enlace Markdown `/{{lang}}/lab` ("Practica este ejemplo en el laboratorio") sin código ejecutable inline; el lab es el único lugar donde se ejecuta.
4. Mantener cabeceras/orden/slugs/enlaces permitidos (`docs/CONTENT.md`), `{{lang}}` en enlaces internos y los `bloodrun` del subconjunto §6; validar los `bloodrun` con `blood test` real si cambias código (no deberías). Verifica cabeceras y que todos los slugs/enlaces internos existen; `./scripts/odd.sh validate all` verde (TMPDIR=/home/poch/.tmp).
5. Commit(s) `docs(content-es): ...`, push, PR a dev, reporte `hc send t10x "resumen + URL PR"`. No subagentes.
