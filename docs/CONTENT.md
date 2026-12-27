# Contrato de contenido — bloody-manual

Este documento es la fuente de verdad para el contenido de las lecciones y para el
subconjunto ejecutable del playground. Los agentes de contenido (`content/es` y
`content/en`) y el backend deben respetarlo.

## 1. Archivos y formato

- Un archivo por lección e idioma: `content/es/<slug>.lesson` y `content/en/<slug>.lesson`.
- Codificación UTF-8, sin BOM, final de línea `\n`.
- Cabecera obligatoria delimitada por `---` en la primera línea y otra línea `---`:

```text
---
slug: overview
level: 0
order: 0
minutes: 5
title: Título de la lección
summary: Resumen breve de una línea.
---
# Markdown de la lección
...
```

Reglas de la cabecera:

- Claves exactas: `slug`, `level`, `order`, `minutes`, `title`, `summary`.
- `slug`: minúsculas, `[a-z0-9-]+`, igual al nombre del archivo sin `.lesson` y en ambos idiomas.
- `level`: entero `0..3`; `order`: entero `0..15` según la tabla; `minutes`: entero positivo.
- `title` y `summary`: una sola línea, en el idioma del archivo.
- El cuerpo empieza en la primera línea tras el `---` de cierre y es Markdown GFM (encabezados,
  listas, tablas, código cercado, citas, énfasis, enlaces) con pasos y directivas de medios v2
  (abajo). El HTML crudo se escapa (no usar `<details>`, `<div>`, `<style>`, `<script>` en el
  Markdown).

### 1.1 Pasos (`##`) y directivas de medios v2

- El backend divide el cuerpo en **pasos** por encabezados de segundo nivel `##`. El preámbulo
  anterior al primer `##` se fusiona al inicio del paso 0; cada `##` da título al paso (sin
  `##`). Los `##` dentro de bloques de código cercados no dividen. Si no hay `##`, la lección
  tiene 1 paso titulado con el `title` de la cabecera.
- Cada paso se renderiza como Markdown GFM (`md.to_html_with` con `md.Options.gfm()`, sin
  `unsafe_html`), sustituyendo `{{lang}}` antes de renderizar. La UI muestra solo el paso
  activo (el backend los emite todos en el DOM).
- Directivas de medio (bloques cercados antes del render; el backend los convierte en
  `<figure>`):

````text
```video /assets/media/memory-loop.mp4 /assets/media/memory-poster.jpg
Leyenda opcional localizada
```

```still /assets/media/level-0.jpg
Leyenda opcional localizada
```
````

- `video` requiere dos rutas `/assets/...` (mp4 y póster jpg) y genera
  `<figure class="media media--video" data-reveal>` con `<video autoplay muted loop playsinline
  preload="metadata" poster="...">` y `<figcaption>` si hay leyenda.
- `still` requiere una ruta `/assets/...` (jpg) y genera
  `<figure class="media media--still" data-reveal>` con `<img loading="lazy">` y `<figcaption>`.
- Solo se aceptan rutas que empiecen por `/assets/`; si la ruta no es válida o falta el cierre,
  el bloque se deja como texto/figure de fallback escapado (sin HTML crudo). Los medios reales
  v2 viven en `web/assets/media/` (ver `docs/REDESIGN.md` §7).
- Markdown estándar (`![alt](/assets/media/x.jpg)`) sigue funcionando sin recursos externos.

## 2. Lista fija de lecciones

Mismos `slug`, `level`, `order` y `minutes` en `es` y `en`:

| order | slug | level | minutes | Título ES | Título EN |
|------:|------|------:|--------:|-----------|-----------|
| 0 | `overview` | 0 | 5 | Descubre Blood | Discover Blood |
| 1 | `install` | 0 | 8 | Instalación y primer arranque | Install and first run |
| 2 | `first-program` | 0 | 10 | Tu primer programa | Your first program |
| 3 | `syntax` | 1 | 15 | Sintaxis esencial | Essential syntax |
| 4 | `types` | 1 | 18 | Tipos, structs y enums | Types, structs and enums |
| 5 | `control-flow` | 1 | 12 | Control de flujo | Control flow |
| 6 | `functions` | 1 | 15 | Funciones, métodos y cierres | Functions, methods and closures |
| 7 | `errors-effects` | 1 | 15 | Errores y efectos | Errors and effects |
| 8 | `ownership` | 2 | 18 | Ownership y memoria | Ownership and memory |
| 9 | `stdlib` | 2 | 18 | Librería estándar | Standard library |
| 10 | `exercises` | 2 | 20 | Ejercicios prácticos | Practical exercises |
| 11 | `cli-app` | 3 | 20 | Aplicación real: CLI | Real app: CLI |
| 12 | `web-server` | 3 | 25 | Aplicación real: servidor web | Real app: web server |
| 13 | `desktop-app` | 3 | 20 | Aplicación real: escritorio | Real app: desktop |
| 14 | `asm` | 3 | 20 | Blood hasta el metal: ASM, FFI y WASM | Blood to the metal: ASM, FFI and WASM |
| 15 | `playground` | 3 | 10 | Playground: ejecuta Blood en el navegador | Playground: run Blood in your browser |

