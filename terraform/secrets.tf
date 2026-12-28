# Passwords are generated here and kept encrypted in SSM Parameter Store, never in Git.
resource "random_password" "app" {
  for_each = toset(["db_password", "jwt_secret", "jenkins_admin", "sonar_admin", "grafana_admin", "k3s_token"])
  length   = 24
  special  = false
}

resource "aws_ssm_parameter" "app" {
  for_each = random_password.app
  name     = "/${var.project}/${each.key}"
  type     = "SecureString"
  value    = "${each.value.result}-Aa1" # suffix satisfies password rules
}

# SSH key: Ansible on the control server uses it to reach the other servers
resource "tls_private_key" "ansible" {
  algorithm = "ED25519"
}

resource "aws_key_pair" "ansible" {
  key_name   = "${var.project}-ansible"
  public_key = tls_private_key.ansible.public_key_openssh
}

resource "aws_ssm_parameter" "ssh_key" {
  name  = "/${var.project}/ssh_private_key"
  type  = "SecureString"
  value = tls_private_key.ansible.private_key_openssh
}
