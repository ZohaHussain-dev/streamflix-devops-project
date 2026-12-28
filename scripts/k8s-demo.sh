#!/bin/bash
# Deploys to Minikube, then shows persistence, scaling and self-healing.
set -euo pipefail
cd "$(dirname "$0")/.."
K="kubectl -n streamflix"
say() { echo; echo "### $*"; }
SECRET=k8s/overlays/minikube/secret.env
[ -f $SECRET ] || printf 'DB_PASSWORD=%s\nJWT_SECRET=%s\n' "$(openssl rand -hex 12)" "$(openssl rand -hex 24)" > $SECRET
kubectl apply -k k8s/overlays/minikube
for d in db backend frontend; do $K rollout status deployment/$d --timeout=240s; done
say "Everything is running"; $K get pods,svc,pvc
URL="http://$(minikube ip):30080"
curl -sf "$URL/api/ready"; echo
curl -sf -X POST "$URL/api/register" -H 'Content-Type: application/json' -d '{"username":"demo","password":"demo1234"}'; echo

say "Scaling: 2 -> 4 backend pods"
$K scale deployment/backend --replicas=4
$K rollout status deployment/backend --timeout=120s; $K get pods -l app=backend

say "Self-healing: delete one backend pod, Kubernetes replaces it"
pod=$($K get pods -l app=backend -o name | head -1); $K delete "$pod" --wait=true
$K wait --for=condition=Available deployment/backend --timeout=120s
$K rollout status deployment/backend --timeout=120s; $K get pods -l app=backend
[ "$($K get deployment backend -o jsonpath='{.status.readyReplicas}')" = 4 ]
! $K get "$pod" 2>/dev/null

say "Persistence: restart the database, the user is still there"
$K delete pod -l app=db --wait=true; $K rollout status deployment/db --timeout=180s
for _ in $(seq 20); do
  curl -sf -X POST "$URL/api/login" -H 'Content-Type: application/json' -d '{"username":"demo","password":"demo1234"}' | grep -o '"username":"demo"' && break
  sleep 3
done | grep demo
say "All checks passed"
