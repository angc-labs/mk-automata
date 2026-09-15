#!/usr/bin/env bash
# ==============================================================================
# Script de inicio rápido: mk-automata
# Prioridad de ejecución:
#   1. Docker Compose (si Docker y su daemon están disponibles)
#   2. pnpm (si pnpm está instalado)
#   3. npm (si npm está instalado)
# ==============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

# Colores para salida formateada en terminal
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # Sin color

echo -e "${BLUE}=====================================================${NC}"
echo -e "${BLUE}        mk-automata - Iniciando Entorno              ${NC}"
echo -e "${BLUE}=====================================================${NC}"

# 1. Verificar si Docker está instalado y su daemon en ejecución
if command -v docker >/dev/null 2>&1; then
    if docker info >/dev/null 2>&1; then
        echo -e "${GREEN}[INFO] Docker detectado y en ejecución.${NC}"
        echo -e "${GREEN}[INFO] Levantando proyecto con Docker Compose...${NC}"
        echo -e "${YELLOW}[INFO] La aplicación estará disponible en:${NC} http://localhost:5173 ${YELLOW}o${NC} http://localhost:80"

        # Detectar ubicación de docker-compose
        COMPOSE_ARGS=""
        if [ -f "docker/docker-compose.yml" ]; then
            COMPOSE_ARGS="-f docker/docker-compose.yml"
        elif [ -f "docker-compose.yml" ]; then
            COMPOSE_ARGS="-f docker-compose.yml"
        fi

        if docker compose version >/dev/null 2>&1; then
            exec docker compose $COMPOSE_ARGS up --build
        elif command -v docker-compose >/dev/null 2>&1; then
            exec docker-compose $COMPOSE_ARGS up --build
        else
            echo -e "${YELLOW}[WARN] docker compose / docker-compose no encontrado. Pasando a pnpm...${NC}"
        fi
    else
        echo -e "${YELLOW}[WARN] Docker está instalado pero el demonio (daemon) no está corriendo o requiere permisos.${NC}"
        echo -e "${YELLOW}[INFO] Pasando a ejecución local con gestores de paquetes...${NC}"
    fi
else
    echo -e "${YELLOW}[INFO] Docker no está instalado en este equipo.${NC}"
fi

# 2. Verificar si pnpm está instalado
if command -v pnpm >/dev/null 2>&1; then
    echo -e "${GREEN}[INFO] Usando pnpm como gestor de paquetes...${NC}"

    if [ ! -d "node_modules" ]; then
        echo -e "${BLUE}[INFO] Instalando dependencias del monorepo con pnpm...${NC}"
        pnpm install
    fi

    echo -e "${BLUE}[INFO] Compilando librería mk-automata-lib (common)...${NC}"
    pnpm --prefix common build

    echo -e "${GREEN}[INFO] Iniciando servidor de desarrollo web...${NC}"
    echo -e "${YELLOW}[INFO] Accede a la aplicación en:${NC} http://localhost:5173"
    exec pnpm --prefix web dev
fi

echo -e "${YELLOW}[INFO] pnpm no está instalado.${NC}"

# 3. Verificar si npm está instalado
if command -v npm >/dev/null 2>&1; then
    echo -e "${GREEN}[INFO] Usando npm como gestor de paquetes de respaldo...${NC}"

    if [ ! -d "node_modules" ]; then
        echo -e "${BLUE}[INFO] Instalando dependencias con npm...${NC}"
        npm install
    fi

    echo -e "${BLUE}[INFO] Compilando librería mk-automata-lib (common)...${NC}"
    npm --prefix common run build

    echo -e "${GREEN}[INFO] Iniciando servidor de desarrollo web...${NC}"
    echo -e "${YELLOW}[INFO] Accede a la aplicación en:${NC} http://localhost:5173"
    exec npm --prefix web run dev
fi

# 4. Error si ninguna herramienta está disponible
echo -e "${RED}[ERROR] No se encontró Docker, pnpm ni npm en el sistema.${NC}"
echo -e "Por favor instala Docker (https://docs.docker.com/get-docker/) o Node.js (https://nodejs.org) para ejecutar el proyecto."
exit 1
