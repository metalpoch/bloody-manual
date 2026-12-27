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

test("worker: validateEngine exige el ABI nuevo sin result_ptr/len", () => {
  const exportsOk = {
    memory: {},
    blood_alloc() {},
    blood_free() {},
    blood_run() {}
  };
  assert.equal(worker.OUT_CAP, 65540);
  assert.doesNotThrow(() => worker.validateEngine(exportsOk));
  assert.throws(() => worker.validateEngine({ memory: {} }), /no exporta/);
  assert.throws(() => worker.validateEngine({ ...exportsOk, blood_run: 1 }), /blood_run/);
  assert.ok(!worker.REQUIRED_EXPORTS.includes("blood_result_ptr"));
  assert.ok(!worker.REQUIRED_EXPORTS.includes("blood_result_len"));
});

test("worker: decodeResult lee longitud u32 little-endian y clampa a outCap-4", () => {
  const buffer = new ArrayBuffer(32);
  const bytes = new TextEncoder().encode("hola Blood");
  new DataView(buffer).setUint32(4, bytes.length, true);
  new Uint8Array(buffer, 8, bytes.length).set(bytes);
  assert.equal(worker.decodeResult(buffer, 4, 28), "hola Blood");
  assert.equal(worker.decodeResult(buffer, 4, 4), "");

  const clamped = new ArrayBuffer(16);
  new DataView(clamped).setUint32(4, 100, true);
  new Uint8Array(clamped, 8, 4).set([104, 111, 108, 97]);
  assert.equal(worker.decodeResult(clamped, 4, 8), "hola");

  const zero = new ArrayBuffer(8);
  new DataView(zero).setUint32(0, 0, true);
  assert.equal(worker.decodeResult(zero, 0, 4), "");
  assert.equal(worker.decodeResult(new ArrayBuffer(4), 2, 10), "");
  assert.equal(worker.decodeResult(null, 0, 10), "");
});

test("worker: runWithExports usa blood_run(ptr,len,out,cap), relee memory.buffer y libera", () => {
  const source = 'test "ok" { assert true }';
  const sourceSize = new TextEncoder().encode(source).length;
  const outputText = "ok   ok\nsummary: 1 passed, 0 failed\n";
  const initial = new ArrayBuffer(128);
  const grown = new ArrayBuffer(worker.OUT_CAP * 2 + 256);
  let current = initial;
  let nextPtr = 16;
  const allocCalls = [];
  const freeCalls = [];
  const runCalls = [];

  const exports = {
    memory: {
      get buffer() { return current; }
    },
    blood_alloc(size, align) {
      const ptr = nextPtr;
      allocCalls.push({ ptr, size, align });
      nextPtr += Math.ceil(size / 16) * 16 + 16;
      return ptr;
    },
    blood_free(ptr, size) {
      freeCalls.push([ptr, size]);
    },
    blood_run(srcPtr, srcLen, outPtr, outCap) {
      runCalls.push([srcPtr, srcLen, outPtr, outCap]);
      assert.equal(new TextDecoder().decode(new Uint8Array(current, srcPtr, srcLen)), source);
      const copy = new Uint8Array(grown);
      copy.set(new Uint8Array(current));
      current = grown;
      const output = new TextEncoder().encode(outputText);
      new DataView(current).setUint32(outPtr, output.length, true);
      new Uint8Array(current, outPtr + 4, output.length).set(output);
      return 0;
    }
  };

  const result = worker.runWithExports(exports, source);
  assert.deepEqual(result, { ok: true, output: outputText });
  assert.equal(allocCalls.length, 2);
  assert.equal(allocCalls[0].size, sourceSize);
  assert.equal(allocCalls[1].size, 65540);
  assert.deepEqual(runCalls, [[allocCalls[0].ptr, sourceSize, allocCalls[1].ptr, 65540]]);
  assert.deepEqual(freeCalls, [
    [allocCalls[0].ptr, sourceSize],
    [allocCalls[1].ptr, 65540]
  ]);
});

