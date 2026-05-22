# Developer Setup

## Prerequisites

- Node.js 20+
- MongoDB 7+ (local or Atlas)
- Optional: Redis 7+ for caching

## Backend

```bash
cd server
cp .env.example .env
# Edit JWT_SECRET and MONGO_URI
npm install
npm run dev
```

API: `http://localhost:5000`

## Frontend

```bash
# From repo root
npm install
# Ensure VITE_API_BASE_URL=http://localhost:5000/api in .env if needed
npm run dev
```

App: `http://localhost:5173`

## Tests

```bash
# Backend
cd server && npm test

# Frontend
npm test
```

## Type checks

```bash
cd server && npm run typecheck
cd .. && npx tsc --noEmit
npm run build
```

## Environment variables

See `server/.env.example` for the full list. Minimum required:

- `JWT_SECRET`
- `MONGO_URI`
