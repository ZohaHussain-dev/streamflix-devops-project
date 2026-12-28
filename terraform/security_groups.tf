# One security group per server. Every open port is listed here, nothing else is reachable.
resource "aws_security_group" "server" {
  for_each    = var.servers
  name        = "${var.project}-${each.key}"
  description = "Streamflix ${each.key}"
  vpc_id      = aws_vpc.main.id
  tags        = { Name = "${var.project}-${each.key}" }
}

resource "aws_vpc_security_group_egress_rule" "all" {
  for_each          = var.servers
  security_group_id = aws_security_group.server[each.key].id
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}

locals {
  # Admin pages: only from your IP
  admin_ports = {
    jenkins    = [8080]
    sonarqube  = [9000]
    monitoring = [3000, 9090, 9093]
  }
  admin_rules = merge(
    { for r in setproduct(keys(var.servers), var.admin_cidrs) : "${r[0]}-22-${r[1]}" => { server = r[0], port = 22, cidr = r[1] } },
    { for r in flatten([for s, ports in local.admin_ports : [for p in ports : [for c in var.admin_cidrs : { server = s, port = p, cidr = c }]]]) : "${r.server}-${r.port}-${r.cidr}" => r }
  )

  # Server-to-server traffic: "to" accepts "port" from "from"
  others = [for s in keys(var.servers) : s if s != "control"]
  internal = concat(
    [for s in local.others : { to = s, from = "control", port = 22 }],           # Ansible
    [for s in keys(var.servers) : { to = s, from = "monitoring", port = 9100 }], # node exporter
    [
      { to = "sonarqube", from = "jenkins", port = 9000 },     # code scan
      { to = "sonarqube", from = "control", port = 9000 },     # Ansible sets up SonarQube
      { to = "jenkins", from = "sonarqube", port = 8080 },     # quality gate webhook
      { to = "jenkins", from = "monitoring", port = 8080 },    # up/down check
      { to = "k3s-server", from = "jenkins", port = 6443 },    # deploy
      { to = "k3s-server", from = "control", port = 6443 },    # deploy
      { to = "k3s-server", from = "monitoring", port = 6443 }, # pod metrics through the API
    ]
  )
}

resource "aws_vpc_security_group_ingress_rule" "admin" {
  for_each          = local.admin_rules
  security_group_id = aws_security_group.server[each.value.server].id
  cidr_ipv4         = each.value.cidr
  from_port         = each.value.port
  to_port           = each.value.port
  ip_protocol       = "tcp"
}

resource "aws_vpc_security_group_ingress_rule" "internal" {
  for_each                     = { for r in local.internal : "${r.to}-${r.port}-from-${r.from}" => r }
  security_group_id            = aws_security_group.server[each.value.to].id
  referenced_security_group_id = aws_security_group.server[each.value.from].id
  from_port                    = each.value.port
  to_port                      = each.value.port
  ip_protocol                  = "tcp"
}

# The two Kubernetes nodes talk to each other freely
resource "aws_vpc_security_group_ingress_rule" "k3s_nodes" {
  for_each = { for p in setproduct(["k3s-server", "k3s-worker"], ["k3s-server", "k3s-worker"]) : "${p[0]}-from-${p[1]}" => p }

  security_group_id            = aws_security_group.server[each.value[0]].id
  referenced_security_group_id = aws_security_group.server[each.value[1]].id
  ip_protocol                  = "-1"
}

# The website is the only thing open to everybody
resource "aws_vpc_security_group_ingress_rule" "website" {
  security_group_id = aws_security_group.server["k3s-server"].id
  cidr_ipv4         = "0.0.0.0/0"
  from_port         = 80
  to_port           = 80
  ip_protocol       = "tcp"
}
