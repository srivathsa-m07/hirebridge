# Deployment Guide

## Docker Compose (recommended for staging)

```bash
# Set secrets in .env at repo root or export them
export JWT_SECRET=your-production-secret
export GEMINI_API_KEY=optional

docker compose up --build -d
```

Services:

- **mongo** — port 27017
- **api** — port 5000
- **redis** (add to compose if using cache) — optional

## Backend production

```bash
cd server
npm ci
npm run build
NODE_ENV=production node dist/index.js
```

Startup validates `JWT_SECRET` and connects to MongoDB before listening.

## Frontend production

```bash
npm ci
npm run build
# Serve dist/ with nginx, Vercel, or static host
```

Set `VITE_API_BASE_URL` to your API URL at build time.

## MongoDB Atlas

Set `MONGO_URI` to your Atlas connection string:

```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/hirebridge?retryWrites=true&w=majority
```

## Socket.IO in production

- Ensure CORS_ORIGINS includes your frontend URL
- Use a reverse proxy with WebSocket support (nginx `proxy_http_version 1.1`, `Upgrade` headers)
- Set `TRUST_PROXY=true` behind load balancers

## Health checks

- Liveness: `GET /api/health`
- Readiness: `GET /api/system/health` (returns 503 if DB down)

## Redis (optional)

```
REDIS_URL=redis://redis:6379
REDIS_ENABLED=true
CACHE_TTL_SECONDS=120
```

Without Redis, the API uses in-memory cache (single-instance only).
