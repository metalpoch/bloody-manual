#!/usr/bin/env bash
# Ejecuta las pruebas Blood y, si existen, las pruebas JS del frontend.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
blood test
if compgen -G "web/tests/*.test.mjs" > /dev/null; then
    node --test web/tests/*.test.mjs
fi
