# Progress log

"Tested" means the step was actually run and seen working.

| # | Step | Status |
|---|---|---|
| 1 | Git: branches, pull requests, README | Done: every change went through a reviewed pull request (feature > dev > main). |
| 2 | Docker | Done and tested on the Jenkins server: images build, all 3 tiers healthy, images pushed to ECR. |
| 3 | Kubernetes | Done and tested on K3s (AWS) and on Minikube (in GitHub Actions): scaling 2 to 4, self-healing, data kept after a database restart. |
| 4 | Terraform + Ansible | Done and tested: 6 EC2 servers in eu-north-1, all configured by Ansible from the control server. |
| 5 | Tests | Done: 10/10 API tests, 5/5 UI tests (3 Playwright, 1 Selenium, 1 Pylenium). |
| 6 | CI/CD | Done and tested on 2026-12-28: Jenkins and GitHub Actions both passed on `main`, pushed to ECR and deployed. The site gave 3 failed checks out of 116 during that release, so pods now wait 5 seconds before stopping. |
| 7 | Monitoring | Done and tested: all targets up, Grafana dashboard checked with live data, AppDown alert fired during a real outage test. |
| 8 | Extras: ECS, GitLab, Bitbucket | ECS: ran on Fargate on 2026-12-28, tested, then removed to save credits. GitLab and Bitbucket: not started, need accounts. |

## Decisions
- Region eu-north-1: the account may run 16 vCPUs there, but only 5 in ap-south-1.
- Images are stored in AWS ECR.
- Trivy blocked the first backend image (critical issue in npm). Fixed by leaving npm out of the final image.

## Notes for resuming
- SonarQube still lists one accepted design choice as open: the servers have public addresses. Security groups limit who can connect.
- `terraform/terraform.tfstate` exists only on the computer that ran Terraform. It is needed for `terraform destroy`; do not lose it, do not commit it.
- Run playbooks: `CONTROL_IP=... SSH_KEY=... scripts/run-ansible.sh base k3s sonarqube app jenkins monitoring`.
- Save credits: `scripts/servers.sh stop` and `start`. Public addresses change after a restart.
- Delete everything: `cd terraform && terraform destroy`.
