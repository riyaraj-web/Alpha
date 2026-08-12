# Deployment Guide

This guide walks through deploying CoinPay to production.

## Architecture

```
Frontend (Vercel/Netlify) → Backend (Render/Railway/Fly.io) → Database (Neon/Supabase)
```

## Prerequisites

- GitHub repository (code must be pushed)
- Accounts on chosen platforms (all have free tiers)

---

## Database Deployment (Neon - Recommended)

**Why Neon:** Serverless PostgreSQL 18, generous free tier, instant setup.

### Steps:

1. **Create account:** https://neon.tech
2. **Create new project:**
   - Name: `coinpay-db`
   - PostgreSQL version: 18
   - Region: Choose closest to your backend
3. **Copy connection string:**
   - Format: `postgresql://user:pass@host/dbname?sslmode=require`
4. **Seed the database:**
   ```bash
   # In backend directory, set DATABASE_URL temporarily
   export DATABASE_URL="postgresql://..." # Your Neon URL
   python seed.py
   ```

**Connection string saved for backend deployment** ✓

---

## Backend Deployment

### Option A: Render (Recommended for simplicity)

**Why Render:** Easy setup, auto-deploys from Git, PostgreSQL included.

1. **Create account:** https://render.com
2. **New Web Service:**
   - Connect GitHub repo
   - Name: `coinpay-api`
   - Root Directory: `backend`
   - Environment: Python 3
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
3. **Environment Variables:**
   ```
   DATABASE_URL=<your-neon-connection-string>
   CORS_ORIGINS=https://your-frontend-url.vercel.app
   ```
4. **Deploy** (automatic on commit)

**Backend URL:** `https://coinpay-api.onrender.com` (example)

### Option B: Railway

1. **Create account:** https://railway.app
2. **New Project → Deploy from GitHub**
3. **Configure:**
   - Root directory: `backend`
   - Watch paths: `backend/**`
4. **Add variables:**
   ```
   DATABASE_URL=<neon-url>
   CORS_ORIGINS=<frontend-url>
   PORT=8000
   ```
5. **Deploy**

Railway automatically detects Python and uses `railway.json` config.

### Option C: Fly.io

More control but requires CLI setup. See Fly.io docs for Python deployment.

---

## Frontend Deployment (Vercel - Recommended)

**Why Vercel:** Built by Next.js creators, zero-config deployment.

### Steps:

1. **Create account:** https://vercel.com
2. **Import project:**
   - Connect GitHub
   - Select repository
   - Root Directory: `frontend`
   - Framework Preset: Next.js (auto-detected)
3. **Environment Variables:**
   ```
   NEXT_PUBLIC_API_URL=https://coinpay-api.onrender.com
   ```
   Replace with your actual backend URL from previous step.
4. **Deploy** (takes ~2 minutes)

**Frontend URL:** `https://coinpay-xyz.vercel.app` (example)

### Alternative: Netlify

1. Create account at netlify.com
2. New site from Git
3. Build settings:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/.next`
4. Add environment variable: `NEXT_PUBLIC_API_URL`
5. Deploy

---

## Post-Deployment

### 1. Update CORS

Update backend environment variable with actual frontend URL:
```
CORS_ORIGINS=https://your-actual-frontend.vercel.app
```

### 2. Test the deployment

- Visit frontend URL
- Check that coin balance loads (confirms backend connection)
- Try filtering transactions (confirms database connection)
- Test reward redemption (confirms write operations)

### 3. Monitor

- **Render:** Dashboard shows logs and metrics
- **Vercel:** Analytics tab for frontend performance
- **Neon:** Query insights for database performance

---

## Troubleshooting

### Backend not connecting to database

**Symptom:** 500 errors, "connection refused" in logs

**Fix:**
1. Check `DATABASE_URL` environment variable in backend
2. Ensure Neon connection string includes `?sslmode=require`
3. Verify database is not paused (Neon auto-pauses after inactivity on free tier)

### Frontend can't reach backend

**Symptom:** Network errors in browser console

**Fix:**
1. Verify `NEXT_PUBLIC_API_URL` in Vercel environment variables
2. Check CORS settings in backend (must include frontend URL)
3. Ensure backend is running (check Render/Railway dashboard)

### Transactions not loading

**Symptom:** Empty table or "No transactions" message

**Fix:**
1. Confirm seed script ran successfully
2. Check backend logs for database query errors
3. Test API directly: `https://your-backend.com/api/transactions?page=1&limit=10`

### Slow performance

**Issue:** Cold starts on free tiers

**Expected behavior:**
- First request after inactivity may take 10-30 seconds
- Subsequent requests should be fast
- Upgrade to paid tier for always-on instances

---

## Cost Breakdown (Free Tiers)

| Service | Free Tier | Limits |
|---------|-----------|--------|
| **Neon** | 0.5 GB storage, 3 GB data transfer | Auto-pauses after 5 min inactivity |
| **Render** | 750 hours/month | Sleeps after 15 min inactivity |
| **Vercel** | 100 GB bandwidth | 100 deployments/day |

**Total cost for demo:** $0/month

For production with 24/7 uptime: ~$20-30/month (Render Pro + Neon Pro)

---

## Security Checklist

Before going to production:

- [ ] Environment variables set (no secrets in code)
- [ ] CORS configured to specific origins (not `*`)
- [ ] HTTPS enabled (automatic on Vercel/Render)
- [ ] Database connection uses SSL
- [ ] API rate limiting configured (add middleware)
- [ ] Input validation on all endpoints (already done via Pydantic)
- [ ] SQL injection protection (ORM handles this)

---

## Rollback Plan

If deployment has issues:

1. **Frontend:** Vercel allows instant rollback to previous deployment in dashboard
2. **Backend:** Render keeps previous images, one-click rollback
3. **Database:** Neon has point-in-time recovery (paid feature), or restore from backup

---

## Custom Domain (Optional)

### Frontend (Vercel)
1. Vercel dashboard → Project → Settings → Domains
2. Add custom domain: `coinpay.yourdomain.com`
3. Update DNS records as instructed

### Backend (Render)
1. Render dashboard → Service → Settings → Custom Domain
2. Add: `api.coinpay.yourdomain.com`
3. Update DNS with CNAME

---

## Monitoring & Logs

### View Logs

**Backend (Render):**
```bash
# Real-time logs in dashboard, or via CLI:
render logs -f
```

**Frontend (Vercel):**
- Dashboard → Deployments → View Function Logs
- Or use Vercel CLI: `vercel logs`

### Add External Monitoring (Optional)

- **Sentry:** Error tracking (`sentry.io`)
- **LogRocket:** Session replay
- **Datadog:** Full observability (overkill for this project)

---

## CI/CD

Both Vercel and Render auto-deploy on push to `main` branch.

**To disable auto-deploy:**
- Vercel: Settings → Git → Disable
- Render: Settings → Disable auto-deploy

**To add preview deployments:**
- Vercel: Automatic for all branches
- Render: Add preview environments in dashboard

---

## Success Criteria

Your deployment is successful when:

1. ✅ Frontend loads at public URL
2. ✅ Coin balance displays (backend connected)
3. ✅ Transactions table populates with data
4. ✅ Filters and search work
5. ✅ Charts render correctly
6. ✅ Reward redemption works without errors
7. ✅ Page is responsive on mobile

---

## Support

- **Render:** Community forum + docs
- **Vercel:** Discord + comprehensive docs
- **Neon:** Discord + fast support on free tier

**Estimated total deployment time:** 30-45 minutes (first time)
