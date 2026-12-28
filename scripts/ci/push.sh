#!/bin/bash
# Pushes the tested images to AWS ECR (uses the server's or workflow's IAM role)
source "$(dirname "$0")/common.sh"
aws ecr get-login-password --region "${AWS_REGION:-eu-north-1}" | docker login -u AWS --password-stdin "$REGISTRY"
for i in backend frontend; do docker push -q "$REGISTRY/streamflix-$i:$IMAGE_TAG"; done
