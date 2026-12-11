FROM node:22-alpine AS base

WORKDIR /app

# Install production dependencies first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund --maxsockets=4

# Copy application source
COPY src ./src
RUN mkdir -p /app/uploads/resources /app/uploads/documents && \
    chown -R node:node /app

USER node

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "src/server.js"]

