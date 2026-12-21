provider "aws" {
  region  = "eu-north-1"
}

resource "aws_s3_bucket" "lab" {
  bucket = "suarch-lab-concept"
}