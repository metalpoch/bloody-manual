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

/* --------------------------------------------------------------------------
   DOM mínimo para probar la mejora progresiva sin dependencias externas.
   -------------------------------------------------------------------------- */

function matchesCompound(element, compound) {
  if (!element || !element.tagName) return false;
  let rest = String(compound).trim();
  if (!rest) return false;
  const tagMatch = /^[A-Za-z][A-Za-z0-9-]*/.exec(rest);
  if (tagMatch) {
    if (element.tagName.toLowerCase() !== tagMatch[0].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length) {
    if (rest[0] === ".") {
      const m = /^\.([A-Za-z0-9_-]+)/.exec(rest);
      if (!m || !element.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === "#") {
      const m = /^#([A-Za-z0-9_-]+)/.exec(rest);
      if (!m || element.id !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === "[") {
      const m = /^\[([A-Za-z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/.exec(rest);
      if (!m) return false;
      const name = m[1];
      const expected = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
      if (expected === undefined) {
        if (!element.hasAttribute(name)) return false;
      } else if (element.getAttribute(name) !== expected) {
        return false;
      }
      rest = rest.slice(m[0].length);
    } else {
      return false;
    }
  }
  return true;
}

function parseComplexSelector(selector) {
  const raw = String(selector).trim().replace(/\s*>\s*/g, " > ").split(/\s+/).filter(Boolean);
  const parts = [];
  let combinator = null;
  for (const token of raw) {
    if (token === ">") {
      combinator = ">";
      continue;
    }
    parts.push({ compound: token, combinator: parts.length ? combinator || " " : null });
    combinator = null;
  }
  return parts;
}

function parseSelectorGroups(selector) {
  return String(selector).split(",").map((part) => parseComplexSelector(part)).filter((parts) => parts.length);
}

function matchesComplex(element, parts) {
  if (!matchesCompound(element, parts[parts.length - 1].compound)) return false;
  let current = element;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    const combinator = parts[i + 1].combinator;
    if (combinator === ">") {
      current = current.parentElement;
      if (!matchesCompound(current, parts[i].compound)) return false;
    } else {
      let parent = current.parentElement;
      while (parent && !matchesCompound(parent, parts[i].compound)) parent = parent.parentElement;
      if (!parent) return false;
      current = parent;
    }
  }
  return true;
}

function matchesSelector(element, selector) {
  return parseSelectorGroups(selector).some((parts) => matchesComplex(element, parts));
}

function queryAll(root, selector) {
  const groups = parseSelectorGroups(selector);
  const results = [];
  function walk(node) {
    if (!node || !node.children) return;
    for (const child of node.children) {
      if (child.tagName && groups.some((parts) => matchesComplex(child, parts))) results.push(child);
      walk(child);
    }
  }
  walk(root);
  return results;
}

class FakeText {
  constructor(text) {
    this.nodeType = 3;
    this._textContent = String(text);
    this.parentNode = null;
  }
  get textContent() { return this._textContent; }
  set textContent(value) { this._textContent = String(value); }
}

class FakeElement {
  constructor(tag, doc) {
    this.tagName = String(tag).toUpperCase();
    this.nodeType = 1;
    this.ownerDocument = doc;
    this.parentNode = null;
    this.parentElement = null;
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this._classes = new Set();
    this._textContent = "";
    this._hidden = false;
    this._dataset = null;
    this.value = "";
    this.disabled = false;
    this.spellcheck = true;
    this.type = "";
    this.href = "";
    this.scrollTop = 0;
    this.scrollLeft = 0;
    this.scrolledIntoView = 0;
    this.focused = false;
    this.id = "";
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
  get className() { return Array.from(this._classes).join(" "); }
  set className(value) {
    this._classes = new Set(String(value || "").split(/\s+/).filter(Boolean));
  }
  get textContent() {
    if (!this.children.length) return this._textContent;
    return this._textContent + this.children.map((child) => child.textContent).join("");
  }
  set textContent(value) {
    this.children.forEach((child) => { child.parentNode = null; });
    this.children = [];
    this._textContent = String(value === null || typeof value === "undefined" ? "" : value);
  }
  get hidden() { return this._hidden; }
  set hidden(value) {
    this._hidden = Boolean(value);
    if (this._hidden) this.attributes.set("hidden", "");
    else this.attributes.delete("hidden");
  }
  get dataset() {
    if (!this._dataset) {
      const self = this;
      this._dataset = new Proxy({}, {
        get(_target, prop) {
          if (typeof prop !== "string") return undefined;
          const attr = "data-" + prop.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
          return self.attributes.has(attr) ? self.attributes.get(attr) : undefined;
        },
        set(_target, prop, value) {
          const attr = "data-" + String(prop).replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
          self.attributes.set(attr, String(value));
          return true;
        }
      });
    }
    return this._dataset;
  }
  setAttribute(name, value) {
    const key = String(name);
    const val = String(value);
    this.attributes.set(key, val);
    if (key === "hidden") this._hidden = true;
    if (key === "id") this.id = val;
    if (key === "href") this.href = val;
  }
  getAttribute(name) {
    const key = String(name);
    return this.attributes.has(key) ? this.attributes.get(key) : null;
  }
  hasAttribute(name) { return this.attributes.has(String(name)); }
  removeAttribute(name) {
    const key = String(name);
    this.attributes.delete(key);
    if (key === "hidden") this._hidden = false;
  }
  appendChild(child) {
    if (!child) return child;
    if (child.parentNode && child.parentNode.children) {
      const idx = child.parentNode.children.indexOf(child);
      if (idx !== -1) child.parentNode.children.splice(idx, 1);
    }
    this.children.push(child);
    child.parentNode = this;
    child.parentElement = this;
    return child;
  }
  insertBefore(child, reference) {
    if (!reference) return this.appendChild(child);
    if (child.parentNode && child.parentNode.children) {
      const oldIdx = child.parentNode.children.indexOf(child);
      if (oldIdx !== -1) child.parentNode.children.splice(oldIdx, 1);
    }
    const idx = this.children.indexOf(reference);
    if (idx === -1) return this.appendChild(child);
    this.children.splice(idx, 0, child);
    child.parentNode = this;
    child.parentElement = this;
    return child;
  }
  removeChild(child) {
    const idx = this.children.indexOf(child);
    if (idx !== -1) {
      this.children.splice(idx, 1);
      child.parentNode = null;
      child.parentElement = null;
    }
    return child;
  }
  replaceChild(newChild, oldChild) {
    const idx = this.children.indexOf(oldChild);
    if (idx === -1) throw new Error("oldChild no encontrado");
    oldChild.parentNode = null;
    oldChild.parentElement = null;
    newChild.parentNode = this;
    newChild.parentElement = this;
    this.children[idx] = newChild;
    return oldChild;
  }
  matches(selector) { return matchesSelector(this, selector); }
  closest(selector) {
    let current = this;
    while (current && current.tagName) {
      if (matchesSelector(current, selector)) return current;
      current = current.parentElement;
    }
    return null;
  }
  querySelectorAll(selector) { return queryAll(this, selector); }
  querySelector(selector) { return queryAll(this, selector)[0] || null; }
  addEventListener(type, handler) {
    const list = this.listeners.get(type) || [];
    list.push(handler);
    this.listeners.set(type, list);
  }
  dispatch(type, extra) {
    const event = Object.assign({
      type,
      target: this,
      defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; }
    }, extra || {});
    const list = this.listeners.get(type) || [];
    for (const handler of list.slice()) handler.call(this, event);
    return event;
  }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolledIntoView += 1; }
  select() { this.selected = true; }
}

function createFakeDocument(options = {}) {
  const doc = {
    title: options.title || "Bloody Manual",
    readyState: "complete",
    createdTags: [],
    listeners: new Map(),
    createElement(tag) {
      this.createdTags.push(String(tag).toLowerCase());
      return new FakeElement(tag, this);
    },
    createTextNode(text) { return new FakeText(text); },
    createRange() {
      return { selectNodeContents(node) { this.node = node; } };
    },
    execCommand() { return false; },
    addEventListener(type, handler) {
      const list = this.listeners.get(type) || [];
      list.push(handler);
      this.listeners.set(type, list);
    },
    dispatch(type, extra) {
      const event = Object.assign({
        type,
        target: this,
        defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; }
      }, extra || {});
      const list = this.listeners.get(type) || [];
      for (const handler of list.slice()) handler.call(this, event);
      return event;
    }
  };
  doc.documentElement = new FakeElement("html", doc);
  doc.documentElement.dataset.lang = options.lang || "es";
  if (options.page) doc.documentElement.dataset.page = options.page;
  if (options.slug) doc.documentElement.dataset.slug = options.slug;
  doc.body = new FakeElement("body", doc);
  doc.documentElement.appendChild(doc.body);
  doc.querySelectorAll = (selector) => queryAll(doc.documentElement, selector);
  doc.querySelector = (selector) => queryAll(doc.documentElement, selector)[0] || null;
  doc.getElementById = (id) => queryAll(doc.documentElement, "#" + id)[0] || null;
  return doc;
}

function makeElement(doc, tag, options = {}) {
  const element = doc.createElement(tag);
  if (options.className) element.className = options.className;
  if (options.text !== undefined) element.textContent = options.text;
  if (options.attrs) {
    for (const [name, value] of Object.entries(options.attrs)) element.setAttribute(name, value);
  }
  if (options.dataset) {
    for (const [name, value] of Object.entries(options.dataset)) element.dataset[name] = value;
  }
  return element;
}

function createMapStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); }
  };
}

