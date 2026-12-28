# Extra: the same images on AWS ECS Fargate. Off by default, because it costs money while it runs.
# Turn on:  terraform apply -var ecs_image_tag=<tag in ECR>      Turn off:  terraform apply
# This is a demo copy: its database is inside the task and is empty after every restart.
variable "ecs_image_tag" {
  description = "Image version to run on ECS. Empty = ECS is off."
  type        = string
  default     = ""
}

locals {
  ecs = var.ecs_image_tag == "" ? 0 : 1
  ecs_logs = {
    logDriver = "awslogs"
    options   = { "awslogs-group" = "/ecs/${var.project}", "awslogs-region" = var.region, "awslogs-stream-prefix" = "app" }
  }
}

resource "aws_cloudwatch_log_group" "ecs" {
  count             = local.ecs
  name              = "/ecs/${var.project}"
  retention_in_days = 14
}

resource "aws_ecs_cluster" "main" {
  count = local.ecs
  name  = var.project
}

data "aws_iam_policy_document" "ecs_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

# Used by ECS itself to pull the images, write logs and read the two passwords
resource "aws_iam_role" "ecs" {
  count              = local.ecs
  name               = "${var.project}-ecs"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
}

resource "aws_iam_role_policy_attachment" "ecs" {
  count      = local.ecs
  role       = aws_iam_role.ecs[0].name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "ecs_secrets" {
  count = local.ecs
  name  = "read-passwords"
  role  = aws_iam_role.ecs[0].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "ssm:GetParameters"
      Resource = [for k in ["db_password", "jwt_secret"] : aws_ssm_parameter.app[k].arn]
    }]
  })
}

resource "aws_security_group" "ecs" {
  count       = local.ecs
  name        = "${var.project}-ecs"
  description = "Streamflix on ECS: website only"
  vpc_id      = aws_vpc.main.id
  ingress {
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_ecs_task_definition" "app" {
  count                    = local.ecs
  family                   = var.project
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc" # the 3 containers reach each other on localhost
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = aws_iam_role.ecs[0].arn
  container_definitions = jsonencode([
    {
      name             = "db"
      image            = "public.ecr.aws/docker/library/postgres:16-alpine"
      essential        = true
      environment      = [{ name = "POSTGRES_USER", value = "streamflix" }, { name = "POSTGRES_DB", value = "streamflixdb" }]
      secrets          = [{ name = "POSTGRES_PASSWORD", valueFrom = aws_ssm_parameter.app["db_password"].arn }]
      healthCheck      = { command = ["CMD-SHELL", "pg_isready -U streamflix -d streamflixdb"], interval = 5, timeout = 3, retries = 10 }
      logConfiguration = local.ecs_logs
    },
    {
      name      = "backend"
      image     = "${aws_ecr_repository.app["backend"].repository_url}:${var.ecs_image_tag}"
      essential = true
      dependsOn = [{ containerName = "db", condition = "HEALTHY" }]
      environment = [
        { name = "DB_HOST", value = "localhost" }, { name = "DB_USER", value = "streamflix" }, { name = "DB_NAME", value = "streamflixdb" },
      ]
      secrets = [
        { name = "DB_PASSWORD", valueFrom = aws_ssm_parameter.app["db_password"].arn },
        { name = "JWT_SECRET", valueFrom = aws_ssm_parameter.app["jwt_secret"].arn },
      ]
      logConfiguration = local.ecs_logs
    },
    {
      name             = "frontend"
      image            = "${aws_ecr_repository.app["frontend"].repository_url}:${var.ecs_image_tag}"
      essential        = true
      portMappings     = [{ containerPort = 8080 }]
      environment      = [{ name = "BACKEND_HOST", value = "127.0.0.1" }]
      logConfiguration = local.ecs_logs
    },
  ])
}

resource "aws_ecs_service" "app" {
  count           = local.ecs
  name            = var.project
  cluster         = aws_ecs_cluster.main[0].id
  task_definition = aws_ecs_task_definition.app[0].arn
  desired_count   = 1
  launch_type     = "FARGATE"
  network_configuration {
    subnets          = [aws_subnet.public.id]
    security_groups  = [aws_security_group.ecs[0].id]
    assign_public_ip = true
  }
  depends_on = [aws_iam_role_policy_attachment.ecs, aws_iam_role_policy.ecs_secrets]
}
