#!/usr/bin/env bash
# Construye el motor WebAssembly del playground y el binario servidor.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
mkdir -p target web/assets
blood build bloody_engine.run --target wasm32-unknown-unknown --emit cdylib -o web/assets/playground.wasm
blood build bloody_manual.main -o target/bloody-manual
printf 'build: target/bloody-manual y web/assets/playground.wasm listos\n'
