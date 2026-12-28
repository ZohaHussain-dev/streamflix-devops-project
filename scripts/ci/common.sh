# Shared by Jenkins and GitHub Actions
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
export REGISTRY=${REGISTRY:-local} IMAGE_TAG=${IMAGE_TAG:-ci} HTTP_PORT=${HTTP_PORT:-18080} COMPOSE_PROJECT_NAME=streamflix-ci
# Throw-away passwords for the test database
export DB_USER=streamflix DB_NAME=streamflixdb DB_PASSWORD=${DB_PASSWORD:-ci-only} JWT_SECRET=${JWT_SECRET:-ci-only}
# AWS servers use the Amazon copy of the official images, GitHub Actions uses Docker Hub
export BASE_IMAGES=${BASE_IMAGES:-public.ecr.aws/docker/library}
mkdir -p reports
