#!/bin/sh
# Rebuilds app.js from src/ (esbuild, one IIFE bundle with GSAP and three.js inside; no network at run time). NODE_MODULES points at any install that has esbuild, gsap and three.
# Nothing in this folder needs node_modules: only this script does.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
NM=${NODE_MODULES:-/tmp/claude-1000/s/701705808167/scratchpad/e/node_modules}
NODE_PATH="$NM" "$NM/.bin/esbuild" "$HERE/src/main.js" --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile="$HERE/app.js" --metafile="${TMPDIR:-/tmp}/fn-final-meta.json"
