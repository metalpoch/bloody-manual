/* bloody-manual — worker aislado del playground Blood/Wasm. */
(function () {
  "use strict";

  var WASM_URL = "/assets/playground.wasm";
  var OUT_CAP = 65540;
  var REQUIRED_EXPORTS = [
    "memory",
    "blood_alloc",
    "blood_free",
    "blood_run"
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

  function decodeResult(buffer, outPtr, outCap) {
    var capacity = Math.max(0, outCap - 4);
    if (!buffer || capacity === 0) return "";
    if (outPtr + 4 > buffer.byteLength) return "";
    var dataView = new DataView(buffer);
    var rawLength = dataView.getUint32(outPtr, true);
    var available = Math.max(0, buffer.byteLength - (outPtr + 4));
    var length = Math.min(rawLength, capacity, available);
    if (length === 0) return "";
    var view = new Uint8Array(buffer, outPtr + 4, length);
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

  function runWithExports(exports, source) {
    var encoded = new TextEncoder().encode(source);
    var sourceSize = encoded.length;
    var sourceAlloc = sourceSize > 0 ? sourceSize : 1;
    var srcPtr = 0;
    var outPtr = 0;
    try {
      srcPtr = exports.blood_alloc(sourceAlloc, 1) >>> 0;
      if (!srcPtr) {
        throw new Error("No se pudo reservar memoria para el código fuente en el motor WebAssembly.");
      }
      outPtr = exports.blood_alloc(OUT_CAP, 1) >>> 0;
      if (!outPtr) {
        throw new Error("No se pudo reservar memoria para la salida en el motor WebAssembly.");
      }
      if (sourceSize > 0) {
        var target = new Uint8Array(exports.memory.buffer, srcPtr, sourceSize);
        target.set(encoded);
      }
      var status = exports.blood_run(srcPtr, sourceSize, outPtr, OUT_CAP) | 0;
      var output = decodeResult(exports.memory.buffer, outPtr, OUT_CAP);
      return { ok: status === 0, output: output };
    } finally {
      if (srcPtr) {
        try {
          exports.blood_free(srcPtr, sourceAlloc);
        } catch (_error) {
          /* la liberación no debe ocultar el resultado ni el error de ejecución */
        }
      }
      if (outPtr) {
        try {
          exports.blood_free(outPtr, OUT_CAP);
        } catch (_error) {
          /* la liberación no debe ocultar el resultado ni el error de ejecución */
        }
      }
    }
  }

  async function runSource(source) {
    var engine = await loadEngine();
    return runWithExports(engine.exports, source);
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
    OUT_CAP: OUT_CAP,
    REQUIRED_EXPORTS: REQUIRED_EXPORTS,
    errorMessage: errorMessage,
    validateEngine: validateEngine,
    decodeResult: decodeResult,
    runWithExports: runWithExports,
    createMessageHandler: createMessageHandler
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
