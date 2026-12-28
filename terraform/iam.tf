# Each server has its own role, so no AWS keys are stored on any server.
data "aws_caller_identity" "me" {}

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "server" {
  for_each           = var.servers
  name               = "${var.project}-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
}

resource "aws_iam_instance_profile" "server" {
  for_each = var.servers
  name     = "${var.project}-${each.key}"
  role     = aws_iam_role.server[each.key].name
}

# Session Manager access (a way in without SSH)
resource "aws_iam_role_policy_attachment" "ssm" {
  for_each   = var.servers
  role       = aws_iam_role.server[each.key].name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

resource "aws_iam_role_policy_attachment" "ecr_pull" {
  for_each   = toset(["k3s-server", "k3s-worker"])
  role       = aws_iam_role.server[each.key].name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

data "aws_iam_policy_document" "ecr_push" {
  statement {
    actions   = ["ecr:GetAuthorizationToken"]
    resources = ["*"]
  }
  statement {
    actions = [
      "ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer", "ecr:DescribeImages",
      "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage",
    ]
    resources = [for r in aws_ecr_repository.app : r.arn]
  }
}

resource "aws_iam_role_policy" "jenkins_ecr" {
  name   = "ecr-push"
  role   = aws_iam_role.server["jenkins"].id
  policy = data.aws_iam_policy_document.ecr_push.json
}

# Control server: find the servers and read this project's passwords
data "aws_iam_policy_document" "control" {
  statement {
    actions   = ["ec2:DescribeInstances", "ec2:DescribeTags"]
    resources = ["*"]
  }
  statement {
    actions   = ["ssm:GetParameter", "ssm:GetParameters", "ssm:GetParametersByPath"]
    resources = ["arn:aws:ssm:${var.region}:${data.aws_caller_identity.me.account_id}:parameter/${var.project}/*"]
  }
}

resource "aws_iam_role_policy" "control" {
  name   = "ansible-control"
  role   = aws_iam_role.server["control"].id
  policy = data.aws_iam_policy_document.control.json
}
