output "public_ips" {
  value = { for k, s in aws_instance.server : k => s.public_ip }
}

output "instance_ids" {
  value = { for k, s in aws_instance.server : k => s.id }
}

output "ecr_repositories" {
  value = { for k, r in aws_ecr_repository.app : k => r.repository_url }
}

output "urls" {
  value = {
    website    = "http://${aws_instance.server["k3s-server"].public_ip}"
    jenkins    = "http://${aws_instance.server["jenkins"].public_ip}:8080"
    sonarqube  = "http://${aws_instance.server["sonarqube"].public_ip}:9000"
    grafana    = "http://${aws_instance.server["monitoring"].public_ip}:3000"
    prometheus = "http://${aws_instance.server["monitoring"].public_ip}:9090"
  }
}