function createFakeWindow(options = {}) {
  const workers = [];
  const timers = new Map();
  const clipboardWrites = [];
  let timerSeq = 1;
  const storage = options.storage || createMapStorage();
  const initialUrl = new URL(options.href || "http://localhost/es/");
  const location = {
    href: initialUrl.href,
    pathname: initialUrl.pathname,
    search: initialUrl.search,
    hash: initialUrl.hash
  };
  const historyCalls = [];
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
  const win = {
    document: options.document,
    localStorage: options.storageDisabled ? null : storage,
    location,
    history: {
      replaceState(_state, _title, url) {
        historyCalls.push(url);
        try {
          const next = new URL(url, location.href);
          location.href = next.href;
          location.pathname = next.pathname;
          location.search = next.search;
          location.hash = next.hash;
        } catch (_err) {
          /* ignora */
        }
      }
    },
    historyCalls,
    navigator: {
      clipboard: options.noClipboard ? undefined : {
        writeText(text) {
          clipboardWrites.push(String(text));
          return Promise.resolve();
        }
      }
    },
    clipboardWrites,
    WebAssembly: options.noWasm ? undefined : {},
    Worker: options.noWorker ? undefined : FakeWorker,
    workers,
    timers,
    setTimeout(fn, ms) {
      const id = timerSeq;
      timerSeq += 1;
      timers.set(id, { fn, ms });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    matchMedia(query) {
      const matches = String(query).includes("prefers-reduced-motion")
        ? Boolean(options.reducedMotion)
        : String(query).includes("max-width")
          ? Boolean(options.mobile)
          : false;
      return {
        query,
        matches,
        addEventListener() {},
        addListener() {}
      };
    },
    getSelection() {
      return { removeAllRanges() {}, addRange(range) { this.range = range; } };
    },
    runNextTimer() {
      const entry = timers.entries().next();
      if (entry.done) return false;
      timers.delete(entry.value[0]);
      entry.value[1].fn();
      return true;
    }
  };
  if (options.reducedMotion !== undefined || options.mobile !== undefined) {
    win.matchMedia = win.matchMedia.bind(win);
  }
  if (options.presetsData !== undefined) {
    win.fetch = function () {
      return Promise.resolve({
        ok: true,
        status: 200,
        json() { return Promise.resolve(options.presetsData); }
      });
    };
  }
  if (options.fetchFail) {
    win.fetch = function () { return Promise.resolve({ ok: false, status: 500, json() { return Promise.resolve(null); } }); };
  }
  return win;
}

const flushMicrotasks = () => new Promise((resolve) => setImmediate(resolve));

/* --------------------------------------------------------------------------
   Pruebas de app v2
   -------------------------------------------------------------------------- */

test("app v2: labels mapea data-label-* con guiones bajos y cae a fallbacks", () => {
  const doc = createFakeDocument();
  doc.body.dataset.labelRun = "Run";
  doc.body.dataset.labelOpen_lab = "Open in lab";
  doc.body.dataset.labelLab_status_ready = "Ready";
  doc.body.dataset.labelLab_status_error = "  Broken  ";
  const labels = app.getLabels(doc);
  assert.equal(labels.run, "Run");
  assert.equal(labels.open_lab, "Open in lab");
  assert.equal(labels.lab_status_ready, "Ready");
  assert.equal(labels.lab_status_error, "Broken");
  assert.equal(labels.reset, "Reiniciar");
  assert.equal(labels.lab_file, "ejemplo.blood");
  assert.ok(labels.open_lab);
});

test("app v2: progreso sanitiza secciones/pasos, tolera JSON roto y cuota", () => {
  assert.deepEqual(app.sanitizeProgress("{roto"), { sections: {}, steps: {} });
  assert.deepEqual(app.sanitizeProgress(""), { sections: {}, steps: {} });
  assert.deepEqual(app.sanitizeProgress(null), { sections: {}, steps: {} });
  assert.deepEqual(app.sanitizeProgress([]), { sections: {}, steps: {} });

  const raw = JSON.parse('{"sections":{"syntax":true,"install":false,"__proto__":true},"steps":{"syntax":3,"install":"2","bad":-1,"big":1000}}');
  const clean = app.sanitizeProgress(raw);
  assert.deepEqual(clean, { sections: { syntax: true }, steps: { syntax: 3, big: 999 } });
  assert.equal(Object.getPrototypeOf(clean.sections), Object.prototype);

  const state1 = app.setStepProgress(clean, "install", 2);
  const state2 = app.markSectionComplete(state1, "install");
  assert.equal(state2.steps.install, 2);
  assert.equal(state2.sections.install, true);
  assert.equal(state1.sections.install, undefined);

  const storage = createMapStorage();
  assert.equal(app.writeProgress(storage, { sections: { syntax: true }, steps: { syntax: 4 } }), true);
  assert.equal(storage.data.get(app.PROGRESS_KEY), '{"sections":{"syntax":true},"steps":{"syntax":4}}');
  assert.deepEqual(app.readProgress(storage), { sections: { syntax: true }, steps: { syntax: 4 } });

  storage.data.set(app.PROGRESS_KEY, "{roto");
  assert.deepEqual(app.readProgress(storage), { sections: {}, steps: {} });

  const broken = {
    getItem() { throw new Error("SecurityError"); },
    setItem() { throw new Error("QuotaExceededError"); }
  };
  assert.deepEqual(app.readProgress(broken), { sections: {}, steps: {} });
  assert.equal(app.writeProgress(broken, { sections: { a: true }, steps: {} }), false);
  assert.deepEqual(app.readProgress(null), { sections: {}, steps: {} });
});

test("app v2: borrador de laboratorio se valida y persiste con tolerancia a fallos", () => {
  assert.equal(app.sanitizeLabDraft(""), null);
  assert.equal(app.sanitizeLabDraft("{roto"), null);
  assert.equal(app.sanitizeLabDraft({ title: "x" }), null);
  assert.deepEqual(app.sanitizeLabDraft({ code: "fn a() {}", title: 7, lang: "ES" }), {
    code: "fn a() {}",
    title: "",
    lang: "es"
  });
  assert.deepEqual(app.sanitizeLabDraft({ code: "fn a() {}", title: "x", lang: "blood" }), {
    code: "fn a() {}",
    title: "x",
    lang: ""
  });

  const storage = createMapStorage();
  assert.equal(app.writeLabDraft(storage, { code: "test \"x\" {}", title: "Sintaxis", lang: "en" }), true);
  assert.equal(
    storage.data.get(app.LAB_DRAFT_KEY),
    '{"code":"test \\"x\\" {}","title":"Sintaxis","lang":"en"}'
  );
  assert.deepEqual(app.readLabDraft(storage), {
    code: 'test "x" {}',
    title: "Sintaxis",
    lang: "en"
  });
  storage.data.set(app.LAB_DRAFT_KEY, "{roto");
  assert.equal(app.readLabDraft(storage), null);
  const broken = {
    getItem() { throw new Error("SecurityError"); },
    setItem() { throw new Error("QuotaExceededError"); }
  };
  assert.equal(app.readLabDraft(broken), null);
  assert.equal(app.writeLabDraft(broken, { code: "x" }), false);
});

test("app v2: lab-presets.json tiene 6+ retos bilingües válidos y parsePresets filtra", () => {
  const file = readFileSync(path.join(assetsDir, "lab-presets.json"), "utf8");
  const presets = app.parsePresets(file);
  assert.ok(presets.length >= 6);
  const ids = new Set();
  for (const preset of presets) {
    assert.ok(preset.id);
    assert.equal(ids.has(preset.id), false);
    ids.add(preset.id);
    assert.ok(preset.title.es.length > 0);
    assert.ok(preset.title.en.length > 0);
    assert.ok(preset.level >= 0 && preset.level <= 3);
    assert.match(preset.code, /test\s+"/);
    assert.doesNotMatch(preset.code, /\b(let mut|struct |enum |match |Option|Result|Vec|std\.sys)\b/);
  }
  assert.ok(presets.some((p) => p.code.includes("for i in")));
  assert.ok(presets.some((p) => p.code.includes("fn ") && p.code.includes("assert")));
  assert.equal(app.localizedPresetTitle(presets[0], "es"), presets[0].title.es);
  assert.equal(app.localizedPresetTitle(presets[0], "en"), presets[0].title.en);

  const filtered = app.parsePresets([
    { id: "a", title: { es: "A", en: "A!" }, level: 9, code: "x" },
    { id: "a", title: { es: "dup" }, level: 0, code: "y" },
    { id: "", title: { es: "sin id" }, level: 0, code: "z" },
    { id: "b", title: { es: "B" }, level: -2, code: "q" },
    { id: "c", title: { es: "C" }, level: 1, code: 123 }
  ]);
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].level, 3);
  assert.equal(filtered[0].title.en, "A!");
  assert.equal(filtered[1].level, 0);
  assert.equal(filtered[1].title.en, "B");
  assert.deepEqual(app.parsePresets("{roto"), []);
  assert.deepEqual(app.parsePresets(null), []);
});

