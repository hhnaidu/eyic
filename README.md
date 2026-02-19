# BlueFarm Workspace

This workspace now runs a full-stack Smart Monitor app:
- `bluefarm-backend` (Express + PostgreSQL + JWT + AI proxy)
- `bluefarm-smart-monitor` (React + Vite frontend)

`bluefarm-frontend` is kept untouched for phase-1 compatibility, but the active app is `bluefarm-smart-monitor`.

## 1. Setup

### Backend env
Copy `bluefarm-backend/.env.example` to `bluefarm-backend/.env` and fill values:
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`
- AI provider keys (`GEMINI_API_KEY` or `DEEPSEEK_API_KEY`)

### Frontend env
Copy `bluefarm-smart-monitor/.env.example` to `bluefarm-smart-monitor/.env`:
- `VITE_API_BASE_URL=http://localhost:5000`

### Database schema
Run:
- `bluefarm-backend/db/schema.sql` for full schema
- `bluefarm-backend/sql/001_fullstack_phase1.sql` for phase-1 migration path

## 2. Install dependencies

```bash
npm install
npm --prefix bluefarm-backend install
npm --prefix bluefarm-smart-monitor install
```

## 3. Run both services

```bash
npm run dev
```

Also available:
- `npm run dev:backend`
- `npm run dev:smart`

## 4. Build frontend

```bash
npm run build
```

## Docker Deployment

1. Create Docker env file:

```bash
cp .env.docker.example .env.docker
```

2. Set your production values in `.env.docker` (`JWT_SECRET`, AI key, DB passwords).

3. Deploy full stack:

```bash
docker compose --env-file .env.docker up -d --build
```

4. Access:
- Frontend: `http://localhost`
- Backend API: `http://localhost:5000`

5. Stop:

```bash
docker compose --env-file .env.docker down
```

If Docker is not installed, use local production deployment:

```bash
npm run deploy:local
```

This starts:
- Backend on `http://localhost:5000`
- Frontend preview on `http://localhost:3001`

Stop it with:

```bash
npm run deploy:stop
```

## Cloud Deployment (Railway + Vercel)

For production deployment to Railway (backend) and Vercel (frontend), see **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

This includes:
- Environment variable setup
- Step-by-step Railway backend deployment
- Step-by-step Vercel frontend deployment
- Troubleshooting and monitoring

## API Summary

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Sensors
- `GET /sensors/latest`
- `GET /sensors/history?sensor_id=<id>&range=24h|7d|30d`
- `POST /sensors/readings`

### Market
- `GET /market/prices?region=<region>`
- `POST /ai/market-enrich`

### AI
- `POST /ai/advisor`
- `POST /ai/diagnosis`
- `POST /ai/generator`

## Cloud Deployment (No localhost)

To run fully online (works on phone from anywhere), deploy 3 components:

1. Frontend (Vercel/Netlify)
2. Backend (Railway/Render/Fly.io)
3. Managed PostgreSQL (Supabase/Railway Postgres/etc.)

### Backend cloud env checklist

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `DB_SSL=true` for managed PostgreSQL
- `DB_SSL_REJECT_UNAUTHORIZED=true` (or `false` if provider requires)
- `DB_SSL_CA_BASE64` (optional, provider CA cert in base64)
- `JWT_SECRET` (strong random value)
- `CORS_ORIGIN=https://<your-frontend-domain>`
- `AI_PROVIDER=gemini` or `AI_PROVIDER=deepseek`
- If Gemini: `GEMINI_API_KEY=...`
- If DeepSeek: `DEEPSEEK_API_KEY=...`

### Frontend cloud env checklist

- `VITE_API_BASE_URL=https://<your-backend-domain>`

### AI provider notes

- `AI_PROVIDER=deepseek` supports chat/text routes (`/ai/advisor`, `/ai/market-enrich`).
- Image routes (`/ai/diagnosis`, `/ai/generator`) require Gemini in current implementation.

### Recommended zero-localhost setup

1. Managed PostgreSQL (Supabase free tier or similar)
2. Backend on Railway (or Render/Fly)
3. Frontend on Vercel

### Backend deploy notes

- Set `DB_*` to managed PostgreSQL values from provider dashboard.
- For managed DB SSL, set:
  - `DB_SSL=true`
  - `DB_SSL_REJECT_UNAUTHORIZED=true` (or as required by provider)
  - `DB_SSL_CA_BASE64` (optional CA cert base64)
- Set `CORS_ORIGIN` to your frontend URL (comma-separated supported for multiple origins).
- Set `AI_PROVIDER`:
  - `gemini` for text + image routes
  - `deepseek` for text routes only

### Frontend deploy notes (Vercel)

- `bluefarm-smart-monitor/vercel.json` is included for SPA routing.
- Set `VITE_API_BASE_URL=https://<your-backend-domain>`.
- Do not use localhost in frontend env for production builds.

### Final verification

After deploy:

```bash
bash scripts/cloud-smoke-test.sh https://<frontend-domain> https://<backend-domain>
```

Detailed runbook: `docs/CLOUD_DEPLOY.md`

## Smoke test flow

1. Register from `/login` (switch to Register tab).
2. Login and open dashboard.
3. Load market prices in Market page.
4. Run AI Enrich on market region.
5. Use Advisor chat.
6. Upload an image in Diagnosis.
7. Generate an image in Pond Planner.
8. Logout and verify protected routes redirect to `/login`.
