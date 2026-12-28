#!/bin/bash
# Scans both images. Prints HIGH and CRITICAL problems, fails on CRITICAL ones that have a fix.
source "$(dirname "$0")/common.sh"
scan() { docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy:0.77.0 image --quiet --scanners vuln "$@"; }
rc=0
for i in backend frontend; do
  img="$REGISTRY/streamflix-$i:$IMAGE_TAG"
  scan --severity HIGH,CRITICAL "$img" | tee "reports/trivy-$i.txt"
  scan --severity CRITICAL --ignore-unfixed --exit-code 1 "$img" >/dev/null || { echo "CRITICAL issue in $img"; rc=1; }
done
exit $rc
