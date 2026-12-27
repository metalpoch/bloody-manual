# Tarea — Backend Blood: servidor HTTP, contenido, i18n y plantillas

- **Rol**: implementer
- **Rama**: `feat/backend-web` (base: `dev`)
- **Worktree / panel**: `mb2` / `mb-2`
- **Hito / issue**: `docs/PLAN.md` → `v0.1.0`, `v0.2.0`, `v0.3.0`

## Alcance de archivos

Puedes tocar:
- `app/**` (`app/package.blood`, `app/src/**`, tests y fixtures dentro de `app/`)
- `package.lock` / `workspace.lock` si `blood pkg lock` los genera en la raíz (coordina: si
  existe y necesitas actualizarlo por dependencias de `app`, puedes hacerlo; no toques otras
  dependencias).

NO toques:
- `engine/**`, `web/**`, `content/**`, `docs/**` (ni `docs/CONTRACTS.md`, `docs/CONTENT.md`),
  `scripts/**`, `odd.config.json`, `workspace.blood`, `.github/**`, salvo que el orquestador
  lo pida. Si un cambio de contrato es imprescindible, repórtalo en el PR.

## Contexto

Debes implementar el servidor web Blood que sirve el tutorial bilingüe ES/EN: rutas HTML,
lectura y render de lecciones `.lesson`, navegación, i18n, assets estáticos seguros,
cabeceras de seguridad y tests. El frontend (`web/assets/*`) y el contenido (`content/`) se
construyen en paralelo según los contratos; no existen todavía en tu rama, así que tus tests
deben usar fixtures propios (TempDir/MemFs) y no depender de `content/` real.

Lee antes de empezar:
- `AGENTS.md`, `odd.config.json`, `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md` (§2-§5 y §7),
  `docs/CONTENT.md` (§1-§5), `docs/DESIGN.md` (cuando exista; el frontend lo actualiza).
- `blood guide language`, `blood guide std`, `blood guide testing`, `blood guide packages`,
  `blood guide effects`.
- Paquetes oficiales `pkg/http` y `pkg/md`: `blood show`/`blood map --sig` o la copia de
  referencia en `/tmp/blood-research/pkg/http/README.md` y `/tmp/blood-research/pkg/md/README.md`
  si está disponible (o `gh api`/clonar si hace falta). No inventes APIs: verifica con
  `blood check`, `blood test` y `blood show`.

## Requisitos

1. **Workspace/paquete**:
   - `app/package.blood`: `name: "bloody_manual"`, `version: "0.1.0"`,
     `entry: "bloody_manual.main"`, deps `http` y `md` (fijadas al toolchain 0.0.24; usa
     `blood pkg add`/`blood pkg lock` y aplica `caps`/`grants` que indique la herramienta).
   - Mantén el workspace (`workspace.blood` raíz) compilando: `blood check` y `blood test`
     desde la raíz deben cubrir `app` y `engine`.
2. **CLI (`app/src/main.blood`)**:
   - `--port N` o env `PORT` (por defecto 8080; validar `1..65535`, error claro y salida 1),
     `--help` (ayuda y salida 0), `--version` (`bloody-manual 0.1.0` y salida 0).
   - Raíces configurables por env `BLOODY_MANUAL_CONTENT_DIR` (def. `content`) y
     `BLOODY_MANUAL_WEB_DIR` (def. `web`); resuelve rutas relativas al cwd.
   - Arranca `http.serve(port)` (127.0.0.1) con `std.sys.Host` y la capa `App`.
   - `main` devuelve 0 en cierre limpio; errores de arranque a stderr y 1.
3. **Contenido (`app/src/content.blood` o similar)**:
   - Parsear `.lesson` según `docs/CONTENT.md` §1: cabecera entre `---`, claves `slug`, `level`,
     `order`, `minutes`, `title`, `summary`, cuerpo Markdown. Errores claros para archivo
     inválido/campos faltantes (no pánico).
   - Catálogo de las 16 lecciones de `docs/CONTENT.md` §2 (slugs fijos), agrupadas por nivel;
     carga por idioma desde `content/es`/`content/en`. Si falta un archivo o hay error, respuesta
     controlada (404 para slug desconocido; 500/error page localizada si el contenido está roto,
     sin filtrar trazas).
   - Sustituir `{{lang}}` en el cuerpo antes de renderizar.
   - Render Markdown con `md.to_html_with(body, md.Options.gfm())` (sin `unsafe_html`).
     Verifica que los bloques ```bloodrun quedan como `<pre><code class="language-bloodrun">`
     (o adáptalo si `md` emite otra clase; documenta/ajusta en tests) y ```blood como
     `language-blood`.
