# Deploy Swiggyy App (Single-Server Full-Stack)

The app is now configured for **single-server production deployment**: Express serves both `/api/*` and the built React app (`client/dist`) with React Router SPA fallback and `/api/health`.

## 1. Test Production Build Locally (PowerShell)
```powershell
cd "c:\Users\MOHIT\Downloads\swiggyy app\swiggyy app"
npm run build
npm start
# Open http://localhost:5000
```

## 2. Push to GitHub
```powershell
cd "c:\Users\MOHIT\Downloads\swiggyy app\swiggyy app"
git init
git add .
git commit -m "Swiggyy full-stack app ready for deploy"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/swiggyy-app.git
git push -u origin main
```
*(`.gitignore` already excludes `node_modules`, `dist`, and `server/db.json`.)*

## 3. Option A — Render.com (Free Single URL, Easiest)
1. Sign in to https://render.com and click **New → Blueprint** (or **New → Web Service**).
2. Connect your `swiggyy-app` GitHub repository.
3. Render reads `render.yaml` automatically (`npm run build` / `npm start` / `/api/health`).
4. Click **Apply / Create Web Service** — wait ~2 minutes for your live `https://swiggyy-app.onrender.com` URL.

## 4. Option B — Railway (Best for Persistent `db.json`)
1. Sign in to https://railway.app → **New Project → Deploy from GitHub repo**.
2. Select `swiggyy-app` (Railway automatically runs `npm run build` & `npm start`).
3. Optional: attach a Volume at `/data` and set environment variable `DB_PATH=/data/db.json` so user orders/addresses persist across redeploys.
4. Generate a public domain under **Settings → Networking**.

## 5. Option C — Split Deploy (Vercel Frontend + Render Backend)
- Deploy `server/` (or root single-server) on Render/Railway.
- Deploy `client/` on Vercel with Root Directory `client` and env var `VITE_API_URL=https://your-backend.onrender.com`.

> **Note:** On free ephemeral instances without a persistent disk, `server/db.json` resets whenever the server restarts/redeploys. This project is a demo web app (no real SMS or payments).
