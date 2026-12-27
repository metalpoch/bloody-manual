#!/usr/bin/env bash
# Arranca el servidor web local; reconstruye si falta el binario.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if [[ ! -x target/bloody-manual ]]; then
    ./scripts/build.sh
fi
exec ./target/bloody-manual --port "${PORT:-8080}" "$@"
