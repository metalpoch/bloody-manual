# Tarea — Contenido en inglés (16 lessons)

- **Rol**: implementer
- **Rama**: `feat/content-en` (base: `dev`)
- **Worktree / panel**: `mb5` / `mb-5`
- **Hito / issue**: `docs/PLAN.md` → `v0.2.0`, `v0.3.0`

## Alcance de archivos

Puedes tocar:
- `content/en/*.lesson` (exactamente las 16 lecciones del contrato)

NO toques:
- `content/es/**`, `app/**`, `engine/**`, `web/**`, `docs/**`, `scripts/**`,
  `odd.config.json`, `workspace.blood`, `.github/**`.

## Contexto

Escribes el contenido docente completo en inglés para el tutorial web. El backend lo cargará y
renderizará (Markdown GFM + bloque `bloodrun` ejecutable en el playground). El español se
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

1. Crear exactamente las 16 lecciones en `content/en/<slug>.lesson` con cabecera y cuerpo según
   `docs/CONTENT.md` §1-§3 (slugs, level, order, minutes y títulos EN de la tabla §2; resúmenes
   propios en inglés).
2. Contenido didáctico claro, progresivo y útil para "master Blood", con ejemplos reales,
   comandos, resultados esperados y ejercicios. Debe cubrir los mismos temas que la versión ES
   (paridad de estructura/secciones):
   - `overview`: what Blood is, philosophy/features (native + WASM, ownership without GC,
     effects `needs`/`fails`/`provide`, `@derive`, pre-alpha and crypto/TLS warnings), how to
     use the manual and learning path, link to `install`.
   - `install`: requirements (Linux x86-64-v3/arm64, macOS 15+ arm64, Clang 16+, experimental
     Windows), official installer (allowed link + sh block), `blood --version`, `blood
     toolchain install 0.0.24`, `blood new`, `blood test`, `blood run`, common troubleshooting.
   - `first-program`: new project, `package.blood`, `src`/namespace, `pub fn main`, `test`,
     `dbg`, `std.sys.Stdio.write_out`/`provide { std.sys.Host }`, `blood test`, `blood run`,
     `blood build`; valid `bloodrun` example.
   - `syntax`: `//` comments, namespace, `pub`/`priv`, mutable `let` (no `let mut`), literals,
     `"$x"`/`"${expr}"` interpolation, operators, no semicolons, `@derive`, structs/enums,
     basic pattern matching; `bloodrun` and `blood` examples.
   - `types`: sized integers/suffixes, `f64`, `bool`, `str`, `[T; N]`/slices, `Vec<T>`,
     `Option`/`Result`, structs with defaults and `..old` update, payload enums, generics and
     traits; real examples.
   - `control-flow`: `if`/`else` expressions, exhaustive `match` and guards, `if x is .Some(v)`,
     `let .Some(v) = x else`, `for` ranges/collections, `loop (...) continue/break`; `bloodrun`
     examples with `if`/`for`/`break`.
   - `functions`: functions, tail returns, `T.f` methods, closures `xs.filter { x => ... }`,
     generics, `needs`/`fails` intro; `bloodrun` function/recursion examples.
   - `errors-effects`: `Option`/`Result`, `?`, `??`, `try/catch`, `fails { E }`, `needs { S }`,
     `provide`, `defer`/`errdefer`, example errors; compilable examples.
   - `ownership`: borrows by default, `mut`/`move` at call sites, `linear`, views, `.clone()`,
     24-byte buffers, `Vec`/`Box`; compilable examples and practical warnings.
   - `stdlib`: `std.text`, `std.bytes`, `Vec`, `Map`/`Set` (and `SecureMap`), `std.num`,
     `std.json` with `@derive(std.Json)`, `std.sys.Fs/Stdio/Process/Env`, `std.test`; summary
     table and examples.
   - `exercises`: 6 numbered progressive exercises with objective, prompt, starter code,
     expected result and hint; at least 3 with `bloodrun` (`test` + `assert`) and solution or
     verification criteria. Cover functions, control flow, strings, errors/ownership concept
     and one challenge.
   - `cli-app`: real CLI app with `package.blood`, flags/args (use official `cli` or
     `std.os.args`+`std.sys.Env`; verify real API), tests, build and run; expected output.
   - `web-server`: real HTTP server with `pkg/http` (`Dep`/`grants`/`package.blood`, verified
     API: `@derive(http.Api)` + `layer` or `http.App`/router), endpoint(s), tests with
     `http.Call.Loopback`/stub, `main` with `provide`+`http.serve`, build and curl check.
   - `desktop-app`: desktop UI app with `pkg/ui` (`ui.app.run`, `draw`, `on`, `Msg`,
     `ui.View`, `ui.kit`), `package.blood` with `allow_ffi`, build/run; native UI requirements.
   - `asm`: "Blood to the metal": inspect ASM with `blood profile ENTRY --fn SUBSTR --asm`,
     emit LLVM IR with `blood build ... --emit ir`, FFI with `extern service`/`Ffi` and C/asm
     (real `Ffi` + `extern service` + `c_sources` example if applicable), and compile to
     WebAssembly (`--target wasm32-unknown-unknown --emit cdylib`/`wasm32-wasip1`). Be honest:
     Blood has no own inline asm; use FFI/C/asm or inspect codegen.
   - `playground`: explain Web Worker + Wasm zero-import sandbox, exact subset of
     `docs/CONTENT.md` §6, what it does not support, limits (250k steps, 5s timeout), reading
     output, and validating same examples locally with `blood test`; include 2 `bloodrun`.