test("app v2: utilidades de pasos, líneas y gutter", () => {
  assert.equal(app.resolveInitialStep("?paso=2", "", 3), 1);
  assert.equal(app.resolveInitialStep("?paso=99", "", 3), 2);
  assert.equal(app.resolveInitialStep("?paso=0", "", 3), 0);
  assert.equal(app.resolveInitialStep("", "", 3), 0);
  assert.equal(app.resolveInitialStep("", "#paso-3", 5), 2);
  assert.equal(app.resolveInitialStep("?paso=abc", "#paso-2", 5), 1);
  assert.equal(app.resolveInitialStep("?paso=2", "", 1), 0);
  assert.equal(app.formatStepNumber(1), "01");
  assert.equal(app.formatStepNumber(12), "12");
  assert.equal(app.formatStepNumber(123), "123");
  assert.equal(app.countLines(""), 1);
  assert.equal(app.countLines("a\nb"), 2);
  assert.equal(app.buildGutterText(3), "1\n2\n3");
  assert.equal(app.getSiteLang({ documentElement: { dataset: { lang: "en" } }, body: { dataset: {} } }), "en");
  assert.equal(app.getSiteLang({ documentElement: { dataset: {} }, body: { dataset: { lang: "ES" } } }), "es");
});

test("app v2: tokenizeBlood conserva el texto y clasifica keywords, tipos, strings, números y comentarios", () => {
  const source = 'fn suma(a: u64) -> u64 { // comentario\n    let x = 42\n    assert "hola $x" == "hola"\n    dbg(suma(1, 2))\n}';
  const tokens = app.tokenizeBlood(source);
  assert.equal(tokens.map((t) => t.text).join(""), source);
  assert.ok(tokens.some((t) => t.type === "keyword" && t.text === "fn"));
  assert.ok(tokens.some((t) => t.type === "function" && t.text === "suma"));
  assert.ok(tokens.some((t) => t.type === "type" && t.text === "u64"));
  assert.ok(tokens.some((t) => t.type === "number" && t.text === "42"));
  assert.ok(tokens.some((t) => t.type === "string" && t.text === '"hola $x"'));
  assert.ok(tokens.some((t) => t.type === "comment" && t.text === "// comentario"));
  assert.ok(tokens.some((t) => t.type === "operator" && t.text === "->".slice(0, 1)));

  const html = '<script>alert(1)</script> "x" // c';
  const doc = createFakeDocument();
  const target = doc.createElement("code");
  app.renderBloodHighlight(doc, target, app.tokenizeBlood(html));
  assert.equal(target.textContent, html);
  assert.equal(target.querySelector("script"), null);
  assert.ok(target.children.length > 0);
});

test("app v2: tokenizeBlood reconoce atributos @, Package, chars y colores hex sin perder texto", () => {
  const source = '@derive(Copy, Eq, Show)\nPackage { name: "hola" }\nfn f(x: u64) -> u64 {\n  // comentario\n  let color = #dc1f3a\n  let c = \'a\'\n  let s = "hola $x"\n  42\n}';
  const tokens = app.tokenizeBlood(source);
  assert.equal(tokens.map((t) => t.text).join(""), source);
  assert.ok(tokens.some((t) => t.type === "keyword" && t.text === "@derive"));
  assert.ok(tokens.some((t) => t.type === "type" && t.text === "Package"));
  assert.ok(tokens.some((t) => t.type === "keyword" && t.text === "fn"));
  assert.ok(tokens.some((t) => t.type === "function" && t.text === "f"));
  assert.ok(tokens.some((t) => t.type === "type" && t.text === "u64"));
  assert.ok(tokens.some((t) => t.type === "comment" && t.text === "// comentario"));
  assert.ok(tokens.some((t) => t.type === "number" && t.text === "#dc1f3a"));
  assert.ok(tokens.some((t) => t.type === "string" && t.text === "'a'"));
  assert.ok(tokens.some((t) => t.type === "string" && t.text === '"hola $x"'));
  assert.ok(tokens.some((t) => t.type === "number" && t.text === "42"));
});

test("app v2: tokenizadores Go/shell/C/JS/ASM/JSON son lossless y clasifican", () => {
  const goSource = 'package main\n\nimport "fmt"\n\n// comentario\n/* bloque */\ntype Tarea struct {\n    ID int64\n}\n\nfunc main() {\n    raw := `hola\\nmundo`\n    r := \'a\'\n    fmt.Println(raw, r, 42)\n}';
  const go = app.tokenizeGo(goSource);
  assert.equal(go.map((t) => t.text).join(""), goSource);
  assert.ok(go.some((t) => t.type === "keyword" && t.text === "package"));
  assert.ok(go.some((t) => t.type === "keyword" && t.text === "func"));
  assert.ok(go.some((t) => t.type === "keyword" && t.text === "type"));
  assert.ok(go.some((t) => t.type === "function" && t.text === "main"));
  assert.ok(go.some((t) => t.type === "type" && t.text === "int64"));
  assert.ok(go.some((t) => t.type === "type" && t.text === "Tarea"));
  assert.ok(go.some((t) => t.type === "string" && t.text === '"fmt"'));
  assert.ok(go.some((t) => t.type === "string" && t.text === "`hola\\nmundo`"));
  assert.ok(go.some((t) => t.type === "string" && t.text === "'a'"));
  assert.ok(go.some((t) => t.type === "comment" && t.text === "// comentario"));
  assert.ok(go.some((t) => t.type === "comment" && t.text === "/* bloque */"));
  assert.ok(go.some((t) => t.type === "number" && t.text === "42"));
  assert.ok(go.some((t) => t.type === "function" && t.text === "Println"));

  const shSource = '#!/bin/sh\n# comentario\nexport PATH="$HOME/.blood/bin:$PATH"\nblood toolchain install 0.0.24 --verbose\nif [ -f file ]; then\n  echo $PATH | grep -q ok\nfi';
  const sh = app.tokenizeShell(shSource);
  assert.equal(sh.map((t) => t.text).join(""), shSource);
  assert.ok(sh.some((t) => t.type === "comment" && t.text === "#!/bin/sh"));
  assert.ok(sh.some((t) => t.type === "comment" && t.text === "# comentario"));
  assert.ok(sh.some((t) => t.type === "keyword" && t.text === "export"));
  assert.ok(sh.some((t) => t.type === "keyword" && t.text === "if"));
  assert.ok(sh.some((t) => t.type === "keyword" && t.text === "then"));
  assert.ok(sh.some((t) => t.type === "keyword" && t.text === "fi"));
  assert.ok(sh.some((t) => t.type === "function" && t.text === "blood"));
  assert.ok(sh.some((t) => t.type === "function" && t.text === "echo"));
  assert.ok(sh.some((t) => t.type === "function" && t.text === "grep"));
  assert.ok(sh.some((t) => t.type === "string" && t.text === '"$HOME/.blood/bin:$PATH"'));
  assert.ok(sh.some((t) => t.type === "number" && t.text === "0.0.24"));
  assert.ok(sh.some((t) => t.type === "type" && t.text === "--verbose"));
  assert.ok(sh.some((t) => t.type === "type" && t.text === "$PATH"));
  assert.ok(sh.some((t) => t.type === "type" && t.text === "-q"));

  const cSource = '#include <stdio.h>\nint main(void) {\n  // hola\n  printf("hola %d", 42);\n  return 0;\n}';
  const c = app.tokenizeC(cSource);
  assert.equal(c.map((t) => t.text).join(""), cSource);
  assert.ok(c.some((t) => t.type === "keyword" && t.text === "#include"));
  assert.ok(c.some((t) => t.type === "type" && t.text === "int"));
  assert.ok(c.some((t) => t.type === "type" && t.text === "void"));
  assert.ok(c.some((t) => t.type === "function" && t.text === "main"));
  assert.ok(c.some((t) => t.type === "comment" && t.text === "// hola"));
  assert.ok(c.some((t) => t.type === "string" && t.text === '"hola %d"'));
  assert.ok(c.some((t) => t.type === "number" && t.text === "42"));
  assert.ok(c.some((t) => t.type === "keyword" && t.text === "return"));

  const jsSource = 'const x = 42; // hola\nfunction greet(name) { return `hola ${name}`; }';
  const js = app.tokenizeJs(jsSource);
  assert.equal(js.map((t) => t.text).join(""), jsSource);
  assert.ok(js.some((t) => t.type === "keyword" && t.text === "const"));
  assert.ok(js.some((t) => t.type === "keyword" && t.text === "function"));
  assert.ok(js.some((t) => t.type === "keyword" && t.text === "return"));
  assert.ok(js.some((t) => t.type === "function" && t.text === "greet"));
  assert.ok(js.some((t) => t.type === "string" && t.text === "`hola ${name}`"));
  assert.ok(js.some((t) => t.type === "comment" && t.text === "// hola"));
  assert.ok(js.some((t) => t.type === "number" && t.text === "42"));

  const asmSource = '; comentario\n.global _start\n_start:\n  mov rax, 60\n  mov rdi, 0\n  syscall\nmsg: .asciz "hola"';
  const asm = app.tokenizeAsm(asmSource);
  assert.equal(asm.map((t) => t.text).join(""), asmSource);
  assert.ok(asm.some((t) => t.type === "comment" && t.text === "; comentario"));
  assert.ok(asm.some((t) => t.type === "keyword" && t.text === ".global"));
  assert.ok(asm.some((t) => t.type === "function" && t.text === "_start:"));
  assert.ok(asm.some((t) => t.type === "function" && t.text === "msg:"));
  assert.ok(asm.some((t) => t.type === "keyword" && t.text === "mov"));
  assert.ok(asm.some((t) => t.type === "keyword" && t.text === "syscall"));
  assert.ok(asm.some((t) => t.type === "type" && t.text === "rax"));
  assert.ok(asm.some((t) => t.type === "type" && t.text === "rdi"));
  assert.ok(asm.some((t) => t.type === "number" && t.text === "60"));
  assert.ok(asm.some((t) => t.type === "string" && t.text === '"hola"'));

  const jsonSource = '{"ok": true, "n": 42, "name": "blood", "items": [1, 2]}';
  const json = app.tokenizeJson(jsonSource);
  assert.equal(json.map((t) => t.text).join(""), jsonSource);
  assert.ok(json.some((t) => t.type === "string" && t.text === '"blood"'));
  assert.ok(json.some((t) => t.type === "number" && t.text === "42"));
  assert.ok(json.some((t) => t.type === "keyword" && t.text === "true"));
  assert.equal(app.tokenizeByLang("text", "hola"), null);
  assert.equal(app.tokenizeByLang("plain", "hola"), null);
});

