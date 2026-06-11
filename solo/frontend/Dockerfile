# Этап 1: сборка статики
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# /api — тот же домен, Caddy проксирует на backend (без CORS-проблем)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Этап 2: Caddy раздаёт статику и сам получает HTTPS-сертификат
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
