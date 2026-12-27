# Tarea — Motor del playground Blood → WebAssembly

- **Rol**: implementer
- **Rama**: `feat/engine-playground` (base: `dev`)
- **Worktree / panel**: `mb1` / `mb-1`
- **Hito / issue**: `docs/PLAN.md` → `v0.3.0` (base para `v0.1.0`/`v0.3.0`)

## Alcance de archivos

Puedes tocar:
- `engine/**` (paquete `bloody_engine`: `package.blood`, `src/**`, tests)
- `docs/CONTENT.md` **solo** si necesitas precisar el subconjunto §6 sin romper el contrato
  (preferible reportar en el PR; no cambies slugs/enlaces/rutas). Si dudas, no lo toques.

NO toques:
- `app/**`, `web/**`, `content/**`, `docs/CONTRACTS.md`, `docs/DESIGN.md`, `docs/PLAN.md`,
  `docs/QA.md`, `scripts/**`, `odd.config.json`, `workspace.blood`, `.github/**`.

## Contexto

El repositorio es una app web documental en Blood. El playground del navegador ejecutará
código Blood de las lecciones dentro de un Web Worker + WebAssembly aislado. Debes implementar
el motor/intérprete didáctico en Blood y exportarlo a `wasm32-unknown-unknown`.

Lee antes de empezar:
- `AGENTS.md`, `odd.config.json`, `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md` §6 y
  `docs/CONTENT.md` §6.
- La skill de Blood (`/home/poch/.agents/skills/blood/SKILL.md` si está disponible) y
  `blood guide language`, `blood guide std`, `blood guide testing`, `blood guide traps`.
- El scaffold actual en `engine/` (`package.blood`, `src/main.blood`); `scripts/build.sh` ya
  ejecuta `blood build bloody_engine.run --target wasm32-unknown-unknown --emit cdylib -o web/assets/playground.wasm`.

## Requisitos

1. Implementar en `engine/src/` un lexer, parser y evaluador del subconjunto descrito en
   `docs/CONTENT.md` §6:
   - Declaraciones `namespace` (opcional), `[pub] fn nombre(params) -> Tipo { ... }` y
     `test "nombre" { ... }`.
   - Tipos/valores: enteros (`u64`/`i64`/sufijos, `_` en literales), `f64`, `bool`, `str`,
     `()` para retorno vacío. Sin verificación estática completa obligatoria, pero validar
     aridad/tipos básicos y detectar errores con línea/columna aproximada.
   - Sentencias: `let` (mutable, sin `let mut`), asignación y compuestos (`+= -= *= /= %=`),
     `if/else if/else` (sentencia y expresión), `for i in a..b` / `a..=b`, `break`,
     `continue`, `return`, `assert expr`, `dbg(expr)`, llamadas/expresiones.
   - Expresiones: literales con escapes, interpolación `"$name"` / `"${expr}"` y `$$`,
     operadores aritméticos/comparación/lógicos con precedencia y paréntesis, llamadas a
     funciones (incluida recursión), `str.len()`, builtins `dbg`, `std.text.show`,
     `std.num.min`, `std.num.max`, `std.num.clamp`.
   - Comentarios `//`.
2. Límites y seguridad: máximo 250 000 pasos evaluados (estado 2), profundidad de llamadas 256,
   salida máxima 64 KiB, sin pánicos por entrada inválida (errores recuperables, nunca traps
   no controlados en el wasm). Sin imports de host, sin `std.sys.*`, sin `std.Unsafe`, sin FFI
   externa; `caps: []` y `ffi: Ffi { symbols: ["blood_run"] }`.
