# syntax=docker/dockerfile:1.7
FROM node:24.14.0-alpine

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
ENV VITE_API_URL=${VITE_API_URL}
RUN pnpm run build

# Use nginx to serve the built files
FROM nginx:alpine

# Copy built files
COPY --from=0 /app/dist /usr/share/nginx/html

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
