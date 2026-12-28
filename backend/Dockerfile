# Where the base images come from (GitHub Actions uses docker.io/library)
ARG BASE_IMAGES=public.ecr.aws/docker/library
# ---- Stage 1: install the production packages ----
FROM ${BASE_IMAGES}/node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ---- Stage 2: the image that runs ----
FROM ${BASE_IMAGES}/node:24-alpine
# npm and yarn are not needed to run the app; removing them removes their vulnerabilities
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn*
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY app.js movies.js server.js ./
EXPOSE 5000
USER node
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://127.0.0.1:5000/api/health || exit 1
CMD ["node", "server.js"]