test("app v2: enhanceCodeBlock resalta lenguajes, deja text plano y conserva source exacto", async () => {
  const storage = createMapStorage();
  const doc = createFakeDocument({ page: "lesson", slug: "syntax", lang: "es", title: "Sintaxis · Bloody Manual" });
  const win = createFakeWindow({ storage });
  doc.body.appendChild(makeElement(doc, "p", { className: "stage__lesson-title", text: "Sintaxis esencial" }));
  const blocks = [
    ["blood", '@derive(Copy)\npub fn suma(a: u64) -> u64 {\n    // comentario\n    let x = "hola"\n}'],
    ["bloodrun", 'test "x" {\n    assert suma(2, 3) == 5\n}'],
    ["go", 'package main\n\nfunc main() {\n    // hola\n    println("hi", 42)\n}'],
    ["sh", '#!/bin/sh\nblood --version # comentario\n'],
    ["c", '#include <stdio.h>\nint main(void) { return 0; }\n'],
    ["asm", '; comentario\n_start:\n  mov rax, 60\n  syscall\n'],
    ["json", '{"ok": true, "n": 42, "name": "blood"}'],
    ["text", 'hola   mundo\n  sin resaltar\n']
  ];
  const sources = {};
  for (const [lang, source] of blocks) {
    sources[lang] = source;
    const pre = doc.createElement("pre");
    const code = makeElement(doc, "code", { className: "language-" + lang, text: source });
    pre.appendChild(code);
    doc.body.appendChild(pre);
  }
  const beforeTextareas = doc.createdTags.filter((tag) => tag === "textarea").length;
  const controllers = app.initCodeBlocks(doc, win, app.getLabels(doc));
  assert.equal(controllers.length, blocks.length);
  assert.equal(doc.createdTags.filter((tag) => tag === "textarea").length, beforeTextareas);
  for (let i = 0; i < blocks.length; i += 1) {
    const [lang, source] = blocks[i];
    const controller = controllers[i];
    assert.equal(controller.code.textContent, source, "source exacto tras resaltar: " + lang);
    const spans = controller.code.querySelectorAll("span.tok");
    if (lang === "text") {
      assert.equal(spans.length, 0, "text/plain no debe resaltarse");
    } else {
      assert.ok(spans.length > 0, "debe resaltar " + lang);
    }
  }
  const byLang = {};
  for (let i = 0; i < blocks.length; i += 1) byLang[blocks[i][0]] = controllers[i];
  assert.ok(byLang.blood.code.querySelector("span.tok--keyword"));
  assert.ok(byLang.blood.code.querySelector("span.tok--function"));
  assert.ok(byLang.blood.code.querySelector("span.tok--type"));
  assert.ok(byLang.blood.code.querySelector("span.tok--string"));
  assert.ok(byLang.blood.code.querySelector("span.tok--comment"));
  assert.ok(byLang.go.code.querySelector("span.tok--keyword"));
  assert.ok(byLang.go.code.querySelector("span.tok--comment"));
  assert.ok(byLang.sh.code.querySelector("span.tok--function"));
  assert.ok(byLang.c.code.querySelector("span.tok--function"));
  assert.ok(byLang.asm.code.querySelector("span.tok--type"));
  assert.ok(byLang.json.code.querySelector("span.tok--keyword"));

  byLang.go.copyButton.dispatch("click");
  await flushMicrotasks();
  assert.deepEqual(win.clipboardWrites, [sources.go]);
  win.runNextTimer();
  byLang.blood.labLink.dispatch("click");
  assert.deepEqual(app.readLabDraft(storage), {
    code: sources.blood,
    title: "Sintaxis esencial",
    lang: "es"
  });
  assert.equal(byLang.go.labLink, null);
  assert.equal(byLang.text.labLink, null);
});

test("app v2: stage player activa pasos, navega, teclado, URL y guarda progreso v2", () => {
  const storage = createMapStorage();
  const doc = createFakeDocument({ page: "lesson", slug: "syntax", lang: "es", title: "Sintaxis · Bloody Manual" });
  const win = createFakeWindow({ href: "http://localhost/es/syntax?paso=2", storage });
  const head = makeElement(doc, "header", { className: "stage__head" });
  const stepsWrap = makeElement(doc, "div", { dataset: { steps: "" } });
  const steps = [];
  for (let i = 0; i < 3; i += 1) {
    const step = makeElement(doc, "section", {
      className: "step",
      attrs: { "data-step": String(i), "data-step-title": "Paso " + (i + 1) }
    });
    if (i === 0) step.setAttribute("data-active", "");
    else step.hidden = true;
    steps.push(step);
    stepsWrap.appendChild(step);
  }
  doc.body.appendChild(head);
  doc.body.appendChild(stepsWrap);
  const rail = makeElement(doc, "aside", { className: "stage__rail" });
  const links = [];
  for (let i = 0; i < 3; i += 1) {
    const li = doc.createElement("li");
    const btn = makeElement(doc, "button", {
      className: "step-link",
      attrs: { type: "button", "data-step-goto": String(i) },
      text: "Paso " + (i + 1)
    });
    li.appendChild(btn);
    rail.appendChild(li);
    links.push(btn);
  }
  const prev = makeElement(doc, "button", { attrs: { "data-step-prev": "" } });
  const next = makeElement(doc, "button", { attrs: { "data-step-next": "" } });
  const finish = makeElement(doc, "a", { attrs: { "data-step-finish": "", href: "/es/types" } });
  finish.hidden = true;
  const now = makeElement(doc, "span", { attrs: { "data-step-now": "" } });
  const total = makeElement(doc, "span", { attrs: { "data-step-total": "" } });
  const progress = makeElement(doc, "progress", { attrs: { "data-step-progress": "", max: "3", value: "1" } });
  doc.body.appendChild(rail);
  doc.body.appendChild(prev);
  doc.body.appendChild(next);
  doc.body.appendChild(finish);
  doc.body.appendChild(now);
  doc.body.appendChild(total);
  doc.body.appendChild(progress);

  const controller = app.initStage(doc, win, app.getLabels(doc));
  assert.ok(controller);
  assert.equal(controller.getIndex(), 1);
  assert.equal(steps[0].hidden, true);
  assert.equal(steps[1].hidden, false);
  assert.equal(steps[2].hidden, true);
  assert.equal(steps[1].hasAttribute("data-active"), true);
  assert.equal(links[1].classList.contains("is-active"), true);
  assert.equal(links[1].getAttribute("aria-current"), "step");
  assert.equal(prev.disabled, false);
  assert.equal(next.hidden, false);
  assert.equal(finish.hidden, true);
  assert.equal(now.textContent, "02");
  assert.equal(total.textContent, "03");
  assert.equal(progress.value, "2");

  next.dispatch("click");
  assert.equal(controller.getIndex(), 2);
  assert.equal(steps[2].hidden, false);
  assert.equal(next.hidden, true);
  assert.equal(finish.hidden, false);
  assert.equal(progress.value, "3");
  assert.equal(win.historyCalls.at(-1), "/es/syntax?paso=3");
  assert.equal(now.textContent, "03");
  assert.equal(links[2].classList.contains("is-active"), true);

  prev.dispatch("click");
  assert.equal(controller.getIndex(), 1);
  assert.equal(win.historyCalls.at(-1), "/es/syntax?paso=2");

  doc.dispatch("keydown", { key: "ArrowRight" });
  assert.equal(controller.getIndex(), 2);
  const input = makeElement(doc, "textarea");
  doc.dispatch("keydown", { key: "ArrowLeft", target: input });
  assert.equal(controller.getIndex(), 2);
  doc.dispatch("keydown", { key: "ArrowLeft" });
  assert.equal(controller.getIndex(), 1);

  links[2].dispatch("click");
  assert.equal(controller.getIndex(), 2);
  assert.equal(finish.hidden, false);
  finish.dispatch("click");
  const progressState = app.readProgress(storage);
  assert.equal(progressState.sections.syntax, true);
  assert.equal(progressState.steps.syntax, 3);
  assert.deepEqual(storage.data.get(app.PROGRESS_KEY), '{"sections":{"syntax":true},"steps":{"syntax":3}}');
});