3. Exportación Wasm exacta (ver `docs/CONTRACTS.md` §6):
   - `@export("blood_run") pub fn run(src: [u8], mut out: [u8]) -> i32` — recibe la fuente y
     un buffer de salida `out` (65540 bytes reservado por el host con `blood_alloc`), escribe
     en `out` los 4 primeros bytes como u32 little-endian con la longitud `N` del texto UTF-8
     y a continuación los `N` bytes de salida; si no cabe, trunca (`out.len() - 4`) y escribe
     la longitud resultante. Devuelve 0 (ok), 1 (error de sintaxis/trap/test fallido) o 2
     (límite de pasos).
   - Sin `blood_result_ptr`/`blood_result_len` ni buffers globales; el estado del intérprete
     vive en la llamada a `run`. Formato de salida legible según `docs/CONTENT.md` §6
     (`dbg: …`, `ok   <test>`, `FAIL <test>: …`, `summary: N passed, M failed`, errores
     `error: …`).
   - Si la memoria del wasm crece, el host relee `memory.buffer` antes de leer `out`.
4. Pruebas significativas en `engine/src/*_tests.blood` (se ejecutan con `blood test engine` o
   `blood test` desde la raíz del worktree):
   - Lexer/parser: literales, interpolación, precedencia, errores de sintaxis con ubicación.
   - Evaluación: funciones, recursión (p. ej. factorial/fibonacci), `if` expresión/sentencia,
     `for` con `..`/`..=`, `break`/`continue`, strings `.len()`, builtins, `assert` pasa/falla,
     `dbg` capturado, múltiples tests, estado devuelto.
   - Límites: presupuesto de pasos (bucle infinito controlado), profundidad de recursión,
     división por cero/errores sin pánico; salida cap.
   - Casos de `docs/CONTENT.md` §6 (incluido el ejemplo válido) y casos inválidos.
   - La suite debe correr en VM/nativo sin depender de red ni host.
5. Verificación Wasm con Node (documenta comandos en el PR y, si quieres, añade un script
   `engine/check-wasm.mjs` dentro de `engine/`):
   - Compilar con `blood build bloody_engine.run --target wasm32-unknown-unknown --emit cdylib -o web/assets/playground.wasm`
     (primero `./scripts/build.sh` o el comando directo).
   - `WebAssembly.Module.imports(mod)` debe ser `[]`.
   - Instanciar con `{}`, llamar `blood_run` usando `blood_alloc`/`blood_free` con varios
     ejemplos válidos, inválidos y de límite; comprobar `ok`/estados y texto de salida.
6. `./scripts/odd.sh validate all` debe quedar en verde en tu worktree (el motor debe compilar
   también en el workspace; si `build.sh` falla por algo ajeno a tu alcance, repórtalo con
   evidencia).

## Criterios de aceptación

- [ ] Motor funcional para todo `docs/CONTENT.md` §6 y salida/estados del contrato.
- [ ] `wasm` compila, tiene cero imports y se ejecuta correctamente desde Node con
      `blood_alloc`/`blood_free`/`blood_run` y buffer `out`.
- [ ] Tests Blood significativos y en verde; `blood lint` sin errores nuevos.
- [ ] Sin cambios fuera de `engine/**` (y, como máximo, precisión de §6 en `docs/CONTENT.md`).
- [ ] Sin temporales, binarios `.wasm` ni secretos en el diff.
- [ ] `./scripts/odd.sh validate all` en verde.
- [ ] Commit(s) conventional-commits (`es`), rama pusheada, PR a `dev`, reporte a `t10x`.

## Verificación sugerida

```sh
blood check
blood test
blood lint
./scripts/odd.sh validate all
blood build bloody_engine.run --target wasm32-unknown-unknown --emit cdylib -o web/assets/playground.wasm
node -e "const fs=require('fs');const m=new WebAssembly.Module(fs.readFileSync('web/assets/playground.wasm'));console.log(WebAssembly.Module.imports(m));"
# + pruebas de ejecución con Node (puedes añadir engine/check-wasm.mjs)
```

## Entrega

- Commits atómicos en conventional-commits (`es`), p. ej. `feat(engine): ...`.
- `git push -u origin feat/engine-playground`.
- PR a `dev` con `gh pr create` y cuerpo detallado (Resumen, Motivación, Cambios, Cómo se
  probó, Riesgos) y enlace a esta tarea/hito.
- Reporte al orquestador: `hc send t10x "resumen breve + URL del PR (o bloqueo concreto)"`.
  No envíes reportes intermedios salvo bloqueo con evidencia.
