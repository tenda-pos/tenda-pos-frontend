#!/bin/bash

docker build -f Dockerfile.dev -t tendapos-frontend:latest .

docker compose up -d --force-recreate