test("app v2: mapa marca .lesson-row.is-done según secciones completadas", () => {
  const storage = createMapStorage();
  app.writeProgress(storage, { sections: { syntax: true }, steps: { syntax: 4 } });
  const doc = createFakeDocument({ page: "map", lang: "es" });
  const row1 = makeElement(doc, "a", { className: "lesson-row", attrs: { "data-slug": "overview" } });
  const row2 = makeElement(doc, "a", { className: "lesson-row", attrs: { "data-slug": "syntax" } });
  doc.body.appendChild(row1);
  doc.body.appendChild(row2);
  app.initMap(doc, createFakeWindow({ storage }), app.getLabels(doc));
  assert.equal(row1.classList.contains("is-done"), false);
  assert.equal(row2.classList.contains("is-done"), true);
});

test("app v2: múltiples bloques de código tienen copiar y abrir-en-lab independientes, sin editor inline", async () => {
  const storage = createMapStorage();
  const doc = createFakeDocument({ page: "lesson", slug: "syntax", lang: "es", title: "Sintaxis · Bloody Manual" });
  const win = createFakeWindow({ storage, href: "http://localhost/es/syntax" });
  const title = makeElement(doc, "p", { className: "stage__lesson-title", text: "Sintaxis esencial" });
  doc.body.appendChild(title);
  const prose = makeElement(doc, "div", { className: "prose" });
  doc.body.appendChild(prose);
  function addBlock(lang, text) {
    const pre = doc.createElement("pre");
    const code = makeElement(doc, "code", { className: "language-" + lang, text });
    pre.appendChild(code);
    prose.appendChild(pre);
    return code;
  }
  const codeBlood = addBlock("blood", "fn a() -> u64 { 1 }");
  const codeRun = addBlock("bloodrun", 'test "x" { assert true }');
  const codeBash = addBlock("bash", "blood test");
  const codeVideo = addBlock("video", "/assets/media/memory-loop.mp4");
  const beforeTextareas = doc.createdTags.filter((tag) => tag === "textarea").length;

  const controllers = app.initCodeBlocks(doc, win, app.getLabels(doc));
  assert.equal(controllers.length, 3);
  assert.equal(doc.createdTags.filter((tag) => tag === "textarea").length, beforeTextareas);
  assert.equal(codeVideo.closest(".codeblock"), null);

  const langs = controllers.map((c) => c.wrapper.querySelector(".codeblock__lang").textContent);
  assert.deepEqual(langs, ["blood", "bloodrun", "bash"]);
  assert.equal(controllers[0].copyButton !== controllers[1].copyButton, true);
  assert.equal(controllers[0].labLink !== null, true);
  assert.equal(controllers[1].labLink !== null, true);
  assert.equal(controllers[2].labLink, null);
  assert.equal(controllers[0].labLink.href, "/es/lab");

  controllers[0].labLink.dispatch("click");
  assert.deepEqual(app.readLabDraft(storage), {
    code: "fn a() -> u64 { 1 }",
    title: "Sintaxis esencial",
    lang: "es"
  });
  controllers[1].labLink.dispatch("click");
  assert.deepEqual(app.readLabDraft(storage), {
    code: 'test "x" { assert true }',
    title: "Sintaxis esencial",
    lang: "es"
  });

  controllers[0].copyButton.dispatch("click");
  await flushMicrotasks();
  assert.deepEqual(win.clipboardWrites, ["fn a() -> u64 { 1 }"]);
  assert.equal(controllers[0].copyButton.textContent, "Copiado");
  assert.equal(controllers[0].copyButton.classList.contains("is-copied"), true);
  assert.equal(controllers[1].copyButton.textContent, "Copiar");
  win.runNextTimer();
  assert.equal(controllers[0].copyButton.textContent, "Copiar");
  assert.equal(controllers[0].copyButton.classList.contains("is-copied"), false);
});

test("app v2: initLab carga preset, resalta, guarda borrador, ejecuta worker y reinicia", async () => {
  const presets = app.parsePresets(readFileSync(path.join(assetsDir, "lab-presets.json"), "utf8")).slice(0, 2);
  const storage = createMapStorage();
  const doc = createFakeDocument({ page: "lab", lang: "es", title: "Laboratorio · Bloody Manual" });
  const win = createFakeWindow({ storage, presetsData: presets, href: "http://localhost/es/lab" });
  const labels = app.getLabels(doc);

  const root = makeElement(doc, "main", { className: "lab", attrs: { "data-lab-lang": "es" } });
  const presetsList = makeElement(doc, "ul", { className: "lab__presets", attrs: { "data-lab-presets": "" } });
  const status = makeElement(doc, "span", { attrs: { "data-lab-status": "" }, text: labels.lab_status_ready });
  const resultState = makeElement(doc, "span", { attrs: { "data-lab-result-state": "" } });
  const fileEl = makeElement(doc, "span", { attrs: { "data-lab-file": "" } });
  const linesEl = makeElement(doc, "span", { attrs: { "data-lab-lines": "" } });
  const gutter = makeElement(doc, "pre", { className: "editor__gutter", attrs: { "data-lab-gutter": "" } });
  const wrap = makeElement(doc, "div", { className: "editor__wrap" });
  const highlight = makeElement(doc, "pre", { className: "editor__highlight" });
  const highlightCode = makeElement(doc, "code", { attrs: { "data-lab-highlight": "" } });
  highlight.appendChild(highlightCode);
  const editor = makeElement(doc, "textarea", { className: "editor__input", attrs: { "data-lab-editor": "" } });
  wrap.appendChild(highlight);
  wrap.appendChild(editor);
  const output = makeElement(doc, "pre", { className: "console__out", attrs: { "data-lab-output": "" } });
  const placeholder = makeElement(doc, "span", { className: "console__hint", attrs: { "data-lab-placeholder": "" }, text: labels.placeholder });
  output.appendChild(placeholder);
  const copyBtn = makeElement(doc, "button", { attrs: { "data-lab-copy": "" }, text: labels.copy });
  const resetBtn = makeElement(doc, "button", { attrs: { "data-lab-reset": "" }, text: labels.reset });
  const runBtn = makeElement(doc, "button", { attrs: { "data-lab-run": "" }, text: labels.run });
  root.appendChild(presetsList);
  root.appendChild(status);
  root.appendChild(resultState);
  root.appendChild(fileEl);
  root.appendChild(linesEl);
  root.appendChild(gutter);
  root.appendChild(wrap);
  root.appendChild(output);
  root.appendChild(copyBtn);
  root.appendChild(resetBtn);
  root.appendChild(runBtn);
  doc.body.appendChild(root);

  const controller = app.initLab(doc, win, labels);
  assert.ok(controller);
  await flushMicrotasks();
  assert.equal(controller.getPresets().length, 2);
  const presetButtons = presetsList.querySelectorAll("button.lab-preset");
  assert.equal(presetButtons.length, 2);
  assert.equal(editor.value, presets[0].code);
  assert.equal(presetButtons[0].classList.contains("is-active"), true);
  assert.equal(presetButtons[0].getAttribute("aria-pressed"), "true");
  assert.equal(fileEl.textContent, presets[0].title.es);
  assert.ok(highlightCode.querySelectorAll("span.tok").length > 0);
  assert.equal(gutter.textContent.split("\n").length, app.countLines(presets[0].code));
  assert.equal(linesEl.textContent, String(app.countLines(presets[0].code)));
  assert.equal(output.textContent, labels.placeholder);

  presetButtons[1].dispatch("click");
  assert.equal(editor.value, presets[1].code);
  assert.equal(presetButtons[1].classList.contains("is-active"), true);
  assert.equal(presetButtons[0].classList.contains("is-active"), false);
  assert.equal(app.readLabDraft(storage).code, presets[1].code);
  assert.equal(app.readLabDraft(storage).lang, "es");

  const edited = 'test "editado" {\n    assert 1 + 1 == 2\n}\n';
  editor.value = edited;
  editor.dispatch("input");
  assert.equal(highlightCode.textContent, edited);
  assert.ok(highlightCode.querySelectorAll("span.tok--keyword").length > 0);
  assert.equal(linesEl.textContent, "4");
  assert.equal(gutter.textContent, "1\n2\n3\n4");
  assert.equal(app.readLabDraft(storage).code, presets[1].code);
  win.runNextTimer();
  assert.equal(app.readLabDraft(storage).code, edited);

  copyBtn.dispatch("click");
  await flushMicrotasks();
  assert.deepEqual(win.clipboardWrites, [edited]);
  assert.equal(copyBtn.textContent, "Copiado");
  win.runNextTimer();
  assert.equal(copyBtn.textContent, "Copiar");

  runBtn.dispatch("click");
  assert.equal(win.workers.length, 1);
  const labWorker = win.workers[0];
  assert.equal(labWorker.url, app.WORKER_URL);
  assert.deepEqual(labWorker.messages, [{ id: 1, type: "run", source: edited }]);
  assert.equal(root.classList.contains("is-running"), true);
  assert.equal(runBtn.disabled, true);
  assert.equal(status.textContent, labels.lab_status_running);
  assert.equal(output.textContent, labels.loading);

  labWorker.onmessage({ data: { id: 1, type: "result", ok: true, output: "dbg: 42\nok   editado\nsummary: 1 passed, 0 failed\n" } });
  assert.equal(root.classList.contains("is-ok"), true);
  assert.equal(root.classList.contains("is-running"), false);
  assert.equal(runBtn.disabled, false);
  assert.equal(status.textContent, labels.lab_status_ok);
  assert.equal(resultState.textContent, labels.lab_status_ok);
  assert.match(output.textContent, /dbg: 42/);

  runBtn.dispatch("click");
  assert.equal(labWorker.messages.length, 2);
  assert.equal(labWorker.messages[1].id, 2);
  labWorker.onmessage({ data: { id: 2, type: "result", ok: false, output: "FAIL editado: assertion failed" } });
  assert.equal(root.classList.contains("is-error"), true);
  assert.equal(root.classList.contains("is-ok"), false);
  assert.equal(output.textContent, "FAIL editado: assertion failed");
  assert.equal(status.textContent, labels.lab_status_error);

  runBtn.dispatch("click");
  assert.equal(labWorker.messages.length, 3);
  labWorker.onmessage({ data: { id: 3, type: "error", message: "No se encontró el motor WebAssembly" } });
  assert.equal(root.classList.contains("is-error"), true);
  assert.equal(output.textContent, "No se encontró el motor WebAssembly");

  resetBtn.dispatch("click");
  assert.equal(editor.value, presets[1].code);
  assert.equal(output.textContent, labels.placeholder);
  assert.equal(root.classList.contains("is-error"), false);
  assert.equal(root.classList.contains("is-ok"), false);
  assert.equal(status.textContent, labels.lab_status_ready);
  assert.equal(runBtn.disabled, false);

  runBtn.dispatch("click");
  const timeoutWorker = win.workers.at(-1);
  assert.equal(timeoutWorker.messages.length, 1);
  let timeoutEntry = null;
  for (const [id, entry] of win.timers) {
    if (entry.ms === app.RUN_TIMEOUT_MS) {
      timeoutEntry = [id, entry];
      break;
    }
  }
  assert.ok(timeoutEntry);
  win.clearTimeout(timeoutEntry[0]);
  timeoutEntry[1].fn();
  assert.equal(timeoutWorker.terminated, true);
  assert.equal(root.classList.contains("is-error"), true);
  assert.equal(output.textContent, labels.timeout);
  assert.equal(status.textContent, labels.lab_status_error);
});

