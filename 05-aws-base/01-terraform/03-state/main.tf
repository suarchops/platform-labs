provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_s3_bucket" "tfstate" {
  bucket = "suarch-lab-tfstate-261204"
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration {
    status = "Enabled"
  }
}