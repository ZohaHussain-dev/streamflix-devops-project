# Progress log

"Tested" means the step was actually run and seen working.

| # | Step | Status |
|---|---|---|
| 1 | Git: branches, pull requests, README | Done. Newer branches still have to be pushed. |
| 2 | Docker | Done and tested on the Jenkins server: images build, all 3 tiers healthy, images pushed to ECR. |
| 3 | Kubernetes | Done and tested on K3s (AWS): scaling 2 to 4, self-healing, data kept after a database restart. **Minikube test written, not run yet** (runs in GitHub Actions). |
| 4 | Terraform + Ansible | Done and tested: 6 EC2 servers in eu-north-1, all configured by Ansible from the control server. |
| 5 | Tests | Done: 10/10 API tests, 5/5 UI tests (3 Playwright, 1 Selenium, 1 Pylenium). |
| 6 | CI/CD | Jenkins installed. Every script except push/deploy was run by hand on the Jenkins server and passed. **No full pipeline run yet**, Jenkins or GitHub Actions. GitHub Actions has no push/deploy stage yet. |
| 7 | Monitoring | Done and tested: all targets up, AppDown alert fired during a real outage test. Grafana runs; its dashboard has not been checked by eye yet. |
| 8 | Extras: ECS, GitLab, Bitbucket | Not started |

## Decisions
- Region eu-north-1: the account may run 16 vCPUs there, but only 5 in ap-south-1.
- Images are stored in AWS ECR.
- Trivy blocked the first backend image (critical issue in npm). Fixed by leaving npm out of the final image.

## Notes for resuming
- Branches are stacked: docker > kubernetes > terraform > ansible > ci-cd.
- `terraform/terraform.tfstate` exists only on the computer that ran Terraform. It is needed for `terraform destroy`; do not lose it, do not commit it.
- Run playbooks: `CONTROL_IP=... SSH_KEY=... scripts/run-ansible.sh base k3s sonarqube app jenkins monitoring`.
- Save credits: `scripts/servers.sh stop` and `start`. Public addresses change after a restart.
- Delete everything: `cd terraform && terraform destroy`.