test("app v2: initLab prioriza borrador guardado sobre el primer preset", async () => {
  const presets = app.parsePresets(readFileSync(path.join(assetsDir, "lab-presets.json"), "utf8")).slice(0, 2);
  const storage = createMapStorage();
  app.writeLabDraft(storage, { code: "// borrador\n", title: "Mi borrador", lang: "es" });
  const doc = createFakeDocument({ page: "lab", lang: "es" });
  const win = createFakeWindow({ storage, presetsData: presets });
  const root = makeElement(doc, "main", { className: "lab" });
  root.appendChild(makeElement(doc, "ul", { attrs: { "data-lab-presets": "" } }));
  root.appendChild(makeElement(doc, "pre", { attrs: { "data-lab-output": "" } }));
  root.appendChild(makeElement(doc, "span", { attrs: { "data-lab-file": "" } }));
  const editor = makeElement(doc, "textarea", { attrs: { "data-lab-editor": "" } });
  const highlight = makeElement(doc, "pre");
  const codeEl = makeElement(doc, "code", { attrs: { "data-lab-highlight": "" } });
  highlight.appendChild(codeEl);
  const wrap = makeElement(doc, "div", { className: "editor__wrap" });
  wrap.appendChild(highlight);
  wrap.appendChild(editor);
  root.appendChild(wrap);
  doc.body.appendChild(root);

  app.initLab(doc, win, app.getLabels(doc));
  await flushMicrotasks();
  assert.equal(editor.value, "// borrador\n");
  assert.equal(doc.querySelector("[data-lab-file]").textContent, "Mi borrador");
  assert.equal(doc.querySelectorAll("button.lab-preset").length, 2);
  assert.equal(doc.querySelector("button.lab-preset").classList.contains("is-active"), false);
});

test("app v2: initLab ignora borrador de otro idioma y carga el preset 0 localizado", async () => {
  const presets = app.parsePresets(readFileSync(path.join(assetsDir, "lab-presets.json"), "utf8")).slice(0, 2);
  const storage = createMapStorage();
  app.writeLabDraft(storage, { code: "// borrador en español\n", title: "Suma básica", lang: "es" });
  const doc = createFakeDocument({ page: "lab", lang: "en" });
  const win = createFakeWindow({ storage, presetsData: presets });
  const root = makeElement(doc, "main", { className: "lab" });
  root.appendChild(makeElement(doc, "ul", { attrs: { "data-lab-presets": "" } }));
  root.appendChild(makeElement(doc, "pre", { attrs: { "data-lab-output": "" } }));
  root.appendChild(makeElement(doc, "span", { attrs: { "data-lab-file": "" } }));
  const editor = makeElement(doc, "textarea", { attrs: { "data-lab-editor": "" } });
  const highlight = makeElement(doc, "pre");
  highlight.appendChild(makeElement(doc, "code", { attrs: { "data-lab-highlight": "" } }));
  const wrap = makeElement(doc, "div", { className: "editor__wrap" });
  wrap.appendChild(highlight);
  wrap.appendChild(editor);
  root.appendChild(wrap);
  doc.body.appendChild(root);

  app.initLab(doc, win, app.getLabels(doc));
  await flushMicrotasks();
  assert.equal(editor.value, presets[0].code);
  assert.equal(doc.querySelector("[data-lab-file]").textContent, presets[0].title.en);
  const buttons = doc.querySelectorAll("button.lab-preset");
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].textContent, presets[0].title.en);
  assert.equal(buttons[0].classList.contains("is-active"), true);
  assert.equal(buttons[0].getAttribute("aria-pressed"), "true");
  assert.equal(app.readLabDraft(storage).lang, "en");
  assert.equal(app.readLabDraft(storage).title, presets[0].title.en);
  assert.equal(app.readLabDraft(storage).code, presets[0].code);
});

test("app v2: initCompareIndex marca aria-current con IntersectionObserver y guardas", () => {
  const doc = createFakeDocument({ page: "go", lang: "es" });
  const win = createFakeWindow();
  const observers = [];
  class FakeIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observed = [];
      this.disconnected = false;
      observers.push(this);
    }
    observe(target) { this.observed.push(target); }
    disconnect() { this.disconnected = true; }
  }
  win.IntersectionObserver = FakeIntersectionObserver;

  const item1 = makeElement(doc, "a", { className: "compare-index__item", attrs: { href: "#go-hola-mundo", "data-compare-link": "hola-mundo" } });
  const item2 = makeElement(doc, "a", { className: "compare-index__item", attrs: { href: "#go-variables", "data-compare-link": "variables" } });
  const section1 = makeElement(doc, "article", { className: "compare", attrs: { id: "go-hola-mundo", "data-compare": "hola-mundo" } });
  const section2 = makeElement(doc, "article", { className: "compare", attrs: { id: "go-variables", "data-compare": "variables" } });
  doc.body.appendChild(item1);
  doc.body.appendChild(item2);
  doc.body.appendChild(section1);
  doc.body.appendChild(section2);

  const controller = app.initCompareIndex(doc, win, app.getLabels(doc));
  assert.ok(controller);
  assert.equal(observers.length, 1);
  assert.equal(observers[0].observed.length, 2);
  assert.equal(observers[0].options.rootMargin, "0px");
  assert.deepEqual(observers[0].options.threshold, [0, 0.25, 0.5, 0.75, 1]);
  assert.equal(item1.getAttribute("aria-current"), "true");
  assert.equal(item2.getAttribute("aria-current"), null);
  assert.equal(item1.classList.contains("is-active"), true);
  assert.equal(controller.getActive(), "hola-mundo");

  observers[0].callback([{ target: section2, isIntersecting: true }]);
  assert.equal(item1.getAttribute("aria-current"), null);
  assert.equal(item2.getAttribute("aria-current"), "true");
  assert.equal(controller.getActive(), "variables");

  observers[0].callback([{ target: section2, isIntersecting: false }]);
  assert.equal(controller.getActive(), "variables");

  item1.dispatch("click");
  assert.equal(item1.getAttribute("aria-current"), "true");
  assert.equal(item2.getAttribute("aria-current"), null);
  assert.equal(controller.getActive(), "hola-mundo");
  controller.disconnect();
  assert.equal(observers[0].disconnected, true);

  const emptyDoc = createFakeDocument({ page: "go", lang: "es" });
  assert.equal(app.initCompareIndex(emptyDoc, win, app.getLabels(emptyDoc)), null);

  // Fallback sin IntersectionObserver: activo inicial y click siguen funcionando.
  const fallbackDoc = createFakeDocument({ page: "go", lang: "es" });
  const fallbackWin = createFakeWindow();
  const f1 = makeElement(fallbackDoc, "a", { className: "compare-index__item", attrs: { "data-compare-link": "a" } });
  const f2 = makeElement(fallbackDoc, "a", { className: "compare-index__item", attrs: { "data-compare-link": "b" } });
  const fs1 = makeElement(fallbackDoc, "article", { className: "compare", attrs: { "data-compare": "a" } });
  const fs2 = makeElement(fallbackDoc, "article", { className: "compare", attrs: { "data-compare": "b" } });
  fallbackDoc.body.appendChild(f1);
  fallbackDoc.body.appendChild(f2);
  fallbackDoc.body.appendChild(fs1);
  fallbackDoc.body.appendChild(fs2);
  const fallback = app.initCompareIndex(fallbackDoc, fallbackWin, app.getLabels(fallbackDoc));
  assert.ok(fallback);
  assert.equal(fallback.observer, null);
  assert.equal(f1.getAttribute("aria-current"), "true");
  f2.dispatch("click");
  assert.equal(fallback.getActive(), "b");
});

