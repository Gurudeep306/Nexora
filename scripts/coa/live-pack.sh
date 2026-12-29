#!/bin/sh
# Packs live 3D models (parts/live.py, parts/things.py) small: meshopt for the shapes, the pictures are WebP already.
#   sh scripts/coa/live-pack.sh /tmp/coa-live              # into public/coa/live
#   sh scripts/coa/live-pack.sh /tmp/coa-things parts      # into public/coa/parts
set -e
out="$(cd "$(dirname "$0")/../.." && pwd)/public/coa/${2:-live}"
mkdir -p "$out"
for f in "$1"/*.glb; do npx --yes @gltf-transform/cli@4 meshopt "$f" "$out/$(basename "$f")" --level high > /dev/null; done
ls -l "$out"
