#!/usr/bin/env bash
# =============================================================================
# deploy.sh — RutaSegura
# Despliega la app en Vercel / Netlify / Cloudflare Pages
# =============================================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

log()  { echo "[deploy] $*"; }
err()  { echo "[deploy][ERROR] $*" >&2; }

if [ ! -d dist ]; then
  log "No hay ./dist. Ejecutando build..."
  npm run build
fi

log "Build listo en ./dist"
echo ""
echo "Opciones de despliegue (elige una):"
echo "  1) Vercel:   npx vercel --prod dist"
echo "  2) Netlify:  npx netlify deploy --prod --dir=dist"
echo "  3) Cloudflare: wrangler pages deploy dist --project-name=rutasegura"
echo ""
echo "O abrir ./dist/index.html localmente para probar."
