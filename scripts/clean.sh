#!/usr/bin/env bash
# =============================================================================
# clean.sh — RutaSegura
# Limpia TODO lo que start.sh genera:
#   - contenedores e imágenes de Docker (modo docker)
#   - puertos ocupados (5173, 80)
#   - ./dist, .vite cache, node_modules (opcional)
# =============================================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

PORT="${PORT:-5173}"
REMOVE_NODE_MODULES="${REMOVE_NODE_MODULES:-false}"

log()  { echo "[clean] $*"; }

kill_port() {
  local p="$1"
  if command -v fuser >/dev/null 2>&1; then
    if fuser "$p/tcp" >/dev/null 2>&1; then
      log "Liberando puerto $p..."
      fuser -k "$p/tcp" >/dev/null 2>&1 || true
    fi
  elif command -v lsof >/dev/null 2>&1; then
    if lsof -i ":$p" >/dev/null 2>&1; then
      log "Liberando puerto $p..."
      lsof -ti ":$p" | xargs -r kill -9 >/dev/null 2>&1 || true
    fi
  fi
}

clean_docker() {
  if command -v docker-compose >/dev/null 2>&1; then
    log "Deteniendo y removiendo contenedores de Docker..."
    docker-compose down --remove-orphans 2>/dev/null || true
  fi
  if command -v docker >/dev/null 2>&1; then
    log "Removiendo imágenes de RutaSegura..."
    docker rmi rutasegura-dev rutasegura-prod 2>/dev/null || true
    docker rmi $(docker images -q "rutasegura*") 2>/dev/null || true
  fi
}

clean_artifacts() {
  if [ -d dist ]; then
    log "Eliminando ./dist"
    rm -rf dist
  fi
  if [ -d .vite ]; then
    log "Eliminando caché de Vite (.vite)"
    rm -rf .vite
  fi
  if [ "$REMOVE_NODE_MODULES" = "true" ] && [ -d node_modules ]; then
    log "Eliminando ./node_modules"
    rm -rf node_modules
  fi
}

log "Limpiando RutaSegura en $APP_DIR"

# 1. Docker (si existe)
clean_docker

# 2. Puertos
kill_port "$PORT"
kill_port 80

# 3. Artefactos locales
clean_artifacts

log "Limpieza completa."
log "Para volver a levantar (normal): ./scripts/start.sh normal dev"
log "Para volver a levantar (docker):  ./scripts/start.sh docker dev"
