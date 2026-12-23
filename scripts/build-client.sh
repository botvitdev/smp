#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
mkdir -p dist

cd pack
packwiz refresh
packwiz modrinth export -o "$ROOT/dist/client.mrpack"
