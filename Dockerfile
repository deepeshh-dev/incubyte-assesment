# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace dependency configurations
COPY package.json package-lock.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/

# Install dependencies
RUN npm ci

# Copy remaining source code
COPY . .

# Build client production bundle (outputs to client/dist)
RUN npm run build -w client

# Prune devDependencies to keep container lean
RUN npm prune --omit=dev

# Production stage
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Copy build artifacts and dependencies
COPY --from=builder /app /app

EXPOSE 3001

CMD ["node", "server/src/index.js"]