test("app v2: initCompareIndex elige por top geométrico con secciones altas y mapa 1:1 en 14 casos", () => {
  const doc = createFakeDocument({ page: "go", lang: "es" });
  doc.documentElement.scrollHeight = 9000;
  const win = createFakeWindow();
  win.innerHeight = 900;
  win.scrollY = 0;
  const observers = [];
  class FakeIO {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observed = [];
      observers.push(this);
    }
    observe(target) { this.observed.push(target); }
    disconnect() {}
  }
  win.IntersectionObserver = FakeIO;
  const items = [];
  const sections = [];
  for (let i = 0; i < 14; i += 1) {
    const id = "caso-" + i;
    const item = makeElement(doc, "a", { className: "compare-index__item", attrs: { "data-compare-link": id } });
    const section = makeElement(doc, "article", { className: "compare", attrs: { "data-compare": id } });
    doc.body.appendChild(item);
    doc.body.appendChild(section);
    items.push(item);
    sections.push(section);
  }
  let tops = sections.map((_, i) => 400 + i * 500);
  sections.forEach((section, i) => {
    section.getBoundingClientRect = () => ({ top: tops[i], height: 800 });
  });

  const controller = app.initCompareIndex(doc, win, app.getLabels(doc));
  assert.ok(controller);
  assert.equal(observers[0].observed.length, 14);
  assert.equal(controller.getActive(), "caso-0");
  assert.equal(items[0].getAttribute("aria-current"), "true");

  // Dos secciones altas visibles: elige la última con top <= 120 (caso-1), no la primera del DOM.
  tops = sections.map((_, i) => (i === 0 ? -700 : i === 1 ? 60 : 600 + i * 500));
  observers[0].callback([
    { target: sections[0], isIntersecting: true, intersectionRatio: 0.55 },
    { target: sections[1], isIntersecting: true, intersectionRatio: 0.9 }
  ]);
  assert.equal(controller.getActive(), "caso-1");
  assert.equal(items[1].getAttribute("aria-current"), "true");
  assert.equal(items[0].getAttribute("aria-current"), null);

  // Si la siguiente sección aún no cruza el umbral (top 200 > 120), gana la anterior aunque su ratio sea menor.
  tops[0] = -100;
  tops[1] = 200;
  observers[0].callback([
    { target: sections[0], isIntersecting: true, intersectionRatio: 0.2 },
    { target: sections[1], isIntersecting: true, intersectionRatio: 0.95 }
  ]);
  assert.equal(controller.getActive(), "caso-0");

  // Al final del scroll se garantiza la última sección aunque su top no haya cruzado el umbral.
  win.scrollY = 8100;
  tops = sections.map((_, i) => 500 + i * 100);
  observers[0].callback([{ target: sections[13], isIntersecting: true, intersectionRatio: 0.8 }]);
  assert.equal(controller.getActive(), "caso-13");
  assert.equal(items[13].getAttribute("aria-current"), "true");

  // Click en cada uno de los 14 chips: mapa 1:1 exacto y target fijado.
  win.scrollY = 0;
  tops = sections.map((_, i) => 400 + i * 500);
  for (let i = 0; i < items.length; i += 1) {
    items[i].dispatch("click");
    assert.equal(controller.getActive(), "caso-" + i);
    assert.equal(items[i].getAttribute("aria-current"), "true");
    const activeCount = items.filter((node) => node.getAttribute("aria-current") === "true").length;
    assert.equal(activeCount, 1);
  }

  // Un observer inmediato con layout viejo no pisa el target del click hasta que el layout lo alcanza.
  items[9].dispatch("click");
  assert.equal(controller.getActive(), "caso-9");
  tops = sections.map((_, i) => (i === 2 ? 80 : 700 + i * 500));
  observers[0].callback([{ target: sections[2], isIntersecting: true, intersectionRatio: 0.9 }]);
  assert.equal(controller.getActive(), "caso-9");
  assert.equal(items[9].getAttribute("aria-current"), "true");
  tops = sections.map((_, i) => (i === 9 ? 90 : i < 9 ? -800 : 700 + i * 500));
  observers[0].callback([{ target: sections[9], isIntersecting: true, intersectionRatio: 0.6 }]);
  assert.equal(controller.getActive(), "caso-9");
});

test("app v2: initCompareIndex usa umbral combinado scroll-padding+scroll-margin y closest al expirar", () => {
  const doc = createFakeDocument({ page: "go", lang: "es" });
  doc.documentElement.scrollHeight = 9000;
  const win = createFakeWindow();
  win.innerHeight = 900;
  win.scrollY = 0;
  const observers = [];
  class FakeIO {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observed = [];
      observers.push(this);
    }
    observe(target) { this.observed.push(target); }
    disconnect() {}
  }
  win.IntersectionObserver = FakeIO;
  const items = [];
  const sections = [];
  for (let i = 0; i < 3; i += 1) {
    const id = "caso-" + i;
    const item = makeElement(doc, "a", { className: "compare-index__item", attrs: { "data-compare-link": id } });
    const section = makeElement(doc, "article", { className: "compare", attrs: { "data-compare": id } });
    doc.body.appendChild(item);
    doc.body.appendChild(section);
    items.push(item);
    sections.push(section);
  }
  let tops = [-300, 176, 1200];
  sections.forEach((section, i) => {
    section.getBoundingClientRect = () => ({ top: tops[i], height: 700 });
  });
  let offsets = { padding: 84, margin: 92 };
  win.getComputedStyle = (node) => node === doc.documentElement
    ? { scrollPaddingTop: offsets.padding + "px", scrollMarginTop: "0px" }
    : { scrollPaddingTop: "0px", scrollMarginTop: offsets.margin + "px" };

  const controller = app.initCompareIndex(doc, win, app.getLabels(doc));
  // 1440: scroll-padding 84 + scroll-margin 92 + 24 = 200 -> top 176 sí cruza el umbral.
  assert.equal(controller.getActive(), "caso-1");
  assert.equal(items[1].getAttribute("aria-current"), "true");

  // 390: scroll-padding 72 + scroll-margin 80 + 24 = 176 -> top 152 también cruza.
  offsets = { padding: 72, margin: 80 };
  tops = [-300, 152, 1200];
  controller.update();
  assert.equal(controller.getActive(), "caso-1");

  // Sin offset combinado (umbral 120) y top 176: el click fija el target; al expirar, closest elige caso-1.
  win.getComputedStyle = undefined;
  tops = [-300, 176, 1200];
  const realNow = Date.now;
  let now = 10000;
  Date.now = () => now;
  try {
    items[1].dispatch("click");
    assert.equal(controller.getActive(), "caso-1");
    observers[0].callback([{ target: sections[0], isIntersecting: true, intersectionRatio: 0.5 }]);
    assert.equal(controller.getActive(), "caso-1");
    now = 12000;
    observers[0].callback([{ target: sections[0], isIntersecting: true, intersectionRatio: 0.5 }]);
    assert.equal(controller.getActive(), "caso-1");
    assert.equal(items[1].getAttribute("aria-current"), "true");
  } finally {
    Date.now = realNow;
  }
});

