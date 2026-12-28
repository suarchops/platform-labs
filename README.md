# Platform Labs

Welcome to my personal infrastructure and automation lab. This repository serves as a continuous learning workspace where I document my progress, practice new technologies, and build foundational scripts as I transition into a Cloud/DevOps/Platform Engineering role.

## 🎯 Current Progress

### Phase 1: Python for DevOps (Completed)
Development of fundamental automation scripts and API integrations.
*   **01-basics**: Variables, data types, loops, and control flow.
*   **02-flow_control**: Conditional logic and lists.
*   **03-loops**: Iteration and functions.
*   **04-apis**: Consuming REST APIs using `requests` (GET/POST) and handling JSON data.
*   **05-systems**: Interacting with the OS using `subprocess`, parsing system outputs, and error handling (`try/except`).
*   *Note: The final project of this phase (Telegram Alert Bot) has been moved to its own dedicated repository.*

### Phase 2: Linux Administration & Bash Scripting (Completed)
Hands-on practice managing a headless Ubuntu Server via SSH, focusing on system administration and automation.
*   **01-user-management**: Creating users and managing groups (`adduser`, `usermod`).
*   **02-file-permissions**: Managing file access (`chmod`, `chown`).
*   **03-processes-and-logs**: Monitoring processes and reading systemd logs (`ps`, `systemctl`, `journalctl`).
*   **04-networking**: Network interfaces, open ports, and connectivity (`ip a`, `ss`, `curl`, `ping`).
*   **05-bash-scripts**: Automation scripts for directory checks and system maintenance.

### Phase 3: Docker & Containerization (Completed)
Hands-on practice with Docker, moving from basic containerization to multi-container orchestration.
*   **01-hello-world**: Basic Dockerfile and image building.
*   **02-web-api**: Containerizing a Flask web application and mapping ports.
*   **03-volumes**: Data persistence using Docker volumes.
*   **04-docker-compose**: Multi-container orchestration using Docker Compose (Flask + Redis).
*   **05-docker-exam**: Final practical exam. A Flask web app that logs visits to a persistent local file using volumes.

### Phase 4: Kubernetes (Completed)
Deploying and managing containerized applications using a local `k3s` cluster.
*   **01-fundamentals**: Basic Deployments, Services, and ConfigMaps.
*   **02-gateway-api**: Modern ingress routing using NGINX Gateway Fabric.
*   **03-kustomize**: Managing configurations and name prefixes using Kustomize.
*   **04-exam-app**: Final practical exam. A multi-resource deployment demonstrating namespace isolation, resource limits, and Gateway API routing.

### Phase 5: AWS Concepts (Completed, VALIDATED)
Understanding core AWS building blocks in `eu-north-1` (school lock, SCP `p-sorb8zol`): S3, EC2, VPC, IAM, plus Lambda and DynamoDB notions. Budget $5 watches, $192.98 credits.
*   **S3**: Private buckets, versioning, costs.
*   **EC2**: Virtual servers, HA with 2AZ, costs per hour + disk + IP, stop vs terminate, SSM over SSH.
*   **VPC**: Private networks, 2AZ subnets, free gateway vs paid NAT, security groups.
*   **IAM**: Users, roles, least privilege, no root keys, SCP top rule.
*   **Lambda notions**: per-request compute, when vs EC2.
*   **DynamoDB notions**: Key-value store for scores, free tier, when vs S3.

### Phase 6: Terraform Practices (Completed, VALIDATED)
Proving the AWS base with code in `05-aws-base/01-terraform/`:
*   **Workflow**: `init`, `fmt`, `validate`, `plan`, `apply`, `destroy`.
*   **Remote state**: S3 backend with versioning + lockfile; backend key kept on live infra.
*   **Proved/destroyed**: S3 test bucket; EC2 Tower Blocks game `200 OK` on 2 devices, destroyed same day.
*   **Observability**: Stable log group + ERROR filter/alarm/SNS email; dashboard proved, then destroyed.
*   **Unify**: Providers `~> 6.0`, stable names/tags, lockfiles committed.
*   **Cost guard**: $5 Budget alerts; billing alarm blocked by SCP (`us-east-1`).

### Phase 7: CI/CD with GitHub Actions (Completed, VALIDATED)
PR previews and `main` applies without stored AWS keys:
*   **Git**: branch, PR, conflict (local A/B merge resolved), revert (merge commit `-m 1` rollback, PR #9→#10).
*   **Actions**: `aws-plan.yml` on PR (fmt + validate x3 + plan), `aws-apply.yml` on push to `main` with `paths:` filter + concurrency group; all actions SHA-pinned.
*   **AWS pipeline**: GitHub OIDC provider; `suarch-gha-plan` role (PR subject, EC2 Describe + S3 state read/lock) and `suarch-gha-apply` role (`main` ref only, network write + state read/write, saved-plan apply). Live proof: plan `No changes`, apply `0 added, 0 changed, 0 destroyed`.

## 📂 Repository Structure

*   `01-python-labs/`: Exercises and scripts related to Python automation.
*   `02-docker-labs/`: Dockerfiles, Docker Compose configurations, and containerized applications.
*   `03-linux-labs/`: Documentation and Bash scripts for system administration.
*   `04-kubernetes-labs/`: Kubernetes manifests, Helm, and Kustomize configurations.
*   `05-aws-base/`: AWS base + Terraform + CI/CD (Phase 5+6 VALIDATED 14/12, Phase 7 VALIDATED 28/12): VPC 2AZ kept, remote S3 state, logs + alarms + dashboard proof, EC2 game proved/destroyed, PR plan / main apply via OIDC.
*   `06-voice-cloud/`: Voice on cloud differential (parked for Phase 10).

## 🛠️ Tech Stack & Tools

*   **Languages**: Python 3, Bash
*   **Infrastructure**: Docker, Docker Compose, Linux (Ubuntu Server), AWS (EC2, VPC, S3, CloudWatch)
*   **IaC**: Terraform (remote S3 state, native locking)
*   **Orchestration**: Kubernetes (k3s), Helm, Kustomize, Gateway API
*   **Version Control**: Git & GitHub
*   **Environment**: Virtual Environments (`venv`), macOS, UTM

## 🚀 Future Phases (Market-Aligned Roadmap)

*   **Phase 8**: Monitoring and Observability (CloudWatch base live in Phase 6 + `kube-prometheus-stack` later) — NOT validated
*   **Phase 9**: Security Baseline (short, AFTER Actions) — PARKED
*   **Phase 10**: Capstone Live Projects (base reproducible + voice differential)
