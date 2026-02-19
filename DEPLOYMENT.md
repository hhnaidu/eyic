# BlueFarm Deployment Guide

This guide covers deploying BlueFarm to production using Railway (backend) and Vercel (frontend).

## Pre-Deployment Checklist

- [ ] All `.env` files are listed in `.gitignore` (never commit secrets)
- [ ] `.env.example` files document all required variables
- [ ] `npm audit` vulnerabilities reviewed and acceptable
- [ ] Backend tests pass: `npm --prefix bluefarm-backend test`
- [ ] Frontend builds successfully: `npm --prefix bluefarm-smart-monitor run build`
- [ ] Supabase/Postgres instance is running and accessible
- [ ] AI provider keys (Gemini or DeepSeek) obtained

---

## Recommended Approach: Railway Backend + Vercel Frontend

### Why this architecture?

- **Backend on Railway:** Traditional Node.js API with persistent Postgres connection
- **Frontend on Vercel:** SPA distribution via CDN, serverless edge functions
- **Independent scaling:** Each can be deployed/updated separately
- **Cost-effective:** Both platforms have generous free tiers

---

## Part 1: Railway Backend Deployment

### Step 1: Prepare Backend for Railway

Ensure `bluefarm-backend/Dockerfile` looks correct:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production
COPY . .
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "server.js"]
```

✅ Looks good. Railway auto-detects and builds this.

### Step 2: Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Sign up / log in
3. Click **"New Project"** → **"Deploy from GitHub"**
4. Connect your GitHub repo (make sure `.env` is in `.gitignore`)
5. Select the repo and confirm

### Step 3: Configure Backend Environment Variables

In Railway project dashboard:

1. Add a new **PostgreSQL** service (or skip if using Supabase externally)
2. In the **Node.js** (auto-detected) service, go to **Variables**
3. Add the following (copy from `.env.example`, replace values):

```plaintext
NODE_ENV=production
PORT=5000
DB_HOST=<supabase-host>
DB_PORT=5432
DB_USER=<supabase-user>
DB_PASSWORD=<supabase-password>
DB_NAME=postgres
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=false
JWT_SECRET=<generate-a-long-random-string>
AI_PROVIDER=gemini
GEMINI_API_KEY=<your-gemini-key>
DEEPSEEK_API_KEY=<your-deepseek-key>
CORS_ORIGIN=https://your-vercel-frontend.vercel.app
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
DB_BOOT_CHECK=true
```

> **⚠️ JWT_SECRET:** Generate a strong secret. Use:  
> ```bash
> openssl rand -base64 32
> ```

### Step 4: Deploy

- Railway auto-deploys on every GitHub push
- Watch the build logs (should say `npm install → npm start`)
- Once deployed, you'll get a public URL like `https://bluefarm-backend-prod.up.railway.app`
- Test health check: `curl https://bluefarm-backend-prod.up.railway.app/health`

---

## Part 2: Vercel Frontend Deployment

### Step 1: Prepare Frontend for Vercel

The `bluefarm-smart-monitor` directory should have:

- `package.json` with `"build": "vite build"` ✅
- `vercel.json` (optional but recommended) ✅
- `vite.config.ts` with correct build output ✅

### Step 2: Create Vercel Project

1. Go to [vercel.com](https://vercel.com)
2. Sign up / log in
3. Click **"Add New"** → **"Project"**
4. Import your GitHub repo
5. Select **"Framework Preset"** → **"Vite"**
6. In the dialog, set:
   - **Root Directory:** `bluefarm-smart-monitor`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### Step 3: Configure Environment Variables

Before deploying, add to Vercel project settings:

**Environment Variables** section, add:

```plaintext
VITE_API_BASE_URL=https://bluefarm-backend-prod.up.railway.app
```

(Replace with your actual Railway backend URL)

### Step 4: Deploy

- Click **Deploy** and wait for build to complete
- Vercel auto-deploys on every push to the main branch
- Once live, you'll get a URL like `https://bluefarm-frontend.vercel.app`
- Test it: open the URL, should see the app

---

## Verify Everything Works

1. **Health check backend:** `curl https://your-railway-backend.up.railway.app/health`

   Expected response:
   ```json
   { "status": "ok", "db": "connected" }
   ```

2. **Test frontend:** Open `https://your-vercel-frontend.vercel.app` in browser

3. **Check CORS:** Frontend should be able to reach backend API

   Example from browser console:
   ```javascript
   fetch('https://your-backend.up.railway.app/sensors/latest', {
     headers: { 'Authorization': 'Bearer <valid-jwt-token>' }
   })
   ```

---

## Troubleshooting

### Backend won't start

**Error: `Missing DEEPSEEK_API_KEY`**  
→ Set `AI_PROVIDER=gemini` or provide `DEEPSEEK_API_KEY` in Railway env vars

**Error: `DB connection failed`**  
→ Check `DB_HOST`, `DB_USER`, `DB_PASSWORD` are correct  
→ Ensure Supabase instance is running (`SELECT 1;` should work)  
→ Check `DB_SSL` vs your DB provider's requirements

**Build fails with "Cannot find module"**  
→ Ensure `npm ci --only=production` runs (Railway does this by default)  
→ Check `package.json` has all dependencies listed

### Frontend won't load

**Error: `API requests fail with CORS error`**  
→ Check `CORS_ORIGIN` in backend env vars includes your Vercel URL  
→ Ensure `VITE_API_BASE_URL` in Vercel is correct and accessible

**Error: `Page shows "Cannot GET /"`**  
→ Check `vercel.json` rewrites are set up (SPA routing)  
→ Ensure build output is `dist/` (Vite default)

### Tokens and Authentication

**Why do I get `Invalid token` errors?**  
→ Frontend and backend must use **the same `JWT_SECRET`**  
→ If you regenerate the secret, all existing tokens become invalid  
→ Log out users after secret rotation, they'll re-login and get new tokens

---

## Database Migrations (Supabase)

If you add new tables or schema:

1. Write migration SQL in `bluefarm-backend/sql/00X_description.sql`
2. Run it manually in Supabase SQL editor, OR
3. Use a migration tool like `node-pg-migrate` (future enhancement)

Current setup requires manual migration. Consider automating in the future.

---

## Monitoring & Logs

### Railway
- Go to your project → **Service** → **Deployments** → Click a build → **Logs**
- Real-time streaming of backend output

### Vercel
- Go to your project → **Deployments** → Click a deployment → **Logs**
- Shows build output and any runtime errors

---

## Security Best Practices

1. **Never commit `.env` files** with real secrets
2. **Use platform secrets management** (Railway/Vercel env vars dashboard)
3. **Rotate `JWT_SECRET`** every 3–6 months
4. **Keep dependencies updated:** `npm audit fix` monthly
5. **Review CORS_ORIGIN** – only allow your frontend/client domains
6. **Use HTTPS everywhere** – both platforms enforce this

---

## Scaling & Performance

As traffic grows:

- **Frontend:** Vercel auto-scales (CDN + edge functions)
- **Backend:** Railway auto-scales with your memory/compute allocation
- **Database:** Supabase scales automatically; monitor connection pool size

---

## Next Steps

Once deployed:

1. Test all API endpoints with real frontend
2. Load test: Use tools like `artillery` or `k6` to simulate users
3. Set up monitoring: Enable error tracking (e.g., Sentry)
4. Plan database backups: Supabase has automated backups
5. Document your deployment steps for your team

---

For questions or issues, refer to:
- [Railway Docs](https://docs.railway.app)
- [Vercel Docs](https://vercel.com/docs)
- [Supabase Docs](https://supabase.com/docs)
