# Quick Start Guide

Get CoinPay running locally in under 5 minutes.

## Prerequisites Check

```bash
# Check if you have required tools
node --version    # Should be 18+
python --version  # Should be 3.11+
psql --version    # Should be 16+
```

If missing, install:
- **Node.js:** https://nodejs.org/
- **Python:** https://www.python.org/downloads/
- **PostgreSQL:** https://www.postgresql.org/download/

---

## Option A: First Time Setup (Detailed)

### Step 1: Database (2 minutes)

```bash
# Create database
createdb coinpay

# Or if you prefer psql:
psql -U postgres
CREATE DATABASE coinpay;
\q
```

### Step 2: Backend (3 minutes)

```bash
cd backend

# Copy environment file
copy .env.example .env
# Edit .env with your database credentials if needed

# Create virtual environment
python -m venv venv

# Activate it
venv\Scripts\activate     # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies (this may take a minute)
pip install -r requirements.txt

# Generate sample data (if transactions.json doesn't exist)
python generate_transactions.py

# Seed database (one command!)
python seed.py

# Start backend
uvicorn main:app --reload --port 8000
```

**✅ Backend running at http://localhost:8000**

Leave this terminal open, open a **new terminal** for frontend.

### Step 3: Frontend (2 minutes)

```bash
cd frontend

# Copy environment file
copy .env.example .env.local

# Install dependencies (this may take a minute)
npm install

# Start frontend
npm run dev
```

**✅ Frontend running at http://localhost:3000**

### Step 4: Open App

Visit: **http://localhost:3000**

You should see:
- CoinPay Dashboard
- Coin balance (~284,589 coins)
- Two charts
- Transactions table with data

---

## Option B: Already Set Up (Quick Start)

If you've already done setup once:

### Terminal 1 - Backend
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

### Open Browser
http://localhost:3000

---

## Troubleshooting

### "Command not found: createdb"

**Solution:** Add PostgreSQL to your PATH, or use:
```bash
psql -U postgres -c "CREATE DATABASE coinpay;"
```

### "Connection refused" (Backend)

**Problem:** Database not running or wrong credentials

**Solution:**
1. Start PostgreSQL service
2. Check DATABASE_URL in backend/.env
3. Verify database exists: `psql -l | findstr coinpay`

### "Module not found" (Python)

**Problem:** Virtual environment not activated

**Solution:**
```bash
cd backend
venv\Scripts\activate  # You should see (venv) in prompt
```

### "Cannot find module" (Node)

**Problem:** Dependencies not installed

**Solution:**
```bash
cd frontend
npm install
```

### Port already in use

**Problem:** 8000 or 3000 already taken

**Solution:**
```bash
# Backend - use different port
uvicorn main:app --reload --port 8001

# Frontend - Next.js will auto-increment to 3001
npm run dev
```

Then update frontend .env.local:
```
NEXT_PUBLIC_API_URL=http://localhost:8001
```

### Empty transactions table

**Problem:** Database not seeded

**Solution:**
```bash
cd backend
python seed.py
```

---

## Verify It's Working

### Backend Health Check
```bash
curl http://localhost:8000/
```
Should return: `{"message": "CoinPay API", "version": "1.0.0"}`

### Frontend Check
Open http://localhost:3000
- Should see dashboard with data
- Coin balance should show
- Transactions table should have rows

---

## Next Steps

1. **Explore the app:**
   - Filter transactions by category
   - Search for merchants
   - Click a transaction to see details
   - Click "Redeem" to try the rewards page

2. **Check the API docs:**
   - http://localhost:8000/docs (Swagger UI)
   - Try the interactive API testing

3. **Read the documentation:**
   - `README.md` - Full setup guide
   - `TESTING.md` - Manual testing checklist
   - `DEPLOYMENT.md` - Deploy to production

---

## Stop Services

### Stop Backend
`Ctrl+C` in backend terminal

### Stop Frontend  
`Ctrl+C` in frontend terminal

### Stop Database (optional)
```bash
# Windows
pg_ctl stop -D "C:\Program Files\PostgreSQL\16\data"

# Mac
brew services stop postgresql

# Linux
sudo systemctl stop postgresql
```

---

## Clean Restart

If something's broken and you want to start fresh:

```bash
# 1. Drop database
dropdb coinpay

# 2. Recreate
createdb coinpay

# 3. Reseed
cd backend
python seed.py

# 4. Restart services
uvicorn main:app --reload --port 8000  # Terminal 1
cd ../frontend && npm run dev          # Terminal 2
```

---

## Need Help?

1. Check `README.md` for detailed instructions
2. Check `TESTING.md` for debugging tips
3. Check logs in both terminal windows for errors

---

**Total setup time:** 5-7 minutes (first time)  
**Quick start time:** 30 seconds (subsequent times)

🚀 **Happy testing!**
