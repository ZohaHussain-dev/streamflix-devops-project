#!/bin/bash
# Sends the code to SonarQube and fails if the quality gate fails. Needs SONAR_HOST_URL and SONAR_TOKEN.
source "$(dirname "$0")/common.sh"
docker run --rm ${SONAR_DOCKER_ARGS:-} -e SONAR_HOST_URL -e SONAR_TOKEN --user "$(id -u):$(id -g)" -e SONAR_USER_HOME=/tmp/sonar \
  -v "$PWD:/usr/src" sonarsource/sonar-scanner-cli:12.5 -Dsonar.working.directory=/usr/src/.scannerwork -Dsonar.qualitygate.wait=true -Dsonar.qualitygate.timeout=300 "$@"
