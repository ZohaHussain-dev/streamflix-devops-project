# STREAMFLIX - Netflix-style 3-Tier Web App (DevOps Semester Project)

A Netflix-inspired streaming catalogue: sign in, browse movies by genre, search, view details and keep a personal **My List**.

## Architecture
```
Browser -> Frontend (Nginx + HTML/CSS/JS) -> Backend (Node.js / Express, JWT auth, /metrics) -> Database (PostgreSQL)
```
Each tier runs in its own container.

## Features
- Register / sign in (bcrypt password hashing + JWT)
- Home page with genre rows and a featured title
- Search by title
- Movie details popup, add/remove from My List
- `/api/health` for health checks and `/metrics` for Prometheus

## Run locally with Docker Compose
```bash
cp env.example .env       # edit DOCKERHUB_USER and secrets
docker compose up --build -d
# open http://localhost
```

## Run on Kubernetes (Minikube)
```bash
minikube start
kubectl apply -f k8s/
kubectl port-forward svc/frontend 8081:80
```

## Branching strategy
`main` (stable) <- `dev` (integration) <- `feature/*`; changes are merged using Pull Requests.

## Project structure
```
backend/   Node.js API + Dockerfile
frontend/  Web UI + Nginx config + Dockerfile
k8s/       Deployments, Services, ConfigMap, Secret, PVC
docker-compose.yml
```

Author: Zoha Hussain (FA23-BCS-079)
