#!/bin/bash
# Copies the project to the control server and runs playbooks THERE.
# usage: CONTROL_IP=... SSH_KEY=... scripts/run-ansible.sh base k3s sonarqube
set -euo pipefail
cd "$(dirname "$0")/.."
KNOWN="${KNOWN_HOSTS:-$HOME/.ssh/known_hosts}"
SSH=(ssh -i "$SSH_KEY" -o "UserKnownHostsFile=$KNOWN" -o StrictHostKeyChecking=accept-new "ubuntu@$CONTROL_IP")
tar --exclude=node_modules --exclude=dist --exclude=coverage --exclude=__pycache__ --exclude=.git --exclude='*.tfstate*' --exclude=terraform.tfvars --exclude=.env --exclude=secret.env -czf - . \
  | "${SSH[@]}" 'rm -rf ~/project.new && mkdir ~/project.new && tar -xzf - -C ~/project.new && rm -rf ~/project && mv ~/project.new ~/project'
"${SSH[@]}" 'bash -s' -- "$@" <<'REMOTE'
set -euo pipefail
# The SSH key for the other servers comes from the encrypted parameter store
if [ ! -s ~/.ssh/streamflix ]; then
  (umask 077; python3 -c "import boto3;print(boto3.client('ssm','eu-north-1').get_parameter(Name='/streamflix/ssh_private_key',WithDecryption=True)['Parameter']['Value'],end='')" > ~/.ssh/streamflix)
fi
cd ~/project/ansible
for p in "$@"; do ansible-playbook "playbooks/$p.yml"; done
REMOTE
