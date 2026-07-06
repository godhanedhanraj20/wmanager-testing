# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Stage 2: Production Runtime
FROM node:20-alpine

WORKDIR /app

# Set Node environment to production
ENV NODE_ENV=production

# Copy built artifacts and dependencies from builder stage
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json* ./
COPY --from=builder /app/dist ./dist

# Install ONLY production dependencies
RUN npm ci --omit=dev

# Expose port (can be overridden by docker-compose or environment)
EXPOSE 3000

# Start the server
CMD ["node", "dist/src/server.js"]
