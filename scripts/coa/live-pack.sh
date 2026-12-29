#!/bin/sh
# Packs the live 3D models (parts/live.py) small: meshopt for the shapes, the pictures are WebP already.
#   sh scripts/coa/live-pack.sh /tmp/coa-live
set -e
out="$(cd "$(dirname "$0")/../.." && pwd)/public/coa/live"
mkdir -p "$out"
for f in "$1"/*.glb; do npx --yes @gltf-transform/cli@4 meshopt "$f" "$out/$(basename "$f")" --level high > /dev/null; done
ls -l "$out"
