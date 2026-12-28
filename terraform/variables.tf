variable "region" {
  type    = string
  default = "eu-north-1" # this account may run 16 vCPUs here, but only 5 in ap-south-1
}

variable "project" {
  type    = string
  default = "streamflix"
}

variable "admin_cidrs" {
  description = "Your public IP(s) as x.x.x.x/32. Only these can reach SSH and the admin pages."
  type        = list(string)
  validation {
    condition     = length(var.admin_cidrs) > 0 && !contains(var.admin_cidrs, "0.0.0.0/0")
    error_message = "Give at least one address, and never 0.0.0.0/0."
  }
}

variable "servers" {
  description = "The 6 EC2 servers: size and disk (GB)"
  type        = map(object({ type = string, disk = number }))
  default = {
    control    = { type = "t3.micro", disk = 10 }
    jenkins    = { type = "c7i-flex.large", disk = 30 }
    sonarqube  = { type = "c7i-flex.large", disk = 20 }
    k3s-server = { type = "t3.small", disk = 20 }
    k3s-worker = { type = "t3.small", disk = 20 }
    monitoring = { type = "t3.small", disk = 15 }
  }
}

variable "github_subject" {
  description = "How GitHub names this repository in its tokens: gh api repos/OWNER/REPO/actions/oidc/customization/sub"
  type        = string
  default     = "repo:ZohaHussain-dev@201783732/streamflix-devops-project@1501598562"
}
