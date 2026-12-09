# AWS Base (IN PROGRESS 09/12, pending exam)

> School lock `eu-north-1`, SCP `p-sorb8zol`. Budget $5 watches, $179 credits.
> VPC city kept + remote S3 state. EC2 game proved `200 OK` + destroyed same day.
> OBS: stable log + ERROR filter + alarm + email confirmed + dashboard (live until Sun-Mon).
> Status per module: DONE + pending exam. No domain claim until exam + push.

## Goal
Base AWS reproducible + observability

## Resources
1. VPC 2AZ
2. IAM
3. EC2 + Docker
4. S3
5. CloudWatch
6. Terraform
7. Actions

## Rule
> Destroy after test
> target $0 (time-boxed credit spend <$5 total, Budget $5 watches, destroy after proof)

## Proof
- `03-diagrams/dashboard-errors-proof.png` - log row + `errors_total = 1`, alarm `OK -> ALARM` emailed.