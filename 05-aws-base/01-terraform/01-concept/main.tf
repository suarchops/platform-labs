provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

resource "aws_s3_bucket" "lab" {
  bucket = "suarch-lab-09-20261201"
}