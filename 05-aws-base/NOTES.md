# Things I learned

## Docker on laptop vs EC2
- Scaling
- Always on
- Public access (EC2 has Public IP, laptop NAT)
- Identity + logs (IAM role + CloudWatch)

## Simple idea: laptop/local = test, EC2 = service for others

## English B2
> I don´t need more time. I need every day.
Training in English only PLUS short videos for listening.

---
## Basic Symbols
`# Title`
`## Section`
`### Small section`

**Bold**

`for commands`

[my web](https://suarchops.github.io/)
---
## Step 1: S3 bucket with Terraform
> AWS+Terraform = Docker+Dockerfile
> Never create access keys for root. IAM user only for lab.

### 2 files are needed
1. versions.tf
Example:

```bash
terraform {
  required_version = ">=1.10.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}
```

> Correct order is always: init -> fmt -> validate -> plan

2. main.tf

### IAM and S3 rights
- Profile = named login (default, lab).
- Least privilege = only the permissions needed.

#### Steps for new user
1. IAM panel.
2. Create user.
3. Name it. 'terraform-lab' in this case.
4. Attach policies directly > AmazonS3FullAccess.
5. Confirm and 'Create user'.

**Policy vs Boundary**

• Policy = what user CAN do.
• Boundary = max limit, a ceiling. Even if policy says yes, boundary can say no.

> It is for big teams.

#### Steps for the key
1. Create user.
2. Open 'the_user_created'.
3. Security credentials > Create access key.
4. Select 'Command Line Interface (CLI)'.
5. Confirm and 'Next'.
6. Add an optional short description and 'Create key'.
7. Download '.csv' file.

*AWS says:*
*• Human login with email = use aws login or CloudShell. Short token, safer. This is modern.*
*• Robot user like terraform-lab = has no email, no browser. It needs a key for Terraform on local pc. That is why you select CLI.*

#### Steps for new profile
1. bash: 'aws configure --profile NAME_PROFILE
2. Access Key: paste from CSV
3. Secret Key: paste from CSV
4. Region: eu-west-1 (real account region: **eu-north-1**, explaind below)
5. Output: json
6. 'Configure AWS skills and the AWS MCP server for your AI coding agent(s)?' > never (for this user).
7. Test with: `aws sts get-caller-identity --profile NAME_PROFILE`

> If all OK: I connected Terraform to AWS. Real Platform step.

#### main.tf

Example:
```hcl
provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_s3_bucket" "lab" {
  bucket = "arnold-lab-05-20261201"
}
```
• **provider** = which cloud + region + which profile. lab = is the new key.
• **aws_s3_bucket** = S3 bucket. Private by default. $0.
• **bucket name** is global. Must be lowercase, unique.
---
Bucket name — professional rules, simple:

1. Lowercase + numbers + - only. No _, no uppercase. DNS rule.
2. Global unique. test, my-bucket always taken. Add your prefix + date.
3. Readable in bill/logs: who-what-where
   • Good: suarch-lab-s3-20261201
   • Good prod: suarch-app-dev-eu-west-1
   • Bad: My_Bucket_Test, bucket1

Your suarch-lab-09-20261201 = good lab name. Prefix + lab + date. Keep this style.
---

After create the file, run inside 'folder-terraform'.

```bash
terraform fmt
terraform validate
```
#### Step: Plan

1. In same folder, run: `terraform plan`
2. Terraform used the selected providers to generate the execution plan.
3. I should see at end: `Plan: 1 to add, 0 to change, 0 to destroy.`
---
> IAM vs SCP policies
> IAM = badge. SCP = school top rule. SCP wins.

I found an error: aws: [ERROR]: An error occurred (AccessDenied) when calling the ListBuckets operation: User: arn:aws:iam::516982327142:user/terraform-lab is not authorized to perform: s3:ListAllMyBuckets with an explicit deny in a service control policy: arn:aws:organizations::151154230324:policy/o-257d74rssx/service_control_policy/p-sorb8zol

My first thought was Educational policies was blocking me.

I changed: eu-west-1 to eu-north-1, and it solved it!

My account was assigned to eu-north-1, and SCP policy block another region.
---
#### Step: Apply
1. In same folder, run: `terraform apply`
2. Type "yes" to continue.
3. If all was OK, it shows: Apply complete!

*Apply complete! Resources: 1 added, 0 changed, 0 destroyed.*

#### Step: Plan -destroy
1. In same folder, run: `terraform plan -destroy`
2. It is preview only.
3. Destroy the plan created.

`Plan: 0 to add, 0 to change, 1 to destroy.`

#### Step: Destroy
1. In same folder, run: `terraform plan destroy`
2. Type "yes" to continue.
3. If all was OK, it shows: Destroy complete!
4. Check console bucket gone.

`Destroy complete! Resources: 1 destroyed.`

> Step 1 closed, 2 buckets deleted, $0.
---
## Step 2: VPC 2AZ in eu-north-1

- VPC = private house in AWS.
- 2AZ = 2 buildings in Stockholm: eu-north-1a + eu-north-1b. **If one fails, other works.**
- Subnet = rooms in house. Public room = door to internet.
- IGW + Route = door + map. FRee. *NAT = translator, NOT free.*

### Virtual Private Cloud
- VPC is network only.
- No CPU, no RAM, no Disk.
- It's a private isolated map: IP range + routes + firewall.
- Servers like EC2 go INSIDE later.

### CIDR vs IP
- IP = one house number "10.0.0.53"
- CIDR = street + how many houses "10.0.0.1/24"

### main.tf and versions.tf
1. versions.tf = same as `01-terraform/versions.tf``
2. main.tf
```hcl
provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"

  tags = {
    Name = "suarch-lab-vpc"
  }
}
```

### Add subnet "a" and "b"
1. In main.tf; example:
```hcl
resource "aws_subnet" "a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.1.0/24"
  availability_zone = "eu-north-1a"
  tags = {
    Name = "suarch-lab-public-a-261202"
  }
}
```
2. `vpc_id = aws_vpc.main.id` = link.
3. `a in eu-north-1a, b in eu-north-1b` = 2 buildings. This is 2AZ.

### Door to internet
- IGW = door. Free.
- Route table = map. Rule: 0.0.0.0/0 = everywhere > go to door.
- Association = glue room to map. 2 rooms = 2 glues.

> `Apply` shows error because IAM user doesn't have permissions for VPC.

### Why VPC needs EC2 permissions?
Simple answer: historicaly VPC networking is part of the EC2 API. That's all.

### VPC vs EC2
1. VPC = configs (routes, subnets, IGW, NAT, etc)
2. EC2 = server (hardware dedicated). Is not FREE
3. VPC = network config; EC2 = WHERE VPC runs.

### IGW door to internet
1. Free service. Needs a Route Table.
2. Rule : 0.0.0.0/0 = everywhere > go to door.
3. Example:
```hcl
resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
  tags = {
    Name = "suarch-lab-igw-261202"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }
  tags = {
    Name = "suarch-lab-public-rt-261202"
  }
}
```
### Asociation
1. Glue rooms to map.
2. 2 rroms = 2 glues.
3. Example for "ab" and "b":
```hcl
resource "aws_route_table_association" "a" {
  subnet_id      = aws_subnet.a.id
  route_table_id = aws_route_table.public.id
}

