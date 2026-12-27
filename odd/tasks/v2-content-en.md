# Tarea v2 — Contenido EN: medios Bloodshot y secciones por etapa

- **Rol**: implementer
- **Rama**: `feat/v2-content-en` (base: `dev`)
- **Worktree / panel**: `mb5` / `mb-5`
- **Hito**: rediseño v2 (ver `docs/REDESIGN.md` §7–§8)

## Alcance

Puedes tocar solo `content/en/*.lesson`.
NO toques: `content/es/**`, `app/**`, `engine/**`, `web/**`, `motion/**`, `docs/**`, `scripts/**`, `odd.config.json`.

## Requisitos

1. Insertar directivas de medios Bloodshot (contrato `docs/REDESIGN.md` §5/§7) en paridad con ES, con leyendas en inglés claras y cortas:
   - `overview.lesson`: ```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg```.
   - `ownership.lesson`: ```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg```.
   - `errors-effects.lesson`: ```video /assets/media/effects-loop.mp4 /assets/media/effects-poster.jpg```.
   - `asm.lesson`: ```video /assets/media/wasm-loop.mp4 /assets/media/wasm-poster.jpg```.
   - `install.lesson` o `first-program.lesson`: ```still /assets/media/level-0.jpg```.
   - `web-server.lesson` o `desktop-app.lesson`: ```still /assets/media/level-3.jpg``` si encaja.
   Usa exactamente las rutas de `web/assets/media/`; 5–8 medios en total.
2. Dividir secciones `##` demasiado largas en pasos más digeribles (cada `##` es un paso único). Revisa `types`, `syntax`, `stdlib`, `web-server`, `asm`, `desktop-app`, `cli-app`, `exercises`: si una sección supera ~1800 caracteres o mezcla conceptos/código, divídela en 2–3 `##` con títulos claros sin perder contenido/ejemplos/enlaces; máximo ~8–10 pasos por lección.
3. Añadir en 2–3 lecciones clave un párrafo corto con enlace Markdown `/{{lang}}/lab` ("Practice this example in the lab"), sin código ejecutable inline.
4. Mantener cabeceras/orden/slugs/enlaces permitidos (`docs/CONTENT.md`), `{{lang}}` en enlaces internos y los `bloodrun` del subconjunto §6; validar con `blood test` real si cambias código (no deberías). Verifica cabeceras/slugs/enlaces y `./scripts/odd.sh validate all` verde (TMPDIR=/home/poch/.tmp).
5. Commit(s) en español `docs(content-en): ...`, push, PR a dev, reporte `hc send t10x "resumen + URL PR"`. No subagentes.
