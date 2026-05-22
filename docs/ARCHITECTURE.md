# HireBridge Architecture

## Overview

HireBridge is a full-stack recruitment platform:

| Layer | Stack |
|-------|--------|
| Frontend | React, Vite, TypeScript, Zustand, TanStack Query |
| Backend | Node.js, Express 5, TypeScript, MongoDB |
| Realtime | Socket.IO |
| AI | Google Gemini (optional) |
| Cache | Redis (optional) with in-memory fallback |

## Request flow

```
Client → API (Express) → Middleware (auth, rate limit, sanitize, log)
       → Controller → Service → Repository → MongoDB
       → Response envelope { success, message, data }
```

## Key modules

- **Auth** — JWT bearer tokens, role-based access (`types/rbac.ts`)
- **ATS** — Deterministic scoring in `utils/application.util.ts` (unchanged by design)
- **AI insights** — Optional Gemini enrichment on resume upload and apply
- **Pipeline** — Round scoring and stage promotion in `application.service.ts`
- **Enterprise** — Audit, interviews, collaboration, search, reports (`/api/enterprise`)
- **Observability** — Structured JSON logs, request IDs, `/api/system/health`

## Data stores

- **MongoDB** — Users, jobs, applications, notifications, audit logs, interviews
- **Redis** (optional) — Dashboard metrics, job insights cache
- **Local disk** — Resume PDF archive under `UPLOAD_DIR` (cloud-ready abstraction)

## Security

- Helmet, CORS allowlist, rate limiting, payload size limits
- No secrets in source code — `config/env.ts` validates at startup
- RBAC permission middleware on sensitive routes

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) and root `docker-compose.yml`.
