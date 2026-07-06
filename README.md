# HireBridge

AI-Powered Recruitment Intelligence Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-ISC-000000)](LICENSE)

HireBridge is an enterprise-grade recruitment intelligence platform designed for modern hiring teams. It combines AI-assisted resume parsing, ATS-style scoring, candidate evaluation, multi-stage pipeline management, recruiter collaboration, interview coordination, and real-time updates in a single system.

The platform is built to reduce manual recruitment effort while improving decision quality, auditability, and operational visibility.

## Overview

HireBridge is not a job portal. It is an intelligent recruitment workflow platform used by recruiting teams to manage the hiring lifecycle from intake to selection.

The product includes:

- recruiter and student role-based experiences
- job and application lifecycle management
- ATS-inspired candidate scoring and ranking
- AI-driven candidate insights and profile analysis
- interview scheduling and pipeline tracking
- real-time notifications and collaboration features

## Why HireBridge?

Hiring teams often face fragmented tools, inconsistent candidate evaluation, and slow coordination across stages. HireBridge addresses these issues by providing a unified workflow where:

- candidate evaluation is structured and traceable
- ATS-style scoring is deterministic and explainable
- AI is used as an assistant for insights rather than as an autonomous decision-maker
- recruiter actions are visible through pipeline activity and audit-ready workflows
- interview and application progress can be managed from a single system

## Key Features

### Candidate and Recruitment Workflow

- job posting and eligibility filtering
- application submission and lifecycle tracking
- candidate ranking and multi-stage pipeline management
- recruiter dashboard and student dashboard

### Intelligence and Evaluation

- resume parsing and analysis
- ATS score calculation
- profile strength analysis
- skill gap analysis
- AI recruitment insights and recommendations

### Collaboration and Operations

- interview scheduling and tracking
- recruiter collaboration
- real-time notifications with Socket.IO
- advanced search and report export
- resume integrity checks and audit logging

## System Architecture

```mermaid
flowchart LR
    User[Recruiter / Student] --> Frontend[React + Vite Frontend]
    Frontend --> API[Express + TypeScript API]
    API --> DB[(MongoDB)]
    API --> Cache[(Redis Cache)]
    API --> AI[Gemini AI Service]
    API --> Socket[Socket.IO Notifications]
    API --> Storage[Resume Upload Storage]
```

## Application Workflow

```mermaid
flowchart TD
    A[Student] --> B[Resume Upload]
    B --> C[Resume Parsing]
    C --> D[ATS Scoring]
    D --> E[Job Application]
    E --> F[Recruiter Evaluation]
    F --> G[Interview Pipeline]
    G --> H[Selection]
```

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB |
| AI | Google Gemini API |
| Real-time | Socket.IO |
| Deployment | Docker, Docker Compose |

## Project Structure

```text
hirebridge/
├── public/
├── src/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── store/
│   └── types/
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
├── docs/
├── docker-compose.yml
└── package.json
```

## Installation

### Prerequisites

- Node.js 20+
- MongoDB 7+
- Optional: Redis 7+ for caching

### Backend setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

The API will be available at http://localhost:5000.

### Frontend setup

```bash
# from the repository root
npm install
npm run dev
```

The frontend will be available at http://localhost:5173.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| JWT_SECRET | Yes | Secret used to sign authentication tokens |
| MONGO_URI | Yes | MongoDB connection string |
| GEMINI_API_KEY | No | API key for AI-powered insights |
| GEMINI_MODEL | No | Gemini model identifier |
| CORS_ORIGINS | No | Allowed frontend origins |
| REDIS_URL | No | Redis connection string for caching |
| REDIS_ENABLED | No | Enable or disable Redis support |
| PORT | No | API server port |
| LOG_LEVEL | No | Logging verbosity |

## Running the Project

### Frontend

```bash
npm run dev
```

### Backend

```bash
cd server
npm run dev
```

### Docker

```bash
docker compose up --build
```

## API Overview

The backend exposes a modular API organized around the core recruitment workflow:

- authentication and authorization
- user and profile management
- job and application management
- recruiter evaluation and pipeline operations
- interview scheduling and tracking
- intelligence and analytics services
- notifications and system health endpoints

## Screenshots

Screenshots will be added as the product matures and the UI is finalized for public presentation.

## Future Improvements

Planned enhancements include:

- expanded analytics and reporting
- richer recruiter collaboration workflows
- stronger resume parsing and extraction quality
- improved observability and deployment automation
- additional admin and compliance controls

## Contributors

Contributions are welcome. If you would like to contribute, please open an issue or submit a pull request with a clear description of the change.

## License

This project is licensed under the ISC License.
