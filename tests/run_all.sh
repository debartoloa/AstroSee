#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

mkdir -p tests/output

echo "=== AstroSee PWA & Module Verification (v1.1.2) ==="
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); console.log('[json] manifest.json OK');"
for f in js/app.js js/api.js js/storage.js js/moon.js sw.js server.js; do
  echo "[syntax] Checking $f..."
  node --check "$f"
done

echo "[suite] Running PWA & Lunar Ephemeris CLI tests..."
node tests/verify_pwa.mjs | tee tests/output/last_run.log

echo "=== All checks passed ==="
