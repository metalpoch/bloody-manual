/* bloody-manual — worker aislado del playground Blood/Wasm. */
(function () {
  "use strict";

  var WASM_URL = "/assets/playground.wasm";
  var REQUIRED_EXPORTS = [
    "memory",
    "blood_alloc",
    "blood_free",
    "blood_run",
    "blood_result_ptr",
    "blood_result_len"
  ];

  var engineState = null;
  var enginePromise = null;

  function errorMessage(error) {
    if (error && typeof error.message === "string" && error.message) return error.message;
    if (typeof error === "string" && error) return error;
    return "Error desconocido en el playground.";
  }

  function validateEngine(exports) {
    var missing = [];
    for (var i = 0; i < REQUIRED_EXPORTS.length; i += 1) {
      var name = REQUIRED_EXPORTS[i];
      if (!exports || typeof exports[name] === "undefined") missing.push(name);
    }
    for (var j = 1; j < REQUIRED_EXPORTS.length; j += 1) {
      var fnName = REQUIRED_EXPORTS[j];
      if (exports && typeof exports[fnName] !== "function") {
        if (missing.indexOf(fnName) === -1) missing.push(fnName);
      }
    }
    if (missing.length > 0) {
      throw new Error("El motor WebAssembly no exporta las funciones requeridas: " + missing.join(", ") + ".");
    }
  }

  function decodeResult(buffer, ptr, length) {
    if (!length) return "";
    var view = new Uint8Array(buffer, ptr, length);
    return new TextDecoder("utf-8").decode(view);
  }

  async function fetchAndInstantiate() {
    if (typeof fetch !== "function" || typeof WebAssembly === "undefined") {
      throw new Error("WebAssembly no está disponible en este navegador.");
    }
    var response;
    try {
      response = await fetch(WASM_URL);
    } catch (error) {
      throw new Error("No se pudo solicitar /assets/playground.wasm: " + errorMessage(error));
    }
    if (!response || !response.ok) {
      var status = response ? response.status : 0;
      if (status === 404) {
        throw new Error("No se encontró el motor WebAssembly (/assets/playground.wasm). Ejecuta ./scripts/build.sh para generarlo.");
      }
      throw new Error("No se pudo cargar el motor WebAssembly (HTTP " + status + ").");
    }
    var bytes;
    try {
      bytes = await response.arrayBuffer();
    } catch (error) {
      throw new Error("No se pudo leer el archivo playground.wasm: " + errorMessage(error));
    }
    var module;
    try {
      module = await WebAssembly.compile(bytes);
    } catch (error) {
      throw new Error("El archivo playground.wasm no es un módulo WebAssembly válido: " + errorMessage(error));
    }
    if (typeof WebAssembly.Module.imports === "function") {
      var imports = WebAssembly.Module.imports(module);
      if (imports.length !== 0) {
        throw new Error("El motor WebAssembly declara imports de host y ha sido rechazado.");
      }
    }
    var instance;
    try {
      instance = await WebAssembly.instantiate(module, {});
    } catch (error) {
      throw new Error("No se pudo instanciar el motor WebAssembly: " + errorMessage(error));
    }
    var exports = instance.exports;
    validateEngine(exports);
    if (typeof exports.__wasm_call_ctors === "function") {
      exports.__wasm_call_ctors();
    }
    return { exports: exports };
  }

  function loadEngine() {
    if (engineState) return Promise.resolve(engineState);
    if (enginePromise) return enginePromise;
    var request = fetchAndInstantiate().then(
      function (state) {
        engineState = state;
        enginePromise = null;
        return state;
      },
      function (error) {
        enginePromise = null;
        throw error;
      }
    );
    enginePromise = request;
    return request;
  }

  async function runSource(source) {
    var engine = await loadEngine();
    var exports = engine.exports;
    var encoded = new TextEncoder().encode(source);
    var sourceSize = encoded.length;
    var allocSize = sourceSize > 0 ? sourceSize : 1;
    var ptr = exports.blood_alloc(allocSize, 1) >>> 0;
    if (!ptr) {
      throw new Error("No se pudo reservar memoria en el motor WebAssembly.");
    }
    try {
      if (sourceSize > 0) {
        var target = new Uint8Array(exports.memory.buffer, ptr, sourceSize);
        target.set(encoded);
      }
      var rc = exports.blood_run(ptr, sourceSize) | 0;
      var resultPtr = exports.blood_result_ptr() >>> 0;
      var resultLen = exports.blood_result_len() >>> 0;
      var output = resultLen > 0 ? decodeResult(exports.memory.buffer, resultPtr, resultLen) : "";
      return { ok: rc === 0, output: output };
    } finally {
      try {
        exports.blood_free(ptr, allocSize);
      } catch (_error) {
        /* la liberación no debe ocultar el resultado ni el error de ejecución */
      }
    }
  }

  function createMessageHandler(runner) {
    return function handleMessage(message, post) {
      if (!message || typeof message !== "object") return;
      var id = message.id;
      if (message.type !== "run") {
        if (typeof id === "number") {
          post({ id: id, type: "error", message: "Tipo de mensaje no soportado." });
        }
        return;
      }
      if (typeof message.source !== "string") {
        post({ id: id, type: "error", message: "El código fuente debe ser texto." });
        return;
      }
      Promise.resolve()
        .then(function () {
          return runner(message.source);
        })
        .then(function (result) {
          if (!result || typeof result !== "object") {
            throw new Error("Respuesta inválida del motor.");
          }
          post({
            id: id,
            type: "result",
            ok: Boolean(result.ok),
            output: result.output === null || typeof result.output === "undefined" ? "" : String(result.output)
          });
        })
        .catch(function (error) {
          post({ id: id, type: "error", message: errorMessage(error) });
        });
    };
  }

  if (typeof self !== "undefined" && typeof self.postMessage === "function") {
    var handler = createMessageHandler(runSource);
    self.onmessage = function (event) {
      handler(event.data, function (message) {
        self.postMessage(message);
      });
    };
  }

  var api = {
    WASM_URL: WASM_URL,
    REQUIRED_EXPORTS: REQUIRED_EXPORTS,
    errorMessage: errorMessage,
    validateEngine: validateEngine,
    decodeResult: decodeResult,
    createMessageHandler: createMessageHandler
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
