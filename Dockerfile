# Etapa 1: compilar la app con Vite
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# La URL de la API se "hornea" al compilar (Vite la lee en tiempo de build)
ARG VITE_API_URL=https://cepecito-be.jorgeup.fun/api
ENV VITE_API_URL=$VITE_API_URL
# Minutos de inactividad antes de cerrar la sesión
ARG VITE_INACTIVITY_MINUTES=5
ENV VITE_INACTIVITY_MINUTES=$VITE_INACTIVITY_MINUTES
RUN npm run build

# Etapa 2: servir los archivos estáticos con Nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
