#!/usr/bin/env bash
# Rebuilds character.blend and character.glb from the Python code. Needs Python 3.13 and Node.
set -euo pipefail
cd "$(dirname "$0")"
PY="${PYTHON:-python}"
printf '%s\n' "body.py jacket" "body.py lapel" "run_head.py" "body.py hand" "body.py shoe" "body.py pants" "body.py knit" "hair.py" | xargs -P4 -L1 "$PY"
"$PY" build.py char_raw.glb
npx -y @gltf-transform/cli optimize char_raw.glb character.glb --compress meshopt --texture-compress webp --simplify false --flatten false --join false --palette false --instance false
