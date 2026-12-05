#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."

command -v inkscape >/dev/null || { echo 'Install Inkscape to regenerate PNG assets.' >&2; exit 1; }
mkdir -p native/assets/flags
for svg in public/flags/*.svg; do
  name="$(basename "$svg" .svg)"
  inkscape "$svg" --export-filename="native/assets/flags/$name.png" --export-width=96 --export-height=96 >/dev/null 2>&1
done
for name in icon adaptive-icon; do
  inkscape "native/assets/$name.svg" --export-filename="native/assets/$name.png" --export-width=1024 --export-height=1024 >/dev/null 2>&1
done
echo 'Regenerated native flag and app icon PNGs.'