test("worker: runWithExports marca ok=false para estado 1/2 y libera también si hay trap", () => {
  for (const status of [1, 2]) {
    const buffer = new ArrayBuffer(worker.OUT_CAP + 128);
    let nextPtr = 16;
    const frees = [];
    const exports = {
      memory: { get buffer() { return buffer; } },
      blood_alloc(size) {
        const ptr = nextPtr;
        nextPtr += 16 + Math.ceil(size / 16) * 16;
        return ptr;
      },
      blood_free(ptr) { frees.push(ptr); },
      blood_run(_srcPtr, _srcLen, outPtr) {
        const output = new TextEncoder().encode("error: fallo");
        new DataView(buffer).setUint32(outPtr, output.length, true);
        new Uint8Array(buffer, outPtr + 4, output.length).set(output);
        return status;
      }
    };
    const result = worker.runWithExports(exports, "x");
    assert.equal(result.ok, false);
    assert.equal(result.output, "error: fallo");
    assert.equal(frees.length, 2);
  }

  const buffer = new ArrayBuffer(worker.OUT_CAP + 128);
  let nextPtr = 16;
  const frees = [];
  const exports = {
    memory: { get buffer() { return buffer; } },
    blood_alloc(size) {
      const ptr = nextPtr;
      nextPtr += 16 + Math.ceil(size / 16) * 16;
      return ptr;
    },
    blood_free(ptr) { frees.push(ptr); },
    blood_run() { throw new Error("trap de ejecución"); }
  };
  assert.throws(() => worker.runWithExports(exports, "x"), /trap de ejecución/);
  assert.equal(frees.length, 2);
});

function createFakeDocument(sources) {
  class FakeElement {
    constructor(tag) {
      this.tagName = String(tag).toUpperCase();
      this.parentNode = null;
      this.parentElement = null;
      this.children = [];
      this.attributes = new Map();
      this.listeners = new Map();
      this._classes = new Set();
      this._textContent = "";
      this.value = "";
      this.disabled = false;
      const self = this;
      this.classList = {
        add(...names) { names.forEach((name) => self._classes.add(name)); },
        remove(...names) { names.forEach((name) => self._classes.delete(name)); },
        contains(name) { return self._classes.has(name); },
        toggle(name, force) {
          const active = typeof force === "boolean" ? force : !self._classes.has(name);
          if (active) self._classes.add(name);
          else self._classes.delete(name);
          return active;
        }
      };
    }
    set className(value) {
      this._classes = new Set(String(value || "").split(/\s+/).filter(Boolean));
    }
    get className() {
      return Array.from(this._classes).join(" ");
    }
    set textContent(value) {
      this._textContent = String(value);
    }
    get textContent() {
      return this._textContent;
    }
    setAttribute(name, value) {
      this.attributes.set(name, String(value));
    }
    getAttribute(name) {
      return this.attributes.has(name) ? this.attributes.get(name) : null;
    }
    appendChild(child) {
      this.children.push(child);
      child.parentNode = this;
      child.parentElement = this;
      return child;
    }
    replaceChild(newChild, oldChild) {
      const index = this.children.indexOf(oldChild);
      if (index === -1) throw new Error("oldChild no encontrado");
      oldChild.parentNode = null;
      oldChild.parentElement = null;
      newChild.parentNode = this;
      newChild.parentElement = this;
      this.children[index] = newChild;
      return oldChild;
    }
    closest(selector) {
      if (!selector || selector.charAt(0) !== ".") return null;
      const cls = selector.slice(1);
      let current = this;
      while (current) {
        if (current.classList && current.classList.contains(cls)) return current;
        current = current.parentElement;
      }
      return null;
    }
    addEventListener(type, handler) {
      const list = this.listeners.get(type) || [];
      list.push(handler);
      this.listeners.set(type, list);
    }
    dispatch(type, extra) {
      const event = Object.assign(
        {
          type,
          target: this,
          defaultPrevented: false,
          preventDefault() { this.defaultPrevented = true; }
        },
        extra || {}
      );
      const list = this.listeners.get(type) || [];
      for (const handler of list) handler.call(this, event);
      return event;
    }
  }

  const doc = {
    createElement(tag) { return new FakeElement(tag); }
  };
  doc.body = new FakeElement("body");
  const blocks = sources.map((source) => {
    const pre = doc.createElement("pre");
    const code = doc.createElement("code");
    code.className = "language-bloodrun";
    code.textContent = source;
    pre.appendChild(code);
    doc.body.appendChild(pre);
    return code;
  });
  doc.querySelectorAll = (selector) => selector === "pre > code.language-bloodrun" ? blocks : [];
  return { doc, blocks };
}