test("app v2: comparador Go/Blood copia ambos y solo Blood abre laboratorio, sin editores", async () => {
  const storage = createMapStorage();
  const doc = createFakeDocument({ page: "go", lang: "es", title: "Go ↔ Blood · Bloody Manual" });
  const win = createFakeWindow({ storage, href: "http://localhost/es/go" });
  const article = makeElement(doc, "article", { className: "compare", attrs: { id: "go-hola-mundo", "data-compare": "hola-mundo" } });
  const title = makeElement(doc, "h2", { className: "compare__title", text: "Hola mundo y main" });
  article.appendChild(title);
  function addCode(lang, source) {
    const pre = doc.createElement("pre");
    const code = makeElement(doc, "code", { className: "language-" + lang, text: source });
    pre.appendChild(code);
    article.appendChild(pre);
    return code;
  }
  const goSource = "package main\n\nfunc main() { println(\"hola\") }";
  const bloodSource = "pub fn main() needs { std.sys.Stdio } {}";
  const bloodrunSource = 'test "hola" { assert true }';
  addCode("go", goSource);
  addCode("blood", bloodSource);
  addCode("bloodrun", bloodrunSource);
  doc.body.appendChild(article);
  const beforeTextareas = doc.createdTags.filter((tag) => tag === "textarea").length;

  const controllers = app.initCodeBlocks(doc, win, app.getLabels(doc));
  assert.equal(controllers.length, 3);
  assert.equal(doc.createdTags.filter((tag) => tag === "textarea").length, beforeTextareas);
  assert.equal(doc.querySelectorAll("textarea, .playground, .editor, [data-run], [data-lab-editor]").length, 0);
  assert.equal(controllers[0].wrapper.querySelector(".codeblock__lang").textContent, "go");
  assert.equal(controllers[0].labLink, null);
  assert.ok(controllers[0].copyButton);
  assert.equal(controllers[1].labLink.href, "/es/lab");
  assert.equal(controllers[2].labLink.href, "/es/lab");

  controllers[0].copyButton.dispatch("click");
  await flushMicrotasks();
  assert.deepEqual(win.clipboardWrites, [goSource]);
  assert.equal(controllers[0].copyButton.textContent, "Copiado");
  win.runNextTimer();
  assert.equal(controllers[0].copyButton.textContent, "Copiar");

  controllers[1].labLink.dispatch("click");
  assert.deepEqual(app.readLabDraft(storage), {
    code: bloodSource,
    title: "Hola mundo y main",
    lang: "es"
  });
  controllers[2].labLink.dispatch("click");
  assert.deepEqual(app.readLabDraft(storage), {
    code: bloodrunSource,
    title: "Hola mundo y main",
    lang: "es"
  });
});

test("app v2: reveal sin IntersectionObserver y video con reduced-motion", () => {
  const doc = createFakeDocument();
  const reveal = makeElement(doc, "section", { attrs: { "data-reveal": "" } });
  const video = makeElement(doc, "video");
  let paused = false;
  let played = false;
  video.pause = () => { paused = true; };
  video.play = () => { played = true; return Promise.resolve(); };
  video.setAttribute("autoplay", "");
  doc.body.appendChild(reveal);
  doc.body.appendChild(video);
  const win = createFakeWindow({ reducedMotion: true });
  app.setupReveal(doc, win);
  app.setupMedia(doc, win);
  assert.equal(reveal.classList.contains("is-visible"), true);
  assert.equal(video.hasAttribute("autoplay"), false);
  assert.equal(paused, true);
  assert.equal(played, false);
  assert.equal(video.getAttribute("data-motion"), "reduced");
});

/* --------------------------------------------------------------------------
   Worker (ABI v2 blood_run con buffer de salida)
   -------------------------------------------------------------------------- */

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
  await flushMicrotasks();
  assert.deepEqual(received[0], { id: 1, type: "result", ok: true, output: "dbg: 4" });

  handle({ id: 2, type: "run", source: "bad" }, post);
  await flushMicrotasks();
  assert.deepEqual(received[1], { id: 2, type: "result", ok: false, output: "dbg: 3" });

  handle({ id: 3, type: "run", source: "falla" }, post);
  await flushMicrotasks();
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

/* --------------------------------------------------------------------------
   Guardas de seguridad y assets
   -------------------------------------------------------------------------- */

test("assets: sin eval/innerHTML/URLs externas/@import y fuentes locales presentes", () => {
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
  assert.doesNotMatch(appSource, /createElement\(["']textarea["']\)/);
  assert.doesNotMatch(cssSource, /@import\b/);
  assert.doesNotMatch(cssSource, /url\(\s*["']?https?:/i);
  assert.doesNotMatch(cssSource, /https?:\/\//);
  assert.match(cssSource, /url\("\/assets\/fonts\/Anton-400\.woff2"\)/);
  assert.match(cssSource, /url\("\/assets\/fonts\/IBMPlexMono-400\.woff2"\)/);
  assert.doesNotMatch(workerSource, /blood_result_(ptr|len)/);
  assert.match(cssSource, /\.lab__poster\s*\{/);
  assert.match(cssSource, /\.lab__poster img\s*\{/);
  assert.match(cssSource, /\.compare-page\s*\{/);
  assert.match(cssSource, /\.compare__grid\s*\{/);
  assert.match(cssSource, /\.compare__side--blood\s*\{/);
  assert.match(cssSource, /\.go-banner\s*\{/);
  assert.match(cssSource, /\.closing-band__actions\s*\{/);
  assert.match(cssSource, /\.closing-band > \.btn\s*\{[^}]*width:\s*100%/);
  assert.doesNotMatch(cssSource, /\.compare\s*\{[^}]*scroll-margin-top/);
  assert.match(cssSource, /@media \(max-width: 960px\)\s*\{/);

  const fonts = [
    "Anton-400.woff2",
    "IBMPlexMono-400.woff2",
    "IBMPlexMono-500.woff2",
    "IBMPlexMono-600.woff2",
    "IBMPlexMono-700.woff2",
    "OFL.txt"
  ];
  for (const font of fonts) {
    const content = readFileSync(path.join(assetsDir, "fonts", font));
    assert.ok(content.length > 0);
  }
});

test("assets: contraste AA de --color-blood-bright y textos pequeños de acento", () => {
  const css = readFileSync(path.join(assetsDir, "styles.css"), "utf8");
  const tokenValue = (name, seen = new Set()) => {
    const match = new RegExp("^\\s*" + name + "\\s*:\\s*([^;]+);", "m").exec(css);
    assert.ok(match, "token no definido: " + name);
    const value = match[1].trim();
    const ref = /^var\((--[a-z0-9-]+)\)$/.exec(value);
    if (ref) {
      assert.equal(seen.has(name), false, "referencia circular de token: " + name);
      seen.add(name);
      return tokenValue(ref[1], seen);
    }
    return value;
  };
  const luminance = (hex) => {
    const clean = hex.replace("#", "");
    const channels = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const ratio = (a, b) => {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const bright = tokenValue("--color-blood-bright");
  for (const bgToken of ["--color-ink", "--color-ink-2", "--color-panel", "--color-panel-2", "--color-panel-3"]) {
    const bg = tokenValue(bgToken);
    assert.ok(ratio(bright, bg) >= 4.5, `${bright} sobre ${bgToken} (${bg}) no alcanza AA: ${ratio(bright, bg).toFixed(2)}`);
  }
  for (const selector of [".brand__accent", ".manifesto__num", ".level-card__num", ".site-footer__accent"]) {
    const start = css.indexOf(selector + " {");
    assert.ok(start >= 0, "selector ausente: " + selector);
    const block = css.slice(start, css.indexOf("}", start));
    assert.match(block, /color:\s*var\(--color-blood-bright\)/, selector + " debe usar --color-blood-bright");
    assert.doesNotMatch(block, /color:\s*var\(--color-blood\)/, selector + " usa --color-blood en texto pequeño");
  }
  const comment = tokenValue("--syntax-comment");
  for (const bgToken of ["--color-ink", "--color-ink-2", "--color-panel"]) {
    const bg = tokenValue(bgToken);
    assert.ok(ratio(comment, bg) >= 4.5, `${comment} (--syntax-comment) sobre ${bgToken} (${bg}) no alcanza AA: ${ratio(comment, bg).toFixed(2)}`);
  }
  const commentStart = css.indexOf(".tok--comment {");
  assert.ok(commentStart >= 0);
  const commentBlock = css.slice(commentStart, css.indexOf("}", commentStart));
  assert.match(commentBlock, /color:\s*var\(--syntax-comment\)/);
});

test("docs/DESIGN.md documenta todos los tokens usados por styles.css", () => {
  const css = readFileSync(path.join(assetsDir, "styles.css"), "utf8");
  const design = readFileSync(path.resolve(assetsDir, "../../docs/DESIGN.md"), "utf8");
  const declarations = [...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]);
  const defined = new Set(declarations);
  for (const token of defined) {
    assert.ok(design.includes("`" + token + "`"), "token sin documentar: " + token);
  }
  const used = [...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]);
  for (const token of new Set(used)) {
    assert.ok(defined.has(token), "token usado sin definir: " + token);
  }
  assert.match(design, /`bp-compare`/);
  assert.match(design, /`--compare-max`/);
});
