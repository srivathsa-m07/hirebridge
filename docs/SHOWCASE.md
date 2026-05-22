# HireBridge Showcase Guide

Use this guide for demos, portfolio walkthroughs, and stakeholder presentations.

## Demo accounts

After running the seed script:

```bash
cd server && npm run seed:demo
```

| Role | Email | Password |
|------|-------|----------|
| Recruiter | recruiter@hirebridge.demo | Demo123! |
| Student | priya@hirebridge.demo | Demo123! |
| Student | ananya@hirebridge.demo | Demo123! |

## Best recruiter demo flow (8–10 min)

1. **Login** as `recruiter@hirebridge.demo`
2. **Dashboard** — metrics, pipeline funnel, recent activity, quick actions
3. **Pipeline** — open *Full Stack Engineer* job
   - Show ATS-ranked candidates
   - AI shortlist assistant panel
   - Score a round → process to next stage
   - Resume integrity warning (if seeded)
   - Schedule interview from candidate card
4. **Interviews** — confirm scheduled slot
5. **Export CSV** from pipeline controls
6. **Notifications** — category filter in navbar

**Talking points:** deterministic ATS (unchanged by AI), AI as assistant not auto-reject, audit trail, RBAC-ready.

## Best student demo flow (5–7 min)

1. **Login** as `priya@hirebridge.demo`
2. **Dashboard** — profile completion, ATS ring, applications summary
3. **Jobs** — apply to a role (or show existing application)
4. **Applications** — stage tracking + AI match insights
5. **Interviews** — upcoming technical screen

**Talking points:** instant ATS on apply, skill gap intelligence, transparent pipeline stages.

## Architecture highlights for portfolio

- **Frontend:** React + Vite + Zustand, envelope-safe API layer
- **Backend:** Express + MongoDB, structured logging, health endpoints
- **Realtime:** Socket.IO notifications with reconnect
- **Optional:** Redis cache, Gemini AI insights, Docker Compose
- **Enterprise:** Audit logs, RBAC, collaboration, interview scheduling

## Production checklist

- [ ] Set `JWT_SECRET` and `MONGO_URI` (Atlas)
- [ ] Set `CORS_ORIGINS` to frontend URL
- [ ] `npm run build` (frontend) + `cd server && npm run build`
- [ ] Health: `GET /api/system/health`
- [ ] Run `npm run seed:demo` only on staging DB

## Key differentiators

1. ATS scoring is **deterministic** — recruiters trust the ranking
2. AI provides **insights and warnings**, not automated rejection
3. Full **pipeline operations** — rounds, promotions, completion
4. **Operational maturity** — logging, tests, Docker, seed data