Niveles (los nombres visibles los traduce el backend):

- `0` Fundamentos / Foundations: `overview`, `install`, `first-program`.
- `1` Esenciales / Essentials: `syntax`, `types`, `control-flow`, `functions`, `errors-effects`.
- `2` Sistemas / Systems: `ownership`, `stdlib`, `exercises`.
- `3` Aplicaciones / Applications: `cli-app`, `web-server`, `desktop-app`, `asm`, `playground`.

## 3. Enlaces internos y externos

- Enlace interno a otra lección: `[texto](/{{lang}}/<slug>)`. El backend sustituye literales
  `{{lang}}` por `es` o `en` antes de renderizar. Ejemplo: `/{{lang}}/install` → `/es/install`.
- Enlaces internos v2 permitidos: `/{lang}/ruta` (mapa del curso), `/{lang}/lab` (laboratorio;
  usar `/{{lang}}/lab` en el cuerpo) y `/{lang}/<slug>` (lecciones).
- Enlaces permitidos **únicamente** a: `https://blood-lang.org/`,
  `https://github.com/anomalyco/blood`, `https://keiberup.dev/` y
  `https://github.com/metalpoch/bloody-manual`. Cualquier otro enlace externo está prohibido.
- No incluir imágenes externas ni recursos remotos; los medios permitidos son las directivas
  `video`/`still` con rutas locales `/assets/media/...` o Markdown estándar apuntando a
  `/assets/...`. No se permite HTML crudo: solo Markdown y directivas.

## 4. Convenciones de código y ejercicios

- Ejemplos de Blood no ejecutables en el navegador: bloque ` ```blood `.
- Ejemplos ejecutables en el laboratorio: bloque ` ```bloodrun ` (sin espacios tras las
  comillas). Deben cumplir el subconjunto de la sección 6 y ser Blood real válido (se validan con
  `blood test`).
- En las lecciones **no hay editor ni botón Ejecutar inline**: los bloques de código se
  muestran estáticos con Copiar y "Abrir en laboratorio" (la fuente se guarda en
  `localStorage` y navega a `/{lang}/lab`). La ejecución ocurre solo en el laboratorio dedicado.
- Salidas esperadas: bloque ` ```text `; comandos de terminal: ` ```sh `; otros lenguajes:
  ` ```c `, ` ```asm `, etc.
- Cada lección debe tener: objetivo claro al inicio, explicación progresiva, al menos un ejemplo
  de código y una sección de práctica/ejercicio (salvo `overview` y `playground`, que pueden
  integrar la práctica en el texto).
- Los ejemplos deben ser fieles a Blood 0.0.24 y a `blood guide <tema>` / `blood show <símbolo>`
  / `blood map --sig`. No inventar APIs, flags ni sintaxis.
- `exercises` debe incluir 6 ejercicios numerados con objetivo, enunciado, código inicial,
  resultado esperado y una pista; al menos 3 deben ser `bloodrun` ejecutables (con `test` y
  `assert`).
- `cli-app`, `web-server`, `desktop-app` y `asm` deben incluir: `package.blood` mínimo cuando
  aplique, código completo o casi completo, comando de compilación/ejecución y cómo se prueba.
  El código de APIs oficiales (`http`, `ui`, `std`) debe verificarse contra Blood 0.0.24.
  Para `asm`, cubrir: inspección de ASM con `blood profile ... --asm`, IR con `--emit ir`, FFI
  con `extern service`/`Ffi` y compilación WebAssembly (`wasm32-unknown-unknown`). No afirmar
  que Blood tiene sintaxis de asm inline si no existe.
- `playground` debe explicar el sandbox (Web Worker + WebAssembly sin imports, sin FS/red),
  el subconjunto soportado, limitaciones (no sustituye al compilador real) y cómo ejecutar los
  mismos ejemplos localmente con `blood test`.

## 5. Restricciones de seguridad y alcance

- No incluir secretos, credenciales, datos personales ni URLs no permitidas.
- No afirmar que Blood es producción/estable: Blood es **pre-alpha**; crypto/TLS no auditados.
- No prometer funcionalidades que el proyecto no implementa.

## 6. Subconjunto ejecutable del playground (`bloodrun`)

El motor `bloody_engine` se compila a WebAssembly (`wasm32-unknown-unknown`, cero imports de
host). Ejecuta un subconjunto didáctico de Blood. Los ejemplos `bloodrun` DEBEN usar solo esto:

### Estructura

