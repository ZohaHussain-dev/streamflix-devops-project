# Progress log

Updated after every step, so work can resume if a session stops.
"Tested" means the step was actually run and seen working.

| # | Step | Status | Evidence |
|---|---|---|---|
| 1 | Git: branches, PRs with review, README, React app, tests | **Done and tested.** PR #2 and #3 merged into `dev`. 10/10 API tests and 5/5 UI tests pass. | `docs/word/Step 1 - Version control.docx`, `screenshots/step1-git/` |
| 2 | Docker: Dockerfiles, compose, push to ECR | Files written. **Not tested yet**: the workspace can't download base images (network blocked). | – |
| 3 | Kubernetes on Minikube: scaling, self-healing | Manifests written (Kustomize base and overlays). **Not tested yet**: needs network for Minikube. | – |
| 4 | Terraform and Ansible on AWS (6 EC2) | Files written. **Not run**: waiting for network access to AWS and for plan and cost approval. | – |
| 5 | Tests in pipeline (Playwright, Selenium, Pylenium) | Tests written and passing locally. Pipeline wiring is next. | `screenshots/tests/` |
| 6 | CI/CD: Jenkinsfile and GitHub Actions | Not started | – |
| 7 | Monitoring: Prometheus, Grafana, alert | Config written (Ansible role, dashboard, alert rules). **Not run.** | – |
| 8 | Extras: ECS | `terraform/ecs.tf` written (off by default). GitLab and Bitbucket skipped at the user's request. | – |

## Waiting on the user
- Network domains allowed in claude.ai → Settings → Capabilities (AWS, ECR Public, Docker Hub, HashiCorp, Kubernetes, Trivy, GitHub assets).
- Public IP for `admin_cidrs`.
- Confirm the AWS account ID, then approve the AWS plan and cost.

## Notes for resuming
- Work clone: `/home/claude/streamflix-devops-project`. Untested config files are on the local branch `wip/devops-configs`.
- Local test DB: PostgreSQL 16 in the workspace (`service postgresql start`), user/db `streamflix`.
- Word reports: `node docs/tools/make_step_doc.js docs/steps/<step>.json "docs/word/<name>.docx"` (run with `NODE_PATH=$(npm root -g)`).
- Registry: AWS ECR (the user chose it over Docker Hub). Base images come from `public.ecr.aws/docker/library/*`.
