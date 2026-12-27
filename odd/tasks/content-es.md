# Tarea — Contenido en español (16 lecciones)

- **Rol**: implementer
- **Rama**: `feat/content-es` (base: `dev`)
- **Worktree / panel**: `mb4` / `mb-4`
- **Hito / issue**: `docs/PLAN.md` → `v0.2.0`, `v0.3.0`

## Alcance de archivos

Puedes tocar:
- `content/es/*.lesson` (exactamente las 16 lecciones del contrato)

NO toques:
- `content/en/**`, `app/**`, `engine/**`, `web/**`, `docs/**`, `scripts/**`,
  `odd.config.json`, `workspace.blood`, `.github/**`.

## Contexto

Escribes el contenido docente completo en español para el tutorial web. El backend lo cargará
y renderizará (Markdown GFM + bloque `bloodrun` ejecutable en el playground). El inglés se
escribe en paralelo con los mismos slugs y estructura; ambos deben ser completos y coherentes.
Debes ser fiel a Blood 0.0.24 (pre-alpha), enlazar solo a los destinos permitidos y no inventar
APIs.

Lee antes de empezar:
- `AGENTS.md`, `odd.config.json`, `docs/SCOPE.md`, `docs/CONTENT.md` (obligatorio, completo),
  `docs/CONTRACTS.md` §4/§7, `docs/ARCHITECTURE.md`.
- La skill de Blood: `/home/poch/.agents/skills/blood/SKILL.md` y sus referencias; y `blood
  guide language`, `blood guide ownership`, `blood guide effects`, `blood guide bytes`,
  `blood guide testing`, `blood guide ui`, `blood guide perf`, `blood guide ffi`, `blood guide
  style`, `blood guide traps`, `blood guide std`.
- Para APIs reales: `blood map --sig`, `blood show --docs`, y la copia de referencia del
  repositorio Blood en `/tmp/blood-research/` si existe (docs, pkg/http/README.md,
  pkg/md/README.md, apps, examples). Verifica sintaxis/compilación con `blood test` real.

## Requisitos

1. Crear exactamente las 16 lecciones en `content/es/<slug>.lesson` con cabecera y cuerpo según
   `docs/CONTENT.md` §1-§3 (slugs, level, order, minutes y títulos de la tabla §2; resúmenes
   propios en español).
2. Contenido didáctico claro, progresivo y útil para "dominar Blood", con ejemplos reales,
   comandos, resultados esperados y ejercicios:
   - `overview`: qué es Blood, philosophía/rasgos (compilado nativo + WASM, ownership sin GC,
     efectos `needs`/`fails`/`provide`, `@derive`, pre-alpha y advertencias crypto/TLS), cómo
     usar el manual y ruta por niveles, primer enlace a `install`.
   - `install`: requisitos (Linux x86-64-v3/arm64, macOS 15+ arm64, Clang 16+, Windows
     experimental), instalación con el script oficial (enlace permitido + bloque sh), `blood
     --version`, `blood toolchain install 0.0.24`, `blood new`, `blood test`, `blood run`,
     solución de problemas comunes.
   - `first-program`: proyecto nuevo, `package.blood`, `src`/namespace, `pub fn main`, `test`,
     `dbg`, `std.sys.Stdio.write_out`/`provide { std.sys.Host }`, `blood test`, `blood run`,
     `blood build`; ejemplo `bloodrun` válido.
   - `syntax`: comentarios `//`, namespace, `pub`/`priv`, `let` mutable (no `let mut`),
     literales, interpolación `"$x"`/`"${expr}"`, operadores, puntos y comas prohibidos,
     `@derive`, structs/enums, pattern matching básico; ejemplos `bloodrun` y `blood`.
   - `types`: enteros con tamaño/sufijos, `f64`, `bool`, `str`, `[T; N]`/slices, `Vec<T>`,
     `Option`/`Result`, structs con defaults y update `..old`, enums con payload, genéricos y
     traits; ejemplos reales.
   - `control-flow`: `if`/`else` expresión, `match` exhaustivo y guards, `if x is .Some(v)`,
     `let .Some(v) = x else`, `for` rangos/colecciones, `loop (...) continue/break`; al menos
     ejemplos `bloodrun` con `if`/`for`/`break`.
   - `functions`: funciones, retorno tail, métodos `T.f`, closures `xs.filter { x => ... }`,
     genéricos, `needs`/`fails` intro; ejemplos `bloodrun` de funciones/recursión.
   - `errors-effects`: `Option`/`Result`, `?`, `??`, `try/catch`, `fails { E }`, `needs { S }`,
     `provide`, `defer`/`errdefer`, errores de ejemplo; ejemplos compilables.
   - `ownership`: borrows por defecto, `mut`/`move` en el call site, `linear`, vistas, `.clone()`,
     buffers de 24 bytes, `Vec`/`Box`; ejemplos compilables y advertencias prácticas.
   - `stdlib`: `std.text`, `std.bytes`, `Vec`, `Map`/`Set` (y `SecureMap`), `std.num`, `std.json`
     con `@derive(std.Json)`, `std.sys.Fs/Stdio/Process/Env`, `std.test`; tabla/resumen y
     ejemplos.
   - `exercises`: 6 ejercicios numerados progresivos con objetivo, enunciado, código inicial,
     resultado esperado y pista; al menos 3 con bloque `bloodrun` (con `test` y `assert`) y
     solución o criterios de verificación. Cubrir funciones, control de flujo, strings,
     errores/ownership conceptual y un reto.
   - `cli-app`: app CLI real con `package.blood`, flags/argumentos (usa `cli` oficial o
     `std.os.args`+`std.sys.Env`; verifica API real), tests, build y ejecución; resultado
     esperado.
   - `web-server`: servidor HTTP real con `pkg/http` (`Dep`/`grants`/`package.blood`, API
     verificada: `@derive(http.Api)` + `layer` o `http.App`/router), endpoint(s), tests con
     `http.Call.Loopback`/stub, `main` con `provide`+`http.serve`, build y prueba con curl.
   - `desktop-app`: app de escritorio con `pkg/ui` (`ui.app.run`, `draw`, `on`, `Msg`,
     `ui.View`, `ui.kit`), `package.blood` con `allow_ffi`, build y ejecución; explicar
     requisitos de UI nativa.
   - `asm`: "Blood hasta el metal": inspeccionar ASM con `blood profile ENTRY --fn SUBSTR --asm`,
     emitir LLVM IR con `blood build ... --emit ir`, FFI con `extern service`/`Ffi` y C/asm
     (ejemplo real de `Ffi` + `extern service` + `c_sources` si aplica), y compilar a
     WebAssembly (`--target wasm32-unknown-unknown --emit cdylib`/`wasm32-wasip1`). Ser
     honesto: Blood no tiene asm inline propio; usar FFI/C/asm o inspección de codegen.
   - `playground`: explica el sandbox Web Worker + Wasm sin imports, el subconjunto exacto de
     `docs/CONTENT.md` §6, qué no soporta, límites (250k pasos, 5s timeout), cómo leer la
     salida, y cómo validar los mismos ejemplos con `blood test` local; incluye 2 `bloodrun`.
