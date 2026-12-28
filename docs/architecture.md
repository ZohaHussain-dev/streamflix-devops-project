# Architecture

```mermaid
flowchart TB
  dev([Developer]) -->|push / pull request| gh[GitHub repository]
  gh --> gha[GitHub Actions<br/>tests, SonarQube, Trivy, Minikube]
  user([Visitor]) -->|port 80| web
  admin([Admin, one IP address]) -.->|SSH and admin pages| VPC
  subgraph VPC[AWS VPC, eu-north-1, created by Terraform]
    control[Control server<br/>Ansible]
    jenkins[Jenkins server]
    sonar[SonarQube server]
    subgraph k3s[K3s Kubernetes: server + worker]
      web[Frontend<br/>React + Nginx] --> api[Backend<br/>Node + Express] --> db[(PostgreSQL<br/>persistent volume)]
    end
    mon[Monitoring server<br/>Prometheus, Grafana, Alertmanager]
  end
  gh -->|checked every 2 min| jenkins
  jenkins -->|code scan| sonar
  jenkins -->|push images| ecr[(Amazon ECR)]
  jenkins -->|deploy| k3s
  ecr -->|pull images| k3s
  control -.->|configures| jenkins & sonar & k3s & mon
  mon -.->|metrics| k3s & jenkins & sonar & control
```

Monitoring has its own server, so it keeps working when the pipeline fails.
