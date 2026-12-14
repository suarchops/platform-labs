# Terraform Roots — learning scaffolding, Phase 6 validated

One independent root per step (separate state). Do NOT add a 6th root here. Merge into modules at capstone. Phase 6 practices live here (validated); concepts are in `05-aws-base/README.md`.

## 📂 Repository Structure

*   **01-concept**: S3 bucket test. Built + destroyed twice (region/SCP fix proved). Plan shows `1 to add` — apply only in exam demo.
*   **02-network**: VPC city 7 KEPT (`eu-north-1`): VPC + 2 subnets 2AZ + internet gateway + route + 2 associations. Remote S3 state (`02-vpc/terraform.tfstate` key kept — do not rename the key on live infra).
*   **03-state**: State bucket with versioning, KEPT. Holds the `02-network` map.
*   **04-observability**: Stable log group + ERROR metric filter + alarm + SNS email (confirmed) + dashboard proved, then destroyed. All in `eu-north-1` — billing alarm needs `us-east-1`, blocked by school SCP, so Budget $5 alerts on cost.
*   **05-compute**: EC2 `t3.micro` + Tower Blocks `suarch/game:v1` proved `200 OK` on 2 devices, destroyed same day. Plan shows `2 to add` — apply only for live demos, destroy same day.

## 🚀 How to Use

Same loop in every root: `terraform init`, `terraform fmt`, `terraform validate`, `terraform plan`, then `apply`/`destroy`. Verify `plan` shows `0 changes` on kept infra before any push.