3. All `bloodrun` blocks:
   - Strictly follow `docs/CONTENT.md` §6 (no structs/enums/match/Option/Vec/closures/
     needs/fails etc.).
   - Are valid real Blood: validate each with `blood test` in a temporary package outside the
     repo (e.g. `/tmp/validate-en`) using Blood 0.0.24. They must pass.
   - Clear test titles in English; avoid excessive `dbg`.
4. All external links only to the 4 allowed URLs; internal links with `/{{lang}}/<slug>`
   (backend replaces `{{lang}}` with `en`); no external images or raw HTML. Verify internal
   links point to table §2 slugs.
5. `blood`/`sh`/`c`/`asm`/`text` examples must be correct and ideally compilable; for official
   package code (`http`, `ui`, `cli`) verify signatures with `blood show`/`blood map --sig` or
   `/tmp/blood-research`.
6. `./scripts/odd.sh validate all` must pass in your worktree (your `.lesson` files don't break
   the build; if build fails for unrelated reasons, report evidence).

## Criterios de aceptación

- [ ] 16 `content/en/<slug>.lesson` files exact, valid headers and table slugs/order/level;
      complete English content, no placeholders.
- [ ] All `bloodrun` blocks validated with real `blood test` and within subset §6.
- [ ] External links only allowed; valid internal links; no raw HTML.
- [ ] Exercises with expected results (6 in `exercises`), complete real app tutorials (CLI,
      HTTP, UI, ASM/FFI/WASM).
- [ ] No changes outside `content/en/**`; no temp files.
- [ ] `./scripts/odd.sh validate all` green; conventional-commits (`es`)? commit messages in
      Spanish per project convention, e.g. `feat(content-en): ...`; branch pushed, PR to `dev`,
      report to `t10x`.

## Verificación sugerida

```sh
ls content/en/*.lesson | wc -l   # 16
# validate headers/slugs/links with a quick temporary Python script (/tmp)
./scripts/odd.sh validate all
# validate each bloodrun block with blood test in /tmp/validate-en (outside diff)
```

## Entrega

- Commits atómicos conventional-commits (`es`), p. ej. `feat(content-en): ...`.
- `git push -u origin feat/content-en`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se probó,
  Riesgos) y enlace a tarea/hito.
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`.
  No envíes reportes intermedios salvo bloqueo con evidencia.
