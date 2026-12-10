# AWS Base: Reproducible Cloud + Observability (In Progress, pending exam)

Hands-on practice building a small but real AWS base with Terraform in `eu-north-1` (school lock, SCP `p-sorb8zol`): VPC 2AZ kept with remote S3 state, Tower Blocks game proved `200 OK` on EC2 then destroyed same day, log + alarm + email + dashboard as observability proof. Budget $5 watches, $179 credits. No domain claim until exam.

Phase 5 = concepts, Phase 6 = Terraform practices in `01-terraform/`. Close Phase 5 first, then Phase 6, before Phase 7 Actions.

## 📂 Repository Structure

*   **01-terraform**: One independent Terraform root per step (separate state). See its README for the map.
*   **02-runbooks**: Incident, destroy/rebuild, and cost-check guides (pending).
*   **03-diagrams**: `dashboard-errors-proof.png` (log row + `errors_total = 1`, alarm emailed).

## 🛠️ Tech Stack

*   AWS (EC2 `t3.micro`, VPC 2AZ, S3 with versioning, CloudWatch logs + alarms + dashboard, SNS email, IAM `terraform-lab`)
*   Terraform (`~> 6.0`, S3 backend with `use_lockfile`)
*   Docker (multi-arch `suarch/game:v1` from `02-docker-labs/06-tower-blocks/`)

## 🚀 How to Use

Each folder inside `01-terraform/` is its own root. Navigate in and run:

```bash
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply   # cents for EC2, $0 otherwise; destroy same day
terraform destroy
```

Live now ($0): VPC city 7, state bucket, log + ERROR filter + alarm + email-confirmed subscription, dashboard (live until Sun-Mon, ~$0.30). Destroyed after proof: S3 test bucket, EC2 game server (2 Terminated).

## 💰 Cost Habit

Time-boxed credit spend <$5 total, Budget $5 watches, destroy after proof. Every apply ends with `destroy` the same day, except the kept base above.
