# ==============================================================================
# Multi-stage Dockerfile para mk-automata
# ==============================================================================

# Etapa 1: Compilación de la librería y la aplicación web
FROM node:22-alpine AS builder

WORKDIR /app

# Habilitar pnpm con corepack
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copiar manifiestos de dependencias para aprovechar la caché de Docker
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY common/package.json ./common/
COPY web/package.json ./web/

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# Copiar código fuente de common y web
COPY common ./common
COPY web ./web

# Compilar librería de autómatas y la aplicación web
RUN pnpm --prefix common build
RUN pnpm --prefix web build

# Etapa 2: Imagen de producción con Nginx
FROM nginx:1.27-alpine AS runner

# Copiar configuración de Nginx con soporte para SPA desde el directorio docker/
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copiar build estático de la aplicación web
COPY --from=builder /app/web/dist /usr/share/nginx/html

# Exponer puerto HTTP
EXPOSE 80

# Iniciar servidor Nginx
CMD ["nginx", "-g", "daemon off;"]
