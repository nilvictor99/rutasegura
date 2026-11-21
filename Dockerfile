# =============================================================================
# Dockerfile — RutaSegura
# Multi-stage: builder para producción, runner para desarrollo y producción.
# =============================================================================
FROM node:20-alpine AS base
WORKDIR /app

# ---------------------------------------------------------------
# Etapa: dependencias
# ---------------------------------------------------------------
FROM base AS deps
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# ---------------------------------------------------------------
# Etapa: builder (producción)
# ---------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------------------------------------------------------------
# Etapa: runner de producción (nginx sirve estáticos)
# ---------------------------------------------------------------
FROM nginx:alpine AS prod
COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

# ---------------------------------------------------------------
# Etapa: desarrollo (vite con hot reload)
# ---------------------------------------------------------------
FROM base AS dev
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
