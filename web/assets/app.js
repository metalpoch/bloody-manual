/* bloody-manual — mejora progresiva sin dependencias (JS clásico, defer). */
(function (global) {
  "use strict";

  var STORAGE_KEY = "bloody-manual:progress:v1";
  var DEFAULT_TOTAL = 16;
  var FEEDBACK_MS = 1500;
  var RUN_TIMEOUT_MS = 5000;
  var WORKER_URL = "/assets/playground-worker.js";
  var MOBILE_QUERY = "(max-width: 1024px)";
  var TOC_TITLE_MAX = 72;
  var TOC_ACTIVE_OFFSET_PX = 24;
  var TOC_BOTTOM_EPSILON_PX = 2;

  var FALLBACK_LABELS = {
    run: "Ejecutar",
    running: "Ejecutando…",
    reset: "Restablecer",
    copy: "Copiar",
    copied: "Copiado",
    complete: "Marcar como completada",
    completed: "Completada",
    progress: "Progreso",
    timeout: "Tiempo de ejecución agotado",
    loading: "Cargando playground…",
    error: "No se pudo cargar el playground",
    placeholder: "Pulsa «Ejecutar» para lanzar el código en el sandbox WebAssembly.",
    menu: "Menú",
    close: "Cerrar"
  };

  var LABEL_DATASET = {
    run: "labelRun",
    running: "labelRunning",
    reset: "labelReset",
    copy: "labelCopy",
    copied: "labelCopied",
    complete: "labelComplete",
    completed: "labelCompleted",
    progress: "labelProgress",
    timeout: "labelTimeout",
    loading: "labelLoading",
    error: "labelError",
    placeholder: "labelPlaceholder",
    menu: "labelMenu",
    close: "labelClose"
  };

  function cleanText(value) {
    if (value === null || typeof value === "undefined") return "";
    return String(value).replace(/\s+/g, " ").trim();
  }

  function truncateText(value, maxLength) {
    var text = cleanText(value);
    if (!maxLength || text.length <= maxLength) return text;
    if (maxLength <= 1) return "…";
    return text.slice(0, maxLength - 1).replace(/\s+$/, "") + "…";
  }

  function sanitizeProgress(raw) {
    var data = raw;
    if (typeof raw === "string") {
      if (!raw.trim()) return {};
      try {
        data = JSON.parse(raw);
      } catch (_err) {
        return {};
      }
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    var result = {};
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      if (key && key !== "__proto__" && data[key] === true) {
        result[key] = true;
      }
    }
    return result;
  }

  function countProgress(progress, slugs) {
    var entries = progress && typeof progress === "object" ? progress : {};
    if (Array.isArray(slugs) && slugs.length > 0) {
      var count = 0;
      for (var i = 0; i < slugs.length; i += 1) {
        var slug = slugs[i];
        if (Object.prototype.hasOwnProperty.call(entries, slug) && entries[slug] === true) {
          count += 1;
        }
      }
      return count;
    }
    var total = 0;
    var keys = Object.keys(entries);
    for (var j = 0; j < keys.length; j += 1) {
      if (entries[keys[j]] === true) total += 1;
    }
    return total;
  }

  function progressTotal(slugs) {
    return Array.isArray(slugs) && slugs.length > 0 ? slugs.length : DEFAULT_TOTAL;
  }

  function buildTocModel(items) {
    var model = [];
    var seen = {};
    if (!Array.isArray(items)) return model;
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      if (!item) continue;
      var level = Number(item.level);
      if (level !== 2 && level !== 3) continue;
      var id = cleanText(item.id);
      if (!id || Object.prototype.hasOwnProperty.call(seen, id)) continue;
      var text = truncateText(item.text, TOC_TITLE_MAX) || id;
      seen[id] = true;
      model.push({ id: id, text: text, level: level });
    }
    return model;
  }

  function getLabels(doc) {
    var dataset = doc && doc.body && doc.body.dataset ? doc.body.dataset : {};
    var labels = {};
    var keys = Object.keys(LABEL_DATASET);
    for (var i = 0; i < keys.length; i += 1) {
      var key = keys[i];
      var value = cleanText(dataset[LABEL_DATASET[key]]);
      labels[key] = value || FALLBACK_LABELS[key];
    }
    return labels;
  }

  function safeStorage() {
    try {
      if (typeof global.localStorage === "undefined" || !global.localStorage) return null;
      return global.localStorage;
    } catch (_err) {
      return null;
    }
  }

  function readProgress(storage) {
    if (!storage) return {};
    try {
      return sanitizeProgress(storage.getItem(STORAGE_KEY));
    } catch (_err) {
      return {};
    }
  }

  function writeProgress(storage, progress) {
    if (!storage) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgress(progress)));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function fallbackCopy(doc, win, codeElement) {
    try {
      var selection = win.getSelection ? win.getSelection() : null;
      if (!selection || typeof doc.createRange !== "function") return false;
      var range = doc.createRange();
      range.selectNodeContents(codeElement);
      selection.removeAllRanges();
      selection.addRange(range);
      if (typeof doc.execCommand === "function") {
        return Boolean(doc.execCommand("copy"));
      }
      return false;
    } catch (_err) {
      return false;
    }
  }

  function copyCodeText(doc, win, text, codeElement) {
    try {
      var clipboard = win.navigator && win.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        return clipboard.writeText(text).then(
          function () { return true; },
          function () { return fallbackCopy(doc, win, codeElement); }
        );
      }
    } catch (_err) {
      /* usa el fallback de selección */
    }
    return Promise.resolve(fallbackCopy(doc, win, codeElement));
  }

  function initMobileNav(doc, win, labels) {
    var toggle = doc.querySelector("[data-nav-toggle]");
    if (!toggle) return;
    var body = doc.body;
    if (!body) return;
    var sidebarId = toggle.getAttribute("aria-controls") || "sidebar";
    var sidebar = doc.getElementById(sidebarId) || doc.querySelector(".sidebar");
    var backdrop = doc.querySelector("[data-nav-backdrop]");
    if (!backdrop) {
      backdrop = doc.createElement("div");
      backdrop.className = "nav-backdrop";
      backdrop.setAttribute("data-nav-backdrop", "");
      backdrop.setAttribute("aria-hidden", "true");
      body.appendChild(backdrop);
    }

    var open = false;
    var lastFocused = null;

    function setOpen(next, options) {
      var opts = options || {};
      open = Boolean(next);
      body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? labels.close : labels.menu;
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
      if (open) {
        lastFocused = doc.activeElement;
        if (opts.focusFirst && sidebar) {
          var first = sidebar.querySelector("a[href], button:not([disabled])");
          if (first && typeof first.focus === "function") {
            first.focus({ preventScroll: true });
          }
        }
      } else if (opts.restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus({ preventScroll: true });
      }
    }

    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = labels.menu;

    toggle.addEventListener("click", function () {
      var willOpen = !open;
      setOpen(willOpen, { focusFirst: willOpen });
    });

    backdrop.addEventListener("click", function () {
      if (open) setOpen(false, { restoreFocus: true });
    });

    if (sidebar) {
      sidebar.addEventListener("click", function (event) {
        var target = event.target;
        if (target && typeof target.closest === "function" && target.closest("a[href]")) {
          setOpen(false);
        }
      });
    }

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false, { restoreFocus: true });
      }
    });

    if (typeof win.matchMedia === "function") {
      var media = win.matchMedia(MOBILE_QUERY);
      var onChange = function (event) {
        if (!event.matches && open) setOpen(false);
      };
      if (media && typeof media.addEventListener === "function") {
        media.addEventListener("change", onChange);
      } else if (media && typeof media.addListener === "function") {
        media.addListener(onChange);
      }
    }
  }

  function initToc(doc, win) {
    var tocRoot = doc.querySelector("[data-toc]");
    if (!tocRoot) return;
    var tocAside = tocRoot.closest ? tocRoot.closest(".toc") : doc.querySelector(".toc");
    var prose = doc.querySelector("[data-prose]");
    if (!prose) {
      if (tocAside) tocAside.hidden = true;
      tocRoot.textContent = "";
      return;
    }
    var nodes = prose.querySelectorAll("h2[id], h3[id]");
    var headingItems = [];
    var nodeById = {};
    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      if (!node.id) continue;
      headingItems.push({
        id: node.id,
        text: node.textContent,
        level: node.tagName === "H2" ? 2 : 3
      });
      if (!Object.prototype.hasOwnProperty.call(nodeById, node.id)) {
        nodeById[node.id] = node;
      }
    }
    var model = buildTocModel(headingItems);
    if (!model.length) {
      if (tocAside) tocAside.hidden = true;
      tocRoot.textContent = "";
      return;
    }
    if (tocAside) tocAside.hidden = false;
    tocRoot.textContent = "";

    var links = {};
    var headings = [];
    for (var j = 0; j < model.length; j += 1) {
      var item = model[j];
      var li = doc.createElement("li");
      li.className = "toc__item";
      var link = doc.createElement("a");
      link.className = "toc__link";
      link.href = "#" + item.id;
      link.setAttribute("data-level", String(item.level));
      link.textContent = item.text;
      li.appendChild(link);
      tocRoot.appendChild(li);
      links[item.id] = link;
      if (nodeById[item.id]) headings.push(nodeById[item.id]);
    }
    if (!headings.length) {
      if (tocAside) tocAside.hidden = true;
      tocRoot.textContent = "";
      return;
    }

    var ticking = false;

    function setActive(id) {
      var keys = Object.keys(links);
      for (var k = 0; k < keys.length; k += 1) {
        var key = keys[k];
        var link = links[key];
        var active = key === id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    }

    function updateActive() {
      ticking = false;
      var header = doc.querySelector(".site-header");
      var headerHeight = header && header.getBoundingClientRect ? header.getBoundingClientRect().height : 0;
      var threshold = headerHeight + TOC_ACTIVE_OFFSET_PX;
      var current = headings[0].id;
      for (var h = 0; h < headings.length; h += 1) {
        var rect = headings[h].getBoundingClientRect();
        if (rect.top <= threshold) {
          current = headings[h].id;
        } else {
          break;
        }
      }
      var docEl = doc.documentElement;
      var scrollY = (typeof win.scrollY === "number" ? win.scrollY : win.pageYOffset) || 0;
      var viewport = typeof win.innerHeight === "number" ? win.innerHeight : 0;
      if (headings.length > 1 && docEl && viewport + scrollY >= docEl.scrollHeight - TOC_BOTTOM_EPSILON_PX) {
        current = headings[headings.length - 1].id;
      }
      setActive(current);
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      if (typeof win.requestAnimationFrame === "function") {
        win.requestAnimationFrame(updateActive);
      } else {
        win.setTimeout(updateActive, 16);
      }
    }

    if (typeof win.addEventListener === "function") {
      win.addEventListener("scroll", requestUpdate, { passive: true });
      win.addEventListener("resize", requestUpdate, { passive: true });
    }
    updateActive();
  }

  function initCopyButtons(doc, win, labels) {
    var codes = doc.querySelectorAll("pre > code");
    for (var i = 0; i < codes.length; i += 1) {
      var code = codes[i];
      if (!code || !code.parentElement) continue;
      if (code.classList.contains("language-bloodrun")) continue;
      if (code.closest && code.closest(".playground")) continue;
      var pre = code.parentElement;
      if (pre.parentElement && pre.parentElement.classList && pre.parentElement.classList.contains("codeblock")) continue;
      if (!pre.parentNode) continue;
      var wrapper = doc.createElement("div");
      wrapper.className = "codeblock";
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      var button = doc.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.setAttribute("data-copy-button", "");
      button.setAttribute("aria-live", "polite");
      button.textContent = labels.copy;

      (function (btn, sourceCode) {
        var timer = null;
        function resetLabel() {
          if (timer) {
            win.clearTimeout(timer);
            timer = null;
          }
          btn.textContent = labels.copy;
          btn.classList.remove("is-copied");
        }
        btn.addEventListener("click", function () {
          var text = sourceCode.textContent === null || typeof sourceCode.textContent === "undefined" ? "" : sourceCode.textContent;
          copyCodeText(doc, win, text, sourceCode).then(function (ok) {
            if (!ok) return;
            if (timer) win.clearTimeout(timer);
            btn.textContent = labels.copied;
            btn.classList.add("is-copied");
            timer = win.setTimeout(resetLabel, FEEDBACK_MS);
          });
        });
      })(button, code);

      wrapper.appendChild(button);
    }
  }

  function initProgress(doc, win, labels) {
    var linkNodes = doc.querySelectorAll(".nav-link[data-slug]");
    var links = [];
    var slugs = [];
    var hasSlug = {};
    for (var i = 0; i < linkNodes.length; i += 1) {
      var link = linkNodes[i];
      var slug = cleanText(link.getAttribute("data-slug"));
      if (!slug) continue;
      links.push({ node: link, slug: slug });
      if (!hasSlug[slug]) {
        hasSlug[slug] = true;
        slugs.push(slug);
      }
    }
    var total = progressTotal(slugs);
    var storage = safeStorage();
    var state = readProgress(storage);
    var bar = doc.querySelector("[data-progress-bar]");
    var text = doc.querySelector("[data-progress-text]");
    var toggle = doc.querySelector("[data-complete-toggle]");
    var lesson = doc.querySelector("[data-lesson]");
    var root = doc.documentElement;
    var activeLink = doc.querySelector('.nav-link[aria-current="page"][data-slug]');
    var currentSlug = cleanText(root && root.dataset ? root.dataset.slug : "") ||
      cleanText(lesson && lesson.dataset ? lesson.dataset.lesson : "") ||
      (activeLink ? cleanText(activeLink.getAttribute("data-slug")) : "");

    function render() {
      var completed = countProgress(state, slugs);
      if (bar) {
        bar.max = String(total);
        bar.value = String(completed);
        bar.textContent = completed + " / " + total;
      }
      if (text) text.textContent = completed + " / " + total;
      for (var k = 0; k < links.length; k += 1) {
        links[k].node.classList.toggle("is-done", state[links[k].slug] === true);
      }
      if (toggle && currentSlug) {
        var done = state[currentSlug] === true;
        toggle.setAttribute("aria-pressed", done ? "true" : "false");
        toggle.textContent = done ? labels.completed : labels.complete;
      }
    }

    if (toggle && currentSlug) {
      toggle.addEventListener("click", function () {
        if (state[currentSlug] === true) {
          delete state[currentSlug];
        } else {
          state[currentSlug] = true;
        }
        state = sanitizeProgress(state);
        writeProgress(storage, state);
        render();
      });
    }

    if (typeof win.addEventListener === "function") {
      win.addEventListener("storage", function (event) {
        if (!event || event.key === null || typeof event.key === "undefined" || event.key === STORAGE_KEY) {
          state = readProgress(storage);
          render();
        }
      });
    }

    render();
  }

  function createPlayground(doc, win, labels, code) {
    if (!code || !code.parentElement) return null;
    var pre = code.parentElement;
    if (!pre.parentNode || (pre.closest && pre.closest(".playground"))) return null;
    var initialSource = code.textContent === null || typeof code.textContent === "undefined" ? "" : code.textContent;

    var root = doc.createElement("div");
    root.className = "playground";
    root.setAttribute("data-playground", "");

    var bar = doc.createElement("div");
    bar.className = "playground__bar";
    var title = doc.createElement("span");
    title.className = "playground__title";
    title.textContent = "Blood";
    var controls = doc.createElement("div");
    controls.className = "playground__controls";
    var runButton = doc.createElement("button");
    runButton.type = "button";
    runButton.className = "button button--primary playground__button";
    runButton.setAttribute("data-run", "");
    runButton.textContent = labels.run;
    var resetButton = doc.createElement("button");
    resetButton.type = "button";
    resetButton.className = "button playground__button";
    resetButton.setAttribute("data-reset", "");
    resetButton.textContent = labels.reset;
    controls.appendChild(runButton);
    controls.appendChild(resetButton);
    bar.appendChild(title);
    bar.appendChild(controls);

    var editor = doc.createElement("textarea");
    editor.className = "playground__editor";
    editor.value = initialSource;
    editor.spellcheck = false;
    editor.setAttribute("spellcheck", "false");
    editor.setAttribute("autocapitalize", "off");
    editor.setAttribute("autocomplete", "off");
    editor.setAttribute("wrap", "off");
    editor.setAttribute("aria-label", "Blood");

    var output = doc.createElement("pre");
    output.className = "playground__output";
    output.setAttribute("data-output", "");
    output.setAttribute("aria-live", "polite");
    output.textContent = labels.placeholder;

    root.appendChild(bar);
    root.appendChild(editor);
    root.appendChild(output);
    pre.parentNode.replaceChild(root, pre);

    var worker = null;
    var nextId = 0;
    var pending = null;

    function cleanupWorker() {
      if (worker) {
        try {
          worker.terminate();
        } catch (_err) {
          /* ignora */
        }
        worker = null;
      }
    }

    function setBusy(busy) {
      runButton.disabled = busy;
      runButton.textContent = busy ? labels.running : labels.run;
    }

    function finish() {
      if (pending && pending.timer) win.clearTimeout(pending.timer);
      pending = null;
      root.classList.remove("is-running");
      setBusy(false);
    }

    function showError(message) {
      root.classList.remove("is-ok", "is-running");
      root.classList.add("is-error");
      output.textContent = message || labels.error;
      finish();
    }

    function showResult(data) {
      root.classList.remove("is-running", "is-ok", "is-error");
      root.classList.add(data && data.ok ? "is-ok" : "is-error");
      output.textContent = data && data.output !== null && typeof data.output !== "undefined" ? String(data.output) : "";
      finish();
    }

    function ensureWorker() {
      if (worker) return worker;
      if (typeof win.Worker !== "function" || typeof win.WebAssembly === "undefined") {
        throw new Error("unsupported");
      }
      var created = new win.Worker(WORKER_URL);
      created.onmessage = function (event) {
        var data = event ? event.data : null;
        if (!pending || !data || typeof data !== "object" || data.id !== pending.id) return;
        if (data.type === "result") {
          showResult(data);
        } else if (data.type === "error") {
          showError(cleanText(data.message) || labels.error);
        } else {
          showError(labels.error);
        }
      };
      created.onerror = function (event) {
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        cleanupWorker();
        if (pending) {
          showError(labels.error);
        }
      };
      created.onmessageerror = function () {
        cleanupWorker();
        if (pending) {
          showError(labels.error);
        }
      };
      worker = created;
      return worker;
    }

    function run() {
      if (pending) return;
      if (typeof win.Worker !== "function" || typeof win.WebAssembly === "undefined") {
        showError(labels.error);
        return;
      }
      var instance;
      try {
        instance = ensureWorker();
      } catch (_err) {
        showError(labels.error);
        return;
      }
      var id = nextId + 1;
      nextId = id;
      var timer = win.setTimeout(function () {
        if (!pending || pending.id !== id) return;
        cleanupWorker();
        root.classList.remove("is-running", "is-ok");
        root.classList.add("is-error");
        output.textContent = labels.timeout;
        pending = null;
        setBusy(false);
      }, RUN_TIMEOUT_MS);
      pending = { id: id, timer: timer };
      root.classList.remove("is-ok", "is-error");
      root.classList.add("is-running");
      output.textContent = labels.loading;
      setBusy(true);
      try {
        instance.postMessage({ id: id, type: "run", source: editor.value });
      } catch (_err) {
        cleanupWorker();
        showError(labels.error);
      }
    }

    function reset() {
      if (pending) {
        if (pending.timer) win.clearTimeout(pending.timer);
        pending = null;
        cleanupWorker();
        root.classList.remove("is-running");
        setBusy(false);
      }
      editor.value = initialSource;
      output.textContent = labels.placeholder;
      root.classList.remove("is-ok", "is-error", "is-running");
    }

    runButton.addEventListener("click", run);
    resetButton.addEventListener("click", reset);
    editor.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        run();
      }
    });

    return {
      root: root,
      editor: editor,
      output: output,
      runButton: runButton,
      resetButton: resetButton,
      run: run,
      reset: reset
    };
  }

  function initPlaygrounds(doc, win, labels) {
    var blocks = doc.querySelectorAll("pre > code.language-bloodrun");
    var controllers = [];
    for (var i = 0; i < blocks.length; i += 1) {
      var controller = createPlayground(doc, win, labels, blocks[i]);
      if (controller) controllers.push(controller);
    }
    return controllers;
  }

  function init() {
    var doc = global.document;
    if (!doc) return;
    var labels = getLabels(doc);
    initMobileNav(doc, global, labels);
    initPlaygrounds(doc, global, labels);
    initToc(doc, global);
    initCopyButtons(doc, global, labels);
    initProgress(doc, global, labels);
  }

  if (typeof global.document !== "undefined") {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_TOTAL: DEFAULT_TOTAL,
    FEEDBACK_MS: FEEDBACK_MS,
    RUN_TIMEOUT_MS: RUN_TIMEOUT_MS,
    FALLBACK_LABELS: FALLBACK_LABELS,
    cleanText: cleanText,
    truncateText: truncateText,
    sanitizeProgress: sanitizeProgress,
    countProgress: countProgress,
    progressTotal: progressTotal,
    buildTocModel: buildTocModel,
    getLabels: getLabels,
    readProgress: readProgress,
    writeProgress: writeProgress,
    createPlayground: createPlayground,
    initPlaygrounds: initPlaygrounds,
    init: init
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
