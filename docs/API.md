# HireBridge API Reference

Base URL: `http://localhost:5000/api`

All authenticated routes require header: `Authorization: Bearer <token>`

## Response envelope

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { }
}
```

## Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/signup` | Register student or recruiter |
| POST | `/auth/login` | Login, returns token + user |
| GET | `/auth/me` | Current user profile |
| POST | `/auth/change-password` | Change password |

## Jobs & applications

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/jobs` | List/create jobs |
| GET | `/applications` | List applications (role-aware) |
| POST | `/applications/apply` | Student apply |
| POST | `/applications/score` | Score round |
| POST | `/applications/process-round` | Promote/reject round |
| POST | `/applications/complete-pipeline` | Finalize pipeline |

## Recruiter intelligence

| Method | Path | Description |
|--------|------|-------------|
| GET | `/recruiter/stats` | Dashboard metrics |
| GET | `/recruiter/jobs` | Recruiter jobs |
| GET | `/recruiter/jobs/:jobId/recommendations` | AI shortlist assist |
| GET | `/recruiter/jobs/:jobId/insights` | Recruitment insights |
| POST | `/recruiter/compare` | Compare candidates |

## Enterprise (`/enterprise`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/enterprise/audit` | Activity logs |
| GET | `/enterprise/candidates/search` | Advanced search |
| POST/GET | `/enterprise/interviews` | Interview scheduling |
| GET | `/enterprise/reports/pipeline/:jobId` | Pipeline report |
| GET | `/enterprise/reports/pipeline/:jobId/export.csv` | CSV export |

## System

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Simple liveness |
| GET | `/system/health` | Full health (DB, socket, memory) |
| GET | `/system/status` | Operational status |

## Notifications

| Method | Path | Description |
|--------|------|-------------|
| GET | `/notifications` | List (supports `?category=&unreadOnly=`) |
| GET | `/notifications/unread-count` | Unread count |
| PATCH | `/notifications/:id/read` | Mark read |
