#!/bin/bash
source "$(dirname "$0")/common.sh"
docker compose build
docker image ls | grep streamflix
