# Lets GitHub Actions push images and deploy, without storing any AWS key in GitHub.
# GitHub proves who it is with a short-lived token, and only the main branch is trusted.
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_policy_document" "github_assume" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["${var.github_subject}:ref:refs/heads/main"]
    }
  }
}

resource "aws_iam_role" "github" {
  name               = "${var.project}-github-actions"
  assume_role_policy = data.aws_iam_policy_document.github_assume.json
}

resource "aws_iam_role_policy" "github_ecr" {
  name   = "ecr-push"
  role   = aws_iam_role.github.id
  policy = data.aws_iam_policy_document.ecr_push.json
}

# Deploy = run one fixed command document on the Kubernetes server, nothing else
resource "aws_ssm_document" "deploy" {
  name            = "${var.project}-deploy"
  document_type   = "Command"
  document_format = "YAML"
  content = yamlencode({
    schemaVersion = "2.2"
    description   = "Deploy one Streamflix image version to K3s"
    parameters = {
      Tag = { type = "String", allowedPattern = "^gha-[0-9]+$" }
    }
    mainSteps = [{
      action = "aws:runShellScript"
      name   = "deploy"
      inputs = {
        timeoutSeconds = "600"
        runCommand = [
          "set -e",
          "export HOME=/root KUBECTL='k3s kubectl'",
          "bash /opt/streamflix/scripts/deploy.sh ${split("/", aws_ecr_repository.app["backend"].repository_url)[0]} '{{ Tag }}'",
        ]
      }
    }]
  })
}

data "aws_iam_policy_document" "github_deploy" {
  statement {
    actions   = ["ssm:SendCommand"]
    resources = [aws_ssm_document.deploy.arn, aws_instance.server["k3s-server"].arn]
  }
  statement {
    actions   = ["ssm:GetCommandInvocation"]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "github_deploy" {
  name   = "deploy"
  role   = aws_iam_role.github.id
  policy = data.aws_iam_policy_document.github_deploy.json
}

output "github_actions_role" {
  value = aws_iam_role.github.arn
}
