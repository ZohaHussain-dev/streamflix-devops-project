#!/bin/bash
# Backend API tests against a real, temporary PostgreSQL. Also writes coverage for SonarQube.
source "$(dirname "$0")/common.sh"
trap 'docker rm -f ci-api-db >/dev/null 2>&1; docker network rm ci-api >/dev/null 2>&1' EXIT
docker network create ci-api
docker run -d --name ci-api-db --network ci-api -e POSTGRES_USER=$DB_USER -e POSTGRES_PASSWORD=$DB_PASSWORD -e POSTGRES_DB=$DB_NAME \
  public.ecr.aws/docker/library/postgres:16-alpine
docker run --rm --network ci-api -v "$PWD/backend:/app" -w /app --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -e DB_HOST=ci-api-db -e DB_USER -e DB_PASSWORD -e DB_NAME -e JWT_SECRET public.ecr.aws/docker/library/node:24-alpine \
  sh -c 'npm ci --no-fund --no-audit && npm test'
