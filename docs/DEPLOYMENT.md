# Deployment Guide — Employee Onboarding Assistant

## 1. Production Deployment Topology

```mermaid
flowchart LR
    User["End Users<br/>(HR Admins & Employees)"] -->|HTTPS| Vercel["Vercel<br/>(React + Vite Static SPA)"]
    Vercel -->|REST API Calls| Render["Render Web Service<br/>(Node.js + Express Docker/Runtime)"]
    Render -->|TLS| MongoAtlas[("MongoDB Atlas")]
    Render -->|TLS| RedisCloud[("Redis Cloud / Upstash")]
    Render -->|HTTPS + API Key| Pinecone[("Pinecone Vector Index")]
    Render -->|HTTPS + API Key| AIProvider["Gemini / OpenAI API"]

    subgraph CICD["GitHub Actions CI/CD"]
        Push["Push / PR to main"] --> Lint["ESLint Check"]
        Lint --> Test["Jest + Supertest (Mocked AI/Pinecone)"]
        Test --> BuildFE["Vite Production Build"]
        BuildFE --> BuildDocker["Docker Backend Image Build"]
        BuildDocker -->|main branch pass| DeployVercel["Deploy Frontend -> Vercel"]
        BuildDocker -->|main branch pass| DeployRender["Trigger Deploy -> Render"]
    end
```

---

## 2. Local Development

### Option A: Docker Compose (MongoDB + Redis + Backend) + Vite Frontend
1. Copy `.env.example` to `backend/.env` and configure secrets (`JWT_SECRET`, `GEMINI_API_KEY` or `OPENAI_API_KEY`, `PINECONE_API_KEY`, `PINECONE_INDEX_NAME`).
2. Start infrastructure & backend:
   ```bash
   docker compose up --build
   ```
3. Run the frontend separately:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Option B: Native Local Node.js
1. Ensure MongoDB (`27017`) and Redis (`6379`) are running locally.
2. Backend:
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 3. Cloud Deployment Configuration

### Frontend (Vercel)
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`
- SPA Routing: configured in `frontend/vercel.json`.

### Backend (Render)
- Root Directory: `backend` (or Docker build via `render.yaml`)
- Health Check Path: `/api/health`
- Required Environment Variables:
  - `NODE_ENV=production`
  - `PORT=5000`
  - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app`
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `REDIS_URL`
  - `AI_PROVIDER` (`gemini` or `openai`)
  - `GEMINI_API_KEY` / `OPENAI_API_KEY`
  - `PINECONE_API_KEY`
  - `PINECONE_INDEX_NAME`

### GitHub Actions Secrets
Configure in GitHub Repository Settings -> Secrets and variables -> Actions:
- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`
- `RENDER_DEPLOY_HOOK_URL`
- `VITE_API_BASE_URL`

