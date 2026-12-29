#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -d node_modules ]; then
  npm install
fi

case "${1:-dev}" in
  dev)
    exec npm run dev
    ;;
  preview)
    npm run build
    exec npm run preview
    ;;
  build)
    exec npm run build
    ;;
  check)
    exec npm run check
    ;;
  *)
    echo "Uso: ./executar.sh [dev|preview|build|check]" >&2
    exit 1
    ;;
esac