3. Todos los bloques `bloodrun`:
   - Cumplen exactamente `docs/CONTENT.md` §6 (sin structs/enums/match/Option/Vec/closures/
     needs/fails etc.).
   - Son Blood real válido: valídalos con `blood test` en un paquete temporal fuera del repo
     (p. ej. `/tmp/validate-es`) ejecutando cada snippet como archivo `_tests.blood` o
     `test` con el compilador Blood 0.0.24. Deben pasar.
   - No incluir `dbg` en exceso; títulos de test claros en español.
4. Todos los enlaces externos solo a los 4 permitidos; enlaces internos con `/{{lang}}/<slug>`
   (el backend sustituye `{{lang}}` por `es`); sin imágenes externas ni HTML crudo. Verifica
   que los enlaces internos apuntan a slugs de la tabla §2.
5. Los ejemplos `blood`/`sh`/`c`/`asm`/`text` deben ser correctos y probablemente compilables;
   si incluyes código de paquetes oficiales (`http`, `ui`, `cli`), verifica firmas con `blood
   show`/`blood map --sig` o `/tmp/blood-research`.
6. `./scripts/odd.sh validate all` en verde en tu worktree (tus `.lesson` no rompen el build;
   si el build falla por algo ajeno, repórtalo con evidencia).

## Criterios de aceptación

- [ ] 16 archivos `content/es/<slug>.lesson` exactos, con cabeceras válidas y slugs/orden/nivel
      de la tabla; contenido completo en español, sin placeholders.
- [ ] Todos los `bloodrun` validados con `blood test` real y dentro del subconjunto §6.
- [ ] Enlaces externos solo permitidos y enlaces internos válidos; sin HTML crudo.
- [ ] Ejercicios con resultados esperados (6 en `exercises`), tutoriales de apps reales
      completos (CLI, HTTP, UI, ASM/FFI/WASM).
- [ ] Sin cambios fuera de `content/es/**`; sin temporales.
- [ ] `./scripts/odd.sh validate all` en verde; commits conventional-commits (`es`), rama
      pusheada, PR a `dev`, reporte a `t10x`.

## Verificación sugerida

```sh
ls content/es/*.lesson | wc -l   # 16
# validar cabeceras/slugs/enlaces con un script Python rápido (temporal en /tmp)
./scripts/odd.sh validate all
# validar cada bloque bloodrun con blood test en /tmp/validate-es (fuera del diff)
```

## Entrega

- Commits atómicos conventional-commits (`es`), p. ej. `docs(content-es): ...` o
  `feat(content-es): ...`.
- `git push -u origin feat/content-es`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se probó,
  Riesgos) y enlace a tarea/hito.
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`.
  No envíes reportes intermedios salvo bloqueo con evidencia.
