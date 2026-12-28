# Where the base images come from (GitHub Actions uses docker.io/library)
ARG BASE_IMAGES=public.ecr.aws/docker/library
# ---- Stage 1: build the React app ----
FROM ${BASE_IMAGES}/node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Stage 2: serve the static files with Nginx ----
FROM ${BASE_IMAGES}/nginx:1.27-alpine
RUN apk upgrade --no-cache
# The official nginx image fills ${BACKEND_HOST} in at start-up (backend in Compose/K8s, localhost on ECS)
ENV BACKEND_HOST=backend
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
