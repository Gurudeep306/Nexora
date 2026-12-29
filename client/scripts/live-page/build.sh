#!/bin/sh
# The live computer as a folder that works from any address: sh scripts/live-page/build.sh (from client/)
set -e
npx vite build --config scripts/live-page/vite.config.ts
mkdir -p "${OUT:-/tmp/live-page}/coa/live"
cp ../public/coa/live/*.glb "${OUT:-/tmp/live-page}/coa/live/"
