# Expo / React Native (CampusCare) development container
FROM node:20-bookworm-slim

WORKDIR /app

# Install basic tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy app source
COPY . .

# Expo ports
EXPOSE 8081 19000 19001 19002 19006

# Default: start Expo dev server (tunnel/LAN can be selected at runtime)
CMD ["npx", "expo", "start", "--host", "lan", "--port", "8081"]