- Comentarios de línea: `// ...`.
- `namespace nombre` opcional (se ignora semánticamente).
- Declaraciones de funciones: `[pub] fn nombre(p1: Tipo, p2: Tipo) -> Tipo { ... }`.
  - Tipos anotados: `u64`, `i64`, `f64`, `bool`, `str` (el motor no exige comprobación
    estática completa; usar tipos consistentes).
  - Recursión permitida (límite de profundidad).
  - Retorno: expresión final (tail) o `return expr` / `return` (vacío → `()`).
- Bloques `test "nombre" { ... }`: el motor ejecuta todos en orden.
  - `assert expr` y `assert a == b` (expresión booleana); si falla, el test falla y se
    informa `FAIL <nombre>: <detalle>`.
  - `dbg(expr)` imprime `dbg: <valor>` en la salida y devuelve `expr`.
  - `dbg("texto")` y `dbg(expr)` con literal/función.
- Sin `struct`, `enum`, `match`, `Option`, `Result`, `Vec`, `Map`, closures, arrays, `linear`,
  `needs`, `fails`, `?`, `??`, `try/catch`, `defer`, `@derive`, `provide`, `std.sys.*`,
  `std.text.join`, `std.json`, ni métodos definidos por el usuario en `bloodrun`.

### Sentencias

- `let nombre = expr` y `let nombre: Tipo = expr` (`let` ya es mutable, no `let mut`).
- Asignación: `nombre = expr`, `nombre += expr`, `-=`, `*=`, `/=`, `%=`.
- Expresión como sentencia (llamada a función, `dbg(...)`, `assert ...`).
- `if cond { ... } else if cond { ... } else { ... }` como sentencia o expresión.
- `for i in a..b { ... }` (exclusivo) y `for i in a..=b { ... }` (inclusivo), con `a`/`b`
  expresiones enteras. `break` y `continue` dentro de bucles `for`.
- `return expr` / `return` dentro de funciones.
- Bloques `{ ... }` de una sola sentencia o multilínea. Sin `;` (no usar punto y coma).

### Expresiones

- Literales: enteros (`0`, `42`, `1_000`, sufijos `u64`/`i64`/`u8`/`i32` opcionales),
  flotantes (`3.14`), booleanos (`true`, `false`), cadenas `"..."` con escapes `\n`, `\t`,
  `\"`, `\\` e interpolación `"$name"` / `"${expr}"` (`$$` escribe `$`).
- Operadores: `+ - * / %`, unario `-` y `!`, comparaciones `== != < <= > >=`, lógicos
  `&& ||`, paréntesis. Precedencia estándar. `%` sobre enteros; `/` división entera para
  enteros (truncada hacia cero) y real para `f64`.
- Llamadas a funciones del archivo; llamadas anidadas.
- `str` y `.len()` (longitud en bytes/UTF-8) sobre cadenas.
- Builtins (firmas reales de Blood):
  - `dbg(x)` (devuelve `x`; imprime `dbg: <valor>`).
  - `std.text.show(x)` → `str` (para enteros, flotantes, bool, str).
  - `std.num.min(a, b)`, `std.num.max(a, b)`, `std.num.clamp(x, lo, hi)` (mismo tipo en
    todos los argumentos; llámalos sin `<T>` explícito).
- La interpolación `"$x"` usa el valor mostrado por `Show`; para números y bool es su texto.
- Sin concatenación `+` de cadenas (usar interpolación).

### Límites y salida (motor)

- El motor Wasm expone `blood_run(src, mut out) -> i32` con buffer de salida de 65540 bytes
  (cabecera u32 little-endian con la longitud + texto UTF-8 truncado/clamp; sin
  `blood_result_ptr`/`blood_result_len`; ver `docs/CONTRACTS.md` §6).
- Límite de pasos: 250 000 sentencias evaluadas (excederlo devuelve estado 2 y un mensaje de
  límite). Profundidad máxima de llamadas: 256. Salida máxima: 64 KiB.
- Un error de sintaxis/semántica devuelve estado 1 y un mensaje con línea/columna aproximada.
- La salida es texto UTF-8 legible:

```text
dbg: 30
ok   suma básica
summary: 1 passed, 0 failed
```

  Para fallos:

```text
FAIL suma básica: assertion failed: suma(2, 3) == 5
summary: 0 passed, 1 failed
```

- Estado devuelto por `blood_run`: `0` si todos los tests pasan y no hay error; `1` si hay
  error de compilación, trap en ejecución o algún test falla; `2` si se excede el presupuesto de
  pasos.

### Ejemplo válido de `bloodrun`

```bloodrun
fn suma(a: u64, b: u64) -> u64 {
    a + b
}

test "suma básica" {
    assert suma(2, 3) == 5
    dbg(suma(10, 20))
    assert "hola".len() == 4
}
```

Debe ser, además, Blood real válido: `blood test` sobre un archivo con ese contenido pasa.
