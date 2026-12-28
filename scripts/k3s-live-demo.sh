#!/bin/bash
# Live demo on the K3s server: scaling, self-healing and saved data. Run with: sudo bash k3s-live-demo.sh
set -euo pipefail
K="k3s kubectl -n streamflix"
run() { echo; echo "\$ kubectl ${*}"; $K "$@"; }
k3s kubectl get nodes -o wide
run get deployments,pods,services,pvc -o wide
echo; echo "=== SCALING: 2 -> 4 backend pods"
run scale deployment/backend --replicas=4
run rollout status deployment/backend --timeout=90s
run get pods -l app=backend -o wide
echo; echo "=== SELF-HEALING: delete a pod, Kubernetes starts a new one"
pod=$($K get pods -l app=backend -o name | head -1)
run delete "$pod"
run rollout status deployment/backend --timeout=90s
run get pods -l app=backend
echo; echo "=== SAVED DATA: restart the database pod"
count() { $K exec deploy/db -- sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -Atc "select count(*) from users"'; }
before=$(count); run delete pod -l app=db; run rollout status deployment/db --timeout=90s
for _ in $(seq 15); do after=$(count 2>/dev/null) && break; sleep 2; done
echo "users before restart: $before, after restart: $after"; [ "$before" = "$after" ]
run scale deployment/backend --replicas=2
echo "=== ALL CHECKS PASSED"
