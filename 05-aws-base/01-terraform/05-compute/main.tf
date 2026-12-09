provider "aws" {
  region  = "eu-north-1"
  profile = "lab"
}

data "aws_vpc" "lab" {
  filter {
    name   = "tag:Name"
    values = ["suarch-lab-vpc-261202"]
  }
}

data "aws_subnet" "a" {
  filter {
    name   = "tag:Name"
    values = ["suarch-lab-public-a-261202"]
  }
}

data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

resource "aws_security_group" "lab" {
  name   = "suarch-lab-sg"
  vpc_id = data.aws_vpc.lab.id
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
  tags = {
    Name        = "suarch-lab-sg"
    Environment = "lab"
    Project     = "platform-labs"
    ManagedBy   = "terraform"
  }
}

resource "aws_instance" "lab" {
  ami                         = data.aws_ami.al2023.id
  instance_type               = "t3.micro"
  subnet_id                   = data.aws_subnet.a.id
  associate_public_ip_address = true
  vpc_security_group_ids      = [aws_security_group.lab.id]
  user_data                   = <<-EOF
        #!/bin/bash
        dnf install -y docker
        systemctl enable --now docker
        docker run -d -p 80:80 suarch/game:v1
        EOF
  tags = {
    Name        = "suarch-lab-ec2"
    Environment = "lab"
    Project     = "platform-labs"
    ManagedBy   = "terraform"
  }
}