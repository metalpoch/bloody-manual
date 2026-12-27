import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const app = require("../assets/app.js");
const worker = require("../assets/playground-worker.js");
const assetsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../assets");

test("app: sanitizeProgress tolera JSON inválido y solo conserva booleanos true", () => {
  assert.deepEqual(app.sanitizeProgress("{no es json"), {});
  assert.deepEqual(app.sanitizeProgress(""), {});
  assert.deepEqual(app.sanitizeProgress(null), {});
  assert.deepEqual(app.sanitizeProgress([]), {});
  assert.deepEqual(
    app.sanitizeProgress(JSON.stringify({ syntax: true, install: false, types: 1, overview: "true" })),
    { syntax: true }
  );
  const malicious = JSON.parse('{"__proto__": true, "syntax": true}');
  const clean = app.sanitizeProgress(malicious);
  assert.deepEqual(clean, { syntax: true });
  assert.equal(Object.getPrototypeOf(clean), Object.prototype);
});

test("app: countProgress y progressTotal respetan slugs y total por defecto", () => {
  const slugs = ["overview", "install", "syntax"];
  const state = { overview: true, syntax: true, unknown: true };
  assert.equal(app.countProgress(state, slugs), 2);
  assert.equal(app.countProgress({}, []), 0);
  assert.equal(app.progressTotal(slugs), 3);
  assert.equal(app.progressTotal([]), 16);
  assert.equal(app.progressTotal(["a", "a", "b"]), 3);
});

test("app: buildTocModel limpia títulos, deduplica ids y recorta títulos largos", () => {
  const longTitle = "  Un   título   muy largo  " + "x".repeat(120);
  const model = app.buildTocModel([
    { id: "intro", text: "  Introducción \n rápida ", level: 2 },
    { id: "intro", text: "Duplicado", level: 2 },
    { id: "", text: "Sin id", level: 2 },
    { id: "sub", text: longTitle, level: "3" },
    { id: "ignorado", text: "Nivel 4", level: 4 },
    { id: "h2-num", text: "", level: 2 }
  ]);
  assert.equal(model.length, 3);
  assert.deepEqual(model[0], { id: "intro", text: "Introducción rápida", level: 2 });
  assert.equal(model[1].id, "sub");
  assert.equal(model[1].level, 3);
  assert.ok(model[1].text.length <= 72);
  assert.ok(model[1].text.endsWith("…"));
  assert.deepEqual(model[2], { id: "h2-num", text: "h2-num", level: 2 });
});

test("app: getLabels usa dataset y cae a etiquetas por defecto", () => {
  const doc = {
    body: {
      dataset: {
        labelRun: "Run",
        labelTimeout: "  Timeout  ",
        labelPlaceholder: ""
      }
    }
  };
  const labels = app.getLabels(doc);
  assert.equal(labels.run, "Run");
  assert.equal(labels.timeout, "Timeout");
  assert.equal(labels.reset, "Restablecer");
  assert.equal(labels.placeholder, app.FALLBACK_LABELS.placeholder);
});

test("app: persistencia tolera storage deshabilitado, JSON roto y cuota llena", () => {
  const broken = {
    getItem() { throw new Error("SecurityError"); },
    setItem() { throw new Error("QuotaExceededError"); }
  };
  assert.deepEqual(app.readProgress(broken), {});
  assert.equal(app.writeProgress(broken, { syntax: true }), false);

  const data = new Map();
  const okStorage = {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, value); }
  };
  assert.equal(app.writeProgress(okStorage, { syntax: true, install: false }), true);
  assert.equal(data.get(app.STORAGE_KEY), '{"syntax":true}');
  assert.deepEqual(app.readProgress(okStorage), { syntax: true });

  data.set(app.STORAGE_KEY, "{roto");
  assert.deepEqual(app.readProgress(okStorage), {});
});

test("worker: protocolo result/error y validación de mensajes", async () => {
  const received = [];
  let calls = 0;
  const handle = worker.createMessageHandler(async (source) => {
    calls += 1;
    if (source.includes("falla")) throw new Error("boom");
    return { ok: !source.includes("bad"), output: "dbg: " + source.length };
  });
  const post = (message) => received.push(message);

  handle({ id: 1, type: "run", source: "hola" }, post);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(received[0], { id: 1, type: "result", ok: true, output: "dbg: 4" });

  handle({ id: 2, type: "run", source: "bad" }, post);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(received[1], { id: 2, type: "result", ok: false, output: "dbg: 3" });

  handle({ id: 3, type: "run", source: "falla" }, post);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(received[2].id, 3);
  assert.equal(received[2].type, "error");
  assert.match(received[2].message, /boom/);

  handle({ id: 4, type: "run", source: 123 }, post);
  assert.equal(received[3].type, "error");

  handle({ id: 5, type: "desconocido" }, post);
  assert.equal(received[4].type, "error");

  handle(null, post);
  assert.equal(calls, 3);
});

test("worker: validateEngine y decodeResult", () => {
  const exportsOk = {
    memory: {},
    blood_alloc() {},
    blood_free() {},
    blood_run() {},
    blood_result_ptr() {},
    blood_result_len() {}
  };
  assert.doesNotThrow(() => worker.validateEngine(exportsOk));
  assert.throws(() => worker.validateEngine({ memory: {} }), /no exporta/);
  assert.throws(() => worker.validateEngine({ ...exportsOk, blood_run: 1 }), /blood_run/);

  const bytes = new TextEncoder().encode("hola Blood");
  const buffer = new ArrayBuffer(32);
  new Uint8Array(buffer).set(bytes, 4);
  assert.equal(worker.decodeResult(buffer, 4, bytes.length), "hola Blood");
  assert.equal(worker.decodeResult(buffer, 0, 0), "");
});

test("assets: sin eval, sin scripts inline, sin URLs externas ni @import en CSS/JS", () => {
  const appSource = readFileSync(path.join(assetsDir, "app.js"), "utf8");
  const workerSource = readFileSync(path.join(assetsDir, "playground-worker.js"), "utf8");
  const cssSource = readFileSync(path.join(assetsDir, "styles.css"), "utf8");

  for (const source of [appSource, workerSource]) {
    assert.doesNotMatch(source, /\beval\s*\(/);
    assert.doesNotMatch(source, /\bnew\s+Function\b/);
    assert.doesNotMatch(source, /\binnerHTML\b/);
    assert.doesNotMatch(source, /importScripts\s*\(/);
    assert.doesNotMatch(source, /https?:\/\//);
  }
  assert.doesNotMatch(cssSource, /@import\b/);
  assert.doesNotMatch(cssSource, /url\(\s*["']?https?:/i);
  assert.doesNotMatch(cssSource, /https?:\/\//);
});
