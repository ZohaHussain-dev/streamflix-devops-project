# Screenshots

| What | File or where to take it | Status |
|---|---|---|
| Git branches, pull requests, review | `screenshots/step1-git/` | done |
| All 3 containers running | `screenshots/step2-docker/docker-compose.png` | done |
| Kubernetes nodes, pods, services, volume | `screenshots/step3-kubernetes/k8s-pods.png` | done |
| Scaling, self-healing, saved data | `screenshots/step3-kubernetes/k8s-scaling-self-healing.png` | done |
| Every page of the redesigned website (preview with a sample user) | `screenshots/website/` | done |
| Live website, first version | `screenshots/step3-kubernetes/website-live.png` | done |
| API tests, UI tests | `screenshots/step5-tests/`, `screenshots/tests/` | done |
| SonarQube scan passed (terminal) | `screenshots/step6-security/sonarqube-scan.png` | done |
| Trivy: blocked image, then fixed image | `screenshots/step6-security/trivy-before.png`, `trivy-after.png` | done |
| Alert firing, Prometheus targets | `screenshots/step7-monitoring/` | done |
| SonarQube dashboard, quality gate passed | `screenshots/step6-security/sonarqube-dashboard.jpg` | done |
| Grafana dashboard | `screenshots/step7-monitoring/grafana-dashboard.jpg` | done |
| Jenkins release run, passed | `screenshots/step6-pipelines/jenkins-main-passed.jpg` | done |
| Jenkins stages | Jenkins > streamflix > main > #1 > Pipeline Overview (needs login) | to do |
| GitHub Actions release run with deploy | `screenshots/step6-pipelines/github-actions-deploy.png` | done |
| App on AWS ECS | `screenshots/step8-ecs/` | done |
| Minikube: scaling, self-healing, saved data | `screenshots/step3-kubernetes/minikube-demo.png` | done |
| GitHub Actions run, all jobs passed | `screenshots/step6-pipelines/github-actions-passed.png` | done |

Terminal images are made from the saved output of the real commands.
Page addresses: `cd terraform && terraform output urls`.
Passwords: AWS Console > Systems Manager > Parameter Store > `/streamflix/...` > Show decrypted value. User name: `admin`.