function createFakeWindow() {
  const workers = [];
  const timers = new Map();
  let nextTimer = 1;
  class FakeWorker {
    constructor(url) {
      this.url = url;
      this.messages = [];
      this.terminated = false;
      this.onmessage = null;
      this.onerror = null;
      this.onmessageerror = null;
      workers.push(this);
    }
    postMessage(message) { this.messages.push(message); }
    terminate() { this.terminated = true; }
  }
  return {
    WebAssembly: {},
    Worker: FakeWorker,
    workers,
    timers,
    setTimeout(fn, ms) {
      const id = nextTimer;
      nextTimer += 1;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout(id) { timers.delete(id); }
  };
}

test("app: initPlaygrounds aisla handlers y workers por cada bloque bloodrun", () => {
  const sources = [
    'test "uno" { assert true }',
    'test "dos" { assert true }'
  ];
  const { doc } = createFakeDocument(sources);
  const win = createFakeWindow();
  const labels = app.getLabels({
    body: {
      dataset: {
        labelRun: "Run",
        labelRunning: "Running…",
        labelReset: "Reset",
        labelError: "Load error",
        labelTimeout: "Timeout",
        labelLoading: "Loading…",
        labelPlaceholder: "Placeholder"
      }
    }
  });

  const controllers = app.initPlaygrounds(doc, win, labels);
  assert.equal(controllers.length, 2);
  const [first, second] = controllers;
  assert.notEqual(first.root, second.root);
  assert.notEqual(first.runButton, second.runButton);
  assert.equal(first.editor.value, sources[0]);
  assert.equal(second.editor.value, sources[1]);
  assert.equal(win.workers.length, 0);

  first.runButton.dispatch("click");
  assert.equal(win.workers.length, 1);
  const worker1 = win.workers[0];
  assert.deepEqual(worker1.messages, [{ id: 1, type: "run", source: sources[0] }]);
  assert.equal(first.root.classList.contains("is-running"), true);
  assert.equal(first.runButton.disabled, true);
  assert.equal(first.runButton.textContent, "Running…");
  assert.equal(second.root.classList.contains("is-running"), false);
  assert.equal(second.output.textContent, "Placeholder");

  worker1.onmessage({ data: { id: 1, type: "result", ok: true, output: "ok uno" } });
  assert.equal(first.root.classList.contains("is-ok"), true);
  assert.equal(first.output.textContent, "ok uno");
  assert.equal(first.runButton.disabled, false);
  assert.equal(first.runButton.textContent, "Run");
  assert.equal(second.output.textContent, "Placeholder");

  second.runButton.dispatch("click");
  assert.equal(win.workers.length, 2);
  const worker2 = win.workers[1];
  assert.deepEqual(worker2.messages, [{ id: 1, type: "run", source: sources[1] }]);
  assert.equal(second.root.classList.contains("is-running"), true);
  assert.equal(first.root.classList.contains("is-ok"), true);
  assert.equal(first.output.textContent, "ok uno");

  worker2.onmessage({ data: { id: 1, type: "result", ok: false, output: "FAIL dos" } });
  assert.equal(second.root.classList.contains("is-error"), true);
  assert.equal(second.output.textContent, "FAIL dos");
  assert.equal(first.root.classList.contains("is-ok"), true);
  assert.equal(first.output.textContent, "ok uno");

  first.editor.value = "cambiado";
  first.resetButton.dispatch("click");
  assert.equal(first.editor.value, sources[0]);
  assert.equal(first.output.textContent, "Placeholder");
  assert.equal(first.root.classList.contains("is-ok"), false);
  assert.equal(second.output.textContent, "FAIL dos");

  second.editor.value = sources[1] + "\n";
  const keyEvent = second.editor.dispatch("keydown", { key: "Enter", ctrlKey: true });
  assert.equal(keyEvent.defaultPrevented, true);
  assert.equal(worker2.messages.length, 2);
  assert.equal(worker2.messages[1].id, 2);
  assert.equal(worker2.messages[1].source, sources[1] + "\n");
  assert.equal(first.root.classList.contains("is-running"), false);
  assert.equal(second.root.classList.contains("is-running"), true);

  second.resetButton.dispatch("click");
  assert.equal(win.timers.size, 0);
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
  assert.doesNotMatch(workerSource, /blood_result_(ptr|len)/);
});