4. **i18n (`app/src/i18n.blood` o similar)**:
   - Cadenas ES/EN para la UI: skip link, menú/cerrar, etiqueta de idioma, nombres de niveles
     (`Fundamentos/Esenciales/Sistemas/Aplicaciones` y EN), progreso, "En esta página",
     botón completar/completada, anterior/siguiente, hero (eyebrow/título/lead/CTAs),
     "Ruta de aprendizaje", 404 (título/mensaje/volver), footer, errores internos.
   - Traducciones de `data-label-*` del `<body>` exactamente como en `docs/CONTRACTS.md` §4.
5. **HTML/plantillas (`app/src/view.blood` o similar)**:
   - Generar HTML5 completo según `docs/CONTRACTS.md` §4 (no usar `style=` inline ni scripts
     inline; escapar todo texto/contenido dinámico; `html`/`pkg/html` o escape propio seguro).
   - Rutas: `/` → 302 `/es/`; `/es`|`/en` → 302 `/{lang}/`; home `/{lang}/`; lección
     `/{lang}/{slug}`; 404 localizada; `/healthz`; assets `/assets/*` desde `web/assets` con
     `http.serve_file` seguro (solo GET/HEAD, sin traversal, MIME correcto para css/js/svg/wasm);
     `/favicon.ico` → 302 `/assets/favicon.svg` (o 204).
   - Sidebar con las 16 lecciones, activa `aria-current="page"`; home con hero, curriculum
     (lesson cards) y overview; lección con eyebrow `Nivel N · <nombre> · <min> min`, botón
     completar, `[data-prose]`, pager anterior/siguiente; TOC `<aside class="toc">` con
     `<ol data-toc>` vacío; footer con los 4 enlaces externos permitidos
     (`target="_blank" rel="noopener noreferrer"`).
   - Selector de idioma enlaza `/{es|en}/{slug}` (o home si no hay slug) y `aria-current` en el
     idioma activo.
   - Home muestra el cuerpo Markdown de `overview` dentro de `<div class="prose home-prose"
     data-prose>`, más hero y curriculum.
   - `data-page`, `data-slug`, `data-lesson`, labels en `<body>` según contrato.
6. **Cabeceras y seguridad**:
   - Añadir a **todas** las respuestas (incluidos estáticos, healthz, 404, 405/errores) las
     cabeceras de `docs/CONTRACTS.md` §3 (CSP estricta, nosniff, referrer, permissions,
     cache-control). Verifica cómo añadir cabeceras en `http.Response`/middleware sin romper
     el framing; pruébalo en integración.
   - HTML sin `style=`, sin scripts inline, sin `on*`.
   - No hay endpoint de ejecución de código en servidor; rechaza POST con 405/404.
7. **Tests significativos (`app/src/*_tests.blood`)**:
   - Unitarios: parser de `.lesson` (válido, cabecera inválida, campos faltantes, body con
     ```bloodrun), render Markdown/GFM + `{{lang}}`, i18n, plantillas (escape de `<>&"`),
     catálogo/orden/niveles, validación de puerto/flags CLI.
   - Integración HTTP con `http` testkit/`App` + raíz temporal (TempDir o MemFs): 302 de `/` y
     `/{lang}`; 200 home y lección con título/body/sidebar/pager/TOC/labels/idioma; 404 slug y
     ruta desconocida; 405 métodos no permitidos; `/healthz`; asset CSS/JS/WASM con MIME y
     cabeceras de seguridad; path traversal `/assets/../../...` rechazado; lección inexistente;
     idioma inválido; enlaces externos solo permitidos; ausencia de `style=` inline.
   - Documenta cómo probar el servidor real (`./scripts/run.sh` o binario) en el PR; no dejes
     `content/` real requerido en tests unitarios (fixtures propios).

## Criterios de aceptación

- [ ] `blood check`, `blood test`, `blood lint` en verde; `./scripts/odd.sh validate all` en
      verde en tu worktree (el build compila el binario `bloody_manual` aunque `web/`/`content/`
      aún no tengan todos los assets reales; el binario debe arrancar y responder `/healthz`).
- [ ] Todas las rutas/contratos de `docs/CONTRACTS.md` §2-§4 implementados y testeados.
- [ ] Cabeceras de seguridad presentes en todas las respuestas.
- [ ] Sin cambios fuera de tu alcance; sin temporales/secretos.
- [ ] Commit(s) conventional-commits (`es`), rama pusheada, PR a `dev`, reporte a `t10x`.

## Verificación sugerida

```sh
blood check
blood test
blood lint
./scripts/odd.sh validate all
# Prueba manual con fixtures/ contenido real tras integrar:
# ./scripts/build.sh && ./target/bloody-manual --port 8080 &
# curl -i http://127.0.0.1:8080/healthz
# curl -i http://127.0.0.1:8080/
# curl -i http://127.0.0.1:8080/es/
```

## Entrega

- Commits atómicos conventional-commits (`es`), p. ej. `feat(backend): ...`.
- `git push -u origin feat/backend-web`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se probó,
  Riesgos) y enlace a tarea/hito.
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`.
  No envíes reportes intermedios salvo bloqueo con evidencia.
