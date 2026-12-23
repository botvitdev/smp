#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-$PWD}"
ROOT="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
PACK="$ROOT/pack/pack.toml"
BOOT="$ROOT/bin/packwiz-installer-bootstrap.jar"

mkdir -p "$TARGET"
cd "$TARGET"
[ "$PWD" != "$ROOT" ] || { echo "Run this from your server folder"; exit 1; }

# bootstrap, if missing
[ -f "$BOOT" ] || { mkdir -p "$ROOT/bin"; curl -fL -o "$BOOT" https://github.com/packwiz/packwiz-installer-bootstrap/releases/latest/download/packwiz-installer-bootstrap.jar; }

# extra files, keeping any already on the server
cp -rn "$ROOT/server/." . || true

# install/update neoforge
V=$(grep '^neoforge' "$PACK" | cut -d'"' -f2)
if [ ! -d "libraries/net/neoforged/neoforge/$V" ]; then
	curl -fLO "https://maven.neoforged.net/releases/net/neoforged/neoforge/$V/neoforge-$V-installer.jar"
	rm -f run.sh
	java -jar "neoforge-$V-installer.jar" --install-server
fi

# mods and configs
java -jar "$BOOT" -g -s server "$PACK"

echo "Done. Server installed in $PWD"
