# Redis Caching & Rate Limiting Strategy

## 1. Architecture Diagram

```mermaid
flowchart TB
    Req["Incoming API Request"] --> RL{"Rate-Limited Endpoint?<br/>(/auth/login or /ai/chat)"}
    RL -->|Yes| RedisCheck["Redis INCR + EXPIRE<br/>(Sliding/Fixed Window Key)"]
    RedisCheck -->|Redis Down| FallbackRL["In-Memory Fallback Limiter<br/>(Fail-Open / Local Window)"]
    RedisCheck -->|Over Limit| Reject["429 Too Many Requests"]
    RedisCheck -->|Within Limit| Controller

    RL -->|No| Controller["Express Controller"]
    Controller -->|Dashboard Read| CacheLookup{"Redis GET<br/>dashboard:admin:orgId"}
    CacheLookup -->|Hit| ReturnCached["Return Cached Metrics<br/>(X-Cache: HIT)"]
    CacheLookup -->|Miss or Redis Down| QueryMongo["Aggregate MongoDB"]
    QueryMongo --> CacheWrite["Redis SETEX (TTL 120s)"]
    CacheWrite --> ReturnFresh["Return Fresh Metrics<br/>(X-Cache: MISS)"]

    Mutation["Employee or Task Mutation<br/>(POST/PUT/PATCH/DELETE)"] --> UpdateMongo["Write to MongoDB"]
    UpdateMongo --> Invalidate["Redis DEL dashboard:admin:orgId<br/>& dashboard:analytics:orgId"]
```

---

## 2. What Is Cached (and What Is Not)

- **Cached**:
  - `dashboard:admin:<organizationId>` — Aggregated counts (total employees, onboarding status counts, pending/overdue task counts, department progress, recent activity feed). TTL: `120s` (configurable via `DASHBOARD_CACHE_TTL_SECONDS`).
  - `dashboard:analytics:<organizationId>` — Aggregated analytics chart datasets. TTL: `120s`.
- **Explicitly Excluded from Caching**:
  - Sensitive individual employee PII records (`GET /api/employees/:id`).
  - Private employee `ChatHistory` conversations (`GET /api/ai/chat/history`).
  - User authentication credentials or session secrets.

---

## 3. Cache Invalidation Triggers

Whenever any of the following operations succeeds, the backend automatically invalidates `dashboard:admin:<orgId>` and `dashboard:analytics:<orgId>`:
- Creating, updating, deactivating, or deleting an `Employee`.
- Creating, updating, deleting, or changing the status of an `OnboardingTask`.
- Applying an `OnboardingTemplate` to an employee.

---

## 4. Rate Limiting Configuration

- **Login endpoint (`POST /api/auth/login`)**: Max 15 attempts per 15-minute window per IP.
- **AI Chatbot endpoint (`POST /api/ai/chat`)**: Max 30 requests per 15-minute window per authenticated user/IP.

---

## 5. Graceful Fallback When Redis Is Unavailable

- The Redis client (`ioredis`) uses `lazyConnect` and capped retries so a missing or offline Redis server never crashes the Express process.
- If Redis is disconnected or throws an error:
  - Cache reads return `null` (falling through cleanly to MongoDB).
  - Cache writes/invalidations become safe no-ops with warning logs.
  - Rate limiting falls back to an in-memory Map window so API protection continues without blocking valid traffic.

