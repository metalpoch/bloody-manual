/* bloody-manual — v2 mejora progresiva sin dependencias (JS clásico, defer). */
(function (global) {
  "use strict";

  var PROGRESS_KEY = "bloody-manual:progress:v2";
  var LAB_DRAFT_KEY = "bloody-manual:lab-draft:v2";
  var LAB_PRESETS_URL = "/assets/lab-presets.json";
  var WORKER_URL = "/assets/playground-worker.js";
  var RUN_TIMEOUT_MS = 5000;
  var FEEDBACK_MS = 1500;
  var DRAFT_DEBOUNCE_MS = 300;
  var MAX_STEP_NUMBER = 999;
  var COMPARE_ACTIVE_OFFSET_PX = 120;
  var COMPARE_TOP_GAP_PX = 24;
  var COMPARE_BOTTOM_EPSILON_PX = 2;
  var COMPARE_CLICK_LOCK_MS = 900;
  var MOBILE_QUERY = "(max-width: 768px)";
  var REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

  var LABEL_KEYS = [
    "run",
    "running",
    "reset",
    "copy",
    "copied",
    "complete",
    "completed",
    "progress",
    "timeout",
    "loading",
    "error",
    "placeholder",
    "menu",
    "close",
    "prev",
    "next",
    "finish",
    "step",
    "of",
    "open_lab",
    "copy_code",
    "lab_status_ready",
    "lab_status_running",
    "lab_status_ok",
    "lab_status_error",
    "lab_output",
    "lab_editor",
    "lab_presets",
    "lab_file",
    "lab_note",
    "notfound_title",
    "notfound_text",
    "back_home"
  ];

  var FALLBACK_LABELS = {
    run: "Ejecutar",
    running: "Ejecutando…",
    reset: "Reiniciar",
    copy: "Copiar",
    copied: "Copiado",
    complete: "Completar",
    completed: "Completada",
    progress: "Progreso",
    timeout: "Tiempo de ejecución agotado",
    loading: "Cargando…",
    error: "No se pudo cargar el laboratorio",
    placeholder: "Pulsa «Ejecutar» para lanzar el código en el sandbox WebAssembly.",
    menu: "Menú",
    close: "Cerrar",
    prev: "← Anterior",
    next: "Siguiente →",
    finish: "Completar lección →",
    step: "Paso",
    of: "de",
    open_lab: "Abrir en laboratorio",
    copy_code: "Copiar código",
    lab_status_ready: "Listo",
    lab_status_running: "Ejecutando…",
    lab_status_ok: "OK",
    lab_status_error: "Error",
    lab_output: "Salida",
    lab_editor: "Código Blood",
    lab_presets: "Retos",
    lab_file: "ejemplo.blood",
    lab_note: "WebAssembly aislado · 0 imports · 250k pasos",
    notfound_title: "Página no encontrada",
    notfound_text: "La ruta solicitada no existe.",
    back_home: "Volver al inicio"
  };

  var BLOOD_KEYWORDS = {
    fn: true,
    pub: true,
    priv: true,
    let: true,
    if: true,
    else: true,
    for: true,
    in: true,
    break: true,
    continue: true,
    return: true,
    test: true,
    assert: true,
    namespace: true,
    struct: true,
    enum: true,
    match: true,
    while: true,
    loop: true,
    true: true,
    false: true,
    const: true,
    mut: true,
    move: true,
    needs: true,
    fails: true,
    provide: true,
    defer: true,
    linear: true,
    where: true,
    extern: true,
    trait: true,
    impl: true,
    as: true,
    is: true,
    errdefer: true,
    Some: true,
    None: true,
    Ok: true,
    Err: true
  };

  var BLOOD_TYPES = {
    u8: true,
    u16: true,
    u32: true,
    u64: true,
    i8: true,
    i16: true,
    i32: true,
    i64: true,
    f32: true,
    f64: true,
    bool: true,
    str: true,
    void: true,
    usize: true,
    isize: true,
    Package: true,
    Workspace: true,
    Self: true,
    Option: true,
    Result: true,
    Vec: true,
    Map: true,
    Set: true,
    Box: true,
    Channel: true,
    Shared: true,
    Fd: true,
    Ffi: true,
    Host: true
  };

  var CODE_LAB_LANGS = { blood: true, bloodrun: true };
  var CODE_SKIP_LANGS = { video: true, still: true };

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

  function formatStepNumber(n) {
    var value = Math.max(0, Math.floor(Number(n) || 0));
    var text = String(value);
    while (text.length < 2) text = "0" + text;
    return text;
  }

  function getLabels(doc) {
    var dataset = doc && doc.body && doc.body.dataset ? doc.body.dataset : {};
    var labels = {};
    for (var i = 0; i < LABEL_KEYS.length; i += 1) {
      var key = LABEL_KEYS[i];
      var prop = "label" + key.charAt(0).toUpperCase() + key.slice(1);
      var value = cleanText(dataset[prop]);
      labels[key] = value || FALLBACK_LABELS[key];
    }
    return labels;
  }

  function getSiteLang(doc) {
    var htmlLang = doc && doc.documentElement && doc.documentElement.dataset ? doc.documentElement.dataset.lang : "";
    var bodyLang = doc && doc.body && doc.body.dataset ? doc.body.dataset.lang : "";
    var lang = cleanText(htmlLang || bodyLang || "es").toLowerCase();
    return lang.indexOf("en") === 0 ? "en" : "es";
  }

  function getStorage(win) {
    try {
      var host = win || global;
      if (!host || !host.localStorage) return null;
      return host.localStorage;
    } catch (_err) {
      return null;
    }
  }

  function emptyProgress() {
    return { sections: {}, steps: {} };
  }

  function sanitizeProgress(raw) {
    var data = raw;
    if (typeof raw === "string") {
      if (!raw.trim()) return emptyProgress();
      try {
        data = JSON.parse(raw);
      } catch (_err) {
        return emptyProgress();
      }
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return emptyProgress();
    var out = emptyProgress();
    if (data.sections && typeof data.sections === "object" && !Array.isArray(data.sections)) {
      var sectionKeys = Object.keys(data.sections);
      for (var i = 0; i < sectionKeys.length; i += 1) {
        var sk = sectionKeys[i];
        if (sk && sk !== "__proto__" && data.sections[sk] === true) {
          out.sections[sk] = true;
        }
      }
    }
    if (data.steps && typeof data.steps === "object" && !Array.isArray(data.steps)) {
      var stepKeys = Object.keys(data.steps);
      for (var j = 0; j < stepKeys.length; j += 1) {
        var tk = stepKeys[j];
        var tv = data.steps[tk];
        if (tk && tk !== "__proto__" && typeof tv === "number" && isFinite(tv) && tv >= 0) {
          out.steps[tk] = Math.min(MAX_STEP_NUMBER, Math.floor(tv));
        }
      }
    }
    return out;
  }

  function readProgress(storage) {
    if (!storage) return emptyProgress();
    try {
      return sanitizeProgress(storage.getItem(PROGRESS_KEY));
    } catch (_err) {
      return emptyProgress();
    }
  }

  function writeProgress(storage, progress) {
    if (!storage) return false;
    try {
      storage.setItem(PROGRESS_KEY, JSON.stringify(sanitizeProgress(progress)));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function markSectionComplete(progress, slug) {
    var next = sanitizeProgress(progress);
    var cleanSlug = cleanText(slug);
    if (cleanSlug) next.sections[cleanSlug] = true;
    return next;
  }

  function setStepProgress(progress, slug, stepNumber) {
    var next = sanitizeProgress(progress);
    var cleanSlug = cleanText(slug);
    var value = Number(stepNumber);
    if (cleanSlug && isFinite(value) && value >= 0) {
      next.steps[cleanSlug] = Math.min(MAX_STEP_NUMBER, Math.floor(value));
    }
    return next;
  }

  function sanitizeLabDraft(raw) {
    var data = raw;
    if (typeof raw === "string") {
      if (!raw.trim()) return null;
      try {
        data = JSON.parse(raw);
      } catch (_err) {
        return null;
      }
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    if (typeof data.code !== "string") return null;
    var rawLang = typeof data.lang === "string" ? cleanText(data.lang).toLowerCase() : "";
    var lang = rawLang === "es" || rawLang === "en" ? rawLang : "";
    return {
      code: data.code,
      title: typeof data.title === "string" ? data.title : "",
      lang: lang
    };
  }

  function readLabDraft(storage) {
    if (!storage) return null;
    try {
      return sanitizeLabDraft(storage.getItem(LAB_DRAFT_KEY));
    } catch (_err) {
      return null;
    }
  }

  function writeLabDraft(storage, draft) {
    var clean = sanitizeLabDraft(draft);
    if (!storage || !clean) return false;
    try {
      storage.setItem(LAB_DRAFT_KEY, JSON.stringify(clean));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function parsePresets(raw) {
    var data = raw;
    if (typeof raw === "string") {
      if (!raw.trim()) return [];
      try {
        data = JSON.parse(raw);
      } catch (_err) {
        return [];
      }
    }
    if (!Array.isArray(data)) return [];
    var result = [];
    var seen = {};
    for (var i = 0; i < data.length; i += 1) {
      var item = data[i];
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      var id = cleanText(item.id);
      if (!id || seen[id] || typeof item.code !== "string") continue;
      var titles = item.title && typeof item.title === "object" && !Array.isArray(item.title) ? item.title : {};
      var levelRaw = Number(item.level);
      var level = isFinite(levelRaw) ? Math.max(0, Math.min(3, Math.floor(levelRaw))) : 0;
      seen[id] = true;
      result.push({
        id: id,
        title: {
          es: cleanText(titles.es) || id,
          en: cleanText(titles.en) || cleanText(titles.es) || id
        },
        level: level,
        code: item.code
      });
    }
    return result;
  }

  function localizedPresetTitle(preset, lang) {
    if (!preset || !preset.title) return "";
    if (lang === "en") return cleanText(preset.title.en) || cleanText(preset.title.es) || cleanText(preset.id);
    return cleanText(preset.title.es) || cleanText(preset.title.en) || cleanText(preset.id);
  }

  function resolveInitialStep(search, hash, total) {
    var count = Math.max(0, Math.floor(Number(total) || 0));
    if (count <= 1) return 0;
    var parsed = null;
    if (search) {
      try {
        var params = new URLSearchParams(String(search));
        var raw = params.get("paso");
        if (raw && /^\d+$/.test(raw)) parsed = parseInt(raw, 10);
      } catch (_err) {
        parsed = null;
      }
    }
    if (parsed === null && hash) {
      var match = /^#paso-(\d+)$/i.exec(String(hash));
      if (match) parsed = parseInt(match[1], 10);
    }
    if (parsed === null || !isFinite(parsed)) return 0;
    return Math.max(0, Math.min(count - 1, parsed - 1));
  }

  function countLines(text) {
    var value = text === null || typeof text === "undefined" ? "" : String(text);
    if (!value.length) return 1;
    return value.split("\n").length;
  }

  function buildGutterText(lineCount) {
    var count = Math.max(1, Math.floor(Number(lineCount) || 1));
    var lines = [];
    for (var i = 1; i <= count; i += 1) lines.push(String(i));
    return lines.join("\n");
  }

  function tokenizeWithSpec(source, spec) {
    var text = source === null || typeof source === "undefined" ? "" : String(source);
    var tokens = [];
    var i = 0;
    var pendingName = null;
    var expectCommand = Boolean(spec.shellCommands);
    var lineComments = spec.lineComments || [];
    var blockComments = spec.blockComments || [];
    var quotes = spec.quotes || {};
    var operators = spec.operators || "";
    var rawPrefixes = spec.rawPrefixes || [];
    var numberPattern = spec.numberPattern || /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)/;

    function push(type, value) {
      if (!value) return;
      tokens.push({ type: type, text: value });
    }
    function startsWithAt(pos, str) {
      return text.slice(pos, pos + str.length) === str;
    }
    function isIdentStart(ch) {
      return !!ch && /[A-Za-z_]/.test(ch);
    }
    function isIdentPart(ch) {
      return !!ch && /[A-Za-z0-9_]/.test(ch);
    }
    function atLineStart(pos) {
      var k = pos - 1;
      while (k >= 0 && text.charAt(k) !== "\n") {
        if (text.charAt(k) !== " " && text.charAt(k) !== "\t") return false;
        k -= 1;
      }
      return true;
    }
    function consumeQuoted(start, quoteChar, allowEscape) {
      var j = start + 1;
      while (j < text.length) {
        var c = text.charAt(j);
        if (allowEscape && c === "\\") {
          j += 2;
          continue;
        }
        if (c === quoteChar) return j + 1;
        j += 1;
      }
      return j;
    }
    function isCommentStartAt(pos, comment) {
      if (!startsWithAt(pos, comment)) return false;
      if (spec.hashRequiresBoundary && comment.charAt(0) === "#") {
        if (pos > 0) {
          var prev = text.charAt(pos - 1);
          if (!/[\s;|&()]/.test(prev)) return false;
        }
      }
      return true;
    }
    function isTokenStartAt(pos) {
      var c = text.charAt(pos);
      if (!c) return false;
      for (var l = 0; l < lineComments.length; l += 1) {
        if (isCommentStartAt(pos, lineComments[l])) return true;
      }
      for (var b = 0; b < blockComments.length; b += 1) {
        if (startsWithAt(pos, blockComments[b][0])) return true;
      }
      for (var r = 0; r < rawPrefixes.length; r += 1) {
        if (c === rawPrefixes[r] && text.charAt(pos + 1) === "\"") return true;
      }
      if (Object.prototype.hasOwnProperty.call(quotes, c)) return true;
      if (spec.attributes && c === spec.attributes && isIdentStart(text.charAt(pos + 1))) return true;
      if (spec.dotDirectives && c === "." && isIdentStart(text.charAt(pos + 1))) return true;
      if (spec.hexColors && c === "#" && /[0-9a-fA-F]/.test(text.charAt(pos + 1))) return true;
      if (spec.preprocessor && c === "#" && atLineStart(pos)) return true;
      if (spec.variables && c === spec.variables) return true;
      if (spec.flags && c === "-" && (pos === 0 || /[\s;|&()]/.test(text.charAt(pos - 1))) && /[A-Za-z-]/.test(text.charAt(pos + 1))) return true;
      if ((c >= "0" && c <= "9") || (c === "." && text.charAt(pos + 1) >= "0" && text.charAt(pos + 1) <= "9")) return true;
      if (isIdentStart(c)) return true;
      if (operators && operators.indexOf(c) !== -1) return true;
      return false;
    }

    while (i < text.length) {
      var ch = text.charAt(i);
      var handled = false;

      for (var l2 = 0; l2 < lineComments.length; l2 += 1) {
        if (isCommentStartAt(i, lineComments[l2])) {
          var lineEnd = i + lineComments[l2].length;
          while (lineEnd < text.length && text.charAt(lineEnd) !== "\n") lineEnd += 1;
          push("comment", text.slice(i, lineEnd));
          i = lineEnd;
          handled = true;
          break;
        }
      }
      if (handled) continue;

      for (var b2 = 0; b2 < blockComments.length; b2 += 1) {
        var pair = blockComments[b2];
        if (startsWithAt(i, pair[0])) {
          var blockEnd = i + pair[0].length;
          var closePos = text.indexOf(pair[1], blockEnd);
          blockEnd = closePos === -1 ? text.length : closePos + pair[1].length;
          push("comment", text.slice(i, blockEnd));
          i = blockEnd;
          handled = true;
          break;
        }
      }
      if (handled) continue;

      for (var r2 = 0; r2 < rawPrefixes.length; r2 += 1) {
        if (ch === rawPrefixes[r2] && text.charAt(i + 1) === "\"") {
          var rawEnd = i + 2;
          while (rawEnd < text.length) {
            if (text.charAt(rawEnd) === "\"") {
              rawEnd += 1;
              break;
            }
            rawEnd += 1;
          }
          push("string", text.slice(i, rawEnd));
          i = rawEnd;
          handled = true;
          break;
        }
      }
      if (handled) continue;

      if (Object.prototype.hasOwnProperty.call(quotes, ch)) {
        var stringEnd = consumeQuoted(i, ch, Boolean(quotes[ch]));
        push("string", text.slice(i, stringEnd));
        i = stringEnd;
        continue;
      }

      if (spec.attributes && ch === spec.attributes && isIdentStart(text.charAt(i + 1))) {
        var attrEnd = i + 2;
        while (attrEnd < text.length && isIdentPart(text.charAt(attrEnd))) attrEnd += 1;
        push("keyword", text.slice(i, attrEnd));
        i = attrEnd;
        continue;
      }

      if (spec.dotDirectives && ch === "." && isIdentStart(text.charAt(i + 1))) {
        var dirEnd = i + 2;
        while (dirEnd < text.length && isIdentPart(text.charAt(dirEnd))) dirEnd += 1;
        push("keyword", text.slice(i, dirEnd));
        i = dirEnd;
        continue;
      }

      if (spec.hexColors && ch === "#" && /[0-9a-fA-F]/.test(text.charAt(i + 1))) {
        var hexMatch = /^#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})/.exec(text.slice(i));
        if (hexMatch) {
          push("number", hexMatch[0]);
          i += hexMatch[0].length;
          continue;
        }
      }

      if (spec.preprocessor && ch === "#" && atLineStart(i)) {
        var preEnd = i + 1;
        while (preEnd < text.length && isIdentPart(text.charAt(preEnd))) preEnd += 1;
        push("keyword", text.slice(i, preEnd));
        i = preEnd;
        continue;
      }

      if (spec.variables && ch === spec.variables) {
        var varEnd = i + 1;
        if (text.charAt(varEnd) === "{") {
          var closeVar = text.indexOf("}", varEnd);
          varEnd = closeVar === -1 ? text.length : closeVar + 1;
        } else if (varEnd < text.length && /[A-Za-z0-9_?$!#@*-]/.test(text.charAt(varEnd))) {
          varEnd += 1;
          while (varEnd < text.length && /[A-Za-z0-9_]/.test(text.charAt(varEnd))) varEnd += 1;
        }
        if (varEnd > i + 1) {
          push(spec.variableType || "type", text.slice(i, varEnd));
          i = varEnd;
          continue;
        }
      }

      if (spec.flags && ch === "-" && (i === 0 || /[\s;|&()]/.test(text.charAt(i - 1))) && /[A-Za-z-]/.test(text.charAt(i + 1))) {
        var flagMatch = /^--?[A-Za-z0-9][A-Za-z0-9_-]*/.exec(text.slice(i));
        if (flagMatch) {
          push("type", flagMatch[0]);
          i += flagMatch[0].length;
          continue;
        }
      }

      if ((ch >= "0" && ch <= "9") || (ch === "." && text.charAt(i + 1) >= "0" && text.charAt(i + 1) <= "9")) {
        var numberMatch = numberPattern.exec(text.slice(i));
        if (numberMatch) {
          push("number", numberMatch[0]);
          i += numberMatch[0].length;
          continue;
        }
      }

      if (isIdentStart(ch)) {
        var wordEnd = i + 1;
        while (wordEnd < text.length && isIdentPart(text.charAt(wordEnd))) wordEnd += 1;
        var word = text.slice(i, wordEnd);
        if (spec.labels && text.charAt(wordEnd) === ":") {
          push("function", text.slice(i, wordEnd + 1));
          i = wordEnd + 1;
          continue;
        }
        var look = wordEnd;
        while (look < text.length && (text.charAt(look) === " " || text.charAt(look) === "\t")) look += 1;
        var type = "plain";
        if (pendingName) {
          type = pendingName;
          pendingName = null;
        } else if (spec.keywords && spec.keywords[word]) {
          type = "keyword";
          if (spec.declares && spec.declares[word] && look < text.length && isIdentStart(text.charAt(look))) {
            pendingName = spec.declares[word];
          }
          if (spec.shellCommands) {
            expectCommand = word === "then" || word === "do" || word === "else" || word === "elif" || word === "if" || word === "while" || word === "until";
          }
        } else if (spec.types && spec.types[word]) {
          type = "type";
        } else if (spec.shellCommands && expectCommand) {
          type = "function";
        } else if (spec.functionCalls && text.charAt(look) === "(") {
          type = "function";
        } else if (spec.capitalAsType && /^[A-Z]/.test(word)) {
          type = "type";
        }
        if (spec.shellCommands && type !== "plain" && type !== "keyword") expectCommand = false;
        push(type, word);
        i = wordEnd;
        continue;
      }

      if (operators && operators.indexOf(ch) !== -1) {
        push("operator", ch);
        if (spec.shellCommands && (ch === "|" || ch === ";" || ch === "&" || ch === "(")) expectCommand = true;
        i += 1;
        continue;
      }

      var plainEnd = i + 1;
      while (plainEnd < text.length && !isTokenStartAt(plainEnd)) plainEnd += 1;
      var plainText = text.slice(i, plainEnd);
      if (spec.shellCommands) {
        if (plainText.indexOf("\n") !== -1 || /[;|&()]/.test(plainText)) expectCommand = true;
        else if (expectCommand && /\S/.test(plainText)) expectCommand = false;
      }
      push("plain", plainText);
      i = plainEnd;
    }
    return tokens;
  }

  function tokenizeBlood(source) {
    return tokenizeWithSpec(source, {
      lineComments: ["//"],
      quotes: { "\"": true, "'": true },
      rawPrefixes: ["r"],
      attributes: "@",
      hexColors: true,
      keywords: BLOOD_KEYWORDS,
      types: BLOOD_TYPES,
      declares: { fn: "function", struct: "type", enum: "type", trait: "type" },
      capitalAsType: true,
      functionCalls: true,
      numberPattern: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:[ui](?:8|16|32|64)|f(?:32|64))?)/,
      operators: "+-*/%=<>!&|^~?:"
    });
  }

  function tokenizeGo(source) {
    var keywords = {
      break: true, default: true, func: true, interface: true, select: true, case: true,
      defer: true, go: true, map: true, struct: true, chan: true, else: true, goto: true,
      package: true, switch: true, const: true, fallthrough: true, if: true, range: true,
      type: true, continue: true, for: true, import: true, return: true, var: true,
      nil: true, true: true, false: true, iota: true
    };
    var types = {
      bool: true, byte: true, complex64: true, complex128: true, error: true,
      float32: true, float64: true, int: true, int8: true, int16: true, int32: true, int64: true,
      rune: true, string: true, uint: true, uint8: true, uint16: true, uint32: true, uint64: true,
      uintptr: true, any: true, comparable: true
    };
    return tokenizeWithSpec(source, {
      lineComments: ["//"],
      blockComments: [["/*", "*/"]],
      quotes: { "\"": true, "'": true, "`": false },
      keywords: keywords,
      types: types,
      declares: { func: "function", type: "type", struct: "type", interface: "type" },
      capitalAsType: true,
      functionCalls: true,
      numberPattern: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?i?)/,
      operators: "+-*/%=<>!&|^~?:."
    });
  }

  function tokenizeShell(source) {
    var keywords = {
      if: true, then: true, else: true, elif: true, fi: true, for: true, while: true,
      until: true, do: true, done: true, case: true, esac: true, in: true, function: true,
      export: true, local: true, readonly: true, return: true, set: true, unset: true,
      source: true, alias: true, true: true, false: true
    };
    return tokenizeWithSpec(source, {
      lineComments: ["#"],
      hashRequiresBoundary: true,
      quotes: { "\"": true, "'": false },
      keywords: keywords,
      shellCommands: true,
      variables: "$",
      variableType: "type",
      flags: true,
      functionCalls: false,
      numberPattern: /^\d+(?:\.\d+)*/,
      operators: "|&;<>()$=!"
    });
  }

  function tokenizeC(source) {
    var keywords = {
      auto: true, break: true, case: true, const: true, continue: true, default: true,
      do: true, else: true, enum: true, extern: true, for: true, goto: true, if: true,
      inline: true, register: true, restrict: true, return: true, sizeof: true,
      static: true, struct: true, switch: true, typedef: true, union: true, volatile: true,
      while: true, _Bool: true, _Static_assert: true, NULL: true, true: true, false: true
    };
    var types = {
      void: true, char: true, short: true, int: true, long: true, float: true, double: true,
      signed: true, unsigned: true, bool: true, size_t: true, ssize_t: true, ptrdiff_t: true,
      int8_t: true, int16_t: true, int32_t: true, int64_t: true,
      uint8_t: true, uint16_t: true, uint32_t: true, uint64_t: true, FILE: true
    };
    return tokenizeWithSpec(source, {
      lineComments: ["//"],
      blockComments: [["/*", "*/"]],
      quotes: { "\"": true, "'": true },
      keywords: keywords,
      types: types,
      declares: { struct: "type", enum: "type", union: "type", typedef: "type" },
      preprocessor: true,
      functionCalls: true,
      numberPattern: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?[uUlLfF]*)/,
      operators: "+-*/%=<>!&|^~?:."
    });
  }

  function tokenizeJs(source) {
    var keywords = {
      await: true, break: true, case: true, catch: true, class: true, const: true,
      continue: true, debugger: true, default: true, delete: true, do: true, else: true,
      export: true, extends: true, finally: true, for: true, function: true, if: true,
      import: true, in: true, instanceof: true, let: true, new: true, return: true,
      static: true, super: true, switch: true, this: true, throw: true, try: true,
      typeof: true, var: true, void: true, while: true, with: true, yield: true,
      async: true, of: true, true: true, false: true, null: true, undefined: true,
      NaN: true, Infinity: true
    };
    var types = {
      Array: true, Object: true, String: true, Number: true, Boolean: true, Promise: true,
      Map: true, Set: true, WeakMap: true, WeakSet: true, Date: true, RegExp: true,
      Error: true, JSON: true, Math: true, console: true, Symbol: true, BigInt: true,
      Function: true, Uint8Array: true, Uint32Array: true, ArrayBuffer: true
    };
    return tokenizeWithSpec(source, {
      lineComments: ["//"],
      blockComments: [["/*", "*/"]],
      quotes: { "\"": true, "'": true, "`": true },
      keywords: keywords,
      types: types,
      declares: { function: "function", class: "type" },
      capitalAsType: true,
      functionCalls: true,
      numberPattern: /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?n?)/,
      operators: "+-*/%=<>!&|^~?:."
    });
  }

  function tokenizeAsm(source) {
    var keywords = {
      mov: true, movzx: true, movsx: true, lea: true, push: true, pop: true, call: true,
      ret: true, jmp: true, je: true, jne: true, jz: true, jnz: true, jg: true, jl: true,
      jge: true, jle: true, cmp: true, test: true, add: true, sub: true, imul: true,
      mul: true, xor: true, and: true, or: true, not: true, neg: true, syscall: true,
      int: true, nop: true, inc: true, dec: true, shl: true, shr: true, sar: true,
      cld: true, std: true, rep: true, movs: true, stos: true, lods: true,
      section: true, global: true, extern: true, db: true, dw: true, dd: true, dq: true,
      text: true, data: true, bss: true, asciz: true, ascii: true
    };
    var registers = {
      rax: true, rbx: true, rcx: true, rdx: true, rsi: true, rdi: true, rbp: true, rsp: true,
      r8: true, r9: true, r10: true, r11: true, r12: true, r13: true, r14: true, r15: true,
      eax: true, ebx: true, ecx: true, edx: true, esi: true, edi: true, ebp: true, esp: true,
      ax: true, bx: true, cx: true, dx: true, si: true, di: true, bp: true, sp: true,
      al: true, ah: true, bl: true, bh: true, cl: true, ch: true, dl: true, dh: true,
      rip: true, eip: true, xmm0: true, xmm1: true, xmm2: true, xmm3: true,
      x0: true, x1: true, x2: true, x3: true, x4: true, x5: true, lr: true, pc: true
    };
    return tokenizeWithSpec(source, {
      lineComments: [";", "#"],
      quotes: { "\"": true, "'": true },
      keywords: keywords,
      types: registers,
      labels: true,
      dotDirectives: true,
      functionCalls: false,
      numberPattern: /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+)/,
      operators: ",+-*[]()"
    });
  }

  function tokenizeJson(source) {
    return tokenizeWithSpec(source, {
      quotes: { "\"": true },
      keywords: { true: true, false: true, null: true },
      functionCalls: false,
      numberPattern: /^(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/,
      operators: ""
    });
  }

  function tokenizeByLang(lang, source) {
    var key = String(lang || "").toLowerCase();
    if (key === "blood" || key === "bloodrun") return tokenizeBlood(source);
    if (key === "go") return tokenizeGo(source);
    if (key === "sh" || key === "bash" || key === "shell" || key === "console" || key === "zsh") return tokenizeShell(source);
    if (key === "c" || key === "h" || key === "cpp" || key === "cxx") return tokenizeC(source);
    if (key === "js" || key === "javascript" || key === "mjs" || key === "ts") return tokenizeJs(source);
    if (key === "asm" || key === "s" || key === "nasm") return tokenizeAsm(source);
    if (key === "json") return tokenizeJson(source);
    return null;
  }

  function renderTokens(doc, target, tokens) {
    if (!target) return;
    target.textContent = "";
    for (var i = 0; i < tokens.length; i += 1) {
      var token = tokens[i];
      if (!token || !token.text) continue;
      if (token.type === "plain") {
        target.appendChild(doc.createTextNode(token.text));
      } else {
        var span = doc.createElement("span");
        span.className = "tok tok--" + token.type;
        span.textContent = token.text;
        target.appendChild(span);
      }
    }
  }

  function renderBloodHighlight(doc, target, tokens) {
    renderTokens(doc, target, tokens);
  }

  function fallbackCopy(doc, win, element) {
    try {
      var selection = win.getSelection ? win.getSelection() : null;
      if (!selection || typeof doc.createRange !== "function") return false;
      var range = doc.createRange();
      range.selectNodeContents(element);
      selection.removeAllRanges();
      selection.addRange(range);
      if (typeof doc.execCommand === "function") return Boolean(doc.execCommand("copy"));
      return false;
    } catch (_err) {
      return false;
    }
  }

  function copyText(doc, win, text, element) {
    try {
      var clipboard = win.navigator && win.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") {
        return clipboard.writeText(text).then(
          function () { return true; },
          function () { return fallbackCopy(doc, win, element); }
        );
      }
    } catch (_err) {
      /* fallback de selección */
    }
    return Promise.resolve(fallbackCopy(doc, win, element));
  }

  function setupButtonFeedback(win, button, idleLabel, activeLabel, activeClass) {
    var timer = null;
    function reset() {
      if (timer) {
        win.clearTimeout(timer);
        timer = null;
      }
      button.textContent = idleLabel;
      if (button.classList) button.classList.remove(activeClass);
    }
    reset();
    return {
      flash: function () {
        if (timer) win.clearTimeout(timer);
        button.textContent = activeLabel;
        if (button.classList) button.classList.add(activeClass);
        timer = win.setTimeout(reset, FEEDBACK_MS);
      },
      reset: reset
    };
  }

  function initTopbar(doc, win, labels) {
    var toggle = doc.querySelector("[data-nav-toggle]");
    var body = doc.body;
    if (!toggle || !body) return;
    body.classList.add("has-nav-toggle");
    var backdrop = doc.querySelector("[data-nav-backdrop]");
    if (!backdrop) {
      backdrop = doc.createElement("div");
      backdrop.className = "nav-backdrop";
      backdrop.setAttribute("data-nav-backdrop", "");
      backdrop.setAttribute("aria-hidden", "true");
      body.appendChild(backdrop);
    }
    var open = false;
    function setOpen(next, restoreFocus) {
      open = Boolean(next);
      body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? labels.close : labels.menu;
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
      if (!open && restoreFocus && typeof toggle.focus === "function") {
        toggle.focus({ preventScroll: true });
      }
    }
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = labels.menu;
    toggle.addEventListener("click", function () {
      setOpen(!open, false);
    });
    backdrop.addEventListener("click", function () {
      if (open) setOpen(false, true);
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false, true);
      }
    });
    var nav = doc.querySelector(".topbar__nav");
    if (nav) {
      nav.addEventListener("click", function (event) {
        var target = event.target;
        if (open && target && target.closest && target.closest("a[href]")) setOpen(false, false);
      });
    }
    if (typeof win.matchMedia === "function") {
      var media = win.matchMedia(MOBILE_QUERY);
      var onChange = function (event) {
        if (event && !event.matches && open) setOpen(false, false);
      };
      if (media && typeof media.addEventListener === "function") media.addEventListener("change", onChange);
      else if (media && typeof media.addListener === "function") media.addListener(onChange);
    }
  }

  function setupMedia(doc, win) {
    var videos = doc.querySelectorAll("video");
    if (!videos || !videos.length) return;
    var list = [];
    for (var i = 0; i < videos.length; i += 1) list.push(videos[i]);
    if (!list.length) return;

    function apply() {
      var reduce = false;
      if (typeof win.matchMedia === "function") {
        var media = win.matchMedia(REDUCED_MOTION_QUERY);
        reduce = Boolean(media && media.matches);
      }
      if (doc.documentElement && doc.documentElement.classList) {
        doc.documentElement.classList.toggle("reduced-motion", reduce);
      }
      for (var j = 0; j < list.length; j += 1) {
        var video = list[j];
        if (reduce) {
          if (typeof video.removeAttribute === "function") video.removeAttribute("autoplay");
          try {
            if (typeof video.pause === "function") video.pause();
          } catch (_err) {
            /* ignora */
          }
          if (typeof video.setAttribute === "function") video.setAttribute("data-motion", "reduced");
        } else {
          video.muted = true;
          if (typeof video.setAttribute === "function") {
            video.setAttribute("autoplay", "");
            video.setAttribute("muted", "");
            video.setAttribute("data-motion", "auto");
          }
          try {
            if (typeof video.play === "function") {
              var played = video.play();
              if (played && typeof played.catch === "function") played.catch(function () {});
            }
          } catch (_err) {
            /* autoplay bloqueado por el navegador */
          }
        }
      }
    }

    apply();
    if (typeof win.matchMedia === "function") {
      var media = win.matchMedia(REDUCED_MOTION_QUERY);
      if (media && typeof media.addEventListener === "function") media.addEventListener("change", apply);
      else if (media && typeof media.addListener === "function") media.addListener(apply);
    }
  }

  function setupReveal(doc, win) {
    var nodes = doc.querySelectorAll("[data-reveal]");
    if (!nodes || !nodes.length) return;
    var list = [];
    for (var i = 0; i < nodes.length; i += 1) list.push(nodes[i]);
    var reduce = false;
    if (typeof win.matchMedia === "function") {
      var media = win.matchMedia(REDUCED_MOTION_QUERY);
      reduce = Boolean(media && media.matches);
    }
    if (reduce || typeof win.IntersectionObserver !== "function") {
      for (var j = 0; j < list.length; j += 1) {
        if (list[j].classList) list[j].classList.add("is-visible");
      }
      return;
    }
    var observer = new win.IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k += 1) {
        var entry = entries[k];
        if (entry && entry.isIntersecting) {
          if (entry.target.classList) entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    for (var m = 0; m < list.length; m += 1) observer.observe(list[m]);
  }

  function initStage(doc, win, labels) {
    var stepNodes = doc.querySelectorAll("[data-steps] .step[data-step]");
    if (!stepNodes || !stepNodes.length) return null;
    var steps = [];
    for (var i = 0; i < stepNodes.length; i += 1) steps.push(stepNodes[i]);
    steps.sort(function (a, b) {
      return (Number(a.getAttribute("data-step")) || 0) - (Number(b.getAttribute("data-step")) || 0);
    });
    var total = steps.length;
    var linkNodes = doc.querySelectorAll("[data-step-goto]");
    var links = [];
    for (var j = 0; j < linkNodes.length; j += 1) links.push(linkNodes[j]);
    var prevButton = doc.querySelector("[data-step-prev]");
    var nextButton = doc.querySelector("[data-step-next]");
    var finishLink = doc.querySelector("[data-step-finish]");
    var nowEl = doc.querySelector("[data-step-now]");
    var totalEl = doc.querySelector("[data-step-total]");
    var progressEl = doc.querySelector("[data-step-progress]");
    var root = doc.documentElement;
    var slug = "";
    if (root && root.dataset) slug = cleanText(root.dataset.slug);
    if (!slug) {
      var lesson = doc.querySelector("[data-lesson]");
      if (lesson && lesson.dataset) slug = cleanText(lesson.dataset.lesson);
      else if (lesson && typeof lesson.getAttribute === "function") slug = cleanText(lesson.getAttribute("data-lesson"));
    }
    var storage = getStorage(win);
    var progress = readProgress(storage);
    var search = win.location ? win.location.search : "";
    var hash = win.location ? win.location.hash : "";
    var active = resolveInitialStep(search, hash, total);

    function isEditableTarget(target) {
      if (!target) return false;
      var tag = String(target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      if (target.isContentEditable) return true;
      if (target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return true;
      return false;
    }

    function persistStep() {
      progress = setStepProgress(progress, slug, active + 1);
      writeProgress(storage, progress);
    }

    function persistComplete() {
      progress = setStepProgress(progress, slug, total);
      progress = markSectionComplete(progress, slug);
      writeProgress(storage, progress);
    }

    function updateUrl() {
      if (!win.history || typeof win.history.replaceState !== "function" || !win.location || !win.location.href) return;
      try {
        var url = new URL(win.location.href);
        url.searchParams.set("paso", String(active + 1));
        win.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (_err) {
        /* URL no disponible */
      }
    }

    function render(save, syncUrl) {
      for (var s = 0; s < steps.length; s += 1) {
        var step = steps[s];
        var isActive = s === active;
        if (isActive) {
          step.removeAttribute("hidden");
          step.setAttribute("data-active", "");
          if (step.classList) step.classList.add("is-active");
        } else {
          step.setAttribute("hidden", "");
          step.removeAttribute("data-active");
          if (step.classList) step.classList.remove("is-active");
        }
      }
      for (var l = 0; l < links.length; l += 1) {
        var link = links[l];
        var idx = Number(link.getAttribute("data-step-goto"));
        var activeLink = idx === active;
        if (link.classList) link.classList.toggle("is-active", activeLink);
        if (activeLink) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      }
      if (prevButton) prevButton.disabled = active <= 0;
      if (nextButton) {
        nextButton.hidden = active >= total - 1;
        nextButton.disabled = active >= total - 1;
      }
      if (finishLink) finishLink.hidden = active < total - 1;
      if (nowEl) nowEl.textContent = formatStepNumber(active + 1);
      if (totalEl) totalEl.textContent = formatStepNumber(total);
      if (progressEl) {
        progressEl.max = String(total);
        progressEl.value = String(active + 1);
        progressEl.textContent = (active + 1) + " / " + total;
      }
      if (save) persistStep();
      if (syncUrl) updateUrl();
    }

    function goTo(index, opts) {
      var target = Number(index);
      if (!isFinite(target)) return;
      var clamped = Math.max(0, Math.min(total - 1, Math.floor(target)));
      if (clamped === active && !(opts && opts.force)) return;
      active = clamped;
      render(true, true);
      if (opts && opts.scroll) {
        var reduced = false;
        if (typeof win.matchMedia === "function") {
          var media = win.matchMedia(REDUCED_MOTION_QUERY);
          reduced = Boolean(media && media.matches);
        }
        var head = doc.querySelector(".stage__head");
        if (head && typeof head.scrollIntoView === "function") {
          head.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      }
    }

    if (prevButton) {
      prevButton.addEventListener("click", function () {
        if (active > 0) goTo(active - 1, { scroll: true });
      });
    }
    if (nextButton) {
      nextButton.addEventListener("click", function () {
        if (active < total - 1) goTo(active + 1, { scroll: true });
      });
    }
    for (var n = 0; n < links.length; n += 1) {
      (function (link) {
        link.addEventListener("click", function () {
          goTo(Number(link.getAttribute("data-step-goto")), { scroll: true });
        });
      })(links[n]);
    }
    if (finishLink) {
      finishLink.addEventListener("click", function () {
        persistComplete();
      });
    }
    doc.addEventListener("keydown", function (event) {
      if (!event || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (isEditableTarget(event.target)) return;
      if (event.key === "ArrowLeft" && active > 0) {
        event.preventDefault();
        goTo(active - 1, { scroll: true });
      } else if (event.key === "ArrowRight" && active < total - 1) {
        event.preventDefault();
        goTo(active + 1, { scroll: true });
      }
    });

    render(false, false);
    return {
      getIndex: function () { return active; },
      getTotal: function () { return total; },
      goTo: goTo,
      steps: steps
    };
  }

  function initMap(doc, win, labels) {
    var rows = doc.querySelectorAll(".lesson-row[data-slug]");
    if (!rows || !rows.length) return;
    var storage = getStorage(win);
    var progress = readProgress(storage);
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var slug = cleanText(row.getAttribute("data-slug"));
      if (!slug) continue;
      if (row.classList) row.classList.toggle("is-done", progress.sections[slug] === true);
    }
    void labels;
  }

  function initCompareIndex(doc, win, labels) {
    var itemNodes = doc.querySelectorAll(".compare-index__item[data-compare-link]");
    var sectionNodes = doc.querySelectorAll(".compare[data-compare]");
    if (!itemNodes || !itemNodes.length || !sectionNodes || !sectionNodes.length) return null;
    var items = [];
    var itemById = {};
    for (var i = 0; i < itemNodes.length; i += 1) {
      var itemNode = itemNodes[i];
      var itemId = cleanText(itemNode.getAttribute("data-compare-link"));
      if (!itemId || itemById[itemId]) continue;
      itemById[itemId] = itemNode;
      items.push({ id: itemId, node: itemNode });
    }
    var sections = [];
    for (var j = 0; j < sectionNodes.length; j += 1) {
      var sectionNode = sectionNodes[j];
      var sectionId = cleanText(sectionNode.getAttribute("data-compare"));
      if (!sectionId || !itemById[sectionId]) continue;
      sections.push({ id: sectionId, node: sectionNode });
    }
    if (!items.length || !sections.length) return null;

    var currentId = "";
    var clickTargetId = "";
    var clickTargetTime = 0;
    var visibleRatios = {};
    var ticking = false;

    function setActive(id) {
      if (!id || !itemById[id]) return;
      currentId = id;
      for (var k = 0; k < items.length; k += 1) {
        var entry = items[k];
        var active = entry.id === id;
        if (active) entry.node.setAttribute("aria-current", "true");
        else entry.node.removeAttribute("aria-current");
        if (entry.node.classList) entry.node.classList.toggle("is-active", active);
      }
    }

    function hasLayout() {
      return typeof sections[0].node.getBoundingClientRect === "function";
    }

    function getThreshold() {
      var topbar = doc.querySelector(".topbar");
      var topbarHeight = topbar && typeof topbar.getBoundingClientRect === "function" ? topbar.getBoundingClientRect().height || 0 : 0;
      var threshold = Math.max(COMPARE_ACTIVE_OFFSET_PX, topbarHeight + COMPARE_TOP_GAP_PX);
      if (typeof win.getComputedStyle === "function") {
        var scrollPaddingTop = 0;
        var scrollMarginTop = 0;
        try {
          var htmlStyle = win.getComputedStyle(doc.documentElement);
          if (htmlStyle) scrollPaddingTop = parseFloat(htmlStyle.scrollPaddingTop) || 0;
        } catch (_err) {
          scrollPaddingTop = 0;
        }
        try {
          var sectionStyle = win.getComputedStyle(sections[0].node);
          if (sectionStyle) scrollMarginTop = parseFloat(sectionStyle.scrollMarginTop) || 0;
        } catch (_err) {
          scrollMarginTop = 0;
        }
        if (scrollPaddingTop > 0 || scrollMarginTop > 0) {
          threshold = Math.max(threshold, scrollPaddingTop + scrollMarginTop + COMPARE_TOP_GAP_PX);
        }
      }
      return threshold;
    }

    function bottomOverride() {
      var docEl = doc.documentElement;
      var scrollTop = typeof win.scrollY === "number" ? win.scrollY : docEl && typeof docEl.scrollTop === "number" ? docEl.scrollTop : 0;
      var viewportHeight = typeof win.innerHeight === "number" ? win.innerHeight : docEl && typeof docEl.clientHeight === "number" ? docEl.clientHeight : 0;
      var scrollHeight = docEl ? Math.max(docEl.scrollHeight || 0, doc.body && doc.body.scrollHeight || 0) : 0;
      return viewportHeight > 0 && scrollHeight > 0 && scrollTop + viewportHeight >= scrollHeight - COMPARE_BOTTOM_EPSILON_PX;
    }

    function computeFromLayout(closestMode) {
      if (!hasLayout()) return "";
      var threshold = getThreshold();
      var chosen = sections[0].id;
      if (closestMode) {
        var bestDistance = Number.POSITIVE_INFINITY;
        for (var c = 0; c < sections.length; c += 1) {
          var rectC = sections[c].node.getBoundingClientRect();
          var topC = rectC && typeof rectC.top === "number" ? rectC.top : 0;
          var distance = Math.abs(topC - threshold);
          if (distance < bestDistance) {
            bestDistance = distance;
            chosen = sections[c].id;
          }
        }
      } else {
        for (var s = 0; s < sections.length; s += 1) {
          var rect = sections[s].node.getBoundingClientRect();
          if (rect && rect.top <= threshold) chosen = sections[s].id;
          else break;
        }
      }
      if (bottomOverride()) chosen = sections[sections.length - 1].id;
      return chosen;
    }

    function computeFromVisible() {
      var bestId = "";
      var bestRatio = 0;
      for (var s = 0; s < sections.length; s += 1) {
        var ratio = visibleRatios[sections[s].id] || 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = sections[s].id;
        }
      }
      return bestId;
    }

    function applyCandidate(chosen) {
      if (!chosen) return;
      if (clickTargetId) {
        var targetId = clickTargetId;
        var reached = chosen === targetId;
        var expired = Date.now() - clickTargetTime > COMPARE_CLICK_LOCK_MS;
        if (reached) {
          clickTargetId = "";
          setActive(targetId);
          return;
        }
        if (expired) {
          clickTargetId = "";
          var closest = computeFromLayout(true);
          setActive(closest || targetId || chosen);
        }
        return;
      }
      setActive(chosen);
    }

    function handleViewportChange() {
      var chosen = computeFromLayout(false);
      if (!chosen) chosen = computeFromVisible();
      if (!chosen && clickTargetId) chosen = clickTargetId;
      applyCandidate(chosen);
    }

    function requestViewportUpdate() {
      if (ticking) return;
      ticking = true;
      var raf = typeof win.requestAnimationFrame === "function"
        ? win.requestAnimationFrame.bind(win)
        : function (cb) { return win.setTimeout(cb, 16); };
      raf(function () {
        ticking = false;
        handleViewportChange();
      });
    }

    function releaseClickTarget() {
      clickTargetId = "";
    }

    for (var n = 0; n < items.length; n += 1) {
      (function (entry) {
        entry.node.addEventListener("click", function () {
          clickTargetId = entry.id;
          clickTargetTime = Date.now();
          setActive(entry.id);
        });
      })(items[n]);
    }

    setActive(sections[0].id);

    var observer = null;
    if (typeof win.IntersectionObserver === "function") {
      observer = new win.IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        for (var e = 0; e < entries.length; e += 1) {
          var entry = entries[e];
          if (!entry || !entry.target) continue;
          var target = entry.target;
          var id = typeof target.getAttribute === "function" ? cleanText(target.getAttribute("data-compare")) : "";
          if (!id) continue;
          visibleRatios[id] = entry.isIntersecting ? (entry.intersectionRatio || 1) : 0;
        }
        handleViewportChange();
      }, { root: null, rootMargin: "0px", threshold: [0, 0.25, 0.5, 0.75, 1] });
      for (var o = 0; o < sections.length; o += 1) observer.observe(sections[o].node);
    }

    if (typeof win.addEventListener === "function") {
      win.addEventListener("scroll", requestViewportUpdate, { passive: true });
      win.addEventListener("resize", requestViewportUpdate, { passive: true });
      win.addEventListener("wheel", releaseClickTarget, { passive: true });
      win.addEventListener("touchstart", releaseClickTarget, { passive: true });
      win.addEventListener("pointerdown", releaseClickTarget, { passive: true });
    }
    if (typeof doc.addEventListener === "function") {
      doc.addEventListener("keydown", releaseClickTarget);
    }

    if (hasLayout()) handleViewportChange();

    void labels;
    return {
      getActive: function () { return currentId; },
      setActive: setActive,
      observer: observer,
      update: handleViewportChange,
      disconnect: function () {
        if (observer && typeof observer.disconnect === "function") observer.disconnect();
      }
    };
  }

  function getLessonTitle(doc) {
    var titleEl = doc.querySelector(".stage__lesson-title");
    var title = titleEl ? cleanText(titleEl.textContent) : "";
    if (title) return title;
    var h1 = doc.querySelector(".stage__head h1");
    if (h1 && h1.textContent) {
      title = cleanText(h1.textContent);
      if (title) return title;
    }
    return cleanText(doc.title) || "ejemplo";
  }

  function getCodeTitle(doc, code) {
    if (code && typeof code.closest === "function") {
      var compare = code.closest(".compare");
      if (compare) {
        var compareTitle = compare.querySelector ? compare.querySelector(".compare__title") : null;
        var titleText = compareTitle ? cleanText(compareTitle.textContent) : "";
        if (titleText) return titleText;
      }
    }
    return getLessonTitle(doc);
  }

  function enhanceCodeBlock(doc, win, labels, code) {
    if (!code || !code.parentElement) return null;
    var pre = code.parentElement;
    if (!pre.parentNode) return null;
    if (pre.closest && pre.closest(".codeblock")) return null;
    if (pre.closest && pre.closest(".editor")) return null;
    if (code.closest && code.closest(".editor")) return null;
    var className = String(code.className || "");
    var match = /(?:^|\s)language-([A-Za-z0-9_-]+)/.exec(className);
    if (!match) return null;
    var lang = match[1].toLowerCase();
    if (CODE_SKIP_LANGS[lang]) return null;
    var source = code.textContent === null || typeof code.textContent === "undefined" ? "" : code.textContent;

    var wrapper = doc.createElement("div");
    wrapper.className = "codeblock";
    pre.parentNode.insertBefore(wrapper, pre);

    var head = doc.createElement("div");
    head.className = "codeblock__head";
    var langLabel = doc.createElement("span");
    langLabel.className = "codeblock__lang";
    langLabel.textContent = lang;
    var actions = doc.createElement("div");
    actions.className = "codeblock__actions";

    var copyButton = doc.createElement("button");
    copyButton.type = "button";
    copyButton.className = "codeblock__btn codeblock__copy";
    copyButton.setAttribute("data-code-copy", "");
    copyButton.setAttribute("aria-label", labels.copy_code);
    copyButton.setAttribute("aria-live", "polite");
    copyButton.textContent = labels.copy;
    var feedback = setupButtonFeedback(win, copyButton, labels.copy, labels.copied, "is-copied");
    copyButton.addEventListener("click", function () {
      copyText(doc, win, source, code).then(function (ok) {
        if (ok) feedback.flash();
      });
    });
    actions.appendChild(copyButton);

    var labLink = null;
    if (CODE_LAB_LANGS[lang]) {
      var siteLang = getSiteLang(doc);
      labLink = doc.createElement("a");
      labLink.className = "codeblock__btn codeblock__btn--lab";
      labLink.href = "/" + siteLang + "/lab";
      labLink.setAttribute("data-code-open-lab", "");
      labLink.textContent = labels.open_lab;
      labLink.addEventListener("click", function () {
        var draft = {
          code: source,
          title: getCodeTitle(doc, code),
          lang: siteLang
        };
        writeLabDraft(getStorage(win), draft);
      });
      actions.appendChild(labLink);
    }

    head.appendChild(langLabel);
    head.appendChild(actions);
    wrapper.appendChild(head);
    wrapper.appendChild(pre);

    var tokens = tokenizeByLang(lang, source);
    if (tokens) renderTokens(doc, code, tokens);

    return { wrapper: wrapper, code: code, copyButton: copyButton, labLink: labLink };
  }

  function initCodeBlocks(doc, win, labels) {
    var codes = doc.querySelectorAll("pre > code");
    if (!codes || !codes.length) return [];
    var results = [];
    for (var i = 0; i < codes.length; i += 1) {
      var controller = enhanceCodeBlock(doc, win, labels, codes[i]);
      if (controller) results.push(controller);
    }
    return results;
  }

  function initLab(doc, win, labels) {
    var root = doc.querySelector(".lab");
    var editor = doc.querySelector("[data-lab-editor]");
    if (!root || !editor) return null;
    var storage = getStorage(win);
    var siteLang = getSiteLang(doc);
    var presetsList = doc.querySelector("[data-lab-presets]");
    var output = doc.querySelector("[data-lab-output]");
    var statusEl = doc.querySelector("[data-lab-status]");
    var resultStateEl = doc.querySelector("[data-lab-result-state]");
    var fileEl = doc.querySelector("[data-lab-file]");
    var linesEl = doc.querySelector("[data-lab-lines]");
    var gutterEl = doc.querySelector("[data-lab-gutter]");
    var highlightEl = doc.querySelector("[data-lab-highlight]");
    var copyButton = doc.querySelector("[data-lab-copy]");
    var resetButton = doc.querySelector("[data-lab-reset]");
    var runButton = doc.querySelector("[data-lab-run]");
    var editorWrap = highlightEl && highlightEl.closest ? highlightEl.closest(".editor__wrap") : doc.querySelector(".editor__wrap");

    if (editorWrap && editorWrap.classList) editorWrap.classList.add("is-enhanced");
    editor.setAttribute("wrap", "off");
    editor.spellcheck = false;

    var presets = [];
    var presetsById = {};
    var activePresetId = null;
    var baseCode = "";
    var currentTitle = "";
    var worker = null;
    var nextId = 0;
    var pending = null;
    var saveTimer = null;
    var copyFeedback = null;

    function setRunButtonEnabled(enabled) {
      if (!runButton) return;
      runButton.disabled = !enabled;
      if (enabled) runButton.removeAttribute("aria-busy");
      else runButton.setAttribute("aria-busy", "true");
    }

    function setStatus(kind) {
      if (root.classList) {
        root.classList.remove("is-running", "is-ok", "is-error");
        if (kind === "running") root.classList.add("is-running");
        else if (kind === "ok") root.classList.add("is-ok");
        else if (kind === "error") root.classList.add("is-error");
      }
      var statusKey = kind === "running" ? "lab_status_running" : kind === "ok" ? "lab_status_ok" : kind === "error" ? "lab_status_error" : "lab_status_ready";
      if (statusEl) statusEl.textContent = labels[statusKey];
      if (resultStateEl) resultStateEl.textContent = kind === "running" ? labels.lab_status_running : kind === "ok" ? labels.lab_status_ok : kind === "error" ? labels.lab_status_error : "—";
    }

    function showPlaceholder() {
      if (!output) return;
      output.textContent = "";
      var span = doc.createElement("span");
      span.className = "console__hint";
      span.setAttribute("data-lab-placeholder", "");
      span.textContent = labels.placeholder;
      output.appendChild(span);
    }

    function updateEditorView() {
      var value = editor.value === null || typeof editor.value === "undefined" ? "" : String(editor.value);
      if (highlightEl) renderBloodHighlight(doc, highlightEl, tokenizeBlood(value));
      var lineCount = countLines(value);
      if (gutterEl) gutterEl.textContent = buildGutterText(lineCount);
      if (linesEl) linesEl.textContent = String(lineCount);
    }

    function syncScroll() {
      if (highlightEl) {
        highlightEl.scrollTop = editor.scrollTop;
        highlightEl.scrollLeft = editor.scrollLeft;
      }
      if (gutterEl) gutterEl.scrollTop = editor.scrollTop;
    }

    function updateFileLabel() {
      if (fileEl) fileEl.textContent = currentTitle || labels.lab_file;
    }

    function currentDraft() {
      return {
        code: editor.value === null || typeof editor.value === "undefined" ? "" : String(editor.value),
        title: currentTitle || labels.lab_file,
        lang: siteLang
      };
    }

    function persistDraft() {
      writeLabDraft(storage, currentDraft());
    }

    function scheduleDraft() {
      if (saveTimer) win.clearTimeout(saveTimer);
      saveTimer = win.setTimeout(function () {
        saveTimer = null;
        persistDraft();
      }, DRAFT_DEBOUNCE_MS);
    }

    function setEditorCode(code) {
      editor.value = code;
      updateEditorView();
      editor.scrollTop = 0;
      editor.scrollLeft = 0;
      syncScroll();
    }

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

    function clearPending() {
      if (pending && pending.timer) win.clearTimeout(pending.timer);
      pending = null;
    }

    function resetExecutionState() {
      clearPending();
      if (root.classList && root.classList.contains("is-running")) cleanupWorker();
      setRunButtonEnabled(true);
      setStatus("ready");
    }

    function showResult(data) {
      clearPending();
      setRunButtonEnabled(true);
      var ok = Boolean(data && data.ok);
      setStatus(ok ? "ok" : "error");
      if (output) {
        output.textContent = data && data.output !== null && typeof data.output !== "undefined" ? String(data.output) : "";
      }
    }

    function showError(message) {
      clearPending();
      setRunButtonEnabled(true);
      setStatus("error");
      if (output) output.textContent = message || labels.error;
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
        if (data.type === "result") showResult(data);
        else if (data.type === "error") showError(cleanText(data.message) || labels.error);
        else showError(labels.error);
      };
      created.onerror = function (event) {
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        cleanupWorker();
        if (pending) showError(labels.error);
      };
      created.onmessageerror = function () {
        cleanupWorker();
        if (pending) showError(labels.error);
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
        if (output) output.textContent = labels.timeout;
        showError(labels.timeout);
      }, RUN_TIMEOUT_MS);
      pending = { id: id, timer: timer };
      setStatus("running");
      setRunButtonEnabled(false);
      if (output) output.textContent = labels.loading;
      try {
        instance.postMessage({ id: id, type: "run", source: editor.value });
      } catch (_err) {
        cleanupWorker();
        showError(labels.error);
      }
    }

    function resetLab() {
      clearPending();
      cleanupWorker();
      setRunButtonEnabled(true);
      setStatus("ready");
      setEditorCode(baseCode);
      showPlaceholder();
      updateFileLabel();
      persistDraft();
    }

    function updatePresetStates() {
      if (!presetsList) return;
      var buttons = presetsList.querySelectorAll("button.lab-preset[data-preset-id]");
      for (var i = 0; i < buttons.length; i += 1) {
        var selected = buttons[i].getAttribute("data-preset-id") === activePresetId;
        if (buttons[i].classList) buttons[i].classList.toggle("is-active", selected);
        buttons[i].setAttribute("aria-pressed", selected ? "true" : "false");
      }
    }

    function renderPresets() {
      if (!presetsList) return;
      presetsList.textContent = "";
      for (var i = 0; i < presets.length; i += 1) {
        (function (preset) {
          var li = doc.createElement("li");
          var button = doc.createElement("button");
          button.type = "button";
          button.className = "lab-preset";
          button.setAttribute("data-preset-id", preset.id);
          if (preset.id === activePresetId) button.classList.add("is-active");
          button.setAttribute("aria-pressed", preset.id === activePresetId ? "true" : "false");
          button.textContent = localizedPresetTitle(preset, siteLang);
          button.addEventListener("click", function () {
            activatePreset(preset);
          });
          li.appendChild(button);
          presetsList.appendChild(li);
        })(presets[i]);
      }
    }

    function activatePreset(preset) {
      if (!preset) return;
      activePresetId = preset.id;
      baseCode = preset.code;
      currentTitle = localizedPresetTitle(preset, siteLang);
      clearPending();
      cleanupWorker();
      setRunButtonEnabled(true);
      setStatus("ready");
      setEditorCode(preset.code);
      updateFileLabel();
      updatePresetStates();
      showPlaceholder();
      persistDraft();
    }

    function applyDraftOrFirst(draft) {
      if (draft && draft.lang === siteLang) {
        baseCode = draft.code;
        currentTitle = draft.title || labels.lab_file;
        activePresetId = null;
        setEditorCode(draft.code);
        updateFileLabel();
        updatePresetStates();
        showPlaceholder();
        setStatus("ready");
        return;
      }
      if (presets.length > 0) {
        activatePreset(presets[0]);
        return;
      }
      baseCode = editor.value || "";
      currentTitle = labels.lab_file;
      updateEditorView();
      updateFileLabel();
      showPlaceholder();
      setStatus("ready");
    }

    if (copyButton) {
      copyFeedback = setupButtonFeedback(win, copyButton, labels.copy, labels.copied, "is-copied");
      copyButton.addEventListener("click", function () {
        copyText(doc, win, editor.value, editor).then(function (ok) {
          if (ok) copyFeedback.flash();
        });
      });
    }
    if (resetButton) {
      resetButton.textContent = labels.reset;
      resetButton.addEventListener("click", resetLab);
    }
    if (runButton) {
      runButton.addEventListener("click", run);
    }
    editor.addEventListener("input", function () {
      updateEditorView();
      scheduleDraft();
    });
    editor.addEventListener("scroll", syncScroll);
    editor.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        run();
      }
    });

    var draft = readLabDraft(storage);
    updateEditorView();
    updateFileLabel();
    if (!output || !output.textContent) showPlaceholder();
    setStatus("ready");

    if (presetsList && typeof win.fetch === "function") {
      Promise.resolve()
        .then(function () {
          return win.fetch(LAB_PRESETS_URL);
        })
        .then(function (response) {
          if (!response || !response.ok) throw new Error("presets");
          return response.json();
        })
        .then(function (raw) {
          presets = parsePresets(raw);
          presetsById = {};
          for (var p = 0; p < presets.length; p += 1) presetsById[presets[p].id] = presets[p];
          renderPresets();
          applyDraftOrFirst(readLabDraft(storage) || draft);
        })
        .catch(function () {
          presets = [];
          renderPresets();
          applyDraftOrFirst(readLabDraft(storage) || draft);
        });
    } else {
      applyDraftOrFirst(draft);
    }

    return {
      root: root,
      editor: editor,
      output: output,
      getPresets: function () { return presets.slice(); },
      run: run,
      reset: resetLab
    };
  }

  function init() {
    var doc = global.document;
    if (!doc) return;
    var labels = getLabels(doc);
    initTopbar(doc, global, labels);
    setupMedia(doc, global);
    setupReveal(doc, global);
    initStage(doc, global, labels);
    initMap(doc, global, labels);
    initCompareIndex(doc, global, labels);
    initCodeBlocks(doc, global, labels);
    initLab(doc, global, labels);
  }

  if (typeof global.document !== "undefined") {
    if (global.document.documentElement && global.document.documentElement.classList) {
      global.document.documentElement.classList.add("js");
    }
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  }

  var api = {
    PROGRESS_KEY: PROGRESS_KEY,
    LAB_DRAFT_KEY: LAB_DRAFT_KEY,
    LAB_PRESETS_URL: LAB_PRESETS_URL,
    WORKER_URL: WORKER_URL,
    RUN_TIMEOUT_MS: RUN_TIMEOUT_MS,
    FEEDBACK_MS: FEEDBACK_MS,
    DRAFT_DEBOUNCE_MS: DRAFT_DEBOUNCE_MS,
    FALLBACK_LABELS: FALLBACK_LABELS,
    cleanText: cleanText,
    truncateText: truncateText,
    formatStepNumber: formatStepNumber,
    getLabels: getLabels,
    getSiteLang: getSiteLang,
    sanitizeProgress: sanitizeProgress,
    readProgress: readProgress,
    writeProgress: writeProgress,
    markSectionComplete: markSectionComplete,
    setStepProgress: setStepProgress,
    sanitizeLabDraft: sanitizeLabDraft,
    readLabDraft: readLabDraft,
    writeLabDraft: writeLabDraft,
    parsePresets: parsePresets,
    localizedPresetTitle: localizedPresetTitle,
    resolveInitialStep: resolveInitialStep,
    countLines: countLines,
    buildGutterText: buildGutterText,
    tokenizeBlood: tokenizeBlood,
    tokenizeGo: tokenizeGo,
    tokenizeShell: tokenizeShell,
    tokenizeC: tokenizeC,
    tokenizeJs: tokenizeJs,
    tokenizeAsm: tokenizeAsm,
    tokenizeJson: tokenizeJson,
    tokenizeByLang: tokenizeByLang,
    renderTokens: renderTokens,
    renderBloodHighlight: renderBloodHighlight,
    setupButtonFeedback: setupButtonFeedback,
    initStage: initStage,
    initMap: initMap,
    initCompareIndex: initCompareIndex,
    enhanceCodeBlock: enhanceCodeBlock,
    initCodeBlocks: initCodeBlocks,
    initLab: initLab,
    setupReveal: setupReveal,
    setupMedia: setupMedia,
    initTopbar: initTopbar,
    init: init
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
