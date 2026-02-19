# BlueFarm Cloud Deploy (Phone-ready, no localhost)

## 1. Managed PostgreSQL (Supabase or equivalent)

1. Create PostgreSQL project/service.
2. Create database `bluefarm`.
3. Import schema:

```bash
psql "host=<DB_HOST> port=<DB_PORT> user=<DB_USER> password=<DB_PASSWORD> dbname=<DB_NAME> sslmode=require" -f bluefarm-backend/db/schema.sql
```

If provider requires custom SSL CA cert, save CA cert and base64 encode:

```bash
base64 -w 0 ca.pem
```

Use output as `DB_SSL_CA_BASE64`.

## 2. Backend deploy (Railway recommended)

Create a new Railway service from `bluefarm-backend` and set env vars:

- `PORT=5000`
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `DB_SSL=true` (for managed PostgreSQL with SSL)
- `DB_SSL_REJECT_UNAUTHORIZED=true` (or provider required value)
- `DB_SSL_CA_BASE64=<base64_ca_optional>`
- `JWT_SECRET=<strong_random>`
- `CORS_ORIGIN=https://<frontend-domain>`
- `AI_PROVIDER=deepseek` or `AI_PROVIDER=gemini`
- `DEEPSEEK_API_KEY=<key>` if DeepSeek
- `GEMINI_API_KEY=<key>` if Gemini

Note:
- `AI_PROVIDER=deepseek` supports text AI routes.
- Gemini is required for image diagnosis/generation routes in current code.

## 3. Frontend deploy (Vercel)

Create Vercel project from `bluefarm-smart-monitor` and set:

- `VITE_API_BASE_URL=https://<backend-domain>`

`vercel.json` is already present for SPA rewrite handling.

## 4. Validate

```bash
bash scripts/cloud-smoke-test.sh https://<frontend-domain> https://<backend-domain>
```

Open frontend URL on phone and test:

1. Register/Login
2. Dashboard load
3. Market page load
4. AI advisor
