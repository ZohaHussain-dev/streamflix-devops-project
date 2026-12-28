# Streamflix – a 3-tier app with a full DevOps pipeline

Streamflix is a small streaming catalogue with an original look (not Netflix assets): users **register, log in, browse movies, add titles to My List and view My List**. The app is the vehicle for the semester DevOps project. It uses Git, Docker, Kubernetes, Terraform, Ansible, Jenkins, GitHub Actions, Playwright, Selenium, Pylenium, SonarQube, Trivy, Prometheus and Grafana on AWS (`eu-north-1`).

| Tier | Technology | Folder |
|---|---|---|
| Presentation | React 18 (Vite), served by Nginx | `frontend/` |
| Application | Node.js 24 + Express, JWT auth, Prometheus `/metrics` | `backend/` |
| Data | PostgreSQL 16 | (container image) |

Pages: landing, sign up, sign in, home, browse (search, genre, sort), one page per movie, My List, profile, "How it's built" and "not found". Posters are drawn by code (`frontend/src/components/Poster.jsx`).

## Architecture

```
                     GitHub repo (main / dev / feature/*)
                       │ push / pull request
          ┌────────────┴─────────────┐
          ▼                          ▼
  GitHub Actions              Jenkins (EC2)  ──► SonarQube (EC2)
  (build, test, scan)          │ build → Trivy → tests → push → deploy
                               ▼
                     Amazon ECR (images)
                               │ pull
                               ▼
           K3s Kubernetes cluster (EC2 server + EC2 worker)
           frontend (Nginx+React) ─► backend (Express) ─► PostgreSQL (PVC)
                               ▲
           Monitoring EC2: Prometheus + Grafana + Alertmanager + Blackbox
           (separate server, keeps working if the pipeline fails)

   Control EC2: runs Ansible against all servers.   Terraform creates everything.
```

A drawn diagram is in [`docs/architecture.md`](docs/architecture.md).

## Repository layout

(Folders for later steps arrive in their own pull requests: see PROGRESS.md.)

```
frontend/          React app, Dockerfile (multi-stage), Nginx config template
backend/           Express API, Dockerfile, Jest API tests
tests/ui/          Playwright, Selenium and Pylenium UI tests (pytest)
docker-compose.yml all 3 tiers on one machine
k8s/base           Deployments, Services, ConfigMap, PVC (Kustomize)
k8s/overlays/      minikube (local images) and aws (ECR images + Ingress)
k8s/cluster-addons Prometheus read access + kube-state-metrics
terraform/         VPC, security groups, IAM, ECR, 6 EC2 servers, optional ECS
ansible/           roles: common, docker, sonarqube, k3s, jenkins, app_deploy, monitoring
Jenkinsfile        Jenkins pipeline
.github/workflows  GitHub Actions pipeline
docs/              architecture, step-by-step Word reports, tools
screenshots/       evidence for the report (see SCREENSHOTS.md)
PROGRESS.md        what is done / what is left
```

## Run it locally

### Without Docker (development)
Needs Node 24 and a PostgreSQL database.
```bash
cd backend && npm ci && DB_HOST=localhost DB_USER=streamflix DB_PASSWORD=streamflix DB_NAME=streamflixdb npm start
cd frontend && npm ci && npm run dev        # http://localhost:5173 (proxies /api to :5000)
```

### With Docker Compose (all 3 tiers)
```bash
cp env.example .env          # change the passwords
docker compose up --build -d
# open http://localhost:8080
docker compose ps
```

### On Minikube
```bash
minikube start
docker build -t local/streamflix-backend:latest backend
docker build -t local/streamflix-frontend:latest frontend
minikube image load local/streamflix-backend:latest local/streamflix-frontend:latest
cp k8s/overlays/minikube/secret.env.example k8s/overlays/minikube/secret.env   # change values
kubectl apply -k k8s/overlays/minikube
kubectl -n streamflix get pods
minikube service frontend -n streamflix --url
```

## Tests

```bash
# Backend API tests (need PostgreSQL)
cd backend && DB_HOST=localhost npm test

# UI tests (app must be running; BASE_URL defaults to http://localhost:8080)
pip install -r tests/ui/requirements.txt && playwright install chromium
cd tests/ui && pytest -v
```

| Suite | Tool | What it checks |
|---|---|---|
| `backend/tests/api.test.js` | Jest + Supertest | register, login, auth, browse, My List add/view/remove, metrics |
| `tests/ui/test_playwright.py` | Playwright | sign up, sign in, wrong password, add to list + view list, search and filter, private and public pages |
| `tests/ui/test_selenium.py` | Selenium | login and browse |
| `tests/ui/test_pylenium.py` | Pylenium | login, add to list, view list |

## Deploy to AWS

1. `cd terraform && cp terraform.tfvars.example terraform.tfvars` and put your IP in `admin_cidrs`.
2. `terraform init && terraform apply`: creates the VPC, security groups, IAM roles, ECR repositories and 6 EC2 servers. Passwords are generated and stored encrypted in **SSM Parameter Store** (`/streamflix/*`).
3. `CONTROL_IP=... SSH_KEY=... scripts/run-ansible.sh base k3s sonarqube app jenkins monitoring` copies the project to the control server and runs the playbooks **there**. Ansible installs K3s, Jenkins, SonarQube and monitoring, builds the images, pushes them to ECR and deploys the app.
4. After that, every push to `main` runs Jenkins and GitHub Actions. Each one tests, pushes images to ECR and redeploys.
   If you change files in `k8s/` or `scripts/deploy.sh`, run the `app` playbook first: GitHub Actions deploys with the copy on the K3s server.

### Optional: AWS ECS Fargate
`cd terraform && terraform apply -var ecs_image_tag=<tag in ECR>` starts a demo copy on port 8080. `terraform apply` without the variable removes it.

Security: SSH (22), Jenkins (8080), SonarQube (9000), Grafana (3000), Prometheus (9090) and Alertmanager (9093) only accept the admin IP. Only the website (80) is public. Servers use IAM roles, so no AWS keys are stored on them.

**Destroy everything when finished** (stops all AWS charges):
```bash
cd terraform && terraform destroy
```

## Branching and reviews

`feature/*` → pull request with review comment → `dev` → pull request → `main`. See the merged pull requests on GitHub.

## Status

See [PROGRESS.md](PROGRESS.md) for what has been built and tested so far.
