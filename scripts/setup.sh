#!/usr/bin/env bash
# One-time setup per cloud session: Python deps + Kokoro voice model (~350 MB, from GitHub releases).
set -euo pipefail
cd "$(dirname "$0")/.."
pip install -q -r requirements.txt 2>&1 | grep -v "Running pip as the 'root'" || true
[ -L models ] && mkdir -p "$(readlink models)" || mkdir -p models
base=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s models/kokoro.onnx ] || curl -fsSL -o models/kokoro.onnx "$base/kokoro-v1.0.onnx"
[ -s models/voices.bin ]  || curl -fsSL -o models/voices.bin  "$base/voices-v1.0.bin"
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
echo "setup ok"
