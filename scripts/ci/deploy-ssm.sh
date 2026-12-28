#!/bin/bash
# GitHub Actions deploy: asks AWS to run the fixed "streamflix-deploy" command on the Kubernetes server
source "$(dirname "$0")/common.sh"
id=$(aws ssm send-command --document-name streamflix-deploy --instance-ids "$K3S_INSTANCE_ID" \
  --parameters "Tag=$IMAGE_TAG" --query Command.CommandId --output text)
for _ in $(seq 60); do
  sleep 5
  status=$(aws ssm get-command-invocation --command-id "$id" --instance-id "$K3S_INSTANCE_ID" --query Status --output text)
  case $status in Pending|InProgress|Delayed) ;; *) break ;; esac
done
aws ssm get-command-invocation --command-id "$id" --instance-id "$K3S_INSTANCE_ID" \
  --query '[StandardOutputContent,StandardErrorContent]' --output text | sed -E 's/[0-9]{12}(\.dkr)/ACCOUNT\1/g'
echo "Deploy: $status"; [ "$status" = Success ]
