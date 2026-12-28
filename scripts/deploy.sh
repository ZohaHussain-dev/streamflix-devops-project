#!/bin/bash
# Deploys one image version to Kubernetes and waits until it is healthy.
# usage: scripts/deploy.sh <registry> <tag>      (KUBECTL can override the kubectl command)
set -euo pipefail
REGISTRY=$1 TAG=$2 KUBECTL=${KUBECTL:-kubectl}
cd "$(dirname "$0")/.."
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
cp -r k8s "$WORK/"
sed -i "s#REGISTRY#$REGISTRY#; s#\"TAG\"#\"$TAG\"#" "$WORK/k8s/overlays/aws/kustomization.yaml"
$KUBECTL apply -k "$WORK/k8s/overlays/aws"
for d in db backend frontend; do
  if ! $KUBECTL -n streamflix rollout status "deployment/$d" --timeout=240s; then
    $KUBECTL -n streamflix get pods -o wide
    if [ "$d" != db ]; then echo "Rolling $d back"; $KUBECTL -n streamflix rollout undo "deployment/$d" || true; fi
    exit 1
  fi
done
$KUBECTL -n streamflix get pods -o wide
