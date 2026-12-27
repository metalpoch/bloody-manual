#!/usr/bin/env node
// Verificación del motor wasm del playground sin navegador ni imports de host.
// Uso: node engine/check-wasm.mjs [ruta/playground.wasm]
import fs from "node:fs";

const path = process.argv[2] ?? "web/assets/playground.wasm";
const bytes = fs.readFileSync(path);
const mod = new WebAssembly.Module(bytes);
const imports = WebAssembly.Module.imports(mod);
if (imports.length !== 0) {
  console.error("FAIL: el wasm tiene imports:", imports);
  process.exit(1);
}
const inst = new WebAssembly.Instance(mod, {});
const e = inst.exports;
if (typeof e.__wasm_call_ctors === "function") e.__wasm_call_ctors();
if (typeof e.blood_run !== "function") {
  console.error("FAIL: falta export blood_run");
  process.exit(1);
}

function run(srcText, outCap = 65540) {
  const enc = new TextEncoder().encode(srcText);
  const srcPtr = e.blood_alloc(Math.max(1, enc.length), 16) >>> 0;
  new Uint8Array(e.memory.buffer, srcPtr, enc.length).set(enc);
  const outPtr = e.blood_alloc(Math.max(4, outCap), 16) >>> 0;
  const rc = e.blood_run(srcPtr, enc.length, outPtr, outCap);
  const u8 = new Uint8Array(e.memory.buffer);
  const n = (u8[outPtr] | (u8[outPtr + 1] << 8) | (u8[outPtr + 2] << 16) | (u8[outPtr + 3] << 24)) >>> 0;
  const out = new TextDecoder().decode(u8.slice(outPtr + 4, outPtr + 4 + n));
  e.blood_free(srcPtr, Math.max(1, enc.length));
  e.blood_free(outPtr, Math.max(4, outCap));
  return { rc, n, out };
}

const checks = [];
function check(name, cond, detail) {
  checks.push({ name, ok: !!cond, detail });
}

const example = `fn suma(a: u64, b: u64) -> u64 {
    a + b
}

test "suma básica" {
    assert suma(2, 3) == 5
    dbg(suma(10, 20))
    assert "hola".len() == 4
}`;
const r1 = run(example);
check("ejemplo válido rc=0", r1.rc === 0, r1);
check("salida esperada", r1.out === "dbg: 30\nok   suma básica\nsummary: 1 passed, 0 failed\n", r1.out);

const recursion = `fn fact(n: u64) -> u64 {
    if n == 0 { 1 } else { n * fact(n - 1) }
}
test "fact" { assert fact(6) == 720 }`;
const r2 = run(recursion);
check("recursión rc=0", r2.rc === 0 && r2.out.includes("ok   fact"), r2);

const badSyntax = `fn f() -> u64 {
    let x =
}`;
const r3 = run(badSyntax);
check("error sintaxis rc=1", r3.rc === 1 && r3.out.startsWith("error: line"), r3);

const badAssert = `test "mal" { assert 1 + 1 == 3 }`;
const r4 = run(badAssert);
check("assert fallido rc=1", r4.rc === 1 && r4.out.includes("FAIL mal: assertion failed") && r4.out.includes("summary: 0 passed, 1 failed"), r4);

const divZero = `test "cero" { let z = 0
    assert 5 / z == 0 }`;
const r5 = run(divZero);
check("división por cero rc=1 sin trap", r5.rc === 1 && r5.out.includes("division by zero"), r5);

const loop = `test "inf" { for i in 0..1000000 { let x = i } }`;
const r6 = run(loop);
check("límite de pasos rc=2", r6.rc === 2 && r6.out.includes("step limit"), r6);

const small = run(example, 12);
check("buffer pequeño trunca", small.rc === 0 && small.n === 8 && small.out === "dbg: 30\n", small);

const tiny = run(example, 2);
check("buffer < 4 no rompe", tiny.rc === 0 && tiny.n === 0 && tiny.out === "", tiny);

let failed = 0;
for (const c of checks) {
  if (c.ok) {
    console.log(`ok   ${c.name}`);
  } else {
    failed += 1;
    console.error(`FAIL ${c.name}`, c.detail);
  }
}
console.log(`summary: ${checks.length - failed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
