# Combined Dockerfile for Smart City AI service + Civic Complaint backend
# Runs both services within one container: FastAPI on 8000 and Express on 5000.

# ----- Build stage -----
FROM node:20-slim AS builder

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    python3 python3-pip python3-venv python3-dev build-essential curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy only the Node metadata first so npm install can leverage layer caching.
COPY server/package.json ./server/package.json
COPY server/tsconfig.json ./server/tsconfig.json

RUN cd /app/server && npm install

# Copy full server source and build the TypeScript backend.
COPY server ./server
RUN cd /app/server && npm run build

# ----- Runtime stage -----
FROM node:20-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    bash python3 python3-pip python3-venv curl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy runtime server artifacts from builder and install production-only Node dependencies.
COPY --from=builder /app/server/dist ./server/dist
COPY server/package.json ./server/package.json
RUN cd /app/server && npm install --production

# Copy AI service metadata and create an isolated Python environment.
COPY ai-service/requirements.txt ./ai-service/requirements.txt
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --no-cache-dir --upgrade pip \
  && pip install --no-cache-dir -r ./ai-service/requirements.txt
COPY ai-service ./ai-service

EXPOSE 5000
EXPOSE 8000

CMD ["bash", "-lc", "trap 'kill 0' SIGINT SIGTERM; cd /app/ai-service && /opt/venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 & cd /app/server && node dist/server.js & wait -n; kill 0"]
