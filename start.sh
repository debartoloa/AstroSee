#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
URL="http://localhost:${PORT:-8080}"

echo "============================================"
echo "  AstroSee - Avvio Server Locale (Node.js)"
echo "============================================"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERRORE] Node.js non trovato. Puoi avviare con: python3 -m http.server 8080"
  exit 1
fi

node server.js &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT

sleep 1
read -r -p "Vuoi aprire $URL nel browser predefinito? [s/N]: " OPEN_BROWSER
if [[ "${OPEN_BROWSER:-n}" =~ ^[sSyY]$ ]]; then
  if command -v open >/dev/null 2>&1; then
    open "$URL"
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL"
  fi
fi

wait "$SERVER_PID"
