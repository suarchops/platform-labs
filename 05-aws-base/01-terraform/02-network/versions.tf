terraform {
  required_version = ">=1.10.0"

  backend "s3" {
    bucket       = "suarch-lab-tfstate-261204"
    key          = "02-vpc/terraform.tfstate"
    region       = "eu-north-1"
    profile      = "lab"
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}