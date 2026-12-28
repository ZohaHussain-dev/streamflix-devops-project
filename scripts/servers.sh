#!/bin/bash
# Saves credits: scripts/servers.sh status | stop | start      (only this project's servers)
set -euo pipefail
export AWS_REGION=${AWS_REGION:-eu-north-1} AWS_PAGER=""
list() { aws ec2 describe-instances --filters Name=tag:Project,Values=streamflix Name=instance-state-name,Values=pending,running,stopping,stopped --query "$1" --output text; }
ids=$(list 'Reservations[].Instances[].InstanceId')
case "${1:-status}" in
  stop)  aws ec2 stop-instances --instance-ids $ids >/dev/null ;;
  start) aws ec2 start-instances --instance-ids $ids >/dev/null; aws ec2 wait instance-running --instance-ids $ids ;;
esac
list 'Reservations[].Instances[].[Tags[?Key==`Role`]|[0].Value,InstanceType,State.Name,PublicIpAddress]' | sort
