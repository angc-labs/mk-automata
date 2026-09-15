# ==============================================================================
# Script de inicio rápido para Windows (PowerShell): mk-automata
# Prioridad de ejecución:
#   1. Docker Compose (si Docker y su servicio están disponibles)
#   2. pnpm (si pnpm está instalado)
#   3. npm (si npm está instalado)
# ==============================================================================

$ErrorActionPreference = "Continue"

# Asegurar que el script se ejecute desde la raíz del proyecto
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Resolve-Path "$ScriptDir\.."
Set-Location $RootDir

Write-Host "=====================================================" -ForegroundColor Blue
Write-Host "        mk-automata - Iniciando Entorno              " -ForegroundColor Blue
Write-Host "=====================================================" -ForegroundColor Blue

# 1. Verificar si Docker está disponible y activo
$hasDocker = Get-Command docker -ErrorAction SilentlyContinue
if ($hasDocker) {
    try {
        & docker info 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[INFO] Docker detectado y en ejecución." -ForegroundColor Green
            Write-Host "[INFO] Levantando el proyecto con Docker Compose..." -ForegroundColor Green
            Write-Host "[INFO] La aplicación estará disponible en: http://localhost:5173 o http://localhost:80" -ForegroundColor Yellow

            $composeFile = "docker-compose.yml"
            if (Test-Path "docker\docker-compose.yml") {
                $composeFile = "docker\docker-compose.yml"
            }

            # Probar docker compose (plugin v2)
            & docker compose version 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) {
                & docker compose -f $composeFile up --build
                exit $LASTEXITCODE
            }

            # Probar docker-compose (standalone v1)
            $hasDockerCompose = Get-Command docker-compose -ErrorAction SilentlyContinue
            if ($hasDockerCompose) {
                & docker-compose -f $composeFile up --build
                exit $LASTEXITCODE
            }
        } else {
            Write-Host "[WARN] Docker está instalado pero el demonio no está activo o no responde." -ForegroundColor Yellow
            Write-Host "[INFO] Pasando a ejecución local con gestores de paquetes..." -ForegroundColor Yellow
        }
    } catch {
        Write-Host "[WARN] No se pudo comunicar con el servicio de Docker." -ForegroundColor Yellow
    }
} else {
    Write-Host "[INFO] Docker no está instalado en este equipo." -ForegroundColor Yellow
}

# 2. Verificar si pnpm está instalado
$hasPnpm = Get-Command pnpm -ErrorAction SilentlyContinue
if ($hasPnpm) {
    Write-Host "[INFO] Usando pnpm como gestor de paquetes..." -ForegroundColor Green

    if (-not (Test-Path "node_modules")) {
        Write-Host "[INFO] Instalando dependencias del monorepo con pnpm..." -ForegroundColor Cyan
        & pnpm install
    }

    Write-Host "[INFO] Compilando librería mk-automata-lib (common)..." -ForegroundColor Cyan
    & pnpm --prefix common build

    Write-Host "[INFO] Iniciando servidor de desarrollo web..." -ForegroundColor Green
    Write-Host "[INFO] Accede a la aplicación en: http://localhost:5173" -ForegroundColor Yellow
    & pnpm --prefix web dev
    exit $LASTEXITCODE
}

Write-Host "[INFO] pnpm no está instalado." -ForegroundColor Yellow

# 3. Verificar si npm está instalado
$hasNpm = Get-Command npm -ErrorAction SilentlyContinue
if ($hasNpm) {
    Write-Host "[INFO] Usando npm como gestor de paquetes de respaldo..." -ForegroundColor Green

    if (-not (Test-Path "node_modules")) {
        Write-Host "[INFO] Instalando dependencias con npm..." -ForegroundColor Cyan
        & npm install
    }

    Write-Host "[INFO] Compilando librería mk-automata-lib (common)..." -ForegroundColor Cyan
    & npm --prefix common run build

    Write-Host "[INFO] Iniciando servidor de desarrollo web..." -ForegroundColor Green
    Write-Host "[INFO] Accede a la aplicación en: http://localhost:5173" -ForegroundColor Yellow
    & npm --prefix web run dev
    exit $LASTEXITCODE
}

# 4. Error si ninguna herramienta está disponible
Write-Host "[ERROR] No se encontró Docker, pnpm ni npm en el sistema." -ForegroundColor Red
Write-Host "Por favor instala Docker (https://docs.docker.com/get-docker/) o Node.js (https://nodejs.org) para ejecutar el proyecto." -ForegroundColor Red
exit 1
