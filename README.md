# Employee Onboarding Assistant — AI Powered

A full-stack enterprise SaaS application for managing employee onboarding checklists, HR resources, analytics, notifications, and a Retrieval-Augmented Generation (RAG) AI policy assistant powered by **Pinecone** and **Gemini / OpenAI**.

---

## Key Features

- **Role-Based Access Control (Admin / HR & Employee)**: Server-side JWT authentication, `bcrypt` password hashing, and strict ownership/role enforcement.
- **Admin HR Console**:
  - Real-time KPI dashboard (total employees, active onboardings, completed onboardings, pending & overdue tasks, department charts via Recharts, recent activity feed).
  - Employee CRUD (create, search, filter by department/status, edit, deactivate, or delete).
  - Onboarding Task & Reusable Template Management (create, assign, apply templates in one click, automatic completion percentage calculation).
  - Resource & AI Knowledge Base Management (upload PDFs/DOCX/TXT/MD with file type & size validation, access levels `all` / `department` / `admin`).
  - Analytics Deep Dive (department completion rates, weekly task velocity, category & priority breakdowns).
- **Employee Portal**:
  - Personal onboarding dashboard with completion progress bar, upcoming deadlines, and overdue alerts.
  - Task checklist with status transitions (`pending`, `in_progress`, `completed`) and completion notes.
  - Authorized Company Resources viewer & downloader.
  - **AI Onboarding Assistant (RAG)**: Ask questions about company policies, leave entitlements, remote work, and IT setup with grounded answers, page/section citations, suggested prompts, and persistent chat history.
- **Performance & Security**:
  - **Redis** caching for admin dashboard & analytics + Redis-backed rate limiting on `/api/auth/login` and `/api/ai/chat`, with graceful fallback when Redis is unavailable.
  - Helmet, strict CORS, Zod validation, `express-mongo-sanitize`, and zero client-side API keys.

---

## Architecture & Documentation

Comprehensive architecture documentation with Mermaid diagrams lives in `docs/`:
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [RAG Pipeline Architecture](docs/RAG_ARCHITECTURE.md)
- [Redis Caching & Rate Limiting](docs/REDIS_CACHING.md)
- [Security Architecture](docs/SECURITY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## Redis Caching Strategy

1. **Dashboard & Analytics Cache-Aside**: `GET /api/dashboard/admin` and `GET /api/dashboard/analytics` check Redis keys `dashboard:admin:<organizationId>` and `dashboard:analytics:<organizationId>` (TTL `120s`). Cache hits return `X-Cache: HIT`; misses query MongoDB, populate Redis, and return `X-Cache: MISS`.
2. **Automatic Cache Invalidation**: Creating, updating, deactivating, or deleting employees, tasks, or applying templates automatically invalidates both dashboard cache keys.
3. **Security Exclusion**: Sensitive individual employee records and private `ChatHistory` conversations are never cached in Redis.
4. **Rate Limiting & Graceful Fallback**: `/api/auth/login` (25 req / 15m) and `/api/ai/chat` (30 req / 15m) use Redis counters and seamlessly fall back to an in-memory window if Redis is offline.

---

## Local Setup & Execution

### Prerequisites
- Node.js `v20+` (tested on `v24`)
- MongoDB `7+` and Redis `7+` (or Docker Desktop)
- Pinecone index (dimension matching your embedding model, e.g. `768` for Gemini `text-embedding-004` or `1536` for OpenAI `text-embedding-3-small`)
- Gemini API key (`GEMINI_API_KEY`) or OpenAI API key (`OPENAI_API_KEY`)

### 1. Environment Configuration
Copy `.env.example` to `backend/.env` and update the placeholder values:
```bash
cp .env.example backend/.env
```
Copy `frontend/.env.example` to `frontend/.env` if running against a non-proxied backend URL.

### 2. Option A — Run Backend + MongoDB + Redis via Docker Compose
```bash
docker compose up --build -d
```
Then run the Vite frontend locally:
```bash
cd frontend
npm install
npm run dev
```

### 3. Option B — Run Natively
Start MongoDB and Redis locally, then:
```bash
# Backend
cd backend
npm install
npm run seed   # Creates sample HR admin, employees, templates, and tasks
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

> **Development Seed Credentials** (configurable via `.env` before running `npm run seed`):
> - Admin: `admin@onboardai.local` / `ChangeMeAdmin123!`
> - Employee: `employee@onboardai.local` / `ChangeMeEmployee123!`

---

## Automated Testing & Linting

Backend tests use **Jest**, **Supertest**, and `mongodb-memory-server` with deterministic mocks for external AI/Pinecone providers:
```bash
cd backend
npm run lint
npm test
```

Frontend lint and production build:
```bash
cd frontend
npm run lint
npm run build
```

---

## Acceptance Checklist

- [x] Admin & Employee JWT authentication with bcrypt & RBAC
- [x] Admin Dashboard & Analytics with Recharts
- [x] Employee CRUD, search, filtering, deactivation & deletion
- [x] Onboarding Tasks & Reusable Templates + accurate completion percentage
- [x] Resource upload, role/department access control, and download
- [x] RAG AI Pipeline (PDF/DOCX/TXT extraction -> chunking -> embeddings -> Pinecone -> grounded LLM + citations)
- [x] In-app Notifications (assignments, upcoming deadlines, overdue, completion milestones)
- [x] Redis Dashboard Caching, Invalidation, Rate Limiting & Graceful Fallback
- [x] Jest & Supertest Automated Test Suite
- [x] Backend Dockerfile, `docker-compose.yml`, GitHub Actions CI/CD, Vercel & Render configs

