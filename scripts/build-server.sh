#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
mkdir -p dist

cd pack
packwiz refresh

cd "$ROOT"
rm -f dist/server.zip
zip -r dist/server.zip pack server