resource "aws_route_table_association" "b" {
  subnet_id      = aws_subnet.b.id
  route_table_id = aws_route_table.public.id
}
```
### Create state bucket
- S3 remote state = storage for Terraform map file `terraform.tfstate``
- Remote = copy in AWS S3 in eu-north-1, shared, safe, locked.
- Local file cannot share. S3 can.

### State Bucket
1. Create new folder "03-state-bucket"
2. versions.td same as "02-vpc/"
3. main.tf example:
```hcl
provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_s3_bucket" "tfstate" {
  bucket = "suarch-lab-tfstate-261202"
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

> I had a problem with versions in "versions.tf": provider registry.terraform.io/hashicorp/aws: locked version selection 6.75.0 doesn't match the updated version constraints "~> 5.0"

Solution: Update "versions.tf: ~>6.x" and re-init: `terraform init -upgrade`

### Link tfstate local to S3 remote
1. Add "backend s3 section" example:
```hcl
  backend "s3" {
    bucket       = "suarch-lab-tfstate-261202"
    key          = "02-vpc/terraform.tfstate"
    region       = "eu-north-1"
    profile      = "lab"
    use_lockfile = true
  }
```
2. I keep "5.0" for now. I upgrade to 6.x later.
3. Run `terraform init -migrate-state`. It copies the tfstate on S3.
4. In console S3 state bucket shows: 02-vpc/

## Step 3: Budget $5 created
1. Search Budgets -> open AWS Budgets -> Create budget.
2. Type: Monthly cost budget.
3. Amount: 5 USD. Period: Monthly. Start: this month.
4. Add recipients: email, email2
5. Automatic alerts (85%-100%-forecast)

## Step 4: Observability base
- OBS base = observability base
- Project 1 need 2-3 alerts + dashboard.
- No EC2 yet.

### new folder and versions, main
- `04-observability`
- versions same as "03-state-bucket"
- log Group 1 added to main.
- main example:
```hcl
provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_cloudwatch_log_group" "lab" {
  name              = "/suarch/lab-261202"
  retention_in_days = 1

  tags = {
    Name = "suarch-lab-logs-261202"
  }
}
```
### New permissions added
- CloudWatchLogsFullAccess

## Step 5: EC2 + Docker
1. Plan with t3.micro, eu-north-1a, public subnet a.
2. Add EC2 policy.

### New Rule to Name
- Names stable, no dates. Format org-env-service-resource. S3 uses account ID suffix.
- Lab works with Name only, job needs all 4:
  - Name = stable name above
  - Environment = lab
  - Project = platform-labs
  - ManagedBy = terraform

### 16KB limit
- user_data max = 16,384 bytes, like SMS limit.
- Fix professional, not hack: do NOT paste game or app.
- Pull image instead.

### Adding IAM rule
- "DescribeImages" need 30 sec wait after attach.
- attach -> wait 30s -> retry

### SG + IP checklist
1. Ingress port 80; tcp.
2. Egress out + 80 in for web.
3. No public IP = no internet.
4. `associate_public_ip_address`= true for IPv4.

> EC2 t3.micro 13.51.6.228 3/3 passed, nginx Welcome via SG 80, user_data Docker. Infra works.

## Docker review
- `FROM nginx:alpine` Alpine = very small Linux ~5MB + nginx ~35MB = ~40MB total. Not full al2023, minimal for containers.
- `COPY . /usr/share/nginx/html/` (/usr + /share + /nginx + /html) = already built by nginx team in base image.
- `EXPOSE 80` note on box: I listen inside on 80.
- `-p 8080:80` = real door: host 8080 -> container 80. Open http://localhost:8080
- In "/game": `docker build -t suarch/game:v1 .`
- `docker run -d -p 8080:80 --name tower-test suarch/game:v1`
- "-t" = tag. Yes. Name + version: suarch/game:v1.
- -d" = detached. Run background, terminal free. Without -d, logs fill terminal, block typing. With -d, quiet.

> Docker game v1 local OK, -t tag, -d background, localhost:8080 Tower works.

- Push to share with AWS: `docker login`+ `docker push suarch/game:v1`
- Hub link: hub.docker.com/r/suarch/game

### Why different arch if container has all?

Container has files + libs, but NOT CPU translator.

• ARM Mac speaks ARM language. AMD EC2 speaks AMD language. Different machine words.
• nginx binary inside image is compiled for one language. ARM binary cannot run on AMD CPU. Like book in Spanish vs Chinese — same story, unreadable.
• Docker shares host kernel + CPU, no emulation by default for speed. So need right language image.

### Professional way: One tag, both archs.

Command — multi-arch manifest list. One name v1 holds 2 images inside. Docker pulls right one automatically. Professional standard.

In game/:

`docker buildx build --platform linux/amd64,linux/arm64 -t suarch/game:v1 . --push`

### Game running
- Test: Cloud game yes 16.16.204.17 Brave 307 local, http works Mac+iPhone. Multi-arch fix done.
- Brave autoredirect was a problem.
- terraform apply and destroy. 0$

## CloudWatch vs Budget
- Budget = billing service, prediction. Cloudwatch = alarm, tigger, metrics.
- Logs lives on Cloudwatch (No EC2). No fixed max, pay per use.
- S3 for backup.
- Billing metrics update every ~6h, so check every 6h.

### Anti hack practice
• GuardDuty = watches weird crypto mining, exfil, minutes. Real threat alarm.
• Cost Anomaly Detection ML = learns normal $/day, alerts spike ~hourly, faster than 6h. Free-ish.
• CloudTrail + Config = who launched what, audit.
• Quotas 0 = GPU/crypto instances 0 by default, must request. Hacker cannot launch 100 GPUs if quota 0. Best block.
• SCP deny org level = no expensive regions/services, no iam:CreateUser, no root keys. Like school p-sorb8zol but strict. Top rule wins even if hacked user has admin.
• Budget Actions = real auto-block: over $X → attach IAM deny + stop EC2. Must configure, not default. This IS the auto-cut you asked — exists, not ON by default.
• MFA + OIDC no long keys = stolen key useless in 1h. Our lab long key is lab only. Prod uses short SSO.

> Enterprise: quota 0 + SCP deny + GuardDuty + Anomaly hourly + Budget Action auto-stop. No default.

## Phase 5 concepts - DynamoDB
1. DynamoDB is the managed noSQL **database service**. Data lives inside its **tables**.
2. I find an item by its partition-key value.
3. On-demand means AWS handles the capacity and charges for read/write. The table is continuously available.
4. Use DynamoDB for structured items (users, score); use S3 for objects in general (backups, images, webs)

## Phase 5 concepts - Lambda
1. Lambda is a **serverless compute** service.  It runs code without managing a server.
2. A function runs when **an event triggers** it.
3. AWS charges for requests, execution **duration** and the configured memory.
4. Lambda is better than EC2 when we don't need a service/code running 24/7; EC2 is better when we need an **always-on server**, a custom OS, **persistent connections** or long-running work.

## Phase 7 - OIDC for Actions
1. OIDC gives Terraform temp credentials to AWS.
2. Temporary is safer because if temp credentials leak, they expire soon.
3. Plan proves TF can read state + AWS with the role's permissions, and shows diffs. Validate only checks offline syntax; nothing is created.

> Local profile needs "csv" to be created and it is added to credentials. Terraform (+credentials) asks to AWS to make changes.

> Professional pattern for every PR body: what changed · why · how verified · risk.

## Git revert
1. Revert creates a new commit that undoes a previous commit. History is not erased.
2. For a merge commit, use: git revert -m 1 <merge-sha>  (1 = mainline parent)
3. Reverting a revert re-applies the original change.

## Git conflict
1. Two branches change the same line from the same base = conflict on merge.
2. Markers: <<<<<<< HEAD (current) / ======= / >>>>>>> branch (incoming). Edit, remove markers, git add.
3. git commit concludes the merge. git merge --abort cancels safely before commit.

## Phase 7 apply pipeline
1. Plan role trusts pull_request (read-only). Apply role trusts main ref (write). Separate blast radius.
2. One GitHub OIDC provider per account; roles trust it with different sub conditions.
3. Each workflow runs on a fresh runner: checkout + install Terraform every time.
4. Apply uses a saved plan: plan -out=tfplan, then apply tfplan.
5. No AWS keys in GitHub secrets: OIDC gives temporary env credentials, masked in logs, gone when the job ends.
