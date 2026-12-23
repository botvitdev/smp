#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
rm -rf dist/server dist/server.zip
mkdir -p dist/server

cd pack
packwiz refresh
packwiz serve & PID=$!
trap 'kill $PID' EXIT
sleep 2

cd "$ROOT/dist/server"
java -jar "$ROOT/bin/packwiz-installer-bootstrap.jar" -g -s server http://localhost:8080/pack.toml
cp -r "$ROOT/server/." .
zip -r ../server.zip .
