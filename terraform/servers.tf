data "aws_ssm_parameter" "ubuntu" {
  name = "/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id"
}

resource "aws_instance" "server" {
  for_each = var.servers

  ami                    = data.aws_ssm_parameter.ubuntu.insecure_value
  instance_type          = each.value.type
  subnet_id              = aws_subnet.public.id
  vpc_security_group_ids = [aws_security_group.server[each.key].id]
  key_name               = aws_key_pair.ansible.key_name
  iam_instance_profile   = aws_iam_instance_profile.server[each.key].name

  # Standard credits: a busy server slows down instead of adding extra cost
  dynamic "credit_specification" {
    for_each = startswith(each.value.type, "t3") ? [1] : []
    content {
      cpu_credits = "standard"
    }
  }

  metadata_options {
    http_tokens                 = "required"
    http_put_response_hop_limit = 1 # containers cannot reach the server's AWS role
  }

  root_block_device {
    volume_type = "gp3"
    volume_size = each.value.disk
    encrypted   = true
  }

  # Only Ansible itself is installed here; Ansible sets up everything else
  user_data = each.key != "control" ? null : <<-EOT
    #!/bin/bash
    set -e
    export DEBIAN_FRONTEND=noninteractive
    apt-get update
    apt-get install -y ansible git python3-boto3 python3-botocore
  EOT

  tags = { Name = "${var.project}-${each.key}", Role = each.key }

  lifecycle {
    ignore_changes = [ami] # a newer Ubuntu image must not rebuild running servers
  }
}
