#!/bin/bash
# Starts all 3 tiers from the built images, then runs Playwright, Selenium and Pylenium.
source "$(dirname "$0")/common.sh"
trap 'docker compose logs --no-color > reports/compose.log 2>&1; docker compose down -v' EXIT
docker compose up -d --no-build --wait
docker compose ps
docker run --rm --ipc=host --network host -v "$PWD:/work" -w /work/tests/ui \
  -e BASE_URL=http://localhost:$HTTP_PORT -e SHOTS_DIR=/work/reports/ui-screenshots -e OWNER="$(id -u):$(id -g)" \
  mcr.microsoft.com/playwright/python:v1.66.1-noble bash -c '
    pip install -q --root-user-action=ignore --break-system-packages -r requirements.txt || exit 1
    pytest -v -p no:cacheprovider --junitxml=/work/reports/ui-tests.xml --html=/work/reports/ui-tests.html --self-contained-html; rc=$?
    chown -R $OWNER /work/reports /work/tests; exit $rc'
