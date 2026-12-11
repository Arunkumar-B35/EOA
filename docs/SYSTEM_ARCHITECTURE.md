# System Architecture — Employee Onboarding Assistant

## 1. Overview

**Employee Onboarding Assistant** is an AI-powered enterprise SaaS onboarding platform built with a modular MVC Express backend, a React + Vite + Tailwind CSS frontend, MongoDB for persistent relational-document data, Redis for dashboard caching and rate limiting, and a Pinecone-backed Retrieval-Augmented Generation (RAG) pipeline powered by configurable LLM/Embedding providers (Gemini or OpenAI).

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend (React + Vite + Tailwind CSS)"]
        UI["SaaS Dashboard UI<br/>(Admin & Employee Portals)"]
        Router["React Router + Auth Context"]
        Charts["Recharts Analytics"]
        ChatUI["RAG AI Chatbot UI"]
        API_Client["Axios HTTP Client<br/>(JWT Bearer Interceptor)"]
    end

    subgraph Edge["Security & Edge Middleware (Express.js)"]
        Helmet["Helmet + CORS"]
        Sanitize["Mongo Sanitize + Body Limits"]
        RateLimit["Redis-Backed Rate Limiter<br/>(/api/auth/login, /api/ai/chat)"]
        AuthMW["JWT Auth + RBAC Guard"]
    end

    subgraph Backend["Modular MVC Backend (Node.js + Express)"]
        Controllers["Controllers<br/>(Auth, Employee, Task, Template,<br/>Dashboard, Resource, AI, Notification)"]
        Validators["Zod Request Validators"]
        Services["Domain Services<br/>(Progress, Notification, Cache,<br/>Document Parser, RAG Service)"]
        Models["Mongoose Models (9 Collections)"]
    end

    subgraph Data["Data & Vector Stores"]
        Mongo[("MongoDB<br/>(9 Collections + Indexes)")]
        Redis[("Redis<br/>(Dashboard Cache + Rate Limits)")]
        Pinecone[("Pinecone Vector DB<br/>(Org & Access-Filtered Chunks)")]
        Storage[("Local / Volume Storage<br/>(Uploaded PDFs / DOCX)")]
    end

    subgraph AI["External AI Providers (Backend Only)"]
        Embeddings["Embeddings API<br/>(Gemini text-embedding-004 / OpenAI)"]
        LLM["LLM API<br/>(Gemini / OpenAI Chat)"]
    end

    UI --> Router --> API_Client
    Charts --> UI
    ChatUI --> UI
    API_Client -->|HTTPS REST + JWT| Helmet
    Helmet --> Sanitize --> RateLimit --> AuthMW --> Controllers
    Controllers --> Validators
    Controllers --> Services
    Services --> Models --> Mongo
    Services <-->|Cache-Aside + Invalidation| Redis
    RateLimit <--> Redis
    Services <-->|File Read/Write| Storage
    Services <-->|Upsert & Similarity Search| Pinecone
    Services <-->|Generate Embeddings| Embeddings
    Services <-->|Grounded Completion| LLM
```

---

## 3. Request Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Admin / Employee
    participant FE as React Frontend
    participant MW as Express Middleware (Helmet, RateLimit, JWT, RBAC)
    participant Ctrl as Controller + Zod Validator
    participant Cache as Redis Cache Service
    participant DB as MongoDB (Mongoose)

    User->>FE: Triggers UI action (e.g., load dashboard or update task)
    FE->>MW: HTTP Request + Authorization: Bearer <JWT>
    MW->>MW: Verify JWT signature & role permission
    MW->>Ctrl: Forward authenticated req.user
    Ctrl->>Ctrl: Validate params/body via Zod schema
    alt Cached Read (e.g., GET /api/dashboard/admin)
        Ctrl->>Cache: get("dashboard:admin:<orgId>")
        alt Cache Hit
            Cache-->>Ctrl: Return cached stats JSON
        else Cache Miss
            Ctrl->>DB: Aggregate employees, tasks, activity logs
            DB-->>Ctrl: Fresh metrics
            Ctrl->>Cache: setex("dashboard:admin:<orgId>", TTL, stats)
        end
    else Mutation (e.g., PATCH /api/tasks/:id/status)
        Ctrl->>DB: Update OnboardingTask & ActivityLog
        DB-->>Ctrl: Updated document
        Ctrl->>Cache: delPattern("dashboard:*:<orgId>")
    end
    Ctrl-->>FE: Standardized JSON { success, message, data }
    FE-->>User: Render updated state + toast feedback
```

---

## 4. Modular Backend Organization

```text
backend/src/
├── config/         # Environment config, MongoDB connection, Redis client, AI/Pinecone clients
├── models/         # 9 Mongoose schemas with validation and indexes
├── validators/     # Zod input validation schemas per module
├── middleware/     # JWT verification, RBAC role guards, Redis rate limiters, error handler, upload validation
├── services/       # Business logic: cacheService, progressService, notificationService, documentParser, embeddingService, pineconeService, ragService
├── controllers/    # Thin HTTP handlers delegating to services & models
├── routes/         # Express route definitions mounted under /api/*
├── utils/          # AppError, asyncHandler, logger, response formatter, seed utility
└── app.js          # Express app assembly (exported for Supertest and server.js)
```

