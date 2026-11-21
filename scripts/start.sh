#!/usr/bin/env bash
# =============================================================================
# start.sh — RutaSegura
# Inteligente y dinámico:
#   - Pregunta si quiere actualizar npm antes de levantar
#   - Pregunta si quiere limpiar caché antes de levantar
#   - Detecta puertos libres automáticamente sin matar procesos ajenos
#   - Modos: normal | docker · Submodos: dev | build | preview
# =============================================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

MODE="${1:-normal}"
SUBMODE="${2:-dev}"
PORT="${PORT:-5173}"
PROD_PORT="${PROD_PORT:-80}"

UPDATE_NPM="${UPDATE_NPM:-ask}"
CLEAR_CACHE="${CLEAR_CACHE:-ask}"

log()  { echo "[start] $*"; }
err()  { echo "[start][ERROR] $*" >&2; }
ask_yes_no() {
  local prompt="$1"
  local default="${2:-n}"
  # Si no hay TTY (ej. ejecución sin interacción), usar valor por defecto
  if [ ! -t 0 ] || [ "${CI:-false}" = "true" ]; then
    log "No hay TTY interactivo, usando valor por defecto: $default"
    [ "$default" = "y" ]
    return
  fi
  local opts="(y/n)"
  [ "$default" = "y" ] && opts="(Y/n)"
  [ "$default" = "n" ] && opts="(y/N)"
  read -r -p "$prompt $opts: " answer
  answer="${answer:-$default}"
  case "$answer" in
    y|Y) return 0 ;;
    n|N) return 1 ;;
    *)   log "Respuesta '$answer' no reconocida, usando por defecto: $default"; [ "$default" = "y" ] ;;
  esac
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    err "$1 no está instalado."
    exit 1
  fi
}

ensure_deps() {
  if [ ! -d node_modules ]; then
    log "Instalando dependencias (npm install)..."
    npm install --no-audit --no-fund
  else
    log "Dependencias ya instaladas."
  fi
}

prompt_update_npm() {
  if [ "$UPDATE_NPM" = "ask" ]; then
    if ask_yes_no "¿Actualizar paquetes npm antes de levantar?" "n"; then
      UPDATE_NPM="yes"
    else
      UPDATE_NPM="no"
    fi
  fi
  if [ "$UPDATE_NPM" = "yes" ]; then
    log "Actualizando paquetes npm..."
    npm update --no-audit --no-fund || log "npm update terminó con advertencias (no crítico)."
  fi
}

prompt_clear_cache() {
  if [ "$CLEAR_CACHE" = "ask" ]; then
    if ask_yes_no "¿Limpiar caché de la app (.vite, dist) antes de levantar?" "n"; then
      CLEAR_CACHE="yes"
    else
      CLEAR_CACHE="no"
    fi
  fi
  if [ "$CLEAR_CACHE" = "yes" ]; then
    log "Limpiando caché de la app..."
    [ -d .vite ] && rm -rf .vite && log "  .vite eliminado"
    [ -d dist ] && rm -rf dist && log "  dist eliminado"
  fi
}

is_port_free() {
  local p="$1"
  if command -v fuser >/dev/null 2>&1; then
    fuser "$p/tcp" >/dev/null 2>&1 && return 1 || return 0
  elif command -v lsof >/dev/null 2>&1; then
    lsof -i ":$p" >/dev/null 2>&1 && return 1 || return 0
  elif command -v ss >/dev/null 2>&1; then
    ss -tlnp | grep -q ":$p " && return 1 || return 0
  else
    return 0
  fi
}

find_free_port() {
  local start="$1"
  local p="$start"
  while [ "$p" -lt $((start + 100)) ]; do
    if is_port_free "$p"; then
      echo "$p"
      return 0
    fi
    p=$((p + 1))
  done
  err "No se encontró puerto libre en el rango $start-$((start + 99))."
  return 1
}

run_normal_dev() {
  require_cmd node
  require_cmd npm
  ensure_deps
  prompt_update_npm
  prompt_clear_cache

  local free_port
  free_port="$(find_free_port "$PORT")"
  if [ "$free_port" != "$PORT" ]; then
    log "Puerto $PORT ocupado. Usando puerto libre automático: $free_port (sin matar procesos ajenos)."
  fi
  PORT="$free_port"

  log "Modo normal · dev · puerto $PORT"
  npm run dev -- --port "$PORT"
}

run_normal_build() {
  require_cmd node
  require_cmd npm
  ensure_deps
  prompt_update_npm
  prompt_clear_cache

  log "Modo normal · build"
  npm run build
  log "Build listo en ./dist"
}

run_normal_preview() {
  require_cmd node
  require_cmd npm
  ensure_deps
  prompt_update_npm
  prompt_clear_cache

  run_normal_build

  local free_port
  free_port="$(find_free_port "$PORT")"
  if [ "$free_port" != "$PORT" ]; then
    log "Puerto $PORT ocupado. Usando puerto libre automático: $free_port."
  fi
  PORT="$free_port"

  log "Modo normal · preview · puerto $PORT"
  npm run preview -- --port "$PORT"
}

run_docker_dev() {
  require_cmd docker
  require_cmd docker-compose
  log "Modo docker · dev · aislado · puerto $PORT"
  PORT="$PORT" docker-compose up --build dev
}

run_docker_build() {
  require_cmd docker
  require_cmd docker-compose
  log "Modo docker · build · aislado"
  docker-compose build prod
  log "Imagen de producción construida: rutasegura-prod"
}

run_docker_preview() {
  require_cmd docker
  require_cmd docker-compose
  log "Modo docker · preview (prod) · aislado · puerto $PROD_PORT"
  PROD_PORT="$PROD_PORT" docker-compose up --build prod
}

case "$MODE" in
  normal)
    case "$SUBMODE" in
      dev)      run_normal_dev ;;
      build)    run_normal_build ;;
      preview)  run_normal_preview ;;
      *) err "Submodo desconocido: $SUBMODE (dev|build|preview)"; exit 1 ;;
    esac
    ;;
  docker)
    case "$SUBMODE" in
      dev)      run_docker_dev ;;
      build)    run_docker_build ;;
      preview)  run_docker_preview ;;
      *) err "Submodo desconocido: $SUBMODE (dev|build|preview)"; exit 1 ;;
    esac
    ;;
  *)
    echo "Uso: $0 {normal|docker} {dev|build|preview} [opciones]"
    echo ""
    echo "Variables de entorno opcionales:"
    echo "  UPDATE_NPM=yes|no|ask   actualizar paquetes npm (default: ask)"
    echo "  CLEAR_CACHE=yes|no|ask  limpiar caché de la app (default: ask)"
    echo "  PORT=5173               puerto inicial a probar (dev/preview)"
    echo "  PROD_PORT=80            puerto inicial para preview de producción (docker)"
    echo ""
    echo "Modos:"
    echo "  normal : usa Node.js/npm instalados en el PC"
    echo "  docker : contenedor aislado y autónomo (no depende del PC)"
    echo ""
    echo "Submodos:"
    echo "  dev     : servidor de desarrollo (default)"
    echo "  build   : build de producción"
    echo "  preview : build + servidor de preview"
    exit 1
    ;;
esac
