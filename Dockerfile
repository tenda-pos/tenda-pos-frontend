# syntax=docker/dockerfile:1.7
FROM node:24.14.0-alpine AS builder

# Install dependencies
RUN apk add --no-cache dumb-init

WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm@10.30.3

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build the application
ARG VITE_API_URL=https://api.tz.cosofo.com/api/v1
ARG VITE_APP_NAME=Tenda POS
ARG VITE_APP_VERSION=1.0.0
ARG VITE_ENABLE_OFFLINE=true
ARG VITE_ENABLE_DEBUG=false

ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
ENV VITE_ENABLE_OFFLINE=${VITE_ENABLE_OFFLINE}
ENV VITE_ENABLE_DEBUG=${VITE_ENABLE_DEBUG}

RUN pnpm run build

# Use nginx to serve the built files
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Create nginx user
RUN addgroup -g 1001 -S nginx && \
    adduser -S nginx -u 1001 -G nginx

EXPOSE 3000

# Use dumb-init as PID 1
ENTRYPOINT ["dumb-init", "--"]

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
